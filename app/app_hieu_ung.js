// 0427f: Hệ thống hiệu ứng nhẹ nhàng (ripple delegation + nhịp mở thẻ #the), tuân thủ CSP script-src 'self'
(function () {
  "use strict";

  const CHON_RIPPLE = ".chinh, #nut-bat-dau, #nut-xuat-chung, #buoc button, .o-mon, .cd-nut.pri, .hd-ob-ok";
  const mqGiam = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function dangTatHieuUng() {
    return (mqGiam && mqGiam.matches) || document.body.classList.contains("dang-xuat-video");
  }

  // 1. Hiệu ứng ripple cực dịu (1 listener delegation duy nhất)
  document.addEventListener("pointerdown", function (e) {
    if (e.button !== 0 || dangTatHieuUng()) return;
    const nut = e.target && e.target.closest ? e.target.closest(CHON_RIPPLE) : null;
    if (!nut || nut.disabled) return;

    const r = nut.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 0.9;
    if (d <= 0) return;

    const song = document.createElement("span");
    song.className = "hu-ripple";
    song.style.width = d + "px";
    song.style.height = d + "px";
    song.style.left = (e.clientX - r.left - d / 2) + "px";
    song.style.top = (e.clientY - r.top - d / 2) + "px";
    nut.appendChild(song);

    window.setTimeout(function () {
      if (song.parentNode) song.parentNode.removeChild(song);
    }, 450);
  }, { passive: true });

  // 2. Quan sát nhẹ khi #the mở lại (hidden -> hiển thị), không giật khi đang gõ input trong thẻ
  function ganQuanSatThe() {
    const the = document.getElementById("the");
    if (!the || typeof MutationObserver === "undefined") return;

    let truocAn = the.hidden;
    let henXoa = 0;

    const obs = new MutationObserver(function () {
      const dangAn = the.hidden;
      if (truocAn && !dangAn && !dangTatHieuUng()) {
        the.classList.remove("hu-the-vao");
        void the.offsetWidth;
        the.classList.add("hu-the-vao");
        window.clearTimeout(henXoa);
        henXoa = window.setTimeout(function () {
          the.classList.remove("hu-the-vao");
        }, 210);
      }
      truocAn = dangAn;
    });

    obs.observe(the, { attributes: true, attributeFilter: ["hidden"] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ganQuanSatThe, { once: true });
  } else {
    ganQuanSatThe();
  }
})();
