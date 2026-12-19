(function () {
  const WHATSAPP_NUMBER = "256776459209";
  const SITE_URL = "https://github.io";
  const SUPABASE_URL = "https://supabase.co";
  const SUPABASE_KEY = "sb_publishable_kNgELL8nUaLWCwBP-XwfCQ_6zf-6jow";

  // 1. Link manifest.json for Add-to-Home-Screen App Install
  if (!document.querySelector('link[rel="manifest"]')) {
    const link = document.createElement("link");
    link.rel = "manifest";
    link.href = "manifest.json";
    document.head.appendChild(link);
  }

  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    showInstallBanner();
  });

  function showInstallBanner() {
    if (document.getElementById("nsInstallBar") || !deferredPrompt) return;
    const bar = document.createElement("div");
    bar.id = "nsInstallBar";
    bar.style.cssText =
      "background:#10b981;color:#000;padding:8px 14px;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:0.84rem;z-index:110;position:relative;";
    bar.innerHTML = `
      <span>📲 Install NileSongs App on your phone for faster access!</span>
      <div>
        <button id="nsInstallNow" type="button" style="background:#070b14;color:#fff;border:none;padding:5px 12px;border-radius:999px;cursor:pointer;">Install</button>
        <button id="nsInstallClose" type="button" style="background:transparent;color:#000;border:none;font-weight:800;margin-left:6px;cursor:pointer;">X</button>
      </div>
    `;
    document.body.insertBefore(bar, document.body.firstChild);
    document.getElementById("nsInstallNow").onclick = async () => {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      bar.remove();
    };
    document.getElementById("nsInstallClose").onclick = () => bar.remove();
  }

  // 2. A-Z Alphabet Quick Filter
  function injectAZBar() {
    if (document.getElementById("azFilterBar")) return;
    const searchInput = document.querySelector('input[type="search"], #searchInput');
    if (!searchInput || !searchInput.parentElement) return;

    const bar = document.createElement("div");
    bar.id = "azFilterBar";
    bar.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin:10px 0;align-items:center;";

    const label = document.createElement("span");
    label.textContent = "A–Z Filter: ";
    label.style.cssText = "font-size:0.8rem;font-weight:700;color:var(--muted);margin-right:4px;";
    bar.appendChild(label);

    ["ALL", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")].forEach((ch) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = ch;
      btn.style.cssText = "padding:3px 8px;font-size:0.75rem;border-radius:6px;";
      if (ch === "ALL") btn.classList.add("active");
      btn.onclick = () => {
        bar.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const cards = document.querySelectorAll(
          "#trendingList > div, #latestList > div, #musicList > div, #chartsList > div, .track-item"
        );
        cards.forEach((card) => {
          const txt = (card.textContent || "").trim().toUpperCase();
          card.style.display = ch === "ALL" || txt.startsWith(ch) || txt.includes(" " + ch) ? "" : "none";
        });
      };
      bar.appendChild(btn);
    });

    searchInput.parentElement.insertAdjacentElement("afterend", bar);
  }

  // 3. Song of the Day Spotlight Card
  function injectSongOfTheDay() {
    if (document.getElementById("nsSongOfDay")) return;
    const firstTrack = document.querySelector("#trendingList > div, #latestList > div, .track-item");
    const main = document.querySelector("main");
    if (!firstTrack || !main) return;

    const box = document.createElement("section");
    box.id = "nsSongOfDay";
    box.style.cssText =
      "border:1px solid #f59e0b;background:linear-gradient(135deg, rgba(245,158,11,0.12), rgba(16,185,129,0.10));";
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="background:#f59e0b;color:#000;font-weight:800;font-size:0.72rem;padding:3px 10px;border-radius:999px;text-transform:uppercase;">⭐ Song of the Day Spotlight</span>
        <small style="color:var(--muted);">Updated Daily • NileSongs.com</small>
      </div>
    `;
    const clone = firstTrack.cloneNode(true);
    clone.style.marginBottom = "0";
    box.appendChild(clone);
    main.insertBefore(box, main.firstChild);
  }

  // 4. Upcoming Events & Concerts Section
  async function injectEventsSection() {
    if (document.getElementById("nsEventsSection")) return;
    const main = document.querySelector("main");
    if (!main) return;

    const sec = document.createElement("section");
    sec.id = "nsEventsSection";
    sec.innerHTML = `
      <h2>🎟️ Upcoming Concerts &amp; West Nile Events
        <a href="https://wa.me{WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello NileSongs! I want to list my concert or event.")}" target="_blank" rel="noopener">+ List Event</a>
      </h2>
      <div id="nsEventsGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;">
        <div style="background:var(--bg);border:1px solid var(--border-light);border-radius:12px;padding:14px;">
          <span style="background:#10b981;color:#000;font-size:0.7rem;font-weight:800;padding:2px 8px;border-radius:999px;">FEATURED SHOW</span>
          <h3 style="margin-top:8px;">The Wizgun ft. Signal Miles</h3>
          <p style="font-size:0.85rem;color:var(--muted);margin:4px 0;">📍 Universe Lounge Kuluva (Arua) &amp; Adrieloz Pub (Odia)</p>
          <p style="font-size:0.82rem;margin-bottom:10px;">🎟️ Early Bird: UGX 5,000 | Gate: 7,000 | VIP: 20,000 | Table of 4: 100,000</p>
          <a href="https://wa.me{WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello NileSongs! I want to book tickets for The Wizgun & Signal Miles show.")}" target="_blank" rel="noopener" class="btn-primary" style="padding:6px 14px;border-radius:999px;font-size:0.8rem;">Book Ticket on WhatsApp</a>
        </div>
      </div>
    `;

    const aboutSec = Array.from(main.querySelectorAll("section")).find((s) =>
      /about/i.test(s.querySelector("h2")?.textContent || "")
    );
    if (aboutSec) main.insertBefore(sec, aboutSec);
    else main.appendChild(sec);

    if (window.supabase && SUPABASE_KEY.startsWith("sb_")) {
      try {
        const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        const { data } = await client.from("events").select("*").order("created_at", { ascending: false });
        if (data && data.length) {
          document.getElementById("nsEventsGrid").innerHTML = data.map((ev) => `
            <div style="background:var(--bg);border:1px solid var(--border-light);border-radius:12px;padding:14px;">
              <span style="background:#f59e0b;color:#000;font-size:0.7rem;font-weight:800;padding:2px 8px;border-radius:999px;">${ev.event_date || "Upcoming"}</span>
              <h3 style="margin-top:8px;">${ev.headliner || ""} — ${ev.title || ""}</h3>
              <p style="font-size:0.85rem;color:var(--muted);margin:4px 0;">📍 ${ev.venue || ""}</p>
              <p style="font-size:0.82rem;margin-bottom:10px;">🎟️ ${ev.ticket_info || "Contact for entry details"}</p>
              <a href="https://wa.me{WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello NileSongs! Ticket inquiry for: " + (ev.headliner || ev.title))}" target="_blank" rel="noopener" class="btn-primary" style="padding:6px 14px;border-radius:999px;font-size:0.8rem;">Book / Inquire</a>
            </div>
          `).join("");
        }
      } catch (e) {}
    }
  }

  // 5. Clean Underscores, Format Badges, Lyrics Pop-up & WhatsApp Share
  function enhanceTrackCards() {
    const rows = document.querySelectorAll(
      "#trendingList > div, #latestList > div, #musicList > div, #chartsList > div, .track-item, .track-row"
    );

    rows.forEach((row) => {
      if (row.dataset.nsEnhanced === "1") return;
      row.dataset.nsEnhanced = "1";

      row.querySelectorAll("strong, b, h3, h4, .track-title, div").forEach((el) => {
        if (el.children.length === 0 && el.textContent.includes("_")) {
          el.textContent = el.textContent.replace(/_+/g, " ").replace(/\s+/g, " ").trim();
        }
      });

      const dlLink = row.querySelector("a[download], a[href*='download']");
      const titleGuess = (row.querySelector("strong, b, .track-title")?.textContent || "Track").trim();

      if (dlLink && !row.querySelector(".ns-format-badge")) {
        const isVideo = /\.(mp4|3gp)/i.test(dlLink.href || dlLink.textContent);
        const badge = document.createElement("span");
        badge.className = "ns-format-badge";
        badge.textContent = isVideo ? "MP4 / 3GP" : "MP3 • HQ";
        badge.style.cssText =
          "font-size:0.7rem;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.16);color:#10b981;border:1px solid rgba(16,185,129,0.35);margin:2px;";
        dlLink.parentElement.insertBefore(badge, dlLink);
      }

      if (!row.querySelector(".ns-lyrics-btn")) {
        const lyrBtn = document.createElement("button");
        lyrBtn.type = "button";
        lyrBtn.className = "ns-lyrics-btn";
        lyrBtn.textContent = "Lyrics";
        lyrBtn.onclick = () => openLyricsPopup(titleGuess);
        const actionTarget = dlLink ? dlLink.parentElement : row;
        actionTarget.appendChild(lyrBtn);
      }

      if (!row.querySelector(".ns-wa-btn")) {
        const shareText = encodeURIComponent(
          `🎵 Download "${titleGuess}" free on NileSongs.com: ${SITE_URL}`
        );
        const waBtn = document.createElement("a");
        waBtn.className = "ns-wa-btn";
        waBtn.href = `https://wa.me{shareText}`;
        waBtn.target = "_blank";
