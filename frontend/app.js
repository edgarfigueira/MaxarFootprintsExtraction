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
const dataSourceSelect = document.getElementById("data-source-select");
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

// Analysis, Dual-Source & OSM Gap elements
const analysisEmpty = document.getElementById("analysis-empty");
const analysisContent = document.getElementById("analysis-content");
const anTitle = document.getElementById("an-title");
const anSubtitle = document.getElementById("an-subtitle");
const anUtmBadge = document.getElementById("an-utm-badge");

const sourceTabs = document.querySelectorAll(".src-tab");
const cntMaxar = document.getElementById("cnt-maxar");
const cntOsm = document.getElementById("cnt-osm");
const cntHybrid = document.getElementById("cnt-hybrid");
const osmMissingBanner = document.getElementById("osm-missing-banner");
const osmFallbackMsg = document.getElementById("osm-fallback-msg");
const fetchOsmLaterBtn = document.getElementById("fetch-osm-later-btn");
const compareTableBox = document.getElementById("compare-table-box");
const compareTableBody = document.getElementById("compare-table-body");
const quickSwipeDualBtn = document.getElementById("quick-swipe-dual-btn");

const hybridRulesBox = document.getElementById("hybrid-rules-box");
const hybridMetaSummary = document.getElementById("hybrid-meta-summary");
const hybStrategy = document.getElementById("hyb-strategy");
const hybOverlap = document.getElementById("hyb-overlap");
const hybOverlapVal = document.getElementById("hyb-overlap-val");
const hybSubdivide = document.getElementById("hyb-subdivide");
const hybRecalcBtn = document.getElementById("hyb-recalc-btn");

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
const reExportSource = document.getElementById("re-export-source");
const reFormat = document.getElementById("re-format");
const reCrs = document.getElementById("re-crs");
const reAddMetrics = document.getElementById("re-add-metrics");
const reexportBtn = document.getElementById("reexport-btn");
const anDownloadBtn = document.getElementById("an-download-btn");
const bundleDownloadBtn = document.getElementById("bundle-download-btn");
const reexportMsg = document.getElementById("reexport-msg");

// History & Map Toolbar
const historyList = document.getElementById("history-list");
const refreshHistoryBtn = document.getElementById("refresh-history-btn");
const colorBySelect = document.getElementById("color-by-select");
const mapLegend = document.getElementById("map-legend");
const mapContainer = document.getElementById("map-container");
const mapCompareEl = document.getElementById("map-compare");
const swipeDivider = document.getElementById("swipe-divider");
const swipeTagLeft = document.getElementById("swipe-tag-left");
const swipeTagRight = document.getElementById("swipe-tag-right");
const btnToggle3D = document.getElementById("btn-toggle-3d");
const btnToggleSwipe = document.getElementById("btn-toggle-swipe");
const swipeModeSelect = document.getElementById("swipe-mode-select");
const btnMeasureDist = document.getElementById("btn-measure-dist");
const btnMeasureArea = document.getElementById("btn-measure-area");
const modeBanner = document.getElementById("mode-banner");
const modeBannerText = document.getElementById("mode-banner-text");
const modeBannerFinish = document.getElementById("mode-banner-finish");
const modeBannerCancel = document.getElementById("mode-banner-cancel");

// Urban Density elements
const urbanSourceBadge = document.getElementById("urban-source-badge");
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
let activeSourceView = "maxar"; // "maxar" | "osm" | "both" | "hybrid"
let previewCache = { maxar: null, osm: null, hybrid: null };
let pollTimer = null;

let mapReady = false;
let is3D = false;
let isSwipeActive = false;
let compareMap = null;
let compareMapReady = false;
let currentBasemap = "satellite";

