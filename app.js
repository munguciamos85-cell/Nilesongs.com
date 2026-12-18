// NileSongs.com Application Logic (Button-Phone + Smartphone Compatible)
const SUPABASE_URL = "https://tlzeknoyuqybptybepjd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_kNgELL8nUaLWCwBP-XwfCQ_6zf-6jow";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let allTracks = [];
let currentUser = null;
let currentView = "home";
let activeRegion = "All";
let activeDistrict = "All";
let activeGenre = "All";
let searchQuery = "";
let playlist = [];
let currentTrackIndex = -1;

// 1. Cover Art Resolver (Matches your exact uploaded .jpg filenames)
function getCoverArt(song) {
  if (song.cover_url) return song.cover_url;
  const genre = (song.genre || "").toLowerCase();
  if (genre.includes("afro")) return "cover-afrobeat.jpg";
  if (genre.includes("amapiano")) return "cover-amapiano.jpg";
  if (genre.includes("dancehall")) return "cover-dancehall.jpg";
  if (genre.includes("dj") || genre.includes("mix")) return "cover-dj mix.jpg";
  if (genre.includes("gospel") || genre.includes("worship")) return "cover-gospel.jpg";
  if (genre.includes("hip")) return "cover-hiphop.jpg";
  return "cover-default.jpg";
}

// 2. Initialize App
document.addEventListener("DOMContentLoaded", async () => {
  initTheme();
  initNavigation();
  initFilters();
  initPlayerControls();
  initAdminAuth();
  await checkSession();
  await fetchTracks();
});

// 3. Light / Dark Mode
function initTheme() {
  const saved = localStorage.getItem("nilesongs_theme");
  if (saved === "light") document.body.classList.add("light-mode");
  document.getElementById("themeToggle").addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
    localStorage.setItem(
      "nilesongs_theme",
      document.body.classList.contains("light-mode") ? "light" : "dark"
    );
  });
}

// 4. SPA Page Navigation (Home, Music, Videos, Artists, Charts, About, Contact, Terms, Privacy)
function initNavigation() {
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const target = el.getAttribute("data-nav");
      switchView(target);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  if (window.location.hash) {
    const hashView = window.location.hash.replace("#", "");
    if (document.getElementById(`view-${hashView}`)) {
      switchView(hashView);
    }
  }
}

function switchView(viewName) {
  currentView = viewName;
  document.querySelectorAll(".page-view").forEach((v) => v.classList.remove("active"));
  const targetView = document.getElementById(`view-${viewName}`);
  if (targetView) targetView.classList.add("active");

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.getAttribute("data-nav") === viewName);
  });
}

// 5. Region, District, Genre & Search Filters
function initFilters() {
  const searchInput = document.getElementById("searchInput");
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderAllViews();
  });

  document.getElementById("clearFiltersBtn").addEventListener("click", () => {
    searchQuery = "";
    activeRegion = "All";
    activeDistrict = "All";
    activeGenre = "All";
    searchInput.value = "";
    updateActiveChips("#regionChips", "data-region", "All");
    updateActiveChips("#districtChips", "data-district", "All");
    updateActiveChips("#genreChips", "data-genre", "All");
    renderAllViews();
  });

  document.querySelectorAll("#regionChips .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeRegion = btn.getAttribute("data-region");
      updateActiveChips("#regionChips", "data-region", activeRegion);
      renderAllViews();
    });
  });

  document.querySelectorAll("#districtChips .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeDistrict = btn.getAttribute("data-district");
      updateActiveChips("#districtChips", "data-district", activeDistrict);
      renderAllViews();
    });
  });

  document.querySelectorAll("#genreChips .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeGenre = btn.getAttribute("data-genre");
      updateActiveChips("#genreChips", "data-genre", activeGenre);
      renderAllViews();
    });
  });
}

function updateActiveChips(containerSelector, attr, val) {
  document.querySelectorAll(`${containerSelector} .chip`).forEach((c) => {
    c.classList.toggle("active", c.getAttribute(attr) === val);
  });
}

