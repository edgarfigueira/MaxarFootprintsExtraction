# MaxarFootprintsExtraction

Web application and 3D WebGL GIS studio for extracting, clipping, filtering, analyzing, comparing with OpenStreetMap, and exporting building footprints from Microsoft's [GlobalMLBuildingFootprints](https://github.com/microsoft/GlobalMLBuildingFootprints) dataset (derived from Maxar, Vexcel, Airbus, and IGN imagery).

## Features (v3.0 — Complete Phases 1, 2 & 3)

### Phase 1 — Spatial Selection & Fast Pipeline
- **Area of Interest (AOI)**: Draw rectangles or polygons natively on the MapLibre WebGL map, search administrative boundaries via Nominatim/OSM, or upload `.geojson`, `.gpkg`, `.kml`, or `.shp.zip`.
- **Interactive QuadKey Grid**: Preview intersecting tiles on the map with size/time estimates and local cache indicators before downloading.
- **Spatial Clipping Modes**: Exact polygon clip (`clip`), touching buildings (`intersects`), or centroid inside AOI (`centroid`).
- **Parallel Downloads + Disk Tile Cache + Cancellation**: Downloads up to 4 tiles concurrently, caches `.csv.gz` tiles in `cache/tiles/`, and supports clean task cancellation.

### Phase 2 — GIS Analysis, Metrics, Multi-CRS & Persistent History
- **Local UTM Metric Enrichment**: Automatically estimates the local UTM zone to compute accurate `area_m2`, `perimeter_m`, `centroid_lat`, and `centroid_lon` columns plus AOI building coverage (`%`).
- **Attribute Filters (Before & After Extraction)**: Filter by area ($m^2$), confidence score, and height ($m$).
- **Metric Statistics & Mini Histograms**: Interactive KPI cards and Area/Height distribution histograms.
- **Geometry Cleaning**: Optional `make_valid` repair and exact WKB deduplication.
- **Multi-CRS & Modern Formats**: Export in `EPSG:4326`, `EPSG:3763` (PT-TM06/ETRS89), `EPSG:3857`, or `UTM Automatic` across **GeoPackage (`.gpkg`)**, **GeoJSON (`.geojson`)**, **ESRI Shapefile (`.zip`)**, **GeoParquet (`.parquet`)**, **KML (`.kml`)**, and **CSV + WKT (`.csv`)**.
- **Persistent History (SQLite) & Instant Re-export**: Extractions persist in `outputs/history.db` with a `master.parquet` cache for instant post-extraction re-filtering and re-export.

### Phase 3 — 3D WebGL Visualization & OSM Gap Analysis
- **MapLibre GL JS (WebGL) — Zero API Keys**: Fast GPU rendering (up to 50,000 footprints in preview) with API-key-free **Satellite (Esri World Imagery)** and **OpenStreetMap** basemaps.
- **3D Building Extrusion**: Toggle `3D` to extrude footprints using the dataset's `height` attribute with smooth pitch/bearing navigation.
- **Swipe / Split-Screen Curtain (`Cortina`)**: Drag a vertical divider to compare pure satellite imagery on the left against 2D/3D building footprints on the right.
- **Geodesic Measurement Tools**: Measure real distances (`m`/`km`) and areas (`m²`/`ha`/`km²`) directly over satellite imagery.
- **OpenStreetMap Gap Analysis (Overpass API)**: Compare extracted footprints against existing OSM buildings, highlight unmapped buildings in red, overlay OSM outlines, and download `missing_in_osm.geojson`.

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

## Contact
If something pops up, reach out at `edgarjunceiro@gmail.com`.
