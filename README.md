# MaxarFootprintsExtraction

Web application and GIS pipeline for extracting, clipping, merging, and exporting building footprints from Microsoft's [GlobalMLBuildingFootprints](https://github.com/microsoft/GlobalMLBuildingFootprints) dataset (derived from Maxar, Vexcel, Airbus, and IGN satellite/aerial imagery).

## Features (v2.1 — Phase 1)
- **Area of Interest (AOI) Selection**:
  - **Draw on Map**: Rectangle or polygon drawing directly on the Leaflet map (powered by Leaflet-Geoman).
  - **Location Search (Nominatim / OSM)**: Search cities, municipalities, or parishes and load their administrative boundary polygons automatically.
  - **Upload Boundary File**: Import `.geojson`, `.json`, `.gpkg`, `.kml`, or zipped Shapefiles (`.zip`) with automatic reprojection to `EPSG:4326`.
- **Interactive QuadKey Grid**: Preview intersecting dataset tiles on the map with size estimates and local cache status before downloading.
- **Spatial Clipping Modes**: Exact polygon clip (`clip`), touching buildings (`intersects`), or centroid inside AOI (`centroid`).
- **Persistent Disk Tile Cache**: Downloaded `.csv.gz` tiles are cached locally in `cache/tiles/` and reused across runs (with cache stats & clear button in the UI).
- **Cooperative Task Cancellation**: Cancel running extractions cleanly at any point.
- **Multiple Export Formats**: GeoPackage (`.gpkg`, recommended), GeoJSON (`.geojson`), and ESRI Shapefile (`.zip`), with clean `height`, `confidence`, `quadkey`, and `location` attributes.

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
- `backend/extractor.py` — Core geospatial pipeline (QuadKey math, AOI filtering/clipping, disk tile cache, streaming downloads, export).
- `backend/main.py` — FastAPI server (geocoding proxy, AOI upload, QuadKey grid, cache API, background jobs with cancellation).
- `frontend/` — Interactive Leaflet.js + Leaflet-Geoman GIS interface (`index.html`, `styles.css`, `app.js`).
- `0_CreateDirs.py` .. `3rd_ConversionGeojsonToShapefile.py` — Original step-by-step scripts kept for reference.

## Contact
If something pops up, reach out at `edgarjunceiro@gmail.com`.