// 6. Load Tracks from Supabase
async function fetchTracks() {
  const banner = document.getElementById("statusBanner");
  try {
    const { data, error } = await supabaseClient
      .from("tracks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    allTracks = data || [];
    banner.textContent = `Showing ${allTracks.length} track(s) on NileSongs.com • Direct MP3, MP4 & 3GP downloads ready.`;
    renderAllViews();
  } catch (err) {
    banner.textContent = "Could not load tracks right now. Please check your internet connection.";
    console.error(err);
  }
}

function getFilteredTracks() {
  return allTracks.filter((t) => {
    const matchRegion = activeRegion === "All" || (t.region || "") === activeRegion;
    const matchDistrict = activeDistrict === "All" || (t.district || "") === activeDistrict;
    const matchGenre = activeGenre === "All" || (t.genre || "") === activeGenre;
    const q = searchQuery;
    const matchQuery =
      !q ||
      (t.title || "").toLowerCase().includes(q) ||
      (t.artist || "").toLowerCase().includes(q) ||
      (t.genre || "").toLowerCase().includes(q) ||
      (t.region || "").toLowerCase().includes(q) ||
      (t.district || "").toLowerCase().includes(q);
    return matchRegion && matchDistrict && matchGenre && matchQuery;
  });
}

// 7. Render All Sections
function renderAllViews() {
  const filtered = getFilteredTracks();
  const audioTracks = filtered.filter((t) => (t.media_type || "audio") === "audio");
  const videoTracks = filtered.filter((t) => t.media_type === "video");
  const trendingTracks = [...filtered].sort((a, b) => (b.downloads || 0) - (a.downloads || 0));

  playlist = audioTracks;

  // Home Sections
  renderTrackList("trendingGrid", trendingTracks.slice(0, 6));
  renderTrackList("latestReleasesGrid", audioTracks.slice(0, 8));
  renderTrackList("latestVideosGrid", videoTracks.slice(0, 4));
  renderArtists("featuredArtistsGrid", filtered, 6);

  // Full Pages
  renderTrackList("allMusicGrid", audioTracks);
  document.getElementById("musicCountBadge").textContent = `${audioTracks.length} Songs`;

  renderTrackList("allVideosGrid", videoTracks);
  document.getElementById("videoCountBadge").textContent = `${videoTracks.length} Videos`;

  renderArtists("allArtistsGrid", filtered, 100);
  renderCharts("chartsList", trendingTracks.slice(0, 20));

  // Admin-Only Delete & Manage List
  renderAdminTracksList();
}

function renderTrackList(containerId, tracks) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!tracks.length) {
    container.innerHTML = `<p class="small-note">No tracks found matching your current filter.</p>`;
    return;
  }

  container.innerHTML = tracks
    .map((track) => {
      const cover = getCoverArt(track);
      const isVideo = track.media_type === "video";
      const safeFilename = `${track.artist} - ${track.title} (NileSongs.com).${isVideo ? "mp4" : "mp3"}`;
      const nativeDownloadUrl = `${track.audio_url}${track.audio_url.includes("?") ? "&" : "?"}download=${encodeURIComponent(safeFilename)}`;

      return `
        <article class="track-card">
          <div class="track-top">
            <img src="${cover}" alt="${escapeHtml(track.title)}" class="track-cover" loading="lazy" />
            <div class="track-info">
              <h3 class="track-title">${escapeHtml(track.title)}</h3>
              <div class="track-artist">${escapeHtml(track.artist)}</div>
              <div class="track-badges">
                <span class="tag">${escapeHtml(track.genre || "Music")}</span>
                <span class="tag">${escapeHtml(track.region || "West Nile")}${track.district ? " • " + escapeHtml(track.district) : ""}</span>
                <span class="tag">⬇ ${track.downloads || 0}</span>
              </div>
            </div>
          </div>
          <div class="track-actions">
            ${
              isVideo
                ? `<a href="${track.audio_url}" target="_blank" rel="noopener" class="btn btn-cyan btn-sm">▶ Watch MP4</a>`
                : `<button type="button" class="btn btn-cyan btn-sm" onclick="playTrackById('${track.id}')">▶ Play</button>`
            }
            <a href="${nativeDownloadUrl}" download="${escapeHtml(safeFilename)}" class="btn btn-gold btn-sm" onclick="handleSmartDownload(event, '${track.id}')">
              ⬇ ${isVideo ? "MP4" : "MP3"}
            </a>
            ${
              track.video_3gp_url
                ? `<a href="${track.video_3gp_url}?download=video.3gp" download class="btn btn-outline btn-sm" onclick="incrementDownload('${track.id}')">⬇ 3GP</a>`
                : ""
            }
            <button type="button" class="btn btn-whatsapp btn-sm" onclick="shareTrack('${track.id}')">📤 Share</button>
          </div>
        </article>
      `;
    })
    .join("");
}

// Render Admin-Only Track Manager (Delete lives strictly inside Admin Panel)
function renderAdminTracksList() {
  const adminContainer = document.getElementById("adminTracksList");
  if (!adminContainer) return;

  if (!currentUser) {
    adminContainer.innerHTML = "";
    return;
  }

  if (!allTracks.length) {
    adminContainer.innerHTML = `<p class="small-note">No tracks uploaded yet.</p>`;
    return;
  }

  adminContainer.innerHTML = allTracks
    .map(
      (track) => `