let interactionMode = "none";
let interactionPts = [];
let hoverCoord = null;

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
function buildBaseStyle(includeOsmBasemap = true) {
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
  if (includeOsmBasemap) {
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
const buildingPopup = new maplibregl.Popup({ closeButton: true, maxWidth: "300px" });

// Height expression for 3D extrusion: OSM levels*3m > satellite height > 4.5m fallback
const EXTRUSION_HEIGHT_EXPR = [
  "case",
  [">", ["coalesce", ["get", "levels"], -1], 0],
  ["*", ["get", "levels"], 3.0],
  [">", ["coalesce", ["get", "height"], -1], 0],
  ["get", "height"],
  4.5,
];

function buildColorExpression(mode) {
  if (mode === "source") {
    return [
      "match",
      ["coalesce", ["get", "source"], "maxar"],
      "osm",
      "#22c55e",
      "maxar",
      "#38bdf8",
      "#f59e0b",
    ];
  }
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

function safeSetLayout(layerId, prop, value, targetMap = map, ready = mapReady) {
  if (ready && targetMap && targetMap.getLayer(layerId)) {
    targetMap.setLayoutProperty(layerId, prop, value);
  }
}

function safeSetPaint(layerId, prop, value, targetMap = map, ready = mapReady) {
  if (ready && targetMap && targetMap.getLayer(layerId)) {
    targetMap.setPaintProperty(layerId, prop, value);
  }
}

map.on("load", () => {
  for (const name of Object.keys(sourceCache)) {
    if (!map.getSource(name)) {
      map.addSource(name, { type: "geojson", data: sourceCache[name] });
    }
  }

  // 1. QuadKey Grid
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

  // 1b. Urban Density Spatial Grid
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

  // 2. AOI boundary
  map.addLayer({
    id: "aoi-fill",
    type: "fill",
    source: "aoi",
    paint: { "fill-color": "#f59e0b", "fill-opacity": 0.12 },
  });
  map.addLayer({
    id: "aoi-line",
    type: "line",
    source: "aoi",
    paint: { "line-color": "#f59e0b", "line-width": 2.5 },
  });

  // 3. Extracted Footprints — 2D Fill & Outline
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

  // 4. Extracted Footprints — 3D Extrusion
  map.addLayer({
    id: "footprints-3d",
    type: "fill-extrusion",
    source: "footprints",
    layout: { visibility: "none" },
    paint: {
      "fill-extrusion-color": buildColorExpression(colorBySelect.value),
      "fill-extrusion-height": EXTRUSION_HEIGHT_EXPR,
      "fill-extrusion-base": 0,
      "fill-extrusion-opacity": 0.88,
    },
  });

  // 5. Secondary OSM Overlay layer (for "Ambos" overlay & OSM Gap Analysis)
  map.addLayer({
    id: "osm-overlay-fill",
    type: "fill",
    source: "osm-buildings",
    layout: { visibility: "none" },
    paint: {
      "fill-color": "#22c55e",
      "fill-opacity": 0.25,
    },
  });
  map.addLayer({
    id: "osm-outline",
    type: "line",
    source: "osm-buildings",
    layout: { visibility: "visible" },
    paint: {
      "line-color": "#22c55e",
      "line-width": 1.6,
      "line-opacity": 0.9,
    },
  });

  // 6. Interactive AOI Sketch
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

  // 7. Interactive Measurement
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

  // Hover tooltip on QuadKeys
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

  // Building Click Popup (2D & 3D)
  const handleBuildingClick = (e) => {
    if (interactionMode !== "none" || !e.features?.length) return;
    const p = e.features[0].properties || {};
    const srcLabel = p.source === "osm" ? "OpenStreetMap" : "Maxar / Microsoft ML";
    const srcColor = p.source === "osm" ? "#86efac" : "#7dd3fc";
    const areaStr = typeof p.area_m2 === "number" ? `${p.area_m2.toFixed(1)} m²` : "N/D";
    const perimStr = typeof p.perimeter_m === "number" ? `${p.perimeter_m.toFixed(1)} m` : "N/D";
    const heightStr = typeof p.height === "number" && p.height > 0 ? `${p.height.toFixed(1)} m` : "N/D";
    const levelsStr = typeof p.levels === "number" && p.levels > 0 ? `${p.levels}` : "N/D";
    const confStr = typeof p.confidence === "number" && p.confidence >= 0 ? `${(p.confidence * 100).toFixed(1)}%` : "N/D";

    let extra = "";
    if (p.name) extra += `<br><b>Nome:</b> ${p.name}`;
    if (p.building_type) extra += `<br><b>Tipo OSM:</b> ${p.building_type}`;
    if (p.osm_status === "missing_in_osm") {
      extra += `<br><b>Gap OSM:</b> <span style="color:#fca5a5">Em falta no OSM</span>`;
    } else if (p.osm_status === "mapped_in_osm") {
      extra += `<br><b>Gap OSM:</b> <span style="color:#86efac">Já mapeado</span>`;
    }

    buildingPopup
      .setLngLat(e.lngLat)
      .setHTML(
        `<b>Fonte:</b> <span style="color:${srcColor}">${srcLabel}</span>` +
          extra +
          `<br><b>Área:</b> ${areaStr} • <b>Perím.:</b> ${perimStr}` +
          `<br><b>Pisos (OSM):</b> ${levelsStr} • <b>Altura:</b> ${heightStr}` +
          `<br><b>Confiança:</b> ${confStr}`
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

  // Urban Density Grid Cell Popup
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
        `<b>Célula ${p.cell_id || ""}</b> (${p.cell_area_ha} ha • ${(p.source || "").toUpperCase()})<br>` +
          `<b>Tecido:</b> ${p.fabric_class || "N/D"}<br>` +
          `<b>I<sub>o</sub> (Ocupação):</b> ${p.io_pct}%<br>` +
          `<b>I<sub>u</sub> (FAR):</b> ${p.iu_far}<br>` +
          `<b>Edifícios:</b> ${p.buildings_count} (${p.buildings_per_ha}/ha)<br>` +
          `<b>ABC est.:</b> ${Math.round(p.abc_m2 || 0).toLocaleString()} m²<br>` +
          `<b>Altura média:</b> ${p.mean_height_m} m (${p.mean_floors} pisos)`
      )
      .addTo(map);
  });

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
    safeSetLayout("basemap-satellite", "visibility", key === "satellite" ? "visible" : "none");
    safeSetLayout("basemap-osm", "visibility", key === "osm" ? "visible" : "none");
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

  syncCompareLayers();

  if (is3D) {
    map.easeTo({ pitch: 54, bearing: -18, duration: 700 });
  } else {
    map.easeTo({ pitch: 0, bearing: 0, duration: 500 });
  }
}

btnToggle3D.addEventListener("click", () => set3DMode(!is3D));

// ================= SWIPE / SPLIT-SCREEN CURTAIN (OSM ⇄ MAXAR & SATÉLITE ⇄ ATIVO) =================
function syncCompareMapCamera() {
  if (!isSwipeActive || !compareMap) return;
  compareMap.jumpTo({
    center: map.getCenter(),
    zoom: map.getZoom(),
    bearing: map.getBearing(),
    pitch: map.getPitch(),
  });
}

map.on("move", syncCompareMapCamera);

function syncCompareLayers() {
  if (!compareMapReady || !compareMap) return;

  const mode = swipeModeSelect.value;
  const showOsmOnLeft = isSwipeActive && mode === "maxar_vs_osm" && Boolean(previewCache.osm);

  const src = compareMap.getSource("compare-osm");
  if (src && typeof src.setData === "function") {
    src.setData(showOsmOnLeft ? previewCache.osm : EMPTY_FC);
  }

  safeSetLayout(
    "compare-osm-fill",
    "visibility",
    showOsmOnLeft && !is3D ? "visible" : "none",
    compareMap,
    compareMapReady
  );
  safeSetLayout(
    "compare-osm-outline",
    "visibility",
    showOsmOnLeft && !is3D ? "visible" : "none",
    compareMap,
    compareMapReady
  );
  safeSetLayout(
    "compare-osm-3d",
    "visibility",
    showOsmOnLeft && is3D ? "visible" : "none",
    compareMap,
    compareMapReady
  );
}

function applySwipeVisualState() {
  const mode = swipeModeSelect.value;

  if (!isSwipeActive) {
    // Restore normal active source view on main map
    renderActiveSourceOnMap();
    syncCompareLayers();
    return;
  }

  if (mode === "maxar_vs_osm" && previewCache.osm && previewCache.maxar) {
    swipeTagLeft.textContent = "OSM (OpenStreetMap)";
    swipeTagRight.textContent = "Maxar / Microsoft ML";
    // Right side (main map) shows Maxar cleanly in cyan; Left side (compareMap) shows OSM in green
    setSourceData("footprints", previewCache.maxar);
    setSourceData("osm-buildings", EMPTY_FC);
    safeSetLayout("osm-overlay-fill", "visibility", "none");
    safeSetLayout("osm-outline", "visibility", "none");
    applyColorStyling("source");
    updateLegend("swipe_dual");
  } else {
    swipeTagLeft.textContent = "Satélite Puro";
    swipeTagRight.textContent = "Footprints Ativos";
    renderActiveSourceOnMap();
  }
  syncCompareLayers();
}

function setSwipeActive(enable, forceMode = null) {
  isSwipeActive = enable;
  if (forceMode) {
    swipeModeSelect.value = forceMode;
  } else if (enable) {
    // Default to Maxar vs OSM whenever both layers exist!
    swipeModeSelect.value =
      previewCache.osm && previewCache.maxar ? "maxar_vs_osm" : "sat_vs_active";
  }

  btnToggleSwipe.classList.toggle("active", isSwipeActive);
  swipeModeSelect.classList.toggle("hidden", !isSwipeActive);
  mapCompareEl.classList.toggle("hidden", !isSwipeActive);
  swipeDivider.classList.toggle("hidden", !isSwipeActive);

  if (isSwipeActive) {
    if (!compareMap) {
      compareMap = new maplibregl.Map({
        container: "map-compare",
        style: buildBaseStyle(false),
        center: map.getCenter(),
        zoom: map.getZoom(),
        bearing: map.getBearing(),
        pitch: map.getPitch(),
        interactive: false,
        attributionControl: false,
      });
      compareMap.on("load", () => {
        compareMap.addSource("compare-osm", { type: "geojson", data: EMPTY_FC });
        compareMap.addLayer({
          id: "compare-osm-fill",
          type: "fill",
          source: "compare-osm",
          layout: { visibility: "none" },
          paint: { "fill-color": "#22c55e", "fill-opacity": 0.55 },
        });
        compareMap.addLayer({
          id: "compare-osm-outline",
          type: "line",
          source: "compare-osm",
          layout: { visibility: "none" },
          paint: { "line-color": "#4ade80", "line-width": 1.3 },
        });
        compareMap.addLayer({
          id: "compare-osm-3d",
          type: "fill-extrusion",
          source: "compare-osm",
          layout: { visibility: "none" },
          paint: {
            "fill-extrusion-color": "#22c55e",
            "fill-extrusion-height": EXTRUSION_HEIGHT_EXPR,
            "fill-extrusion-base": 0,
            "fill-extrusion-opacity": 0.88,
          },
        });
        compareMapReady = true;
        applySwipeVisualState();
      });
    } else {
      compareMap.resize();
      syncCompareMapCamera();
      applySwipeVisualState();
    }
  } else {
    applySwipeVisualState();
  }
}

btnToggleSwipe.addEventListener("click", () => setSwipeActive(!isSwipeActive));
swipeModeSelect.addEventListener("change", applySwipeVisualState);
quickSwipeDualBtn.addEventListener("click", () => setSwipeActive(true, "maxar_vs_osm"));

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
  for (let i = 1; i < coords.length; i++) total += haversineMeters(coords[i - 1], coords[i]);
  return total;
}

function sphericalPolygonAreaM2(ring) {
  if (ring.length < 3) return 0;
  const R = 6378137;
  const toRad = (d) => (d * Math.PI) / 180;
  let area = 0;
  const pts =
    ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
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
  if (!keepMeasureGraphic) setSourceData("measure", EMPTY_FC);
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
      features.push({ type: "Feature", geometry: { type: "LineString", coordinates: pts }, properties: {} });
    }
    if (pts.length >= 3) {
      features.push({ type: "Feature", geometry: { type: "Polygon", coordinates: [[...pts, pts[0]]] }, properties: {} });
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
      features.push({ type: "Feature", geometry: { type: "LineString", coordinates: pts }, properties: {} });
      modeBannerText.textContent = `Distância: ${formatDistance(polylineDistanceMeters(pts))} (${interactionPts.length} ponto(s))`;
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
      features.push({ type: "Feature", geometry: { type: "LineString", coordinates: pts }, properties: {} });
    }
    if (pts.length >= 3) {
      features.push({ type: "Feature", geometry: { type: "Polygon", coordinates: [[...pts, pts[0]]] }, properties: {} });
      modeBannerText.textContent = `Área: ${formatArea(sphericalPolygonAreaM2(pts))} (${interactionPts.length} vértices)`;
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

drawRectBtn.addEventListener("click", () => startInteraction("draw_rect"));
drawPolyBtn.addEventListener("click", () => startInteraction("draw_poly"));
btnMeasureDist.addEventListener("click", () => startInteraction("measure_dist"));
btnMeasureArea.addEventListener("click", () => startInteraction("measure_area"));
modeBannerFinish.addEventListener("click", finishInteraction);
modeBannerCancel.addEventListener("click", () => clearInteraction(false));

// ================= BOUNDS HELPER =================
function computeGeoJsonBounds(geojson) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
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
    if (g.type === "FeatureCollection") (g.features || []).forEach(scanGeom);
    else if (g.type === "Feature") scanGeom(g.geometry);
    else if (g.type === "GeometryCollection") (g.geometries || []).forEach(scanGeom);
    else if (g.coordinates) scanCoords(g.coordinates);
  }
  scanGeom(geojson);
  return Number.isFinite(minX) ? [[minX, minY], [maxX, maxY]] : null;
}

function fitGeoJson(geojson, padding = 40) {
  const b = computeGeoJsonBounds(geojson);
  if (b) map.fitBounds(b, { padding, maxZoom: 17, duration: 600 });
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
  let i = 0, val = bytes;
  while (val >= 1024 && i < units.length - 1) { val /= 1024; i++; }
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
  startBtn.disabled = selectionMode === "aoi" ? !currentAoiGeojson : !countrySelect.value;
}

fMinConf.addEventListener("input", () => (fMinConfVal.textContent = `${fMinConf.value}%`));
reMinConf.addEventListener("input", () => (reMinConfVal.textContent = `${reMinConf.value}%`));
hybOverlap.addEventListener("input", () => (hybOverlapVal.textContent = `${hybOverlap.value}%`));

// ================= AOI & COUNTRY SELECTION =================
function setSelectionMode(mode) {
  selectionMode = mode;
  tabAoi.classList.toggle("active", mode === "aoi");
  tabCountry.classList.toggle("active", mode === "country");
  panelAoi.classList.toggle("hidden", mode !== "aoi");
  panelCountry.classList.toggle("hidden", mode !== "country");
  clearInteraction(false);

  if (mode === "country") {
    dataSourceSelect.value = "maxar";
    if (countrySelect.value) refreshQuadkeys({ country: countrySelect.value }, true);
  } else {
    if (currentAoiGeojson) {
      refreshQuadkeys({ aoi_geojson: currentAoiGeojson });
    } else {
      setSourceData("quadkeys", EMPTY_FC);
      quadkeyPanel.classList.add("hidden");
    }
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
    const osmBadge = s.osm_eligible
      ? ` • <span style="color:#4ade80">OSM compatível</span>`
      : ` • <span style="color:#fcd34d">Área &gt;20km (só Maxar)</span>`;
    if (s.tile_count === 0) {
      quadkeySummary.innerHTML = `<strong>0 tiles</strong> Maxar intersetam esta área.${osmBadge}`;
    } else {
      quadkeySummary.innerHTML =
        `<strong>${s.tile_count} tile(s)</strong> (~${formatBytes(s.total_size_bytes)}) • ` +
        `<strong>${formatDuration(s.estimated_seconds)}</strong> • ` +
        `<span style="color:#4ade80">${s.cached_count} cache</span>${osmBadge}`;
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
    if (selectionMode === "country") refreshQuadkeys({ country: selected.name }, true);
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
    data_source: dataSourceSelect.value,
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
          const avail = (r.available_sources || ["maxar"]).map((x) => x.toUpperCase()).join("+");
          const bundleNote = r.bundle_layers
            ? ` • Multi-camada (${r.bundle_layers.length} layers)`
            : "";
          resultStats.textContent =
            `${r.feature_count.toLocaleString()} edifícios [${avail}] • ${r.resolved_crs}${bundleNote}.`;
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

// ================= DUAL-SOURCE ANALYSIS, COMPARISON & RE-EXPORT =================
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

function getAvailableSources(job) {
  const r = job?.result;
  if (!r) return [];
  if (Array.isArray(r.available_sources) && r.available_sources.length > 0) {
    return r.available_sources;
  }
  return ["maxar"];
}

function getStatsForSource(job, src) {
  const r = job?.result;
  if (!r) return null;
  if (r.sources_stats && r.sources_stats[src]) return r.sources_stats[src];
  if (src === "maxar") return r.stats || null;
  return null;
}

function getEffectiveSingleSource(viewMode) {
  const avail = getAvailableSources(loadedJob);
  if (viewMode === "both") {
    return avail.includes("hybrid") ? "hybrid" : avail[0] || "maxar";
  }
  return avail.includes(viewMode) ? viewMode : avail[0] || "maxar";
}

function renderComparisonTable(maxarStats, osmStats) {
  if (!maxarStats || !osmStats) {
    compareTableBox.classList.add("hidden");
    return;
  }
  compareTableBox.classList.remove("hidden");

  const deltaCell = (mVal, oVal) => {
    if (mVal == null || oVal == null || mVal === 0) return `<td>—</td>`;
    const pct = ((oVal - mVal) / mVal) * 100;
    const sign = pct > 0 ? "+" : "";
    const cls = Math.abs(pct) < 1 ? "" : pct > 0 ? "delta-pos" : "delta-neg";
    return `<td class="${cls}">${sign}${pct.toFixed(1)}%</td>`;
  };

  const fmtH = (v) => (v != null ? `${v.toFixed(1)}m` : "N/D");
  const fmtCov = (v) => (v != null ? `${v.toFixed(1)}%` : "N/D");

  compareTableBody.innerHTML = `
    <tr>
      <td>Edifícios</td>
      <td>${maxarStats.feature_count.toLocaleString()}</td>
      <td>${osmStats.feature_count.toLocaleString()}</td>
      ${deltaCell(maxarStats.feature_count, osmStats.feature_count)}
    </tr>
    <tr>
      <td>Área Total</td>
      <td>${Math.round(maxarStats.total_area_m2).toLocaleString()} m²</td>
      <td>${Math.round(osmStats.total_area_m2).toLocaleString()} m²</td>
      ${deltaCell(maxarStats.total_area_m2, osmStats.total_area_m2)}
    </tr>
    <tr>
      <td>Área Média</td>
      <td>${maxarStats.mean_area_m2.toFixed(1)} m²</td>
      <td>${osmStats.mean_area_m2.toFixed(1)} m²</td>
      ${deltaCell(maxarStats.mean_area_m2, osmStats.mean_area_m2)}
    </tr>
    <tr>
      <td>Ocupação AOI</td>
      <td>${fmtCov(maxarStats.building_coverage_pct)}</td>
      <td>${fmtCov(osmStats.building_coverage_pct)}</td>
      ${deltaCell(maxarStats.building_coverage_pct, osmStats.building_coverage_pct)}
    </tr>
    <tr>
      <td>Altura Média</td>
      <td>${fmtH(maxarStats.mean_height_m)}</td>
      <td>${fmtH(osmStats.mean_height_m)}</td>
      ${deltaCell(maxarStats.mean_height_m, osmStats.mean_height_m)}
    </tr>
  `;
}

function updateKpisForActiveView() {
  if (!loadedJob) return;
  const effSrc = getEffectiveSingleSource(activeSourceView);
  const s = getStatsForSource(loadedJob, effSrc);
  if (!s) return;

  urbanSourceBadge.textContent = effSrc === "hybrid" ? "MISTO" : effSrc.toUpperCase();

  kpiCount.textContent = s.feature_count.toLocaleString();
  kpiFiltered.textContent =
    s.filtered_out_count > 0
      ? `${s.filtered_out_count.toLocaleString()} filtrados de ${s.raw_feature_count.toLocaleString()}`
      : `de ${s.raw_feature_count.toLocaleString()} (${effSrc.toUpperCase()})`;

  kpiTotalArea.textContent = `${Math.round(s.total_area_m2).toLocaleString()} m²`;
  kpiTotalKm2.textContent = `${s.total_area_km2.toFixed(3)} km²`;

  kpiMeanArea.textContent = `${s.mean_area_m2.toFixed(1)} m²`;
  kpiMedianArea.textContent = `Mediana: ${s.median_area_m2.toFixed(1)} m²`;

  if (s.building_coverage_pct != null) {
    kpiCoverage.textContent = `${s.building_coverage_pct.toFixed(2)}%`;
    kpiAoiArea.textContent = `AOI: ${s.aoi_area_km2.toFixed(3)} km²`;
  } else {
    kpiCoverage.textContent = "N/D";
    kpiAoiArea.textContent = "Sem AOI definida";
  }

  if (s.mean_height_m != null) {
    kpiMeanHeight.textContent = `${s.mean_height_m.toFixed(1)} m`;
    kpiMaxHeight.textContent = `Máx: ${s.max_height_m.toFixed(1)} m (${s.height_available_pct}%)`;
  } else {
    kpiMeanHeight.textContent = "N/D";
    kpiMaxHeight.textContent = "Sem dados de altura";
  }

  if (effSrc === "osm") {
    const lvls = s.levels_available_count || 0;
    kpiMeanConf.textContent = lvls > 0 ? `${lvls.toLocaleString()} pisos` : "OSM 100%";
    kpiConfCov.textContent = lvls > 0 ? "edifícios c/ building:levels" : "geometrias manuais/cadastro";
  } else if (s.mean_confidence != null) {
    kpiMeanConf.textContent = `${(s.mean_confidence * 100).toFixed(1)}%`;
    kpiConfCov.textContent = `${s.confidence_available_count.toLocaleString()} com score`;
  } else {
    kpiMeanConf.textContent = "N/D";
    kpiConfCov.textContent = "Sem scores";
  }

  renderHistogram(histArea, s.area_histogram || []);
  renderHistogram(histHeight, s.height_histogram || [], "height-bar");
}

function renderActiveSourceOnMap() {
  if (!loadedJob) return;

  if (activeSourceView === "both" && previewCache.maxar && previewCache.osm) {
    setSourceData("footprints", previewCache.maxar);
    setSourceData("osm-buildings", previewCache.osm);
    safeSetLayout("osm-overlay-fill", "visibility", "visible");
    safeSetLayout("osm-outline", "visibility", "visible");
    safeSetPaint("osm-outline", "line-color", "#22c55e");
    applyColorStyling("source");
    updateLegend("both_overlay");
    return;
  }

  // Single layer view: maxar, osm, or hybrid
  const effSrc = getEffectiveSingleSource(activeSourceView);
  const data = previewCache[effSrc] || previewCache.maxar || previewCache.osm || EMPTY_FC;
  setSourceData("footprints", data);
  setSourceData("osm-buildings", EMPTY_FC);
  safeSetLayout("osm-overlay-fill", "visibility", "none");
  safeSetLayout("osm-outline", "visibility", "none");

  if (effSrc === "hybrid" && colorBySelect.value === "uniform") {
    colorBySelect.value = "source";
  }
  applyColorStyling(colorBySelect.value);
}

function setActiveSourceView(viewMode) {
  activeSourceView = viewMode;
  sourceTabs.forEach((btn) =>
    btn.classList.toggle("active", btn.dataset.src === viewMode)
  );
  updateKpisForActiveView();

  if (isSwipeActive && swipeModeSelect.value === "maxar_vs_osm") {
    applySwipeVisualState();
  } else {
    renderActiveSourceOnMap();
  }
}

sourceTabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.disabled) return;
    setActiveSourceView(btn.dataset.src);
  });
});

