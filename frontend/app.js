// ================= DOM ELEMENTS =================
const navTabs = document.querySelectorAll(".nav-tab");
const viewExtract = document.getElementById("view-extract");
const viewAnalysis = document.getElementById("view-analysis");
const viewHistory = document.getElementById("view-history");
const historyCountBadge = document.getElementById("history-count");

const tabAoi = document.getElementById("tab-aoi");
const tabCountry = document.getElementById("tab-country");
const panelAoi = document.getElementById("panel-aoi");
const panelCountry = document.getElementById("panel-country");

const placeSearch = document.getElementById("place-search");
const placeSearchBtn = document.getElementById("place-search-btn");
const geocodeResults = document.getElementById("geocode-results");
const drawRectBtn = document.getElementById("draw-rect-btn");
const drawPolyBtn = document.getElementById("draw-poly-btn");
const clearAoiBtn = document.getElementById("clear-aoi-btn");
const aoiFileInput = document.getElementById("aoi-file-input");
const aoiFileLabel = document.getElementById("aoi-file-label");
const aoiActiveBox = document.getElementById("aoi-active-box");
const aoiSummaryText = document.getElementById("aoi-summary-text");
const clipModeSelect = document.getElementById("clip-mode");

const countrySearch = document.getElementById("country-search");
const countrySelect = document.getElementById("country-select");
const countryInfo = document.getElementById("country-info");
const maxTilesInput = document.getElementById("max-tiles");

const quadkeyPanel = document.getElementById("quadkey-panel");
const toggleQuadkeys = document.getElementById("toggle-quadkeys");
const quadkeySummary = document.getElementById("quadkey-summary");

// Pre-extraction filters & options
const fMinArea = document.getElementById("f-min-area");
const fMaxArea = document.getElementById("f-max-area");
const fMinConf = document.getElementById("f-min-conf");
const fMinConfVal = document.getElementById("f-min-conf-val");
const fMinHeight = document.getElementById("f-min-height");
const fMaxHeight = document.getElementById("f-max-height");
const fIncUnknownH = document.getElementById("f-inc-unknown-h");
const fIncUnknownC = document.getElementById("f-inc-unknown-c");

const formatSelect = document.getElementById("format-select");
const crsSelect = document.getElementById("crs-select");
const optAddMetrics = document.getElementById("opt-add-metrics");
const optCleanGeom = document.getElementById("opt-clean-geom");
const useCacheCheckbox = document.getElementById("use-cache");
const clearCacheBtn = document.getElementById("clear-cache-btn");
const cacheStatsEl = document.getElementById("cache-stats");

const startBtn = document.getElementById("start-btn");
const cancelBtn = document.getElementById("cancel-btn");

const statusPanel = document.getElementById("status-panel");
const statusBadge = document.getElementById("status-badge");
const statusPct = document.getElementById("status-pct");
const progressBar = document.getElementById("progress-bar");
const logBox = document.getElementById("log-box");
const resultActions = document.getElementById("result-actions");
const resultStats = document.getElementById("result-stats");
const downloadBtn = document.getElementById("download-btn");
const openAnalysisBtn = document.getElementById("open-analysis-btn");

// Analysis & OSM Gap elements
const analysisEmpty = document.getElementById("analysis-empty");
const analysisContent = document.getElementById("analysis-content");
const anTitle = document.getElementById("an-title");
const anSubtitle = document.getElementById("an-subtitle");
const anUtmBadge = document.getElementById("an-utm-badge");
const kpiCount = document.getElementById("kpi-count");
const kpiFiltered = document.getElementById("kpi-filtered");
const kpiTotalArea = document.getElementById("kpi-total-area");
const kpiTotalKm2 = document.getElementById("kpi-total-km2");
const kpiMeanArea = document.getElementById("kpi-mean-area");
const kpiMedianArea = document.getElementById("kpi-median-area");
const kpiCoverage = document.getElementById("kpi-coverage");
const kpiAoiArea = document.getElementById("kpi-aoi-area");
const kpiMeanHeight = document.getElementById("kpi-mean-height");
const kpiMaxHeight = document.getElementById("kpi-max-height");
const kpiMeanConf = document.getElementById("kpi-mean-conf");
const kpiConfCov = document.getElementById("kpi-conf-cov");
const histArea = document.getElementById("hist-area");
const histHeight = document.getElementById("hist-height");

const osmCompareBtn = document.getElementById("osm-compare-btn");
const osmStatusMsg = document.getElementById("osm-status-msg");
const osmResultsBox = document.getElementById("osm-results-box");
const osmMissingCount = document.getElementById("osm-missing-count");
const osmMappedCount = document.getElementById("osm-mapped-count");
const osmCovPct = document.getElementById("osm-cov-pct");
const osmRawCount = document.getElementById("osm-raw-count");
const toggleOsmLayer = document.getElementById("toggle-osm-layer");
const osmMissingDownload = document.getElementById("osm-missing-download");

const reMinArea = document.getElementById("re-min-area");
const reMaxArea = document.getElementById("re-max-area");
const reMinConf = document.getElementById("re-min-conf");
const reMinConfVal = document.getElementById("re-min-conf-val");
const reMinHeight = document.getElementById("re-min-height");
const reMaxHeight = document.getElementById("re-max-height");
const reIncUnknownH = document.getElementById("re-inc-unknown-h");
const reIncUnknownC = document.getElementById("re-inc-unknown-c");
const reFormat = document.getElementById("re-format");
const reCrs = document.getElementById("re-crs");
const reAddMetrics = document.getElementById("re-add-metrics");
const reexportBtn = document.getElementById("reexport-btn");
const anDownloadBtn = document.getElementById("an-download-btn");
const reexportMsg = document.getElementById("reexport-msg");

// History & Map Toolbar
const historyList = document.getElementById("history-list");
const refreshHistoryBtn = document.getElementById("refresh-history-btn");
const colorBySelect = document.getElementById("color-by-select");
const mapLegend = document.getElementById("map-legend");
const mapContainer = document.getElementById("map-container");
const mapCompareEl = document.getElementById("map-compare");
const swipeDivider = document.getElementById("swipe-divider");
const btnToggle3D = document.getElementById("btn-toggle-3d");
const btnToggleSwipe = document.getElementById("btn-toggle-swipe");
const btnMeasureDist = document.getElementById("btn-measure-dist");
const btnMeasureArea = document.getElementById("btn-measure-area");
const modeBanner = document.getElementById("mode-banner");
const modeBannerText = document.getElementById("mode-banner-text");
const modeBannerFinish = document.getElementById("mode-banner-finish");
const modeBannerCancel = document.getElementById("mode-banner-cancel");

// Urban Density elements
const urbFloorH = document.getElementById("urb-floor-h");
const urbDefFloors = document.getElementById("urb-def-floors");
const urbCellSize = document.getElementById("urb-cell-size");
const urbanRunBtn = document.getElementById("urban-run-btn");
const urbanStatusMsg = document.getElementById("urban-status-msg");
const urbanResultsBox = document.getElementById("urban-results-box");
const urbanFabricClass = document.getElementById("urban-fabric-class");
const urbanAreaBadge = document.getElementById("urban-area-badge");
const urbanFabricDesc = document.getElementById("urban-fabric-desc");
const urbanReliability = document.getElementById("urban-reliability");
const urbIo = document.getElementById("urb-io");
const urbIoDec = document.getElementById("urb-io-dec");
const urbIu = document.getElementById("urb-iu");
const urbFloors = document.getElementById("urb-floors");
const urbAbc = document.getElementById("urb-abc");
const urbFpSub = document.getElementById("urb-fp-sub");
const urbBHa = document.getElementById("urb-b-ha");
const urbVolHa = document.getElementById("urb-vol-ha");
const urbanMorphBar = document.getElementById("urban-morph-bar");
const urbanMorphLegend = document.getElementById("urban-morph-legend");
const toggleUrbanGrid = document.getElementById("toggle-urban-grid");
const urbanGridMetric = document.getElementById("urban-grid-metric");
const urbDlGpkg = document.getElementById("urb-dl-gpkg");
const urbDlGeojson = document.getElementById("urb-dl-geojson");
const urbDlCsv = document.getElementById("urb-dl-csv");

// Tutorial, Guide & Tooltip elements
const openTutorialBtn = document.getElementById("open-tutorial-btn");
const openGuideBtn = document.getElementById("open-guide-btn");
const guideModal = document.getElementById("guide-modal");
const closeGuideBtn = document.getElementById("close-guide-btn");
const floatingTooltip = document.getElementById("floating-tooltip");
const tutorialBackdrop = document.getElementById("tutorial-backdrop");
const tutorialSpotlight = document.getElementById("tutorial-spotlight");
const tutorialCard = document.getElementById("tutorial-card");
const tutorialStepBadge = document.getElementById("tutorial-step-badge");
const tutorialTitle = document.getElementById("tutorial-title");
const tutorialBody = document.getElementById("tutorial-body");
const tutorialDots = document.getElementById("tutorial-dots");
const tutorialPrevBtn = document.getElementById("tutorial-prev-btn");
const tutorialNextBtn = document.getElementById("tutorial-next-btn");
const tutorialSkipBtn = document.getElementById("tutorial-skip-btn");

// ================= CONSTANTS & STATE =================
const EMPTY_FC = { type: "FeatureCollection", features: [] };

let selectionMode = "aoi";
let allCountries = [];
let currentAoiGeojson = null;
let currentAoiLabel = "";
let activeJobId = null;
let loadedJob = null;
let pollTimer = null;

let mapReady = false;
let is3D = false;
let isSwipeActive = false;
let compareMap = null;
let currentBasemap = "satellite";

// Interaction modes: "none" | "draw_rect" | "draw_poly" | "measure_dist" | "measure_area"
let interactionMode = "none";
let interactionPts = [];
let hoverCoord = null;

// Cached GeoJSON data to apply once map loads
const sourceCache = {
  quadkeys: EMPTY_FC,
  "urban-grid": EMPTY_FC,
  aoi: EMPTY_FC,
  "osm-buildings": EMPTY_FC,
  footprints: EMPTY_FC,
  sketch: EMPTY_FC,
  measure: EMPTY_FC,
};

// ================= MAPLIBRE STYLE (100% API-KEY FREE) =================
function buildBaseStyle(includeOsmSource = true) {
  const sources = {
    "basemap-sat-tiles": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: "Tiles &copy; Esri — World Imagery",
    },
  };
  const layers = [
    {
      id: "basemap-satellite",
      type: "raster",
      source: "basemap-sat-tiles",
      layout: { visibility: "visible" },
    },
  ];
  if (includeOsmSource) {
    sources["basemap-osm-tiles"] = {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    };
    layers.push({
      id: "basemap-osm",
      type: "raster",
      source: "basemap-osm-tiles",
      layout: { visibility: "none" },
    });
  }
  return { version: 8, sources, layers };
}

