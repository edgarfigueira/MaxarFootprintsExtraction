# MaxarFootprintsExtraction

Web application and GIS pipeline for extracting, merging, and exporting building footprints from Microsoft's [GlobalMLBuildingFootprints](https://github.com/microsoft/GlobalMLBuildingFootprints) dataset (derived from Maxar satellite imagery).

## Features
- **Interactive Web UI** with a dark/satellite Leaflet.js map to preview extracted building footprints.
- **Searchable Country Selector** showing all available regions and tile counts directly from Microsoft's dataset index.
- **Multiple Export Formats**: GeoPackage (`.gpkg`, recommended), GeoJSON (`.geojson`), and ESRI Shapefile (`.zip`).
- **Live Progress & Logs** with optional tile limits for fast previews.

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
- `backend/extractor.py` — Core geospatial pipeline (download, convert, merge, export).
- `backend/main.py` — FastAPI server and job management endpoints.
- `frontend/` — Interactive Leaflet.js web interface (`index.html`, `styles.css`, `app.js`).
- `0_CreateDirs.py` .. `3rd_ConversionGeojsonToShapefile.py` — Original step-by-step scripts kept for reference.

## Contact
If something pops up, reach out at `edgarjunceiro@gmail.com`.
