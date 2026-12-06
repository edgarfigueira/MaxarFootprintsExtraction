"""
FastAPI backend for MaxarFootprintsExtraction web application
(v4.1 Privacy-First Anonymous Sessions + Zero Shared Cache + Dual-Source Maxar/OSM/Hybrid).
"""

from __future__ import annotations

import logging
import re
import secrets
import shutil
import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal

import requests
from fastapi import Depends, FastAPI, File, HTTPException, Query, Request, UploadFile
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.extractor import (
    ExtractionCancelledError,
    compare_job_with_osm,
    compute_urban_density,
    export_multilayer_gpkg,
    fetch_osm_for_existing_job,
    get_quadkeys_geojson,
    list_available_countries,
    parse_uploaded_aoi,
    reexport_from_master,
    run_extraction_pipeline,
)
from backend.history import (
    SESSION_TTL_SECONDS,
    delete_job_record,
    delete_session_jobs,
    get_job,
    init_db,
    list_jobs,
    pop_expired_jobs,
    save_job,
)

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
OUTPUTS_DIR = BASE_DIR / "outputs"
LEGACY_CACHE_DIR = BASE_DIR / "cache"
FRONTEND_DIR = BASE_DIR / "frontend"

COOKIE_NAME = "maxar_sid"
SESSION_ID_RE = re.compile(r"^[A-Za-z0-9_-]{16,64}$")
REAPER_INTERVAL_SECONDS = 600

OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
init_db()

app = FastAPI(title="Maxar Footprints Extraction", version="4.1.0")
executor = ThreadPoolExecutor(max_workers=2)

active_jobs: dict[str, dict[str, Any]] = {}
job_cancel_events: dict[str, threading.Event] = {}
_jobs_lock = threading.Lock()

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
NOMINATIM_HEADERS = {
    "User-Agent": "MaxarFootprintsExtraction/4.1 (edgarjunceiro@gmail.com; https://github.com/edgarfigueira/MaxarFootprintsExtraction)",
    "Accept-Language": "pt,en;q=0.8",
}

FAVICON_SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    '<rect width="64" height="64" rx="14" fill="#0ea5e9"/>'
    '<path d="M32 12L52 32L32 52L12 32Z" fill="#0b0f17"/>'
    '<path d="M32 22L42 32L32 42L22 32Z" fill="#38bdf8"/>'
    "</svg>"
)

FormatType = Literal["geojson", "gpkg", "shp", "parquet", "kml", "csv"]
CRSType = Literal["EPSG:4326", "EPSG:3763", "EPSG:3857", "utm_auto"]
DataSourceType = Literal["maxar", "osm", "both"]
SourceViewType = Literal["maxar", "osm", "hybrid"]
ExportSourceType = Literal["maxar", "osm", "hybrid", "all_layers"]
HybridStrategyType = Literal["osm_priority", "maxar_priority"]


def cleanup_expired_sessions(ttl_seconds: int = SESSION_TTL_SECONDS) -> list[str]:
    """Delete expired or unowned ephemeral job records and their on-disk folders."""
    expired_ids = pop_expired_jobs(ttl_seconds=ttl_seconds)
    for jid in expired_ids:
        with _jobs_lock:
            if jid in active_jobs:
                continue
        shutil.rmtree(OUTPUTS_DIR / jid, ignore_errors=True)
    return expired_ids


def _reaper_loop() -> None:
    while True:
        time.sleep(REAPER_INTERVAL_SECONDS)
        try:
            removed = cleanup_expired_sessions(SESSION_TTL_SECONDS)
            if removed:
                logger.info("Ephemeral cleanup removed %d expired job(s).", len(removed))
        except Exception as exc:
            logger.warning("Ephemeral session reaper error: %s", exc)


# Remove any legacy global shared tile cache folder and expired records on startup
if LEGACY_CACHE_DIR.exists():
    shutil.rmtree(LEGACY_CACHE_DIR, ignore_errors=True)
cleanup_expired_sessions(SESSION_TTL_SECONDS)
_reaper_thread = threading.Thread(target=_reaper_loop, name="session-reaper", daemon=True)
_reaper_thread.start()


def _valid_session_id(raw: str | None) -> str | None:
    if raw and SESSION_ID_RE.match(raw):
        return raw
    return None