function resetOsmGapUi() {
  osmStatusMsg.textContent = "";
  osmResultsBox.classList.add("hidden");
}

function resetUrbanUi() {
  urbanStatusMsg.textContent = "";
  urbanResultsBox.classList.add("hidden");
  setSourceData("urban-grid", EMPTY_FC);
}

function updateBundleDownloadLink() {
  if (!loadedJob) return;
  bundleDownloadBtn.href = `/api/jobs/${loadedJob.job_id}/download-bundle?target_crs=${encodeURIComponent(reCrs.value)}`;
}

reCrs.addEventListener("change", updateBundleDownloadLink);
reExportSource.addEventListener("change", () => {
  const isBundle = reExportSource.value === "all_layers";
  reFormat.disabled = isBundle;
  if (isBundle) reFormat.value = "gpkg";
});

function populateAnalysisPanel(job) {
  loadedJob = job;
  const r = job.result;
  const avail = getAvailableSources(job);

  resetOsmGapUi();
  resetUrbanUi();

  if (!r || !r.stats) {
    analysisEmpty.classList.remove("hidden");
    analysisContent.classList.add("hidden");
    return;
  }

  analysisEmpty.classList.add("hidden");
  analysisContent.classList.remove("hidden");

  anTitle.textContent = job.label || job.country || `Job ${job.job_id}`;
  anSubtitle.textContent = `${job.output_format.toUpperCase()} • ${r.resolved_crs || job.target_crs}`;
  anUtmBadge.textContent = (r.stats?.utm_crs || r.utm_crs || "UTM");

  const hasMaxar = avail.includes("maxar");
  const hasOsm = avail.includes("osm");
  const hasHybrid = avail.includes("hybrid");

  const mStats = getStatsForSource(job, "maxar");
  const oStats = getStatsForSource(job, "osm");
  const hStats = getStatsForSource(job, "hybrid");

  cntMaxar.textContent = mStats ? mStats.feature_count.toLocaleString() : "—";
  cntOsm.textContent = oStats ? oStats.feature_count.toLocaleString() : "—";
  cntHybrid.textContent = hStats ? hStats.feature_count.toLocaleString() : "—";

  sourceTabs.forEach((btn) => {
    const src = btn.dataset.src;
    if (src === "maxar") btn.disabled = !hasMaxar;
    else if (src === "osm") btn.disabled = !hasOsm;
    else if (src === "both") btn.disabled = !(hasMaxar && hasOsm);
    else if (src === "hybrid") btn.disabled = !hasHybrid;
  });

  // Fallback banner when OSM is absent (allows loading OSM later!)
  if (!hasOsm) {
    osmMissingBanner.classList.remove("hidden");
    osmFallbackMsg.textContent =
      r.osm_message ||
      "OpenStreetMap ainda não foi carregado para esta extração. Podes obtê-lo agora para comparar lado a lado e ativar o modo Misto.";
  } else {
    osmMissingBanner.classList.add("hidden");
  }

  // Side-by-side comparison table & hybrid conflation panel
  renderComparisonTable(mStats, oStats);

  if (hasMaxar && hasOsm) {
    hybridRulesBox.classList.remove("hidden");
    const hm = r.hybrid_meta;
    if (hm) {
      hybStrategy.value = hm.strategy || "osm_priority";
      const ovPct = Math.round((hm.overlap_threshold ?? 0.25) * 100);
      hybOverlap.value = ovPct;
      hybOverlapVal.textContent = `${ovPct}%`;
      hybSubdivide.checked = hm.prefer_subdivided !== false;
      hybridMetaSummary.innerHTML =
        `<b>${hm.hybrid_total.toLocaleString()}</b> edifícios: ` +
        `<span style="color:#86efac">${hm.from_osm.toLocaleString()} OSM</span> + ` +
        `<span style="color:#7dd3fc">${hm.from_maxar.toLocaleString()} Maxar</span> • ` +
        `${hm.heights_inherited} alturas herdadas • ${hm.blocks_subdivided} quarteirão(ões) subdividido(s).`;
    }
  } else {
    hybridRulesBox.classList.add("hidden");
  }

  // Choose initial active view
  const initialView =
    hasHybrid ? "hybrid" : hasOsm ? "osm" : "maxar";
  activeSourceView = initialView;
  sourceTabs.forEach((b) =>
    b.classList.toggle("active", b.dataset.src === activeSourceView)
  );
  updateKpisForActiveView();

  // Populate post-extraction re-export controls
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

  reExportSource.value = hasMaxar && hasOsm ? "all_layers" : initialView;
  reFormat.disabled = reExportSource.value === "all_layers";
  reFormat.value = job.output_format || "gpkg";
  reCrs.value = job.target_crs || "EPSG:4326";
  reAddMetrics.checked = job.add_metrics !== false;
  anDownloadBtn.href = `/api/jobs/${job.job_id}/download`;
  updateBundleDownloadLink();
  reexportMsg.textContent = "";
}

