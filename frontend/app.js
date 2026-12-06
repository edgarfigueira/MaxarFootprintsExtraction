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

// Analysis tab elements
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

// History & Map overlays
const historyList = document.getElementById("history-list");
const refreshHistoryBtn = document.getElementById("refresh-history-btn");
const colorBySelect = document.getElementById("color-by-select");
const mapLegend = document.getElementById("map-legend");

// ================= STATE =================
let selectionMode = "aoi";
let allCountries = [];
let currentAoiGeojson = null;
let currentAoiLabel = "";
let activeJobId = null;
let loadedJob = null;
let loadedPreviewGeojson = null;
let pollTimer = null;

let aoiLayer = null;
let quadkeyLayer = null;
let footprintsLayer = null;

// ================= MAP INIT =================
const map = L.map("map", { zoomControl: true }).setView([39.6, -8.1], 6);

const basemaps = {
  dark: L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    { attribution: "&copy; OpenStreetMap &copy; CARTO", maxZoom: 20 }
  ),
  satellite: L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    { attribution: "Tiles &copy; Esri", maxZoom: 20 }
  ),
  osm: L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19,
  }),
};

let currentBasemapKey = "dark";
basemaps.dark.addTo(map);

document.querySelectorAll(".btn-chip[data-basemap]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.basemap;
    if (key === currentBasemapKey) return;
    map.removeLayer(basemaps[currentBasemapKey]);
    basemaps[key].addTo(map);
    currentBasemapKey = key;
    document
      .querySelectorAll(".btn-chip[data-basemap]")
      .forEach((b) => b.classList.toggle("active", b === btn));
  });
});

map.pm.setGlobalOptions({
  pathOptions: {
    color: "#f59e0b",
    weight: 2,
    fillColor: "#f59e0b",
    fillOpacity: 0.14,
  },
});

map.on("pm:create", (e) => {
  const createdLayer = e.layer;
  const geojson = createdLayer.toGeoJSON();
  map.removeLayer(createdLayer);
  resetDrawButtons();
  setAoiGeometry(geojson.geometry, `Área desenhada (${e.shape})`);
});
map.on("pm:drawend", resetDrawButtons);

function resetDrawButtons() {
  drawRectBtn.classList.remove("active");
  drawPolyBtn.classList.remove("active");
}

// ================= NAVIGATION =================
function switchMainTab(tabName) {
  navTabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === tabName));
  viewExtract.classList.toggle("hidden", tabName !== "extract");
  viewAnalysis.classList.toggle("hidden", tabName !== "analysis");
  viewHistory.classList.toggle("hidden", tabName !== "history");
  if (tabName === "history") {
    loadHistory();
  }
}

navTabs.forEach((t) =>
  t.addEventListener("click", () => switchMainTab(t.dataset.tab))
);
openAnalysisBtn.addEventListener("click", () => switchMainTab("analysis"));

// ================= HELPERS =================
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
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `~${m}m ${s}s`;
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

fMinConf.addEventListener("input", () => {
  fMinConfVal.textContent = `${fMinConf.value}%`;
});
reMinConf.addEventListener("input", () => {
  reMinConfVal.textContent = `${reMinConf.value}%`;
});

