"""
Core dual-source geospatial extraction, conflation & urban analysis pipeline
for Microsoft GlobalMLBuildingFootprints (Maxar/Vexcel) + OpenStreetMap (Overpass).

v4.0 capabilities:
- Dual-source non-destructive extraction: preserves full Maxar & full OSM masters
- Intelligent configurable Hybrid conflation (osm_priority / maxar_priority, overlap threshold,
  block-subdivision detection, mutual height & semantic tag inheritance)
- OSM relation outer+inner ring support (courtyards/holes) + semantic tags (building, levels, height, name)
- Graceful OSM fallback: if Overpass fails or area is too large, Maxar extraction still succeeds
  and OSM can be fetched later from the Analysis tab
- Per-source metric stats, side-by-side comparison, & preliminary urban density analysis (using real OSM levels)
- Multi-layer GeoPackage (.gpkg) bundle export (maxar_footprints, osm_buildings, hybrid_merged,
  urban_density_grid, aoi_boundary) alongside single-layer exports across 6 formats & 4 CRSs
"""

from __future__ import annotations

import gzip
import json
import logging
import math
import re
import shutil
import tempfile
import threading
import zipfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any, Callable, Literal

import geopandas as gpd
import pandas as pd
import requests
from shapely import make_valid
from shapely.geometry import LineString, Polygon, box, mapping, shape
from shapely.geometry.base import BaseGeometry
from shapely.ops import polygonize, unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent

DATASET_LINKS_URL = (
    "https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv"
)

OVERPASS_REGIONAL_ENDPOINTS: dict[str, str] = {
    "eu": "https://ovp.dresel.systems/api/interpreter",
    "na": "https://ovp.dresel.systems/api-na/interpreter",
    "ca": "https://ovp.dresel.systems/api-ca/interpreter",
    "sa": "https://ovp.dresel.systems/api-sa/interpreter",
    "as": "https://ovp.dresel.systems/api-as/interpreter",
    "af": "https://ovp.dresel.systems/api-af/interpreter",
    "oc": "https://ovp.dresel.systems/api-oc/interpreter",
}

OVERPASS_GLOBAL_ENDPOINTS: list[str] = [
    "https://maps.vk.com/osm/tools/overpass/api/interpreter",
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
]

OVERPASS_ENDPOINTS: list[str] = [
    OVERPASS_REGIONAL_ENDPOINTS["eu"],
    *OVERPASS_GLOBAL_ENDPOINTS,
]

OutputFormat = Literal["geojson", "gpkg", "shp", "parquet", "kml", "csv"]
ClipMode = Literal["clip", "intersects", "centroid"]
TargetCRS = Literal["EPSG:4326", "EPSG:3763", "EPSG:3857", "utm_auto"]
DataSourceMode = Literal["maxar", "osm", "both"]
SourceView = Literal["maxar", "osm", "hybrid"]
ExportSource = Literal["maxar", "osm", "hybrid", "all_layers"]
HybridStrategy = Literal["osm_priority", "maxar_priority"]

PREVIEW_LIMIT = 50000
MAX_OSM_BBOX_DEG = 0.25

_links_cache: pd.DataFrame | None = None
_links_lock = threading.Lock()

_SIZE_RE = re.compile(r"^\s*([0-9]+(?:\.[0-9]+)?)\s*([KMGT]?B)\s*$", re.IGNORECASE)
_NUM_RE = re.compile(r"[-+]?\d+(?:[.,]\d+)?")
_SIZE_MULTIPLIERS = {
    "B": 1,
    "KB": 1024,
    "MB": 1024**2,
    "GB": 1024**3,
    "TB": 1024**4,
}


class ExtractionCancelledError(Exception):
    """Raised when an active extraction job is cancelled by the user."""


def parse_size_to_bytes(size_str: Any) -> int:
    """Convert human-readable size strings like '24.3MB' or '74.7KB' into bytes."""
    if not isinstance(size_str, str):
        return 0
    match = _SIZE_RE.match(size_str)
    if not match:
        return 0
    value = float(match.group(1))
    unit = match.group(2).upper()
    return int(value * _SIZE_MULTIPLIERS.get(unit, 1))


def _parse_numeric_tag(val: Any, default: float = -1.0) -> float:
    """Parse OSM numeric tags like '12 m', '3.5', '2;3', '12,5m' into float."""
    if val is None:
        return default
    if isinstance(val, (int, float)):
        return float(val) if math.isfinite(val) else default
    s = str(val).strip()
    if not s:
        return default
    match = _NUM_RE.search(s)
    if not match:
        return default
    try:
        num = float(match.group(0).replace(",", "."))
        return num if num > 0 else default
    except ValueError:
        return default


def quadkey_to_bbox(quadkey: str) -> tuple[float, float, float, float]:
    """Convert a Bing Maps QuadKey string into a WGS84 (min_lon, min_lat, max_lon, max_lat) bbox."""
    tile_x = 0
    tile_y = 0
    zoom = len(quadkey)
    for i, digit in enumerate(quadkey):
        mask = 1 << (zoom - i - 1)
        if digit == "1":
            tile_x |= mask
        elif digit == "2":
            tile_y |= mask
        elif digit == "3":
            tile_x |= mask
            tile_y |= mask

    n = 1 << zoom
    min_lon = tile_x / n * 360.0 - 180.0
    max_lon = (tile_x + 1) / n * 360.0 - 180.0
    max_lat = math.degrees(math.atan(math.sinh(math.pi * (1.0 - 2.0 * tile_y / n))))
    min_lat = math.degrees(
        math.atan(math.sinh(math.pi * (1.0 - 2.0 * (tile_y + 1) / n)))
    )
    return (min_lon, min_lat, max_lon, max_lat)


def get_dataset_links(force_refresh: bool = False) -> pd.DataFrame:
    global _links_cache
    with _links_lock:
        if _links_cache is None or force_refresh:
            df = pd.read_csv(DATASET_LINKS_URL, dtype={"QuadKey": str})
            df["QuadKey"] = df["QuadKey"].astype(str).str.strip()
            df["size_bytes"] = df["Size"].apply(parse_size_to_bytes)
            bboxes = [quadkey_to_bbox(qk) for qk in df["QuadKey"]]
            df["min_lon"] = [b[0] for b in bboxes]
            df["min_lat"] = [b[1] for b in bboxes]
            df["max_lon"] = [b[2] for b in bboxes]
            df["max_lat"] = [b[3] for b in bboxes]
            _links_cache = df
        return _links_cache


def list_available_countries() -> list[dict[str, Any]]:
    df = get_dataset_links()
    grouped = (
        df.groupby("Location", as_index=False)
        .agg(tiles=("QuadKey", "size"), total_size_bytes=("size_bytes", "sum"))
        .rename(columns={"Location": "name"})
        .sort_values("name")
    )
    return grouped.to_dict(orient="records")


def parse_aoi_geometry(aoi_geojson: dict[str, Any]) -> BaseGeometry:
    gtype = aoi_geojson.get("type")
    if gtype == "FeatureCollection":
        geoms = [
            shape(feat["geometry"])
            for feat in aoi_geojson.get("features", [])
            if feat.get("geometry")
        ]
        if not geoms:
            raise ValueError("AOI FeatureCollection contains no geometries.")
        geom = unary_union(geoms)
    elif gtype == "Feature":
        if not aoi_geojson.get("geometry"):
            raise ValueError("AOI Feature has no geometry.")
        geom = shape(aoi_geojson["geometry"])
    else:
        geom = shape(aoi_geojson)

    if not geom.is_valid:
        geom = make_valid(geom)
    if geom.is_empty:
        raise ValueError("AOI geometry is empty.")
    return geom


def parse_uploaded_aoi(file_bytes: bytes, filename: str) -> dict[str, Any]:
    suffix = Path(filename).suffix.lower() or ".geojson"
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir) / f"upload{suffix}"
        tmp_path.write_bytes(file_bytes)

        read_target = f"zip://{tmp_path}" if suffix == ".zip" else str(tmp_path)
        gdf = gpd.read_file(read_target)
        if gdf.empty:
            raise ValueError("Uploaded file contains no features.")

        gdf = gdf.to_crs("EPSG:4326") if gdf.crs is not None else gdf.set_crs("EPSG:4326")
        poly_gdf = gdf[gdf.geometry.notnull() & ~gdf.geometry.is_empty]
        poly_gdf = poly_gdf[
            poly_gdf.geometry.geom_type.isin(["Polygon", "MultiPolygon"])
        ]
        if poly_gdf.empty:
            raise ValueError(
                "Uploaded file must contain at least one Polygon or MultiPolygon geometry."
            )

        merged = unary_union(poly_gdf.geometry.values)
        if not merged.is_valid:
            merged = make_valid(merged)

        return {
            "geometry": mapping(merged),
            "bbox": list(merged.bounds),
            "feature_count": int(len(poly_gdf)),
            "filename": filename,
        }


def find_matching_links(
    country: str | None = None,
    aoi_geojson: dict[str, Any] | None = None,
) -> pd.DataFrame:
    df = get_dataset_links()

    if aoi_geojson is not None:
        aoi_geom = parse_aoi_geometry(aoi_geojson)
        minx, miny, maxx, maxy = aoi_geom.bounds

        candidates = df[
            (df["max_lon"] >= minx)
            & (df["min_lon"] <= maxx)
            & (df["max_lat"] >= miny)
            & (df["min_lat"] <= maxy)
        ]

        if country:
            candidates = candidates[candidates["Location"] == country]

        prepared_aoi = prep(aoi_geom)
        mask = [
            prepared_aoi.intersects(
                box(row.min_lon, row.min_lat, row.max_lon, row.max_lat)
            )
            for row in candidates.itertuples(index=False)
        ]
        return candidates[mask].copy()

    if country:
        return df[df["Location"] == country].copy()

    raise ValueError("Either 'aoi_geojson' or 'country' must be provided.")


def get_quadkeys_geojson(
    country: str | None = None,
    aoi_geojson: dict[str, Any] | None = None,
) -> dict[str, Any]:
    matched = find_matching_links(country=country, aoi_geojson=aoi_geojson)

    features: list[dict[str, Any]] = []
    total_size_bytes = 0

    for row in matched.itertuples(index=False):
        size_b = int(row.size_bytes)
        total_size_bytes += size_b

        poly = box(row.min_lon, row.min_lat, row.max_lon, row.max_lat)
        features.append(
            {
                "type": "Feature",
                "geometry": mapping(poly),
                "properties": {
                    "QuadKey": row.QuadKey,
                    "Location": row.Location,
                    "Size": row.Size,
                    "size_bytes": size_b,
                    "UploadDate": str(getattr(row, "UploadDate", "")),
                },
            }
        )

    download_sec = total_size_bytes / (4 * 1024 * 1024)
    parse_sec = total_size_bytes / (12 * 1024 * 1024)
    estimated_seconds = max(1, int(round(download_sec + parse_sec))) if features else 0

    osm_eligible = False
    if aoi_geojson is not None:
        try:
            b = parse_aoi_geometry(aoi_geojson).bounds
            osm_eligible = (b[2] - b[0]) <= MAX_OSM_BBOX_DEG and (b[3] - b[1]) <= MAX_OSM_BBOX_DEG
        except Exception:
            osm_eligible = False

    return {
        "type": "FeatureCollection",
        "features": features,
        "summary": {
            "tile_count": len(features),
            "total_size_bytes": total_size_bytes,
            "estimated_seconds": estimated_seconds,
            "osm_eligible": osm_eligible,
        },
    }


def _check_cancelled(cancel_event: threading.Event | None) -> None:
    if cancel_event is not None and cancel_event.is_set():
        raise ExtractionCancelledError("Extraction cancelled by user.")


