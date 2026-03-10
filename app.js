const csvInput = document.getElementById('csvFile');
const renderBtn = document.getElementById('renderBtn');
const clearBtn = document.getElementById('clearBtn');
const geocoderUrlInput = document.getElementById('geocoderUrl');
const tileUrlInput = document.getElementById('tileUrl');
const statusEl = document.getElementById('status');

const map = L.map('map').setView([51.1657, 10.4515], 6);
let tileLayer = null;

function setupTileLayer() {
  if (tileLayer) {
    map.removeLayer(tileLayer);
    tileLayer = null;
  }

  const tileUrl = tileUrlInput.value.trim();
  if (!tileUrl) {
    setStatus('Kein Tile-Server gesetzt. Punkte werden ohne Hintergrundkarte angezeigt.');
    return;
  }

  tileLayer = L.tileLayer(tileUrl, {
    maxZoom: 19,
    attribution: 'Lokaler Tile-Server',
  }).addTo(map);
}

const markers = L.layerGroup().addTo(map);
let parsedRows = [];

function setStatus(message, type = 'info') {
  statusEl.textContent = message;
  statusEl.className = type;
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!lines.length) return [];

  const delimiter = lines[0].includes(';') ? ';' : ',';
  const headers = lines[0].split(delimiter).map((h) => h.trim().toLowerCase());

  return lines.slice(1).map((line) => {
    const values = line.split(delimiter).map((v) => v.trim());
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] ?? '';
    });
    return row;
  });
}

function toAddress(row) {
  if (row.adresse) return row.adresse;
  return [row.strasse, row.hausnummer, row.plz, row.ort].filter(Boolean).join(' ').trim();
}

async function geocodeLocal(address) {
  const base = geocoderUrlInput.value.trim();
  if (!base) return null;

  const url = new URL(base);
  url.searchParams.set('q', address);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '1');

  const response = await fetch(url.toString());
  if (!response.ok) return null;

  const data = await response.json();
  if (!Array.isArray(data) || !data.length) return null;

  return {
    lat: Number.parseFloat(data[0].lat),
    lon: Number.parseFloat(data[0].lon),
  };
}

async function resolveRow(row) {
  const name = row.name || row.schueler || row.schüler || 'Unbekannt';

  const lat = Number.parseFloat(row.lat);
  const lon = Number.parseFloat(row.lon);
  if (Number.isFinite(lat) && Number.isFinite(lon)) {
    return { name, lat, lon, source: 'Koordinaten aus CSV' };
  }

  const address = toAddress(row);
  if (!address) return null;

  const geo = await geocodeLocal(address);
  if (!geo) return null;

  return { name, lat: geo.lat, lon: geo.lon, source: 'Lokaler Geocoder' };
}

async function renderPoints() {
  if (!parsedRows.length) {
    setStatus('Bitte zuerst eine CSV-Datei laden.', 'error');
    return;
  }

  markers.clearLayers();
  setStatus('Verarbeite Datensätze ...');

  const resolved = [];
  for (const row of parsedRows) {
    const point = await resolveRow(row);
    if (point) resolved.push(point);
  }

  if (!resolved.length) {
    setStatus('Keine gültigen Punkte gefunden. Prüfe CSV, Geocoder oder lat/lon.', 'error');
    return;
  }

  const bounds = [];
  resolved.forEach((point) => {
    const marker = L.marker([point.lat, point.lon]);
    marker.bindPopup(`<strong>${point.name}</strong><br/>Quelle: ${point.source}`);
    marker.addTo(markers);
    bounds.push([point.lat, point.lon]);
  });

  map.fitBounds(bounds, { padding: [24, 24] });
  setStatus(`${resolved.length} Datenpunkte erfolgreich angezeigt.`, 'success');
}

csvInput.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    parsedRows = parseCsv(text);
    setStatus(`${parsedRows.length} Zeilen geladen.`, 'success');
  } catch {
    parsedRows = [];
    setStatus('CSV konnte nicht gelesen werden.', 'error');
  }
});

tileUrlInput.addEventListener('change', setupTileLayer);
renderBtn.addEventListener('click', () => renderPoints().catch(() => setStatus('Fehler beim Verarbeiten der Daten.', 'error')));
clearBtn.addEventListener('click', () => {
  markers.clearLayers();
  setStatus('Karte geleert.');
});

setupTileLayer();
