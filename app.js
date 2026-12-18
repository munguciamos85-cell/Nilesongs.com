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
    initEventsUploader();
  await fetchEvents();
  renderNewSongs();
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
      const shareText = encodeURIComponent(
        `Download "${track.title}" by ${track.artist} (${track.genre}) on NileSongs.com: ${window.location.origin}`
      );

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
                            ⬇ Download ${isVideo ? "MP4" : "MP3"}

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
function renderAdminTracksList() {
  const box = document.getElementById("adminTracksList");
  if (!box) return;
  if (!currentUser) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML = allTracks
    .map(
      (t) => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px;border-radius:8px;background:rgba(255,255,255,0.06);">
        <div>
          <strong>${escapeHtml(t.title)}</strong>
          <div style="font-size:0.8rem;opacity:0.8;">${escapeHtml(t.artist)} • ${t.media_type === "video" ? "Video" : "Audio"}</div>
        </div>
        <button type="button" class="btn btn-danger btn-sm" onclick="deleteTrack('${t.id}')">Delete</button>
      </div>`
    )
    .join("");
}

window.shareTrack = async function (trackId) {
  const t = allTracks.find((x) => String(x.id) === String(trackId));
  if (!t) return;
  const shareUrl = window.location.origin + window.location.pathname;
  const shareTitle = `${t.title} - ${t.artist} | NileSongs.com`;
  const shareText = `Listen & Download "${t.title}" by ${t.artist} on NileSongs.com!`;

  if (navigator.share) {
    try {
      await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }

  const msg = encodeURIComponent(`${shareText}\n${shareUrl}`);
  window.open(`https://wa.me{msg}`, "_blank", "noopener");
};


function renderArtists(containerId, tracks, limit) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const map = new Map();
  tracks.forEach((t) => {
    const name = (t.artist || "Unknown Artist").trim();
    if (!map.has(name)) {
      map.set(name, {
        name,
        count: 0,
        region: t.district || t.region || "West Nile",
        cover: getCoverArt(t),
      });
    }
    map.get(name).count += 1;
  });

  const artists = Array.from(map.values()).slice(0, limit);
  const badge = document.getElementById("artistCountBadge");
  if (badge && containerId === "allArtistsGrid") {
    badge.textContent = `${map.size} Artists`;
  }

  if (!artists.length) {
    container.innerHTML = `<p class="small-note">No artists listed yet.</p>`;
    return;
  }

  container.innerHTML = artists
    .map(
      (a) => `
      <div class="artist-card" onclick="filterByArtist('${escapeHtml(a.name)}')">
        <img src="${a.cover}" alt="${escapeHtml(a.name)}" class="artist-avatar" loading="lazy" />
        <span class="artist-name">${escapeHtml(a.name)}</span>
        <span class="artist-meta">${escapeHtml(a.region)} • ${a.count} Track(s)</span>
      </div>
    `
    )
    .join("");
}

function renderCharts(containerId, tracks) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!tracks.length) {
    container.innerHTML = `<p class="small-note">No chart entries yet.</p>`;
    return;
  }

  container.innerHTML = tracks
    .map((t, idx) => {
      const safeFilename = `${t.artist} - ${t.title} (NileSongs.com).mp3`;
      const nativeUrl = `${t.audio_url}${t.audio_url.includes("?") ? "&" : "?"}download=${encodeURIComponent(safeFilename)}`;
      return `
        <div class="chart-row">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="chart-rank">#${idx + 1}</span>
            <img src="${getCoverArt(t)}" alt="${escapeHtml(t.title)}" style="width:44px;height:44px;border-radius:6px;object-fit:cover;" />
            <div>
              <strong>${escapeHtml(t.title)}</strong>
              <div style="font-size:0.82rem;color:var(--cyan);">${escapeHtml(t.artist)} • ${escapeHtml(t.genre)} (${t.downloads || 0} downloads)</div>
            </div>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-cyan btn-sm" onclick="playTrackById('${t.id}')">▶ Play</button>
            <a href="${nativeUrl}" download="${escapeHtml(safeFilename)}" class="btn btn-gold btn-sm" onclick="handleSmartDownload(event, '${t.id}')">⬇ Download</a>
          </div>
        </div>
      `;
    })
    .join("");
}

