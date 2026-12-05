"""
FastAPI backend for MaxarFootprintsExtraction web application (Phase 1).
"""

from __future__ import annotations

import threading
import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any, Literal

import requests
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.extractor import (
    ExtractionCancelledError,
    clear_tile_cache,
    get_cache_stats,
    get_quadkeys_geojson,
    list_available_countries,
    parse_uploaded_aoi,
    run_extraction_pipeline,
)

BASE_DIR = Path(__file__).resolve().parent.parent
OUTPUTS_DIR = BASE_DIR / "outputs"
FRONTEND_DIR = BASE_DIR / "frontend"

OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Maxar Footprints Extraction", version="2.1.0")
executor = ThreadPoolExecutor(max_workers=2)

# In-memory job store and cancellation events
jobs: dict[str, dict[str, Any]] = {}
job_cancel_events: dict[str, threading.Event] = {}

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
NOMINATIM_HEADERS = {
    "User-Agent": "MaxarFootprintsExtraction/2.1 (https://github.com/edgarfigueira/MaxarFootprintsExtraction)",
    "Accept-Language": "pt,en;q=0.8",
}

FAVICON_SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    '<rect width="64" height="64" rx="14" fill="#0ea5e9"/>'
    '<path d="M32 12L52 32L32 52L12 32Z" fill="#0b0f17"/>'
    '<path d="M32 22L42 32L32 42L22 32Z" fill="#38bdf8"/>'
    "</svg>"
)


class QuadkeysRequest(BaseModel):
    country: str | None = None
    aoi_geojson: dict[str, Any] | None = None


class ExtractRequest(BaseModel):
    country: str | None = None
    aoi_geojson: dict[str, Any] | None = None
    clip_mode: Literal["clip", "intersects", "centroid"] = "clip"
    output_format: Literal["geojson", "gpkg", "shp"] = "gpkg"
    max_tiles: int | None = Field(default=None, ge=1)
    use_cache: bool = True


def _bbox_to_polygon_geojson(bbox: list[str]) -> dict[str, Any]:
    """Convert Nominatim boundingbox [south, north, west, east] to a GeoJSON Polygon."""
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


def _run_job(job_id: str, req: ExtractRequest, cancel_event: threading.Event) -> None:
    job = jobs[job_id]
    if cancel_event.is_set():
        job["status"] = "cancelled"
        job["message"] = "Job cancelled before starting."
        job["logs"].append("[CANCELLED] Job cancelled before starting.")
        return

    job["status"] = "running"

    def on_progress(percent: int, step: str, message: str) -> None:
        job["progress"] = percent
        job["step"] = step
        job["message"] = message
        job["logs"].append(f"[{percent}%] {message}")

    try:
        result = run_extraction_pipeline(
            output_dir=OUTPUTS_DIR / job_id,
            output_format=req.output_format,
            country=req.country,
            aoi_geojson=req.aoi_geojson,
            clip_mode=req.clip_mode,
            max_tiles=req.max_tiles,
            use_cache=req.use_cache,
            progress_callback=on_progress,
            cancel_event=cancel_event,
        )
        job["status"] = "completed"
        job["progress"] = 100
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


@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    return Response(content=FAVICON_SVG, media_type="image/svg+xml")


@app.get("/api/countries")
def api_countries():
    try:
        return {"countries": list_available_countries()}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Failed to fetch countries: {exc}")


@app.get("/api/geocode")
def api_geocode(q: str = Query(..., min_length=2)):
    """Proxy location search to OpenStreetMap Nominatim with administrative polygon geometry."""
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
            timeout=15,
        )
        resp.raise_for_status()
        items = resp.json()
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Nominatim search failed: {exc}")

    results = []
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
    return {"results": results}


@app.post("/api/upload-aoi")
async def api_upload_aoi(file: UploadFile = File(...)):
    """Accept a GeoJSON, GeoPackage, KML, or zipped Shapefile and return a normalized EPSG:4326 AOI."""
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
    """Return QuadKey grid GeoJSON and download size estimate for a country or AOI."""
    if not req.country and not req.aoi_geojson:
        raise HTTPException(
            status_code=400, detail="Provide either 'country' or 'aoi_geojson'."
        )
    try:
        return get_quadkeys_geojson(country=req.country, aoi_geojson=req.aoi_geojson)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.get("/api/cache")
def api_cache_stats():
    return get_cache_stats()


@app.delete("/api/cache")
def api_cache_clear():
    return clear_tile_cache()


@app.post("/api/extract")
def api_extract(req: ExtractRequest):
    if not req.country and not req.aoi_geojson:
        raise HTTPException(
            status_code=400,
            detail="Provide either a country or an AOI geometry to extract.",
        )

    job_id = str(uuid.uuid4())[:8]
    cancel_event = threading.Event()
    job_cancel_events[job_id] = cancel_event

    jobs[job_id] = {
        "job_id": job_id,
        "country": req.country,
        "has_aoi": req.aoi_geojson is not None,
        "clip_mode": req.clip_mode,
        "output_format": req.output_format,
        "max_tiles": req.max_tiles,
        "use_cache": req.use_cache,
        "status": "queued",
        "progress": 0,
        "step": "queued",
        "message": "Job queued...",
        "logs": ["Job queued..."],
        "result": None,
    }
    executor.submit(_run_job, job_id, req, cancel_event)
    return {"job_id": job_id}


@app.post("/api/jobs/{job_id}/cancel")
def api_job_cancel(job_id: str):
    job = jobs.get(job_id)
    event = job_cancel_events.get(job_id)
    if not job or not event:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["status"] in ("completed", "failed", "cancelled"):
        return {"status": job["status"], "message": "Job already finished."}

    event.set()
    job["status"] = "cancelling"
    job["logs"].append("[INFO] Cancellation requested...")
    return {"status": "cancelling", "message": "Cancellation signal sent."}


@app.get("/api/jobs/{job_id}")
def api_job_status(job_id: str):
    job = jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@app.get("/api/jobs/{job_id}/preview")
def api_job_preview(job_id: str):
    job = jobs.get(job_id)
    if not job or job.get("status") != "completed":
        raise HTTPException(status_code=404, detail="Preview not available")
    preview_file = Path(job["result"]["preview_file"])
    if not preview_file.exists():
        raise HTTPException(status_code=404, detail="Preview file missing")
    return FileResponse(preview_file, media_type="application/geo+json")


@app.get("/api/jobs/{job_id}/download")
def api_job_download(job_id: str):
    job = jobs.get(job_id)
    if not job or job.get("status") != "completed":
        raise HTTPException(status_code=404, detail="Download not available")
    output_file = Path(job["result"]["output_file"])
    if not output_file.exists():
        raise HTTPException(status_code=404, detail="Output file missing")
    return FileResponse(output_file, filename=output_file.name)


app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
