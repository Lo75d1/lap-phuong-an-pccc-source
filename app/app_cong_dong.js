// 0427cl44 (ní 13/12): hộp "Cộng đồng" — 2 mã QR (nhóm Zalo + trang tải về), quét bằng điện thoại; mở từ menu Tệp và Cài đặt
(function () {
  const DS = [
    { ten: "Nhóm Zalo cộng đồng", mo_ta: "Hỏi đáp, góp ý, báo lỗi", url: "https://zalo.me/g/hypifcpxfysflzml0zgj", qr: "hinh/ui/qr_zalo.svg" },
    { ten: "Trang tải về", mo_ta: "Bản mới nhất, hướng dẫn", url: "https://mophongpccc.io.vn/", qr: "hinh/ui/qr_trang.svg" },
  ];
  let hop = null;
  function tao() {
    hop = document.createElement("div");
    hop.id = "cong-dong";
    hop.hidden = true;
    hop.innerHTML = `
      <div class="cdg-the" role="dialog" aria-modal="true" aria-labelledby="cdg-tieu">
        <button type="button" class="cdg-x" title="Đóng (Esc)" aria-label="Đóng">✕</button>
        <h2 id="cdg-tieu">Kết nối cộng đồng</h2>
        <p class="cdg-phu">Quét mã bằng điện thoại (Zalo hoặc máy ảnh)</p>
        <div class="cdg-ds">${DS.map(d => `
          <div class="cdg-o">
            <img src="${d.qr}" alt="Mã QR ${d.ten}" width="180" height="180">
            <b>${d.ten}</b><small>${d.mo_ta}</small>
            <button type="button" class="cdg-chep" data-url="${d.url}" title="${d.url}">Chép link</button>
          </div>`).join("")}
        </div>
      </div>`;
    document.body.appendChild(hop);
    hop.addEventListener("click", e => {
      if (e.target === hop || e.target.closest(".cdg-x")) return dong();
      const b = e.target.closest(".cdg-chep");
      if (!b) return;
      const xong = () => { const c = b.textContent; b.textContent = "Đã chép ✓"; setTimeout(() => { b.textContent = c; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(b.dataset.url).then(xong, () => {});
    });
  }
  function dong() { if (hop) hop.hidden = true; }
  window.moCongDong = function () {
    if (!hop) tao();
    const m = document.getElementById("menu-tep");
    if (m) m.hidden = true;
    hop.hidden = false;
  };
  document.addEventListener("keydown", e => { if (e.key === "Escape" && hop && !hop.hidden) dong(); });
  const nut = document.getElementById("nut-cong-dong");
  if (nut) nut.addEventListener("click", () => window.moCongDong());
})();
