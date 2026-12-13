// 0427cl6 (ní 09/12: "xuất xong ko hiện vị trí xuất file"): mọi lần app lưu file bằng <a download>
// (phương án .json, cài đặt .json, sơ đồ .png, video) đều hiện thẻ nhỏ góc dưới: tên file + nơi lưu (thư mục Tải về / Downloads).
// Bản PDF đi qua hộp In của Windows nên người dùng tự chọn chỗ lưu ở đó.
(function () {
  const goc = HTMLAnchorElement.prototype.click;
  let the = null, hen = null;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function baoDaLuu(ten) {
    if (!the) {
      the = document.createElement("div");
      the.id = "bao-da-luu";
      the.setAttribute("role", "status");
      the.addEventListener("click", e => { if (e.target.closest(".bdl-dong")) an(); });
      document.body.appendChild(the);
    }
    the.innerHTML = `<span class="bdl-icon">✅</span><div class="bdl-chu"><b>Đã lưu file</b><span class="bdl-ten">${esc(ten)}</span><small>Nằm trong thư mục <b>Tải về (Downloads)</b> của máy</small></div><button type="button" class="bdl-dong" title="Đóng">✕</button>`;
    the.hidden = false;
    the.classList.remove("hien"); void the.offsetWidth; the.classList.add("hien");
    clearTimeout(hen); hen = setTimeout(an, 9000);
  }
  function an() { if (the) { the.classList.remove("hien"); the.hidden = true; } }
  HTMLAnchorElement.prototype.click = function () {
    const r = goc.apply(this, arguments);
    try { if (this.hasAttribute("download") && this.download) baoDaLuu(this.download); } catch (_) {}
    return r;
  };
  window.baoDaLuu = baoDaLuu;
})();