@app.middleware("http")
async def anonymous_session_middleware(request: Request, call_next):
    """Assign each browser a strict, anonymous HttpOnly session cookie (no accounts/passwords)."""
    existing = _valid_session_id(request.cookies.get(COOKIE_NAME))
    sid = existing or secrets.token_urlsafe(24)
    request.state.session_id = sid
    response = await call_next(request)
    if not existing:
        response.set_cookie(
            key=COOKIE_NAME,
            value=sid,
            httponly=True,
            samesite="lax",
            secure=(request.url.scheme == "https"),
            max_age=86400,
            path="/",
        )
    if request.url.path == "/" or request.url.path.endswith((".html", ".js", ".css")):
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
        response.headers["Pragma"] = "no-cache"
    return response


def get_session_id(request: Request) -> str:
    sid = getattr(request.state, "session_id", None)
    if sid:
        return sid
    cookie_sid = _valid_session_id(request.cookies.get(COOKIE_NAME))
    return cookie_sid or secrets.token_urlsafe(24)


def _public_job(job: dict[str, Any]) -> dict[str, Any]:
    """Return a copy of a job dict without leaking internal session identifiers."""
    return {k: v for k, v in job.items() if k != "session_id"}


def _require_own_job(job_id: str, sid: str) -> dict[str, Any]:
    """Resolve a job strictly owned by `sid`, returning 404 if missing or owned by another session."""
    with _jobs_lock:
        live = active_jobs.get(job_id)
        if live is not None:
            if live.get("session_id") != sid:
                raise HTTPException(status_code=404, detail="Job not found")
            return live

    persisted = get_job(job_id, session_id=sid)
    if not persisted:
        raise HTTPException(status_code=404, detail="Job not found")
    return persisted


class FilterParams(BaseModel):
    min_area_m2: float | None = Field(default=None, ge=0)
    max_area_m2: float | None = Field(default=None, ge=0)
    min_confidence: float | None = Field(default=None, ge=0, le=1)
    min_height_m: float | None = Field(default=None, ge=0)
    max_height_m: float | None = Field(default=None, ge=0)
    include_unknown_height: bool = True
    include_unknown_confidence: bool = True


class QuadkeysRequest(BaseModel):
    country: str | None = None
    aoi_geojson: dict[str, Any] | None = None


class ExtractRequest(BaseModel):
    label: str | None = None
    data_source: DataSourceType = "both"
    country: str | None = None
    aoi_geojson: dict[str, Any] | None = None
    clip_mode: Literal["clip", "intersects", "centroid"] = "clip"
    output_format: FormatType = "gpkg"
    target_crs: CRSType = "EPSG:4326"
    add_metrics: bool = True
    clean_geometries: bool = True
    filters: FilterParams = Field(default_factory=FilterParams)
    hybrid_strategy: HybridStrategyType = "osm_priority"
    overlap_threshold: float = Field(default=0.25, ge=0.05, le=0.95)
    prefer_subdivided: bool = True
    max_tiles: int | None = Field(default=None, ge=1)
    overpass_elements: list[dict[str, Any]] | None = None


class ReexportRequest(BaseModel):
    output_format: FormatType = "gpkg"
    target_crs: CRSType = "EPSG:4326"
    add_metrics: bool = True
    export_source: ExportSourceType = "hybrid"
    hybrid_strategy: HybridStrategyType = "osm_priority"
    overlap_threshold: float = Field(default=0.25, ge=0.05, le=0.95)
    prefer_subdivided: bool = True
    filters: FilterParams = Field(default_factory=FilterParams)


class FetchOsmRequest(BaseModel):
    hybrid_strategy: HybridStrategyType = "osm_priority"
    overlap_threshold: float = Field(default=0.25, ge=0.05, le=0.95)
    prefer_subdivided: bool = True
    overpass_elements: list[dict[str, Any]] | None = None


class UrbanDensityRequest(BaseModel):
    source: SourceViewType = "maxar"
    floor_height_m: float = Field(default=3.0, ge=2.0, le=6.0)
    default_floors: int = Field(default=1, ge=1, le=20)
    cell_size_m: int = Field(default=100, ge=50, le=5000)


def _bbox_to_polygon_geojson(bbox: list[str]) -> dict[str, Any]:
    south, north, west, east = [float(v) for v in bbox]
    return {
        "type": "Polygon",
        "coordinates": [
            [
                [west, south],
                [east, south],
                [east, north],
                [west, north],
                [west, south],
            ]
        ],
    }