// ================= AOI & COUNTRY SELECTION =================
function setSelectionMode(mode) {
  selectionMode = mode;
  tabAoi.classList.toggle("active", mode === "aoi");
  tabCountry.classList.toggle("active", mode === "country");
  panelAoi.classList.toggle("hidden", mode !== "aoi");
  panelCountry.classList.toggle("hidden", mode !== "country");

  map.pm.disableDraw();
  resetDrawButtons();

  if (mode === "aoi") {
    if (currentAoiGeojson) {
      refreshQuadkeys({ aoi_geojson: currentAoiGeojson });
    } else {
      clearQuadkeysLayer();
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

  if (aoiLayer) map.removeLayer(aoiLayer);

  aoiLayer = L.geoJSON(geometry, {
    style: {
      color: "#f59e0b",
      weight: 2.5,
      fillColor: "#f59e0b",
      fillOpacity: 0.12,
    },
  }).addTo(map);

  if (fitMap && aoiLayer.getBounds().isValid()) {
    map.fitBounds(aoiLayer.getBounds(), { padding: [40, 40] });
  }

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
  if (aoiLayer) {
    map.removeLayer(aoiLayer);
    aoiLayer = null;
  }
  map.pm.disableDraw();
  resetDrawButtons();
  aoiActiveBox.classList.add("hidden");
  aoiFileLabel.textContent = "Selecionar .geojson, .gpkg, .kml ou .zip";
  aoiFileInput.value = "";
  if (selectionMode === "aoi") {
    clearQuadkeysLayer();
    quadkeyPanel.classList.add("hidden");
  }
  updateStartButtonState();
}

drawRectBtn.addEventListener("click", () => {
  const isActive = drawRectBtn.classList.contains("active");
  map.pm.disableDraw();
  resetDrawButtons();
  if (!isActive) {
    drawRectBtn.classList.add("active");
    map.pm.enableDraw("Rectangle", { snappable: false });
  }
});

drawPolyBtn.addEventListener("click", () => {
  const isActive = drawPolyBtn.classList.contains("active");
  map.pm.disableDraw();
  resetDrawButtons();
  if (!isActive) {
    drawPolyBtn.classList.add("active");
    map.pm.enableDraw("Polygon", { snappable: false });
  }
});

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
function clearQuadkeysLayer() {
  if (quadkeyLayer) {
    map.removeLayer(quadkeyLayer);
    quadkeyLayer = null;
  }
}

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

    clearQuadkeysLayer();
    quadkeyLayer = L.geoJSON(data, {
      style: (feature) => {
        const cached = feature.properties?.cached;
        return {
          color: cached ? "#22c55e" : "#38bdf8",
          weight: 1.5,
          dashArray: "4 4",
          fillColor: cached ? "#22c55e" : "#38bdf8",
          fillOpacity: cached ? 0.1 : 0.06,
        };
      },
      onEachFeature: (feature, layer) => {
        const p = feature.properties || {};
        const cacheTag = p.cached ? "✓ Em cache local" : "☁ Remoto";
        layer.bindTooltip(
          `<b>QuadKey:</b> ${p.QuadKey}<br>` +
            `<b>Região:</b> ${p.Location}<br>` +
            `<b>Tamanho:</b> ${p.Size}<br>` +
            `<b>Estado:</b> ${cacheTag}`,
          { sticky: true }
        );
      },
    });

    if (toggleQuadkeys.checked) {
      quadkeyLayer.addTo(map);
      if (aoiLayer) aoiLayer.bringToFront();
      if (footprintsLayer) footprintsLayer.bringToFront();
    }

    if (fitToQuadkeys && quadkeyLayer.getBounds().isValid()) {
      map.fitBounds(quadkeyLayer.getBounds(), { padding: [30, 30] });
    }
  } catch (err) {
    quadkeySummary.textContent = `Erro ao carregar grelha: ${err.message}`;
  }
}

toggleQuadkeys.addEventListener("change", () => {
  if (!quadkeyLayer) return;
  if (toggleQuadkeys.checked) {
    quadkeyLayer.addTo(map);
    if (aoiLayer) aoiLayer.bringToFront();
    if (footprintsLayer) footprintsLayer.bringToFront();
  } else {
    map.removeLayer(quadkeyLayer);
  }
});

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
            ? ` (pré-visualização limitada a ${r.preview_count.toLocaleString()})`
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

// ================= ANALYSIS, HISTOGRAMS & RE-EXPORT =================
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

function populateAnalysisPanel(job) {
  loadedJob = job;
  const r = job.result;
  const s = r?.stats;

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

  // Populate post-extraction re-export controls with current job settings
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
          loadedPreviewGeojson = null;
          if (footprintsLayer) {
            map.removeLayer(footprintsLayer);
            footprintsLayer = null;
          }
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
  await loadPreviewOnMap(job.job_id, true);
  if (switchToAnalysis) {
    switchMainTab("analysis");
  }
}