const map = new maplibregl.Map({
  container: "map",
  style: buildBaseStyle(true),
  center: [-8.1, 39.6],
  zoom: 6,
  maxPitch: 70,
  antialias: true,
});

map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-left");
map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");

const qkTooltip = new maplibregl.Popup({
  closeButton: false,
  closeOnClick: false,
  offset: 10,
});

const buildingPopup = new maplibregl.Popup({ closeButton: true, maxWidth: "280px" });

// Color expression builder for MapLibre WebGL layers
function buildColorExpression(mode) {
  if (mode === "height") {
    return [
      "case",
      ["<=", ["coalesce", ["get", "height"], -1], 0],
      "#64748b",
      [
        "step",
        ["get", "height"],
        "#38bdf8",
        5,
        "#22c55e",
        10,
        "#f59e0b",
        20,
        "#ef4444",
      ],
    ];
  }
  if (mode === "area") {
    return [
      "step",
      ["coalesce", ["get", "area_m2"], 0],
      "#38bdf8",
      50,
      "#22c55e",
      150,
      "#f59e0b",
      400,
      "#a855f7",
    ];
  }
  if (mode === "confidence") {
    return [
      "case",
      ["<", ["coalesce", ["get", "confidence"], -1], 0],
      "#64748b",
      [
        "step",
        ["get", "confidence"],
        "#ef4444",
        0.7,
        "#f59e0b",
        0.85,
        "#38bdf8",
        0.95,
        "#22c55e",
      ],
    ];
  }
  if (mode === "osm_gap") {
    return [
      "match",
      ["coalesce", ["get", "osm_status"], ""],
      "missing_in_osm",
      "#ef4444",
      "mapped_in_osm",
      "#22c55e",
      "#38bdf8",
    ];
  }
  return "#38bdf8";
}

function setSourceData(name, geojson) {
  sourceCache[name] = geojson || EMPTY_FC;
  if (mapReady) {
    const src = map.getSource(name);
    if (src && typeof src.setData === "function") {
      src.setData(sourceCache[name]);
    }
  }
}

function safeSetLayout(layerId, prop, value) {
  if (mapReady && map.getLayer(layerId)) {
    map.setLayoutProperty(layerId, prop, value);
  }
}

function safeSetPaint(layerId, prop, value) {
  if (mapReady && map.getLayer(layerId)) {
    map.setPaintProperty(layerId, prop, value);
  }
}

map.on("load", () => {
  // Register all GeoJSON sources
  for (const name of Object.keys(sourceCache)) {
    if (!map.getSource(name)) {
      map.addSource(name, { type: "geojson", data: sourceCache[name] });
    }
  }

  // 1. QuadKey Grid layers
  map.addLayer({
    id: "quadkeys-fill",
    type: "fill",
    source: "quadkeys",
    paint: {
      "fill-color": ["case", ["boolean", ["get", "cached"], false], "#22c55e", "#38bdf8"],
      "fill-opacity": ["case", ["boolean", ["get", "cached"], false], 0.14, 0.08],
    },
  });
  map.addLayer({
    id: "quadkeys-line",
    type: "line",
    source: "quadkeys",
    paint: {
      "line-color": ["case", ["boolean", ["get", "cached"], false], "#22c55e", "#38bdf8"],
      "line-width": 1.6,
      "line-dasharray": [3, 3],
    },
  });

  // 1b. Urban Density Spatial Grid (1ha / 250m / 500m cells)
  map.addLayer({
    id: "urban-grid-fill",
    type: "fill",
    source: "urban-grid",
    layout: { visibility: "visible" },
    paint: {
      "fill-color": buildUrbanColorExpression(urbanGridMetric.value),
      "fill-opacity": 0.52,
    },
  });
  map.addLayer({
    id: "urban-grid-line",
    type: "line",
    source: "urban-grid",
    layout: { visibility: "visible" },
    paint: {
      "line-color": "rgba(255, 255, 255, 0.35)",
      "line-width": 0.9,
    },
  });

  // 2. AOI boundary layers
  map.addLayer({
    id: "aoi-fill",
    type: "fill",
    source: "aoi",
    paint: {
      "fill-color": "#f59e0b",
      "fill-opacity": 0.14,
    },
  });
  map.addLayer({
    id: "aoi-line",
    type: "line",
    source: "aoi",
    paint: {
      "line-color": "#f59e0b",
      "line-width": 2.5,
    },
  });

  // 3. Existing OSM Buildings reference layer (for Gap Analysis)
  map.addLayer({
    id: "osm-outline",
    type: "line",
    source: "osm-buildings",
    layout: { visibility: "visible" },
    paint: {
      "line-color": "#ffffff",
      "line-width": 1.4,
      "line-opacity": 0.85,
    },
  });

  // 4. Extracted Footprints — 2D Fill & Outline
  map.addLayer({
    id: "footprints-fill",
    type: "fill",
    source: "footprints",
    paint: {
      "fill-color": buildColorExpression(colorBySelect.value),
      "fill-opacity": 0.55,
    },
  });
  map.addLayer({
    id: "footprints-outline",
    type: "line",
    source: "footprints",
    paint: {
      "line-color": buildColorExpression(colorBySelect.value),
      "line-width": 1.1,
    },
  });

  // 5. Extracted Footprints — 3D Extrusion layer
  map.addLayer({
    id: "footprints-3d",
    type: "fill-extrusion",
    source: "footprints",
    layout: { visibility: "none" },
    paint: {
      "fill-extrusion-color": buildColorExpression(colorBySelect.value),
      "fill-extrusion-height": [
        "case",
        [">", ["coalesce", ["get", "height"], -1], 0],
        ["get", "height"],
        4.5,
      ],
      "fill-extrusion-base": 0,
      "fill-extrusion-opacity": 0.88,
    },
  });

  // 6. Interactive AOI Sketch layer
  map.addLayer({
    id: "sketch-fill",
    type: "fill",
    source: "sketch",
    filter: ["==", ["geometry-type"], "Polygon"],
    paint: { "fill-color": "#f59e0b", "fill-opacity": 0.22 },
  });
  map.addLayer({
    id: "sketch-line",
    type: "line",
    source: "sketch",
    paint: { "line-color": "#fbbf24", "line-width": 2.2, "line-dasharray": [2, 2] },
  });
  map.addLayer({
    id: "sketch-pts",
    type: "circle",
    source: "sketch",
    filter: ["==", ["geometry-type"], "Point"],
    paint: {
      "circle-radius": 5,
      "circle-color": "#f59e0b",
      "circle-stroke-color": "#0b0f17",
      "circle-stroke-width": 1.5,
    },
  });

  // 7. Interactive Measurement layer
  map.addLayer({
    id: "measure-fill",
    type: "fill",
    source: "measure",
    filter: ["==", ["geometry-type"], "Polygon"],
    paint: { "fill-color": "#10b981", "fill-opacity": 0.2 },
  });
  map.addLayer({
    id: "measure-line",
    type: "line",
    source: "measure",
    paint: { "line-color": "#34d399", "line-width": 2.5 },
  });
  map.addLayer({
    id: "measure-pts",
    type: "circle",
    source: "measure",
    filter: ["==", ["geometry-type"], "Point"],
    paint: {
      "circle-radius": 4.5,
      "circle-color": "#34d399",
      "circle-stroke-color": "#0b0f17",
      "circle-stroke-width": 1.5,
    },
  });

  // Hover tooltip on QuadKey tiles (when idle)
  map.on("mousemove", "quadkeys-fill", (e) => {
    if (interactionMode !== "none" || !e.features?.length) {
      qkTooltip.remove();
      return;
    }
    const bldgHits = map.queryRenderedFeatures(e.point, {
      layers: is3D ? ["footprints-3d"] : ["footprints-fill"],
    });
    if (bldgHits.length > 0) {
      qkTooltip.remove();
      return;
    }
    const p = e.features[0].properties || {};
    const cacheTag = p.cached ? "✓ Em cache local" : "☁ Remoto";
    qkTooltip
      .setLngLat(e.lngLat)
      .setHTML(
        `<b>QuadKey:</b> ${p.QuadKey}<br>` +
          `<b>Região:</b> ${p.Location}<br>` +
          `<b>Tamanho:</b> ${p.Size}<br>` +
          `<b>Estado:</b> ${cacheTag}`
      )
      .addTo(map);
  });
  map.on("mouseleave", "quadkeys-fill", () => qkTooltip.remove());

  // Click popup on 2D or 3D buildings
  const handleBuildingClick = (e) => {
    if (interactionMode !== "none" || !e.features?.length) return;
    const p = e.features[0].properties || {};
    const areaStr = typeof p.area_m2 === "number" ? `${p.area_m2.toFixed(1)} m²` : "N/D";
    const perimStr = typeof p.perimeter_m === "number" ? `${p.perimeter_m.toFixed(1)} m` : "N/D";
    const heightStr = typeof p.height === "number" && p.height > 0 ? `${p.height.toFixed(1)} m` : "N/D";
    const confStr = typeof p.confidence === "number" && p.confidence >= 0 ? `${(p.confidence * 100).toFixed(1)}%` : "N/D";
    let osmLine = "";
    if (p.osm_status === "missing_in_osm") {
      osmLine = `<br><b>OSM:</b> <span style="color:#fca5a5">Em falta no OSM</span>`;
    } else if (p.osm_status === "mapped_in_osm") {
      osmLine = `<br><b>OSM:</b> <span style="color:#86efac">Já mapeado</span>`;
    }
    buildingPopup
      .setLngLat(e.lngLat)
      .setHTML(
        `<b>Área:</b> ${areaStr}<br>` +
          `<b>Perímetro:</b> ${perimStr}<br>` +
          `<b>Altura estimada:</b> ${heightStr}<br>` +
          `<b>Confiança:</b> ${confStr}` +
          osmLine +
          `<br><b>QuadKey:</b> ${p.quadkey || "N/D"}`
      )
      .addTo(map);
  };

  map.on("click", "footprints-fill", handleBuildingClick);
  map.on("click", "footprints-3d", handleBuildingClick);

  for (const lyr of ["footprints-fill", "footprints-3d"]) {
    map.on("mouseenter", lyr, () => {
      if (interactionMode === "none") map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", lyr, () => {
      if (interactionMode === "none") map.getCanvas().style.cursor = "";
    });
  }

  // Click popup on Urban Density Grid cells (when not clicking directly on a building)
  map.on("click", "urban-grid-fill", (e) => {
    if (interactionMode !== "none" || !e.features?.length) return;
    const bldgHits = map.queryRenderedFeatures(e.point, {
      layers: is3D ? ["footprints-3d"] : ["footprints-fill"],
    });
    if (bldgHits.length > 0) return;

    const p = e.features[0].properties || {};
    buildingPopup
      .setLngLat(e.lngLat)
      .setHTML(
        `<b>Célula ${p.cell_id || ""}</b> (${p.cell_area_ha} ha)<br>` +
          `<b>Tecido:</b> ${p.fabric_class || "N/D"}<br>` +
          `<b>I<sub>o</sub> (Ocupação):</b> ${p.io_pct}%<br>` +
          `<b>I<sub>u</sub> (FAR):</b> ${p.iu_far}<br>` +
          `<b>Edifícios:</b> ${p.buildings_count} (${p.buildings_per_ha}/ha)<br>` +
          `<b>ABC est.:</b> ${Math.round(p.abc_m2 || 0).toLocaleString()} m²<br>` +
          `<b>Altura média:</b> ${p.mean_height_m} m (${p.mean_floors} pisos)`
      )
      .addTo(map);
  });

  // Mark map ready ONLY after every source and layer is registered
  mapReady = true;
  applyQuadkeyVisibility();
  if (is3D) set3DMode(true);
});

