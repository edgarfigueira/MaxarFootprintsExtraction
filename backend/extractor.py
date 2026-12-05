"""
Core geospatial extraction pipeline for Microsoft GlobalMLBuildingFootprints.

Phase 1 capabilities:
- Spatial Area of Interest (AOI) filtering & exact clipping (clip / intersects / centroid)
- QuadKey tile geometry calculation & grid inspection
- Persistent disk tile cache (.csv.gz) with atomic writes
- Streaming tile downloads with cooperative task cancellation
- GeoJSON / GeoPackage / Shapefile upload parsing for AOI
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
from pathlib import Path
from typing import Any, Callable, Literal

import geopandas as gpd
import pandas as pd
import requests
from shapely.geometry import Polygon, box, mapping, shape
from shapely.geometry.base import BaseGeometry
from shapely.ops import unary_union
from shapely.prepared import prep

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
CACHE_DIR = BASE_DIR / "cache" / "tiles"
CACHE_DIR.mkdir(parents=True, exist_ok=True)

DATASET_LINKS_URL = (
    "https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv"
)

OutputFormat = Literal["geojson", "gpkg", "shp"]
ClipMode = Literal["clip", "intersects", "centroid"]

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
        geom = geom.buffer(0)
    if geom.is_empty:
        raise ValueError("AOI geometry is empty.")
    return geom


def parse_uploaded_aoi(file_bytes: bytes, filename: str) -> dict[str, Any]:
    """Read an uploaded GIS boundary file (.geojson, .json, .gpkg, .kml, .zip) into EPSG:4326 GeoJSON."""
    suffix = Path(filename).suffix.lower() or ".geojson"
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir) / f"upload{suffix}"
        tmp_path.write_bytes(file_bytes)

        if suffix == ".zip":
            read_target = f"zip://{tmp_path}"
        else:
            read_target = str(tmp_path)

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
            merged = merged.buffer(0)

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

        # Fast bounding-box pre-filter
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
    """Return a GeoJSON FeatureCollection of matching QuadKey tiles plus summary statistics."""
    matched = find_matching_links(country=country, aoi_geojson=aoi_geojson)

    features: list[dict[str, Any]] = []
    cached_count = 0
    total_size_bytes = 0

    for row in matched.itertuples(index=False):
        cached = is_tile_cached(row.QuadKey, row.Url)
        if cached:
            cached_count += 1
        total_size_bytes += int(row.size_bytes)

        poly = box(row.min_lon, row.min_lat, row.max_lon, row.max_lat)
        features.append(
            {
                "type": "Feature",
                "geometry": mapping(poly),
                "properties": {
                    "QuadKey": row.QuadKey,
                    "Location": row.Location,
                    "Size": row.Size,
                    "size_bytes": int(row.size_bytes),
                    "UploadDate": str(getattr(row, "UploadDate", "")),
                    "cached": cached,
                },
            }
        )

    return {
        "type": "FeatureCollection",
        "features": features,
        "summary": {
            "tile_count": len(features),
            "total_size_bytes": total_size_bytes,
            "cached_count": cached_count,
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

    tmp_path = target.with_suffix(".tmp")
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
    """Keep only polygonal parts after a clip intersection."""
    if geom.is_empty:
        return None
    if geom.geom_type in ("Polygon", "MultiPolygon"):
        return geom
    if geom.geom_type == "GeometryCollection":
        polys = [
            g for g in geom.geoms if g.geom_type in ("Polygon", "MultiPolygon") and not g.is_empty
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
                    "height": props.get("height", -1.0),
                    "confidence": props.get("confidence", -1.0),
                    "quadkey": quadkey,
                    "location": location,
                }
            )

    return records


def run_extraction_pipeline(
    output_dir: Path,
    output_format: OutputFormat = "gpkg",
    country: str | None = None,
    aoi_geojson: dict[str, Any] | None = None,
    clip_mode: ClipMode = "clip",
    max_tiles: int | None = None,
    use_cache: bool = True,
    progress_callback: Callable[[int, str, str], None] | None = None,
    cancel_event: threading.Event | None = None,
) -> dict[str, Any]:
    """
    Download (with cache), filter/clip to AOI, merge, and export building footprints.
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

    total_tiles = len(matched_links)
    notify(10, "downloading", f"Matched {total_tiles} tile(s). Starting processing...")

    all_records: list[dict[str, Any]] = []
    cached_hits = 0

    for idx, row in enumerate(matched_links.itertuples(index=False), start=1):
        _check_cancelled(cancel_event)
        quadkey = row.QuadKey
        location = row.Location
        url = row.Url

        tile_file, from_cache = _download_tile(
            quadkey=quadkey,
            url=url,
            use_cache=use_cache,
            cancel_event=cancel_event,
        )
        if from_cache:
            cached_hits += 1

        tile_records = _read_tile_features(
            tile_file=tile_file,
            quadkey=quadkey,
            location=location,
            aoi_geom=aoi_geom,
            prepared_aoi=prepared_aoi,
            clip_mode=clip_mode,
            cancel_event=cancel_event,
        )
        all_records.extend(tile_records)

        source_tag = "cache" if from_cache else "downloaded"
        pct = 10 + int((idx / total_tiles) * 65)
        notify(
            pct,
            "processing",
            f"Tile {idx}/{total_tiles} ({quadkey}, {source_tag}): {len(tile_records):,} buildings kept",
        )

    _check_cancelled(cancel_event)
    notify(78, "merging", f"Building GeoDataFrame with {len(all_records):,} footprints...")

    if all_records:
        merged_gdf = gpd.GeoDataFrame(all_records, geometry="geometry", crs="EPSG:4326")
    else:
        merged_gdf = gpd.GeoDataFrame(
            {"height": [], "confidence": [], "quadkey": [], "location": []},
            geometry=gpd.GeoSeries([], crs="EPSG:4326"),
            crs="EPSG:4326",
        )

    feature_count = len(merged_gdf)

    # Lightweight preview GeoJSON (up to 5,000 features) for responsive Leaflet rendering
    preview_limit = 5000
    preview_path = merged_dir / "preview.geojson"
    preview_gdf = merged_gdf.head(preview_limit)
    preview_gdf.to_file(preview_path, driver="GeoJSON")

    safe_name = (
        re.sub(r"[^a-z0-9_]+", "_", (country or "aoi").lower()).strip("_") or "aoi"
    )
    notify(
        88,
        "exporting",
        f"Exporting {feature_count:,} footprints as {output_format.upper()}...",
    )
    _check_cancelled(cancel_event)

    if output_format == "geojson":
        final_path = merged_dir / f"{safe_name}_footprints.geojson"
        merged_gdf.to_file(final_path, driver="GeoJSON")
    elif output_format == "gpkg":
        final_path = merged_dir / f"{safe_name}_footprints.gpkg"
        merged_gdf.to_file(final_path, driver="GPKG")
    elif output_format == "shp":
        shp_dir = merged_dir / "shapefile"
        shp_dir.mkdir(parents=True, exist_ok=True)
        shp_path = shp_dir / f"{safe_name}_footprints.shp"
        merged_gdf.to_file(shp_path, driver="ESRI Shapefile")

        final_path = merged_dir / f"{safe_name}_footprints_shp.zip"
        with zipfile.ZipFile(final_path, "w", zipfile.ZIP_DEFLATED) as zf:
            for file in shp_dir.iterdir():
                zf.write(file, arcname=file.name)
    else:
        raise ValueError(f"Unsupported output format: {output_format}")

    notify(
        100,
        "completed",
        f"Done! Exported {feature_count:,} footprints from {total_tiles} tile(s) ({cached_hits} from cache).",
    )

    return {
        "output_file": str(final_path),
        "preview_file": str(preview_path),
        "feature_count": feature_count,
        "preview_count": len(preview_gdf),
        "preview_truncated": feature_count > preview_limit,
        "tile_count": total_tiles,
        "cached_hits": cached_hits,
    }
