// Thư viện hình nhìn từ trên xuống (SVG tự vẽ) cho cảnh triển khai: xe, người, thiết bị.
// Đơn vị vẽ: xăng-ti-mét. Đầu xe / mặt người hướng lên (phía y = 0). Khi đặt lên bản đồ thì xoay theo hướng (0 = bắc).
// Quy định hình: không logo, không chữ đơn vị, không biển số. Áo Cảnh sát PCCC màu xanh than; chiến sĩ dải phản quang vàng,
// chỉ huy dải vàng–đỏ–vàng (bộ nhớ dự án, 26/11/2026). Không vẽ áo vàng, không rằn ri.
(function (goc) {
  "use strict";
  let dem = 0;
  const id = t => `hv${++dem}${t}`;
  const svg = (w, h, noi) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-20} ${-20} ${w + 40} ${h + 40}" width="100%" height="100%" preserveAspectRatio="none">${noi}</svg>`;
  const bong = (w, h, r) => { const f = id("b"); return `<defs><filter id="${f}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs><rect x="6" y="10" width="${w}" height="${h}" rx="${r}" fill="#000" opacity=".45" filter="url(#${f})"/>`; };
  const doc = (x1, y1, x2, y2, mau, ten) => { const g = id(ten || "g"); return [`<linearGradient id="${g}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${mau.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`, `url(#${g})`]; };

  // ---------------- XE ----------------
  // Khung chung xe chữa cháy: cabin kép phía trước, thân hộp, nóc có lối đi, thang, ống hút, lăng giá.
  function xeChuaChay(o) {
    const W = o.rong, Lg = o.dai, cab = o.cabin || Math.min(240, Lg * 0.3), sau = Lg - 18;
    const [gCab, uCab] = doc(0, 0, 1, 0, [[0, "#8f1a1f"], [.18, "#d4282f"], [.5, "#e8343a"], [.82, "#d4282f"], [1, "#8f1a1f"]], "cab");
    const [gThan, uThan] = doc(0, 0, 1, 0, [[0, "#7d151a"], [.1, "#c4242a"], [.5, "#d92e34"], [.9, "#c4242a"], [1, "#7d151a"]], "than");
    const [gNhom, uNhom] = doc(0, 0, 1, 0, [[0, "#8e979f"], [.5, "#d6dce1"], [1, "#8e979f"]], "nhom");
    const [gKinh, uKinh] = doc(0, 0, 0, 1, [[0, "#0d1620"], [1, "#2c4458"]], "kinh");
    let s = `<defs>${gCab}${gThan}${gNhom}${gKinh}</defs>` + bong(W, Lg, 22);
    // gương chiếu hậu thò ra hai bên cabin
    s += `<rect x="-16" y="${cab * .18}" width="18" height="12" rx="3" fill="#1b1f24"/><rect x="${W - 2}" y="${cab * .18}" width="18" height="12" rx="3" fill="#1b1f24"/>`;
    // cabin
    s += `<rect x="0" y="0" width="${W}" height="${cab}" rx="26" fill="${uCab}" stroke="#4d0d10" stroke-width="3"/>`;
    s += `<path d="M14 14 Q${W / 2} -2 ${W - 14} 14 L${W - 20} ${cab * .2} L20 ${cab * .2} Z" fill="${uKinh}"/>`;          // kính chắn gió
    s += `<rect x="${W * .2}" y="${cab * .32}" width="${W * .6}" height="18" rx="7" fill="#1a2430"/>`;                     // giàn đèn ưu tiên
    s += `<rect x="${W * .22}" y="${cab * .32 + 3}" width="${W * .17}" height="12" rx="5" fill="#2f7bff"/><rect x="${W * .41}" y="${cab * .32 + 3}" width="${W * .18}" height="12" rx="5" fill="#ff2b3a"/><rect x="${W * .61}" y="${cab * .32 + 3}" width="${W * .17}" height="12" rx="5" fill="#2f7bff"/>`;
    s += `<rect x="${W * .1}" y="${cab * .55}" width="${W * .8}" height="${cab * .36}" rx="12" fill="#000" opacity=".12"/>`; // nóc cabin sau
    s += `<rect x="12" y="${cab * .5}" width="${W - 24}" height="5" fill="#000" opacity=".18"/>`;
    // khe giữa cabin và thân
    s += `<rect x="6" y="${cab}" width="${W - 12}" height="10" fill="#1a1d21"/>`;
    // thân
    const y0 = cab + 10, Lt = sau - y0;
    s += `<rect x="0" y="${y0}" width="${W}" height="${Lt}" rx="8" fill="${uThan}" stroke="#4d0d10" stroke-width="3"/>`;
    // dải phản quang hai mép
    s += `<rect x="3" y="${y0 + 6}" width="6" height="${Lt - 12}" fill="#ffd21f" opacity=".85"/><rect x="${W - 9}" y="${y0 + 6}" width="6" height="${Lt - 12}" fill="#ffd21f" opacity=".85"/>`;
    // vạch cửa cuốn các hộc dụng cụ (thấy mép)
    for (let y = y0 + Lt * .1; y < sau - 20; y += Lt * .17) s += `<rect x="0" y="${y}" width="10" height="3" fill="#3a0b0e"/><rect x="${W - 10}" y="${y}" width="10" height="3" fill="#3a0b0e"/>`;
    // lối đi nhôm giữa nóc (gân chống trượt)
    const xL = W * .36, wL = W * .28;
    s += `<rect x="${xL}" y="${y0 + 12}" width="${wL}" height="${Lt - 24}" rx="4" fill="${uNhom}"/>`;
    for (let y = y0 + 20; y < sau - 16; y += 14) s += `<path d="M${xL + 6} ${y} l8 6 M${xL + wL / 2} ${y} l8 6 M${xL + wL - 16} ${y} l8 6" stroke="#7b848c" stroke-width="2"/>`;
    // nắp téc nước
    if (o.tec !== false) s += `<circle cx="${W / 2}" cy="${y0 + Lt * .55}" r="${Math.min(30, wL * .55)}" fill="#b9c1c8" stroke="#5f6870" stroke-width="4"/><circle cx="${W / 2}" cy="${y0 + Lt * .55}" r="${Math.min(14, wL * .25)}" fill="#7b848c"/>`;
    // thang trên nóc (bên trái)
    const xT = W * .08, wT = W * .2;
    s += `<rect x="${xT}" y="${y0 + 18}" width="${wT}" height="${Lt * .78}" fill="none" stroke="#c8cfd5" stroke-width="7"/>`;
    for (let y = y0 + 34; y < y0 + 18 + Lt * .78; y += 26) s += `<line x1="${xT}" y1="${y}" x2="${xT + wT}" y2="${y}" stroke="#aab3bb" stroke-width="4"/>`;
    // ống hút (bên phải): 2 ống đen
    s += `<rect x="${W * .7}" y="${y0 + 22}" width="${W * .09}" height="${Lt * .7}" rx="10" fill="#15181b"/><rect x="${W * .81}" y="${y0 + 22}" width="${W * .09}" height="${Lt * .7}" rx="10" fill="#15181b"/>`;
    for (let y = y0 + 30; y < y0 + 22 + Lt * .7; y += 12) s += `<line x1="${W * .7}" y1="${y}" x2="${W * .9}" y2="${y}" stroke="#2f353a" stroke-width="2"/>`;
    // lăng giá trên nóc, gần cabin
    if (o.lang_gia !== false) s += `<circle cx="${W / 2}" cy="${y0 + 34}" r="20" fill="#2d3238" stroke="#9aa3ab" stroke-width="4"/><rect x="${W / 2 - 6}" y="${y0 - 6}" width="12" height="40" rx="5" fill="#c9d0d6"/>`;
    // bậc sau
    s += `<rect x="4" y="${sau}" width="${W - 8}" height="18" rx="4" fill="${uNhom}" stroke="#5f6870" stroke-width="2"/>`;
    s += `<rect x="10" y="${sau - 4}" width="16" height="6" fill="#ff3b30"/><rect x="${W - 26}" y="${sau - 4}" width="16" height="6" fill="#ff3b30"/>`;
    return svg(W, Lg, s);
  }

  function xeThang(o) {
    const W = o.rong, Lg = o.dai, cab = 230;
    let s = xeChuaChay({ rong: W, dai: Lg, cabin: cab, tec: false, lang_gia: false }).replace(/^<svg[^>]*>|<\/svg>$/g, "");
    // mâm xoay phía sau + cần thang gác về trước, chồm qua cabin
    const cx = W / 2, cy = Lg - 140;
    s += `<circle cx="${cx}" cy="${cy}" r="${W * .42}" fill="#6c757d" stroke="#2b3035" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="${W * .3}" fill="#c4242a"/>`;
    s += `<rect x="${cx - W * .2}" y="-60" width="${W * .4}" height="${cy + 60}" rx="6" fill="#d8dde2" stroke="#6d757c" stroke-width="5"/>`;
    for (let y = -40; y < cy; y += 22) s += `<line x1="${cx - W * .2}" y1="${y}" x2="${cx + W * .2}" y2="${y}" stroke="#8d969e" stroke-width="4"/>`;
    s += `<rect x="${cx - W * .26}" y="-100" width="${W * .52}" height="48" rx="8" fill="#e9eef2" stroke="#4f575e" stroke-width="5"/>`; // giỏ thang
    return svg(W, Lg, s);
  }

  function xeChiHuy(o) {
    const W = o.rong || 190, Lg = o.dai || 480;
    const [g, u] = doc(0, 0, 1, 0, [[0, "#8f1a1f"], [.2, "#d4282f"], [.5, "#ea363c"], [.8, "#d4282f"], [1, "#8f1a1f"]], "ch");
    const [gk, uk] = doc(0, 0, 0, 1, [[0, "#0d1620"], [1, "#30485c"]], "k");
    let s = `<defs>${g}${gk}</defs>` + bong(W, Lg, 60);
    s += `<rect x="-12" y="${Lg * .3}" width="14" height="10" rx="3" fill="#1b1f24"/><rect x="${W - 2}" y="${Lg * .3}" width="14" height="10" rx="3" fill="#1b1f24"/>`;
    s += `<rect x="0" y="0" width="${W}" height="${Lg}" rx="60" fill="${u}" stroke="#4d0d10" stroke-width="3"/>`;
    s += `<path d="M18 ${Lg * .16} Q${W / 2} ${Lg * .1} ${W - 18} ${Lg * .16} L${W - 24} ${Lg * .3} L24 ${Lg * .3} Z" fill="${uk}"/>`;   // kính trước
    s += `<rect x="20" y="${Lg * .3}" width="${W - 40}" height="${Lg * .5}" rx="18" fill="#000" opacity=".1"/>`;
    s += `<rect x="${W * .18}" y="${Lg * .34}" width="${W * .64}" height="16" rx="6" fill="#1a2430"/><rect x="${W * .2}" y="${Lg * .34 + 3}" width="${W * .28}" height="10" rx="4" fill="#2f7bff"/><rect x="${W * .52}" y="${Lg * .34 + 3}" width="${W * .28}" height="10" rx="4" fill="#ff2b3a"/>`;
    s += `<path d="M24 ${Lg * .84} L${W - 24} ${Lg * .84} L${W - 18} ${Lg * .94} Q${W / 2} ${Lg * .98} 18 ${Lg * .94} Z" fill="${uk}"/>`;  // kính sau
    s += `<rect x="${W / 2 - 10}" y="${Lg * .56}" width="20" height="${Lg * .2}" rx="4" fill="#ffd21f"/>`;                  // dải phản quang nóc
    return svg(W, Lg, s);
  }

  function xeCuuNan(o) {
    const W = o.rong || 249, Lg = o.dai || 820;
    let s = xeChuaChay({ rong: W, dai: Lg, tec: false, lang_gia: false }).replace(/^<svg[^>]*>|<\/svg>$/g, "");
    // cần cẩu gập + cột đèn chiếu sáng + hộp thiết bị
    const y = Lg * .62;
    s += `<rect x="${W * .3}" y="${y - 20}" width="${W * .4}" height="${W * .4}" rx="10" fill="#f2c200" stroke="#6b5600" stroke-width="5"/>`;
    s += `<rect x="${W * .44}" y="${Lg * .3}" width="${W * .12}" height="${y - Lg * .3}" rx="6" fill="#f2c200" stroke="#6b5600" stroke-width="4"/>`;
    s += `<circle cx="${W / 2}" cy="${Lg * .86}" r="${W * .14}" fill="#2a2f35" stroke="#c9d0d6" stroke-width="5"/><circle cx="${W / 2}" cy="${Lg * .86}" r="${W * .06}" fill="#fff6c2"/>`;
    return svg(W, Lg, s);
  }

  function xeCuuThuong(o) {
    const W = o.rong || 205, Lg = o.dai || 560;
    const [g, u] = doc(0, 0, 1, 0, [[0, "#b9c0c6"], [.15, "#f4f6f8"], [.5, "#ffffff"], [.85, "#f4f6f8"], [1, "#b9c0c6"]], "ct");
    const [gk, uk] = doc(0, 0, 0, 1, [[0, "#0d1620"], [1, "#30485c"]], "k");
    let s = `<defs>${g}${gk}</defs>` + bong(W, Lg, 30);
    s += `<rect x="-12" y="${Lg * .1}" width="14" height="10" rx="3" fill="#1b1f24"/><rect x="${W - 2}" y="${Lg * .1}" width="14" height="10" rx="3" fill="#1b1f24"/>`;
    s += `<rect x="0" y="0" width="${W}" height="${Lg}" rx="32" fill="${u}" stroke="#5d656c" stroke-width="3"/>`;
    s += `<path d="M16 14 Q${W / 2} 0 ${W - 16} 14 L${W - 22} ${Lg * .14} L22 ${Lg * .14} Z" fill="${uk}"/>`;
    s += `<rect x="${W * .18}" y="${Lg * .17}" width="${W * .64}" height="16" rx="6" fill="#1a2430"/><rect x="${W * .2}" y="${Lg * .17 + 3}" width="${W * .28}" height="10" rx="4" fill="#2f7bff"/><rect x="${W * .52}" y="${Lg * .17 + 3}" width="${W * .28}" height="10" rx="4" fill="#ff2b3a"/>`;
    s += `<rect x="3" y="${Lg * .3}" width="8" height="${Lg * .62}" fill="#e0262d"/><rect x="${W - 11}" y="${Lg * .3}" width="8" height="${Lg * .62}" fill="#e0262d"/>`; // sọc đỏ hai bên
    s += `<rect x="${W * .3}" y="${Lg * .45}" width="${W * .4}" height="${Lg * .2}" rx="10" fill="#d7dde2"/>`;            // cửa nóc / điều hòa
    s += `<text x="${W / 2}" y="${Lg * .8}" font-family="Arial" font-weight="700" font-size="${W * .26}" fill="#e0262d" text-anchor="middle">115</text>`;
    return svg(W, Lg, s);
  }

  function bomKhiengTay(o) {
    const W = o.rong || 60, Lg = o.dai || 70;
    let s = bong(W, Lg, 8);
    s += `<rect x="0" y="6" width="${W}" height="${Lg - 12}" rx="6" fill="none" stroke="#c4242a" stroke-width="7"/>`;          // khung ống
    s += `<rect x="-12" y="${Lg * .25}" width="12" height="8" rx="3" fill="#2b3035"/><rect x="${W}" y="${Lg * .25}" width="12" height="8" rx="3" fill="#2b3035"/><rect x="-12" y="${Lg * .7}" width="12" height="8" rx="3" fill="#2b3035"/><rect x="${W}" y="${Lg * .7}" width="12" height="8" rx="3" fill="#2b3035"/>`; // tay khiêng
    s += `<rect x="${W * .15}" y="${Lg * .15}" width="${W * .7}" height="${Lg * .4}" rx="6" fill="#e8343a"/><rect x="${W * .25}" y="${Lg * .22}" width="${W * .5}" height="${Lg * .14}" rx="3" fill="#2b3035"/>`;
    s += `<circle cx="${W / 2}" cy="${Lg * .72}" r="${W * .2}" fill="#9aa3ab" stroke="#4f575e" stroke-width="4"/>`;              // buồng bơm
    return svg(W, Lg, s);
  }

  // ---------------- NGƯỜI ----------------
  // Nhìn từ trên: mũ (tròn), vai (bầu dục xanh than) có dải phản quang, tay theo tư thế. Kích thước ~ 60 × 60 cm.
  function nguoi(o) {
    const W = 64, Lg = 64, cx = 32, cy = 34;
    const ao = o.dan_thuong ? "#5b6b7d" : "#1d2b45";
    const daiP = o.chi_huy ? ["#ffd21f", "#e0262d", "#ffd21f"] : ["#ffd21f"];
    let s = bong(W, Lg, 30).replace('rx="30"', 'rx="30" ry="22"');
    // bình thở sau lưng
    if (o.binh_tho) s += `<rect x="${cx - 9}" y="${cy + 6}" width="18" height="26" rx="9" fill="#3a3f45" stroke="#14171a" stroke-width="2"/>`;
    // tay
    const tay = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ao}" stroke-width="9" stroke-linecap="round"/>`;
    if (o.tu_the === "cam_lang") { s += tay(cx - 18, cy, cx - 6, cy - 22) + tay(cx + 18, cy, cx + 6, cy - 20); s += `<rect x="${cx - 4}" y="${cy - 52}" width="8" height="34" rx="3" fill="#c9d0d6" stroke="#5f6870" stroke-width="2"/><path d="M${cx} ${cy - 18} Q${cx + 10} ${cy + 20} ${cx + 4} ${cy + 40}" stroke="#3b6fb6" stroke-width="7" fill="none"/>`; }
    else if (o.tu_the === "keo_voi") { s += tay(cx - 18, cy, cx - 24, cy + 14) + tay(cx + 18, cy, cx + 22, cy - 12); s += `<path d="M${cx + 22} ${cy - 12} Q${cx + 34} ${cy + 10} ${cx + 18} ${cy + 40}" stroke="#3b6fb6" stroke-width="7" fill="none"/>`; }
    else if (o.tu_the === "vac_cuon") { s += tay(cx - 18, cy, cx - 22, cy + 12) + tay(cx + 18, cy, cx + 20, cy - 6); s += `<circle cx="${cx + 20}" cy="${cy - 4}" r="13" fill="none" stroke="#3b6fb6" stroke-width="6"/><circle cx="${cx + 20}" cy="${cy - 4}" r="5" fill="none" stroke="#3b6fb6" stroke-width="4"/>`; }
    else if (o.tu_the === "van_hanh") { s += tay(cx - 18, cy, cx - 12, cy - 16) + tay(cx + 18, cy, cx + 12, cy - 16); s += `<rect x="${cx - 22}" y="${cy - 30}" width="44" height="9" rx="2" fill="#9aa3ab" stroke="#4f575e" stroke-width="2"/>`; }
    else if (o.tu_the === "chi_tay") { s += tay(cx - 18, cy, cx - 22, cy + 12) + tay(cx + 18, cy, cx + 30, cy - 22); }
    else s += tay(cx - 18, cy, cx - 22, cy + 12) + tay(cx + 18, cy, cx + 22, cy + 12);
    // vai
    s += `<ellipse cx="${cx}" cy="${cy}" rx="22" ry="12" fill="${ao}" stroke="#0b111c" stroke-width="2"/>`;
    if (!o.dan_thuong) daiP.forEach((m, i) => { const dy = (i - (daiP.length - 1) / 2) * 3.2; s += `<path d="M${cx - 20} ${cy + dy} Q${cx} ${cy - 6 + dy} ${cx + 20} ${cy + dy}" stroke="${m}" stroke-width="3" fill="none"/>`; });
    // mũ (đầu)
    if (o.dan_thuong) s += `<circle cx="${cx}" cy="${cy - 2}" r="9" fill="#2b211b"/>`;
    else { s += `<circle cx="${cx}" cy="${cy - 3}" r="11" fill="#e9ecef" stroke="#6c757d" stroke-width="2"/>`; s += `<circle cx="${cx}" cy="${cy - 3}" r="7.5" fill="none" stroke="${o.chi_huy ? "#e0262d" : "#ffd21f"}" stroke-width="2.4"/>`; }
    if (o.binh_tho) s += `<rect x="${cx - 6}" y="${cy - 16}" width="12" height="6" rx="3" fill="#14171a"/>`; // mặt nạ
    if (o.den) s += `<rect x="${cx - 26}" y="${cy - 24}" width="6" height="14" rx="2" fill="#2b3035"/><path d="M${cx - 23} ${cy - 24} l-10 -24 l20 0 z" fill="#fff6a8" opacity=".6"/>`;
    if (o.bo_dam) s += `<rect x="${cx + 12}" y="${cy - 10}" width="6" height="10" rx="2" fill="#14171a"/>`;
    return svg(W, Lg, s);
  }
  function nanNhan() { // nằm ngửa, dài ~170 cm, đầu hướng lên
    const W = 60, Lg = 175;
    let s = bong(W, Lg, 26);
    s += `<rect x="12" y="28" width="36" height="62" rx="14" fill="#4f6d8f"/>`;                                  // thân áo
    s += `<rect x="4" y="34" width="9" height="48" rx="4" fill="#4f6d8f"/><rect x="47" y="34" width="9" height="48" rx="4" fill="#4f6d8f"/>`;
    s += `<rect x="14" y="88" width="14" height="80" rx="6" fill="#3a3f45"/><rect x="32" y="88" width="14" height="80" rx="6" fill="#3a3f45"/>`;
    s += `<circle cx="30" cy="14" r="12" fill="#c99a76"/><path d="M18 12 Q30 -4 42 12" fill="#2b211b"/>`;
    return svg(W, Lg, s);
  }

  // ---------------- THIẾT BỊ ----------------
  const langB = () => svg(12, 40, `<rect x="2" y="0" width="8" height="40" rx="3" fill="#c9d0d6" stroke="#4f575e" stroke-width="2"/><rect x="0" y="26" width="12" height="10" rx="2" fill="#2b3035"/>`);
  const langA = () => svg(16, 55, `<rect x="2" y="0" width="12" height="55" rx="4" fill="#c9d0d6" stroke="#4f575e" stroke-width="2"/><rect x="0" y="36" width="16" height="12" rx="2" fill="#2b3035"/>`);
  const chacBa = () => svg(40, 36, `<path d="M20 36 L20 18 M20 18 L4 2 M20 18 L36 2" stroke="#b6bec5" stroke-width="9" stroke-linecap="round"/><circle cx="20" cy="18" r="8" fill="#8d969e"/>`);
  const cuonVoi = () => svg(52, 52, bong(52, 52, 26) + `<circle cx="26" cy="26" r="24" fill="#2d63a8"/>` + [18, 12, 6].map(r => `<circle cx="26" cy="26" r="${r}" fill="none" stroke="#1b3f70" stroke-width="2"/>`).join("") + `<rect x="38" y="20" width="12" height="12" rx="2" fill="#b6bec5"/>`);
  const truNuoc = () => svg(40, 40, bong(40, 40, 20) + `<circle cx="20" cy="20" r="18" fill="#d4282f" stroke="#6b1013" stroke-width="3"/><circle cx="20" cy="20" r="7" fill="#7b848c"/><rect x="-6" y="16" width="10" height="8" fill="#9aa3ab"/><rect x="36" y="16" width="10" height="8" fill="#9aa3ab"/>`);
  const demHoi = () => svg(300, 300, bong(300, 300, 30) + `<rect x="0" y="0" width="300" height="300" rx="30" fill="#f2c200" stroke="#8a6d00" stroke-width="6"/><rect x="40" y="40" width="220" height="220" rx="20" fill="#e0262d"/><rect x="100" y="100" width="100" height="100" rx="12" fill="#f2c200"/>`);
  const thang3 = () => { let s = `<rect x="0" y="0" width="50" height="1000" fill="none" stroke="#c9d0d6" stroke-width="7"/><rect x="6" y="0" width="38" height="1000" fill="none" stroke="#9aa3ab" stroke-width="4"/>`; for (let y = 20; y < 1000; y += 30) s += `<line x1="0" y1="${y}" x2="50" y2="${y}" stroke="#aab3bb" stroke-width="4"/>`; return svg(50, 1000, s); };

  // Mảnh rời để xoay: thân xe thang (không cần), một đoạn cần thang, giỏ thang, lăng giá.
  function xeThangThan(o) {
    const W = o.rong, Lg = o.dai;
    let s = xeChuaChay({ rong: W, dai: Lg, cabin: 230, tec: false, lang_gia: false }).replace(/^<svg[^>]*>|<\/svg>$/g, "");
    const cy = Lg - 140;
    s += `<circle cx="${W / 2}" cy="${cy}" r="${W * .42}" fill="#6c757d" stroke="#2b3035" stroke-width="5"/><circle cx="${W / 2}" cy="${cy}" r="${W * .3}" fill="#c4242a"/>`;
    return svg(W, Lg, s);
  }
  function canThang(o) {
    const W = o.rong, Lg = o.dai;
    let s = `<rect x="0" y="0" width="12" height="${Lg}" fill="#d8dde2" stroke="#6d757c" stroke-width="3"/><rect x="${W - 12}" y="0" width="12" height="${Lg}" fill="#d8dde2" stroke="#6d757c" stroke-width="3"/>`;
    for (let y = 15; y < Lg; y += 30) s += `<rect x="12" y="${y}" width="${W - 24}" height="6" fill="#aab3bb"/>`;
    return svg(W, Lg, s);
  }
  const gioThang = o => svg(o.rong, o.dai, `<rect x="0" y="0" width="${o.rong}" height="${o.dai}" rx="8" fill="#e9eef2" stroke="#4f575e" stroke-width="8"/><rect x="14" y="14" width="${o.rong - 28}" height="${o.dai - 28}" fill="#9aa3ab"/>`);
  const langGia = o => svg(o.rong, o.dai, `<circle cx="${o.rong / 2}" cy="${o.dai - o.rong / 2}" r="${o.rong / 2 - 2}" fill="#2d3238" stroke="#9aa3ab" stroke-width="5"/><rect x="${o.rong / 2 - 8}" y="0" width="16" height="${o.dai - o.rong / 2}" rx="6" fill="#c9d0d6" stroke="#5f6870" stroke-width="2"/>`);

  // ---------------- DANH MỤC ----------------
  // dai_m, rong_m: kích thước vẽ. Xe Hiệp Hòa lấy theo catalogue (du_lieu.js); loại khác là cỡ ước để vẽ (ghi uoc: true).
  const DM = {
    xe: {
      hh_isuzu_fvr_5: { ten: "Xe chữa cháy FVR téc 5.000 L", dai_m: 7.86, rong_m: 2.485, ve: o => xeChuaChay(o) },
      hh_isuzu_fvr_4: { ten: "Xe chữa cháy FVR téc 4.000 L", dai_m: 8.05, rong_m: 2.495, ve: o => xeChuaChay(o) },
      hh_isuzu_frr: { ten: "Xe chữa cháy FRR téc 3.800 L", dai_m: 6.6, rong_m: 2.29, ve: o => xeChuaChay(o) },
      hh_isuzu_nqr: { ten: "Xe chữa cháy NQR téc 2.200 L", dai_m: 6.36, rong_m: 2.0, ve: o => xeChuaChay(Object.assign({ cabin: 200 }, o)) },
      xe_thang: { ten: "Xe thang (hình liền, dùng khi thu thang)", dai_m: 10.5, rong_m: 2.5, uoc: true, ve: o => xeThang(o) },
      // xe thang tách mảnh: thân + mâm (tâm mâm cách đuôi 1,4 m), cần ghép nhiều đoạn 4 m, giỏ ở đầu cần
      xe_thang_than: { ten: "Xe thang: thân và mâm xoay", dai_m: 10.5, rong_m: 2.5, uoc: true, tam_mam_tu_duoi_m: 1.4, ve: o => xeThangThan(o) },
      xe_thang_can: { ten: "Xe thang: một đoạn cần", dai_m: 4.0, rong_m: 0.9, uoc: true, ve: o => canThang(o) },
      xe_thang_gio: { ten: "Xe thang: giỏ", dai_m: 1.2, rong_m: 2.0, uoc: true, ve: o => gioThang(o) },
      lang_gia: { ten: "Lăng giá (xoay)", dai_m: 1.35, rong_m: 1.05, uoc: true, tam_xoay: "đế tròn ở đuôi hình", ve: o => langGia(o) },
      xe_cnch: { ten: "Xe cứu nạn cứu hộ", dai_m: 8.2, rong_m: 2.49, uoc: true, ve: o => xeCuuNan(o) },
      xe_chi_huy: { ten: "Xe chỉ huy", dai_m: 4.8, rong_m: 1.9, uoc: true, ve: o => xeChiHuy(o) },
      xe_cuu_thuong: { ten: "Xe cứu thương", dai_m: 5.6, rong_m: 2.05, uoc: true, ve: o => xeCuuThuong(o) },
      tohatsu_vc72as: { ten: "Máy bơm khiêng tay", dai_m: 0.7, rong_m: 0.6, uoc: true, ve: o => bomKhiengTay(o) },
    },
    nguoi: {
      chien_si: { ten: "Chiến sĩ", dai_m: .64, rong_m: .64, ve: () => nguoi({}) },
      lai_xe: { ten: "Lái xe vận hành bơm", dai_m: .64, rong_m: .64, ve: () => nguoi({ tu_the: "van_hanh" }) },
      lai_xe_cabin: { ten: "Lái xe trong cabin", dai_m: .64, rong_m: .64, ve: () => nguoi({ tu_the: "van_hanh" }) },
      cam_lang: { ten: "Chiến sĩ cầm lăng", dai_m: .64, rong_m: .64, ve: () => nguoi({ tu_the: "cam_lang" }) },
      keo_voi: { ten: "Chiến sĩ kéo vòi", dai_m: .64, rong_m: .64, ve: () => nguoi({ tu_the: "keo_voi" }) },
      vac_cuon: { ten: "Chiến sĩ vác cuộn vòi", dai_m: .64, rong_m: .64, ve: () => nguoi({ tu_the: "vac_cuon" }) },
      binh_tho: { ten: "Chiến sĩ mang bình thở", dai_m: .64, rong_m: .64, ve: () => nguoi({ binh_tho: true, tu_the: "cam_lang" }) },
      trinh_sat: { ten: "Trinh sát", dai_m: .64, rong_m: .64, ve: () => nguoi({ binh_tho: true, den: true }) },
      chi_huy: { ten: "Chỉ huy", dai_m: .64, rong_m: .64, ve: () => nguoi({ chi_huy: true, tu_the: "chi_tay", bo_dam: true }) },
      nan_nhan: { ten: "Nạn nhân", dai_m: 1.75, rong_m: .6, ve: () => nanNhan() },
      dan_thuong: { ten: "Người dân, lực lượng cơ sở", dai_m: .64, rong_m: .64, ve: () => nguoi({ dan_thuong: true }) },
      co_so: { ten: "Lực lượng PCCC cơ sở", dai_m: .64, rong_m: .64, ve: () => nguoi({ dan_thuong: true }) }, // 04/12 Claude: hình riêng hinh/nguoi/co_so.png (đồ bảo hộ), trước dùng dan_thuong áo thường
      chien_si_mo_bang: { ten: "Chiến sĩ mở đường băng", dai_m: .64, rong_m: .64, src: "hinh/nguoi/chien_si_mo_bang_1.png", ve: () => nguoi({}) },
      chien_si_cuon_voi: { ten: "Chiến sĩ cuộn / thu hồi vòi", dai_m: .64, rong_m: .64, src: "hinh/nguoi/chien_si_cuon_voi_1.png", ve: () => nguoi({ tu_the: "vac_cuon" }) },
      chien_si_noi_voi: { ten: "Chiến sĩ nối vòi", dai_m: .64, rong_m: .64, src: "hinh/nguoi/chien_si_noi_voi_1.png", ve: () => nguoi({ tu_the: "keo_voi" }) },
      chien_si_bang_uot: { ten: "Chiến sĩ tạo băng ướt / phun ẩm", dai_m: .64, rong_m: .64, src: "hinh/nguoi/chien_si_bang_uot_1.png", ve: () => nguoi({ tu_the: "cam_lang" }) },
      chien_si_lai_xuong: { ten: "Chiến sĩ lái xuồng", dai_m: .64, rong_m: .64, ve: () => nguoi({ tu_the: "van_hanh" }) },
      chien_si_xuong_lang: { ten: "Chiến sĩ cầm lăng trên xuồng", dai_m: .64, rong_m: .64, ve: () => nguoi({ tu_the: "cam_lang" }) },
      chien_si_ha_xuong: { ten: "Chiến sĩ hạ xuồng", dai_m: .64, rong_m: .64, src: "hinh/nguoi/chien_si_ha_xuong_1.png", ve: () => nguoi({}) },
      chien_si_tren_xuong_keo: { ten: "Chiến sĩ kéo nạn nhân lên xuồng", dai_m: .64, rong_m: .64, ve: () => nguoi({}) },
    },
    thiet_bi: {
      lang_b: { ten: "Lăng B", dai_m: .4, rong_m: .12, ve: langB },
      lang_a: { ten: "Lăng A", dai_m: .55, rong_m: .16, ve: langA },
      chac_ba: { ten: "Chạc ba", dai_m: .36, rong_m: .4, ve: chacBa },
      cuon_voi: { ten: "Cuộn vòi", dai_m: .52, rong_m: .52, ve: cuonVoi },
      tru_nuoc: { ten: "Trụ nước", dai_m: .4, rong_m: .4, ve: truNuoc },
      nguon_nuoc: { ten: "Ao / Hồ / Sông / Bể nước", dai_m: 3.2, rong_m: 3.2, uoc: true, ve: o => svg(o.rong, o.dai, `<circle cx="${o.rong/2}" cy="${o.dai/2}" r="${o.rong*0.44}" fill="#bae6fd" fill-opacity=".85" stroke="#0284c7" stroke-width="5"/><circle cx="${o.rong/2}" cy="${o.dai/2}" r="${o.rong*0.26}" fill="none" stroke="#0369a1" stroke-width="3" stroke-dasharray="6 5"/><path d="M${o.rong*0.22} ${o.dai*0.56} q${o.rong*0.14} -10 ${o.rong*0.28} 0 t${o.rong*0.28} 0" fill="none" stroke="#0369a1" stroke-width="4" stroke-linecap="round"/>`) },
      dem_hoi: { ten: "Đệm hơi cứu người", dai_m: 3, rong_m: 3, uoc: true, ve: demHoi },
      thang_3: { ten: "Thang ba", dai_m: 10, rong_m: .5, uoc: true, ve: thang3 },
      hai_chac: { ten: "Hai chạc", dai_m: .32, rong_m: .36, uoc: true, ve: chacBa },
      ezecto: { ten: "Ezectơ hút bọt", dai_m: .45, rong_m: .25, uoc: true, ve: langA },
      lang_bot: { ten: "Lăng bọt LPB-600", dai_m: .75, rong_m: .22, uoc: true, ve: langA },
      scba: { ten: "Mặt nạ cách ly SCBA 6 L", dai_m: .55, rong_m: .35, uoc: true, ve: () => nguoi({ binh_tho: true }) },
      toi_dien: { ten: "Tời điện 5.443 kg", dai_m: .6, rong_m: .4, uoc: true, ve: cuonVoi },
      rulo: { ten: "Cuộn vòi Ru-lô 30 m", dai_m: .65, rong_m: .55, uoc: true, ve: cuonVoi },
      thap_den: { ten: "Tháp đèn LED > 6 m", dai_m: .8, rong_m: .8, uoc: true, ve: truNuoc },
    },
  };

  // Ảnh đợt 2 (ChatGPT, 2D phẳng, 28/11/2026): chỉ có PNG; hình tạm là khối xám có tên. Kích thước theo lệnh vẽ đợt 2 (cỡ ước để vẽ).
  const tam = o => svg(o.rong, o.dai, `<rect x="0" y="0" width="${o.rong}" height="${o.dai}" rx="${Math.min(o.rong, o.dai) * .15}" fill="#9aa3ab" stroke="#4f575e" stroke-width="4"/>`);
  const them = (nhom, ds) => ds.forEach(([ma, ten, dai_m, rong_m]) => { DM[nhom][ma] = { ten, dai_m, rong_m, uoc: true, ve: tam }; });
  them("xe", [["xe_cho_nuoc", "Xe chở nước", 8, 2.5], ["xe_cho_quan", "Xe chở quân", 7, 2.3], ["xe_tram_bom", "Xe trạm bơm", 7.5, 2.5], ["xe_chieu_sang", "Xe chiếu sáng", 7, 2.4],
    ["xe_hut_khoi", "Xe hút khói", 7, 2.4], ["xe_cau", "Xe cẩu", 10, 2.5], ["xe_xuc", "Máy xúc", 6.5, 2.4], ["xe_csgt", "Ô tô CSGT", 4.8, 1.85], ["mo_to_csgt", "Mô tô CSGT", 2.2, .8], ["xe_dien_luc", "Xe điện lực (gàu)", 7, 2.3],
    ["xuong_cuu_nan", "Xuồng cứu nạn ST-450", 4.5, 1.6], ["ca_no", "Ca nô ST-660 (Z189)", 6.6, 2.2], ["xuong_hoi", "Xuồng hơi SeaBright", 4.4, 1.9],
    ["xuong_bom_phun", "Xuồng bơm chữa cháy", 5.2, 2.0], ["xuong_tren_ro_mooc", "Xe CNCH kéo rơ-moóc xuồng", 8.8, 2.0],
    ["ghe_nho", "Ghe nhỏ", 4.5, 1.5], ["ghe_nho_chay", "Ghe nhỏ đang cháy", 4.5, 1.5],
    ["thuyen_may", "Thuyền máy", 7.5, 2.2], ["thuyen_may_chay", "Thuyền máy đang cháy", 7.5, 2.2],
    ["thuyen_khach", "Thuyền lớn chở khách", 15.0, 3.6], ["thuyen_khach_chay", "Thuyền khách đang cháy", 15.0, 3.6]]);
  them("thiet_bi", [["hong_vach_tuong", "Họng nước vách tường", .65, .4], ["binh_bot", "Bình bột", .25, .2], ["binh_co2", "Bình CO2", .25, .2], ["may_cua_xich", "Máy cưa xích", .8, .25], ["may_cat_dia", "Máy cắt đĩa", .7, .3],
    ["kim_cat_thuy_luc", "Kìm cắt thủy lực", .9, .25], ["kich_thuy_luc", "Kích banh thủy lực", .8, .15], ["cang", "Cáng cứu thương", 2, .55], ["day_cuu_nan", "Dây cứu nạn", .5, .5],
    ["den_chieu_sang", "Đèn chiếu sáng di động", .5, .5], ["quat_hut_khoi", "Quạt hút khói", .7, .6], ["may_bom_noi", "Máy bơm nổi", .6, .6], ["gio_loc", "Giỏ lọc", .3, .3],
    ["ong_hut", "Ống hút", 4, .15], ["coc_canh_gioi", "Cọc cảnh giới", .35, .35], ["day_canh_gioi", "Dây cảnh giới", 2, .1],
    ["phao_tron", "Phao tròn cứu sinh", .75, .75], ["sao_cuu_ho", "Sào cứu hộ", 4, .15], ["tui_day_cuu_sinh", "Túi dây ném cứu sinh", .4, .2]]);
  them("nguoi", [["khieng_cang", "Hai chiến sĩ khiêng cáng", 2.4, .9], ["so_cuu", "Chiến sĩ sơ cứu", .64, .64], ["canh_gioi", "Chiến sĩ cảnh giới", .64, .64], ["y_te", "Y tế", .64, .64],
    ["csgt", "Cảnh sát giao thông", .64, .64], ["dien_luc", "Điện lực", .64, .64], ["dan_phong", "Dân phòng", .64, .64], ["bien_phong", "Bộ đội Biên phòng", .64, .64], ["kiem_lam", "Kiểm lâm", .64, .64]]);
  DM.hieu_ung = {};
  them("hieu_ung", [["lua_1", "Lửa", 1, 1], ["lua_2", "Lửa", 1, 1], ["lua_3", "Lửa", 1, 1], ["lua_4", "Lửa", 1, 1], ["khoi_1", "Khói", 1, 1], ["khoi_2", "Khói", 1, 1], ["khoi_3", "Khói", 1, 1],
    ["tia_nuoc", "Tia nước", 2, 1], ["vet_nuoc", "Vệt nước", 1, 1], ["tro_tan", "Vùng đã cháy", 1, 1]]);

  // 30/11/2026 (người dùng): xe, người, đồ có viền trắng + tông sáng để nổi trên nền vệ tinh tối; vòi, đầu nối thì không viền.
  const VIEN = "brightness(1.22) saturate(1.18) drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff) drop-shadow(0 -1.5px 0 #fff)";
  const VIEN_2D = "drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff) drop-shadow(0 -1.5px 0 #fff) drop-shadow(0 2px 3px rgba(0,0,0,.45))";
  // JOB-SUA-11 (Phần B, đợt thử 4 hình chờ ní duyệt): nhìn từ trên giữ tỉ lệ mét thật; nhìn ngang kiểu ghim dùng cỡ pixel cố định (giả định)
  // JOB-SUA-14 (trọn bộ 80 hình bản đồ 2D): nhìn từ trên giữ tỉ lệ mét thật; nhìn ngang kiểu ghim dùng cỡ pixel cố định (giả định)
  const BAN_DO_2D = {
    xe: {
      hh_isuzu_fvr_5: { src: "hinh/bd2d/hh_isuzu_fvr_5.svg", nhin: "tren" },
      hh_isuzu_fvr_4: { src: "hinh/bd2d/hh_isuzu_fvr_4.svg", nhin: "tren" },
      hh_isuzu_frr:   { src: "hinh/bd2d/hh_isuzu_frr.svg",   nhin: "tren" },
      hh_isuzu_nqr:   { src: "hinh/bd2d/hh_isuzu_nqr.svg",   nhin: "tren" },
      xe_thang:       { src: "hinh/bd2d/xe_thang.svg",       nhin: "tren" },
      xe_thang_than:  { src: "hinh/bd2d/xe_thang_than.svg",  nhin: "tren" },
      xe_thang_can:   { src: "hinh/bd2d/xe_thang_can.svg",   nhin: "tren" },
      xe_thang_gio:   { src: "hinh/bd2d/xe_thang_gio.svg",   nhin: "tren" },
      lang_gia:       { src: "hinh/bd2d/lang_gia.svg",       nhin: "tren" },
      xe_chi_huy:     { src: "hinh/bd2d/xe_chi_huy.svg",     nhin: "tren" },
      xe_cnch:        { src: "hinh/bd2d/xe_cnch.svg",        nhin: "tren" },
      xe_cho_nuoc:    { src: "hinh/bd2d/xe_cho_nuoc.svg",    nhin: "tren" },
      xe_cho_quan:    { src: "hinh/bd2d/xe_cho_quan.svg",    nhin: "tren" },
      xe_tram_bom:    { src: "hinh/bd2d/xe_tram_bom.svg",    nhin: "tren" },
      xe_chieu_sang:  { src: "hinh/bd2d/xe_chieu_sang.svg",  nhin: "tren" },
      xe_hut_khoi:    { src: "hinh/bd2d/xe_hut_khoi.svg",    nhin: "tren" },
      xe_cau:         { src: "hinh/bd2d/xe_cau.svg",         nhin: "tren" },
      xe_xuc:         { src: "hinh/bd2d/xe_xuc.svg",         nhin: "tren" },
      xe_cuu_thuong:  { src: "hinh/bd2d/xe_cuu_thuong.svg",  nhin: "tren" },
      xe_csgt:        { src: "hinh/bd2d/xe_csgt.svg",        nhin: "tren" },
      mo_to_csgt:     { src: "hinh/bd2d/mo_to_csgt.svg",     nhin: "tren" },
      xe_dien_luc:    { src: "hinh/bd2d/xe_dien_luc.svg",    nhin: "tren" },
      tohatsu_vc72as: { src: "hinh/bd2d/tohatsu_vc72as.svg", nhin: "ngang", w: 34, h: 30 },
      xuong_cuu_nan:   { src: "hinh/bd2d/xuong_cuu_nan.svg", nhin: "tren" },
      ca_no:           { src: "hinh/bd2d/ca_no.svg",         nhin: "tren" },
      xuong_hoi:       { src: "hinh/bd2d/xuong_hoi.svg",     nhin: "tren" },
      xuong_bom_phun:  { src: "hinh/bd2d/xuong_cuu_nan.svg", nhin: "tren" },
      ghe_nho:         { src: "hinh/bd2d/ghe_nho.svg",       nhin: "tren" },
      ghe_nho_chay:    { src: "hinh/bd2d/ghe_nho.svg",       nhin: "tren" },
      thuyen_may:      { src: "hinh/bd2d/thuyen_may.svg",    nhin: "tren" },
      thuyen_may_chay: { src: "hinh/bd2d/thuyen_may.svg",    nhin: "tren" },
      thuyen_khach:    { src: "hinh/bd2d/thuyen_khach.svg",  nhin: "tren" },
      thuyen_khach_chay: { src: "hinh/bd2d/thuyen_khach.svg", nhin: "tren" },
    },
    nguoi: {
      chien_si:     { src: "hinh/bd2d/chien_si.svg",     nhin: "ngang", w: 32, h: 40 },
      chi_huy:      { src: "hinh/bd2d/chi_huy.svg",      nhin: "ngang", w: 32, h: 40 },
      lai_xe:       { src: "hinh/bd2d/lai_xe.svg",       nhin: "ngang", w: 32, h: 40 },
      lai_xe_cabin: { src: "hinh/bd2d/lai_xe_cabin.svg", nhin: "ngang", w: 32, h: 40 },
      trinh_sat:    { src: "hinh/bd2d/trinh_sat.svg",    nhin: "ngang", w: 32, h: 40 },
      cam_lang:     { src: "hinh/bd2d/cam_lang.svg",     nhin: "ngang", w: 32, h: 40 },
      keo_voi:      { src: "hinh/bd2d/keo_voi.svg",      nhin: "ngang", w: 32, h: 40 },
      vac_cuon:     { src: "hinh/bd2d/vac_cuon.svg",     nhin: "ngang", w: 32, h: 40 },
      binh_tho:     { src: "hinh/bd2d/binh_tho.svg",     nhin: "ngang", w: 32, h: 40 },
      so_cuu:       { src: "hinh/bd2d/so_cuu.svg",       nhin: "ngang", w: 32, h: 40 },
      canh_gioi:    { src: "hinh/bd2d/canh_gioi.svg",    nhin: "ngang", w: 32, h: 40 },
      y_te:         { src: "hinh/bd2d/y_te.svg",         nhin: "ngang", w: 32, h: 40 },
      csgt:         { src: "hinh/bd2d/csgt.svg",         nhin: "ngang", w: 32, h: 40 },
      dien_luc:     { src: "hinh/bd2d/dien_luc.svg",     nhin: "ngang", w: 32, h: 40 },
      dan_phong:    { src: "hinh/bd2d/dan_phong.svg",    nhin: "ngang", w: 32, h: 40 },
      bien_phong:   { src: "hinh/bd2d/bien_phong.png",   nhin: "ngang", w: 24, h: 40 },
      kiem_lam:     { src: "hinh/bd2d/kiem_lam.png",     nhin: "ngang", w: 23, h: 40 },
      dan_thuong:   { src: "hinh/bd2d/dan_thuong.svg",   nhin: "ngang", w: 32, h: 40 },
      co_so:        { src: "hinh/bd2d/dan_thuong.svg",   nhin: "ngang", w: 32, h: 40 },
      nan_nhan:     { src: "hinh/bd2d/nan_nhan.svg",     nhin: "tren" },
      khieng_cang:  { src: "hinh/bd2d/khieng_cang.svg",  nhin: "tren" },
      chien_si_mo_bang:        { src: "hinh/bd2d/chien_si.svg", nhin: "ngang", w: 32, h: 40 },
      chien_si_cuon_voi:       { src: "hinh/bd2d/vac_cuon.svg", nhin: "ngang", w: 32, h: 40 },
      chien_si_noi_voi:        { src: "hinh/bd2d/keo_voi.svg",  nhin: "ngang", w: 32, h: 40 },
      chien_si_bang_uot:       { src: "hinh/bd2d/cam_lang.svg", nhin: "ngang", w: 32, h: 40 },
      chien_si_lai_xuong:      { src: "hinh/bd2d/lai_xe.svg",   nhin: "ngang", w: 32, h: 40 },
      chien_si_xuong_lang:     { src: "hinh/bd2d/cam_lang.svg", nhin: "ngang", w: 32, h: 40 },
      chien_si_ha_xuong:       { src: "hinh/bd2d/chien_si.svg", nhin: "ngang", w: 32, h: 40 },
      chien_si_tren_xuong_keo: { src: "hinh/bd2d/chien_si.svg", nhin: "ngang", w: 32, h: 40 },
    },
    thiet_bi: {
      tru_nuoc:         { src: "hinh/bd2d/tru_nuoc.svg",         nhin: "ngang", w: 28, h: 36 },
      binh_bot:         { src: "hinh/bd2d/binh_bot.svg",         nhin: "ngang", w: 24, h: 33 },
      binh_co2:         { src: "hinh/bd2d/binh_co2.svg",         nhin: "ngang", w: 26, h: 33 },
      hong_vach_tuong:  { src: "hinh/bd2d/hong_vach_tuong.svg",  nhin: "ngang", w: 30, h: 28 },
      coc_canh_gioi:    { src: "hinh/bd2d/coc_canh_gioi.svg",    nhin: "ngang", w: 24, h: 24 },
      den_chieu_sang:   { src: "hinh/bd2d/den_chieu_sang.svg",   nhin: "ngang", w: 30, h: 28 },
      quat_hut_khoi:    { src: "hinh/bd2d/quat_hut_khoi.svg",    nhin: "ngang", w: 30, h: 28 },
      may_bom_noi:      { src: "hinh/bd2d/may_bom_noi.svg",      nhin: "ngang", w: 32, h: 28 },
      may_cua_xich:     { src: "hinh/bd2d/may_cua_xich.svg",     nhin: "ngang", w: 32, h: 28 },
      may_cat_dia:      { src: "hinh/bd2d/may_cat_dia.svg",      nhin: "ngang", w: 32, h: 28 },
      kim_cat_thuy_luc: { src: "hinh/bd2d/kim_cat_thuy_luc.svg", nhin: "ngang", w: 32, h: 28 },
      kich_thuy_luc:    { src: "hinh/bd2d/kich_thuy_luc.svg",    nhin: "ngang", w: 30, h: 28 },
      lang_a:           { src: "hinh/bd2d/lang_a.svg",           nhin: "ngang", w: 28, h: 26 },
      lang_b:           { src: "hinh/bd2d/lang_b.svg",           nhin: "ngang", w: 26, h: 24 },
      chac_ba:          { src: "hinh/bd2d/chac_ba.svg",          nhin: "ngang", w: 28, h: 26 },
      cuon_voi:         { src: "hinh/bd2d/cuon_voi.svg",         nhin: "ngang", w: 28, h: 26 },
      gio_loc:          { src: "hinh/bd2d/gio_loc.svg",          nhin: "ngang", w: 26, h: 24 },
      day_cuu_nan:      { src: "hinh/bd2d/day_cuu_nan.svg",      nhin: "ngang", w: 28, h: 26 },
      thang_3:          { src: "hinh/bd2d/thang_3.svg",          nhin: "ngang", w: 32, h: 30 },
      cang:             { src: "hinh/bd2d/cang.svg",             nhin: "tren" },
      dem_hoi:          { src: "hinh/bd2d/dem_hoi.svg",          nhin: "tren" },
      ong_hut:          { src: "hinh/bd2d/ong_hut.svg",          nhin: "tren" },
      day_canh_gioi:    { src: "hinh/bd2d/day_canh_gioi.svg",    nhin: "tren" },
      phao_tron:        { src: "hinh/bd2d/phao_tron.svg",        nhin: "ngang", w: 26, h: 26 },
      sao_cuu_ho:       { src: "hinh/bd2d/sao_cuu_ho.svg",       nhin: "ngang", w: 32, h: 26 },
      nguon_nuoc:       { src: "hinh/o2d/nguon_nuoc.svg",        nhin: "tren" },
    },
    vat_can: {
      o_to:       { src: "hinh/bd2d/vc_o_to.svg",       nhin: "tren" },
      xe_tai:     { src: "hinh/bd2d/vc_xe_tai.svg",     nhin: "tren" },
      xe_lat:     { src: "hinh/bd2d/vc_xe_lat.svg",     nhin: "tren" },
      xe_may:     { src: "hinh/bd2d/vc_xe_may.svg",     nhin: "tren" },
      cay_do:     { src: "hinh/bd2d/vc_cay_do.svg",     nhin: "tren" },
      sap_do:     { src: "hinh/bd2d/vc_sap_do.svg",     nhin: "tren" },
      vat_lieu:   { src: "hinh/bd2d/vc_vat_lieu.svg",   nhin: "tren" },
      hang_hoa:   { src: "hinh/bd2d/vc_hang_hoa.svg",   nhin: "tren" },
      chuong_cop: { src: "hinh/bd2d/vc_chuong_cop.svg", nhin: "tren" },
      cua_cuon:   { src: "hinh/bd2d/vc_cua_cuon.svg",   nhin: "tren" },
      dam_dong:   { src: "hinh/bd2d/vc_dam_dong.svg",   nhin: "tren" },
      binh_gas:   { src: "hinh/bd2d/vc_binh_gas.svg",   nhin: "ngang", w: 28, h: 30 },
      cot_dien:   { src: "hinh/bd2d/vc_cot_dien.svg",   nhin: "ngang", w: 30, h: 36 },
    },
    ban_do: {
      cong:    { src: "hinh/bd2d/cong.svg",    nhin: "tren" },
      tu_dien: { src: "hinh/bd2d/tu_dien.svg", nhin: "ngang", w: 28, h: 32 },
      van_gas: { src: "hinh/bd2d/van_gas.svg", nhin: "ngang", w: 28, h: 28 },
      kho:     { src: "hinh/bd2d/kho.svg",     nhin: "ngang", w: 34, h: 32 },
    },
  };
  let bat2D = false; // 04/12 ní: bản đồ mặc định ảnh thật, 2D chỉ ở ô bên trái
  // 04/12 Claude (ní: "bình cứu hỏa, trụ nước nhìn trên xuống bé tí tẹo"): món đứng / nhỏ vẽ lại kiểu ảnh thật góc 3/4 (đợt 4)
  // -> hiện kiểu ghim cỡ cố định trên màn hình, chân ở đáy, không thu theo mét. Có ảnh 3/4 mới nào thì thêm vào đây.
  const GHIM_THAT = {
    thiet_bi: { tru_nuoc: [34, 34], binh_bot: [28, 28], binh_co2: [28, 28], coc_canh_gioi: [26, 26], den_chieu_sang: [34, 34], hong_vach_tuong: [32, 32],
      kich_thuy_luc: [32, 32], kim_cat_thuy_luc: [32, 32], lang_a: [30, 30], lang_b: [28, 28], may_bom_noi: [34, 34], may_cat_dia: [34, 34], may_cua_xich: [34, 34], quat_hut_khoi: [34, 34], thang_3: [38, 38],
      phao_tron: [28, 28], sao_cuu_ho: [34, 34], tui_day_cuu_sinh: [28, 28],
      hai_chac: [28, 28], ezecto: [30, 30], lang_bot: [32, 32], scba: [30, 30], toi_dien: [32, 32], rulo: [32, 32], thap_den: [36, 36] },
    xe: {},
    vat_can: { chuong_cop: [44, 44], cot_dien: [48, 48], cua_cuon: [44, 44] },
  };
  const tra2D = (nhom, ma) => (HinhVe.bat2D && BAN_DO_2D[nhom] && BAN_DO_2D[nhom][ma])
    || (!HinhVe.bat2D && GHIM_THAT[nhom] && GHIM_THAT[nhom][ma] && { src: `hinh/${nhom}/${ma}.png?v=dot4`, nhin: "ngang", w: GHIM_THAT[nhom][ma][0], h: GHIM_THAT[nhom][ma][1], that: true })
    || null;
  const KHONG_VIEN = { chac_ba: 1, cuon_voi: 1, ong_hut: 1, gio_loc: 1 }; // đồ nối vòi: giữ như vòi, không viền
  const coVien = (nhom, ma) => (nhom === "xe" || nhom === "nguoi" || nhom === "thiet_bi") && !KHONG_VIEN[ma];
  // Lấy chuỗi SVG theo loại + mã, vẽ đúng tỉ lệ cm.
  function lay(nhom, ma) {
    const d = DM[nhom][ma]; if (!d) return null;
    if (!d._svg) d._svg = d.ve({ dai: d.dai_m * 100, rong: d.rong_m * 100 });
    return d._svg;
  }

  // Đặt một hình lên bản đồ Leaflet đúng kích thước thật; tự co giãn khi phóng to/thu nhỏ. Trả về đối tượng có .datViTri, .datHuong, .xoa.
  // JOB-SUA-14 Mục 10: Vùng bấm (iconSize/iconAnchor hoặc khung vo xoay) khớp đúng cỡ hình đang vẽ ở cả chế độ 2D và ảnh cũ.
  // Hệ số cỡ hình người (Cài đặt → Đám cháy & Mô phỏng → Cỡ hình người). Mặc định 1,3 (ní chốt 09/12).
  function coNguoi() { const k = +goc.CO_NGUOI; return k > 0 ? Math.max(0.6, Math.min(2.5, k)) : 1.3; }
  function datLenBanDo(map, nhom, ma, latlng, huongDo, tuyChon) {
    const L = goc.L, d = DM[nhom][ma], o = tuyChon || {};
    const b2 = tra2D(nhom, ma);
    const laGhim = Boolean(b2 && b2.nhin === "ngang");
    const toiThieu = o.toi_thieu_px || (nhom === "nguoi" ? 10 : 6);
    const vo = goc.document.createElement("div");
    vo.style.cssText = laGhim
      ? "width:100%;height:100%;transform-origin:50% 92%;pointer-events:auto;"
      : "position:absolute;left:0;top:0;transform-origin:50% 50%;pointer-events:auto;";
    const img = goc.document.createElement("img");
    img.style.cssText = "width:100%;height:100%;display:block;object-fit:" + ((laGhim || ma === "lang_gia") ? "contain;" : "fill;");
    if (b2) img.style.filter = VIEN_2D;
    else if (coVien(nhom, ma)) img.style.filter = VIEN;
    img.onerror = () => { vo.innerHTML = lay(nhom, ma); if (coVien(nhom, ma) && vo.firstElementChild) vo.firstElementChild.style.filter = VIEN; };
    img.src = b2 ? b2.src : (d && d.src ? d.src : `hinh/${nhom}/${ma}.png?v=dot5`);
    vo.appendChild(img);
    const cls = (nhom === "nguoi" && ma !== "nan_nhan") ? "mk-nguoi" : ""; // 04/12 Claude: cho nút 👥 ẩn người (nạn nhân giữ)
    const icon = laGhim
      ? L.divIcon({ className: cls, html: vo, iconSize: [b2.w, b2.h], iconAnchor: [Math.round(b2.w / 2), Math.round(b2.h * 0.92)] })
      : L.divIcon({ className: cls, html: vo, iconSize: [0, 0], iconAnchor: [0, 0] });
    const mk = L.marker(latlng, { icon, interactive: true, draggable: Boolean(o.keo), keyboard: false, zIndexOffset: o.z || 0 }).addTo(o.lop || map);
    let huong = huongDo || 0;
    function coGian() {
      // 0426cl2 (Claude, ní: "người hơi nhỏ khó nhìn"): hệ số cỡ người trong Cài đặt (mặc định 1,3), đọc sống nên đổi là thấy ngay
      const kN = nhom === "nguoi" ? coNguoi() : 1;
      if (laGhim) {
        // Món đứng nhìn ngang kiểu ghim: co nhẹ theo mức zoom khi thu xa để đồng nhất tỉ lệ mắt nhìn với nhà & xe
        const hNorm = ((huong % 360) + 360) % 360, lat = (nhom === "nguoi" && hNorm > 180) ? -1 : 1;
        const fZ = Math.max(0.55, Math.min(1, (map.getZoom() - 15.5) / 3.0));
        vo.style.transform = `scale(${lat * fZ * kN}, ${fZ * kN})`;
        return;
      }
      const p = mk.getLatLng(), m1 = map.project(p), m2 = map.project([p.lat, p.lng + 1 / (111320 * Math.cos(p.lat * Math.PI / 180))]);
      const pxm = m2.x - m1.x; // số px cho 1 m ở mức phóng hiện tại
      const tl = (o.ti_le || 1) * kN, toiDa = (o.toi_da_px || Infinity) * kN, toiThieuK = toiThieu * kN;
      const w = Math.min(toiDa, Math.max(toiThieuK, d.rong_m * pxm * tl));
      const h = Math.min(toiDa * d.dai_m / d.rong_m, Math.max(toiThieuK * d.dai_m / d.rong_m, d.dai_m * pxm * tl));
      vo.style.width = w + "px"; vo.style.height = h + "px";
      vo.style.transform = `translate(${-w / 2}px, ${-h / 2}px) rotate(${huong}deg)`;
    }
    map.on("zoomend", coGian); coGian();
    return {
      marker: mk, the: vo,
      datViTri(ll) { mk.setLatLng(ll); coGian(); },
      datHuong(h) { huong = h; coGian(); },
      datMo(a) { vo.style.opacity = a; },
      xoa() { map.off("zoomend", coGian); if (o.lop) o.lop.removeLayer(mk); mk.remove(); },
    };
  }

  const HinhVe = { DM, lay, datLenBanDo, VIEN, VIEN_2D, BAN_DO_2D, bat2D, tra2D, coVien, coNguoi };
  if (typeof window !== "undefined") window.HinhVe = HinhVe;
  if (typeof module !== "undefined" && module.exports) module.exports = HinhVe;
})(typeof window !== "undefined" ? window : globalThis);
