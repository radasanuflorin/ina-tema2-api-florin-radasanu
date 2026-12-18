// ===== TV Explorer – integrare TVMaze API =====
const API_BASE = "https://api.tvmaze.com";
const MAX_SHOW_ID = 240;
const FAV_KEY = "tvExplorer.favorites";
const THEME_KEY = "tvExplorer.theme";

// ----- Referințe DOM -----
const el = {
  searchInput: document.getElementById("search-input"),
  searchBtn: document.getElementById("search-btn"),
  randomBtn: document.getElementById("random-btn"),
  themeToggle: document.getElementById("theme-toggle"),
  loading: document.getElementById("loading"),
  error: document.getElementById("error"),
  card: document.getElementById("show-card"),
  image: document.getElementById("show-image"),
  status: document.getElementById("show-status"),
  name: document.getElementById("show-name"),
  summary: document.getElementById("show-summary"),
  id: document.getElementById("show-id"),
  language: document.getElementById("show-language"),
  genres: document.getElementById("show-genres"),
  premiered: document.getElementById("show-premiered"),
  network: document.getElementById("show-network"),
  rating: document.getElementById("show-rating"),
  link: document.getElementById("show-link"),
  favBtn: document.getElementById("fav-btn"),
  favList: document.getElementById("fav-list"),
  favEmpty: document.getElementById("fav-empty"),
};

let currentShow = null;

/**
 * Face cererea către API și întoarce obiectul JSON.
 * @param {string} url
 */
async function fetchJson(url) {
  console.log("[API] Pornire cerere către:", url);
  const response = await fetch(url);
  if (!response.ok) {
    if (response.status === 404) throw new Error("Nu am găsit niciun serial (404).");
    throw new Error(`Serverul a răspuns cu status ${response.status}`);
  }
  const data = await response.json();
  console.log("[API] Date primite cu succes:", data);
  return data;
}

// ----- Utilitare pentru date lipsă -----
const PLACEHOLDER_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="210" height="295" viewBox="0 0 210 295">' +
      '<rect width="210" height="295" fill="#dee2e6"/>' +
      '<text x="105" y="150" font-size="56" text-anchor="middle">📺</text>' +
      '<text x="105" y="200" font-size="14" text-anchor="middle" fill="#495057">Fără poster</text></svg>'
  );

/** TVMaze trimite descrierea ca HTML (<p><b>...</b></p>); păstrăm doar textul. */
function stripHtml(html) {
  if (!html) return "Acest serial nu are o descriere disponibilă.";
  return new DOMParser().parseFromString(html, "text/html").body.textContent.trim();
}

/** Serialele de streaming au `network: null` și datele în `webChannel`. */
function getChannelName(show) {
  return show.network?.name || show.webChannel?.name || "Necunoscut";
}

function getStatusClass(status) {
  if (status === "Running") return "running";
  if (status === "Ended") return "ended";
  if (status === "In Development" || status === "To Be Determined") return "upcoming";
  return "";
}

// ----- Randare în DOM -----
function renderShow(show) {
  currentShow = show;

  el.name.textContent = show.name;
  el.summary.textContent = stripHtml(show.summary);
  el.image.src = show.image?.medium || PLACEHOLDER_IMG;
  el.image.alt = `Poster pentru serialul ${show.name}`;

  el.status.textContent = show.status || "Necunoscut";
  el.status.className = "badge " + getStatusClass(show.status);

  el.id.textContent = show.id;
  el.language.textContent = show.language || "-";
  el.genres.textContent = show.genres?.length ? show.genres.join(", ") : "-";
  el.premiered.textContent = show.premiered
    ? new Date(show.premiered).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" })
    : "-";
  el.network.textContent = getChannelName(show);
  el.rating.textContent = show.rating?.average != null ? `${show.rating.average} / 10` : "Fără rating";
  el.link.href = show.url;

  updateFavButton();
  el.card.classList.remove("hidden");
}

// ----- Stări UI: Loading și Eroare -----
function setLoading(isLoading) {
  el.loading.classList.toggle("hidden", !isLoading);
  el.searchBtn.disabled = isLoading;
  el.randomBtn.disabled = isLoading;
}

function showError(message) {
  el.error.textContent = "⚠️ " + message;
  el.error.classList.remove("hidden");
}

function clearError() {
  el.error.textContent = "";
  el.error.classList.add("hidden");
}

/**
 * Încarcă un serial de la URL-ul dat, gestionând Loading și erorile.
 * @param {string} url
 */
async function loadShow(url) {
  clearError();
  setLoading(true);
  try {
    const show = await fetchJson(url);
    renderShow(show);
  } catch (error) {
    console.error("[API] Eroare la preluare:", error);
    showError(`Nu am putut încărca datele. ${error.message}`);
  } finally {
    // Se execută și la succes, și la eroare: butoanele nu rămân blocate.
    setLoading(false);
  }
}

// ----- Acțiuni utilizator -----
function loadRandomShow() {
  const id = Math.floor(Math.random() * MAX_SHOW_ID) + 1;
  loadShow(`${API_BASE}/shows/${id}`);
}

function searchShow() {
  const query = el.searchInput.value.trim();
  if (!query) {
    showError("Scrie numele unui serial înainte să cauți.");
    return;
  }
  loadShow(`${API_BASE}/singlesearch/shows?q=${encodeURIComponent(query)}`);
}

function loadShowById(id) {
  loadShow(`${API_BASE}/shows/${id}`);
}

// ----- Bonus: favorite în localStorage -----
function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
  } catch {
    return [];
  }
}

function saveFavorites(favs) {
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));
}

function isFavorite(id) {
  return getFavorites().some((f) => f.id === id);
}

function toggleFavorite() {
  if (!currentShow) return;
  let favs = getFavorites();
  if (isFavorite(currentShow.id)) {
    favs = favs.filter((f) => f.id !== currentShow.id);
  } else {
    favs.push({ id: currentShow.id, name: currentShow.name });
  }
  saveFavorites(favs);
  updateFavButton();
  renderFavorites();
}

function updateFavButton() {
  if (!currentShow) return;
  el.favBtn.textContent = isFavorite(currentShow.id) ? "★ Scoate din favorite" : "☆ Adaugă la favorite";
}

function renderFavorites() {
  const favs = getFavorites();
  el.favList.innerHTML = "";
  el.favEmpty.classList.toggle("hidden", favs.length > 0);

  favs.forEach((fav) => {
    const li = document.createElement("li");

    const nameBtn = document.createElement("button");
    nameBtn.className = "fav-name";
    nameBtn.textContent = fav.name;
    nameBtn.addEventListener("click", () => loadShowById(fav.id));

    const removeBtn = document.createElement("button");
    removeBtn.className = "fav-remove";
    removeBtn.textContent = "✕";
    removeBtn.title = "Șterge din favorite";
    removeBtn.addEventListener("click", () => {
      saveFavorites(getFavorites().filter((f) => f.id !== fav.id));
      renderFavorites();
      updateFavButton();
    });

    li.append(nameBtn, removeBtn);
    el.favList.appendChild(li);
  });
}

// ----- Bonus: temă Dark/Light persistentă -----
function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  el.themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
}

function toggleTheme() {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
}

// ----- Evenimente -----
el.randomBtn.addEventListener("click", loadRandomShow);
el.searchBtn.addEventListener("click", searchShow);
el.searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchShow();
});
el.favBtn.addEventListener("click", toggleFavorite);
el.themeToggle.addEventListener("click", toggleTheme);

// ----- Pornire -----
applyTheme(localStorage.getItem(THEME_KEY) || "light");
renderFavorites();
loadRandomShow();