/* =========================================================
   NILESONGS.COM — WHATSAPP SHARE & A-Z QUICK ARTIST FILTER
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const siteUrl = window.location.origin + window.location.pathname;

  // 1. Build A-Z Quick Filter Bar above the Music/Trending section
  const searchInput = document.querySelector("#searchInput, input[type='search'], input[placeholder*='Search']");
  if (searchInput && !document.getElementById("ns-az-bar")) {
    const azBar = document.createElement("div");
    azBar.id = "ns-az-bar";
    azBar.className = "ns-az-bar";

    const letters = ["ALL", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")];
    letters.forEach((letter) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = letter;
      btn.className = letter === "ALL" ? "ns-az-btn active" : "ns-az-btn";

      btn.addEventListener("click", () => {
        azBar.querySelectorAll(".ns-az-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const cards = document.querySelectorAll("#trendingGrid > div, #latestGrid > div, #musicGrid > div, #videosGrid > div, .song-card, .video-card, .card");
        cards.forEach((card) => {
          const text = (card.textContent || "").trim().toUpperCase();
          if (letter === "ALL" || text.startsWith(letter) || text.includes(" " + letter)) {
            card.style.display = "";
          } else {
            card.style.display = "none";
          }
        });
      });

      azBar.appendChild(btn);
    });

    const filterParent = searchInput.closest("div")?.parentElement || searchInput.parentElement;
    if (filterParent) {
      filterParent.appendChild(azBar);
    }
  }

  // 2. Automatically Add "Share on WhatsApp" Button to Every Song & Video Card
  function injectWhatsAppButtons() {
    const cards = document.querySelectorAll("#trendingGrid > div, #latestGrid > div, #musicGrid > div, #videosGrid > div, .song-card, .video-card, .card");
    cards.forEach((card) => {
      if (card.querySelector(".ns-wa-share")) return;

      const titleEl = card.querySelector("h3, h4, strong, .song-title");
      const title = titleEl ? titleEl.textContent.trim() : "this track";
      const shareText = encodeURIComponent(`🔥 Download & Stream "${title}" free on NileSongs.com (West Nile & Uganda's Latest Hits): ${siteUrl}`);

      const waBtn = document.createElement("a");
      waBtn.href = `https://whatsapp.com{shareText}`;
      waBtn.target = "_blank";
      waBtn.rel = "noopener noreferrer";
      waBtn.className = "ns-wa-share";
      waBtn.textContent = "📲 WhatsApp";

      const actionRow = card.querySelector(".actions, .btn-row, .card-actions, .download-buttons") || card;
      actionRow.appendChild(waBtn);
    });
  }

  // Run now and watch for new tracks loaded from Supabase
  injectWhatsAppButtons();
  const observer = new MutationObserver(() => injectWhatsAppButtons());
  observer.observe(document.body, { childList: true, subtree: true });
});
/* =========================================================
   NILESONGS.COM — BUILT-IN AI RECOMMENDER & PROMO WRITER
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const siteUrl = window.location.origin + window.location.pathname;

  // 1. Add "NileSongs AI Smart Mix" Bar above the Music/Trending section
  const mainEl = document.querySelector("main") || document.body;
  const firstSection = mainEl.querySelector("section");

  if (firstSection && !document.getElementById("ns-ai-box")) {
    const aiBox = document.createElement("div");
    aiBox.id = "ns-ai-box";
    aiBox.className = "ns-ai-box";
    aiBox.innerHTML = `
      <div class="ns-ai-header">
        <span>🤖 <strong>NileSongs AI DJ:</strong> Instant Smart Mixes</span>
        <small id="ns-ai-status">Ready to match your vibe</small>
      </div>
      <div class="ns-ai-pills">
        <button type="button" class="ns-ai-pill active" data-vibe="all">✨ All Tracks</button>
        <button type="button" class="ns-ai-pill" data-vibe="westnile">★ West Nile Hits</button>
        <button type="button" class="ns-ai-pill" data-vibe="party">🔥 Party & Dance</button>
        <button type="button" class="ns-ai-pill" data-vibe="chill">🎧 Afrobeat & Chill</button>
        <button type="button" class="ns-ai-pill" data-vibe="gospel">🙏 Gospel & Worship</button>
      </div>
    `;
    firstSection.parentNode.insertBefore(aiBox, firstSection);

    const statusEl = aiBox.querySelector("#ns-ai-status");
    aiBox.querySelectorAll(".ns-ai-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        aiBox.querySelectorAll(".ns-ai-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");

        const vibe = pill.getAttribute("data-vibe");
        const cards = document.querySelectorAll("#trendingGrid > div, #latestGrid > div, #musicGrid > div, #videosGrid > div, .song-card, .video-card, .card");
        let matchCount = 0;

        cards.forEach((card) => {
          const text = (card.textContent || "").toLowerCase();
          let show = false;

          if (vibe === "all") show = true;
          else if (vibe === "westnile") show = /west nile|arua|madi|nebbi|yumbe|koboko|adjumani|maracha|terego|obongi|pakwach|zombo/.test(text);
          else if (vibe === "party") show = /dancehall|amapiano|dj mix|club|party|ragga|bongo/.test(text);
          else if (vibe === "chill") show = /afrobeat|r&b|love|traditional|acoustic/.test(text);
          else if (vibe === "gospel") show = /gospel|worship|praise|jesus|god|church/.test(text);

          card.style.display = show ? "" : "none";
          if (show) matchCount++;
        });

        statusEl.textContent = vibe === "all"
          ? "Showing all tracks"
          : `AI matched ${matchCount} track${matchCount === 1 ? "" : "s"}`;
      });
    });
  }

  // 2. Add "✨ AI Generate Promo Caption" Helper inside Admin Uploader Panel
  const adminSection = document.querySelector("#adminSection, .admin-panel, form");
  if (adminSection && !document.getElementById("ns-ai-promo-tool")) {
    const promoWrap = document.createElement("div");
    promoWrap.id = "ns-ai-promo-tool";
    promoWrap.className = "ns-ai-promo-tool";
    promoWrap.innerHTML = `
      <button type="button" id="ns-gen-promo-btn" class="ns-ai-gen-btn">✨ AI Write WhatsApp / Facebook Promo Post</button>
      <textarea id="ns-ai-promo-output" rows="4" readonly placeholder="Click the button above after typing Song Title & Artist to generate a viral promo caption..."></textarea>
    `;
    adminSection.appendChild(promoWrap);

    document.getElementById("ns-gen-promo-btn").addEventListener("click", () => {
      const inputs = Array.from(adminSection.querySelectorAll("input[type='text'], select"));
      const title = inputs[0]?.value?.trim() || "New Hit Single";
      const artist = inputs[1]?.value?.trim() || "West Nile Star";
      const genre = inputs.find((el) => el.tagName === "SELECT")?.value || "Afrobeat";

      const caption = `🚨 NEW RELEASE ALERT! 🚨\n🔥 "${title}" by ${artist} (${genre}) is OUT NOW!\n\n📲 Stream & Download Free MP3 / MP4 / 3GP on NileSongs.com:\n👉 ${siteUrl}\n\n#NileSongs #WestNileMusic #Arua #UgandaMusic #${artist.replace(/\s+/g, "")}`;
      const output = document.getElementById("ns-ai-promo-output");
      output.value = caption;
      output.select();
      navigator.clipboard?.writeText(caption);
      document.getElementById("ns-gen-promo-btn").textContent = "✅ Copied Promo Post to Clipboard!";
      setTimeout(() => {
        document.getElementById("ns-gen-promo-btn").textContent = "✨ AI Write WhatsApp / Facebook Promo Post";
      }, 3000);
    });
  }
});
/* =========================================================
   NILESONGS.COM — LIVE AI DJ CHATBOT WIDGET
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("ns-chat-toggle")) return;

  const FUNCTION_URL = "https://supabase.co";

  const chatWrapper = document.createElement("div");
  chatWrapper.innerHTML = `
    <button type="button" id="ns-chat-toggle" class="ns-chat-toggle">🤖 Ask AI DJ</button>
    <div id="ns-chat-window" class="ns-chat-window" style="display:none;">
      <div class="ns-chat-top">
        <span>🎧 <strong>NileSongs AI DJ</strong></span>
        <button type="button" id="ns-chat-close" aria-label="Close chat">✕</button>
      </div>
      <div id="ns-chat-messages" class="ns-chat-messages">
        <div class="ns-msg-bot">👋 Yo! Ask me for West Nile hits, Arua artists, Gospel, or party tracks on NileSongs.com!</div>
      </div>
      <form id="ns-chat-form" class="ns-chat-form">
        <input type="text" id="ns-chat-input" placeholder="Ask for songs or artists..." required />
        <button type="submit">Send</button>
      </form>
    </div>
  `;
  document.body.appendChild(chatWrapper);

  const toggleBtn = document.getElementById("ns-chat-toggle");
  const closeBtn = document.getElementById("ns-chat-close");
  const chatWin = document.getElementById("ns-chat-window");
  const msgBox = document.getElementById("ns-chat-messages");
  const chatForm = document.getElementById("ns-chat-form");
  const chatInput = document.getElementById("ns-chat-input");

  toggleBtn.addEventListener("click", () => {
    chatWin.style.display = chatWin.style.display === "none" ? "flex" : "none";
  });
  closeBtn.addEventListener("click", () => {
    chatWin.style.display = "none";
  });

  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    msgBox.innerHTML += `<div class="ns-msg-user">${text}</div>`;
    chatInput.value = "";
    msgBox.scrollTop = msgBox.scrollHeight;

    const loadingId = "ns-load-" + Date.now();
    msgBox.innerHTML += `<div id="${loadingId}" class="ns-msg-bot">Thinking...</div>`;
    msgBox.scrollTop = msgBox.scrollHeight;

    const titles = Array.from(document.querySelectorAll("#trendingGrid h3, #latestGrid h3, .song-card h3, .card h3"))
      .slice(0, 15)
      .map((el) => el.textContent.trim())
      .join(", ");

    try {
      const headers = { "Content-Type": "application/json" };
      if (typeof SUPABASE_ANON_KEY !== "undefined") {
        headers["apikey"] = SUPABASE_ANON_KEY;
        headers["Authorization"] = `Bearer ${SUPABASE_ANON_KEY}`;
      }

      const res = await fetch(FUNCTION_URL, {
        method: "POST",
        headers,
        body: JSON.stringify({ message: text, tracksContext: titles }),
      });
      const data = await res.json();
      document.getElementById(loadingId).textContent = data.reply || "Try searching our latest tracks above!";
    } catch {
      document.getElementById(loadingId).textContent = "Network busy—try using the search bar above!";
    }
    msgBox.scrollTop = msgBox.scrollHeight;
  });
})/* =========================================================
   NILESONGS.COM — LIVE AI DJ CHATBOT WIDGET
   ========================================================= */