def _download_tile(
    quadkey: str,
    url: str,
    dest_dir: Path,
    idx: int,
    cancel_event: threading.Event | None,
) -> Path:
    _check_cancelled(cancel_event)
    dest_dir.mkdir(parents=True, exist_ok=True)
    target = dest_dir / f"{quadkey}_{idx}.csv.gz"
    tmp_path = target.with_suffix(f".{threading.get_ident()}.tmp")
    try:
        with requests.get(url, stream=True, timeout=60) as resp:
            resp.raise_for_status()
            with open(tmp_path, "wb") as f:
                for chunk in resp.iter_content(chunk_size=128 * 1024):
                    _check_cancelled(cancel_event)
                    if chunk:
                        f.write(chunk)
        tmp_path.replace(target)
        return target
    except Exception:
        tmp_path.unlink(missing_ok=True)
        raise


def _extract_polygon_only(geom: BaseGeometry | None) -> BaseGeometry | None:
    if geom is None or geom.is_empty:
        return None
    if geom.geom_type in ("Polygon", "MultiPolygon"):
        return geom
    if geom.geom_type == "GeometryCollection":
        polys = [
            g
            for g in geom.geoms
            if g.geom_type in ("Polygon", "MultiPolygon") and not g.is_empty
        ]
        if not polys:
            return None
        return unary_union(polys)
    return None


def _clip_single_geometry(
    geom: BaseGeometry,
    aoi_geom: BaseGeometry | None,
    prepared_aoi: Any | None,
    clip_mode: ClipMode,
) -> BaseGeometry | None:
    if aoi_geom is None or prepared_aoi is None:
        return geom
    if clip_mode == "centroid":
        return geom if prepared_aoi.contains(geom.centroid) else None
    if clip_mode == "intersects":
        return geom if prepared_aoi.intersects(geom) else None
    # clip
    if not prepared_aoi.intersects(geom):
        return None
    if prepared_aoi.contains(geom):
        return geom
    return _extract_polygon_only(geom.intersection(aoi_geom))


def _normalize_schema(gdf: gpd.GeoDataFrame, default_source: str = "maxar") -> gpd.GeoDataFrame:
    """Ensure unified columns across Maxar, OSM, and Hybrid GeoDataFrames (and legacy v2/v3 jobs)."""
    df = gdf.copy()
    defaults: dict[str, Any] = {
        "source": default_source,
        "height": -1.0,
        "levels": -1.0,
        "confidence": -1.0,
        "building_type": "",
        "name": "",
        "osm_id": "",
        "quadkey": "",
        "location": "",
    }
    for col, val in defaults.items():
        if col not in df.columns:
            df[col] = val

    df["source"] = df["source"].fillna(default_source).astype(str)
    df["height"] = pd.to_numeric(df["height"], errors="coerce").fillna(-1.0).astype(float)
    df["levels"] = pd.to_numeric(df["levels"], errors="coerce").fillna(-1.0).astype(float)
    df["confidence"] = pd.to_numeric(df["confidence"], errors="coerce").fillna(-1.0).astype(float)
    for scol in ("building_type", "name", "osm_id", "quadkey", "location"):
        df[scol] = df[scol].fillna("").astype(str)
    return df


def _empty_unified_gdf() -> gpd.GeoDataFrame:
    return gpd.GeoDataFrame(
        {
            "source": pd.Series(dtype="object"),
            "height": pd.Series(dtype="float64"),
            "levels": pd.Series(dtype="float64"),
            "confidence": pd.Series(dtype="float64"),
            "building_type": pd.Series(dtype="object"),
            "name": pd.Series(dtype="object"),
            "osm_id": pd.Series(dtype="object"),
            "quadkey": pd.Series(dtype="object"),
            "location": pd.Series(dtype="object"),
        },
        geometry=gpd.GeoSeries([], crs="EPSG:4326"),
        crs="EPSG:4326",
    )


def _read_tile_features(
    tile_file: Path,
    quadkey: str,
    location: str,
    aoi_geom: BaseGeometry | None,
    prepared_aoi: Any | None,
    clip_mode: ClipMode,
    cancel_event: threading.Event | None,
) -> list[dict[str, Any]]:
    records: list[dict[str, Any]] = []

    with gzip.open(tile_file, "rt", encoding="utf-8") as fh:
        for line_num, line in enumerate(fh, start=1):
            if line_num % 2000 == 0:
                _check_cancelled(cancel_event)

            line = line.strip()
            if not line:
                continue

            feat = json.loads(line)
            raw_geom = feat.get("geometry")
            if not raw_geom:
                continue

            geom = shape(raw_geom)
            if geom.is_empty:
                continue

            clipped = _clip_single_geometry(geom, aoi_geom, prepared_aoi, clip_mode)
            if clipped is None:
                continue

            props = feat.get("properties") or {}
            records.append(
                {
                    "geometry": clipped,
                    "source": "maxar",
                    "height": float(props.get("height", -1.0)),
                    "levels": -1.0,
                    "confidence": float(props.get("confidence", -1.0)),
                    "building_type": "",
                    "name": "",
                    "osm_id": "",
                    "quadkey": quadkey,
                    "location": location,
                }
            )

    return records


def _extract_coord_pairs(geom_pts: Any) -> list[tuple[float, float]]:
    """Convert Overpass geometry points ({lat, lon} dicts or compact [lon, lat] lists) to (lon, lat) pairs."""
    coords: list[tuple[float, float]] = []
    if not isinstance(geom_pts, list):
        return coords
    for p in geom_pts:
        if isinstance(p, dict) and "lon" in p and "lat" in p:
            coords.append((float(p["lon"]), float(p["lat"])))
        elif isinstance(p, (list, tuple)) and len(p) >= 2:
            coords.append((float(p[0]), float(p[1])))
    return coords


def _rings_from_member_geoms(member_geoms: list[Any]) -> list[Polygon]:
    """Assemble closed Polygons from OSM relation ways (supporting multi-way open rings)."""
    polys: list[Polygon] = []
    open_lines: list[LineString] = []
    for geom_pts in member_geoms:
        coords = _extract_coord_pairs(geom_pts)
        if len(coords) < 2:
            continue
        if len(coords) >= 4 and coords[0] == coords[-1]:
            try:
                p = Polygon(coords)
                if not p.is_valid:
                    p = make_valid(p)
                p = _extract_polygon_only(p)
                if p is not None:
                    polys.append(p)
            except Exception:
                continue
        else:
            open_lines.append(LineString(coords))

    if open_lines:
        for p in polygonize(open_lines):
            if not p.is_valid:
                p = make_valid(p)
            p = _extract_polygon_only(p)
            if p is not None:
                polys.append(p)

    return polys


def _select_overpass_endpoints(
    bbox: tuple[float, float, float, float],
) -> list[tuple[str, bool]]:
    """
    Build an ordered list of (endpoint_url, is_regional) pairs tailored to the AOI bbox.
    Regional ovp.dresel.systems instances come first (fast, free, daily Geofabrik updates),
    followed by global public instances (VK Maps, FOSSGIS, private.coffee).
    """
    min_lon, min_lat, max_lon, max_lat = bbox
    mid_lon = (min_lon + max_lon) / 2.0
    mid_lat = (min_lat + max_lat) / 2.0

    regional_keys: list[str] = []
    # Europe (incl. Azores & Madeira in Geofabrik europe extract)
    if -32.0 <= mid_lon <= 60.0 and 31.0 <= mid_lat <= 72.0:
        regional_keys.append("eu")
    # Africa (incl. Canary Islands & Cape Verde)
    if -26.0 <= mid_lon <= 55.0 and -36.0 <= mid_lat <= 38.0:
        regional_keys.append("af")
    # North America (incl. Mexico)
    if -170.0 <= mid_lon <= -50.0 and 14.0 <= mid_lat <= 84.0:
        regional_keys.append("na")
    # Central America & Caribbean
    if -93.0 <= mid_lon <= -58.0 and 6.0 <= mid_lat <= 28.0:
        regional_keys.append("ca")
    # South America
    if -92.0 <= mid_lon <= -32.0 and -58.0 <= mid_lat <= 14.0:
        regional_keys.append("sa")
    # Oceania
    if (mid_lon >= 110.0 or mid_lon <= -130.0) and -50.0 <= mid_lat <= 22.0:
        regional_keys.append("oc")
    # Asia
    if 25.0 <= mid_lon <= 180.0 and -12.0 <= mid_lat <= 78.0:
        regional_keys.append("as")

    endpoints: list[tuple[str, bool]] = []
    seen: set[str] = set()
    for rk in regional_keys:
        url = OVERPASS_REGIONAL_ENDPOINTS[rk]
        if url not in seen:
            endpoints.append((url, True))
            seen.add(url)
    for url in OVERPASS_GLOBAL_ENDPOINTS:
        if url not in seen:
            endpoints.append((url, False))
            seen.add(url)
    return endpoints


def _extract_overpass_error_snippet(resp: requests.Response) -> str:
    """Turn raw HTTP/HTML/XML Overpass error responses into concise diagnostic text."""
    code = resp.status_code
    if code == 429:
        return "HTTP 429 (rate-limited)"
    if code in (502, 503, 504):
        return f"HTTP {code} (busy/timeout)"
    if code in (403, 406):
        return f"HTTP {code} (server IP blocked)"
    raw = (resp.text or "").strip()
    if raw:
        plain = re.sub(r"<[^>]+>", " ", raw)
        plain = re.sub(r"\s+", " ", plain).strip()
        if plain:
            return f"HTTP {code}: {plain[:120]}"
    return f"HTTP {code} (non-JSON response)"


def _query_overpass_single_bbox(
    bbox: tuple[float, float, float, float],
    endpoints: list[tuple[str, bool]],
    timeout_sec: int = 55,
    cancel_event: threading.Event | None = None,
) -> tuple[list[dict[str, Any]], str]:
    """Query Overpass mirrors in order with strict JSON/remark validation and regional empty fallback."""
    min_lon, min_lat, max_lon, max_lat = bbox
    query = (
        f"[out:json][timeout:{timeout_sec}];"
        f"("
        f'way["building"]({min_lat:.6f},{min_lon:.6f},{max_lat:.6f},{max_lon:.6f});'
        f'relation["building"]({min_lat:.6f},{min_lon:.6f},{max_lat:.6f},{max_lon:.6f});'
        f");"
        f"out tags geom;"
    )
    headers = {
        "User-Agent": "MaxarFootprintsExtraction/4.1.5 (+https://github.com/edgarfigueira/MaxarFootprintsExtraction)",
        "Accept": "application/json",
    }

    errors: list[str] = []
    empty_fallback_endpoint: str | None = None

    for endpoint, is_regional in endpoints:
        _check_cancelled(cancel_event)
        try:
            resp = requests.post(
                endpoint,
                data={"data": query},
                headers=headers,
                timeout=timeout_sec + 10,
            )
            if resp.status_code != 200:
                errors.append(f"{endpoint.split('/')[2]}: {_extract_overpass_error_snippet(resp)}")
                continue

            body_stripped = resp.text.lstrip()
            if not body_stripped.startswith("{"):
                # Some mirrors (e.g. private.coffee) return HTTP 200 HTML/XML on backend socket error
                errors.append(f"{endpoint.split('/')[2]}: {_extract_overpass_error_snippet(resp)}")
                continue

            parsed = resp.json()
            if not isinstance(parsed, dict) or "elements" not in parsed:
                errors.append(f"{endpoint.split('/')[2]}: unexpected JSON structure")
                continue

            remark = str(parsed.get("remark") or "").strip()
            elements = parsed.get("elements") or []
            if remark and any(tok in remark.lower() for tok in ("error", "timed out", "timeout", "memory")):
                errors.append(f"{endpoint.split('/')[2]}: {remark[:100]}")
                continue

            # If a regional Geofabrik mirror returns 0 elements, keep checking remaining mirrors
            # in case the AOI lies across a regional boundary (e.g., Canary Islands / Turkey / Mexico).
            if len(elements) == 0 and is_regional:
                if empty_fallback_endpoint is None:
                    empty_fallback_endpoint = endpoint
                continue

            return elements, endpoint
        except ExtractionCancelledError:
            raise
        except Exception as exc:
            host = endpoint.split("/")[2] if "://" in endpoint else endpoint
            errors.append(f"{host}: {type(exc).__name__}")
            continue

    if empty_fallback_endpoint is not None:
        return [], empty_fallback_endpoint

    summary = "; ".join(errors[:3]) if errors else "all mirrors failed"
    raise RuntimeError(f"Overpass API indisponível ({summary})")