// ================= BASEMAP SWITCHING (SATELLITE & OSM ONLY) =================
document.querySelectorAll(".btn-chip[data-basemap]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.basemap;
    if (key === currentBasemap) return;
    currentBasemap = key;
    safeSetLayout(
      "basemap-satellite",
      "visibility",
      key === "satellite" ? "visible" : "none"
    );
    safeSetLayout(
      "basemap-osm",
      "visibility",
      key === "osm" ? "visible" : "none"
    );
    document
      .querySelectorAll(".btn-chip[data-basemap]")
      .forEach((b) => b.classList.toggle("active", b === btn));
  });
});

// ================= 3D EXTRUSION TOGGLE =================
function set3DMode(enable) {
  is3D = enable;
  btnToggle3D.classList.toggle("active", is3D);
  if (!mapReady) return;

  safeSetLayout("footprints-fill", "visibility", is3D ? "none" : "visible");
  safeSetLayout("footprints-outline", "visibility", is3D ? "none" : "visible");
  safeSetLayout("footprints-3d", "visibility", is3D ? "visible" : "none");

  if (is3D) {
    map.easeTo({ pitch: 54, bearing: -18, duration: 700 });
  } else {
    map.easeTo({ pitch: 0, bearing: 0, duration: 500 });
  }
}

btnToggle3D.addEventListener("click", () => set3DMode(!is3D));

// ================= SWIPE / SPLIT-SCREEN CURTAIN =================
function syncCompareMap() {
  if (!isSwipeActive || !compareMap) return;
  compareMap.jumpTo({
    center: map.getCenter(),
    zoom: map.getZoom(),
    bearing: map.getBearing(),
    pitch: map.getPitch(),
  });
}

map.on("move", syncCompareMap);

function setSwipeActive(enable) {
  isSwipeActive = enable;
  btnToggleSwipe.classList.toggle("active", isSwipeActive);
  mapCompareEl.classList.toggle("hidden", !isSwipeActive);
  swipeDivider.classList.toggle("hidden", !isSwipeActive);

  if (isSwipeActive) {
    if (!compareMap) {
      compareMap = new maplibregl.Map({
        container: "map-compare",
        style: buildBaseStyle(false), // Pure Satellite reference
        center: map.getCenter(),
        zoom: map.getZoom(),
        bearing: map.getBearing(),
        pitch: map.getPitch(),
        interactive: false,
        attributionControl: false,
      });
    } else {
      compareMap.resize();
      syncCompareMap();
    }
  }
}

btnToggleSwipe.addEventListener("click", () => setSwipeActive(!isSwipeActive));

// Dragging the Swipe Divider
let draggingSwipe = false;
swipeDivider.addEventListener("mousedown", (e) => {
  e.preventDefault();
  draggingSwipe = true;
});
window.addEventListener("mousemove", (e) => {
  if (!draggingSwipe) return;
  const rect = mapContainer.getBoundingClientRect();
  const pct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
  mapContainer.style.setProperty("--split", `${pct.toFixed(2)}%`);
});
window.addEventListener("mouseup", () => {
  draggingSwipe = false;
});

// ================= GEODESIC DISTANCE & AREA MATH =================
function haversineMeters(c1, c2) {
  const R = 6371008.8;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(c2[1] - c1[1]);
  const dLon = toRad(c2[0] - c1[0]);
  const lat1 = toRad(c1[1]);
  const lat2 = toRad(c2[1]);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function polylineDistanceMeters(coords) {
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    total += haversineMeters(coords[i - 1], coords[i]);
  }
  return total;
}