def _safe_name_from_job(job: dict[str, Any]) -> str:
    raw = str(job.get("label") or job.get("country") or "aoi").lower()
    return re.sub(r"[^a-z0-9_]+", "_", raw).strip("_") or "aoi"


def _run_job(job_id: str, req: ExtractRequest, cancel_event: threading.Event) -> None:
    with _jobs_lock:
        job = active_jobs.get(job_id)
    if job is None:
        return

    if cancel_event.is_set():
        job["status"] = "cancelled"
        job["step"] = "cancelled"
        job["message"] = "Job cancelled before starting."
        job["logs"].append("[CANCELLED] Job cancelled before starting.")
        save_job(job)
        with _jobs_lock:
            active_jobs.pop(job_id, None)
            job_cancel_events.pop(job_id, None)
        return

    job["status"] = "running"
    save_job(job)

    def on_progress(percent: int, step: str, message: str) -> None:
        job["progress"] = percent
        job["step"] = step
        job["message"] = message
        job["logs"].append(f"[{percent}%] {message}")

    try:
        result = run_extraction_pipeline(
            output_dir=OUTPUTS_DIR / job_id,
            output_format=req.output_format,
            data_source=req.data_source,
            country=req.country,
            aoi_geojson=req.aoi_geojson,
            clip_mode=req.clip_mode,
            target_crs=req.target_crs,
            add_metrics=req.add_metrics,
            clean_geometries=req.clean_geometries,
            filters=req.filters.model_dump(),
            hybrid_strategy=req.hybrid_strategy,
            overlap_threshold=req.overlap_threshold,
            prefer_subdivided=req.prefer_subdivided,
            max_tiles=req.max_tiles,
            overpass_elements=req.overpass_elements,
            progress_callback=on_progress,
            cancel_event=cancel_event,
        )
        job["status"] = "completed"
        job["progress"] = 100
        job["resolved_crs"] = result["resolved_crs"]
        job["result"] = result
    except ExtractionCancelledError:
        job["status"] = "cancelled"
        job["step"] = "cancelled"
        job["message"] = "Extraction cancelled by user."
        job["logs"].append("[CANCELLED] Extraction stopped cleanly.")
    except Exception as exc:
        job["status"] = "failed"
        job["step"] = "failed"
        job["message"] = str(exc)
        job["logs"].append(f"[ERROR] {exc}")
    finally:
        with _jobs_lock:
            still_active = job_id in active_jobs
            active_jobs.pop(job_id, None)
            job_cancel_events.pop(job_id, None)
        # Only persist if the user did not already clear/delete the session while running
        if still_active:
            save_job(job)
        else:
            shutil.rmtree(OUTPUTS_DIR / job_id, ignore_errors=True)


@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    return Response(content=FAVICON_SVG, media_type="image/svg+xml")


@app.get("/api/countries")
def api_countries():
    try:
        return {"countries": list_available_countries()}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Failed to fetch countries: {exc}")


def _fetch_osm_relation_polygon(osm_id: Any) -> dict[str, Any] | None:
    """Fetch exact OSM administrative MultiPolygon/Polygon boundary for an OSM relation ID."""
    try:
        resp = requests.get(
            f"https://polygons.openstreetmap.fr/get_geojson.py?id={int(osm_id)}&params=0",
            headers={"User-Agent": NOMINATIM_HEADERS["User-Agent"]},
            timeout=6,
        )
        if not resp.ok:
            return None
        geom = resp.json()
        if isinstance(geom, dict) and geom.get("type") in ("Polygon", "MultiPolygon"):
            return geom
    except Exception:
        pass
    return None