def _parse_overpass_elements(
    elements: list[dict[str, Any]],
    aoi_geom: BaseGeometry | None = None,
    prepared_aoi: Any | None = None,
    clip_mode: ClipMode = "clip",
) -> list[dict[str, Any]]:
    """
    Parse raw or compact Overpass building elements (ways & multipolygon relations with
    outer+inner rings), deduplicate by OSM id, extract semantic tags, and clip to AOI.
    """
    records: list[dict[str, Any]] = []
    seen_ids: set[tuple[str, str]] = set()

    for elem in elements:
        if not isinstance(elem, dict):
            continue
        etype = str(elem.get("type") or "")
        eid = elem.get("id", "")
        if etype and eid != "":
            key = (etype, str(eid))
            if key in seen_ids:
                continue
            seen_ids.add(key)

        tags = elem.get("tags") or {}
        poly: BaseGeometry | None = None

        if etype == "way":
            coords = _extract_coord_pairs(elem.get("geometry") or [])
            if len(coords) >= 3:
                if coords[0] != coords[-1]:
                    coords.append(coords[0])
                if len(coords) >= 4:
                    try:
                        raw_poly = Polygon(coords)
                        if not raw_poly.is_valid:
                            raw_poly = make_valid(raw_poly)
                        poly = _extract_polygon_only(raw_poly)
                    except Exception:
                        poly = None
        elif etype == "relation":
            outer_ways = [
                m["geometry"]
                for m in elem.get("members", [])
                if isinstance(m, dict) and m.get("role", "outer") != "inner" and m.get("geometry")
            ]
            inner_ways = [
                m["geometry"]
                for m in elem.get("members", [])
                if isinstance(m, dict) and m.get("role") == "inner" and m.get("geometry")
            ]
            outer_polys = _rings_from_member_geoms(outer_ways)
            if outer_polys:
                geom_union = unary_union(outer_polys)
                if inner_ways:
                    inner_polys = _rings_from_member_geoms(inner_ways)
                    if inner_polys:
                        try:
                            geom_union = geom_union.difference(unary_union(inner_polys))
                        except Exception:
                            pass
                poly = _extract_polygon_only(geom_union)

        if poly is None or poly.is_empty:
            continue

        clipped = _clip_single_geometry(poly, aoi_geom, prepared_aoi, clip_mode)
        if clipped is None or clipped.is_empty:
            continue

        b_type = str(tags.get("building") or "yes")
        levels_val = _parse_numeric_tag(tags.get("building:levels"), default=-1.0)
        height_val = _parse_numeric_tag(tags.get("height"), default=-1.0)
        name_val = str(tags.get("name") or "")

        records.append(
            {
                "geometry": clipped,
                "source": "osm",
                "height": height_val,
                "levels": levels_val,
                "confidence": 1.0,
                "building_type": b_type,
                "name": name_val,
                "osm_id": f"{etype}/{eid}",
                "quadkey": "",
                "location": "OSM",
            }
        )

    return records


def _fetch_osm_building_records(
    bbox: tuple[float, float, float, float],
    aoi_geom: BaseGeometry | None = None,
    prepared_aoi: Any | None = None,
    clip_mode: ClipMode = "clip",
    cancel_event: threading.Event | None = None,
) -> list[dict[str, Any]]:
    """
    Query Overpass API for OSM buildings (ways & multipolygon relations with outer+inner rings),
    with regional/global failover and automatic 2x2 sub-bbox tiling fallback for dense areas.
    """
    endpoints = _select_overpass_endpoints(bbox)
    min_lon, min_lat, max_lon, max_lat = bbox
    span_lon = max_lon - min_lon
    span_lat = max_lat - min_lat

    try:
        elements, used_ep = _query_overpass_single_bbox(
            bbox=bbox,
            endpoints=endpoints,
            timeout_sec=55,
            cancel_event=cancel_event,
        )
        logger.info("Fetched %d OSM elements from %s", len(elements), used_ep)
    except ExtractionCancelledError:
        raise
    except Exception as first_exc:
        if max(span_lon, span_lat) <= 0.08:
            raise
        # Automatic 2x2 quadrant split when a large dense city bbox times out
        logger.warning(
            "Single-bbox Overpass query failed (%s); retrying with 2x2 sub-bbox tiling.",
            first_exc,
        )
        mid_lon = (min_lon + max_lon) / 2.0
        mid_lat = (min_lat + max_lat) / 2.0
        sub_bboxes = [
            (min_lon, min_lat, mid_lon, mid_lat),
            (mid_lon, min_lat, max_lon, mid_lat),
            (min_lon, mid_lat, mid_lon, max_lat),
            (mid_lon, mid_lat, max_lon, max_lat),
        ]
        elements = []
        active_endpoints = list(endpoints)
        for sub_box in sub_bboxes:
            _check_cancelled(cancel_event)
            sub_els, used_ep = _query_overpass_single_bbox(
                bbox=sub_box,
                endpoints=active_endpoints,
                timeout_sec=40,
                cancel_event=cancel_event,
            )
            elements.extend(sub_els)
            # Prioritize the working endpoint for the remaining quadrants
            active_endpoints.sort(key=lambda pair: 0 if pair[0] == used_ep else 1)

    return _parse_overpass_elements(
        elements=elements,
        aoi_geom=aoi_geom,
        prepared_aoi=prepared_aoi,
        clip_mode=clip_mode,
    )


def _estimate_local_utm_crs(
    gdf: gpd.GeoDataFrame, aoi_geom: BaseGeometry | None = None
) -> str:
    try:
        if not gdf.empty:
            utm = gdf.estimate_utm_crs()
            if utm and utm.to_epsg():
                return f"EPSG:{utm.to_epsg()}"
        if aoi_geom is not None and not aoi_geom.is_empty:
            aoi_gdf = gpd.GeoDataFrame(geometry=[aoi_geom], crs="EPSG:4326")
            utm = aoi_gdf.estimate_utm_crs()
            if utm and utm.to_epsg():
                return f"EPSG:{utm.to_epsg()}"
    except Exception as exc:
        logger.warning("UTM CRS estimation fallback to EPSG:3857: %s", exc)
    return "EPSG:3857"


def clean_geodataframe(gdf: gpd.GeoDataFrame) -> tuple[gpd.GeoDataFrame, int]:
    if gdf.empty:
        return gdf, 0

    before = len(gdf)
    fixed_geoms = []
    for geom in gdf.geometry:
        if geom is None or geom.is_empty:
            fixed_geoms.append(None)
            continue
        if not geom.is_valid:
            geom = make_valid(geom)
        fixed_geoms.append(_extract_polygon_only(geom))

    cleaned = gdf.copy()
    cleaned["geometry"] = fixed_geoms
    cleaned = cleaned[cleaned.geometry.notnull() & ~cleaned.geometry.is_empty].copy()

    wkb_series = cleaned.geometry.to_wkb()
    cleaned = cleaned[~wkb_series.duplicated(keep="first")].reset_index(drop=True)
    removed = before - len(cleaned)
    return cleaned, removed


def enrich_with_metrics(
    gdf: gpd.GeoDataFrame,
    aoi_geom: BaseGeometry | None = None,
    utm_crs: str | None = None,
) -> tuple[gpd.GeoDataFrame, str, float | None]:
    resolved_utm = utm_crs or _estimate_local_utm_crs(gdf, aoi_geom)

    aoi_area_m2: float | None = None
    if aoi_geom is not None and not aoi_geom.is_empty:
        aoi_proj = gpd.GeoSeries([aoi_geom], crs="EPSG:4326").to_crs(resolved_utm)
        aoi_area_m2 = round(float(aoi_proj.area.iloc[0]), 2)

    if gdf.empty:
        empty = gdf.copy()
        empty["area_m2"] = pd.Series(dtype="float64")
        empty["perimeter_m"] = pd.Series(dtype="float64")
        empty["centroid_lat"] = pd.Series(dtype="float64")
        empty["centroid_lon"] = pd.Series(dtype="float64")
        return empty, resolved_utm, aoi_area_m2

    projected = gdf.to_crs(resolved_utm)
    centroids_proj = projected.geometry.centroid
    centroids_wgs84 = gpd.GeoSeries(centroids_proj, crs=resolved_utm).to_crs("EPSG:4326")

    enriched = gdf.copy()
    enriched["area_m2"] = projected.geometry.area.round(2)
    enriched["perimeter_m"] = projected.geometry.length.round(2)
    enriched["centroid_lat"] = centroids_wgs84.y.round(6)
    enriched["centroid_lon"] = centroids_wgs84.x.round(6)

    return enriched, resolved_utm, aoi_area_m2


