(function () {
  const WHATSAPP_NUMBER = "256776459209";
  const SITE_URL = "https://github.io";

  // 1. Clean underscores in song/video titles & inject A-Z filter + WhatsApp share buttons
  function enhancePage() {
    injectAZBar();
    injectFloatingWhatsApp();
    enhanceTrackCards();
  }

  // Add A-Z Alphabet Quick Filter above track lists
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

    const letters = ["ALL", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")];
    letters.forEach((ch) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = ch;
      btn.style.cssText = "padding:3px 8px;font-size:0.75rem;border-radius:6px;";
      if (ch === "ALL") btn.classList.add("active");

      btn.addEventListener("click", () => {
        bar.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        filterByLetter(ch);
      });
      bar.appendChild(btn);
    });

    searchInput.parentElement.insertAdjacentElement("afterend", bar);
  }

  function filterByLetter(letter) {
    const cards = document.querySelectorAll(
      "#trendingList > div, #latestList > div, #musicList > div, #chartsList > div, .track-item, .track-row"
    );
    cards.forEach((card) => {
      const text = (card.textContent || "").trim().toUpperCase();
      if (letter === "ALL" || text.startsWith(letter) || text.includes(" " + letter)) {
        card.style.display = "";
      } else {
        card.style.display = "none";
      }
    });
  }

  // Clean underscores & add 1-Click WhatsApp Share + Format Badge to every track row
  function enhanceTrackCards() {
    const rows = document.querySelectorAll(
      "#trendingList > div, #latestList > div, #musicList > div, #chartsList > div, .track-item, .track-row"
    );

    rows.forEach((row) => {
      if (row.dataset.nsEnhanced === "1") return;
      row.dataset.nsEnhanced = "1";

      // Clean underscores in text nodes (e.g., Sensational__Official_Video -> Sensational Official Video)
      row.querySelectorAll("strong, b, h3, h4, .track-title, div").forEach((el) => {
        if (el.children.length === 0 && el.textContent.includes("_")) {
          el.textContent = el.textContent.replace(/_+/g, " ").replace(/\s+/g, " ").trim();
        }
      });

      // Add Format Badge (MP3 / 3GP) if download link exists
      const dlLink = row.querySelector("a[download], a[href*='download']");
      if (dlLink && !row.querySelector(".ns-format-badge")) {
        const isVideo = /\.(mp4|3gp)/i.test(dlLink.href || dlLink.textContent);
        const badge = document.createElement("span");
        badge.className = "ns-format-badge";
        badge.textContent = isVideo ? "MP4 / 3GP" : "MP3 • HQ";
        badge.style.cssText =
          "font-size:0.7rem;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.16);color:#10b981;border:1px solid rgba(16,185,129,0.35);margin-left:6px;";
        dlLink.parentElement.insertBefore(badge, dlLink);
      }

      // Add 1-Click WhatsApp Share button
      if (!row.querySelector(".ns-wa-btn")) {
        const titleGuess = (row.querySelector("strong, b, .track-title")?.textContent || "New Hit").trim();
        const shareText = encodeURIComponent(
          `🎵 Download "${titleGuess}" free on NileSongs.com (West Nile & Africa's Latest Music): ${SITE_URL}`
        );
        const waBtn = document.createElement("a");
        waBtn.className = "ns-wa-btn";
        waBtn.href = `https://wa.me{shareText}`;
        waBtn.target = "_blank";
        waBtn.rel = "noopener";
        waBtn.textContent = "WhatsApp";
        waBtn.style.cssText =
          "background:#25D366;color:#000;font-weight:700;font-size:0.78rem;padding:6px 12px;border-radius:999px;display:inline-flex;align-items:center;margin:2px;";

        const actionTarget = dlLink ? dlLink.parentElement : row;
        actionTarget.appendChild(waBtn);
      }
    });
  }

  // Floating WhatsApp Music Submit / Promo Button
  function injectFloatingWhatsApp() {
    if (document.getElementById("nsFloatWa")) return;
    const btn = document.createElement("a");
    btn.id = "nsFloatWa";
    btn.href = `https://wa.me{WHATSAPP_NUMBER}?text=${encodeURIComponent(
      "Hello NileSongs.com! I want to submit my song / book promotion."
    )}`;
    btn.target = "_blank";
    btn.rel = "noopener";
    btn.textContent = "💬 Submit / WhatsApp";
    btn.style.cssText =
      "position:fixed;right:14px;bottom:78px;z-index:95;background:#25D366;color:#000;font-weight:800;font-size:0.82rem;padding:9px 14px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,0.45);";
    document.body.appendChild(btn);
  }

  // Re-run whenever Supabase finishes rendering tracks
  const observer = new MutationObserver(() => enhanceTrackCards());
  document.addEventListener("DOMContentLoaded", () => {
    enhancePage();
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();