@app.get("/api/geocode")
def api_geocode(q: str = Query(..., min_length=2)):
    results: list[dict[str, Any]] = []
    last_err: Exception | None = None

    # 1. Primary: Nominatim (full administrative polygons)
    try:
        resp = requests.get(
            NOMINATIM_URL,
            params={
                "q": q,
                "format": "jsonv2",
                "polygon_geojson": 1,
                "limit": 6,
            },
            headers=NOMINATIM_HEADERS,
            timeout=10,
        )
        resp.raise_for_status()
        items = resp.json()
        for item in items:
            geojson = item.get("geojson")
            bbox = item.get("boundingbox")
            has_polygon = bool(
                geojson and geojson.get("type") in ("Polygon", "MultiPolygon")
            )
            if not has_polygon and bbox and len(bbox) == 4:
                geojson = _bbox_to_polygon_geojson(bbox)
            if not geojson:
                continue
            results.append(
                {
                    "display_name": item.get("display_name", q),
                    "category": item.get("category", ""),
                    "type": item.get("type", ""),
                    "has_polygon": has_polygon,
                    "geojson": geojson,
                }
            )
        if results:
            return {"results": results}
    except Exception as exc:
        last_err = exc
        logger.warning("Nominatim geocode failed, trying Photon + OSM Polygons fallback: %s", exc)

    # 2. Fallback 1: Photon (Komoot) + real OSM relation polygon enrichment
    try:
        resp = requests.get(
            "https://photon.komoot.io/api/",
            params={"q": q, "limit": 6},
            headers={"User-Agent": NOMINATIM_HEADERS["User-Agent"]},
            timeout=10,
        )
        resp.raise_for_status()
        feats = resp.json().get("features", [])

        rel_ids = {
            int(f["properties"]["osm_id"])
            for f in feats
            if (f.get("properties") or {}).get("osm_type") == "R"
            and (f.get("properties") or {}).get("osm_id")
        }
        poly_by_rel: dict[int, dict[str, Any]] = {}
        if rel_ids:
            with ThreadPoolExecutor(max_workers=min(6, len(rel_ids))) as pool:
                futs = {pool.submit(_fetch_osm_relation_polygon, rid): rid for rid in rel_ids}
                for fut, rid in futs.items():
                    geom = fut.result()
                    if geom:
                        poly_by_rel[rid] = geom

        for feat in feats:
            props = feat.get("properties") or {}
            geom = feat.get("geometry") or {}
            coords = geom.get("coordinates") or []
            osm_type = props.get("osm_type")
            osm_id = props.get("osm_id")

            geojson = None
            has_polygon = False
            if osm_type == "R" and osm_id and int(osm_id) in poly_by_rel:
                geojson = poly_by_rel[int(osm_id)]
                has_polygon = True
            else:
                ext = props.get("extent")  # [min_lon, max_lat, max_lon, min_lat]
                if ext and len(ext) == 4:
                    geojson = _bbox_to_polygon_geojson([ext[3], ext[1], ext[0], ext[2]])
                elif len(coords) >= 2:
                    lon, lat = float(coords[0]), float(coords[1])
                    d = 0.03
                    geojson = _bbox_to_polygon_geojson([lat - d, lat + d, lon - d, lon + d])

            if not geojson:
                continue
            parts = [props.get("name"), props.get("city"), props.get("state"), props.get("country")]
            display_name = ", ".join(p for p in parts if p) or q
            results.append(
                {
                    "display_name": display_name,
                    "category": props.get("osm_key", ""),
                    "type": props.get("osm_value", ""),
                    "has_polygon": has_polygon,
                    "geojson": geojson,
                }
            )
        if results:
            return {"results": results}
    except Exception as exc:
        last_err = exc
        logger.warning("Photon geocode failed, trying Open-Meteo fallback: %s", exc)

    # 3. Fallback 2: Open-Meteo Geocoding — last resort
    try:
        resp = requests.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            params={"name": q, "count": 6, "format": "json"},
            timeout=10,
        )
        resp.raise_for_status()
        for item in resp.json().get("results", []):
            lat = float(item["latitude"])
            lon = float(item["longitude"])
            d = 0.035
            parts = [item.get("name"), item.get("admin1"), item.get("country")]
            results.append(
                {
                    "display_name": ", ".join(p for p in parts if p) or q,
                    "category": "place",
                    "type": item.get("feature_code", ""),
                    "has_polygon": False,
                    "geojson": _bbox_to_polygon_geojson([lat - d, lat + d, lon - d, lon + d]),
                }
            )
        return {"results": results}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Geocoding failed: {last_err or exc}")


