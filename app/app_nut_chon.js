// 0427s36 (JOB-SUA-36): Hàm dựng nút chọn (.chip-tb) dùng chung cho mọi thẻ & bảng, kèm hình ô 2D nhỏ
(function (W) {
  W.AppModules = W.AppModules || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  // Hình nhỏ 20px cho xe / thiết bị / đơn vị từ hinh/o2d/<ma>.svg (fallback hinh/o/<ma>.png qua data-fb-*, không dùng onerror inline)
  function hinhMonNho(ma, emojiDuPhong) {
    if (!ma) return emojiDuPhong ? `<span class="ic-em" aria-hidden="true">${emojiDuPhong}</span>` : "";
    const m = esc(String(ma));
    return `<img class="ic-chon" src="hinh/o2d/${m}.svg" alt="" draggable="false" data-fb-png="hinh/o/${m}.png" data-fb-an="1">`;
  }

  // Dựng 1 nút chọn chuẩn trong .chip-tb
  // opts: { attrs, label, dang, ma, icon, disabled, mo, title, cls }
  function nutChon(opts) {
    const o = opts || {};
    const cls = [];
    if (o.cls) cls.push(o.cls);
    if (o.dang) cls.push("dang");
    if (o.mo) cls.push("mo-viec");
    const classAttr = cls.length ? ` class="${cls.join(" ")}"` : "";
    const disAttr = o.disabled ? " disabled" : "";
    const titleAttr = o.title ? ` title="${esc(o.title)}"` : "";
    const ic = o.ma ? hinhMonNho(o.ma, o.icon) : (o.icon ? `<span class="ic-em" aria-hidden="true">${o.icon}</span>` : "");
    // Bỏ dấu ✓ dư ở cuối nhãn vì CSS .chip-tb > button.dang::after tự gắn ✓ đồng bộ
    const txt = String(o.label == null ? "" : o.label).replace(/\s*✓\s*$/, "");
    return `<button type="button"${o.attrs ? " " + o.attrs : ""}${classAttr}${disAttr}${titleAttr}>${ic}<span class="chu-chon">${esc(txt)}</span></button>`;
  }

  function hangNutChon(dsHtml, extraStyle) {
    const st = extraStyle ? ` style="${extraStyle}"` : "";
    return `<div class="chip-tb"${st}>${Array.isArray(dsHtml) ? dsHtml.join("") : (dsHtml || "")}</div>`;
  }

  W.AppModules.hinhMonNho = hinhMonNho;
  W.AppModules.nutChon = nutChon;
  W.AppModules.hangNutChon = hangNutChon;
})(window);
