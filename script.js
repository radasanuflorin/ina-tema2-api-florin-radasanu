// ===== TV Explorer – integrare TVMaze API =====
const API_BASE = "https://api.tvmaze.com";
const MAX_SHOW_ID = 240;

/**
 * Face cererea către API și întoarce obiectul JSON.
 * @param {string} url
 */
async function fetchJson(url) {
  console.log("[API] Pornire cerere către:", url);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Serverul a răspuns cu status ${response.status}`);
  }
  const data = await response.json();
  console.log("[API] Date primite cu succes:", data);
  return data;
}

async function loadRandomShow() {
  const id = Math.floor(Math.random() * MAX_SHOW_ID) + 1;
  try {
    await fetchJson(`${API_BASE}/shows/${id}`);
  } catch (error) {
    console.error("[API] Eroare la preluare:", error);
  }
}

loadRandomShow();