window.filterByArtist = function (artistName) {
  const input = document.getElementById("searchInput");
  input.value = artistName;
  searchQuery = artistName.toLowerCase();
  switchView("music");
  renderAllViews();
};

// 8. Dual Button-Phone & Smartphone ID3 Cover-Art Download
window.handleSmartDownload = async function (event, trackId) {
  const song = allTracks.find((t) => String(t.id) === String(trackId));
  if (!song) return;

  incrementDownload(trackId);

  // If video or browser lacks ID3Writer/Fetch blob support (button phones), let native <a href> download directly!
  if (song.media_type === "video" || typeof window.ID3Writer === "undefined" || !window.fetch) {
    return;
  }

  event.preventDefault();
  try {
    const coverUrl = getCoverArt(song);
    const [audioRes, coverRes] = await Promise.all([fetch(song.audio_url), fetch(coverUrl)]);
    const audioBuffer = await audioRes.arrayBuffer();
    const coverBuffer = await coverRes.arrayBuffer();

    const writer = new ID3Writer(audioBuffer);
    writer
      .setFrame("TIT2", song.title)
      .setFrame("TPE1", [song.artist])
      .setFrame("TALB", "NileSongs.com | +256776459209")
      .setFrame("APIC", {
        type: 3,
        data: coverBuffer,
        description: "NileSongs.com",
      });
    writer.addTag();

    const blob = writer.getBlob();
    const downloadUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = `${song.artist} - ${song.title} (NileSongs.com).mp3`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(downloadUrl);
  } catch (err) {
    // Fallback to direct file download
    window.location.href = song.audio_url;
  }
};

window.incrementDownload = async function (trackId) {
  const song = allTracks.find((t) => String(t.id) === String(trackId));
  if (!song) return;
  const nextCount = (song.downloads || 0) + 1;
  song.downloads = nextCount;
  await supabaseClient.from("tracks").update({ downloads: nextCount }).eq("id", trackId);
};

// 9. Sticky Audio Player
window.playTrackById = function (trackId) {
  const idx = playlist.findIndex((t) => String(t.id) === String(trackId));
  if (idx === -1) return;
  currentTrackIndex = idx;
  loadAndPlay(playlist[idx]);
};

function loadAndPlay(song) {
  const player = document.getElementById("stickyPlayer");
  const audio = document.getElementById("audioElement");
  document.getElementById("playerCover").src = getCoverArt(song);
  document.getElementById("playerTitle").textContent = song.title;
  document.getElementById("playerArtist").textContent = song.artist;
  audio.src = song.audio_url;
  player.classList.remove("hidden");
  audio.play().catch(() => {});
}

function initPlayerControls() {
  const audio = document.getElementById("audioElement");
  document.getElementById("prevTrackBtn").addEventListener("click", () => {
    if (!playlist.length) return;
    currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    loadAndPlay(playlist[currentTrackIndex]);
  });

  document.getElementById("nextTrackBtn").addEventListener("click", () => {
    if (!playlist.length) return;
    currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
    loadAndPlay(playlist[currentTrackIndex]);
  });

  audio.addEventListener("ended", () => {
    if (!playlist.length) return;
    currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
    loadAndPlay(playlist[currentTrackIndex]);
  });

  document.getElementById("closePlayerBtn").addEventListener("click", () => {
    audio.pause();
    document.getElementById("stickyPlayer").classList.add("hidden");
  });
}

// 10. Admin Authentication & Uploader
async function checkSession() {
  const { data } = await supabaseClient.auth.getSession();
  updateAdminUI(data.session?.user || null);
}

function updateAdminUI(user) {
  currentUser = user;
  const loginForm = document.getElementById("adminLoginForm");
  const dashboard = document.getElementById("adminDashboard");
  const badge = document.getElementById("adminUserBadge");

  if (user) {
    loginForm.classList.add("hidden");
    dashboard.classList.remove("hidden");
    document.getElementById("loggedAdminEmail").textContent = user.email;
    badge.textContent = "Admin Active";
  } else {
    loginForm.classList.remove("hidden");
    dashboard.classList.add("hidden");
    badge.textContent = "Signed Out";
  }
  renderAllViews();
}

