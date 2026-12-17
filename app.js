// NileSongs.com - Dual Button-Phone & Smartphone Engine + District Filtering + Admin Uploader
// Replace these two values with your Supabase Project URL and Anon Public Key:
const SUPABASE_URL = "https://tlzeknoyuqybptybepjd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_kNgELL8nUaLWCwBP-XwfCQ_6zf-6jow";
const supabaseClient = (typeof supabase !== "undefined" && SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_PROJECT_ID"))
  ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
   function getCoverForGenre(genre) {
  const g = (genre || '').toLowerCase();
  if (g.includes('dj') || g.includes('mix')) return 'images/cover-djmix.png';
  if (g.includes('traditional') || g.includes('cultural')) return 'images/cover-traditional.png';
  if (g.includes('r&b') || g.includes('rnb') || g.includes('zouk')) return 'images/cover-rnb.png';
  if (g.includes('reggae')) return 'images/cover-reggae.png';
  if (g.includes('amapiano')) return 'images/cover-amapiano.png';
  if (g.includes('afrobeat')) return 'images/cover-afrobeat.png';
  if (g.includes('dancehall') || g.includes('ragga')) return 'images/cover-dancehall.png';
  if (g.includes('gospel') || g.includes('worship')) return 'images/cover-gospel.png';
  if (g.includes('hip-hop') || g.includes('hiphop') || g.includes('rap')) return 'images/cover-hiphop.png';
  return 'images/cover-default.png';
}
const DEMO_TRACKS = [
  {
    id: "demo-1",
 
    title: "West Nile Anthem (Arua to Madi-Okollo)",
    artist: "Nile All-Stars",
    region: "West Nile",
    district: "Arua",
    genre: "Afrobeat",
    media_type: "audio",
    media_url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    url_3gp: "",
    cover_url: "images/cover-afrobeat.png",
    downloads: 1420
  },
  {
    id: "demo-2",
    title: "Praise Along The Nile",
    artist: "Grace Choir Madi-Okollo",
    region: "West Nile",
    district: "Madi-Okollo",
    genre: "Worship",
    media_type: "audio",
    media_url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    url_3gp: "",
    cover_url: "images/cover-gospel.png",
    downloads: 980
  },
  {
    id: "demo-3",
    title: "Kampala Riddim Fire",
    artist: "DJ Nile Selector",
    region: "Central Uganda",
    district: "",
    genre: "Dancehall",
    media_type: "audio",
    media_url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    url_3gp: "",
    cover_url: "images/cover-hiphop.png",
    downloads: 2150
  },
  {
    id: "demo-4",
    title: "Johannesburg Midnight Piano",
    artist: "Amapiano Kings",
    region: "South Africa",
    district: "",
    genre: "Amapiano",
    media_type: "audio",
    media_url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    url_3gp: "",
    cover_url: "images/cover-default.png",
    downloads: 3100
  }
];

let allTracks = [];
let filteredTracks = [];
let currentRegion = "All";
let currentDistrict = "All";
let currentGenre = "All";
let currentTab = "all";
let searchQuery = "";
let currentTrackIndex = -1;
let currentAdminUser = null;

function getCoverArt(track) {
  if (track.cover_url && track.cover_url.trim() !== "") return track.cover_url;
  const g = (track.genre || "").toLowerCase();
  if (g.includes("afro") || g.includes("amapiano")) return "images/cover-afrobeat.png";
  if (g.includes("gospel") || g.includes("worship")) return "images/cover-gospel.png";
  if (g.includes("hip") || g.includes("dancehall") || g.includes("reggae")) return "images/cover-hiphop.png";
  return "images/cover-default.png";
}

function getDirectDownloadUrl(url, filename) {
  if (!url) return "#";
  if (url.includes("supabase.co/storage")) {
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}download=${encodeURIComponent(filename)}`;
  }
  return url;
}

async function loadTracks() {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("tracks")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      allTracks = data;
      applyFilters();
      return;
    }
  }
  allTracks = [...DEMO_TRACKS];
  applyFilters();
}

function applyFilters() {
  filteredTracks = allTracks.filter((t) => {
    const matchRegion = currentRegion === "All" || (t.region || "").toLowerCase() === currentRegion.toLowerCase();
    const matchDistrict = currentDistrict === "All" || (t.district || "").toLowerCase() === currentDistrict.toLowerCase();
    const matchGenre = currentGenre === "All" || (t.genre || "").toLowerCase() === currentGenre.toLowerCase();
    const matchTab = currentTab === "videos" ? t.media_type === "video" : true;
    const q = searchQuery.toLowerCase().trim();
    const matchSearch = !q ||
      (t.title || "").toLowerCase().includes(q) ||
      (t.artist || "").toLowerCase().includes(q) ||
      (t.region || "").toLowerCase().includes(q) ||
      (t.district || "").toLowerCase().includes(q) ||
      (t.genre || "").toLowerCase().includes(q);
    return matchRegion && matchDistrict && matchGenre && matchTab && matchSearch;
  });

  if (currentTab === "trending") {
    filteredTracks.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
  }

  renderTracks();
}

function renderTracks() {
  const grid = document.getElementById("tracksGrid");
  const heading = document.getElementById("feedHeading");
  const badge = document.getElementById("trackCountBadge");

  const regionLabel = currentDistrict !== "All" ? `${currentDistrict} (West Nile)` : (currentRegion === "All" ? "All Regions" : currentRegion);
  heading.textContent = `${regionLabel} • ${currentGenre === "All" ? "All Genres" : currentGenre}`;
  badge.textContent = `${filteredTracks.length} Tracks`;

  if (filteredTracks.length === 0) {
    grid.innerHTML = `<div class="track-card"><p>No tracks found for this filter yet. Check back soon or contact +256776459209 to upload!</p></div>`;
    return;
  }

  grid.innerHTML = filteredTracks.map((track, idx) => {
    const cover = getCoverArt(track);
    const ext = track.media_type === "video" ? "mp4" : "mp3";
    const safeFilename = `${track.artist} - ${track.title} (NileSongs.com).${ext}`;
    const directUrl = getDirectDownloadUrl(track.media_url, safeFilename);
    const has3gp = track.media_type === "video" && track.url_3gp;
    const direct3gpUrl = has3gp ? getDirectDownloadUrl(track.url_3gp, `${track.artist} - ${track.title} (NileSongs.com).3gp`) : "";
    const shareText = encodeURIComponent(`Download "${track.title}" by ${track.artist} on NileSongs.com: ${window.location.origin}`);

    return `
      <article class="track-card">
        <div class="track-top">
          <img src="${cover}" alt="${escapeHtml(track.title)}" class="track-cover" loading="lazy" />
          <div class="track-info">
            <div class="track-title">${escapeHtml(track.title)}</div>
            <div class="track-artist">${escapeHtml(track.artist)}</div>
            <div class="track-tags">
              <span class="tag-pill">${escapeHtml(track.region)}${track.district ? ` (${escapeHtml(track.district)})` : ""}</span>
              <span class="tag-pill">${escapeHtml(track.genre)}</span>
              <span class="tag-pill">${track.media_type === "video" ? "VIDEO" : "MP3"}</span>
              <span class="tag-pill">↓ ${track.downloads || 0}</span>
            </div>
          </div>
        </div>

        <div class="track-actions">
          ${track.media_type === "audio"
            ? `<button type="button" class="btn-play-inline" onclick="playTrack(${idx})">▶ Play</button>`
            : `<a href="${track.media_url}" target="_blank" class="btn-play-inline">▶ Watch</a>`
          }

          <a href="${directUrl}" download="${escapeHtml(safeFilename)}" class="btn-download btn-dl-direct" onclick="handleSmartDownload(event, ${idx})">
            ⬇ Download ${ext.toUpperCase()}
          </a>

          ${has3gp ? `<a href="${direct3gpUrl}" download class="btn-download btn-dl-3gp">⬇ 3GP</a>` : ""}

          <a href="https://wa.me/?text=${shareText}" target="_blank" rel="noopener" class="btn-download btn-share-wa" title="Share on WhatsApp">Share</a>

          ${currentAdminUser ? `<button type="button" class="btn-delete-track" onclick="deleteTrack('${track.id}', '${track.media_url}')">Delete</button>` : ""}
        </div>
      </article>
    `;
  }).join("");
}

async function handleSmartDownload(event, idx) {
  const track = filteredTracks[idx];
  if (!track) return;

  incrementDownloadCount(track.id, track.downloads || 0);

  if (track.media_type === "audio" && typeof ID3Writer !== "undefined" && window.URL && window.fetch) {
    event.preventDefault();
    try {
      const coverUrl = getCoverArt(track);
      const [audioRes, coverRes] = await Promise.all([fetch(track.media_url), fetch(coverUrl)]);
      const audioBuf = await audioRes.arrayBuffer();
      const coverBuf = await coverRes.arrayBuffer();

      const writer = new ID3Writer(audioBuf);
      writer
        .setFrame("TIT2", track.title)
        .setFrame("TPE1", [track.artist])
        .setFrame("TALB", "NileSongs.com | +256776459209")
        .setFrame("APIC", { type: 3, data: coverBuf, description: "NileSongs.com" });
      writer.addTag();

      const blobUrl = URL.createObjectURL(writer.getBlob());
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${track.artist} - ${track.title} (NileSongs.com).mp3`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      window.location.href = getDirectDownloadUrl(track.media_url, `${track.artist} - ${track.title}.mp3`);
    }
  }
}

