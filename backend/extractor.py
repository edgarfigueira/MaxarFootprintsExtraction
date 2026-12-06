"""
Core geospatial extraction & analysis pipeline for Microsoft GlobalMLBuildingFootprints.

Phase 1 + Phase 2 capabilities:
- Spatial AOI filtering & exact clipping (clip / intersects / centroid)
- QuadKey tile geometry calculation, grid inspection & time estimation
- Parallel tile downloads with persistent disk tile cache (.csv.gz) & cancellation
- Geometry cleaning (make_valid, polygon extraction, exact deduplication)
- Local UTM metric enrichment (area_m2, perimeter_m, centroid_lat, centroid_lon)
- Attribute filters (area, confidence, height) before & after extraction
- Metric statistics & area/height histograms
- Multi-CRS export (EPSG:4326, EPSG:3763, EPSG:3857, utm_auto)
- Modern GIS formats: GeoPackage, GeoJSON, Shapefile (.zip), GeoParquet, KML, CSV (WKT)
- Master GeoParquet cache per job for instant post-extraction filtering & re-export
"""

from __future__ import annotations

import gzip
import hashlib
import json
import logging
import math
import re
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
from shapely.geometry import Polygon, box, mapping, shape
from shapely.geometry.base import BaseGeometry
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
CACHE_DIR = BASE_DIR / "cache" / "tiles"
CACHE_DIR.mkdir(parents=True, exist_ok=True)

DATASET_LINKS_URL = (
    "https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv"
)

OutputFormat = Literal["geojson", "gpkg", "shp", "parquet", "kml", "csv"]
ClipMode = Literal["clip", "intersects", "centroid"]
TargetCRS = Literal["EPSG:4326", "EPSG:3763", "EPSG:3857", "utm_auto"]

PREVIEW_LIMIT = 50000

_links_cache: pd.DataFrame | None = None
_links_lock = threading.Lock()

_SIZE_RE = re.compile(r"^\s*([0-9]+(?:\.[0-9]+)?)\s*([KMGT]?B)\s*$", re.IGNORECASE)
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


def tile_cache_path(quadkey: str, url: str) -> Path:
    """Return a deterministic cache file path for a given tile QuadKey and URL."""
    url_hash = hashlib.md5(url.encode("utf-8")).hexdigest()[:8]
    return CACHE_DIR / f"{quadkey}_{url_hash}.csv.gz"


def is_tile_cached(quadkey: str, url: str) -> bool:
    path = tile_cache_path(quadkey, url)
    return path.exists() and path.stat().st_size > 0


def get_cache_stats() -> dict[str, int]:
    """Return the number of cached tile files and their total size in bytes."""
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    files = [p for p in CACHE_DIR.glob("*.csv.gz") if p.is_file()]
    total_bytes = sum(p.stat().st_size for p in files)
    return {"files": len(files), "size_bytes": total_bytes}


def clear_tile_cache() -> dict[str, int]:
    """Delete all cached tile files from disk."""
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    deleted = 0
    freed_bytes = 0
    for p in CACHE_DIR.glob("*.csv.gz"):
        if p.is_file():
            freed_bytes += p.stat().st_size
            p.unlink(missing_ok=True)
            deleted += 1
    for tmp in CACHE_DIR.glob("*.tmp"):
        tmp.unlink(missing_ok=True)
    return {"deleted_files": deleted, "freed_bytes": freed_bytes}


def get_dataset_links(force_refresh: bool = False) -> pd.DataFrame:
    """Fetch and cache the Microsoft GlobalMLBuildingFootprints dataset links CSV."""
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
    """Return a sorted list of available countries/locations with tile counts and total sizes."""
    df = get_dataset_links()
    grouped = (
        df.groupby("Location", as_index=False)
        .agg(tiles=("QuadKey", "size"), total_size_bytes=("size_bytes", "sum"))
        .rename(columns={"Location": "name"})
        .sort_values("name")
    )
    return grouped.to_dict(orient="records")


