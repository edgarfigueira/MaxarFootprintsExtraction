# MaxarFootprintsExtraction (Maxar + OSM 3D GIS & Urban Studio)

Web application and 3D WebGL GIS studio with a **Dual-Source Non-Destructive Architecture** combining Microsoft's [GlobalMLBuildingFootprints](https://github.com/microsoft/GlobalMLBuildingFootprints) (Maxar/Vexcel/Airbus/IGN) and **OpenStreetMap** (Overpass API).

## Features (v4.0 — Dual-Source Maxar + OSM)

### Dual-Source Non-Destructive Pipeline
- **Preserves Both Sources**: Extracting an Area of Interest (AOI) in **Misto (`both`)** mode stores full `maxar_master.parquet` and `osm_master.parquet` independently, plus a configurable `hybrid_master.parquet`.
- **Graceful OSM Fallback**: If the Overpass API is temporarily unavailable or the AOI is too large (> ~20 km), extraction continues seamlessly with Maxar only — and OSM can be loaded later from the **Análise** tab (`+ Carregar OSM para esta AOI`).
- **Real-Time Source Switcher**: Switch instantly between **Maxar**, **OSM**, **Ambos** (overlay + side-by-side Δ% comparison table), and **Misto** (configurable smart conflation).
- **Configurable Smart Conflation**:
  - Choose `OSM Prioritário` (gap-fill with Maxar + inherit satellite heights) or `Maxar Prioritário` (enrich with OSM `building:levels`, `building` type, `name`).
  - Adjustable metric overlap threshold (`10%–80%`).
  - Optional **block subdivision detector**: prefers individual Maxar buildings when a single OSM polygon aggregates ≥ 3 distinct buildings.
  - Full **OSM multipolygon courtyard (`inner` ring)** subtraction.
- **Multi-Layer GeoPackage (`.gpkg`) Bundle**: Export a single QGIS-ready `.gpkg` containing `maxar_footprints`, `osm_buildings`, `hybrid_merged`, `urban_density_grid`, and `aoi_boundary`, or export any single source across 6 formats (`.gpkg`, `.parquet`, `.shp.zip`, `.geojson`, `.kml`, `.csv`) and 4 CRSs (`EPSG:4326`, `EPSG:3763`, `utm_auto`, `EPSG:3857`).

### 3D WebGL Visualization, Swipe & Urban Density
- **MapLibre GL JS (WebGL) — Zero API Keys**: Satellite (Esri World Imagery) and OpenStreetMap basemaps, up to 50,000 footprints in preview, and 3D extrusion using real OSM `building:levels` or satellite `height`.
- **Dual Swipe Curtain (`Cortina`)**: Compare **OSM ⇄ Maxar** side-by-side (in 2D or 3D!) or **Satélite ⇄ Ativo**.
- **Preliminary Urban Density Analysis (PDM / UTM)**: Computes **I<sub>o</sub>**, **I<sub>u</sub> (FAR)**, **ABC**, buildings/ha, volume/ha, morphological profile, and a **1 ha / 250 m / 500 m UTM grid** for any source (`Maxar`, `OSM`, or `Misto`), prioritizing real OSM floor counts.
- **Interactive Startup Tutorial & Built-in Docs**: Auto-launches a 6-step spotlight tutorial on every startup, with contextual `?` tooltips on every control and a full `📖 Guia` reference modal.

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

## Attribution
- Building footprints ML dataset: Microsoft GlobalMLBuildingFootprints (CDLA-Permissive-2.0).
- OpenStreetMap building data & Nominatim geocoding: `© OpenStreetMap contributors` (ODbL 1.0).

## Contact
If something pops up, reach out at `edgarjunceiro@gmail.com`.