@app.post("/api/upload-aoi")
async def api_upload_aoi(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing filename.")
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    try:
        return parse_uploaded_aoi(content, file.filename)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not parse AOI file: {exc}")


@app.post("/api/quadkeys")
def api_quadkeys(req: QuadkeysRequest):
    if not req.country and not req.aoi_geojson:
        raise HTTPException(
            status_code=400, detail="Provide either 'country' or 'aoi_geojson'."
        )
    try:
        return get_quadkeys_geojson(country=req.country, aoi_geojson=req.aoi_geojson)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.delete("/api/session/clear")
def api_session_clear(sid: str = Depends(get_session_id)):
    """Immediately cancel any active jobs and erase all session records and files for this browser."""
    active_ids: list[str] = []
    with _jobs_lock:
        for jid, live in list(active_jobs.items()):
            if live.get("session_id") == sid:
                ev = job_cancel_events.pop(jid, None)
                if ev:
                    ev.set()
                active_jobs.pop(jid, None)
                active_ids.append(jid)

    db_ids = delete_session_jobs(sid)
    all_ids = set(active_ids) | set(db_ids)
    for jid in all_ids:
        shutil.rmtree(OUTPUTS_DIR / jid, ignore_errors=True)

    return {"cleared": True, "deleted_jobs": len(all_ids)}


@app.get("/api/jobs")
def api_list_jobs(
    limit: int = Query(default=50, ge=1, le=200),
    sid: str = Depends(get_session_id),
):
    persisted = list_jobs(session_id=sid, limit=limit)
    by_id = {j["job_id"]: j for j in persisted}
    with _jobs_lock:
        for jid, live in active_jobs.items():
            if live.get("session_id") == sid:
                compact = {
                    k: v
                    for k, v in live.items()
                    if k not in ("aoi_geojson", "session_id")
                }
                by_id[jid] = compact
    merged = sorted(
        by_id.values(), key=lambda x: x.get("created_at", ""), reverse=True
    )
    return {"jobs": merged[:limit], "ttl_seconds": SESSION_TTL_SECONDS}


@app.post("/api/extract")
def api_extract(req: ExtractRequest, sid: str = Depends(get_session_id)):
    if not req.country and not req.aoi_geojson:
        raise HTTPException(
            status_code=400,
            detail="Provide either a country or an AOI geometry to extract.",
        )

    job_id = str(uuid.uuid4())[:8]
    cancel_event = threading.Event()

    label = req.label or req.country or "AOI"
    job: dict[str, Any] = {
        "job_id": job_id,
        "session_id": sid,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "label": label,
        "country": req.country,
        "has_aoi": req.aoi_geojson is not None,
        "aoi_geojson": req.aoi_geojson,
        "data_source": req.data_source,
        "clip_mode": req.clip_mode,
        "output_format": req.output_format,
        "target_crs": req.target_crs,
        "resolved_crs": None,
        "add_metrics": req.add_metrics,
        "clean_geometries": req.clean_geometries,
        "filters": req.filters.model_dump(),
        "max_tiles": req.max_tiles,
        "status": "queued",
        "progress": 0,
        "step": "queued",
        "message": "Job queued...",
        "logs": ["Job queued..."],
        "result": None,
    }
    with _jobs_lock:
        job_cancel_events[job_id] = cancel_event
        active_jobs[job_id] = job
    save_job(job)

    executor.submit(_run_job, job_id, req, cancel_event)
    return {"job_id": job_id}


@app.post("/api/jobs/{job_id}/cancel")
def api_job_cancel(job_id: str, sid: str = Depends(get_session_id)):
    with _jobs_lock:
        job = active_jobs.get(job_id)
        event = job_cancel_events.get(job_id)
        if job is not None:
            if job.get("session_id") != sid:
                raise HTTPException(status_code=404, detail="Job not found")
            if event:
                event.set()
            job["status"] = "cancelling"
            job["logs"].append("[INFO] Cancellation requested...")
            save_job(job)
            return {"status": "cancelling", "message": "Cancellation signal sent."}

    existing = get_job(job_id, session_id=sid)
    if not existing:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"status": existing["status"], "message": "Job already finished."}