def parse_aoi_geometry(aoi_geojson: dict[str, Any]) -> BaseGeometry:
    """Parse a GeoJSON Geometry, Feature, or FeatureCollection into a valid Shapely geometry."""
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
    """Read an uploaded GIS boundary file (.geojson, .json, .gpkg, .kml, .zip) into EPSG:4326 GeoJSON."""
    suffix = Path(filename).suffix.lower() or ".geojson"
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir) / f"upload{suffix}"
        tmp_path.write_bytes(file_bytes)

        read_target = f"zip://{tmp_path}" if suffix == ".zip" else str(tmp_path)

        gdf = gpd.read_file(read_target)
        if gdf.empty:
            raise ValueError("Uploaded file contains no features.")

        if gdf.crs is not None:
            gdf = gdf.to_crs("EPSG:4326")
        else:
            gdf = gdf.set_crs("EPSG:4326")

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
    """Return dataset_links rows matching either an AOI geometry or a country name."""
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
    """Return a GeoJSON FeatureCollection of matching QuadKey tiles plus download/time estimates."""
    matched = find_matching_links(country=country, aoi_geojson=aoi_geojson)

    features: list[dict[str, Any]] = []
    cached_count = 0
    total_size_bytes = 0
    remote_size_bytes = 0

    for row in matched.itertuples(index=False):
        cached = is_tile_cached(row.QuadKey, row.Url)
        size_b = int(row.size_bytes)
        if cached:
            cached_count += 1
        else:
            remote_size_bytes += size_b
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
                    "cached": cached,
                },
            }
        )

    # Rough heuristic: ~4 MB/s remote download + ~12 MB/s local gzip parse
    download_sec = remote_size_bytes / (4 * 1024 * 1024)
    parse_sec = total_size_bytes / (12 * 1024 * 1024)
    estimated_seconds = max(1, int(round(download_sec + parse_sec))) if features else 0

    return {
        "type": "FeatureCollection",
        "features": features,
        "summary": {
            "tile_count": len(features),
            "total_size_bytes": total_size_bytes,
            "remote_size_bytes": remote_size_bytes,
            "cached_count": cached_count,
            "estimated_seconds": estimated_seconds,
        },
    }


def _check_cancelled(cancel_event: threading.Event | None) -> None:
    if cancel_event is not None and cancel_event.is_set():
        raise ExtractionCancelledError("Extraction cancelled by user.")


def _download_tile(
    quadkey: str,
    url: str,
    use_cache: bool,
    cancel_event: threading.Event | None,
) -> tuple[Path, bool]:
    """Download a .csv.gz tile (or reuse cached copy), checking for cancellation."""
    _check_cancelled(cancel_event)
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    target = tile_cache_path(quadkey, url)

    if use_cache and target.exists() and target.stat().st_size > 0:
        return target, True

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
        return target, False
    except Exception:
        tmp_path.unlink(missing_ok=True)
        raise


def _extract_polygon_only(geom: BaseGeometry) -> BaseGeometry | None:
    """Keep only polygonal parts after validity fixes or clip intersections."""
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


def _read_tile_features(
    tile_file: Path,
    quadkey: str,
    location: str,
    aoi_geom: BaseGeometry | None,
    prepared_aoi: Any | None,
    clip_mode: ClipMode,
    cancel_event: threading.Event | None,
) -> list[dict[str, Any]]:
    """Parse a gzipped GeoJSONL tile file, applying spatial AOI filtering/clipping on the fly."""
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

            if aoi_geom is not None and prepared_aoi is not None:
                if clip_mode == "centroid":
                    if not prepared_aoi.contains(geom.centroid):
                        continue
                elif clip_mode == "intersects":
                    if not prepared_aoi.intersects(geom):
                        continue
                elif clip_mode == "clip":
                    if not prepared_aoi.intersects(geom):
                        continue
                    if not prepared_aoi.contains(geom):
                        clipped = _extract_polygon_only(geom.intersection(aoi_geom))
                        if clipped is None:
                            continue
                        geom = clipped

            props = feat.get("properties") or {}
            records.append(
                {
                    "geometry": geom,
                    "height": float(props.get("height", -1.0)),
                    "confidence": float(props.get("confidence", -1.0)),
                    "quadkey": quadkey,
                    "location": location,
                }
            )

    return records


