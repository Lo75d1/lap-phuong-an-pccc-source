// 0427cl3 + 0427s32 + 0427cl23: hộp Giới thiệu (dự án cộng đồng) — đọc chữ nhãn, phiên bản và dòng lưu hành từ window.NHAN_DON_VI
(function () {
  const nut = document.getElementById("nut-gioi-thieu");
  if (!nut) return;
  let hop = null;
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function tao() {
    const dv = window.NHAN_DON_VI || {};
    const tenApp = dv.tenApp || "Lập phương án chữa cháy và cứu nạn, cứu hộ";
    const donVi = dv.donVi || "Dự án cộng đồng · dùng miễn phí";
    const phienBan = dv.phienBan ? `?v=${dv.phienBan}` : "";
    const luuHanh = dv.luuHanh || "Phát hành miễn phí";
    const nam = dv.nam || "2026";
    hop = document.createElement("div");
    hop.id = "gioi-thieu";
    hop.hidden = true;
    hop.innerHTML = `
      <div class="gt-the" role="dialog" aria-modal="true" aria-labelledby="gt-tieu">
        <button type="button" class="gt-x" title="Đóng (Esc)" aria-label="Đóng">✕</button>
        <div class="gt-logos">
          <img class="gt-logo" src="hinh/ui/logo_app.png" alt="Logo Lập phương án PCCC">
        </div>
        <h2 id="gt-tieu">${esc(tenApp.toUpperCase())}</h2>
        <div class="gt-vach"></div>
        <p class="gt-dong"><span>Dự án</span>${esc(donVi)}</p>${dv.canhBao ? `<p class="gt-dong"><span>Lưu ý</span>${esc(dv.canhBao)}</p>` : ""}
        <p class="gt-mo-ta">Phần mềm hỗ trợ lập phương án, bố trí lực lượng và phương tiện trên bản đồ, mô phỏng diễn tập theo thời gian và xuất sơ đồ phục vụ công tác huấn luyện.</p>
        <p class="gt-dong gt-cuoi"><span>Phiên bản &amp; phạm vi</span>${esc(phienBan)} · ${esc(luuHanh)} · ${esc(nam)}</p>
        <p class="gt-nguon">Nguồn tài nguyên mở: <a href="https://openmoji.org" target="_blank" rel="noopener">OpenMoji</a> (CC BY-SA 4.0) · Leaflet · OpenStreetMap · Ảnh vệ tinh.</p>
      </div>`;
    document.body.appendChild(hop);
    hop.addEventListener("click", e => { if (e.target === hop || e.target.closest(".gt-x")) dong(); });
  }
  function mo() {
    if (!hop) tao();
    const m = document.getElementById("menu-tep"); if (m) m.hidden = true;
    hop.hidden = false;
  }
  function dong() { if (hop) hop.hidden = true; }
  nut.addEventListener("click", mo);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && hop && !hop.hidden) { e.stopPropagation(); e.preventDefault(); dong(); }
  }, true);
})();