@app.post("/api/jobs/{job_id}/fetch-osm")
def api_job_fetch_osm(
    job_id: str,
    req: FetchOsmRequest | None = None,
    sid: str = Depends(get_session_id),
):
    """Fetch OpenStreetMap buildings on demand for a Maxar-only job and build the Hybrid layer."""
    job = _require_own_job(job_id, sid)
    if job.get("status") != "completed" or not job.get("result"):
        raise HTTPException(
            status_code=400, detail="Only completed jobs can fetch OSM data."
        )

    opts = req or FetchOsmRequest()
    old_res = job["result"]
    utm_crs = old_res.get("utm_crs") or "EPSG:3857"
    aoi_area_m2 = old_res.get("aoi_area_m2")

    try:
        osm_update = fetch_osm_for_existing_job(
            output_dir=OUTPUTS_DIR / job_id,
            aoi_geojson=job.get("aoi_geojson"),
            clip_mode=job.get("clip_mode", "clip"),
            clean_geometries=job.get("clean_geometries", True),
            utm_crs=utm_crs,
            aoi_area_m2=aoi_area_m2,
            filters=job.get("filters"),
            hybrid_strategy=opts.hybrid_strategy,
            overlap_threshold=opts.overlap_threshold,
            prefer_subdivided=opts.prefer_subdivided,
            overpass_elements=opts.overpass_elements,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Overpass OSM error: {exc}")

    merged_result = {**old_res, **osm_update}
    job["data_source"] = "both"
    job["result"] = merged_result
    job["logs"].append(f"[OSM] {osm_update['osm_message']}")
    save_job(job)
    return _public_job(job)


@app.post("/api/jobs/{job_id}/reexport")
def api_job_reexport(
    job_id: str,
    req: ReexportRequest,
    sid: str = Depends(get_session_id),
):
    """Apply new filters, hybrid rules, source selection (or all_layers GPKG), format, or CRS."""
    job = _require_own_job(job_id, sid)
    if job.get("status") != "completed" or not job.get("result"):
        raise HTTPException(
            status_code=400, detail="Only completed jobs can be re-exported."
        )

    old_res = job["result"]
    safe_name = _safe_name_from_job(job)
    utm_crs = old_res.get("utm_crs") or "EPSG:3857"
    aoi_area_m2 = old_res.get("aoi_area_m2")

    try:
        new_res = reexport_from_master(
            output_dir=OUTPUTS_DIR / job_id,
            safe_name=safe_name,
            output_format=req.output_format,
            target_crs=req.target_crs,
            filters=req.filters.model_dump(),
            add_metrics=req.add_metrics,
            utm_crs=utm_crs,
            aoi_area_m2=aoi_area_m2,
            export_source=req.export_source,
            hybrid_strategy=req.hybrid_strategy,
            overlap_threshold=req.overlap_threshold,
            prefer_subdivided=req.prefer_subdivided,
            aoi_geojson=job.get("aoi_geojson"),
        )
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Re-export failed: {exc}")

    merged_result = {**old_res, **new_res}
    job["output_format"] = "gpkg" if req.export_source == "all_layers" else req.output_format
    job["target_crs"] = req.target_crs
    job["resolved_crs"] = new_res["resolved_crs"]
    job["add_metrics"] = req.add_metrics
    job["filters"] = req.filters.model_dump()
    job["result"] = merged_result
    job["logs"].append(
        f"[RE-EXPORT] {req.export_source.upper()} -> {job['output_format'].upper()} ({new_res['resolved_crs']})"
    )
    save_job(job)
    return _public_job(job)


@app.get("/api/jobs/{job_id}/download-bundle")
def api_job_download_bundle(
    job_id: str,
    target_crs: CRSType = Query(default="EPSG:4326"),
    sid: str = Depends(get_session_id),
):
    """Generate and download a single multi-layer GeoPackage containing all available layers."""
    job = _require_own_job(job_id, sid)
    if job.get("status") != "completed" or not job.get("result"):
        raise HTTPException(status_code=404, detail="Job not available")

    res = job["result"]
    try:
        bundle_path, _, _ = export_multilayer_gpkg(
            output_dir=OUTPUTS_DIR / job_id,
            safe_name=_safe_name_from_job(job),
            target_crs=target_crs,
            utm_crs=res.get("utm_crs") or "EPSG:3857",
            filters=job.get("filters"),
            add_metrics=job.get("add_metrics", True),
            aoi_geojson=job.get("aoi_geojson"),
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"GPKG bundle error: {exc}")

    return FileResponse(bundle_path, filename=bundle_path.name)


@app.delete("/api/jobs/{job_id}")
def api_job_delete(job_id: str, sid: str = Depends(get_session_id)):
    _require_own_job(job_id, sid)
    with _jobs_lock:
        live = active_jobs.get(job_id)
        if live is not None and live.get("session_id") == sid:
            ev = job_cancel_events.pop(job_id, None)
            if ev:
                ev.set()
            active_jobs.pop(job_id, None)

    delete_job_record(job_id, session_id=sid)
    job_dir = OUTPUTS_DIR / job_id
    if job_dir.exists():
        shutil.rmtree(job_dir, ignore_errors=True)

    return {"deleted": True, "job_id": job_id}


@app.get("/api/jobs/{job_id}")
def api_job_status(job_id: str, sid: str = Depends(get_session_id)):
    job = _require_own_job(job_id, sid)
    return _public_job(job)


@app.get("/api/jobs/{job_id}/preview")
def api_job_preview(
    job_id: str,
    source: SourceViewType | None = Query(default=None),
    sid: str = Depends(get_session_id),
):
    job = _require_own_job(job_id, sid)
    if job.get("status") != "completed" or not job.get("result"):
        raise HTTPException(status_code=404, detail="Preview not available")

    res = job["result"]
    if source is not None:
        previews = res.get("previews") or {}
        if source in previews:
            p = Path(previews[source]["preview_file"])
            if p.exists():
                return FileResponse(p, media_type="application/geo+json")
        if source == "maxar":
            p = Path(res["preview_file"])
            if p.exists():
                return FileResponse(p, media_type="application/geo+json")
        raise HTTPException(status_code=404, detail=f"Preview for '{source}' not available")

    preview_file = Path(res["preview_file"])
    if not preview_file.exists():
        raise HTTPException(status_code=404, detail="Preview file missing")
    return FileResponse(preview_file, media_type="application/geo+json")


@app.get("/api/jobs/{job_id}/download")
def api_job_download(job_id: str, sid: str = Depends(get_session_id)):
    job = _require_own_job(job_id, sid)
    if job.get("status") != "completed" or not job.get("result"):
        raise HTTPException(status_code=404, detail="Download not available")
    output_file = Path(job["result"]["output_file"])
    if not output_file.exists():
        raise HTTPException(status_code=404, detail="Output file missing")
    return FileResponse(output_file, filename=output_file.name)


@app.post("/api/jobs/{job_id}/osm-compare")
def api_job_osm_compare(job_id: str, sid: str = Depends(get_session_id)):
    job = _require_own_job(job_id, sid)
    if job.get("status") != "completed":
        raise HTTPException(
            status_code=400, detail="Only completed jobs can be compared with OSM."
        )
    try:
        return compare_job_with_osm(
            output_dir=OUTPUTS_DIR / job_id,
            filters=job.get("filters"),
        )
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"OSM Overpass error: {exc}")


