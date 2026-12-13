// 0427cl10 (Claude): chạy NGAY sau <header> (trước khi nạp mấy MB script) để lúc màn chờ còn hiện,
// thanh tiêu đề exe đã có — kéo cửa sổ, thu nhỏ, phóng to, đóng được; màn chờ chừa 38px trên cùng.
(function (global) {
  const tauriWin = global.__TAURI__ && global.__TAURI__.window && typeof global.__TAURI__.window.getCurrentWindow === "function"
    ? global.__TAURI__.window.getCurrentWindow() : null;
  const bar = document.getElementById("thanh-tren");
  if (!tauriWin || !bar) return;
  document.body.classList.add("tauri-app");
  bar.hidden = false;
  bar.dataset.som = "1";
  const man = document.getElementById("man-cho");
  if (man) man.style.top = "38px";
  const winBox = document.getElementById("win-controls");
  if (winBox) {
    winBox.hidden = false;
    const gan = (id, f) => { const b = document.getElementById(id); if (b) b.addEventListener("click", f); };
    gan("win-min", () => tauriWin.minimize());
    gan("win-max", () => tauriWin.toggleMaximize());
    gan("win-close", () => tauriWin.close());
  }
  bar.addEventListener("dblclick", e => {
    if (e.target.closest("button, input, a")) return;
    tauriWin.toggleMaximize();
  });
})(window);
