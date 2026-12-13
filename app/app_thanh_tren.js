// 0426z: Chỉ bật thanh tiêu đề kiểu app desktop khi chạy trong bản đóng gói Tauri (.exe)
// Khi mở trên trình duyệt (Edge/Chrome), giữ nguyên 100% bố cục cũ (không thêm thanh trên).
(function (global) {
  const tauriWin = global.__TAURI__ && global.__TAURI__.window && typeof global.__TAURI__.window.getCurrentWindow === "function"
    ? global.__TAURI__.window.getCurrentWindow()
    : null;
  const bar = document.getElementById("thanh-tren");
  if (!tauriWin || !bar) return;

  document.body.classList.add("tauri-app");
  bar.hidden = false;

  // Chuyển 3 nút Trợ lý, H.dẫn, Cài đặt từ đáy cột trái lên góc trên phải thanh tiêu đề (trước cụm — □ ×)
  const phai = bar.querySelector(".tt-phai");
  const winBox = document.getElementById("win-controls");
  ["nut-tro-ly-ai", "nut-huong-dan", "nut-giao-dien", "nut-cai-dat"].forEach(id => {
    const btn = document.getElementById(id);
    if (btn && phai) {
      btn.classList.add("tt-btn");
      if (id === "nut-tro-ly-ai") btn.classList.add("tt-ai");
      phai.insertBefore(btn, winBox || null);
    }
  });

  // 0427cl10: nút — □ ×, nhấp đúp phóng to đã gắn sớm ở app_thanh_tren_som.js
  if (!bar.dataset.som && winBox) winBox.hidden = false;

  // Đồng bộ tên phương án hiện tại lên thanh tiêu đề
  const tenPaEl = document.getElementById("tt-ten-pa");
  const oTenPa = document.getElementById("o-ten-pa");
  function capNhatTenPA() {
    if (!tenPaEl) return;
    let ten = oTenPa && oTenPa.value ? oTenPa.value.trim() : "";
    if (!ten) {
      try {
        const raw = global.localStorage && global.localStorage.getItem("lap_phuong_an_v3");
        if (raw) {
          const s = JSON.parse(raw);
          if (s && s.ten_pa) ten = String(s.ten_pa).trim();
        }
      } catch (_) {}
    }
    tenPaEl.textContent = ten ? "— " + ten : "";
    tenPaEl.title = ten;
  }
  if (oTenPa) {
    oTenPa.addEventListener("input", capNhatTenPA);
    oTenPa.addEventListener("change", capNhatTenPA);
  }
  capNhatTenPA();
  setInterval(capNhatTenPA, 1500);
})(window);