@app.get("/api/jobs/{job_id}/osm-missing-download")
def api_job_osm_missing_download(job_id: str, sid: str = Depends(get_session_id)):
    _require_own_job(job_id, sid)
    missing_file = OUTPUTS_DIR / job_id / "exports" / "missing_in_osm.geojson"
    if not missing_file.exists():
        raise HTTPException(
            status_code=404, detail="Run OSM comparison first to generate this file."
        )
    return FileResponse(
        missing_file,
        media_type="application/geo+json",
        filename=f"{job_id}_missing_in_osm.geojson",
    )


@app.post("/api/jobs/{job_id}/urban-density")
def api_job_urban_density(
    job_id: str,
    req: UrbanDensityRequest,
    sid: str = Depends(get_session_id),
):
    job = _require_own_job(job_id, sid)
    if job.get("status") != "completed" or not job.get("result"):
        raise HTTPException(
            status_code=400, detail="Only completed jobs can run urban density analysis."
        )
    try:
        return compute_urban_density(
            output_dir=OUTPUTS_DIR / job_id,
            source=req.source,
            aoi_geojson=job.get("aoi_geojson"),
            filters=job.get("filters"),
            utm_crs=job["result"].get("utm_crs"),
            floor_height_m=req.floor_height_m,
            default_floors=req.default_floors,
            cell_size_m=req.cell_size_m,
        )
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Urban density error: {exc}")


@app.get("/api/jobs/{job_id}/urban-density-download")
def api_job_urban_density_download(
    job_id: str,
    fmt: Literal["gpkg", "geojson", "csv"] = Query(default="gpkg"),
    sid: str = Depends(get_session_id),
):
    _require_own_job(job_id, sid)
    file_map = {
        "gpkg": ("urban_density_grid.gpkg", f"{job_id}_densidade_urbana.gpkg"),
        "geojson": ("urban_density_grid.geojson", f"{job_id}_densidade_urbana.geojson"),
        "csv": ("urban_density_summary.csv", f"{job_id}_resumo_urbanistico.csv"),
    }
    src_name, dl_name = file_map[fmt]
    path = OUTPUTS_DIR / job_id / "exports" / src_name
    if not path.exists():
        raise HTTPException(
            status_code=404, detail="Run Urban Density Analysis first."
        )
    return FileResponse(path, filename=dl_name)


app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