function sphericalPolygonAreaM2(ring) {
  if (ring.length < 3) return 0;
  const R = 6378137;
  const toRad = (d) => (d * Math.PI) / 180;
  let area = 0;
  const pts = ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
    ? ring
    : [...ring, ring[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [lon1, lat1] = pts[i];
    const [lon2, lat2] = pts[i + 1];
    area += toRad(lon2 - lon1) * (2 + Math.sin(toRad(lat1)) + Math.sin(toRad(lat2)));
  }
  return Math.abs((area * R * R) / 2.0);
}

function formatDistance(m) {
  return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${m.toFixed(1)} m`;
}

function formatArea(m2) {
  if (m2 >= 1e6) return `${(m2 / 1e6).toFixed(3)} km²`;
  if (m2 >= 1e4) return `${(m2 / 1e4).toFixed(2)} ha (${Math.round(m2).toLocaleString()} m²)`;
  return `${Math.round(m2).toLocaleString()} m²`;
}

// ================= NATIVE INTERACTIVE DRAWING & MEASURING =================
function clearInteraction(keepMeasureGraphic = false) {
  interactionMode = "none";
  interactionPts = [];
  hoverCoord = null;
  setSourceData("sketch", EMPTY_FC);
  if (!keepMeasureGraphic) {
    setSourceData("measure", EMPTY_FC);
  }
  drawRectBtn.classList.remove("active");
  drawPolyBtn.classList.remove("active");
  btnMeasureDist.classList.remove("active");
  btnMeasureArea.classList.remove("active");
  modeBanner.classList.add("hidden");
  modeBannerFinish.classList.add("hidden");
  map.getCanvas().style.cursor = "";
  map.doubleClickZoom.enable();
}

function startInteraction(mode) {
  const wasSame = interactionMode === mode;
  clearInteraction(false);
  if (wasSame) return;

  interactionMode = mode;
  interactionPts = [];
  hoverCoord = null;
  map.getCanvas().style.cursor = "crosshair";
  map.doubleClickZoom.disable();
  qkTooltip.remove();
  buildingPopup.remove();

  modeBanner.classList.remove("hidden");
  if (mode === "draw_rect") {
    drawRectBtn.classList.add("active");
    modeBannerText.textContent = "Retângulo: clica no 1.º canto no mapa (Esc para cancelar)";
    modeBannerFinish.classList.add("hidden");
  } else if (mode === "draw_poly") {
    drawPolyBtn.classList.add("active");
    modeBannerText.textContent = "Polígono: clica para marcar vértices • Duplo clique ou Concluir";
    modeBannerFinish.classList.remove("hidden");
  } else if (mode === "measure_dist") {
    btnMeasureDist.classList.add("active");
    modeBannerText.textContent = "Medir Distância: clica nos pontos (duplo clique para fixar)";
    modeBannerFinish.classList.remove("hidden");
  } else if (mode === "measure_area") {
    btnMeasureArea.classList.add("active");
    modeBannerText.textContent = "Medir Área: clica nos vértices do polígono (mín. 3 pontos)";
    modeBannerFinish.classList.remove("hidden");
  }
}

function buildRectCoords(p1, p2) {
  const minX = Math.min(p1[0], p2[0]);
  const maxX = Math.max(p1[0], p2[0]);
  const minY = Math.min(p1[1], p2[1]);
  const maxY = Math.max(p1[1], p2[1]);
  return [
    [minX, minY],
    [maxX, minY],
    [maxX, maxY],
    [minX, maxY],
    [minX, minY],
  ];
}

function updateSketchOrMeasurePreview() {
  if (interactionMode === "draw_rect") {
    const features = interactionPts.map((pt) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: pt },
      properties: {},
    }));
    if (interactionPts.length === 1 && hoverCoord) {
      features.push({
        type: "Feature",
        geometry: { type: "Polygon", coordinates: [buildRectCoords(interactionPts[0], hoverCoord)] },
        properties: {},
      });
    }
    setSourceData("sketch", { type: "FeatureCollection", features });
  } else if (interactionMode === "draw_poly") {
    const pts = hoverCoord ? [...interactionPts, hoverCoord] : [...interactionPts];
    const features = interactionPts.map((pt) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: pt },
      properties: {},
    }));
    if (pts.length >= 2) {
      features.push({
        type: "Feature",
        geometry: { type: "LineString", coordinates: pts },
        properties: {},
      });
    }
    if (pts.length >= 3) {
      features.push({
        type: "Feature",
        geometry: { type: "Polygon", coordinates: [[...pts, pts[0]]] },
        properties: {},
      });
    }
    setSourceData("sketch", { type: "FeatureCollection", features });
  } else if (interactionMode === "measure_dist") {
    const pts = hoverCoord ? [...interactionPts, hoverCoord] : [...interactionPts];
    const features = interactionPts.map((pt) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: pt },
      properties: {},
    }));
    if (pts.length >= 2) {
      features.push({
        type: "Feature",
        geometry: { type: "LineString", coordinates: pts },
        properties: {},
      });
      const dist = polylineDistanceMeters(pts);
      modeBannerText.textContent = `Distância: ${formatDistance(dist)} (${interactionPts.length} ponto(s))`;
    }
    setSourceData("measure", { type: "FeatureCollection", features });
  } else if (interactionMode === "measure_area") {
    const pts = hoverCoord ? [...interactionPts, hoverCoord] : [...interactionPts];
    const features = interactionPts.map((pt) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: pt },
      properties: {},
    }));
    if (pts.length >= 2) {
      features.push({
        type: "Feature",
        geometry: { type: "LineString", coordinates: pts },
        properties: {},
      });
    }
    if (pts.length >= 3) {
      features.push({
        type: "Feature",
        geometry: { type: "Polygon", coordinates: [[...pts, pts[0]]] },
        properties: {},
      });
      const area = sphericalPolygonAreaM2(pts);
      modeBannerText.textContent = `Área: ${formatArea(area)} (${interactionPts.length} vértices)`;
    }
    setSourceData("measure", { type: "FeatureCollection", features });
  }
}

function finishInteraction() {
  if (interactionMode === "draw_poly") {
    if (interactionPts.length >= 3) {
      const ring = [...interactionPts, interactionPts[0]];
      clearInteraction(false);
      setAoiGeometry({ type: "Polygon", coordinates: [ring] }, "Polígono desenhado", false);
    } else {
      clearInteraction(false);
    }
  } else if (interactionMode === "measure_dist" || interactionMode === "measure_area") {
    hoverCoord = null;
    updateSketchOrMeasurePreview();
    const finalText = modeBannerText.textContent;
    const isDist = interactionMode === "measure_dist";
    const ptsCopy = [...interactionPts];
    clearInteraction(true);
    if ((isDist && ptsCopy.length >= 2) || (!isDist && ptsCopy.length >= 3)) {
      modeBanner.classList.remove("hidden");
      modeBannerText.textContent = finalText;
      modeBannerFinish.classList.add("hidden");
    }
  } else {
    clearInteraction(false);
  }
}

map.on("click", (e) => {
  if (interactionMode === "none") return;
  const pt = [e.lngLat.lng, e.lngLat.lat];

  if (interactionMode === "draw_rect") {
    if (interactionPts.length === 0) {
      interactionPts.push(pt);
      modeBannerText.textContent = "Retângulo: clica no 2.º canto para concluir";
      updateSketchOrMeasurePreview();
    } else {
      const ring = buildRectCoords(interactionPts[0], pt);
      clearInteraction(false);
      setAoiGeometry({ type: "Polygon", coordinates: [ring] }, "Retângulo desenhado", false);
    }
  } else if (
    interactionMode === "draw_poly" ||
    interactionMode === "measure_dist" ||
    interactionMode === "measure_area"
  ) {
    interactionPts.push(pt);
    updateSketchOrMeasurePreview();
  }
});

map.on("mousemove", (e) => {
  if (interactionMode === "none" || interactionPts.length === 0) return;
  hoverCoord = [e.lngLat.lng, e.lngLat.lat];
  updateSketchOrMeasurePreview();
});

map.on("dblclick", (e) => {
  if (interactionMode === "none") return;
  e.preventDefault();
  finishInteraction();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    clearInteraction(false);
  } else if (e.key === "Enter" && interactionMode !== "none") {
    finishInteraction();
  }
});

drawRectBtn.addEventListener("click", () => startInteraction("draw_rect"));
drawPolyBtn.addEventListener("click", () => startInteraction("draw_poly"));
btnMeasureDist.addEventListener("click", () => startInteraction("measure_dist"));
btnMeasureArea.addEventListener("click", () => startInteraction("measure_area"));
modeBannerFinish.addEventListener("click", finishInteraction);
modeBannerCancel.addEventListener("click", () => clearInteraction(false));

// ================= BOUNDS HELPER =================
function computeGeoJsonBounds(geojson) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;

  function scanCoords(coords) {
    if (!Array.isArray(coords) || coords.length === 0) return;
    if (typeof coords[0] === "number") {
      if (coords[0] < minX) minX = coords[0];
      if (coords[0] > maxX) maxX = coords[0];
      if (coords[1] < minY) minY = coords[1];
      if (coords[1] > maxY) maxY = coords[1];
    } else {
      for (const c of coords) scanCoords(c);
    }
  }

  function scanGeom(g) {
    if (!g) return;
    if (g.type === "FeatureCollection") {
      (g.features || []).forEach(scanGeom);
    } else if (g.type === "Feature") {
      scanGeom(g.geometry);
    } else if (g.type === "GeometryCollection") {
      (g.geometries || []).forEach(scanGeom);
    } else if (g.coordinates) {
      scanCoords(g.coordinates);
    }
  }

  scanGeom(geojson);
  if (!Number.isFinite(minX)) return null;
  return [
    [minX, minY],
    [maxX, maxY],
  ];
}

function fitGeoJson(geojson, padding = 40) {
  const b = computeGeoJsonBounds(geojson);
  if (b) {
    map.fitBounds(b, { padding, maxZoom: 17, duration: 600 });
  }
}

// ================= NAVIGATION & HELPERS =================
function switchMainTab(tabName) {
  navTabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === tabName));
  viewExtract.classList.toggle("hidden", tabName !== "extract");
  viewAnalysis.classList.toggle("hidden", tabName !== "analysis");
  viewHistory.classList.toggle("hidden", tabName !== "history");
  if (tabName === "history") loadHistory();
}

navTabs.forEach((t) => t.addEventListener("click", () => switchMainTab(t.dataset.tab)));
openAnalysisBtn.addEventListener("click", () => switchMainTab("analysis"));

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let val = bytes;
  while (val >= 1024 && i < units.length - 1) {
    val /= 1024;
    i++;
  }
  return `${val.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDuration(sec) {
  if (!sec || sec <= 0) return "<1s";
  if (sec < 60) return `~${sec}s`;
  return `~${Math.floor(sec / 60)}m ${sec % 60}s`;
}

function parseOptionalFloat(inputEl) {
  const v = inputEl.value.trim();
  if (!v) return null;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
}

function updateStartButtonState() {
  if (activeJobId) {
    startBtn.disabled = true;
    return;
  }
  startBtn.disabled =
    selectionMode === "aoi" ? !currentAoiGeojson : !countrySelect.value;
}

fMinConf.addEventListener("input", () => (fMinConfVal.textContent = `${fMinConf.value}%`));
reMinConf.addEventListener("input", () => (reMinConfVal.textContent = `${reMinConf.value}%`));

// ================= AOI & COUNTRY SELECTION =================
function setSelectionMode(mode) {
  selectionMode = mode;
  tabAoi.classList.toggle("active", mode === "aoi");
  tabCountry.classList.toggle("active", mode === "country");
  panelAoi.classList.toggle("hidden", mode !== "aoi");
  panelCountry.classList.toggle("hidden", mode !== "country");
  clearInteraction(false);

  if (mode === "aoi") {
    if (currentAoiGeojson) {
      refreshQuadkeys({ aoi_geojson: currentAoiGeojson });
    } else {
      setSourceData("quadkeys", EMPTY_FC);
      quadkeyPanel.classList.add("hidden");
    }
  } else if (countrySelect.value) {
    refreshQuadkeys({ country: countrySelect.value }, true);
  }
  updateStartButtonState();
}

tabAoi.addEventListener("click", () => setSelectionMode("aoi"));
tabCountry.addEventListener("click", () => setSelectionMode("country"));

function setAoiGeometry(geometry, label, fitMap = true, fetchQk = true) {
  currentAoiGeojson = geometry;
  currentAoiLabel = label;

  const fc = {
    type: "FeatureCollection",
    features: [{ type: "Feature", geometry, properties: { label } }],
  };
  setSourceData("aoi", fc);
  if (fitMap) fitGeoJson(fc, 50);

  aoiSummaryText.textContent = `AOI ativa: ${label}`;
  aoiActiveBox.classList.remove("hidden");

  if (fetchQk && selectionMode === "aoi") {
    refreshQuadkeys({ aoi_geojson: currentAoiGeojson });
  }
  updateStartButtonState();
}

function clearAoi() {
  currentAoiGeojson = null;
  currentAoiLabel = "";
  setSourceData("aoi", EMPTY_FC);
  clearInteraction(false);
  aoiActiveBox.classList.add("hidden");
  aoiFileLabel.textContent = "Selecionar .geojson, .gpkg, .kml ou .zip";
  aoiFileInput.value = "";
  if (selectionMode === "aoi") {
    setSourceData("quadkeys", EMPTY_FC);
    quadkeyPanel.classList.add("hidden");
  }
  updateStartButtonState();
}

clearAoiBtn.addEventListener("click", clearAoi);

// Nominatim Search
async function runGeocodeSearch() {
  const query = placeSearch.value.trim();
  if (query.length < 2) return;

  placeSearchBtn.disabled = true;
  placeSearchBtn.textContent = "...";
  geocodeResults.innerHTML = `<div class="hint" style="padding:6px;">A pesquisar "${query}"...</div>`;
  geocodeResults.classList.remove("hidden");

  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    const items = data.results || [];

    geocodeResults.innerHTML = "";
    if (items.length === 0) {
      geocodeResults.innerHTML = `<div class="hint" style="padding:6px;">Sem resultados encontrados.</div>`;
      return;
    }

    for (const item of items) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "geocode-item";
      const tag = item.has_polygon ? "Polígono" : "BBox";
      btn.innerHTML = `<span>${item.display_name}</span><span class="geocode-tag">${tag}</span>`;
      btn.addEventListener("click", () => {
        geocodeResults.classList.add("hidden");
        const shortName = item.display_name.split(",")[0];
        setAoiGeometry(item.geojson, `${shortName} (${tag})`, true);
      });
      geocodeResults.appendChild(btn);
    }
  } catch (err) {
    geocodeResults.innerHTML = `<div class="hint" style="padding:6px;color:#fca5a5;">Erro: ${err.message}</div>`;
  } finally {
    placeSearchBtn.disabled = false;
    placeSearchBtn.textContent = "Buscar";
  }
}

placeSearchBtn.addEventListener("click", runGeocodeSearch);
placeSearch.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    runGeocodeSearch();
  }
});

// Upload AOI
aoiFileInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  aoiFileLabel.textContent = `A processar ${file.name}...`;
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch("/api/upload-aoi", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Falha ao ler ficheiro.");
    aoiFileLabel.textContent = `✓ ${data.filename}`;
    setAoiGeometry(
      data.geometry,
      `${data.filename} (${data.feature_count} polígono(s))`,
      true
    );
  } catch (err) {
    aoiFileLabel.textContent = `Erro: ${err.message}`;
  }
});

// ================= QUADKEYS =================
async function refreshQuadkeys(payload, fitToQuadkeys = false) {
  quadkeyPanel.classList.remove("hidden");
  quadkeySummary.textContent = "A calcular tiles QuadKey...";

  try {
    const res = await fetch("/api/quadkeys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Erro ao obter QuadKeys");

    const s = data.summary;
    if (s.tile_count === 0) {
      quadkeySummary.innerHTML = `<strong>0 tiles</strong> intersetam esta área.`;
    } else {
      quadkeySummary.innerHTML =
        `<strong>${s.tile_count} tile(s)</strong> (~${formatBytes(s.total_size_bytes)}) • ` +
        `<strong>${formatDuration(s.estimated_seconds)}</strong> • ` +
        `<span style="color:#4ade80">${s.cached_count} em cache</span>`;
    }

    setSourceData("quadkeys", data);
    applyQuadkeyVisibility();
    if (fitToQuadkeys) fitGeoJson(data, 40);
  } catch (err) {
    quadkeySummary.textContent = `Erro ao carregar grelha: ${err.message}`;
  }
}

function applyQuadkeyVisibility() {
  const vis = toggleQuadkeys.checked ? "visible" : "none";
  safeSetLayout("quadkeys-fill", "visibility", vis);
  safeSetLayout("quadkeys-line", "visibility", vis);
}

toggleQuadkeys.addEventListener("change", applyQuadkeyVisibility);