def build_hybrid_gdf(
    maxar_gdf: gpd.GeoDataFrame | None,
    osm_gdf: gpd.GeoDataFrame | None,
    utm_crs: str,
    strategy: HybridStrategy = "osm_priority",
    overlap_threshold: float = 0.25,
    prefer_subdivided: bool = True,
) -> tuple[gpd.GeoDataFrame, dict[str, Any]]:
    """
    Intelligently conflate Maxar & OSM building layers in metric UTM projection.
    Preserves provenance ('source') and enriches missing heights / semantic tags across layers.
    """
    has_maxar = maxar_gdf is not None and not maxar_gdf.empty
    has_osm = osm_gdf is not None and not osm_gdf.empty

    if not has_maxar and not has_osm:
        return _empty_unified_gdf(), {
            "strategy": strategy,
            "overlap_threshold": overlap_threshold,
            "prefer_subdivided": prefer_subdivided,
            "maxar_input": 0,
            "osm_input": 0,
            "hybrid_total": 0,
            "from_osm": 0,
            "from_maxar": 0,
            "heights_inherited": 0,
            "tags_inherited": 0,
            "blocks_subdivided": 0,
        }

    if not has_osm:
        m = _normalize_schema(maxar_gdf, "maxar")  # type: ignore[arg-type]
        return m, {
            "strategy": strategy,
            "overlap_threshold": overlap_threshold,
            "prefer_subdivided": prefer_subdivided,
            "maxar_input": len(m),
            "osm_input": 0,
            "hybrid_total": len(m),
            "from_osm": 0,
            "from_maxar": len(m),
            "heights_inherited": 0,
            "tags_inherited": 0,
            "blocks_subdivided": 0,
        }

    if not has_maxar:
        o = _normalize_schema(osm_gdf, "osm")  # type: ignore[arg-type]
        return o, {
            "strategy": strategy,
            "overlap_threshold": overlap_threshold,
            "prefer_subdivided": prefer_subdivided,
            "maxar_input": 0,
            "osm_input": len(o),
            "hybrid_total": len(o),
            "from_osm": len(o),
            "from_maxar": 0,
            "heights_inherited": 0,
            "tags_inherited": 0,
            "blocks_subdivided": 0,
        }

    m_df = _normalize_schema(maxar_gdf, "maxar").reset_index(drop=True)  # type: ignore[arg-type]
    o_df = _normalize_schema(osm_gdf, "osm").reset_index(drop=True)  # type: ignore[arg-type]

    m_utm_geoms = list(m_df.to_crs(utm_crs).geometry)
    o_utm_geoms = list(o_df.to_crs(utm_crs).geometry)

    m_tree = STRtree(m_utm_geoms)
    o_tree = STRtree(o_utm_geoms)

    heights_inherited = 0
    tags_inherited = 0
    blocks_subdivided = 0
    out_rows: list[dict[str, Any]] = []

    if strategy == "osm_priority":
        subdivided_osm_idxs: set[int] = set()
        forced_maxar_idxs: set[int] = set()
        maxar_parent_osm: dict[int, int] = {}

        # Optional block anomaly detector: if 1 OSM polygon covers >=3 distinct Maxar buildings
        if prefer_subdivided:
            for oi, o_geom in enumerate(o_utm_geoms):
                cand_m = m_tree.query(o_geom, predicate="intersects")
                if len(cand_m) < 3:
                    continue
                contained_m = []
                for mi in cand_m:
                    mg = m_utm_geoms[mi]
                    m_area = mg.area
                    if m_area <= 0:
                        continue
                    inter_a = o_geom.intersection(mg).area
                    if (inter_a / m_area) >= 0.55:
                        contained_m.append(int(mi))
                if len(contained_m) >= 3:
                    subdivided_osm_idxs.add(oi)
                    blocks_subdivided += 1
                    for mi in contained_m:
                        forced_maxar_idxs.add(mi)
                        maxar_parent_osm[mi] = oi

        # 1. Keep non-subdivided OSM buildings, enriching missing heights from Maxar
        for oi in range(len(o_df)):
            if oi in subdivided_osm_idxs:
                continue
            row = o_df.iloc[oi].to_dict()
            o_geom = o_utm_geoms[oi]

            if row["height"] <= 0 and row["levels"] <= 0:
                cand_m = m_tree.query(o_geom, predicate="intersects")
                weighted_h = 0.0
                weight_sum = 0.0
                for mi in cand_m:
                    mh = float(m_df.at[mi, "height"])
                    if mh <= 0:
                        continue
                    ov = o_geom.intersection(m_utm_geoms[mi]).area
                    if ov > 0:
                        weighted_h += mh * ov
                        weight_sum += ov
                if weight_sum > 0:
                    row["height"] = round(weighted_h / weight_sum, 2)
                    heights_inherited += 1
            out_rows.append(row)

        # 2. Add forced subdivided Maxar buildings + gap-fill Maxar buildings
        for mi in range(len(m_df)):
            m_geom = m_utm_geoms[mi]
            m_area = max(1e-6, m_geom.area)

            if mi in forced_maxar_idxs:
                row = m_df.iloc[mi].to_dict()
                parent_oi = maxar_parent_osm.get(mi)
                if parent_oi is not None:
                    if not row["building_type"]:
                        row["building_type"] = str(o_df.at[parent_oi, "building_type"])
                    if row["levels"] <= 0 and float(o_df.at[parent_oi, "levels"]) > 0:
                        row["levels"] = float(o_df.at[parent_oi, "levels"])
                    if not row["osm_id"]:
                        row["osm_id"] = str(o_df.at[parent_oi, "osm_id"])
                    tags_inherited += 1
                out_rows.append(row)
                continue

            cand_o = o_tree.query(m_geom, predicate="intersects")
            active_o = [o_utm_geoms[oi] for oi in cand_o if oi not in subdivided_osm_idxs]
            if active_o:
                covered = m_geom.intersection(unary_union(active_o)).area / m_area
                if covered >= overlap_threshold:
                    continue

            out_rows.append(m_df.iloc[mi].to_dict())

    else:
        # maxar_priority: keep all Maxar, enrich from OSM, add OSM gap-fills
        for mi in range(len(m_df)):
            row = m_df.iloc[mi].to_dict()
            m_geom = m_utm_geoms[mi]
            cand_o = o_tree.query(m_geom, predicate="intersects")
            best_oi = None
            best_area = 0.0
            for oi in cand_o:
                ov = m_geom.intersection(o_utm_geoms[oi]).area
                if ov > best_area:
                    best_area = ov
                    best_oi = int(oi)
            if best_oi is not None and (best_area / max(1e-6, m_geom.area)) >= overlap_threshold:
                o_row = o_df.iloc[best_oi]
                if o_row["building_type"]:
                    row["building_type"] = str(o_row["building_type"])
                if o_row["name"]:
                    row["name"] = str(o_row["name"])
                if o_row["osm_id"]:
                    row["osm_id"] = str(o_row["osm_id"])
                if float(o_row["levels"]) > 0:
                    row["levels"] = float(o_row["levels"])
                if row["height"] <= 0 and float(o_row["height"]) > 0:
                    row["height"] = float(o_row["height"])
                    heights_inherited += 1
                tags_inherited += 1
            out_rows.append(row)

        # Add OSM buildings that don't overlap Maxar
        for oi in range(len(o_df)):
            o_geom = o_utm_geoms[oi]
            o_area = max(1e-6, o_geom.area)
            cand_m = m_tree.query(o_geom, predicate="intersects")
            if len(cand_m) > 0:
                covered = o_geom.intersection(unary_union([m_utm_geoms[mi] for mi in cand_m])).area / o_area
                if covered >= overlap_threshold:
                    continue
            out_rows.append(o_df.iloc[oi].to_dict())

    hybrid_gdf = (
        gpd.GeoDataFrame(out_rows, geometry="geometry", crs="EPSG:4326")
        if out_rows
        else _empty_unified_gdf()
    )
    hybrid_gdf = _normalize_schema(hybrid_gdf, "maxar")

    from_osm = int((hybrid_gdf["source"] == "osm").sum()) if not hybrid_gdf.empty else 0
    from_maxar = int((hybrid_gdf["source"] == "maxar").sum()) if not hybrid_gdf.empty else 0

    meta = {
        "strategy": strategy,
        "overlap_threshold": float(overlap_threshold),
        "prefer_subdivided": bool(prefer_subdivided),
        "maxar_input": int(len(m_df)),
        "osm_input": int(len(o_df)),
        "hybrid_total": int(len(hybrid_gdf)),
        "from_osm": from_osm,
        "from_maxar": from_maxar,
        "heights_inherited": heights_inherited,
        "tags_inherited": tags_inherited,
        "blocks_subdivided": blocks_subdivided,
    }
    return hybrid_gdf, meta


def apply_attribute_filters(
    gdf: gpd.GeoDataFrame, filters: dict[str, Any] | None
) -> gpd.GeoDataFrame:
    if gdf.empty or not filters:
        return gdf

    mask = pd.Series(True, index=gdf.index)

    min_area = filters.get("min_area_m2")
    max_area = filters.get("max_area_m2")
    if min_area is not None:
        mask &= gdf["area_m2"] >= float(min_area)
    if max_area is not None:
        mask &= gdf["area_m2"] <= float(max_area)

    min_conf = filters.get("min_confidence")
    include_unknown_conf = filters.get("include_unknown_confidence", True)
    if min_conf is not None and float(min_conf) > 0:
        if include_unknown_conf:
            mask &= (gdf["confidence"] < 0) | (gdf["confidence"] >= float(min_conf))
        else:
            mask &= gdf["confidence"] >= float(min_conf)
    elif not include_unknown_conf:
        mask &= gdf["confidence"] >= 0

    min_h = filters.get("min_height_m")
    max_h = filters.get("max_height_m")
    include_unknown_h = filters.get("include_unknown_height", True)
    if min_h is not None or max_h is not None:
        h_mask = pd.Series(True, index=gdf.index)
        if min_h is not None:
            h_mask &= gdf["height"] >= float(min_h)
        if max_h is not None:
            h_mask &= gdf["height"] <= float(max_h)
        if include_unknown_h:
            mask &= (gdf["height"] < 0) | h_mask
        else:
            mask &= (gdf["height"] >= 0) & h_mask
    elif not include_unknown_h:
        mask &= gdf["height"] >= 0

    return gdf[mask].reset_index(drop=True)


def _build_histogram(
    values: pd.Series, bins: list[tuple[str, float, float | None]]
) -> list[dict[str, Any]]:
    result = []
    for label, low, high in bins:
        if high is None:
            cnt = int((values >= low).sum())
        else:
            cnt = int(((values >= low) & (values < high)).sum())
        result.append({"label": label, "count": cnt})
    return result


def compute_metric_stats(
    gdf: gpd.GeoDataFrame,
    raw_count: int,
    utm_crs: str,
    aoi_area_m2: float | None = None,
) -> dict[str, Any]:
    count = int(len(gdf))

    area_bins = [
        ("<25", 0.0, 25.0),
        ("25-75", 25.0, 75.0),
        ("75-150", 75.0, 150.0),
        ("150-300", 150.0, 300.0),
        ("300-1k", 300.0, 1000.0),
        (">1k", 1000.0, None),
    ]
    height_bins = [
        ("<4m", 0.0, 4.0),
        ("4-8m", 4.0, 8.0),
        ("8-15m", 8.0, 15.0),
        ("15-30m", 15.0, 30.0),
        (">30m", 30.0, None),
    ]

    if count == 0:
        return {
            "feature_count": 0,
            "raw_feature_count": raw_count,
            "filtered_out_count": max(0, raw_count),
            "utm_crs": utm_crs,
            "total_area_m2": 0.0,
            "total_area_km2": 0.0,
            "mean_area_m2": 0.0,
            "median_area_m2": 0.0,
            "max_area_m2": 0.0,
            "aoi_area_m2": aoi_area_m2,
            "aoi_area_km2": round(aoi_area_m2 / 1e6, 4) if aoi_area_m2 else None,
            "building_coverage_pct": 0.0 if aoi_area_m2 else None,
            "height_available_count": 0,
            "height_available_pct": 0.0,
            "levels_available_count": 0,
            "mean_height_m": None,
            "max_height_m": None,
            "confidence_available_count": 0,
            "mean_confidence": None,
            "area_histogram": [{"label": b[0], "count": 0} for b in area_bins],
            "height_histogram": [{"label": b[0], "count": 0} for b in height_bins],
        }

    areas = gdf["area_m2"]
    total_area_m2 = round(float(areas.sum()), 2)
    valid_heights = gdf.loc[gdf["height"] > 0, "height"]
    valid_levels = gdf.loc[gdf["levels"] > 0, "levels"] if "levels" in gdf.columns else pd.Series([], dtype="float64")
    valid_confs = gdf.loc[gdf["confidence"] >= 0, "confidence"]

    coverage_pct = None
    if aoi_area_m2 and aoi_area_m2 > 0:
        coverage_pct = round(min(100.0, (total_area_m2 / aoi_area_m2) * 100.0), 2)

    return {
        "feature_count": count,
        "raw_feature_count": raw_count,
        "filtered_out_count": max(0, raw_count - count),
        "utm_crs": utm_crs,
        "total_area_m2": total_area_m2,
        "total_area_km2": round(total_area_m2 / 1e6, 4),
        "mean_area_m2": round(float(areas.mean()), 2),
        "median_area_m2": round(float(areas.median()), 2),
        "max_area_m2": round(float(areas.max()), 2),
        "aoi_area_m2": aoi_area_m2,
        "aoi_area_km2": round(aoi_area_m2 / 1e6, 4) if aoi_area_m2 else None,
        "building_coverage_pct": coverage_pct,
        "height_available_count": int(len(valid_heights)),
        "height_available_pct": round((len(valid_heights) / count) * 100.0, 1),
        "levels_available_count": int(len(valid_levels)),
        "mean_height_m": round(float(valid_heights.mean()), 2) if len(valid_heights) > 0 else None,
        "max_height_m": round(float(valid_heights.max()), 2) if len(valid_heights) > 0 else None,
        "confidence_available_count": int(len(valid_confs)),
        "mean_confidence": round(float(valid_confs.mean()), 4) if len(valid_confs) > 0 else None,
        "area_histogram": _build_histogram(areas, area_bins),
        "height_histogram": _build_histogram(valid_heights, height_bins),
    }