def _estimate_local_utm_crs(
    gdf: gpd.GeoDataFrame, aoi_geom: BaseGeometry | None = None
) -> str:
    """Estimate the best local UTM EPSG code for accurate metric area/perimeter calculation."""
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
    """Repair invalid geometries, keep only polygons, and drop exact WKB duplicates."""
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

    # Exact duplicate removal using WKB
    wkb_series = cleaned.geometry.to_wkb()
    cleaned = cleaned[~wkb_series.duplicated(keep="first")].reset_index(drop=True)
    removed = before - len(cleaned)
    return cleaned, removed


def enrich_with_metrics(
    gdf: gpd.GeoDataFrame, aoi_geom: BaseGeometry | None = None
) -> tuple[gpd.GeoDataFrame, str, float | None]:
    """
    Calculate accurate metric attributes (area_m2, perimeter_m) in local UTM CRS
    plus WGS84 centroid coordinates (centroid_lat, centroid_lon).
    """
    utm_crs = _estimate_local_utm_crs(gdf, aoi_geom)

    aoi_area_m2: float | None = None
    if aoi_geom is not None and not aoi_geom.is_empty:
        aoi_proj = gpd.GeoSeries([aoi_geom], crs="EPSG:4326").to_crs(utm_crs)
        aoi_area_m2 = round(float(aoi_proj.area.iloc[0]), 2)

    if gdf.empty:
        empty = gdf.copy()
        empty["area_m2"] = pd.Series(dtype="float64")
        empty["perimeter_m"] = pd.Series(dtype="float64")
        empty["centroid_lat"] = pd.Series(dtype="float64")
        empty["centroid_lon"] = pd.Series(dtype="float64")
        return empty, utm_crs, aoi_area_m2

    projected = gdf.to_crs(utm_crs)
    centroids_proj = projected.geometry.centroid
    centroids_wgs84 = gpd.GeoSeries(centroids_proj, crs=utm_crs).to_crs("EPSG:4326")

    enriched = gdf.copy()
    enriched["area_m2"] = projected.geometry.area.round(2)
    enriched["perimeter_m"] = projected.geometry.length.round(2)
    enriched["centroid_lat"] = centroids_wgs84.y.round(6)
    enriched["centroid_lon"] = centroids_wgs84.x.round(6)

    return enriched, utm_crs, aoi_area_m2


def apply_attribute_filters(
    gdf: gpd.GeoDataFrame, filters: dict[str, Any] | None
) -> gpd.GeoDataFrame:
    """Filter GeoDataFrame by area_m2, confidence, and height."""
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
    """Compute metric summary statistics and area/height histograms."""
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
        "mean_height_m": round(float(valid_heights.mean()), 2)
        if len(valid_heights) > 0
        else None,
        "max_height_m": round(float(valid_heights.max()), 2)
        if len(valid_heights) > 0
        else None,
        "confidence_available_count": int(len(valid_confs)),
        "mean_confidence": round(float(valid_confs.mean()), 4)
        if len(valid_confs) > 0
        else None,
        "area_histogram": _build_histogram(areas, area_bins),
        "height_histogram": _build_histogram(valid_heights, height_bins),
    }


