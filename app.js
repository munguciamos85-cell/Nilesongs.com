const SUPABASE_URL = "https://tlzeknoyuqybptybepjd.supabase.co";
sb_publishable_kNgELL8nUaLWCwBP-XwfCQ_6zf-6jow
const STORAGE_BUCKET = "media";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let allTracks = [];
let allNews = [];
let currentGenre = "all";
let currentPlaylist = [];
let currentTrackIndex = -1;

// Genre fallback covers in root folder
const GENRE_COVERS = {
  Afrobeat: "cover-afrobeat.jpg",
  Gospel: "cover-gospel.jpg",
  "Hip-Hop": "cover-hiphop.jpg",
  Dancehall: "cover-default.jpg",
  Amapiano: "cover-default.jpg",
  "DJ Mix": "cover-default.jpg"
};

function getCover(track) {
  if (track.cover_url) return track.cover_url;
  return GENRE_COVERS[track.genre] || "cover-default.jpg";
}

function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

// Theme toggle
function toggleTheme() {
  document.body.classList.toggle("light-mode");
  localStorage.setItem("ns_theme", document.body.classList.contains("light-mode") ? "light" : "dark");
}

if (localStorage.getItem("ns_theme") === "light") {
  document.body.classList.add("light-mode");
}

// Section Navigation
function showSection(name) {
  document.querySelectorAll(".page-section").forEach((s) => s.classList.remove("active"));
  const target = document.getElementById(`sec-${name}`);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.target === name);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Initial Data Load
async function initSite() {
  await Promise.all([loadTracks(), loadNews()]);
  checkAdminSession();
}

async function loadTracks() {
  const { data, error } = await db
    .from("tracks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Tracks error:", error.message);
    return;
  }
  allTracks = data || [];
  renderSpotlights();
  renderAllViews();
}

async function loadNews() {
  const { data, error } = await db
    .from("news_posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("News error:", error.message);
    return;
  }
  allNews = data || [];
  renderNews();
}

// 1. Song of the Day & Song of the Week
function renderSpotlights() {
  const audioTracks = allTracks.filter((t) => (t.media_type || "audio") === "audio");
  const sotd = audioTracks.find((t) => t.is_song_of_day) || audioTracks[0];
  const sotw = audioTracks.find((t) => t.is_song_of_week) || audioTracks[1] || audioTracks[0];

  document.getElementById("songOfDayContent").innerHTML = sotd
    ? buildSpotlightHtml(sotd)
    : "<p class='muted'>No track selected yet.</p>";

  document.getElementById("songOfWeekContent").innerHTML = sotw
    ? buildSpotlightHtml(sotw)
    : "<p class='muted'>No weekly track selected yet.</p>";
}

function buildSpotlightHtml(track) {
  const dlUrl = `${track.file_url}?download=${encodeURIComponent(track.artist + " - " + track.title)}.mp3`;
  return `
    <div class="spotlight-inner">
      <img src="${escapeHtml(getCover(track))}" alt="${escapeHtml(track.title)}" />
      <div style="flex:1;min-width:0;">
        <div class="track-title">${escapeHtml(track.title)}</div>
        <div class="track-artist" onclick="openArtistProfile('${escapeHtml(track.artist)}')">${escapeHtml(track.artist)}</div>
        <div class="track-sub">${escapeHtml(track.genre || "Music")} • ${track.downloads || 0} downloads</div>
        <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn-sm" onclick="playTrackById('${track.id}')">Play</button>
          <a class="btn-dl" href="${dlUrl}" download onclick="incrementDownload('${track.id}')">Download MP3</a>
          ${track.lyrics ? `<button class="btn-sm" onclick="openLyricsModal('${track.id}')">Lyrics</button>` : ""}
        </div>
      </div>
    </div>
  `;
}

