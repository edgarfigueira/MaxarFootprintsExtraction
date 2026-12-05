"""
Core geospatial extraction pipeline for Microsoft GlobalMLBuildingFootprints.
"""

from __future__ import annotations

import logging
import zipfile
from pathlib import Path
from typing import Callable, Literal

import geopandas as gpd
import pandas as pd
from shapely.geometry import shape

logger = logging.getLogger(__name__)

DATASET_LINKS_URL = (
    "https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv"
)

OutputFormat = Literal["geojson", "gpkg", "shp"]

_links_cache: pd.DataFrame | None = None


def get_dataset_links(force_refresh: bool = False) -> pd.DataFrame:
    """Fetch and cache the Microsoft GlobalMLBuildingFootprints dataset links CSV."""
    global _links_cache
    if _links_cache is None or force_refresh:
        _links_cache = pd.read_csv(DATASET_LINKS_URL)
    return _links_cache


def list_available_countries() -> list[dict[str, object]]:
    """Return a sorted list of available countries/locations and their tile counts."""
    df = get_dataset_links()
    counts = (
        df.groupby("Location", as_index=False)
        .size()
        .rename(columns={"Location": "name", "size": "tiles"})
        .sort_values("name")
    )
    return counts.to_dict(orient="records")


def run_extraction_pipeline(
    country: str,
    output_dir: Path,
    output_format: OutputFormat = "gpkg",
    max_tiles: int | None = None,
    progress_callback: Callable[[int, str, str], None] | None = None,
) -> dict[str, object]:
    """
    Download, convert, merge, and export building footprints for a given country.

    Args:
        country: Exact location name from dataset-links.csv.
        output_dir: Base directory for this job's outputs.
        output_format: One of 'geojson', 'gpkg', or 'shp'.
        max_tiles: Optional limit on the number of tiles to download (useful for previews).
        progress_callback: Optional callback(percent, step, message).

    Returns:
        Dictionary with output_file path, preview_file path, feature_count, and tile_count.
    """

    def notify(percent: int, step: str, message: str) -> None:
        logger.info("[%s%%] %s: %s", percent, step, message)
        if progress_callback:
            progress_callback(percent, step, message)

    tiles_dir = output_dir / "tiles"
    merged_dir = output_dir / "merged"
    tiles_dir.mkdir(parents=True, exist_ok=True)
    merged_dir.mkdir(parents=True, exist_ok=True)

    notify(5, "fetching_links", f"Fetching dataset links for {country}...")
    dataset_links = get_dataset_links()
    country_links = dataset_links[dataset_links["Location"] == country]

    if country_links.empty:
        raise ValueError(f"Country '{country}' not found in dataset links.")

    if max_tiles is not None and max_tiles > 0:
        country_links = country_links.head(max_tiles)

    total_tiles = len(country_links)
    notify(10, "downloading", f"Found {total_tiles} tile(s) for {country}.")

    gdf_list: list[gpd.GeoDataFrame] = []
    for idx, (_, row) in enumerate(country_links.iterrows(), start=1):
        quad_key = str(row["QuadKey"])
        tile_path = tiles_dir / f"{quad_key}.geojson"

        df = pd.read_json(row["Url"], lines=True)
        df["geometry"] = df["geometry"].apply(shape)
        gdf = gpd.GeoDataFrame(df, crs="EPSG:4326")
        gdf.to_file(tile_path, driver="GeoJSON")
        gdf_list.append(gdf)

        pct = 10 + int((idx / total_tiles) * 60)
        notify(pct, "downloading", f"Processed tile {idx}/{total_tiles} ({quad_key})")

    notify(75, "merging", f"Merging {len(gdf_list)} tile(s)...")
    merged_gdf = gpd.GeoDataFrame(
        pd.concat(gdf_list, ignore_index=True), crs="EPSG:4326"
    )
    feature_count = len(merged_gdf)

    # Always save a lightweight preview GeoJSON (up to 2,000 features) for the map
    preview_path = merged_dir / "preview.geojson"
    preview_gdf = merged_gdf.head(2000)
    preview_gdf.to_file(preview_path, driver="GeoJSON")

    safe_name = country.lower().replace(" ", "_")
    notify(85, "exporting", f"Exporting {feature_count:,} footprints as {output_format.upper()}...")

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

    notify(100, "completed", f"Done! Exported {feature_count:,} building footprints.")

    return {
        "output_file": str(final_path),
        "preview_file": str(preview_path),
        "feature_count": feature_count,
        "tile_count": total_tiles,
    }