// Fetch OSM on demand for a previously Maxar-only job
fetchOsmLaterBtn.addEventListener("click", async () => {
  if (!loadedJob) return;
  fetchOsmLaterBtn.disabled = true;
  fetchOsmLaterBtn.textContent = "A descarregar OSM (Overpass)...";
  osmFallbackMsg.textContent = "A consultar OpenStreetMap e construir camada Mista...";

  try {
    const res = await fetch(`/api/jobs/${loadedJob.job_id}/fetch-osm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hybrid_strategy: hybStrategy.value,
        overlap_threshold: (parseInt(hybOverlap.value, 10) || 25) / 100.0,
        prefer_subdivided: hybSubdivide.checked,
      }),
    });
    const updatedJob = await res.json();
    if (!res.ok) throw new Error(updatedJob.detail || "Erro ao carregar OSM.");

    await openJobInWorkspace(updatedJob, true);
    loadHistory();
  } catch (err) {
    osmFallbackMsg.textContent = `Não foi possível obter OSM agora: ${err.message}`;
  } finally {
    fetchOsmLaterBtn.disabled = false;
    fetchOsmLaterBtn.textContent = "+ Carregar OSM para esta AOI";
  }
});

// Recalculate Hybrid Conflation Rules
async function runReexportOrHybridRecalc(customExportSource = null) {
  if (!loadedJob) return;
  reexportBtn.disabled = true;
  hybRecalcBtn.disabled = true;
  reexportMsg.textContent = "A processar...";

  const confPct = parseInt(reMinConf.value, 10) || 0;
  const payload = {
    output_format: reFormat.value,
    target_crs: reCrs.value,
    add_metrics: reAddMetrics.checked,
    export_source: customExportSource || reExportSource.value,
    hybrid_strategy: hybStrategy.value,
    overlap_threshold: (parseInt(hybOverlap.value, 10) || 25) / 100.0,
    prefer_subdivided: hybSubdivide.checked,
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

    const prevView = activeSourceView;
    populateAnalysisPanel(updatedJob);
    await loadAllPreviewsForJob(updatedJob, false);
    setActiveSourceView(
      getAvailableSources(updatedJob).includes(prevView) || prevView === "both"
        ? prevView
        : activeSourceView
    );
    loadHistory();

    const bundleTxt = updatedJob.result.bundle_layers
      ? ` (${updatedJob.result.bundle_layers.join(", ")})`
      : "";
    reexportMsg.textContent = `✓ Atualizado: ${updatedJob.output_format.toUpperCase()} • ${updatedJob.result.resolved_crs}${bundleTxt}.`;
  } catch (err) {
    reexportMsg.textContent = `Erro: ${err.message}`;
  } finally {
    reexportBtn.disabled = false;
    hybRecalcBtn.disabled = false;
  }
}

reexportBtn.addEventListener("click", () => runReexportOrHybridRecalc());
hybRecalcBtn.addEventListener("click", () => runReexportOrHybridRecalc("hybrid"));

// OpenStreetMap Gap Analysis
osmCompareBtn.addEventListener("click", async () => {
  if (!loadedJob) return;
  osmCompareBtn.disabled = true;
  osmCompareBtn.textContent = "A analisar Gap OSM...";
  osmStatusMsg.textContent = "A cruzar edifícios Maxar vs OpenStreetMap...";

  try {
    const res = await fetch(`/api/jobs/${loadedJob.job_id}/osm-compare`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Erro ao comparar com OSM.");

    const s = data.summary;
    osmMissingCount.textContent = s.missing_in_osm_count.toLocaleString();
    osmMappedCount.textContent = s.mapped_in_osm_count.toLocaleString();
    osmCovPct.textContent = `${s.osm_coverage_pct}% no OSM`;
    osmRawCount.textContent = s.osm_count.toLocaleString();
    osmMissingDownload.href = `/api/jobs/${loadedJob.job_id}/osm-missing-download`;
    osmResultsBox.classList.remove("hidden");
    osmStatusMsg.textContent = `Concluído (${s.maxar_count.toLocaleString()} Maxar vs ${s.osm_count.toLocaleString()} OSM).`;

    setSourceData("footprints", data.classified_geojson);
    setSourceData("osm-buildings", data.osm_geojson);
    safeSetLayout("osm-overlay-fill", "visibility", "none");
    safeSetLayout("osm-outline", "visibility", toggleOsmLayer.checked ? "visible" : "none");
    safeSetPaint("osm-outline", "line-color", "#ffffff");
    colorBySelect.value = "osm_gap";
    applyColorStyling("osm_gap");
  } catch (err) {
    osmStatusMsg.textContent = `Erro: ${err.message}`;
  } finally {
    osmCompareBtn.disabled = false;
    osmCompareBtn.textContent = "Detetar Edifícios em Falta no OSM";
  }
});

toggleOsmLayer.addEventListener("change", () => {
  safeSetLayout("osm-outline", "visibility", toggleOsmLayer.checked ? "visible" : "none");
});

// ================= PRELIMINARY URBAN DENSITY & MORPHOLOGY =================
function buildUrbanColorExpression(metric) {
  if (metric === "io_pct") {
    return [
      "step",
      ["coalesce", ["get", "io_pct"], 0],
      "rgba(15, 23, 42, 0.25)",
      0.1, "#38bdf8",
      5, "#22c55e",
      15, "#f59e0b",
      35, "#ef4444",
    ];
  }
  if (metric === "buildings_per_ha") {
    return [
      "step",
      ["coalesce", ["get", "buildings_per_ha"], 0],
      "rgba(15, 23, 42, 0.25)",
      0.1, "#38bdf8",
      5, "#22c55e",
      15, "#f59e0b",
      30, "#ef4444",
    ];
  }
  if (metric === "volume_per_ha") {
    return [
      "step",
      ["coalesce", ["get", "volume_per_ha"], 0],
      "rgba(15, 23, 42, 0.25)",
      1, "#38bdf8",
      2500, "#22c55e",
      8000, "#f59e0b",
      20000, "#ef4444",
    ];
  }
  return [
    "step",
    ["coalesce", ["get", "iu_far"], 0],
    "rgba(15, 23, 42, 0.25)",
    0.01, "#38bdf8",
    0.1, "#22c55e",
    0.35, "#f59e0b",
    1.0, "#ef4444",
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
  const effSrc = getEffectiveSingleSource(activeSourceView);
  urbanRunBtn.disabled = true;
  urbanRunBtn.textContent = "A calcular densidade...";
  urbanStatusMsg.textContent = `A calcular indicadores PDM sobre a camada ${effSrc.toUpperCase()}...`;

  const payload = {
    source: effSrc,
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
    urbanFabricClass.textContent = `${s.fabric_class} (${s.source.toUpperCase()})`;
    urbanAreaBadge.textContent = `${s.reference_area_ha.toFixed(2)} ha`;
    urbanFabricDesc.textContent = s.fabric_description;

    const srcNote =
      s.area_source === "aoi"
        ? `Ref.: AOI (${s.utm_crs}).`
        : `Sem AOI — envolvente convexa (${s.utm_crs}).`;
    urbanReliability.textContent =
      `Fiabilidade (${s.height_reliability_pct}% observados): ${s.levels_known_count} c/ pisos reais OSM, ` +
      `${s.height_known_count} c/ altura satélite, restantes c/ ${s.default_floors} piso(s) × ${s.floor_height_m}m. ` +
      `${srcNote} Grelha ${s.resolved_cell_size_m}m (${s.grid_cells_count} células).`;

    urbIo.textContent = `${s.io_pct.toFixed(2)}%`;
    urbIoDec.textContent = `Índice: ${s.io_ratio.toFixed(3)}`;
    urbIu.textContent = `${s.iu_far.toFixed(3)}`;
    urbFloors.textContent = `Média: ${s.mean_floors.toFixed(1)} pisos (${s.mean_height_used_m.toFixed(1)}m)`;
    urbAbc.textContent = `${Math.round(s.total_abc_m2).toLocaleString()} m²`;
    urbFpSub.textContent = `Implantação: ${Math.round(s.total_footprint_m2).toLocaleString()} m²`;
    urbBHa.textContent = `${s.buildings_per_ha.toFixed(1)} edif./ha`;
    urbVolHa.textContent = `Vol: ${Math.round(s.volume_per_ha).toLocaleString()} m³/ha`;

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
    urbanStatusMsg.textContent = `✓ Grelha ${s.source.toUpperCase()} pronta (também incluída no Pacote .GPKG Completo!).`;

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
        ? new Date(item.created_at).toLocaleString("pt-PT", { dateStyle: "short", timeStyle: "short" })
        : "";
      const avail = (item.result?.available_sources || [item.data_source || "maxar"])
        .map((s) => s.toUpperCase())
        .join("+");
      const countTxt = item.result
        ? `${item.result.feature_count.toLocaleString()} edifícios`
        : item.message || item.status;
      const crsTxt = item.resolved_crs || item.target_crs || "";

      card.innerHTML = `
        <div class="panel-row-between">
          <span class="history-title">${item.label || item.job_id}</span>
          <span class="badge ${item.status}">${item.status}</span>
        </div>
        <div class="history-meta">
          ${dt} • ${avail} • ${(item.output_format || "").toUpperCase()} (${crsTxt})<br>
          ${countTxt}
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
          previewCache = { maxar: null, osm: null, hybrid: null };
          setSourceData("footprints", EMPTY_FC);
          setSourceData("osm-buildings", EMPTY_FC);
          setSourceData("urban-grid", EMPTY_FC);
          setSwipeActive(false);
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

async function loadAllPreviewsForJob(job, fitBounds = true) {
  previewCache = { maxar: null, osm: null, hybrid: null };
  const avail = getAvailableSources(job);
  const ts = Date.now();

  await Promise.all(
    avail.map(async (src) => {
      try {
        const res = await fetch(`/api/jobs/${job.job_id}/preview?source=${src}&t=${ts}`);
        if (res.ok) previewCache[src] = await res.json();
      } catch (err) {
        console.error(`Failed loading ${src} preview:`, err);
      }
    })
  );

  // Fallback for legacy jobs
  if (!previewCache.maxar && !previewCache.osm && !previewCache.hybrid) {
    try {
      const res = await fetch(`/api/jobs/${job.job_id}/preview?t=${ts}`);
      if (res.ok) previewCache.maxar = await res.json();
    } catch {}
  }

  renderActiveSourceOnMap();
  if (isSwipeActive) applySwipeVisualState();

  const fitTarget = previewCache[getEffectiveSingleSource(activeSourceView)] || previewCache.maxar || previewCache.osm;
  if (fitBounds && fitTarget) fitGeoJson(fitTarget, 40);
}

async function openJobInWorkspace(job, switchToAnalysis = true) {
  if (job.aoi_geojson) {
    setAoiGeometry(job.aoi_geojson, job.label || "AOI", false, false);
  }
  populateAnalysisPanel(job);
  await loadAllPreviewsForJob(job, true);
  if (switchToAnalysis) switchMainTab("analysis");
}

// ================= DYNAMIC COLOR STYLING & LEGEND =================
function applyColorStyling(mode) {
  updateLegend(mode);
  const expr = buildColorExpression(mode);
  safeSetPaint("footprints-fill", "fill-color", expr);
  safeSetPaint("footprints-outline", "line-color", expr);
  safeSetPaint("footprints-3d", "fill-extrusion-color", expr);
}

function updateLegend(mode) {
  if (mode === "source" || mode === "both_overlay" || mode === "swipe_dual") {
    mapLegend.innerHTML = `
      <div class="legend-item"><span class="swatch" style="background:#22c55e"></span> OpenStreetMap (OSM)</div>
      <div class="legend-item"><span class="swatch" style="background:#38bdf8"></span> Maxar / Microsoft ML</div>
      <div class="legend-item"><span class="swatch swatch-aoi"></span> AOI</div>
    `;
  } else if (mode === "height") {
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

  if (left + ttRect.width > window.innerWidth - 12) left = rect.left - ttRect.width - 10;
  if (left < 12) left = 12;
  if (top + ttRect.height > window.innerHeight - 12) top = window.innerHeight - ttRect.height - 12;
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
    title: "Bem-vindo ao Maxar + OSM Studio (v4.0)",
    target: null,
    tab: "extract",
    body: `
      <p>Plataforma GIS 3D com <b>Modelo Dual Não-Destrutivo</b>: preserva na íntegra tanto os edifícios <b>Maxar/Microsoft ML</b> como os do <b>OpenStreetMap</b> — 100% sem API keys.</p>
      <ul>
        <li><b>1. Extrair:</b> define uma AOI e extrai Maxar + OSM em simultâneo (com fallback automático para Maxar se a Overpass falhar).</li>
        <li><b>2. Comparar &amp; Fundir:</b> alterna entre <b>Maxar</b>, <b>OSM</b>, <b>Ambos</b> e <b>Misto</b>, e usa a <b>Cortina OSM ⇄ Maxar</b>.</li>
        <li><b>3. Analisar &amp; Exportar:</b> calcula <b>Densidade Urbanística (I<sub>o</sub>/I<sub>u</sub>)</b> com pisos reais OSM e exporta um <b>.GPKG multi-camada</b> para QGIS.</li>
      </ul>
      <p class="hint">Usa as setas <b>← / →</b> do teclado ou os botões abaixo para percorrer o tutorial.</p>
    `,
  },
  {
    title: "Passo 1 — Selecionar Área de Interesse (AOI)",
    target: "#panel-aoi",
    tab: "extract",
    body: `
      <p>Escolhe exatamente a tua zona de estudo:</p>
      <ul>
        <li><b>Nominatim / OSM:</b> escreve um concelho ou freguesia (ex: <i>Coimbra</i>) para carregar o limite administrativo oficial.</li>
        <li><b>Desenhar no Mapa:</b> clica em <i>▭ Retângulo</i> ou <i>⬠ Polígono</i> sobre a imagem de satélite.</li>
        <li><b>Upload:</b> carrega <code>.geojson</code>, <code>.gpkg</code>, <code>.kml</code> ou Shapefile <code>.zip</code> com modo <b>Clip</b> exato.</li>
      </ul>
    `,
  },
  {
    title: "Passo 2 — Fonte Dual (Misto), Filtros e Pacote .GPKG",
    target: "#panel-export",
    tab: "extract",
    body: `
      <p>No seletor <b>Fonte de Dados</b> escolhe <b>Misto (Maxar + OSM)</b>, <b>Só Maxar</b> ou <b>Só OSM</b>:</p>
      <ul>
        <li>No modo <b>Misto</b>, se a área exceder ~20 km ou a Overpass estiver offline, a extração continua normalmente com <b>Só Maxar</b> e podes carregar o OSM mais tarde na aba Análise.</li>
        <li>Escolhe <code>EPSG:3763</code> (PT-TM06), <code>UTM Automático</code> ou <code>WGS84</code> e exporta em 6 formatos GIS (no <code>.gpkg</code> ficam logo todas as camadas!).</li>
      </ul>
    `,
  },
  {
    title: "Passo 3 — Mapa WebGL 3D & Cortina OSM ⇄ Maxar",
    target: "#map-toolbar",
    tab: "extract",
    body: `
      <p>A barra no topo direito permite inspecionar qualidade visualmente:</p>
      <ul>
        <li><b>Cortina:</b> ativa o modo <b>OSM ⇄ Maxar</b> para arrastar o divisor e comparar diretamente geometrias OSM (verde) vs Maxar (azul) em 2D ou 3D — ou <b>Satélite ⇄ Ativo</b>.</li>
        <li><b>3D:</b> extrude edifícios usando pisos reais do OSM (<code>building:levels</code>) ou altura satélite Maxar.</li>
        <li><b>📏 Dist. / 📐 Área &amp; Cor:</b> mede no terreno e colore por <i>Fonte</i>, <i>Altura</i>, <i>Área</i>, <i>Confiança</i> ou <i>OSM Gap</i>.</li>
      </ul>
    `,
  },
  {
    title: "Passo 4 — Alternar Fontes, Densidade PDM & Multi-Camada",
    target: "#view-analysis",
    tab: "analysis",
    body: `
      <p>Na aba <b>Análise</b> tens controlo completo sobre os dois datasets:</p>
      <ul>
        <li><b>Alternador [Maxar | OSM | Ambos | Misto]:</b> vê a tabela comparativa <b>Δ%</b> e ajusta as regras da fusão mista (incluindo deteção de quarteirões OSM).</li>
        <li><b>Densidade Urbanística (PDM):</b> calcula <b>I<sub>o</sub></b>, <b>I<sub>u</sub>/FAR</b>, <b>ABC</b> e <b>grelha 1 ha</b> sobre a fonte que escolheres.</li>
        <li><b>📦 Pacote .GPKG Completo:</b> baixa num único ficheiro QGIS todas as camadas (Maxar, OSM, Misto, Grelha PDM e AOI).</li>
      </ul>
    `,
  },
  {
    title: "Passo 5 — Histórico SQLite & Documentação (?)",
    target: "#open-guide-btn",
    tab: "history",
    body: `
      <p>Todas as extrações ficam guardadas em <b>SQLite</b> com ambas as camadas preservadas.</p>
      <ul>
        <li>Passa o rato ou clica em qualquer ícone <b>?</b> azul ao lado das opções para ler a documentação técnica.</li>
        <li>Clica em <b>📖 Guia</b> para consultar fórmulas e regras de fusão, ou em <b>? Tutorial</b> para rever este guia.</li>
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
  if (tutorialIndex >= TUTORIAL_STEPS.length - 1) closeTutorial();
  else goToTutorialStep(tutorialIndex + 1);
});

window.addEventListener("resize", () => {
  if (tutorialOpen) positionTutorialStep();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!guideModal.classList.contains("hidden")) {
      closeGuideModal();
      return;
    }
    if (tutorialOpen) {
      closeTutorial();
      return;
    }
    clearInteraction(false);
    return;
  }
  if (tutorialOpen) {
    if (e.key === "ArrowRight") {
      if (tutorialIndex < TUTORIAL_STEPS.length - 1) goToTutorialStep(tutorialIndex + 1);
      else closeTutorial();
    } else if (e.key === "ArrowLeft") {
      if (tutorialIndex > 0) goToTutorialStep(tutorialIndex - 1);
    }
  } else if (e.key === "Enter" && interactionMode !== "none") {
    finishInteraction();
  }
});

// ================= INIT =================
loadCountries();
refreshCacheStats();
loadHistory();
updateStartButtonState();

// Launch interactive onboarding tutorial automatically on every startup
setTimeout(startTutorial, 250);