(function () {
  function initNileSongsAI() {
    if (document.getElementById("ns-chat-toggle")) return;

    const FUNCTION_URL = "https://tlzeknoyuqybptybepjd.supabase.co/functions/v1/nilesongs-ai";

    const chatWrapper = document.createElement("div");
    chatWrapper.innerHTML = `
      <button type="button" id="ns-chat-toggle" class="ns-chat-toggle">🤖 Ask AI DJ</button>
      <div id="ns-chat-window" class="ns-chat-window" style="display:none;">
        <div class="ns-chat-top">
          <span>🎧 <strong>NileSongs AI DJ</strong></span>
          <button type="button" id="ns-chat-close" aria-label="Close chat">✕</button>
        </div>
        <div id="ns-chat-messages" class="ns-chat-messages">
          <div class="ns-msg-bot">👋 Yo! Ask me for West Nile hits, Arua artists, Gospel, or party tracks on NileSongs.com!</div>
        </div>
        <form id="ns-chat-form" class="ns-chat-form">
          <input type="text" id="ns-chat-input" placeholder="Ask for songs or artists..." required />
          <button type="submit">Send</button>
        </form>
      </div>
    `;
    document.body.appendChild(chatWrapper);

    const toggleBtn = document.getElementById("ns-chat-toggle");
    const closeBtn = document.getElementById("ns-chat-close");
    const chatWin = document.getElementById("ns-chat-window");
    const msgBox = document.getElementById("ns-chat-messages");
    const chatForm = document.getElementById("ns-chat-form");
    const chatInput = document.getElementById("ns-chat-input");

    toggleBtn.addEventListener("click", () => {
      chatWin.style.display = chatWin.style.display === "none" ? "flex" : "none";
    });
    closeBtn.addEventListener("click", () => {
      chatWin.style.display = "none";
    });

    chatForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;

      msgBox.innerHTML += `<div class="ns-msg-user">${text}</div>`;
      chatInput.value = "";
      msgBox.scrollTop = msgBox.scrollHeight;

      const loadingId = "ns-load-" + Date.now();
      msgBox.innerHTML += `<div id="${loadingId}" class="ns-msg-bot">Thinking...</div>`;
      msgBox.scrollTop = msgBox.scrollHeight;

      const titles = Array.from(document.querySelectorAll("#trendingGrid h3, #latestGrid h3, .song-card h3, .card h3"))
        .slice(0, 15)
        .map((el) => el.textContent.trim())
        .join(", ");

      try {
        const headers = { "Content-Type": "application/json" };
        if (typeof SUPABASE_ANON_KEY !== "undefined") {
          headers["apikey"] = SUPABASE_ANON_KEY;
          headers["Authorization"] = `Bearer ${SUPABASE_ANON_KEY}`;
        }

        const res = await fetch(FUNCTION_URL, {
          method: "POST",
          headers,
          body: JSON.stringify({ message: text, tracksContext: titles }),
        });
        const data = await res.json();
        document.getElementById(loadingId).textContent = data.reply || "Try searching our latest tracks above!";
      } catch {
        document.getElementById(loadingId).textContent = "Network busy—try using the search bar above!";
      }
      msgBox.scrollTop = msgBox.scrollHeight;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNileSongsAI);
  } else {
    initNileSongsAI();
  }
})();