async function incrementDownloadCount(id, currentCount) {
  if (!supabaseClient || String(id).startsWith("demo-")) return;
  await supabaseClient.from("tracks").update({ downloads: currentCount + 1 }).eq("id", id);
}

function playTrack(idx) {
  const track = filteredTracks[idx];
  if (!track || track.media_type !== "audio") return;
  currentTrackIndex = idx;

  const player = document.getElementById("stickyPlayer");
  const audio = document.getElementById("audioElement");
  document.getElementById("playerCover").src = getCoverArt(track);
  document.getElementById("playerTitle").textContent = track.title;
  document.getElementById("playerArtist").textContent = `${track.artist} • ${track.district || track.region}`;

  player.classList.remove("hidden");
  audio.src = track.media_url;
  audio.play().catch(() => {});
  document.getElementById("playPauseBtn").textContent = "⏸";
}

async function checkAdminSession() {
  if (!supabaseClient) return;
  const { data } = await supabaseClient.auth.getSession();
  if (data && data.session) {
    currentAdminUser = data.session.user;
    document.getElementById("adminLoginBox").classList.add("hidden");
    document.getElementById("adminUploadBox").classList.remove("hidden");
    document.getElementById("loggedAdminEmail").textContent = currentAdminUser.email;
    renderTracks();
  }
}