// ================= COUNTRIES & CACHE =================
function renderCountryOptions(filter = "") {
  const q = filter.trim().toLowerCase();
  const filtered = allCountries.filter((c) => c.name.toLowerCase().includes(q));

  countrySelect.innerHTML = "";
  for (const c of filtered) {
    const opt = document.createElement("option");
    opt.value = c.name;
    opt.textContent = `${c.name} (${c.tiles} tiles • ${formatBytes(c.total_size_bytes)})`;
    countrySelect.appendChild(opt);
  }

  if (filtered.length > 0) {
    countrySelect.selectedIndex = 0;
    updateCountryInfo();
  } else {
    countryInfo.textContent = "Nenhuma região encontrada.";
  }
  updateStartButtonState();
}

function updateCountryInfo() {
  const selected = allCountries.find((c) => c.name === countrySelect.value);
  if (selected) {
    countryInfo.textContent = `${selected.name}: ${selected.tiles} tiles (${formatBytes(selected.total_size_bytes)}).`;
    if (selectionMode === "country") {
      refreshQuadkeys({ country: selected.name }, true);
    }
  }
}

countrySearch.addEventListener("input", (e) => renderCountryOptions(e.target.value));
countrySelect.addEventListener("change", updateCountryInfo);

async function loadCountries() {
  try {
    const res = await fetch("/api/countries");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    allCountries = data.countries || [];
    renderCountryOptions();
  } catch (err) {
    countryInfo.textContent = `Erro ao carregar países: ${err.message}`;
  }
}

async function refreshCacheStats() {
  try {
    const res = await fetch("/api/cache");
    const data = await res.json();
    cacheStatsEl.textContent = `Cache em disco: ${data.files} tile(s) (${formatBytes(data.size_bytes)})`;
  } catch {
    cacheStatsEl.textContent = "Cache: indisponível";
  }
}

clearCacheBtn.addEventListener("click", async () => {
  clearCacheBtn.disabled = true;
  try {
    await fetch("/api/cache", { method: "DELETE" });
    await refreshCacheStats();
    if (selectionMode === "aoi" && currentAoiGeojson) {
      refreshQuadkeys({ aoi_geojson: currentAoiGeojson });
    } else if (selectionMode === "country" && countrySelect.value) {
      refreshQuadkeys({ country: countrySelect.value });
    }
  } finally {
    clearCacheBtn.disabled = false;
  }
});

// ================= EXTRACTION & CANCELLATION =================
function readPreFilters() {
  const confPct = parseInt(fMinConf.value, 10) || 0;
  return {
    min_area_m2: parseOptionalFloat(fMinArea),
    max_area_m2: parseOptionalFloat(fMaxArea),
    min_confidence: confPct > 0 ? confPct / 100.0 : null,
    min_height_m: parseOptionalFloat(fMinHeight),
    max_height_m: parseOptionalFloat(fMaxHeight),
    include_unknown_height: fIncUnknownH.checked,
    include_unknown_confidence: fIncUnknownC.checked,
  };
}

startBtn.addEventListener("click", async () => {
  const payload = {
    output_format: formatSelect.value,
    target_crs: crsSelect.value,
    add_metrics: optAddMetrics.checked,
    clean_geometries: optCleanGeom.checked,
    use_cache: useCacheCheckbox.checked,
    clip_mode: clipModeSelect.value,
    filters: readPreFilters(),
  };

  if (selectionMode === "aoi") {
    if (!currentAoiGeojson) return;
    payload.aoi_geojson = currentAoiGeojson;
    payload.label = currentAoiLabel || "Área personalizada (AOI)";
  } else {
    if (!countrySelect.value) return;
    payload.country = countrySelect.value;
    payload.label = countrySelect.value;
    const maxTilesVal = maxTilesInput.value.trim();
    payload.max_tiles = maxTilesVal ? parseInt(maxTilesVal, 10) : null;
  }

  startBtn.disabled = true;
  cancelBtn.classList.remove("hidden");
  cancelBtn.disabled = false;
  cancelBtn.textContent = "Cancelar";

  statusPanel.classList.remove("hidden");
  resultActions.classList.add("hidden");
  statusBadge.className = "badge";
  statusBadge.textContent = "Queued";
  statusPct.textContent = "0%";
  progressBar.style.width = "0%";
  logBox.innerHTML = "A iniciar extração...";

  try {
    const res = await fetch("/api/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Erro ao iniciar tarefa.");
    activeJobId = data.job_id;
    pollJob(activeJobId);
  } catch (err) {
    statusBadge.className = "badge failed";
    statusBadge.textContent = "Error";
    logBox.textContent = `Falha no pedido: ${err.message}`;
    activeJobId = null;
    cancelBtn.classList.add("hidden");
    updateStartButtonState();
  }
});

cancelBtn.addEventListener("click", async () => {
  if (!activeJobId) return;
  cancelBtn.disabled = true;
  cancelBtn.textContent = "A cancelar...";
  try {
    await fetch(`/api/jobs/${activeJobId}/cancel`, { method: "POST" });
  } catch (err) {
    console.error("Cancel request failed:", err);
  }
});

function pollJob(jobId) {
  if (pollTimer) clearInterval(pollTimer);

  pollTimer = setInterval(async () => {
    try {
      const res = await fetch(`/api/jobs/${jobId}`);
      const job = await res.json();

      statusPct.textContent = `${job.progress}%`;
      progressBar.style.width = `${job.progress}%`;
      statusBadge.textContent = job.status;
      statusBadge.className = `badge ${job.status}`;
      logBox.innerHTML = (job.logs || []).map((l) => `<div>${l}</div>`).join("");
      logBox.scrollTop = logBox.scrollHeight;

      if (["completed", "failed", "cancelled"].includes(job.status)) {
        clearInterval(pollTimer);
        activeJobId = null;
        cancelBtn.classList.add("hidden");
        updateStartButtonState();
        refreshCacheStats();
        loadHistory();

        if (selectionMode === "aoi" && currentAoiGeojson) {
          refreshQuadkeys({ aoi_geojson: currentAoiGeojson });
        } else if (selectionMode === "country" && countrySelect.value) {
          refreshQuadkeys({ country: countrySelect.value });
        }

        if (job.status === "completed" && job.result) {
          const r = job.result;
          const truncNote = r.preview_truncated
            ? ` (pré-visualização WebGL limitada a ${r.preview_count.toLocaleString()})`
            : "";
          resultStats.textContent =
            `${r.feature_count.toLocaleString()} edifícios • ${r.resolved_crs} • ` +
            `${r.tile_count} tile(s) (${r.cached_hits} cache)${truncNote}.`;
          downloadBtn.href = `/api/jobs/${jobId}/download`;
          resultActions.classList.remove("hidden");

          await openJobInWorkspace(job, false);
        }
      }
    } catch {
      clearInterval(pollTimer);
      activeJobId = null;
      cancelBtn.classList.add("hidden");
      updateStartButtonState();
    }
  }, 800);
}

// ================= ANALYSIS, HISTOGRAMS, OSM GAP & RE-EXPORT =================
function renderHistogram(container, bins, barClass = "") {
  container.innerHTML = "";
  const maxVal = Math.max(1, ...bins.map((b) => b.count));

  for (const bin of bins) {
    const pct = Math.round((bin.count / maxVal) * 100);
    const col = document.createElement("div");
    col.className = "hist-col";
    col.title = `${bin.label}: ${bin.count.toLocaleString()} edifícios`;
    col.innerHTML =
      `<div class="hist-bar-wrap"><div class="hist-bar ${barClass}" style="height:${bin.count > 0 ? Math.max(6, pct) : 2}%"></div></div>` +
      `<span class="hist-lbl">${bin.label}</span>`;
    container.appendChild(col);
  }
}

function resetOsmUi() {
  osmStatusMsg.textContent = "";
  osmResultsBox.classList.add("hidden");
  setSourceData("osm-buildings", EMPTY_FC);
}

function resetUrbanUi() {
  urbanStatusMsg.textContent = "";
  urbanResultsBox.classList.add("hidden");
  setSourceData("urban-grid", EMPTY_FC);
}

function populateAnalysisPanel(job) {
  loadedJob = job;
  const r = job.result;
  const s = r?.stats;

  resetOsmUi();
  resetUrbanUi();

  if (!s) {
    analysisEmpty.classList.remove("hidden");
    analysisContent.classList.add("hidden");
    return;
  }

  analysisEmpty.classList.add("hidden");
  analysisContent.classList.remove("hidden");

  anTitle.textContent = job.label || job.country || `Job ${job.job_id}`;
  anSubtitle.textContent = `${job.output_format.toUpperCase()} • ${r.resolved_crs || job.target_crs}`;
  anUtmBadge.textContent = s.utm_crs || "UTM";

  kpiCount.textContent = s.feature_count.toLocaleString();
  kpiFiltered.textContent =
    s.filtered_out_count > 0
      ? `${s.filtered_out_count.toLocaleString()} filtrados de ${s.raw_feature_count.toLocaleString()}`
      : `de ${s.raw_feature_count.toLocaleString()} totais`;

  kpiTotalArea.textContent = `${Math.round(s.total_area_m2).toLocaleString()} m²`;
  kpiTotalKm2.textContent = `${s.total_area_km2.toFixed(3)} km²`;

  kpiMeanArea.textContent = `${s.mean_area_m2.toFixed(1)} m²`;
  kpiMedianArea.textContent = `Mediana: ${s.median_area_m2.toFixed(1)} m²`;

  if (s.building_coverage_pct !== null && s.building_coverage_pct !== undefined) {
    kpiCoverage.textContent = `${s.building_coverage_pct.toFixed(2)}%`;
    kpiAoiArea.textContent = `AOI: ${s.aoi_area_km2.toFixed(3)} km²`;
  } else {
    kpiCoverage.textContent = "N/D";
    kpiAoiArea.textContent = "Sem AOI definida";
  }

  if (s.mean_height_m !== null && s.mean_height_m !== undefined) {
    kpiMeanHeight.textContent = `${s.mean_height_m.toFixed(1)} m`;
    kpiMaxHeight.textContent = `Máx: ${s.max_height_m.toFixed(1)} m (${s.height_available_pct}%)`;
  } else {
    kpiMeanHeight.textContent = "N/D";
    kpiMaxHeight.textContent = "Sem dados de altura";
  }

  if (s.mean_confidence !== null && s.mean_confidence !== undefined) {
    kpiMeanConf.textContent = `${(s.mean_confidence * 100).toFixed(1)}%`;
    kpiConfCov.textContent = `${s.confidence_available_count.toLocaleString()} com score`;
  } else {
    kpiMeanConf.textContent = "N/D";
    kpiConfCov.textContent = "Sem scores";
  }

  renderHistogram(histArea, s.area_histogram || []);
  renderHistogram(histHeight, s.height_histogram || [], "height-bar");

  const f = job.filters || {};
  reMinArea.value = f.min_area_m2 ?? "";
  reMaxArea.value = f.max_area_m2 ?? "";
  const confPct = f.min_confidence ? Math.round(f.min_confidence * 100) : 0;
  reMinConf.value = confPct;
  reMinConfVal.textContent = `${confPct}%`;
  reMinHeight.value = f.min_height_m ?? "";
  reMaxHeight.value = f.max_height_m ?? "";
  reIncUnknownH.checked = f.include_unknown_height !== false;
  reIncUnknownC.checked = f.include_unknown_confidence !== false;

  reFormat.value = job.output_format || "gpkg";
  reCrs.value = job.target_crs || "EPSG:4326";
  reAddMetrics.checked = job.add_metrics !== false;
  anDownloadBtn.href = `/api/jobs/${job.job_id}/download`;
  reexportMsg.textContent = "";
}