// ================= DYNAMIC MAP STYLING & LEGEND =================
function getFeatureColor(props, mode) {
  if (mode === "height") {
    const h = props.height;
    if (typeof h !== "number" || h <= 0) return "#64748b";
    if (h < 5) return "#38bdf8";
    if (h < 10) return "#22c55e";
    if (h < 20) return "#f59e0b";
    return "#ef4444";
  }
  if (mode === "area") {
    const a = props.area_m2;
    if (typeof a !== "number") return "#64748b";
    if (a < 50) return "#38bdf8";
    if (a < 150) return "#22c55e";
    if (a < 400) return "#f59e0b";
    return "#a855f7";
  }
  if (mode === "confidence") {
    const c = props.confidence;
    if (typeof c !== "number" || c < 0) return "#64748b";
    if (c < 0.7) return "#ef4444";
    if (c < 0.85) return "#f59e0b";
    if (c < 0.95) return "#38bdf8";
    return "#22c55e";
  }
  return "#38bdf8";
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
  } else {
    mapLegend.innerHTML = `
      <div class="legend-item"><span class="swatch swatch-aoi"></span> AOI</div>
      <div class="legend-item"><span class="swatch swatch-qk"></span> QuadKey</div>
      <div class="legend-item"><span class="swatch swatch-qk-cached"></span> Cache</div>
      <div class="legend-item"><span class="swatch swatch-bldg"></span> Edifícios</div>
    `;
  }
}

function renderFootprintsLayer(geojson, fitBounds = true) {
  if (footprintsLayer) map.removeLayer(footprintsLayer);
  const mode = colorBySelect.value;

  footprintsLayer = L.geoJSON(geojson, {
    style: (feature) => {
      const col = getFeatureColor(feature.properties || {}, mode);
      return {
        color: col,
        weight: 1.2,
        fillColor: col,
        fillOpacity: 0.45,
      };
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties || {};
      const areaStr = typeof p.area_m2 === "number" ? `${p.area_m2.toFixed(1)} m²` : "N/D";
      const perimStr = typeof p.perimeter_m === "number" ? `${p.perimeter_m.toFixed(1)} m` : "N/D";
      const heightStr = typeof p.height === "number" && p.height > 0 ? `${p.height.toFixed(1)} m` : "N/D";
      const confStr = typeof p.confidence === "number" && p.confidence >= 0 ? `${(p.confidence * 100).toFixed(1)}%` : "N/D";
      layer.bindPopup(
        `<b>Área:</b> ${areaStr}<br>` +
          `<b>Perímetro:</b> ${perimStr}<br>` +
          `<b>Altura estimada:</b> ${heightStr}<br>` +
          `<b>Confiança:</b> ${confStr}<br>` +
          `<b>QuadKey:</b> ${p.quadkey || "N/D"}<br>` +
          `<b>Região:</b> ${p.location || "N/D"}`
      );
    },
  }).addTo(map);

  if (fitBounds && footprintsLayer.getBounds().isValid()) {
    map.fitBounds(footprintsLayer.getBounds(), { padding: [30, 30] });
  }
}

colorBySelect.addEventListener("change", () => {
  updateLegend(colorBySelect.value);
  if (loadedPreviewGeojson) {
    renderFootprintsLayer(loadedPreviewGeojson, false);
  }
});

async function loadPreviewOnMap(jobId, fitBounds = true) {
  try {
    const res = await fetch(`/api/jobs/${jobId}/preview?t=${Date.now()}`);
    if (!res.ok) return;
    loadedPreviewGeojson = await res.json();
    renderFootprintsLayer(loadedPreviewGeojson, fitBounds);
  } catch (err) {
    console.error("Failed to load preview:", err);
  }
}

// ================= INIT =================
loadCountries();
refreshCacheStats();
loadHistory();
updateStartButtonState();