async function handleAdminLogin(e) {
  e.preventDefault();
  if (!supabaseClient) {
    alert("Please add your Supabase URL and Anon Key in app.js first.");
    return;
  }
  const email = document.getElementById("adminEmail").value.trim();
  const password = document.getElementById("adminPassword").value;
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    alert("Login failed: " + error.message);
    return;
  }
  currentAdminUser = data.user;
  checkAdminSession();
}

async function handleTrackUpload(e) {
  e.preventDefault();
  if (!supabaseClient || !currentAdminUser) return;

  const statusEl = document.getElementById("uploadProgressText");
  const publishBtn = document.getElementById("publishTrackBtn");
  publishBtn.disabled = true;
  statusEl.textContent = "Uploading media files to NileSongs storage... Please wait.";

  try {
    const title = document.getElementById("trackTitle").value.trim();
    const artist = document.getElementById("trackArtist").value.trim();
    const region = document.getElementById("trackRegion").value;
    const district = document.getElementById("trackDistrict").value;
    const genre = document.getElementById("trackGenre").value;
    const mediaType = document.getElementById("trackType").value;

    const mediaFile = document.getElementById("trackMediaFile").files[0];
    const coverFile = document.getElementById("trackCoverFile").files[0];
    const file3gp = document.getElementById("track3gpFile").files[0];

    const timestamp = Date.now();
    const mediaPath = `media/${timestamp}_${mediaFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error: mediaErr } = await supabaseClient.storage.from("nilesongs-media").upload(mediaPath, mediaFile);
    if (mediaErr) throw mediaErr;
    const mediaUrl = supabaseClient.storage.from("nilesongs-media").getPublicUrl(mediaPath).data.publicUrl;

    let coverUrl = "";
    if (coverFile) {
      const coverPath = `covers/${timestamp}_${coverFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error: covErr } = await supabaseClient.storage.from("nilesongs-media").upload(coverPath, coverFile);
      if (!covErr) {
        coverUrl = supabaseClient.storage.from("nilesongs-media").getPublicUrl(coverPath).data.publicUrl;
      }
    }

    let url3gp = "";
    if (file3gp) {
      const path3gp = `media3gp/${timestamp}_${file3gp.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error: err3gp } = await supabaseClient.storage.from("nilesongs-media").upload(path3gp, file3gp);
      if (!err3gp) {
        url3gp = supabaseClient.storage.from("nilesongs-media").getPublicUrl(path3gp).data.publicUrl;
      }
    }

    const { error: dbErr } = await supabaseClient.from("tracks").insert([{
      title,
      artist,
      region,
      district,
      genre,
      media_type: mediaType,
      media_url: mediaUrl,
      url_3gp: url3gp,
      cover_url: coverUrl,
      downloads: 0
    }]);

    if (dbErr) throw dbErr;

    statusEl.textContent = "Published successfully!";
    document.getElementById("uploadTrackForm").reset();
    await loadTracks();
  } catch (err) {
    statusEl.textContent = "Upload error: " + err.message;
  } finally {
    publishBtn.disabled = false;
  }
}

async function deleteTrack(id, mediaUrl) {
  if (!supabaseClient || !currentAdminUser) return;
  if (!confirm("Delete this track permanently?")) return;

  if (mediaUrl && mediaUrl.includes("/nilesongs-media/")) {
    const filePath = mediaUrl.split("/nilesongs-media/")[1].split("?")[0];
    await supabaseClient.storage.from("nilesongs-media").remove([decodeURIComponent(filePath)]);
  }

  await supabaseClient.from("tracks").delete().eq("id", id);
  await loadTracks();
}

function escapeHtml(str) {
  return String(str || "").replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

document.addEventListener("DOMContentLoaded", () => {
  loadTracks();
  checkAdminSession();

  // Region Filter Chips
  document.getElementById("regionFilters").addEventListener("click", (e) => {
    if (!e.target.classList.contains("chip")) return;
    document.querySelectorAll("#regionFilters .chip").forEach((c) => c.classList.remove("active"));
    e.target.classList.add("active");
    currentRegion = e.target.dataset.region;

    const districtGroup = document.getElementById("districtFilterGroup");
    if (currentRegion === "All" || currentRegion === "West Nile") {
      districtGroup.classList.remove("hidden");
    } else {
      districtGroup.classList.add("hidden");
      currentDistrict = "All";
      document.querySelectorAll("#districtFilters .chip").forEach((c) => c.classList.remove("active"));
      document.querySelector('#districtFilters .chip[data-district="All"]').classList.add("active");
    }
    applyFilters();
  });

  // District Filter Chips
  document.getElementById("districtFilters").addEventListener("click", (e) => {
    if (!e.target.classList.contains("chip")) return;
    document.querySelectorAll("#districtFilters .chip").forEach((c) => c.classList.remove("active"));
    e.target.classList.add("active");
    currentDistrict = e.target.dataset.district;
    if (currentDistrict !== "All") {
      currentRegion = "West Nile";
      document.querySelectorAll("#regionFilters .chip").forEach((c) => c.classList.remove("active"));
      document.querySelector('#regionFilters .chip[data-region="West Nile"]').classList.add("active");
    }
    applyFilters();
  });

  // Genre Filter Chips
  document.getElementById("genreFilters").addEventListener("click", (e) => {
    if (!e.target.classList.contains("chip")) return;
    document.querySelectorAll("#genreFilters .chip").forEach((c) => c.classList.remove("active"));
    e.target.classList.add("active");
    currentGenre = e.target.dataset.genre;
    applyFilters();
  });

  // Top Navigation Tabs
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
      currentTab = link.dataset.tab;
      applyFilters();
    });
  });

  // Search Input
  document.getElementById("searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    searchQuery = document.getElementById("searchInput").value;
    applyFilters();
  });
  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    applyFilters();
  });

  // Theme Toggle
  document.getElementById("themeToggleBtn").addEventListener("click", (e) => {
    document.body.classList.toggle("light-theme");
    const isLight = document.body.classList.contains("light-theme");
    e.target.textContent = isLight ? "🌙 Dark Mode" : "☀ Light Mode";
  });

  // Admin Panel Toggle
  document.getElementById("adminToggleBtn").addEventListener("click", () => {
    document.getElementById("adminPanel").classList.toggle("hidden");
  });
  document.getElementById("closeAdminBtn").addEventListener("click", () => {
    document.getElementById("adminPanel").classList.add("hidden");
  });
  document.getElementById("adminLoginForm").addEventListener("submit", handleAdminLogin);
  document.getElementById("adminLogoutBtn").addEventListener("click", async () => {
    if (supabaseClient) await supabaseClient.auth.signOut();
    currentAdminUser = null;
    document.getElementById("adminUploadBox").classList.add("hidden");
    document.getElementById("adminLoginBox").classList.remove("hidden");
    renderTracks();
  });
  document.getElementById("uploadTrackForm").addEventListener("submit", handleTrackUpload);

  // Sticky Audio Player Controls
  const audio = document.getElementById("audioElement");
  document.getElementById("playPauseBtn").addEventListener("click", () => {
    if (audio.paused) {
      audio.play();
      document.getElementById("playPauseBtn").textContent = "⏸";
    } else {
      audio.pause();
      document.getElementById("playPauseBtn").textContent = "▶";
    }
  });
  document.getElementById("nextTrackBtn").addEventListener("click", () => {
    if (filteredTracks.length === 0) return;
    playTrack((currentTrackIndex + 1) % filteredTracks.length);
  });
  document.getElementById("prevTrackBtn").addEventListener("click", () => {
    if (filteredTracks.length === 0) return;
    playTrack((currentTrackIndex - 1 + filteredTracks.length) % filteredTracks.length);
  });
});
