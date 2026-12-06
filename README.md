# MaxarFootprintsExtraction

Web application and GIS analysis studio for extracting, clipping, filtering, analyzing, and exporting building footprints from Microsoft's [GlobalMLBuildingFootprints](https://github.com/microsoft/GlobalMLBuildingFootprints) dataset (derived from Maxar, Vexcel, Airbus, and IGN imagery).

## Features (v2.2 — Phase 1 & Phase 2)

### Spatial Selection & Pipeline (Phase 1)
- **Area of Interest (AOI)**: Draw rectangles/polygons directly on the map (Leaflet-Geoman), search administrative boundaries via Nominatim/OSM, or upload `.geojson`, `.gpkg`, `.kml`, or `.shp.zip`.
- **Interactive QuadKey Grid**: Preview intersecting tiles on the map with size/time estimates and local cache indicators before downloading.
- **Spatial Clipping Modes**: Exact polygon clip (`clip`), touching buildings (`intersects`), or centroid inside AOI (`centroid`).
- **Parallel Downloads + Disk Tile Cache + Cancellation**: Downloads up to 4 tiles concurrently, caches `.csv.gz` tiles in `cache/tiles/`, and supports clean cancellation at any point.

### GIS Analysis, Metrics, Multi-CRS & Persistent History (Phase 2)
- **Local UTM Metric Enrichment**: Automatically estimates the local UTM zone to compute accurate `area_m2`, `perimeter_m`, `centroid_lat`, and `centroid_lon` columns plus AOI building coverage (`%`).
- **Attribute Filters (Before & After Extraction)**: Filter by minimum/maximum area ($m^2$), confidence score, and height ($m$), including toggles for unknown values (`-1`).
- **Metric Statistics & Mini Histograms**: Interactive KPI panel (count, total/mean/median area, AOI occupancy %, mean/max height, mean confidence) and Area/Height distribution histograms.
- **Geometry Cleaning**: Optional `make_valid` repair and exact WKB deduplication.
- **Multi-CRS & Modern Formats**: Export in `EPSG:4326`, `EPSG:3763` (PT-TM06/ETRS89), `EPSG:3857`, or `UTM Automatic` across **GeoPackage (`.gpkg`)**, **GeoJSON (`.geojson`)**, **ESRI Shapefile (`.zip`)**, **GeoParquet (`.parquet`)**, **KML (`.kml`)**, and **CSV + WKT (`.csv`)**.
- **Dynamic Map Styling**: Color buildings on the map by Height, Area, or Confidence with a live legend.
- **Persistent History (SQLite) & Instant Re-export**: Extractions are stored in `outputs/history.db` with a `master.parquet` dataset so you can reopen jobs, refine filters, or re-export to another format/CRS without re-downloading.

## Quick Start

1. **Install dependencies** (Python 3.10+ recommended):
   ```bash
   pip install -r requirements.txt
   ```

2. **Start the application**:
   ```bash
   uvicorn backend.main:app --reload --port 8000
   ```

3. **Open in your browser**:
   Navigate to `http://localhost:8000`.

## Project Structure
- `backend/extractor.py` — Core GIS pipeline (QuadKeys, parallel downloads, cleaning, UTM metrics, filters, stats/histograms, multi-CRS/format export).
- `backend/history.py` — SQLite persistent job history (`outputs/history.db`).
- `backend/main.py` — FastAPI server (geocoding, AOI upload, QuadKey grid, cache API, extraction, instant re-export, history CRUD).
- `frontend/` — 3-tab GIS Studio web interface (`index.html`, `styles.css`, `app.js`).
- `0_CreateDirs.py` .. `3rd_ConversionGeojsonToShapefile.py` — Original step-by-step scripts kept for reference.

## Contact
If something pops up, reach out at `edgarjunceiro@gmail.com`.