// OpenStreetMap Gap Analysis (Overpass API)
osmCompareBtn.addEventListener("click", async () => {
  if (!loadedJob) return;
  osmCompareBtn.disabled = true;
  osmCompareBtn.textContent = "A consultar Overpass API...";
  osmStatusMsg.textContent = "A obter edifícios do OpenStreetMap para esta área...";

  try {
    const res = await fetch(`/api/jobs/${loadedJob.job_id}/osm-compare`, {
      method: "POST",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Erro ao comparar com OSM.");

    const s = data.summary;
    osmMissingCount.textContent = s.missing_in_osm_count.toLocaleString();
    osmMappedCount.textContent = s.mapped_in_osm_count.toLocaleString();
    osmCovPct.textContent = `${s.osm_coverage_pct}% no OSM`;
    osmRawCount.textContent = s.osm_count.toLocaleString();
    osmMissingDownload.href = `/api/jobs/${loadedJob.job_id}/osm-missing-download`;
    osmResultsBox.classList.remove("hidden");
    osmStatusMsg.textContent = `Comparação concluída (${s.maxar_count.toLocaleString()} Maxar vs ${s.osm_count.toLocaleString()} OSM).`;

    // Update map sources & auto-switch to OSM Gap color mode
    setSourceData("footprints", data.classified_geojson);
    setSourceData("osm-buildings", data.osm_geojson);
    safeSetLayout(
      "osm-outline",
      "visibility",
      toggleOsmLayer.checked ? "visible" : "none"
    );
    colorBySelect.value = "osm_gap";
    applyColorStyling("osm_gap");
  } catch (err) {
    osmStatusMsg.textContent = `Erro: ${err.message}`;
  } finally {
    osmCompareBtn.disabled = false;
    osmCompareBtn.textContent = "Comparar com OSM (Overpass)";
  }
});

toggleOsmLayer.addEventListener("change", () => {
  safeSetLayout(
    "osm-outline",
    "visibility",
    toggleOsmLayer.checked ? "visible" : "none"
  );
});

// Post-extraction Re-export
reexportBtn.addEventListener("click", async () => {
  if (!loadedJob) return;
  reexportBtn.disabled = true;
  reexportBtn.textContent = "A re-exportar...";
  reexportMsg.textContent = "";

  const confPct = parseInt(reMinConf.value, 10) || 0;
  const payload = {
    output_format: reFormat.value,
    target_crs: reCrs.value,
    add_metrics: reAddMetrics.checked,
    filters: {
      min_area_m2: parseOptionalFloat(reMinArea),
      max_area_m2: parseOptionalFloat(reMaxArea),
      min_confidence: confPct > 0 ? confPct / 100.0 : null,
      min_height_m: parseOptionalFloat(reMinHeight),
      max_height_m: parseOptionalFloat(reMaxHeight),
      include_unknown_height: reIncUnknownH.checked,
      include_unknown_confidence: reIncUnknownC.checked,
    },
  };

  try {
    const res = await fetch(`/api/jobs/${loadedJob.job_id}/reexport`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const updatedJob = await res.json();
    if (!res.ok) throw new Error(updatedJob.detail || "Erro ao re-exportar.");

    populateAnalysisPanel(updatedJob);
    await loadPreviewOnMap(updatedJob.job_id, false);
    loadHistory();
    reexportMsg.textContent = `✓ Atualizado: ${updatedJob.result.feature_count.toLocaleString()} edifícios (${updatedJob.output_format.toUpperCase()} • ${updatedJob.result.resolved_crs}).`;
  } catch (err) {
    reexportMsg.textContent = `Erro: ${err.message}`;
  } finally {
    reexportBtn.disabled = false;
    reexportBtn.textContent = "Aplicar & Re-exportar";
  }
});

// ================= PERSISTENT HISTORY =================
async function loadHistory() {
  try {
    const res = await fetch("/api/jobs");
    const data = await res.json();
    const list = data.jobs || [];
    historyCountBadge.textContent = list.length;

    historyList.innerHTML = "";
    if (list.length === 0) {
      historyList.innerHTML = `<div class="panel empty-state"><span class="hint">Ainda não existem extrações guardadas.</span></div>`;
      return;
    }

    for (const item of list) {
      const card = document.createElement("div");
      card.className = `history-card${loadedJob && loadedJob.job_id === item.job_id ? " active-card" : ""}`;

      const dt = item.created_at
        ? new Date(item.created_at).toLocaleString("pt-PT", {
            dateStyle: "short",
            timeStyle: "short",
          })
        : "";
      const countTxt = item.result
        ? `${item.result.feature_count.toLocaleString()} edifícios`
        : item.message || item.status;
      const areaTxt = item.result?.stats
        ? ` • ${Math.round(item.result.stats.total_area_m2).toLocaleString()} m²`
        : "";
      const crsTxt = item.resolved_crs || item.target_crs || "";

      card.innerHTML = `
        <div class="panel-row-between">
          <span class="history-title">${item.label || item.job_id}</span>
          <span class="badge ${item.status}">${item.status}</span>
        </div>
        <div class="history-meta">
          ${dt} • ${(item.output_format || "").toUpperCase()} (${crsTxt})<br>
          ${countTxt}${areaTxt}
        </div>
        <div class="history-actions">
          ${item.status === "completed" ? `<button type="button" class="btn-open">Abrir</button>` : ""}
          ${item.status === "completed" ? `<a href="/api/jobs/${item.job_id}/download" download>Descarregar</a>` : ""}
          <button type="button" class="btn-del" title="Apagar">🗑</button>
        </div>
      `;

      const openBtn = card.querySelector(".btn-open");
      if (openBtn) {
        openBtn.addEventListener("click", async () => {
          const fullRes = await fetch(`/api/jobs/${item.job_id}`);
          const fullJob = await fullRes.json();
          await openJobInWorkspace(fullJob, true);
        });
      }

      const delBtn = card.querySelector(".btn-del");
      delBtn.addEventListener("click", async () => {
        await fetch(`/api/jobs/${item.job_id}`, { method: "DELETE" });
        if (loadedJob && loadedJob.job_id === item.job_id) {
          loadedJob = null;
          setSourceData("footprints", EMPTY_FC);
          setSourceData("osm-buildings", EMPTY_FC);
          setSourceData("urban-grid", EMPTY_FC);
          analysisEmpty.classList.remove("hidden");
          analysisContent.classList.add("hidden");
        }
        loadHistory();
      });

      historyList.appendChild(card);
    }
  } catch (err) {
    historyList.innerHTML = `<div class="hint">Erro ao carregar histórico: ${err.message}</div>`;
  }
}

refreshHistoryBtn.addEventListener("click", loadHistory);

async function openJobInWorkspace(job, switchToAnalysis = true) {
  if (job.aoi_geojson) {
    setAoiGeometry(job.aoi_geojson, job.label || "AOI", false, false);
  }
  populateAnalysisPanel(job);
  if (colorBySelect.value === "osm_gap") {
    colorBySelect.value = "uniform";
    applyColorStyling("uniform");
  }
  await loadPreviewOnMap(job.job_id, true);
  if (switchToAnalysis) switchMainTab("analysis");
}

// ================= PRELIMINARY URBAN DENSITY & MORPHOLOGY =================
function buildUrbanColorExpression(metric) {
  if (metric === "io_pct") {
    return [
      "step",
      ["coalesce", ["get", "io_pct"], 0],
      "rgba(15, 23, 42, 0.25)",
      0.1,
      "#38bdf8",
      5,
      "#22c55e",
      15,
      "#f59e0b",
      35,
      "#ef4444",
    ];
  }
  if (metric === "buildings_per_ha") {
    return [
      "step",
      ["coalesce", ["get", "buildings_per_ha"], 0],
      "rgba(15, 23, 42, 0.25)",
      0.1,
      "#38bdf8",
      5,
      "#22c55e",
      15,
      "#f59e0b",
      30,
      "#ef4444",
    ];
  }
  if (metric === "volume_per_ha") {
    return [
      "step",
      ["coalesce", ["get", "volume_per_ha"], 0],
      "rgba(15, 23, 42, 0.25)",
      1,
      "#38bdf8",
      2500,
      "#22c55e",
      8000,
      "#f59e0b",
      20000,
      "#ef4444",
    ];
  }
  // Default: iu_far
  return [
    "step",
    ["coalesce", ["get", "iu_far"], 0],
    "rgba(15, 23, 42, 0.25)",
    0.01,
    "#38bdf8",
    0.1,
    "#22c55e",
    0.35,
    "#f59e0b",
    1.0,
    "#ef4444",
  ];
}

function updateUrbanLegend(metric) {
  if (metric === "io_pct") {
    mapLegend.innerHTML = `
      <div class="legend-item"><b>Grelha I<sub>o</sub>:</b></div>
      <div class="legend-item"><span class="swatch" style="background:#38bdf8"></span> &lt;5%</div>
      <div class="legend-item"><span class="swatch" style="background:#22c55e"></span> 5–15%</div>
      <div class="legend-item"><span class="swatch" style="background:#f59e0b"></span> 15–35%</div>
      <div class="legend-item"><span class="swatch" style="background:#ef4444"></span> &gt;35%</div>
    `;
  } else if (metric === "buildings_per_ha") {
    mapLegend.innerHTML = `
      <div class="legend-item"><b>Edif./ha:</b></div>
      <div class="legend-item"><span class="swatch" style="background:#38bdf8"></span> &lt;5</div>
      <div class="legend-item"><span class="swatch" style="background:#22c55e"></span> 5–15</div>
      <div class="legend-item"><span class="swatch" style="background:#f59e0b"></span> 15–30</div>
      <div class="legend-item"><span class="swatch" style="background:#ef4444"></span> &gt;30</div>
    `;
  } else if (metric === "volume_per_ha") {
    mapLegend.innerHTML = `
      <div class="legend-item"><b>Vol. m³/ha:</b></div>
      <div class="legend-item"><span class="swatch" style="background:#38bdf8"></span> &lt;2.5k</div>
      <div class="legend-item"><span class="swatch" style="background:#22c55e"></span> 2.5–8k</div>
      <div class="legend-item"><span class="swatch" style="background:#f59e0b"></span> 8–20k</div>
      <div class="legend-item"><span class="swatch" style="background:#ef4444"></span> &gt;20k</div>
    `;
  } else {
    mapLegend.innerHTML = `
      <div class="legend-item"><b>Grelha I<sub>u</sub> (FAR):</b></div>
      <div class="legend-item"><span class="swatch" style="background:#38bdf8"></span> &lt;0.10</div>
      <div class="legend-item"><span class="swatch" style="background:#22c55e"></span> 0.10–0.35</div>
      <div class="legend-item"><span class="swatch" style="background:#f59e0b"></span> 0.35–1.0</div>
      <div class="legend-item"><span class="swatch" style="background:#ef4444"></span> &gt;1.0</div>
    `;
  }
}

function applyUrbanGridVisibilityAndStyle() {
  const vis = toggleUrbanGrid.checked ? "visible" : "none";
  safeSetLayout("urban-grid-fill", "visibility", vis);
  safeSetLayout("urban-grid-line", "visibility", vis);
  safeSetPaint("urban-grid-fill", "fill-color", buildUrbanColorExpression(urbanGridMetric.value));
  if (toggleUrbanGrid.checked && sourceCache["urban-grid"].features?.length > 0) {
    updateUrbanLegend(urbanGridMetric.value);
  } else {
    updateLegend(colorBySelect.value);
  }
}

const MORPH_COLORS = {
  small: "#38bdf8",
  single: "#22c55e",
  multi: "#f59e0b",
  large: "#a855f7",
};

urbanRunBtn.addEventListener("click", async () => {
  if (!loadedJob) return;
  urbanRunBtn.disabled = true;
  urbanRunBtn.textContent = "A calcular densidade...";
  urbanStatusMsg.textContent = "A gerar indicadores PDM e grelha métrica UTM...";

  const payload = {
    floor_height_m: parseFloat(urbFloorH.value) || 3.0,
    default_floors: parseInt(urbDefFloors.value, 10) || 1,
    cell_size_m: parseInt(urbCellSize.value, 10) || 100,
  };

  try {
    const res = await fetch(`/api/jobs/${loadedJob.job_id}/urban-density`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Falha no cálculo urbanístico.");

    const s = data.summary;
    urbanFabricClass.textContent = s.fabric_class;
    urbanAreaBadge.textContent = `${s.reference_area_ha.toFixed(2)} ha`;
    urbanFabricDesc.textContent = s.fabric_description;

    const srcNote =
      s.area_source === "aoi"
        ? `Área de referência: polígono AOI (${s.utm_crs}).`
        : `Sem AOI definida — usada envolvente convexa dos edifícios (${s.utm_crs}).`;
    const gridNote =
      s.resolved_cell_size_m !== s.requested_cell_size_m
        ? ` Grelha ajustada para ${s.resolved_cell_size_m}×${s.resolved_cell_size_m} m.`
        : ` Grelha ${s.resolved_cell_size_m}×${s.resolved_cell_size_m} m (${s.grid_cells_count} células).`;
    urbanReliability.textContent =
      `Análise preliminar: ${s.height_reliability_pct}% dos edifícios com altura real por satélite ` +
      `(restantes com ${s.default_floors} piso(s) × ${s.floor_height_m}m). ${srcNote}${gridNote}`;

    urbIo.textContent = `${s.io_pct.toFixed(2)}%`;
    urbIoDec.textContent = `Índice: ${s.io_ratio.toFixed(3)}`;
    urbIu.textContent = `${s.iu_far.toFixed(3)}`;
    urbFloors.textContent = `Média: ${s.mean_floors.toFixed(1)} pisos (${s.mean_height_used_m.toFixed(1)}m)`;
    urbAbc.textContent = `${Math.round(s.total_abc_m2).toLocaleString()} m²`;
    urbFpSub.textContent = `Implantação: ${Math.round(s.total_footprint_m2).toLocaleString()} m²`;
    urbBHa.textContent = `${s.buildings_per_ha.toFixed(1)} edif./ha`;
    urbVolHa.textContent = `Vol: ${Math.round(s.volume_per_ha).toLocaleString()} m³/ha`;

    // Render morphological bar & legend
    urbanMorphBar.innerHTML = "";
    urbanMorphLegend.innerHTML = "";
    for (const m of data.morphology || []) {
      const col = MORPH_COLORS[m.key] || "#38bdf8";
      if (m.pct > 0) {
        const seg = document.createElement("div");
        seg.className = "morph-seg";
        seg.style.width = `${m.pct}%`;
        seg.style.background = col;
        seg.title = `${m.label}: ${m.count} (${m.pct}%)`;
        urbanMorphBar.appendChild(seg);
      }
      const row = document.createElement("div");
      row.className = "morph-row";
      row.innerHTML =
        `<span class="morph-left"><span class="swatch" style="background:${col}"></span>${m.label}</span>` +
        `<strong>${m.count.toLocaleString()} (${m.pct}%)</strong>`;
      urbanMorphLegend.appendChild(row);
    }

    urbDlGpkg.href = `/api/jobs/${loadedJob.job_id}/urban-density-download?fmt=gpkg`;
    urbDlGeojson.href = `/api/jobs/${loadedJob.job_id}/urban-density-download?fmt=geojson`;
    urbDlCsv.href = `/api/jobs/${loadedJob.job_id}/urban-density-download?fmt=csv`;

    urbanResultsBox.classList.remove("hidden");
    urbanStatusMsg.textContent = `✓ Concluído (${s.grid_cells_count} células geradas — clica numa célula no mapa para detalhes).`;

    setSourceData("urban-grid", data.grid_geojson);
    toggleUrbanGrid.checked = true;
    applyUrbanGridVisibilityAndStyle();
  } catch (err) {
    urbanStatusMsg.textContent = `Erro: ${err.message}`;
  } finally {
    urbanRunBtn.disabled = false;
    urbanRunBtn.textContent = "Calcular Densidade Urbanística";
  }
});

toggleUrbanGrid.addEventListener("change", applyUrbanGridVisibilityAndStyle);
urbanGridMetric.addEventListener("change", applyUrbanGridVisibilityAndStyle);

// ================= DYNAMIC COLOR STYLING & LEGEND =================
function applyColorStyling(mode) {
  updateLegend(mode);
  const expr = buildColorExpression(mode);
  safeSetPaint("footprints-fill", "fill-color", expr);
  safeSetPaint("footprints-outline", "line-color", expr);
  safeSetPaint("footprints-3d", "fill-extrusion-color", expr);
}

function updateLegend(mode) {
  if (mode === "height") {
    mapLegend.innerHTML = `
      <div class="legend-item"><span class="swatch" style="background:#64748b"></span> N/D</div>
      <div class="legend-item"><span class="swatch" style="background:#38bdf8"></span> &lt;5m</div>
      <div class="legend-item"><span class="swatch" style="background:#22c55e"></span> 5–10m</div>
      <div class="legend-item"><span class="swatch" style="background:#f59e0b"></span> 10–20m</div>
      <div class="legend-item"><span class="swatch" style="background:#ef4444"></span> &gt;20m</div>
    `;
  } else if (mode === "area") {
    mapLegend.innerHTML = `
      <div class="legend-item"><span class="swatch" style="background:#38bdf8"></span> &lt;50m²</div>
      <div class="legend-item"><span class="swatch" style="background:#22c55e"></span> 50–150m²</div>
      <div class="legend-item"><span class="swatch" style="background:#f59e0b"></span> 150–400m²</div>
      <div class="legend-item"><span class="swatch" style="background:#a855f7"></span> &gt;400m²</div>
    `;
  } else if (mode === "confidence") {
    mapLegend.innerHTML = `
      <div class="legend-item"><span class="swatch" style="background:#64748b"></span> N/D</div>
      <div class="legend-item"><span class="swatch" style="background:#ef4444"></span> &lt;70%</div>
      <div class="legend-item"><span class="swatch" style="background:#f59e0b"></span> 70–85%</div>
      <div class="legend-item"><span class="swatch" style="background:#38bdf8"></span> 85–95%</div>
      <div class="legend-item"><span class="swatch" style="background:#22c55e"></span> &gt;95%</div>
    `;
  } else if (mode === "osm_gap") {
    mapLegend.innerHTML = `
      <div class="legend-item"><span class="swatch" style="background:#ef4444"></span> Em falta no OSM</div>
      <div class="legend-item"><span class="swatch" style="background:#22c55e"></span> Já mapeado no OSM</div>
      <div class="legend-item"><span class="swatch" style="border:2px solid #fff;background:transparent"></span> Contorno OSM</div>
    `;
  } else {
    mapLegend.innerHTML = `
      <div class="legend-item"><span class="swatch swatch-aoi"></span> AOI</div>
      <div class="legend-item"><span class="swatch swatch-qk"></span> QuadKey</div>
      <div class="legend-item"><span class="swatch swatch-qk-cached"></span> Cache</div>
      <div class="legend-item"><span class="swatch swatch-bldg"></span> Edifícios</div>
    `;
  }
}

colorBySelect.addEventListener("change", () => applyColorStyling(colorBySelect.value));

async function loadPreviewOnMap(jobId, fitBounds = true) {
  try {
    const res = await fetch(`/api/jobs/${jobId}/preview?t=${Date.now()}`);
    if (!res.ok) return;
    const geojson = await res.json();
    setSourceData("footprints", geojson);
    if (fitBounds) fitGeoJson(geojson, 40);
  } catch (err) {
    console.error("Failed to load preview:", err);
  }
}

// ================= FLOATING TOOLTIPS ([data-tip]) =================
function showTooltipFor(el) {
  const text = el.getAttribute("data-tip");
  if (!text) return;
  floatingTooltip.textContent = text;
  floatingTooltip.classList.remove("hidden");

  const rect = el.getBoundingClientRect();
  const ttRect = floatingTooltip.getBoundingClientRect();
  let left = rect.right + 10;
  let top = rect.top - 4;

  if (left + ttRect.width > window.innerWidth - 12) {
    left = rect.left - ttRect.width - 10;
  }
  if (left < 12) left = 12;
  if (top + ttRect.height > window.innerHeight - 12) {
    top = window.innerHeight - ttRect.height - 12;
  }
  if (top < 12) top = 12;

  floatingTooltip.style.left = `${left}px`;
  floatingTooltip.style.top = `${top}px`;
}

function hideTooltip() {
  floatingTooltip.classList.add("hidden");
}

document.addEventListener("mouseover", (e) => {
  const target = e.target.closest("[data-tip]");
  if (target) showTooltipFor(target);
});
document.addEventListener("mouseout", (e) => {
  if (e.target.closest("[data-tip]")) hideTooltip();
});
document.addEventListener("click", (e) => {
  const tipBtn = e.target.closest(".help-tip");
  if (tipBtn) {
    e.preventDefault();
    e.stopPropagation();
    showTooltipFor(tipBtn);
  } else {
    hideTooltip();
  }
});

// ================= REFERENCE GUIDE MODAL =================
function openGuideModal() {
  guideModal.classList.remove("hidden");
}
function closeGuideModal() {
  guideModal.classList.add("hidden");
}

openGuideBtn.addEventListener("click", openGuideModal);
closeGuideBtn.addEventListener("click", closeGuideModal);
guideModal.addEventListener("click", (e) => {
  if (e.target === guideModal) closeGuideModal();
});

// ================= INTERACTIVE STARTUP TUTORIAL (AUTO-STARTS EVERY RUN) =================
const TUTORIAL_STEPS = [
  {
    title: "Bem-vindo ao Maxar Footprints Studio",
    target: null,
    tab: "extract",
    body: `
      <p>Esta aplicação permite extrair, recortar, analisar e visualizar em <b>3D</b> edifícios do dataset global da Microsoft/Maxar — tudo sem precisar de API keys.</p>
      <ul>
        <li><b>1. Selecionar:</b> define uma área (AOI) por pesquisa, desenho no mapa ou ficheiro GIS.</li>
        <li><b>2. Extrair:</b> escolhe filtros, formato (<code>.gpkg</code>, <code>.parquet</code>, <code>.shp.zip</code>...) e CRS (<code>EPSG:3763</code>, <code>UTM</code>).</li>
        <li><b>3. Analisar:</b> explora 3D, Cortina comparativa, <b>Densidade Urbanística (I<sub>o</sub>/I<sub>u</sub>)</b> e <b>OSM Gap</b>.</li>
      </ul>
      <p class="hint">Usa as setas <b>← / →</b> do teclado ou os botões abaixo para percorrer o tutorial.</p>
    `,
  },
  {
    title: "Passo 1 — Selecionar Área de Interesse (AOI)",
    target: "#panel-aoi",
    tab: "extract",
    body: `
      <p>Evita descarregar países inteiros escolhendo exatamente a tua zona de estudo:</p>
      <ul>
        <li><b>Pesquisar Local (Nominatim):</b> escreve um concelho ou freguesia (ex: <i>Coimbra</i>) para carregar logo o polígono administrativo.</li>
        <li><b>Desenhar no Mapa:</b> clica em <i>▭ Retângulo</i> ou <i>⬠ Polígono</i> diretamente sobre a imagem de satélite.</li>
        <li><b>Upload:</b> carrega um <code>.geojson</code>, <code>.gpkg</code>, <code>.kml</code> ou Shapefile <code>.zip</code> e escolhe o modo de recorte (<b>Clip</b> recomendado).</li>
      </ul>
    `,
  },
  {
    title: "Passo 2 — Filtros, Formatos GIS, CRS e Cache",
    target: "#panel-export",
    tab: "extract",
    body: `
      <p>Antes de clicar em <b>Iniciar Extração</b>, a grelha <b>QuadKey</b> mostra quantos tiles serão usados e o tempo estimado.</p>
      <ul>
        <li><b>Filtros de Atributos:</b> remove ruído (ex: área &lt; 15 m²) ou filtra por confiança e altura.</li>
        <li><b>CRS &amp; Formatos:</b> exporta em <code>EPSG:3763</code> (PT-TM06), <code>UTM Automático</code> ou <code>WGS84</code> para 6 formatos GIS modernos.</li>
        <li><b>Cache &amp; Cancelar:</b> os tiles ficam em cache local para reutilização instantânea e podes cancelar a qualquer momento.</li>
      </ul>
    `,
  },
  {
    title: "Passo 3 — Mapa WebGL 3D, Cortina e Medição",
    target: "#map-toolbar",
    tab: "extract",
    body: `
      <p>A barra no topo direito do mapa dá-te controlo total sobre a visualização WebGL:</p>
      <ul>
        <li><b>3D:</b> extrude os edifícios pela altura real estimada (botão direito ou Ctrl+arrastar para rodar a câmara).</li>
        <li><b>Cortina:</b> arrasta a barra vertical para comparar <b>Satélite Puro</b> vs <b>Footprints</b>.</li>
        <li><b>📏 Dist. / 📐 Área:</b> mede distâncias e áreas geodésicas reais no terreno.</li>
        <li><b>Cor &amp; Mapa Base:</b> colore por Altura, Área, Confiança ou OSM Gap e alterna entre <b>Satélite</b> e <b>OSM</b>.</li>
      </ul>
    `,
  },
  {
    title: "Passo 4 — Análise Métrica, Densidade Urbanística & OSM Gap",
    target: "#view-analysis",
    tab: "analysis",
    body: `
      <p>Após cada extração (ou ao abrir um registo do Histórico), o separador <b>Análise</b> desbloqueia:</p>
      <ul>
        <li><b>Densidade Urbanística Preliminar:</b> calcula <b>I<sub>o</sub></b> (Ocupação), <b>I<sub>u</sub>/FAR</b> (Utilização), <b>ABC</b>, perfil morfológico e uma <b>grelha métrica de 1 ha</b> no mapa (exportável em <code>.gpkg</code>/<code>.geojson</code>/<code>.csv</code>).</li>
        <li><b>OSM Gap Analysis:</b> identifica a vermelho os edifícios ainda ausentes no OpenStreetMap.</li>
        <li><b>Re-exportação Instantânea:</b> ajusta filtros, formato ou CRS sem voltar a descarregar tiles.</li>
      </ul>
    `,
  },
  {
    title: "Passo 5 — Histórico Persistente & Documentação (?)",
    target: "#open-guide-btn",
    tab: "history",
    body: `
      <p>Todas as tuas extrações ficam guardadas em <b>SQLite</b> no separador <b>Histórico</b> — mesmo depois de reiniciares o servidor.</p>
      <ul>
        <li>Passa o rato ou clica em qualquer ícone <b>?</b> azul ao lado das opções para ler a sua explicação técnica.</li>
        <li>Clica em <b>📖 Guia</b> no topo para consultar todas as fórmulas (I<sub>o</sub>, I<sub>u</sub>, ABC, CRS) ou em <b>? Tutorial</b> para rever este guia.</li>
      </ul>
    `,
  },
];

let tutorialIndex = 0;
let tutorialOpen = false;

function positionTutorialStep() {
  const step = TUTORIAL_STEPS[tutorialIndex];
  tutorialStepBadge.textContent = `Passo ${tutorialIndex + 1} de ${TUTORIAL_STEPS.length}`;
  tutorialTitle.textContent = step.title;
  tutorialBody.innerHTML = step.body;

  tutorialPrevBtn.disabled = tutorialIndex === 0;
  tutorialNextBtn.textContent =
    tutorialIndex === TUTORIAL_STEPS.length - 1 ? "Começar a usar ✓" : "Seguinte →";

  // Progress dots
  tutorialDots.innerHTML = "";
  TUTORIAL_STEPS.forEach((_, idx) => {
    const dot = document.createElement("span");
    dot.className = `tut-dot${idx === tutorialIndex ? " active" : ""}`;
    dot.addEventListener("click", () => goToTutorialStep(idx));
    tutorialDots.appendChild(dot);
  });

  const targetEl = step.target ? document.querySelector(step.target) : null;
  const cardW = Math.min(430, window.innerWidth - 24);
  const cardH = tutorialCard.offsetHeight || 280;

  if (targetEl && !targetEl.classList.contains("hidden")) {
    targetEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    const rect = targetEl.getBoundingClientRect();
    const pad = 6;
    const spotTop = Math.max(4, rect.top - pad);
    const spotLeft = Math.max(4, rect.left - pad);
    const spotW = Math.min(window.innerWidth - spotLeft - 4, rect.width + pad * 2);
    const spotH = Math.min(window.innerHeight - spotTop - 4, rect.height + pad * 2);

    tutorialSpotlight.style.top = `${spotTop}px`;
    tutorialSpotlight.style.left = `${spotLeft}px`;
    tutorialSpotlight.style.width = `${spotW}px`;
    tutorialSpotlight.style.height = `${spotH}px`;
    tutorialSpotlight.classList.remove("hidden");

    // Place card cleanly next to spotlight without overlapping
    let cardLeft;
    let cardTop;
    if (rect.right + cardW + 24 < window.innerWidth) {
      cardLeft = rect.right + 18;
      cardTop = Math.min(window.innerHeight - cardH - 16, Math.max(16, rect.top));
    } else if (rect.left - cardW - 24 > 0) {
      cardLeft = rect.left - cardW - 18;
      cardTop = Math.min(window.innerHeight - cardH - 16, Math.max(16, rect.bottom + 14));
    } else {
      cardLeft = Math.max(12, (window.innerWidth - cardW) / 2);
      cardTop = Math.max(16, (window.innerHeight - cardH) / 2);
    }
    tutorialCard.style.left = `${cardLeft}px`;
    tutorialCard.style.top = `${cardTop}px`;
  } else {
    tutorialSpotlight.classList.add("hidden");
    tutorialCard.style.left = `${Math.max(12, (window.innerWidth - cardW) / 2)}px`;
    tutorialCard.style.top = `${Math.max(16, (window.innerHeight - cardH) / 2)}px`;
  }
}

function goToTutorialStep(idx) {
  tutorialIndex = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, idx));
  const step = TUTORIAL_STEPS[tutorialIndex];
  if (step.tab) switchMainTab(step.tab);
  requestAnimationFrame(positionTutorialStep);
}

function startTutorial() {
  tutorialOpen = true;
  closeGuideModal();
  tutorialBackdrop.classList.remove("hidden");
  goToTutorialStep(0);
}

function closeTutorial() {
  tutorialOpen = false;
  tutorialBackdrop.classList.add("hidden");
  tutorialSpotlight.classList.add("hidden");
  switchMainTab("extract");
}

openTutorialBtn.addEventListener("click", startTutorial);
tutorialSkipBtn.addEventListener("click", closeTutorial);
tutorialPrevBtn.addEventListener("click", () => goToTutorialStep(tutorialIndex - 1));
tutorialNextBtn.addEventListener("click", () => {
  if (tutorialIndex >= TUTORIAL_STEPS.length - 1) {
    closeTutorial();
  } else {
    goToTutorialStep(tutorialIndex + 1);
  }
});

window.addEventListener("resize", () => {
  if (tutorialOpen) positionTutorialStep();
});

window.addEventListener("keydown", (e) => {
  if (!guideModal.classList.contains("hidden") && e.key === "Escape") {
    closeGuideModal();
    return;
  }
  if (!tutorialOpen) return;
  if (e.key === "Escape") {
    closeTutorial();
  } else if (e.key === "ArrowRight") {
    if (tutorialIndex < TUTORIAL_STEPS.length - 1) goToTutorialStep(tutorialIndex + 1);
    else closeTutorial();
  } else if (e.key === "ArrowLeft") {
    if (tutorialIndex > 0) goToTutorialStep(tutorialIndex - 1);
  }
});

// ================= INIT =================
loadCountries();
refreshCacheStats();
loadHistory();
updateStartButtonState();

// Launch interactive onboarding tutorial automatically on every startup
setTimeout(startTutorial, 250);