def _master_path_for(output_dir: Path, source: SourceView) -> Path:
    merged_dir = output_dir / "merged"
    specific = merged_dir / f"{source}_master.parquet"
    if specific.exists():
        return specific
    # Backward compatibility for v2/v3 jobs
    legacy = merged_dir / "master.parquet"
    if source == "maxar" and legacy.exists():
        return legacy
    return specific


def _load_master(output_dir: Path, source: SourceView) -> gpd.GeoDataFrame | None:
    p = _master_path_for(output_dir, source)
    if not p.exists():
        return None
    gdf = gpd.read_parquet(p)
    default_src = "osm" if source == "osm" else "maxar"
    return _normalize_schema(gdf, default_source=default_src)


def write_preview_geojson(
    gdf_wgs84: gpd.GeoDataFrame, output_dir: Path, filename: str = "preview.geojson"
) -> tuple[Path, int, bool]:
    merged_dir = output_dir / "merged"
    merged_dir.mkdir(parents=True, exist_ok=True)
    preview_path = merged_dir / filename
    preview_gdf = gdf_wgs84.head(PREVIEW_LIMIT)
    preview_gdf.to_file(preview_path, driver="GeoJSON")
    return preview_path, int(len(preview_gdf)), len(gdf_wgs84) > PREVIEW_LIMIT


def _prepare_export_gdf(
    gdf_wgs84: gpd.GeoDataFrame,
    resolved_crs: str,
    add_metrics: bool,
) -> gpd.GeoDataFrame:
    export_gdf = gdf_wgs84.copy()
    if not add_metrics:
        drop_cols = [
            c
            for c in ("area_m2", "perimeter_m", "centroid_lat", "centroid_lon")
            if c in export_gdf.columns
        ]
        export_gdf = export_gdf.drop(columns=drop_cols)

    if resolved_crs != "EPSG:4326" and not export_gdf.empty:
        export_gdf = export_gdf.to_crs(resolved_crs)
    elif resolved_crs != "EPSG:4326":
        export_gdf = export_gdf.set_crs(resolved_crs, allow_override=True)
    return export_gdf


def export_geodataframe(
    gdf_wgs84: gpd.GeoDataFrame,
    output_dir: Path,
    safe_name: str,
    output_format: OutputFormat,
    target_crs: TargetCRS,
    utm_crs: str,
    add_metrics: bool = True,
    source_tag: str = "",
) -> tuple[Path, str]:
    export_dir = output_dir / "exports"
    export_dir.mkdir(parents=True, exist_ok=True)

    resolved_crs = utm_crs if target_crs == "utm_auto" else target_crs
    if output_format == "kml":
        resolved_crs = "EPSG:4326"

    export_gdf = _prepare_export_gdf(gdf_wgs84, resolved_crs, add_metrics)
    crs_tag = resolved_crs.replace(":", "").lower()
    prefix = f"{safe_name}_{source_tag}" if source_tag else safe_name

    if output_format == "gpkg":
        final_path = export_dir / f"{prefix}_{crs_tag}.gpkg"
        export_gdf.to_file(final_path, driver="GPKG")
    elif output_format == "geojson":
        final_path = export_dir / f"{prefix}_{crs_tag}.geojson"
        export_gdf.to_file(final_path, driver="GeoJSON")
    elif output_format == "parquet":
        final_path = export_dir / f"{prefix}_{crs_tag}.parquet"
        export_gdf.to_parquet(final_path, index=False)
    elif output_format == "kml":
        final_path = export_dir / f"{prefix}_epsg4326.kml"
        export_gdf.to_file(final_path, driver="KML")
    elif output_format == "csv":
        final_path = export_dir / f"{prefix}_{crs_tag}.csv"
        csv_df = pd.DataFrame(export_gdf.drop(columns=["geometry"]))
        csv_df["geometry_wkt"] = export_gdf.geometry.to_wkt()
        csv_df.to_csv(final_path, index=False, encoding="utf-8")
    elif output_format == "shp":
        shp_dir = export_dir / f"shp_{prefix}_{crs_tag}"
        shp_dir.mkdir(parents=True, exist_ok=True)
        shp_gdf = export_gdf.rename(
            columns={
                "perimeter_m": "perim_m",
                "centroid_lat": "cent_lat",
                "centroid_lon": "cent_lon",
                "confidence": "conf",
                "building_type": "bldg_type",
            }
        )
        shp_path = shp_dir / f"{prefix}_{crs_tag}.shp"
        shp_gdf.to_file(shp_path, driver="ESRI Shapefile")

        final_path = export_dir / f"{prefix}_{crs_tag}_shp.zip"
        with zipfile.ZipFile(final_path, "w", zipfile.ZIP_DEFLATED) as zf:
            for file in shp_dir.iterdir():
                if file.is_file():
                    zf.write(file, arcname=file.name)
    else:
        raise ValueError(f"Unsupported output format: {output_format}")

    return final_path, resolved_crs


def export_multilayer_gpkg(
    output_dir: Path,
    safe_name: str,
    target_crs: TargetCRS,
    utm_crs: str,
    filters: dict[str, Any] | None = None,
    add_metrics: bool = True,
    aoi_geojson: dict[str, Any] | None = None,
) -> tuple[Path, str, list[str]]:
    """
    Create a single multi-layer GeoPackage (.gpkg) containing all available layers:
    maxar_footprints, osm_buildings, hybrid_merged, urban_density_grid, and aoi_boundary.
    """
    export_dir = output_dir / "exports"
    export_dir.mkdir(parents=True, exist_ok=True)

    resolved_crs = utm_crs if target_crs == "utm_auto" else target_crs
    crs_tag = resolved_crs.replace(":", "").lower()
    bundle_path = export_dir / f"{safe_name}_multilayer_{crs_tag}.gpkg"
    if bundle_path.exists():
        bundle_path.unlink()

    layers_written: list[str] = []

    layer_specs: list[tuple[SourceView, str]] = [
        ("maxar", "maxar_footprints"),
        ("osm", "osm_buildings"),
        ("hybrid", "hybrid_merged"),
    ]
    for src_key, layer_name in layer_specs:
        gdf = _load_master(output_dir, src_key)
        if gdf is None:
            continue
        filtered = apply_attribute_filters(gdf, filters)
        prep_gdf = _prepare_export_gdf(filtered, resolved_crs, add_metrics)
        prep_gdf.to_file(bundle_path, layer=layer_name, driver="GPKG")
        layers_written.append(layer_name)

    # Include latest urban density grid if previously calculated
    urban_grid_file = export_dir / "urban_density_grid.gpkg"
    if urban_grid_file.exists():
        try:
            ug = gpd.read_file(urban_grid_file)
            if not ug.empty and str(ug.crs) != resolved_crs:
                ug = ug.to_crs(resolved_crs)
            ug.to_file(bundle_path, layer="urban_density_grid", driver="GPKG")
            layers_written.append("urban_density_grid")
        except Exception as exc:
            logger.warning("Could not attach urban_density_grid to bundle: %s", exc)

    # Include AOI boundary if present
    if aoi_geojson is not None:
        try:
            aoi_geom = parse_aoi_geometry(aoi_geojson)
            aoi_gdf = gpd.GeoDataFrame(
                {"label": [safe_name]}, geometry=[aoi_geom], crs="EPSG:4326"
            )
            if resolved_crs != "EPSG:4326":
                aoi_gdf = aoi_gdf.to_crs(resolved_crs)
            aoi_gdf.to_file(bundle_path, layer="aoi_boundary", driver="GPKG")
            layers_written.append("aoi_boundary")
        except Exception as exc:
            logger.warning("Could not attach aoi_boundary to bundle: %s", exc)

    if not layers_written:
        raise ValueError("Nenhuma camada disponível para exportar no pacote GeoPackage.")

    return bundle_path, resolved_crs, layers_written


def _compute_all_source_stats_and_previews(
    output_dir: Path,
    filters: dict[str, Any] | None,
    utm_crs: str,
    aoi_area_m2: float | None,
) -> tuple[dict[str, dict[str, Any]], dict[str, dict[str, Any]]]:
    """Compute filtered stats and write preview GeoJSONs for every available source."""
    sources_stats: dict[str, dict[str, Any]] = {}
    previews_meta: dict[str, dict[str, Any]] = {}

    for src in ("maxar", "osm", "hybrid"):
        master_gdf = _load_master(output_dir, src)  # type: ignore[arg-type]
        if master_gdf is None:
            continue
        raw_cnt = int(len(master_gdf))
        filtered = apply_attribute_filters(master_gdf, filters)
        sources_stats[src] = compute_metric_stats(
            filtered, raw_count=raw_cnt, utm_crs=utm_crs, aoi_area_m2=aoi_area_m2
        )
        p_path, p_cnt, p_trunc = write_preview_geojson(
            filtered, output_dir, filename=f"preview_{src}.geojson"
        )
        previews_meta[src] = {
            "preview_file": str(p_path),
            "preview_count": p_cnt,
            "preview_truncated": p_trunc,
        }

    return sources_stats, previews_meta


