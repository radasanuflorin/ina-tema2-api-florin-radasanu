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
    throw new Error(`Serverul a răspuns cu status ${response.status}`);
  }
  const data = await response.json();
  console.log("[API] Date primite cu succes:", data);
  return data;
}

// ----- Randare în DOM -----
function renderShow(show) {
  currentShow = show;

  el.name.textContent = show.name;
  el.summary.textContent = show.summary;
  el.image.src = show.image.medium;
  el.image.alt = `Poster pentru serialul ${show.name}`;

  el.status.textContent = show.status;
  el.status.className = "badge " + show.status.toLowerCase();

  el.id.textContent = show.id;
  el.language.textContent = show.language;
  el.genres.textContent = show.genres.join(", ");
  el.premiered.textContent = show.premiered;
  el.network.textContent = show.network.name;
  el.rating.textContent = show.rating.average + " / 10";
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
  }
  setLoading(false);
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
