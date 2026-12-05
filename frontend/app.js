const countrySearch = document.getElementById("country-search");
const countrySelect = document.getElementById("country-select");
const tileInfo = document.getElementById("tile-info");
const formatSelect = document.getElementById("format-select");
const maxTilesInput = document.getElementById("max-tiles");
const startBtn = document.getElementById("start-btn");

const statusPanel = document.getElementById("status-panel");
const statusBadge = document.getElementById("status-badge");
const statusPct = document.getElementById("status-pct");
const progressBar = document.getElementById("progress-bar");
const logBox = document.getElementById("log-box");
const resultActions = document.getElementById("result-actions");
const resultStats = document.getElementById("result-stats");
const downloadBtn = document.getElementById("download-btn");
const basemapToggle = document.getElementById("basemap-toggle");

let allCountries = [];
let activeLayer = null;
let pollTimer = null;

// Initialize Leaflet map
const map = L.map("map", { zoomControl: true }).setView([20, 0], 2);

const darkTiles = L.tileLayer(
  "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
  {
    attribution: "&copy; OpenStreetMap &copy; CARTO",
    maxZoom: 20,
  }
).addTo(map);

const satelliteTiles = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {
    attribution: "Tiles &copy; Esri",
    maxZoom: 20,
  }
);

let isSatellite = false;
basemapToggle.addEventListener("click", () => {
  if (isSatellite) {
    map.removeLayer(satelliteTiles);
    darkTiles.addTo(map);
    basemapToggle.textContent = "Switch to Satellite";
  } else {
    map.removeLayer(darkTiles);
    satelliteTiles.addTo(map);
    basemapToggle.textContent = "Switch to Dark Map";
  }
  isSatellite = !isSatellite;
});

function renderCountryOptions(filter = "") {
  const q = filter.trim().toLowerCase();
  const filtered = allCountries.filter((c) =>
    c.name.toLowerCase().includes(q)
  );

  countrySelect.innerHTML = "";
  for (const c of filtered) {
    const opt = document.createElement("option");
    opt.value = c.name;
    opt.textContent = `${c.name} (${c.tiles} tiles)`;
    countrySelect.appendChild(opt);
  }

  if (filtered.length > 0) {
    countrySelect.selectedIndex = 0;
    updateTileInfo();
    startBtn.disabled = false;
  } else {
    tileInfo.textContent = "No matching regions found.";
    startBtn.disabled = true;
  }
}

function updateTileInfo() {
  const selected = allCountries.find((c) => c.name === countrySelect.value);
  if (selected) {
    tileInfo.textContent = `${selected.name}: ${selected.tiles} dataset tile(s) available.`;
  }
}

countrySearch.addEventListener("input", (e) => {
  renderCountryOptions(e.target.value);
});

countrySelect.addEventListener("change", updateTileInfo);

async function loadCountries() {
  try {
    const res = await fetch("/api/countries");
    const data = await res.json();
    allCountries = data.countries || [];
    renderCountryOptions();
  } catch (err) {
    tileInfo.textContent = "Failed to load countries from Microsoft dataset.";
  }
}

startBtn.addEventListener("click", async () => {
  const country = countrySelect.value;
  if (!country) return;

  const maxTilesVal = maxTilesInput.value.trim();
  const payload = {
    country,
    output_format: formatSelect.value,
    max_tiles: maxTilesVal ? parseInt(maxTilesVal, 10) : null,
  };

  startBtn.disabled = true;
  statusPanel.classList.remove("hidden");
  resultActions.classList.add("hidden");
  statusBadge.className = "badge";
  statusBadge.textContent = "Queued";
  statusPct.textContent = "0%";
  progressBar.style.width = "0%";
  logBox.innerHTML = "Starting extraction...";

  try {
    const res = await fetch("/api/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    pollJob(data.job_id);
  } catch (err) {
    statusBadge.className = "badge failed";
    statusBadge.textContent = "Error";
    logBox.textContent = `Request failed: ${err}`;
    startBtn.disabled = false;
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
      logBox.innerHTML = (job.logs || []).map((l) => `<div>${l}</div>`).join("");
      logBox.scrollTop = logBox.scrollHeight;

      if (job.status === "completed") {
        clearInterval(pollTimer);
        statusBadge.className = "badge completed";
        startBtn.disabled = false;

        resultStats.textContent = `Extracted ${job.result.feature_count.toLocaleString()} footprints from ${job.result.tile_count} tile(s).`;
        downloadBtn.href = `/api/jobs/${jobId}/download`;
        resultActions.classList.remove("hidden");

        loadPreviewOnMap(jobId);
      } else if (job.status === "failed") {
        clearInterval(pollTimer);
        statusBadge.className = "badge failed";
        startBtn.disabled = false;
      }
    } catch (err) {
      clearInterval(pollTimer);
      startBtn.disabled = false;
    }
  }, 1000);
}

async function loadPreviewOnMap(jobId) {
  try {
    const res = await fetch(`/api/jobs/${jobId}/preview`);
    const geojson = await res.json();

    if (activeLayer) {
      map.removeLayer(activeLayer);
    }

    activeLayer = L.geoJSON(geojson, {
      style: {
        color: "#38bdf8",
        weight: 1.5,
        fillColor: "#38bdf8",
        fillOpacity: 0.35,
      },
      onEachFeature: (feature, layer) => {
        if (feature.properties) {
          const props = Object.entries(feature.properties)
            .map(([k, v]) => `<b>${k}:</b> ${v}`)
            .join("<br>");
          if (props) layer.bindPopup(props);
        }
      },
    }).addTo(map);

    if (activeLayer.getBounds().isValid()) {
      map.fitBounds(activeLayer.getBounds(), { padding: [30, 30] });
    }
  } catch (err) {
    console.error("Failed to load preview:", err);
  }
}

loadCountries();