// 2. Filtering & Search
function filterGenre(genre, btn) {
  currentGenre = genre;
  document.querySelectorAll(".genre-pills .pill").forEach((p) => p.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderAllViews();
}

function handleSearch() {
  renderAllViews();
}

function getFilteredTracks() {
  const q = (document.getElementById("globalSearch")?.value || "").toLowerCase().trim();
  const region = document.getElementById("regionFilter")?.value || "all";

  return allTracks.filter((t) => {
    const matchGenre = currentGenre === "all" || (t.genre || "").toLowerCase() === currentGenre.toLowerCase();
    const matchRegion = region === "all" || (t.region || "").toLowerCase().includes(region.toLowerCase());
    const matchQuery =
      !q ||
      (t.title || "").toLowerCase().includes(q) ||
      (t.artist || "").toLowerCase().includes(q) ||
      (t.lyrics || "").toLowerCase().includes(q) ||
      (t.album_name || "").toLowerCase().includes(q) ||
      (t.playlist_tag || "").toLowerCase().includes(q);
    return matchGenre && matchRegion && matchQuery;
  });
}

function renderAllViews() {
  const filtered = getFilteredTracks();
  const audios = filtered.filter((t) => (t.media_type || "audio") === "audio");
  const videos = filtered.filter((t) => t.media_type === "video");

  renderTrackList("homeTracksList", audios.slice(0, 12));
  renderTrackList("allMusicList", audios);
  renderCharts("top10");
  renderAlbumsAndPlaylists();
  renderLyricsDirectory();
  renderVideos(videos);
  renderArtists();
}

function renderTrackList(containerId, list, showRank = false) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!list.length) {
    el.innerHTML = "<p class='muted'>No tracks found matching your filter.</p>";
    return;
  }

  el.innerHTML = list.map((t, idx) => {
    const ext = t.file_url?.toLowerCase().endsWith(".3gp") ? "3gp" : "mp3";
    const dlHref = `${t.file_url}?download=${encodeURIComponent(t.artist + " - " + t.title)}.${ext}`;
    return `
      <div class="track-item">
        <div class="track-left">
          ${showRank ? `<span class="rank-num">#${idx + 1}</span>` : ""}
          <img class="track-cover" src="${escapeHtml(getCover(t))}" alt="" loading="lazy" />
          <div class="track-meta">
            <div class="track-title">${escapeHtml(t.title)}</div>
            <div class="track-artist" onclick="openArtistProfile('${escapeHtml(t.artist)}')">${escapeHtml(t.artist)}</div>
            <div class="track-sub">${escapeHtml(t.genre || "Afrobeat")} • ${escapeHtml(t.region || "Uganda")} • ${t.downloads || 0} DLs</div>
          </div>
        </div>
        <div class="track-actions">
          <button class="btn-sm" onclick="playTrackById('${t.id}')">Play</button>
          ${t.lyrics ? `<button class="btn-sm" onclick="openLyricsModal('${t.id}')">Lyrics</button>` : ""}
          <a class="btn-dl" href="${dlHref}" download onclick="incrementDownload('${t.id}')">Download</a>
        </div>
      </div>
    `;
  }).join("");
}

// 3. Automated Top 10 / Top 100 Charts
function renderCharts(mode, btn) {
  if (btn) {
    document.querySelectorAll(".chart-tabs .pill").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
  }
  const ranked = [...allTracks]
    .filter((t) => (t.media_type || "audio") === "audio")
    .sort((a, b) => (b.downloads || 0) - (a.downloads || 0));

  const limit = mode === "top100" ? 100 : 10;
  renderTrackList("chartsList", ranked.slice(0, limit), true);
}

// 4. Albums, EPs & Curated Playlists
function renderAlbumsAndPlaylists() {
  const groups = {};
  allTracks.forEach((t) => {
    const groupName = t.album_name || t.playlist_tag || (t.genre === "DJ Mix" ? "Nonstop DJ Mixes" : null);
    if (!groupName) return;
    if (!groups[groupName]) {
      groups[groupName] = {
        name: groupName,
        type: t.album_name ? "Album / EP" : "Curated Playlist",
        cover: getCover(t),
        tracks: []
      };
    }
    groups[groupName].tracks.push(t);
  });

  const groupArr = Object.values(groups);
  const renderCards = (items) => {
    if (!items.length) return "<p class='muted'>No albums or playlists grouped yet.</p>";
    return items.map((g) => `
      <div class="media-card">
        <img src="${escapeHtml(g.cover)}" alt="${escapeHtml(g.name)}" loading="lazy" />
        <div class="media-card-body">
          <span class="badge badge-green">${g.type}</span>
          <div class="media-card-title">${escapeHtml(g.name)}</div>
          <div class="track-sub">${g.tracks.length} Track(s)</div>
          <button class="btn-primary" onclick="openAlbumDetail('${escapeHtml(g.name)}')">Open Tracklist</button>
        </div>
      </div>
    `).join("");
  };

  const homeGrid = document.getElementById("homeAlbumsGrid");
  const fullGrid = document.getElementById("albumsFullGrid");
  if (homeGrid) homeGrid.innerHTML = renderCards(groupArr.slice(0, 4));
  if (fullGrid) fullGrid.innerHTML = renderCards(groupArr);
}

function openAlbumDetail(groupName) {
  showSection("albums");
  const tracks = allTracks.filter(
    (t) => t.album_name === groupName || t.playlist_tag === groupName || (groupName === "Nonstop DJ Mixes" && t.genre === "DJ Mix")
  );
  const box = document.getElementById("albumDetailBox");
  box.classList.remove("hidden");
  box.innerHTML = `
    <div class="modal-head">
      <h3>${escapeHtml(groupName)} (${tracks.length} Tracks)</h3>
      <button class="btn-sm" onclick="document.getElementById('albumDetailBox').classList.add('hidden')">Close</button>
    </div>
    <div id="albumTracksInner" class="track-list"></div>
  `;
  renderTrackList("albumTracksInner", tracks, true);
  box.scrollIntoView({ behavior: "smooth" });
}

// 5. Lyrics Directory & Reader Modal
function renderLyricsDirectory() {
  const withLyrics = allTracks.filter((t) => t.lyrics && t.lyrics.trim().length > 0);
