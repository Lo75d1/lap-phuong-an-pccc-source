// 0427s38 (JOB-SUA-38): Quản lý chế độ giao diện Sáng / Tối / Theo Windows (chạy sớm ở <head> để không nháy trắng)
(function (W) {
  const KHOA = "lpa_giao_dien";
  const HOP_LE = new Set(["sang", "toi", "he_thong"]);
  const mq = W.matchMedia ? W.matchMedia("(prefers-color-scheme: dark)") : null;

  function docChon() {
    try {
      const v = W.localStorage && W.localStorage.getItem(KHOA);
      return HOP_LE.has(v) ? v : "he_thong";
    } catch (_) {
      return "he_thong";
    }
  }

  function tinhThucTe(chon) {
    if (chon === "toi") return "toi";
    if (chon === "sang") return "sang";
    return (mq && mq.matches) ? "toi" : "sang";
  }

  function capNhatNut() {
    const chon = docChon();
    const thuc = tinhThucTe(chon);
    const laToi = thuc === "toi";
    const btn = document.getElementById("nut-giao-dien");
    if (btn) {
      const ic = btn.querySelector(".gd-ic");
      const sp = btn.querySelector("span");
      if (ic) {
        ic.innerHTML = laToi
          ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'
          : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
      }
      if (sp) sp.textContent = laToi ? "Sáng" : "Tối";
      const nhanChon = chon === "he_thong" ? "Theo Windows" : (chon === "toi" ? "Tối" : "Sáng");
      btn.title = `Giao diện: ${nhanChon} — bấm để chuyển ${laToi ? "Sáng" : "Tối"}`;
      btn.setAttribute("aria-pressed", laToi ? "true" : "false");
    }
    document.querySelectorAll("[data-gd-chon]").forEach(b => {
      b.classList.toggle("dang", b.dataset.gdChon === chon);
    });
  }

  function apDung(chon) {
    const c = HOP_LE.has(chon) ? chon : docChon();
    const thuc = tinhThucTe(c);
    document.documentElement.setAttribute("data-giao-dien", thuc);
    document.documentElement.setAttribute("data-giao-dien-chon", c);
    capNhatNut();
    return thuc;
  }

  function dat(chon) {
    const c = HOP_LE.has(chon) ? chon : "he_thong";
    try { if (W.localStorage) W.localStorage.setItem(KHOA, c); } catch (_) {}
    return apDung(c);
  }

  function chuyenNhanh() {
    const laToi = tinhThucTe(docChon()) === "toi";
    return dat(laToi ? "sang" : "toi");
  }

  function htmlChon() {
    const chon = docChon();
    const muc = [
      ["sang", "☀ Sáng"],
      ["toi", "🌙 Tối"],
      ["he_thong", "🖥 Theo Windows"]
    ];
    return `<section class="cd-nhom cd-nhom-gd" data-nhom="giao_dien">
      <div class="cd-nhom-dau"><div class="cd-nhom-ten">Giao diện hiển thị</div></div>
      <div class="chip-tb" style="margin:6px 0 2px">${muc.map(([v, t]) =>
        `<button type="button" data-gd-chon="${v}" class="${chon === v ? "dang" : ""}">${t}</button>`
      ).join("")}</div>
      <div style="font-size:12px;color:var(--phu);margin-top:4px">Bản đồ vệ tinh, hình xe/người và bản xuất sơ đồ PC08 (đen trắng) luôn giữ nguyên màu.</div>
    </section>`;
  }

  function ganSuKien(root) {
    if (!root) return;
    root.querySelectorAll("[data-gd-chon]").forEach(b => {
      b.onclick = () => dat(b.dataset.gdChon);
    });
  }

  // Áp ngay lập tức trước khi màn chờ hiện để không bị nháy trắng
  apDung(docChon());

  if (mq && typeof mq.addEventListener === "function") {
    mq.addEventListener("change", () => {
      if (docChon() === "he_thong") apDung("he_thong");
    });
  }

  function khoiTaoNut() {
    const btn = document.getElementById("nut-giao-dien");
    if (btn && !btn.dataset.gdGan) {
      btn.dataset.gdGan = "1";
      btn.addEventListener("click", chuyenNhanh);
    }
    capNhatNut();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", khoiTaoNut);
  } else {
    khoiTaoNut();
  }

  W.AppGiaoDien = { KHOA, docChon, dangToi: () => tinhThucTe(docChon()) === "toi", apDung, dat, chuyenNhanh, htmlChon, ganSuKien };
})(window);