def fetch_osm_for_existing_job(
    output_dir: Path,
    aoi_geojson: dict[str, Any] | None,
    clip_mode: ClipMode,
    clean_geometries: bool,
    utm_crs: str,
    aoi_area_m2: float | None,
    filters: dict[str, Any] | None = None,
    hybrid_strategy: HybridStrategy = "osm_priority",
    overlap_threshold: float = 0.25,
    prefer_subdivided: bool = True,
    overpass_elements: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """
    Fetch OpenStreetMap buildings for a previously Maxar-only job (either server-side via
    Overpass mirrors or directly from browser-assisted Overpass elements), save
    osm_master.parquet, conflate hybrid_master.parquet, and return updated multi-source stats.
    """
    maxar_gdf = _load_master(output_dir, "maxar")
    aoi_geom = parse_aoi_geometry(aoi_geojson) if aoi_geojson is not None else None
    prepared_aoi = prep(aoi_geom) if aoi_geom is not None else None

    if overpass_elements is not None:
        osm_records = _parse_overpass_elements(
            elements=overpass_elements,
            aoi_geom=aoi_geom,
            prepared_aoi=prepared_aoi,
            clip_mode=clip_mode,
        )
    else:
        if aoi_geom is not None:
            bbox = aoi_geom.bounds
        elif maxar_gdf is not None and not maxar_gdf.empty:
            bbox = tuple(float(x) for x in maxar_gdf.total_bounds)  # type: ignore[assignment]
        else:
            raise ValueError("Não existe AOI nem geometrias para determinar a área OSM.")

        span_lon = bbox[2] - bbox[0]
        span_lat = bbox[3] - bbox[1]
        if span_lon > MAX_OSM_BBOX_DEG or span_lat > MAX_OSM_BBOX_DEG:
            raise ValueError(
                f"Área demasiado grande para a Overpass API ({span_lon:.2f}° × {span_lat:.2f}°). "
                f"Usa uma AOI mais pequena (≤ ~20 km) para carregar o OSM."
            )

        osm_records = _fetch_osm_building_records(
            bbox=bbox, aoi_geom=aoi_geom, prepared_aoi=prepared_aoi, clip_mode=clip_mode
        )

    osm_gdf = (
        gpd.GeoDataFrame(osm_records, geometry="geometry", crs="EPSG:4326")
        if osm_records
        else _empty_unified_gdf()
    )
    if clean_geometries and not osm_gdf.empty:
        osm_gdf, _ = clean_geodataframe(osm_gdf)
    osm_gdf, resolved_utm, calc_aoi_area = enrich_with_metrics(
        osm_gdf, aoi_geom=aoi_geom, utm_crs=utm_crs
    )
    osm_gdf = _normalize_schema(osm_gdf, "osm")
    final_aoi_area = aoi_area_m2 if aoi_area_m2 is not None else calc_aoi_area

    merged_dir = output_dir / "merged"
    merged_dir.mkdir(parents=True, exist_ok=True)
    osm_gdf.to_parquet(merged_dir / "osm_master.parquet", index=False)

    hybrid_gdf, hybrid_meta = build_hybrid_gdf(
        maxar_gdf=maxar_gdf,
        osm_gdf=osm_gdf,
        utm_crs=resolved_utm,
        strategy=hybrid_strategy,
        overlap_threshold=overlap_threshold,
        prefer_subdivided=prefer_subdivided,
    )
    hybrid_gdf.to_parquet(merged_dir / "hybrid_master.parquet", index=False)

    sources_stats, previews_meta = _compute_all_source_stats_and_previews(
        output_dir=output_dir,
        filters=filters,
        utm_crs=resolved_utm,
        aoi_area_m2=final_aoi_area,
    )

    return {
        "available_sources": [s for s in ("maxar", "osm", "hybrid") if s in sources_stats],
        "osm_status": "ok",
        "osm_message": f"{len(osm_gdf):,} edifícios carregados do OpenStreetMap.",
        "hybrid_meta": hybrid_meta,
        "sources_stats": sources_stats,
        "previews": previews_meta,
    }


def reexport_from_master(
    output_dir: Path,
    safe_name: str,
    output_format: OutputFormat,
    target_crs: TargetCRS,
    filters: dict[str, Any] | None,
    add_metrics: bool,
    utm_crs: str,
    aoi_area_m2: float | None,
    export_source: ExportSource = "maxar",
    hybrid_strategy: HybridStrategy = "osm_priority",
    overlap_threshold: float = 0.25,
    prefer_subdivided: bool = True,
    aoi_geojson: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """
    Recompute Hybrid conflation (if both Maxar & OSM exist), re-apply filters to all sources,
    and export either a single source or a multi-layer GeoPackage bundle.
    """
    maxar_gdf = _load_master(output_dir, "maxar")
    osm_gdf = _load_master(output_dir, "osm")
    if maxar_gdf is None and osm_gdf is None:
        raise FileNotFoundError("Master dataset not found for this job.")

    hybrid_meta = None
    merged_dir = output_dir / "merged"
    merged_dir.mkdir(parents=True, exist_ok=True)

    if maxar_gdf is not None and osm_gdf is not None:
        hybrid_gdf, hybrid_meta = build_hybrid_gdf(
            maxar_gdf=maxar_gdf,
            osm_gdf=osm_gdf,
            utm_crs=utm_crs,
            strategy=hybrid_strategy,
            overlap_threshold=overlap_threshold,
            prefer_subdivided=prefer_subdivided,
        )
        hybrid_gdf.to_parquet(merged_dir / "hybrid_master.parquet", index=False)

    sources_stats, previews_meta = _compute_all_source_stats_and_previews(
        output_dir=output_dir,
        filters=filters,
        utm_crs=utm_crs,
        aoi_area_m2=aoi_area_m2,
    )

    available_sources = [s for s in ("maxar", "osm", "hybrid") if s in sources_stats]
    layers_written: list[str] | None = None

    if export_source == "all_layers":
        final_path, resolved_crs, layers_written = export_multilayer_gpkg(
            output_dir=output_dir,
            safe_name=safe_name,
            target_crs=target_crs,
            utm_crs=utm_crs,
            filters=filters,
            add_metrics=add_metrics,
            aoi_geojson=aoi_geojson,
        )
        primary_src: SourceView = (
            "hybrid" if "hybrid" in sources_stats else ("maxar" if "maxar" in sources_stats else "osm")
        )
    else:
        primary_src = export_source if export_source in sources_stats else available_sources[0]  # type: ignore[assignment]
        chosen_gdf = _load_master(output_dir, primary_src)
        assert chosen_gdf is not None
        filtered_chosen = apply_attribute_filters(chosen_gdf, filters)
        final_path, resolved_crs = export_geodataframe(
            gdf_wgs84=filtered_chosen,
            output_dir=output_dir,
            safe_name=safe_name,
            output_format=output_format,
            target_crs=target_crs,
            utm_crs=utm_crs,
            add_metrics=add_metrics,
            source_tag=primary_src,
        )

    primary_stats = sources_stats[primary_src]
    primary_preview = previews_meta[primary_src]

    # Also update default preview.geojson pointer
    src_preview_path = Path(primary_preview["preview_file"])
    default_preview = merged_dir / "preview.geojson"
    if src_preview_path.exists():
        default_preview.write_bytes(src_preview_path.read_bytes())

    return {
        "output_file": str(final_path),
        "preview_file": str(default_preview),
        "active_source": primary_src,
        "available_sources": available_sources,
        "feature_count": primary_stats["feature_count"],
        "raw_feature_count": primary_stats["raw_feature_count"],
        "preview_count": primary_preview["preview_count"],
        "preview_truncated": primary_preview["preview_truncated"],
        "resolved_crs": resolved_crs,
        "utm_crs": utm_crs,
        "aoi_area_m2": aoi_area_m2,
        "stats": primary_stats,
        "sources_stats": sources_stats,
        "previews": previews_meta,
        "hybrid_meta": hybrid_meta,
        "bundle_layers": layers_written,
    }


def run_extraction_pipeline(
    output_dir: Path,
    output_format: OutputFormat = "gpkg",
    data_source: DataSourceMode = "both",
    country: str | None = None,
    aoi_geojson: dict[str, Any] | None = None,
    clip_mode: ClipMode = "clip",
    target_crs: TargetCRS = "EPSG:4326",
    add_metrics: bool = True,
    clean_geometries: bool = True,
    filters: dict[str, Any] | None = None,
    hybrid_strategy: HybridStrategy = "osm_priority",
    overlap_threshold: float = 0.25,
    prefer_subdivided: bool = True,
    max_tiles: int | None = None,
    overpass_elements: list[dict[str, Any]] | None = None,
    progress_callback: Callable[[int, str, str], None] | None = None,
    cancel_event: threading.Event | None = None,
) -> dict[str, Any]:
    """
    Full dual-source GIS pipeline:
    - Extracts Maxar (ephemeral per-job parallel tile downloads, immediately deleted) and/or OpenStreetMap (Overpass)
    - Preserves full Maxar & full OSM masters non-destructively within the session-isolated job folder
    - Graceful OSM fallback in 'both' mode if Overpass fails or area is too large
    - Computes configurable Hybrid conflation, per-source metric stats, and exports
    """

    def notify(percent: int, step: str, message: str) -> None:
        logger.info("[%s%%] %s: %s", percent, step, message)
        if progress_callback:
            progress_callback(percent, step, message)

    _check_cancelled(cancel_event)
    merged_dir = output_dir / "merged"
    merged_dir.mkdir(parents=True, exist_ok=True)

    aoi_geom: BaseGeometry | None = None
    prepared_aoi = None
    if aoi_geojson is not None:
        notify(3, "preparing_aoi", "Validating AOI boundary geometry...")
        aoi_geom = parse_aoi_geometry(aoi_geojson)
        prepared_aoi = prep(aoi_geom)

    safe_name = (
        re.sub(r"[^a-z0-9_]+", "_", (country or "aoi").lower()).strip("_") or "aoi"
    )

    maxar_gdf: gpd.GeoDataFrame | None = None
    osm_gdf: gpd.GeoDataFrame | None = None
    total_tiles = 0
    removed_invalid = 0
    utm_crs: str | None = None
    aoi_area_m2: float | None = None

    # ================= PART A: MAXAR / MICROSOFT ML =================
    if data_source in ("maxar", "both"):
        label = country if country else "custom AOI"
        notify(6, "fetching_links", f"Finding Maxar/Microsoft tiles for {label}...")
        matched_links = find_matching_links(country=country, aoi_geojson=aoi_geojson)

        if matched_links.empty:
            if data_source == "maxar":
                raise ValueError(f"No Maxar dataset tiles intersect {label}.")
            notify(12, "downloading", "No Maxar tiles in this area — proceeding with OSM.")
            maxar_gdf = _empty_unified_gdf()
        else:
            if max_tiles is not None and max_tiles > 0:
                matched_links = matched_links.head(max_tiles)

            rows = list(matched_links.itertuples(index=False))
            total_tiles = len(rows)
            notify(10, "downloading", f"Matched {total_tiles} Maxar tile(s). Downloading in parallel...")

            tmp_tiles_dir = output_dir / "_tmp_tiles"
            tmp_tiles_dir.mkdir(parents=True, exist_ok=True)
            try:
                downloaded_tiles: dict[int, Path] = {}
                with ThreadPoolExecutor(max_workers=min(4, total_tiles)) as dl_pool:
                    future_map = {
                        dl_pool.submit(
                            _download_tile, row.QuadKey, row.Url, tmp_tiles_dir, idx, cancel_event
                        ): idx
                        for idx, row in enumerate(rows)
                    }
                    completed_dl = 0
                    for fut in as_completed(future_map):
                        _check_cancelled(cancel_event)
                        idx = future_map[fut]
                        tile_path = fut.result()
                        downloaded_tiles[idx] = tile_path
                        completed_dl += 1
                        pct = 10 + int((completed_dl / total_tiles) * 25)
                        notify(
                            pct,
                            "downloading",
                            f"Maxar tile {completed_dl}/{total_tiles} ({rows[idx].QuadKey}) ready",
                        )

                all_records: list[dict[str, Any]] = []
                for idx, row in enumerate(rows):
                    _check_cancelled(cancel_event)
                    tile_file = downloaded_tiles[idx]
                    tile_records = _read_tile_features(
                        tile_file=tile_file,
                        quadkey=row.QuadKey,
                        location=row.Location,
                        aoi_geom=aoi_geom,
                        prepared_aoi=prepared_aoi,
                        clip_mode=clip_mode,
                        cancel_event=cancel_event,
                    )
                    all_records.extend(tile_records)
                    pct = 36 + int(((idx + 1) / total_tiles) * 20)
                    notify(
                        pct,
                        "processing",
                        f"Parsed Maxar tile {idx + 1}/{total_tiles} ({row.QuadKey}): {len(tile_records):,} buildings",
                    )
            finally:
                shutil.rmtree(tmp_tiles_dir, ignore_errors=True)

            maxar_gdf = (
                gpd.GeoDataFrame(all_records, geometry="geometry", crs="EPSG:4326")
                if all_records
                else _empty_unified_gdf()
            )

        if clean_geometries and not maxar_gdf.empty:
            notify(58, "cleaning", "Cleaning Maxar geometries (make_valid & deduplication)...")
            maxar_gdf, rem = clean_geodataframe(maxar_gdf)
            removed_invalid += rem

        maxar_gdf, utm_crs, aoi_area_m2 = enrich_with_metrics(maxar_gdf, aoi_geom)
        maxar_gdf = _normalize_schema(maxar_gdf, "maxar")
        maxar_gdf.to_parquet(merged_dir / "maxar_master.parquet", index=False)
        # Keep legacy master.parquet mirror for backward compatibility
        maxar_gdf.to_parquet(merged_dir / "master.parquet", index=False)

    # ================= PART B: OPENSTREETMAP (OVERPASS) =================
    osm_status = "not_requested"
    osm_message = ""

    if data_source in ("osm", "both"):
        _check_cancelled(cancel_event)
        if aoi_geom is None:
            if data_source == "osm":
                raise ValueError("Modo 'Só OSM' requer uma Área de Interesse (AOI) definida.")
            osm_status = "skipped_no_aoi"
            osm_message = "OSM ignorado no modo País Inteiro (disponível no modo AOI)."
            notify(65, "osm", osm_message)
        else:
            b = aoi_geom.bounds
            span_lon, span_lat = b[2] - b[0], b[3] - b[1]
            if span_lon > MAX_OSM_BBOX_DEG or span_lat > MAX_OSM_BBOX_DEG:
                msg = (
                    f"Área demasiado grande para Overpass ({span_lon:.2f}° × {span_lat:.2f}°). "
                    f"Extração continua com Só Maxar."
                )
                if data_source == "osm":
                    raise ValueError(
                        f"Área demasiado grande para modo Só OSM ({span_lon:.2f}° × {span_lat:.2f}°). Desenha uma AOI ≤ ~20 km."
                    )
                osm_status = "skipped_too_large"
                osm_message = msg
                notify(65, "osm", f"[AVISO] {msg}")
            else:
                notify(64, "osm", "Fetching OpenStreetMap buildings via Overpass API...")
                try:
                    if overpass_elements is not None:
                        osm_records = _parse_overpass_elements(
                            elements=overpass_elements,
                            aoi_geom=aoi_geom,
                            prepared_aoi=prepared_aoi,
                            clip_mode=clip_mode,
                        )
                    else:
                        osm_records = _fetch_osm_building_records(
                            bbox=b,
                            aoi_geom=aoi_geom,
                            prepared_aoi=prepared_aoi,
                            clip_mode=clip_mode,
                            cancel_event=cancel_event,
                        )
                    osm_gdf = (
                        gpd.GeoDataFrame(osm_records, geometry="geometry", crs="EPSG:4326")
                        if osm_records
                        else _empty_unified_gdf()
                    )
                    if clean_geometries and not osm_gdf.empty:
                        osm_gdf, rem_o = clean_geodataframe(osm_gdf)
                        removed_invalid += rem_o
                    osm_gdf, utm_crs, aoi_area_m2 = enrich_with_metrics(
                        osm_gdf, aoi_geom=aoi_geom, utm_crs=utm_crs
                    )
                    osm_gdf = _normalize_schema(osm_gdf, "osm")
                    osm_gdf.to_parquet(merged_dir / "osm_master.parquet", index=False)
                    osm_status = "ok"
                    osm_message = f"{len(osm_gdf):,} edifícios obtidos do OpenStreetMap."
                    notify(74, "osm", osm_message)
                except ExtractionCancelledError:
                    raise
                except Exception as exc:
                    if data_source == "osm":
                        raise RuntimeError(f"Falha ao obter dados do OpenStreetMap: {exc}") from exc
                    osm_status = "failed"
                    err_str = str(exc)
                    prefix = "" if err_str.lower().startswith("overpass") else "Overpass API indisponível: "
                    osm_message = (
                        f"{prefix}{err_str}. Extração concluída com Só Maxar — "
                        f"a tentar fallback pelo browser ou carrega o OSM na aba Análise."
                    )
                    notify(74, "osm", f"[AVISO] {osm_message}")

    # ================= PART C: HYBRID CONFLATION =================
    resolved_utm = utm_crs or "EPSG:3857"
    hybrid_meta: dict[str, Any] | None = None
    if maxar_gdf is not None and osm_gdf is not None:
        _check_cancelled(cancel_event)
        notify(79, "conflation", f"Building Hybrid layer ({hybrid_strategy})...")
        hybrid_gdf, hybrid_meta = build_hybrid_gdf(
            maxar_gdf=maxar_gdf,
            osm_gdf=osm_gdf,
            utm_crs=resolved_utm,
            strategy=hybrid_strategy,
            overlap_threshold=overlap_threshold,
            prefer_subdivided=prefer_subdivided,
        )
        hybrid_gdf.to_parquet(merged_dir / "hybrid_master.parquet", index=False)
        notify(
            83,
            "conflation",
            f"Hybrid layer: {hybrid_meta['hybrid_total']:,} buildings "
            f"({hybrid_meta['from_osm']:,} OSM + {hybrid_meta['from_maxar']:,} Maxar; "
            f"{hybrid_meta['heights_inherited']:,} heights inherited).",
        )

    # ================= PART D: STATS, PREVIEWS & INITIAL EXPORT =================
    _check_cancelled(cancel_event)
    notify(87, "stats", "Computing metric statistics and WebGL previews...")
    sources_stats, previews_meta = _compute_all_source_stats_and_previews(
        output_dir=output_dir,
        filters=filters,
        utm_crs=resolved_utm,
        aoi_area_m2=aoi_area_m2,
    )

    available_sources = [s for s in ("maxar", "osm", "hybrid") if s in sources_stats]
    primary_source: SourceView = (
        "hybrid"
        if "hybrid" in sources_stats
        else ("osm" if "osm" in sources_stats else "maxar")
    )

    primary_preview_file = Path(previews_meta[primary_source]["preview_file"])
    default_preview = merged_dir / "preview.geojson"
    if primary_preview_file.exists():
        default_preview.write_bytes(primary_preview_file.read_bytes())

    notify(
        92,
        "exporting",
        f"Exporting {primary_source.upper()} ({sources_stats[primary_source]['feature_count']:,} buildings) as {output_format.upper()}...",
    )
    _check_cancelled(cancel_event)

    bundle_layers: list[str] | None = None
    if output_format == "gpkg" and len(available_sources) > 1:
        # When both Maxar & OSM are available and format is GPKG, export the rich multi-layer GPKG!
        final_path, resolved_crs, bundle_layers = export_multilayer_gpkg(
            output_dir=output_dir,
            safe_name=safe_name,
            target_crs=target_crs,
            utm_crs=resolved_utm,
            filters=filters,
            add_metrics=add_metrics,
            aoi_geojson=aoi_geojson,
        )
    else:
        chosen_gdf = _load_master(output_dir, primary_source)
        assert chosen_gdf is not None
        filtered_chosen = apply_attribute_filters(chosen_gdf, filters)
        final_path, resolved_crs = export_geodataframe(
            gdf_wgs84=filtered_chosen,
            output_dir=output_dir,
            safe_name=safe_name,
            output_format=output_format,
            target_crs=target_crs,
            utm_crs=resolved_utm,
            add_metrics=add_metrics,
            source_tag=primary_source,
        )

    primary_stats = sources_stats[primary_source]
    notify(
        100,
        "completed",
        f"Done! {primary_stats['feature_count']:,} footprints ({primary_source.upper()}) exported as {output_format.upper()} ({resolved_crs}).",
    )

    return {
        "output_file": str(final_path),
        "preview_file": str(default_preview),
        "active_source": primary_source,
        "available_sources": available_sources,
        "osm_status": osm_status,
        "osm_message": osm_message,
        "hybrid_meta": hybrid_meta,
        "bundle_layers": bundle_layers,
        "feature_count": primary_stats["feature_count"],
        "raw_feature_count": primary_stats["raw_feature_count"],
        "removed_invalid_count": removed_invalid,
        "preview_count": previews_meta[primary_source]["preview_count"],
        "preview_truncated": previews_meta[primary_source]["preview_truncated"],
        "tile_count": total_tiles,
        "resolved_crs": resolved_crs,
        "utm_crs": resolved_utm,
        "aoi_area_m2": aoi_area_m2,
        "stats": primary_stats,
        "sources_stats": sources_stats,
        "previews": previews_meta,
    }


def compare_job_with_osm(
    output_dir: Path,
    filters: dict[str, Any] | None = None,
    max_bbox_deg: float = MAX_OSM_BBOX_DEG,
) -> dict[str, Any]:
    """
    Compare Maxar footprints against OpenStreetMap buildings (reusing osm_master.parquet if
    already fetched, or querying Overpass API on demand) and highlight buildings missing in OSM.
    """
    gdf = _load_master(output_dir, "maxar")
    if gdf is None:
        raise FileNotFoundError("Maxar dataset not found for this job.")

    gdf = apply_attribute_filters(gdf, filters)
    if gdf.empty:
        raise ValueError("No Maxar footprints available to compare.")

    # Reuse cached osm_master.parquet if already downloaded for this job
    existing_osm = _load_master(output_dir, "osm")
    if existing_osm is not None:
        osm_polys = list(existing_osm.geometry)
    else:
        min_lon, min_lat, max_lon, max_lat = gdf.total_bounds
        span_lon = max_lon - min_lon
        span_lat = max_lat - min_lat
        if span_lon > max_bbox_deg or span_lat > max_bbox_deg:
            raise ValueError(
                f"Área demasiado grande para consulta Overpass ({span_lon:.2f}° × {span_lat:.2f}°). "
                f"Desenha uma AOI mais pequena (≤ ~20 km)."
            )
        recs = _fetch_osm_building_records((min_lon, min_lat, max_lon, max_lat))
        osm_polys = [r["geometry"] for r in recs]

    osm_count = len(osm_polys)
    statuses: list[str] = []
    if osm_polys:
        tree = STRtree(osm_polys)
        for geom in gdf.geometry:
            idxs = tree.query(geom, predicate="intersects")
            statuses.append("mapped_in_osm" if len(idxs) > 0 else "missing_in_osm")
    else:
        statuses = ["missing_in_osm"] * len(gdf)

    classified = gdf.copy()
    classified["osm_status"] = statuses

    missing_gdf = classified[classified["osm_status"] == "missing_in_osm"]
    missing_count = int(len(missing_gdf))
    mapped_count = int(len(classified) - missing_count)
    total = int(len(classified))
    osm_coverage_pct = round((mapped_count / total) * 100.0, 1) if total > 0 else 0.0

    export_dir = output_dir / "exports"
    export_dir.mkdir(parents=True, exist_ok=True)
    missing_path = export_dir / "missing_in_osm.geojson"
    missing_gdf.to_file(missing_path, driver="GeoJSON")

    classified_preview = classified.head(PREVIEW_LIMIT)
    osm_features = [
        {"type": "Feature", "geometry": mapping(p), "properties": {"source": "osm"}}
        for p in osm_polys[:20000]
    ]

    return {
        "summary": {
            "maxar_count": total,
            "osm_count": osm_count,
            "missing_in_osm_count": missing_count,
            "mapped_in_osm_count": mapped_count,
            "osm_coverage_pct": osm_coverage_pct,
        },
        "missing_file": str(missing_path),
        "classified_geojson": json.loads(classified_preview.to_json()),
        "osm_geojson": {"type": "FeatureCollection", "features": osm_features},
    }


def _classify_urban_fabric(io_pct: float, iu_far: float) -> tuple[str, str, str]:
    if io_pct < 5.0 and iu_far < 0.10:
        return (
            "rural",
            "Rural / Disperso",
            "Edificação muito espaçada, típica de solo rústico ou povoamento disperso.",
        )
    if io_pct < 15.0 and iu_far < 0.35:
        return (
            "low",
            "Baixa Densidade",
            "Tecido predominantemente unifamiliar ou periurbano com amplos espaços livres.",
        )
    if io_pct < 35.0 and iu_far < 1.00:
        return (
            "medium",
            "Média Densidade",
            "Tecido urbano misto (moradias em banda, pequeno coletivo ou serviços).",
        )
    return (
        "high",
        "Alta Densidade / Consolidado",
        "Tecido urbano compacto/consolidado ou centro urbano com elevada edificabilidade.",
    )


def compute_urban_density(
    output_dir: Path,
    source: SourceView = "maxar",
    aoi_geojson: dict[str, Any] | None = None,
    filters: dict[str, Any] | None = None,
    utm_crs: str | None = None,
    floor_height_m: float = 3.0,
    default_floors: int = 1,
    cell_size_m: int = 100,
) -> dict[str, Any]:
    """
    Compute preliminary urban density & morphology indicators (Io, Iu/FAR, ABC, volume,
    buildings/ha, morphological profile, fabric class) and a regular metric UTM grid
    for the selected source ('maxar', 'osm', or 'hybrid'), prioritizing real OSM levels.
    """
    gdf_wgs84 = _load_master(output_dir, source)
    if gdf_wgs84 is None:
        raise FileNotFoundError(f"Camada '{source}' não encontrada para esta extração.")

    gdf_wgs84 = apply_attribute_filters(gdf_wgs84, filters)
    if gdf_wgs84.empty:
        raise ValueError(f"Sem edifícios disponíveis na camada '{source}' para análise urbanística.")

    aoi_geom_wgs84: BaseGeometry | None = None
    if aoi_geojson is not None:
        aoi_geom_wgs84 = parse_aoi_geometry(aoi_geojson)

    resolved_utm = utm_crs or _estimate_local_utm_crs(gdf_wgs84, aoi_geom_wgs84)
    gdf_utm = gdf_wgs84.to_crs(resolved_utm).copy()

    areas = gdf_utm.geometry.area
    heights = gdf_utm["height"].astype(float)
    levels = gdf_utm["levels"].astype(float) if "levels" in gdf_utm.columns else pd.Series(-1.0, index=gdf_utm.index)

    has_levels = levels > 0
    has_height_only = (~has_levels) & (heights > 0)
    levels_known_count = int(has_levels.sum())
    height_known_count = int(has_height_only.sum())
    total_buildings = int(len(gdf_utm))
    observed_pct = round(((levels_known_count + height_known_count) / total_buildings) * 100.0, 1)

    # Priority: real OSM levels > satellite height / floor_height_m > default_floors
    floors_from_height = (heights / float(floor_height_m)).round().clip(lower=1)
    floors = pd.Series(float(default_floors), index=gdf_utm.index)
    floors = floors.where(~has_height_only, floors_from_height)
    floors = floors.where(~has_levels, levels.round().clip(lower=1)).astype(int)

    # Height for volume: explicit height > floors * floor_height_m
    heights_used = heights.where(heights > 0, floors.astype(float) * float(floor_height_m))

    gdf_utm["area_m2_calc"] = areas
    gdf_utm["floors_est"] = floors
    gdf_utm["height_used_m"] = heights_used
    gdf_utm["abc_m2"] = areas * floors
    gdf_utm["volume_m3"] = areas * heights_used

    if aoi_geom_wgs84 is not None and not aoi_geom_wgs84.is_empty:
        ref_geom_utm = gpd.GeoSeries([aoi_geom_wgs84], crs="EPSG:4326").to_crs(resolved_utm).iloc[0]
        area_source = "aoi"
    else:
        ref_geom_utm = gdf_utm.geometry.unary_union.convex_hull
        area_source = "envelope"

    ref_area_m2 = max(1.0, float(ref_geom_utm.area))
    ref_area_ha = ref_area_m2 / 10000.0

    total_footprint_m2 = float(areas.sum())
    total_abc_m2 = float(gdf_utm["abc_m2"].sum())
    total_volume_m3 = float(gdf_utm["volume_m3"].sum())

    io_ratio = total_footprint_m2 / ref_area_m2
    io_pct = round(min(100.0, io_ratio * 100.0), 2)
    iu_far = round(total_abc_m2 / ref_area_m2, 3)
    buildings_per_ha = round(total_buildings / ref_area_ha, 2)
    volume_per_ha = round(total_volume_m3 / ref_area_ha, 1)
    mean_floors = round(float(floors.mean()), 2)
    mean_height_used = round(float(heights_used.mean()), 2)

    fabric_key, fabric_class, fabric_description = _classify_urban_fabric(io_pct, iu_far)

    morph_defs = [
        ("small", "Pequeno porte / Anexos (<50 m²)", 0.0, 50.0),
        ("single", "Unifamiliar / Pequeno (50–200 m²)", 50.0, 200.0),
        ("multi", "Coletivo / Serviços (200–600 m²)", 200.0, 600.0),
        ("large", "Grande porte / Industrial (>600 m²)", 600.0, None),
    ]
    morphology = []
    for key, label, lo, hi in morph_defs:
        cnt = int((areas >= lo).sum()) if hi is None else int(((areas >= lo) & (areas < hi)).sum())
        morphology.append(
            {
                "key": key,
                "label": label,
                "count": cnt,
                "pct": round((cnt / total_buildings) * 100.0, 1) if total_buildings else 0.0,
            }
        )

    minx, miny, maxx, maxy = ref_geom_utm.bounds
    step = int(max(50, cell_size_m))
    for candidate in (step, 250, 500, 1000, 2500, 5000):
        if candidate < step:
            continue
        nx = max(1, math.ceil((maxx - minx) / candidate))
        ny = max(1, math.ceil((maxy - miny) / candidate))
        if nx * ny <= 3500:
            step = candidate
            break
    else:
        step = 5000

    origin_x = math.floor(minx / step) * step
    origin_y = math.floor(miny / step) * step
    nx = max(1, math.ceil((maxx - origin_x) / step))
    ny = max(1, math.ceil((maxy - origin_y) / step))

    centroids = gdf_utm.geometry.centroid
    gdf_utm["gx"] = ((centroids.x - origin_x) // step).astype(int)
    gdf_utm["gy"] = ((centroids.y - origin_y) // step).astype(int)

    grouped = (
        gdf_utm.groupby(["gx", "gy"], as_index=False)
        .agg(
            buildings_count=("area_m2_calc", "size"),
            footprint_m2=("area_m2_calc", "sum"),
            abc_m2=("abc_m2", "sum"),
            volume_m3=("volume_m3", "sum"),
            mean_height_m=("height_used_m", "mean"),
            mean_floors=("floors_est", "mean"),
        )
    )
    stats_by_cell = {(int(r.gx), int(r.gy)): r for r in grouped.itertuples(index=False)}

    prepared_ref = prep(ref_geom_utm)
    grid_rows: list[dict[str, Any]] = []
    cell_full_area = float(step * step)

    for ix in range(nx):
        x0 = origin_x + ix * step
        x1 = x0 + step
        for iy in range(ny):
            y0 = origin_y + iy * step
            y1 = y0 + step
            cell_poly = box(x0, y0, x1, y1)

            agg = stats_by_cell.get((ix, iy))
            if area_source == "aoi":
                if not prepared_ref.intersects(cell_poly):
                    continue
                clipped = cell_poly if prepared_ref.contains(cell_poly) else cell_poly.intersection(ref_geom_utm)
                clipped = _extract_polygon_only(clipped)
                if clipped is None or clipped.area < (cell_full_area * 0.02):
                    continue
                geom_for_cell = clipped
                cell_area_m2 = float(clipped.area)
            else:
                if agg is None:
                    continue
                geom_for_cell = cell_poly
                cell_area_m2 = cell_full_area

            cell_area_ha = cell_area_m2 / 10000.0
            b_cnt = int(agg.buildings_count) if agg else 0
            fp_m2 = round(float(agg.footprint_m2), 2) if agg else 0.0
            abc_m2 = round(float(agg.abc_m2), 2) if agg else 0.0
            vol_m3 = round(float(agg.volume_m3), 1) if agg else 0.0
            m_h = round(float(agg.mean_height_m), 2) if agg else 0.0
            m_fl = round(float(agg.mean_floors), 2) if agg else 0.0

            c_io_pct = round(min(100.0, (fp_m2 / cell_area_m2) * 100.0), 2)
            c_iu_far = round(abc_m2 / cell_area_m2, 3)
            c_b_ha = round(b_cnt / cell_area_ha, 2)
            c_vol_ha = round(vol_m3 / cell_area_ha, 1)
            c_key, c_class, _ = _classify_urban_fabric(c_io_pct, c_iu_far)

            grid_rows.append(
                {
                    "cell_id": f"C_{ix}_{iy}",
                    "source": source,
                    "cell_area_m2": round(cell_area_m2, 1),
                    "cell_area_ha": round(cell_area_ha, 3),
                    "buildings_count": b_cnt,
                    "buildings_per_ha": c_b_ha,
                    "footprint_m2": fp_m2,
                    "io_pct": c_io_pct,
                    "abc_m2": abc_m2,
                    "iu_far": c_iu_far,
                    "volume_m3": vol_m3,
                    "volume_per_ha": c_vol_ha,
                    "mean_height_m": m_h,
                    "mean_floors": m_fl,
                    "fabric_key": c_key,
                    "fabric_class": c_class,
                    "geometry": geom_for_cell,
                }
            )

    grid_utm = gpd.GeoDataFrame(grid_rows, geometry="geometry", crs=resolved_utm)
    grid_wgs84 = grid_utm.to_crs("EPSG:4326")

    export_dir = output_dir / "exports"
    export_dir.mkdir(parents=True, exist_ok=True)
    grid_gpkg_path = export_dir / "urban_density_grid.gpkg"
    grid_geojson_path = export_dir / "urban_density_grid.geojson"
    summary_csv_path = export_dir / "urban_density_summary.csv"

    grid_utm.to_file(grid_gpkg_path, driver="GPKG")
    grid_wgs84.to_file(grid_geojson_path, driver="GeoJSON")

    summary = {
        "source": source,
        "utm_crs": resolved_utm,
        "area_source": area_source,
        "reference_area_m2": round(ref_area_m2, 2),
        "reference_area_ha": round(ref_area_ha, 3),
        "buildings_count": total_buildings,
        "buildings_per_ha": buildings_per_ha,
        "total_footprint_m2": round(total_footprint_m2, 2),
        "io_ratio": round(io_ratio, 4),
        "io_pct": io_pct,
        "total_abc_m2": round(total_abc_m2, 2),
        "iu_far": iu_far,
        "total_volume_m3": round(total_volume_m3, 1),
        "volume_per_ha": volume_per_ha,
        "mean_floors": mean_floors,
        "mean_height_used_m": mean_height_used,
        "floor_height_m": float(floor_height_m),
        "default_floors": int(default_floors),
        "levels_known_count": levels_known_count,
        "height_known_count": height_known_count,
        "height_reliability_pct": observed_pct,
        "fabric_key": fabric_key,
        "fabric_class": fabric_class,
        "fabric_description": fabric_description,
        "requested_cell_size_m": int(cell_size_m),
        "resolved_cell_size_m": int(step),
        "grid_cells_count": int(len(grid_wgs84)),
    }

    summary_rows = [{"indicador": k, "valor": v} for k, v in summary.items()]
    for m in morphology:
        summary_rows.append(
            {"indicador": f"morfologia_{m['key']}", "valor": f"{m['count']} ({m['pct']}%)"}
        )
    pd.DataFrame(summary_rows).to_csv(summary_csv_path, index=False, encoding="utf-8")

    return {
        "summary": summary,
        "morphology": morphology,
        "grid_geojson": json.loads(grid_wgs84.to_json()),
        "files": {
            "gpkg": str(grid_gpkg_path),
            "geojson": str(grid_geojson_path),
            "csv": str(summary_csv_path),
        },
    }