function initAdminAuth() {
  document.getElementById("adminLoginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) {
      alert("Login failed: " + error.message);
      return;
    }
    updateAdminUI(data.user);
  });

  document.getElementById("adminLogoutBtn").addEventListener("click", async () => {
    await supabaseClient.auth.signOut();
    updateAdminUI(null);
  });

  document.getElementById("uploadTrackForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser) return alert("Please sign in as Admin first.");

    const statusEl = document.getElementById("uploadStatus");
    const submitBtn = document.getElementById("uploadSubmitBtn");
    submitBtn.disabled = true;
    statusEl.textContent = "Uploading media to NileSongs.com... Please wait.";

    try {
      const title = document.getElementById("trackTitle").value.trim();
      const artist = document.getElementById("trackArtist").value.trim();
      const genre = document.getElementById("trackGenre").value;
      const region = document.getElementById("trackRegion").value;
      const district = document.getElementById("trackDistrict").value;
      const mediaType = document.getElementById("trackType").value;

      const mediaFile = document.getElementById("mediaFile").files[0];
      const video3gpFile = document.getElementById("video3gpFile").files[0];
      const coverFile = document.getElementById("coverFile").files[0];

      const audioUrl = await uploadFileToBucket(mediaFile, "media");
      const video3gpUrl = video3gpFile ? await uploadFileToBucket(video3gpFile, "3gp") : null;
      const coverUrl = coverFile ? await uploadFileToBucket(coverFile, "covers") : null;

      const { error } = await supabaseClient.from("tracks").insert([
        {
          title,
          artist,
          genre,
          region,
          district,
          media_type: mediaType,
          audio_url: audioUrl,
          video_3gp_url: video3gpUrl,
          cover_url: coverUrl,
          downloads: 0,
        },
      ]);

      if (error) throw error;

      statusEl.textContent = "Published successfully!";
      document.getElementById("uploadTrackForm").reset();
      await fetchTracks();
    } catch (err) {
      statusEl.textContent = "Upload error: " + err.message;
    } finally {
      submitBtn.disabled = false;
    }
  });
}

async function uploadFileToBucket(file, folder) {
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${folder}/${Date.now()}_${cleanName}`;
  const { error } = await supabaseClient.storage.from("nilesongs-media").upload(path, file);
  if (error) throw error;
  const { data } = supabaseClient.storage.from("nilesongs-media").getPublicUrl(path);
  return data.publicUrl;
}

window.deleteTrack = async function (trackId) {
  if (!currentUser) return;
  if (!confirm("Delete this track from NileSongs.com?")) return;
  const { error } = await supabaseClient.from("tracks").delete().eq("id", trackId);
  if (error) {
    alert("Could not delete: " + error.message);
    return;
  }
  await fetchTracks();
};

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
// ==========================================
// 8. NEW SONGS VIEW & UPCOMING EVENTS SYSTEM
// ==========================================
let allEvents = [];

function renderNewSongs() {
  const grid = document.getElementById("newSongsGrid");
  if (!grid) return;
  const audioTracks = (allTracks || []).filter(
    (t) => (t.media_type || "audio").toLowerCase() === "audio"
  );
  if (!audioTracks.length) {
    grid.innerHTML = "<p class='empty-state'>No new songs uploaded yet.</p>";
    return;
  }
  grid.innerHTML = audioTracks
    .map((song) => {
      const cover = escapeHtml(getCoverArt(song));
      const title = escapeHtml(song.title);
      const artist = escapeHtml(song.artist);
      const genre = escapeHtml(song.genre || "Afrobeat");
      const downloadUrl = escapeHtml(song.audio_url || "#");
      const shareText = encodeURIComponent(
        `Download ${song.title} by ${song.artist} on NileSongs.com: ${window.location.href}`
      );
      return `
        <article class="track-card">
          <img src="${cover}" alt="${title}" class="track-cover" loading="lazy" />
          <div class="track-info">
            <h4>${title}</h4>
            <p class="artist-name">${artist}</p>
            <span class="badge">${genre}</span>
            <div class="track-actions">
              <a href="${downloadUrl}" download class="btn btn-primary">Download MP3</a>
              <a href="https://wa.me{shareText}" target="_blank" rel="noopener" class="btn btn-outline">Share</a>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

async function fetchEvents() {
  const { data, error } = await supabaseClient
    .from("events")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching events:", error.message);
    return;
  }
  allEvents = data || [];
  renderEvents();
  renderAdminEvents();
}