def export_geodataframe(
    gdf_wgs84: gpd.GeoDataFrame,
    output_dir: Path,
    safe_name: str,
    output_format: OutputFormat,
    target_crs: TargetCRS,
    utm_crs: str,
    add_metrics: bool = True,
) -> tuple[Path, str]:
    """Reproject and export a WGS84 GeoDataFrame into the chosen GIS format and CRS."""
    export_dir = output_dir / "exports"
    export_dir.mkdir(parents=True, exist_ok=True)

    resolved_crs = utm_crs if target_crs == "utm_auto" else target_crs
    if output_format == "kml":
        # KML specification strictly requires WGS84 (EPSG:4326)
        resolved_crs = "EPSG:4326"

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

    crs_tag = resolved_crs.replace(":", "").lower()

    if output_format == "gpkg":
        final_path = export_dir / f"{safe_name}_{crs_tag}.gpkg"
        export_gdf.to_file(final_path, driver="GPKG")
    elif output_format == "geojson":
        final_path = export_dir / f"{safe_name}_{crs_tag}.geojson"
        export_gdf.to_file(final_path, driver="GeoJSON")
    elif output_format == "parquet":
        final_path = export_dir / f"{safe_name}_{crs_tag}.parquet"
        export_gdf.to_parquet(final_path, index=False)
    elif output_format == "kml":
        final_path = export_dir / f"{safe_name}_epsg4326.kml"
        export_gdf.to_file(final_path, driver="KML")
    elif output_format == "csv":
        final_path = export_dir / f"{safe_name}_{crs_tag}.csv"
        csv_df = pd.DataFrame(export_gdf.drop(columns=["geometry"]))
        csv_df["geometry_wkt"] = export_gdf.geometry.to_wkt()
        csv_df.to_csv(final_path, index=False, encoding="utf-8")
    elif output_format == "shp":
        shp_dir = export_dir / f"shp_{crs_tag}"
        shp_dir.mkdir(parents=True, exist_ok=True)
        # Keep Shapefile DBF column names <= 10 chars cleanly
        shp_gdf = export_gdf.rename(
            columns={
                "perimeter_m": "perim_m",
                "centroid_lat": "cent_lat",
                "centroid_lon": "cent_lon",
                "confidence": "conf",
            }
        )
        shp_path = shp_dir / f"{safe_name}_{crs_tag}.shp"
        shp_gdf.to_file(shp_path, driver="ESRI Shapefile")

        final_path = export_dir / f"{safe_name}_{crs_tag}_shp.zip"
        with zipfile.ZipFile(final_path, "w", zipfile.ZIP_DEFLATED) as zf:
            for file in shp_dir.iterdir():
                if file.is_file():
                    zf.write(file, arcname=file.name)
    else:
        raise ValueError(f"Unsupported output format: {output_format}")

    return final_path, resolved_crs


def write_preview_geojson(gdf_wgs84: gpd.GeoDataFrame, output_dir: Path) -> tuple[Path, int, bool]:
    """Write lightweight WGS84 preview GeoJSON for responsive web map visualization."""
    merged_dir = output_dir / "merged"
    merged_dir.mkdir(parents=True, exist_ok=True)
    preview_path = merged_dir / "preview.geojson"
    preview_gdf = gdf_wgs84.head(PREVIEW_LIMIT)
    preview_gdf.to_file(preview_path, driver="GeoJSON")
    return preview_path, int(len(preview_gdf)), len(gdf_wgs84) > PREVIEW_LIMIT


def reexport_from_master(
    output_dir: Path,
    safe_name: str,
    output_format: OutputFormat,
    target_crs: TargetCRS,
    filters: dict[str, Any] | None,
    add_metrics: bool,
    utm_crs: str,
    aoi_area_m2: float | None,
) -> dict[str, Any]:
    """Re-apply filters, recompute stats/preview, and export a new file directly from master.parquet."""
    master_path = output_dir / "merged" / "master.parquet"
    if not master_path.exists():
        raise FileNotFoundError("Master dataset not found for this job.")

    master_gdf = gpd.read_parquet(master_path)
    raw_count = int(len(master_gdf))
    filtered_gdf = apply_attribute_filters(master_gdf, filters)

    stats = compute_metric_stats(
        filtered_gdf, raw_count=raw_count, utm_crs=utm_crs, aoi_area_m2=aoi_area_m2
    )
    preview_path, preview_count, preview_truncated = write_preview_geojson(
        filtered_gdf, output_dir
    )
    final_path, resolved_crs = export_geodataframe(
        gdf_wgs84=filtered_gdf,
        output_dir=output_dir,
        safe_name=safe_name,
        output_format=output_format,
        target_crs=target_crs,
        utm_crs=utm_crs,
        add_metrics=add_metrics,
    )

    return {
        "output_file": str(final_path),
        "master_file": str(master_path),
        "preview_file": str(preview_path),
        "feature_count": int(len(filtered_gdf)),
        "raw_feature_count": raw_count,
        "preview_count": preview_count,
        "preview_truncated": preview_truncated,
        "resolved_crs": resolved_crs,
        "utm_crs": utm_crs,
        "aoi_area_m2": aoi_area_m2,
        "stats": stats,
    }


