// Every call to the backend goes through this file.
// Errors are thrown as Error objects whose message comes from the API's { "error": "..." }.

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new Error(`Cannot reach the API at ${API_URL}. Is the backend running?`);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? `Request failed with status ${response.status}`);
  }
  return data;
}

function sendJson(method, path, body) {
  return request(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function listFarms(crop) {
  const query = crop ? `?crop=${encodeURIComponent(crop)}` : "";
  return request(`/farms${query}`);
}

export function getFarm(farmId) {
  return request(`/farms/${farmId}`);
}

export function createFarm(farm) {
  return sendJson("POST", "/farms", farm);
}

export function listReadings(farmId) {
  return request(`/farms/${farmId}/readings`);
}

export function addReading(farmId, reading) {
  return sendJson("POST", `/farms/${farmId}/readings`, reading);
}

export function uploadReadingsCsv(farmId, file) {
  const formData = new FormData();
  formData.append("file", file);
  return request(`/farms/${farmId}/readings/upload`, { method: "POST", body: formData });
}

export function getSummary(farmId) {
  return request(`/farms/${farmId}/summary`);
}