function createEventCardHTML(ev) {
  const title = escapeHtml(ev.title);
  const date = escapeHtml(ev.event_date);
  const venue = escapeHtml(ev.venue);
  const fee = ev.entry_fee ? `🎟️ Entry: ${escapeHtml(ev.entry_fee)}` : "";
  const poster = escapeHtml(ev.poster_url);
  const cleanPhone = (ev.whatsapp_number || "256776459209").replace(/[^0-9]/g, "");
  const waMsg = encodeURIComponent(`Hello, I am inquiring about the event: ${ev.title}`);

  return `
    <article class="event-card">
      <img src="${poster}" alt="${title}" class="event-poster" loading="lazy" />
      <div class="event-info">
        <h4>${title}</h4>
        <p class="event-meta">📅 ${date}</p>
        <p class="event-meta">📍 ${venue}</p>
        ${fee ? `<p class="event-meta">${fee}</p>` : ""}
        <a href="https://wa.me{cleanPhone}?text=${waMsg}" target="_blank" rel="noopener" class="event-btn">
          Inquire / Book on WhatsApp
        </a>
      </div>
    </article>
  `;
}

function renderEvents() {
  const homeGrid = document.getElementById("homeEventsGrid");
  const allGrid = document.getElementById("allEventsGrid");

  if (homeGrid) {
    homeGrid.innerHTML = allEvents.length
      ? allEvents.slice(0, 4).map(createEventCardHTML).join("")
      : "<p class='empty-state'>No upcoming events listed yet.</p>";
  }
  if (allGrid) {
    allGrid.innerHTML = allEvents.length
      ? allEvents.map(createEventCardHTML).join("")
      : "<p class='empty-state'>No upcoming events listed yet.</p>";
  }
}

function renderAdminEvents() {
  const container = document.getElementById("adminEventsList");
  if (!container) return;
  if (!allEvents.length) {
    container.innerHTML = "";
    return;
  }
  container.innerHTML =
    "<h4>Manage Uploaded Events</h4>" +
    allEvents
      .map(
        (ev) => `
        <div class="admin-track-row" style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid rgba(148,163,184,0.2);">
          <span><strong>${escapeHtml(ev.title)}</strong> — ${escapeHtml(ev.event_date)}</span>
          <button type="button" class="btn btn-outline" onclick="deleteEvent('${ev.id}')">Delete</button>
        </div>
      `
      )
      .join("");
}

function initEventsUploader() {
  const form = document.getElementById("eventUploadForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const statusEl = document.getElementById("eventUploadStatus");
    const submitBtn = form.querySelector("button[type='submit']");

    const title = document.getElementById("eventTitle").value.trim();
    const eventDate = document.getElementById("eventDate").value.trim();
    const venue = document.getElementById("eventVenue").value.trim();
    const entryFee = document.getElementById("eventFee").value.trim();
    const whatsapp = document.getElementById("eventWhatsapp").value.trim();
    const posterFile = document.getElementById("eventPosterFile").files[0];

    if (!posterFile) return;

    try {
      submitBtn.disabled = true;
      statusEl.textContent = "Uploading event poster...";

      const posterUrl = await uploadFileToBucket(posterFile, "events");

      const { error } = await supabaseClient.from("events").insert([
        {
          title,
          event_date: eventDate,
          venue,
          entry_fee: entryFee,
          whatsapp_number: whatsapp,
          poster_url: posterUrl,
        },
      ]);

      if (error) throw error;

      statusEl.textContent = "Event poster published successfully!";
      form.reset();
      await fetchEvents();
    } catch (err) {
      statusEl.textContent = "Event upload error: " + err.message;
    } finally {
      submitBtn.disabled = false;
    }
  });
}

window.deleteEvent = async function (eventId) {
  if (!currentUser) return;
  if (!confirm("Delete this event poster from NileSongs.com?")) return;
  const { error } = await supabaseClient.from("events").delete().eq("id", eventId);
  if (error) {
    alert("Could not delete event: " + error.message);
    return;
  }
  await fetchEvents();
};