def run_extraction_pipeline(
    output_dir: Path,
    output_format: OutputFormat = "gpkg",
    country: str | None = None,
    aoi_geojson: dict[str, Any] | None = None,
    clip_mode: ClipMode = "clip",
    target_crs: TargetCRS = "EPSG:4326",
    add_metrics: bool = True,
    clean_geometries: bool = True,
    filters: dict[str, Any] | None = None,
    max_tiles: int | None = None,
    use_cache: bool = True,
    progress_callback: Callable[[int, str, str], None] | None = None,
    cancel_event: threading.Event | None = None,
) -> dict[str, Any]:
    """
    Full GIS pipeline: parallel tile download (with cache) -> AOI filter/clip ->
    geometry cleaning -> local UTM metric enrichment -> attribute filtering ->
    stats & histograms -> master GeoParquet save -> multi-CRS/format export.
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

    label = country if country else "custom AOI"
    notify(6, "fetching_links", f"Finding dataset tiles for {label}...")
    matched_links = find_matching_links(country=country, aoi_geojson=aoi_geojson)

    if matched_links.empty:
        raise ValueError(f"No dataset tiles intersect {label}.")

    if max_tiles is not None and max_tiles > 0:
        matched_links = matched_links.head(max_tiles)

    rows = list(matched_links.itertuples(index=False))
    total_tiles = len(rows)
    notify(10, "downloading", f"Matched {total_tiles} tile(s). Downloading in parallel...")

    # Step 1: Parallel tile downloads (up to 4 concurrent streams)
    downloaded_tiles: dict[int, tuple[Path, bool]] = {}
    cached_hits = 0

    with ThreadPoolExecutor(max_workers=min(4, total_tiles)) as dl_pool:
        future_map = {
            dl_pool.submit(
                _download_tile, row.QuadKey, row.Url, use_cache, cancel_event
            ): idx
            for idx, row in enumerate(rows)
        }
        completed_dl = 0
        for fut in as_completed(future_map):
            _check_cancelled(cancel_event)
            idx = future_map[fut]
            tile_path, from_cache = fut.result()
            downloaded_tiles[idx] = (tile_path, from_cache)
            if from_cache:
                cached_hits += 1
            completed_dl += 1
            pct = 10 + int((completed_dl / total_tiles) * 30)
            tag = "cache" if from_cache else "downloaded"
            notify(
                pct,
                "downloading",
                f"Tile {completed_dl}/{total_tiles} ({rows[idx].QuadKey}) ready [{tag}]",
            )

    # Step 2: Parse & spatially filter/clip each tile
    all_records: list[dict[str, Any]] = []
    for idx, row in enumerate(rows):
        _check_cancelled(cancel_event)
        tile_file, _ = downloaded_tiles[idx]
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
        pct = 40 + int(((idx + 1) / total_tiles) * 28)
        notify(
            pct,
            "processing",
            f"Parsed tile {idx + 1}/{total_tiles} ({row.QuadKey}): {len(tile_records):,} buildings",
        )

    _check_cancelled(cancel_event)
    notify(70, "merging", f"Building GeoDataFrame ({len(all_records):,} footprints)...")

    if all_records:
        master_gdf = gpd.GeoDataFrame(all_records, geometry="geometry", crs="EPSG:4326")
    else:
        master_gdf = gpd.GeoDataFrame(
            {"height": [], "confidence": [], "quadkey": [], "location": []},
            geometry=gpd.GeoSeries([], crs="EPSG:4326"),
            crs="EPSG:4326",
        )

    removed_invalid = 0
    if clean_geometries and not master_gdf.empty:
        notify(74, "cleaning", "Running geometry cleanup (make_valid & deduplication)...")
        master_gdf, removed_invalid = clean_geodataframe(master_gdf)
        if removed_invalid:
            notify(
                76,
                "cleaning",
                f"Removed {removed_invalid:,} duplicate/invalid geometries.",
            )

    _check_cancelled(cancel_event)
    notify(79, "metrics", "Computing metric area, perimeter & centroids in local UTM...")
    master_gdf, utm_crs, aoi_area_m2 = enrich_with_metrics(master_gdf, aoi_geom)

    # Save unfiltered enriched master GeoParquet for instant post-extraction re-filtering/re-export
    master_path = merged_dir / "master.parquet"
    master_gdf.to_parquet(master_path, index=False)

    raw_count = int(len(master_gdf))
    filtered_gdf = apply_attribute_filters(master_gdf, filters)
    feature_count = int(len(filtered_gdf))

    if raw_count != feature_count:
        notify(
            84,
            "filtering",
            f"Attribute filters kept {feature_count:,}/{raw_count:,} footprints.",
        )

    stats = compute_metric_stats(
        filtered_gdf, raw_count=raw_count, utm_crs=utm_crs, aoi_area_m2=aoi_area_m2
    )
    preview_path, preview_count, preview_truncated = write_preview_geojson(
        filtered_gdf, output_dir
    )

    safe_name = (
        re.sub(r"[^a-z0-9_]+", "_", (country or "aoi").lower()).strip("_") or "aoi"
    )
    notify(
        90,
        "exporting",
        f"Exporting {feature_count:,} footprints as {output_format.upper()} ({target_crs})...",
    )
    _check_cancelled(cancel_event)

    final_path, resolved_crs = export_geodataframe(
        gdf_wgs84=filtered_gdf,
        output_dir=output_dir,
        safe_name=safe_name,
        output_format=output_format,
        target_crs=target_crs,
        utm_crs=utm_crs,
        add_metrics=add_metrics,
    )

    notify(
        100,
        "completed",
        f"Done! {feature_count:,} footprints exported as {output_format.upper()} ({resolved_crs}).",
    )

    return {
        "output_file": str(final_path),
        "master_file": str(master_path),
        "preview_file": str(preview_path),
        "feature_count": feature_count,
        "raw_feature_count": raw_count,
        "removed_invalid_count": removed_invalid,
        "preview_count": preview_count,
        "preview_truncated": preview_truncated,
        "tile_count": total_tiles,
        "cached_hits": cached_hits,
        "resolved_crs": resolved_crs,
        "utm_crs": utm_crs,
        "aoi_area_m2": aoi_area_m2,
        "stats": stats,
    }


OVERPASS_ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://lz4.overpass-api.de/api/interpreter",
    "https://z.overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
]


def _fetch_osm_buildings(bbox: tuple[float, float, float, float]) -> list[Polygon]:
    """Query Overpass API for OpenStreetMap buildings inside (min_lon, min_lat, max_lon, max_lat)."""
    min_lon, min_lat, max_lon, max_lat = bbox
    query = (
        f"[out:json][timeout:30];"
        f"("
        f'way["building"]({min_lat:.6f},{min_lon:.6f},{max_lat:.6f},{max_lon:.6f});'
        f'relation["building"]({min_lat:.6f},{min_lon:.6f},{max_lat:.6f},{max_lon:.6f});'
        f");"
        f"out geom;"
    )

    last_err: Exception | None = None
    data = None
    for endpoint in OVERPASS_ENDPOINTS:
        try:
            resp = requests.post(
                endpoint,
                data={"data": query},
                headers={
                    "User-Agent": "MaxarFootprintsExtraction/3.0 (https://github.com/edgarfigueira/MaxarFootprintsExtraction)",
                    "Accept": "application/json",
                },
                timeout=35,
            )
            resp.raise_for_status()
            parsed = resp.json()
            if isinstance(parsed, dict) and "elements" in parsed:
                data = parsed
                break
        except Exception as exc:
            last_err = exc
            continue

    if data is None:
        raise RuntimeError(f"Overpass API unreachable: {last_err}")

    polygons: list[Polygon] = []
    for elem in data.get("elements", []):
        etype = elem.get("type")
        if etype == "way":
            geom_pts = elem.get("geometry") or []
            if len(geom_pts) >= 4:
                coords = [(p["lon"], p["lat"]) for p in geom_pts]
                if coords[0] != coords[-1]:
                    coords.append(coords[0])
                try:
                    poly = Polygon(coords)
                    if not poly.is_valid:
                        poly = make_valid(poly)
                    poly = _extract_polygon_only(poly)
                    if poly is not None and not poly.is_empty:
                        polygons.append(poly)
                except Exception:
                    continue
        elif etype == "relation":
            for member in elem.get("members", []):
                if member.get("role") == "outer" and member.get("geometry"):
                    geom_pts = member["geometry"]
                    if len(geom_pts) >= 4:
                        coords = [(p["lon"], p["lat"]) for p in geom_pts]
                        if coords[0] != coords[-1]:
                            coords.append(coords[0])
                        try:
                            poly = Polygon(coords)
                            if not poly.is_valid:
                                poly = make_valid(poly)
                            poly = _extract_polygon_only(poly)
                            if poly is not None and not poly.is_empty:
                                polygons.append(poly)
                        except Exception:
                            continue

    return polygons


def compare_job_with_osm(
    output_dir: Path,
    filters: dict[str, Any] | None = None,
    max_bbox_deg: float = 0.18,
) -> dict[str, Any]:
    """
    Compare a completed job's footprints against OpenStreetMap buildings (Overpass API)
    and highlight buildings present in Maxar/Microsoft but missing in OSM.
    """
    master_path = output_dir / "merged" / "master.parquet"
    if not master_path.exists():
        raise FileNotFoundError("Master dataset not found for this job.")

    gdf = gpd.read_parquet(master_path)
    gdf = apply_attribute_filters(gdf, filters)
    if gdf.empty:
        raise ValueError("No footprints available to compare.")

    min_lon, min_lat, max_lon, max_lat = gdf.total_bounds
    span_lon = max_lon - min_lon
    span_lat = max_lat - min_lat
    if span_lon > max_bbox_deg or span_lat > max_bbox_deg:
        raise ValueError(
            f"Área demasiado grande para consulta Overpass ({span_lon:.2f}° × {span_lat:.2f}°). "
            f"Desenha uma AOI mais pequena (ex: bairro, vila ou centro urbano <= ~15 km)."
        )

    osm_polys = _fetch_osm_buildings((min_lon, min_lat, max_lon, max_lat))
    osm_count = len(osm_polys)

    statuses: list[str] = []
    if osm_polys:
        tree = STRtree(osm_polys)
        for geom in gdf.geometry:
            idxs = tree.query(geom, predicate="intersects")
            if len(idxs) > 0:
                statuses.append("mapped_in_osm")
            else:
                statuses.append("missing_in_osm")
    else:
        statuses = ["missing_in_osm"] * len(gdf)

    classified = gdf.copy()
    classified["osm_status"] = statuses

    missing_gdf = classified[classified["osm_status"] == "missing_in_osm"]
    missing_count = int(len(missing_gdf))
    mapped_count = int(len(classified) - missing_count)
    total = int(len(classified))
    osm_coverage_pct = round((mapped_count / total) * 100.0, 1) if total > 0 else 0.0

    # Save missing-in-OSM buildings for download (QGIS / JOSM inspection)
    export_dir = output_dir / "exports"
    export_dir.mkdir(parents=True, exist_ok=True)
    missing_path = export_dir / "missing_in_osm.geojson"
    missing_gdf.to_file(missing_path, driver="GeoJSON")

    # Save classified preview GeoJSON so map shows red/green gap status
    merged_dir = output_dir / "merged"
    classified_preview = classified.head(PREVIEW_LIMIT)
    classified_preview_path = merged_dir / "osm_gap_preview.geojson"
    classified_preview.to_file(classified_preview_path, driver="GeoJSON")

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


def _classify_urban_fabric(io_pct: float, iu_far: float) -> tuple[str, str]:
    """Classify preliminary urban fabric density from Io (%) and Iu (FAR)."""
    if io_pct < 5.0 and iu_far < 0.10:
        return (
            "Rural / Disperso",
            "Edificação muito espaçada, típica de solo rústico ou povoamento disperso.",
        )
    if io_pct < 15.0 and iu_far < 0.35:
        return (
            "Baixa Densidade",
            "Tecido predominantemente unifamiliar ou periurbano com amplos espaços livres.",
        )
    if io_pct < 35.0 and iu_far < 1.00:
        return (
            "Média Densidade",
            "Tecido urbano misto (moradias em banda, pequeno coletivo ou serviços).",
        )
    return (
        "Alta Densidade / Consolidado",
        "Tecido urbano compacto/consolidado ou centro urbano com elevada edificabilidade.",
    )


def compute_urban_density(
    output_dir: Path,
    aoi_geojson: dict[str, Any] | None = None,
    filters: dict[str, Any] | None = None,
    utm_crs: str | None = None,
    floor_height_m: float = 3.0,
    default_floors: int = 1,
    cell_size_m: int = 100,
) -> dict[str, Any]:
    """
    Compute preliminary urban density & morphology indicators (Io, Iu/FAR, ABC, volume,
    buildings/ha, morphological profile, fabric class) and a regular metric UTM spatial grid.
    """
    master_path = output_dir / "merged" / "master.parquet"
    if not master_path.exists():
        raise FileNotFoundError("Master dataset not found for this job.")

    gdf_wgs84 = gpd.read_parquet(master_path)
    gdf_wgs84 = apply_attribute_filters(gdf_wgs84, filters)
    if gdf_wgs84.empty:
        raise ValueError("Sem edifícios disponíveis para análise urbanística.")

    aoi_geom_wgs84: BaseGeometry | None = None
    if aoi_geojson is not None:
        aoi_geom_wgs84 = parse_aoi_geometry(aoi_geojson)

    resolved_utm = utm_crs or _estimate_local_utm_crs(gdf_wgs84, aoi_geom_wgs84)
    gdf_utm = gdf_wgs84.to_crs(resolved_utm).copy()

    # Metric building areas & height-derived floors / ABC / volume
    areas = gdf_utm.geometry.area
    heights = gdf_utm["height"].astype(float)
    has_height = heights > 0
    height_known_count = int(has_height.sum())
    total_buildings = int(len(gdf_utm))
    height_reliability_pct = round((height_known_count / total_buildings) * 100.0, 1)

    floors = heights.where(has_height, float(default_floors * floor_height_m)) / float(
        floor_height_m
    )
    floors = floors.round().clip(lower=1).astype(int)
    heights_used = heights.where(has_height, float(default_floors * floor_height_m))

    gdf_utm["area_m2_calc"] = areas
    gdf_utm["floors_est"] = floors
    gdf_utm["height_used_m"] = heights_used
    gdf_utm["abc_m2"] = areas * floors
    gdf_utm["volume_m3"] = areas * heights_used

    # Reference territory geometry & area (AOI preferred, fallback convex hull)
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

    fabric_class, fabric_description = _classify_urban_fabric(io_pct, iu_far)

    # Morphological footprint profile
    morph_defs = [
        ("small", "Pequeno porte / Anexos (<50 m²)", 0.0, 50.0),
        ("single", "Unifamiliar / Pequeno (50–200 m²)", 50.0, 200.0),
        ("multi", "Coletivo / Serviços (200–600 m²)", 200.0, 600.0),
        ("large", "Grande porte / Industrial (>600 m²)", 600.0, None),
    ]
    morphology = []
    for key, label, lo, hi in morph_defs:
        if hi is None:
            cnt = int((areas >= lo).sum())
        else:
            cnt = int(((areas >= lo) & (areas < hi)).sum())
        morphology.append(
            {
                "key": key,
                "label": label,
                "count": cnt,
                "pct": round((cnt / total_buildings) * 100.0, 1) if total_buildings else 0.0,
            }
        )

    # Regular UTM grid with safety cap (auto-upscale cell size if area is huge)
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

    # Snap origin to grid step for clean alignment
    origin_x = math.floor(minx / step) * step
    origin_y = math.floor(miny / step) * step
    nx = max(1, math.ceil((maxx - origin_x) / step))
    ny = max(1, math.ceil((maxy - origin_y) / step))

    # Fast O(N) centroid binning of buildings into grid cells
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
    stats_by_cell = {
        (int(r.gx), int(r.gy)): r for r in grouped.itertuples(index=False)
    }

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
            c_class, _ = _classify_urban_fabric(c_io_pct, c_iu_far)

            grid_rows.append(
                {
                    "cell_id": f"C_{ix}_{iy}",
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
                    "fabric_class": c_class,
                    "geometry": geom_for_cell,
                }
            )

    grid_utm = gpd.GeoDataFrame(grid_rows, geometry="geometry", crs=resolved_utm)
    grid_wgs84 = grid_utm.to_crs("EPSG:4326")

    # Export GPKG (UTM), GeoJSON (WGS84), and Summary CSV
    export_dir = output_dir / "exports"
    export_dir.mkdir(parents=True, exist_ok=True)
    grid_gpkg_path = export_dir / "urban_density_grid.gpkg"
    grid_geojson_path = export_dir / "urban_density_grid.geojson"
    summary_csv_path = export_dir / "urban_density_summary.csv"

    grid_utm.to_file(grid_gpkg_path, driver="GPKG")
    grid_wgs84.to_file(grid_geojson_path, driver="GeoJSON")

    summary = {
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
        "height_known_count": height_known_count,
        "height_reliability_pct": height_reliability_pct,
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


