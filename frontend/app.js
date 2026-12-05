// DOM Elements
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

const formatSelect = document.getElementById("format-select");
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

// App State
let selectionMode = "aoi"; // "aoi" | "country"
let allCountries = [];
let currentAoiGeojson = null;
let currentAoiLabel = "";
let activeJobId = null;
let pollTimer = null;

// Layers
let aoiLayer = null;
let quadkeyLayer = null;
let footprintsLayer = null;

// Initialize Leaflet map centered on Portugal/Europe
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

// Configure Leaflet-Geoman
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
  // Remove Geoman's temporary layer and manage cleanly via setAoiGeometry
  map.removeLayer(createdLayer);
  resetDrawButtons();
  setAoiGeometry(geojson.geometry, `Área desenhada (${e.shape})`);
});

map.on("pm:drawend", resetDrawButtons);

function resetDrawButtons() {
  drawRectBtn.classList.remove("active");
  drawPolyBtn.classList.remove("active");
}

// Helpers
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

function updateStartButtonState() {
  if (activeJobId) {
    startBtn.disabled = true;
    return;
  }
  if (selectionMode === "aoi") {
    startBtn.disabled = !currentAoiGeojson;
  } else {
    startBtn.disabled = !countrySelect.value;
  }
}

// Mode switching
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
  } else {
    if (countrySelect.value) {
      refreshQuadkeys({ country: countrySelect.value }, true);
    }
  }
  updateStartButtonState();
}

tabAoi.addEventListener("click", () => setSelectionMode("aoi"));
tabCountry.addEventListener("click", () => setSelectionMode("country"));

// AOI Management
function setAoiGeometry(geometry, label, fitMap = true) {
  currentAoiGeojson = geometry;
  currentAoiLabel = label;

  if (aoiLayer) {
    map.removeLayer(aoiLayer);
  }

  aoiLayer = L.geoJSON(geometry, {
    style: {
      color: "#f59e0b",
      weight: 2.5,
      fillColor: "#f59e0b",
      fillOpacity: 0.14,
    },
  }).addTo(map);

  if (fitMap && aoiLayer.getBounds().isValid()) {
    map.fitBounds(aoiLayer.getBounds(), { padding: [40, 40] });
  }

  aoiSummaryText.textContent = `AOI ativa: ${label}`;
  aoiActiveBox.classList.remove("hidden");

  if (selectionMode === "aoi") {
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

// Nominatim Place Search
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
    geocodeResults.innerHTML = `<div class="hint" style="padding:6px;color:#fca5a5;">Erro na pesquisa: ${err.message}</div>`;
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

// Upload AOI File
aoiFileInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  aoiFileLabel.textContent = `A processar ${file.name}...`;
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch("/api/upload-aoi", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || "Falha ao ler ficheiro.");
    }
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

// QuadKey Grid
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
        `<strong>${s.tile_count} tile(s)</strong> • ` +
        `<strong>${formatBytes(s.total_size_bytes)}</strong> estimados • ` +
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

// Countries list
function renderCountryOptions(filter = "") {
  const q = filter.trim().toLowerCase();
  const filtered = allCountries.filter((c) =>
    c.name.toLowerCase().includes(q)
  );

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
    countryInfo.textContent = `${selected.name}: ${selected.tiles} tiles (${formatBytes(selected.total_size_bytes)} total).`;
    if (selectionMode === "country") {
      refreshQuadkeys({ country: selected.name }, true);
    }
  }
}

countrySearch.addEventListener("input", (e) => {
  renderCountryOptions(e.target.value);
});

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

// Cache Management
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
    // Refresh QuadKey cache badges if visible
    if (selectionMode === "aoi" && currentAoiGeojson) {
      refreshQuadkeys({ aoi_geojson: currentAoiGeojson });
    } else if (selectionMode === "country" && countrySelect.value) {
      refreshQuadkeys({ country: countrySelect.value });
    }
  } finally {
    clearCacheBtn.disabled = false;
  }
});

// Extraction & Cancellation
startBtn.addEventListener("click", async () => {
  const payload = {
    output_format: formatSelect.value,
    use_cache: useCacheCheckbox.checked,
    clip_mode: clipModeSelect.value,
  };

  if (selectionMode === "aoi") {
    if (!currentAoiGeojson) return;
    payload.aoi_geojson = currentAoiGeojson;
  } else {
    if (!countrySelect.value) return;
    payload.country = countrySelect.value;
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

        // Update QuadKey cached status colors
        if (selectionMode === "aoi" && currentAoiGeojson) {
          refreshQuadkeys({ aoi_geojson: currentAoiGeojson });
        } else if (selectionMode === "country" && countrySelect.value) {
          refreshQuadkeys({ country: countrySelect.value });
        }

        if (job.status === "completed" && job.result) {
          const r = job.result;
          const truncNote = r.preview_truncated
            ? ` (pré-visualização limitada a ${r.preview_count.toLocaleString()} no mapa)`
            : "";
          resultStats.textContent =
            `Extraídos ${r.feature_count.toLocaleString()} edifícios de ${r.tile_count} tile(s) ` +
            `(${r.cached_hits} da cache)${truncNote}.`;
          downloadBtn.href = `/api/jobs/${jobId}/download`;
          resultActions.classList.remove("hidden");
          loadPreviewOnMap(jobId);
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

async function loadPreviewOnMap(jobId) {
  try {
    const res = await fetch(`/api/jobs/${jobId}/preview`);
    const geojson = await res.json();

    if (footprintsLayer) {
      map.removeLayer(footprintsLayer);
    }

    footprintsLayer = L.geoJSON(geojson, {
      style: {
        color: "#38bdf8",
        weight: 1.2,
        fillColor: "#38bdf8",
        fillOpacity: 0.4,
      },
      onEachFeature: (feature, layer) => {
        const p = feature.properties || {};
        const heightStr =
          typeof p.height === "number" && p.height > 0
            ? `${p.height.toFixed(1)} m`
            : "N/D";
        const confStr =
          typeof p.confidence === "number" && p.confidence >= 0
            ? `${(p.confidence * 100).toFixed(1)}%`
            : "N/D";
        layer.bindPopup(
          `<b>Altura estimada:</b> ${heightStr}<br>` +
            `<b>Confiança:</b> ${confStr}<br>` +
            `<b>QuadKey:</b> ${p.quadkey || "N/D"}<br>` +
            `<b>Região:</b> ${p.location || "N/D"}`
        );
      },
    }).addTo(map);

    if (footprintsLayer.getBounds().isValid()) {
      map.fitBounds(footprintsLayer.getBounds(), { padding: [30, 30] });
    }
  } catch (err) {
    console.error("Failed to load preview:", err);
  }
}

// Init
loadCountries();
refreshCacheStats();
updateStartButtonState();
