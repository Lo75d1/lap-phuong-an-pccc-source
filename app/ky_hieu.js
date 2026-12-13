// Ký hiệu dùng trong sơ đồ bố trí lực lượng, phương tiện chữa cháy — Nghị định 105/2025/NĐ-CP, Phụ lục VIII, Mẫu PC08
// (Công báo số 719 + 720 ngày 31-5-2025, tr.57–59). Claude vẽ lại bằng SVG theo hình trong Công báo, 30/11/2026.
// Nét đen trên nền trắng như bản giấy. Ký hiệu phương tiện vẽ đầu xe hướng sang PHẢI (app xoay theo hướng xe).
// Món nào mẫu PC08 không có ký hiệu thì vẽ khung nét đứt kèm chữ viết tắt và ghi "ngoài mẫu" ở chú giải.
(function (g) {
  const N = 'fill="none" stroke="#111" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"';
  const F = 'fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"';
  const D = 'fill="#111" stroke="#111" stroke-width="1"';
  const chu = (x, y, s, c, lon) => `<text x="${x}" y="${y}" font-family="Times New Roman,serif" font-size="${lon || 9}" text-anchor="middle" dominant-baseline="central" fill="#111">${s}</text>`;
  const svg = (w, h, noi) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${w + 2} ${h + 2}" width="${w + 2}" height="${h + 2}" style="overflow:visible;display:block">${noi}</svg>`;

  // thân xe + đầu: nền trắng che nét đường bên dưới cho sơ đồ sạch
  function xe(noi, dau) {
    const than = `<rect x="0" y="0" width="34" height="18" ${F}/>`;
    const d = dau === "v" ? `<rect x="34" y="0" width="9" height="18" ${F}/><polyline points="34,0 43,9 34,18" ${N}/>` : `<rect x="34" y="4" width="7" height="10" ${F}/>`;
    return svg(43, 18, than + d + noi);
  }
  const khung = (s, lon) => svg(30, 18, `<rect x="0" y="0" width="30" height="18" ${F}/>` + chu(15, 9, s, 0, lon || 8));
  const tron = s => svg(18, 18, `<circle cx="9" cy="9" r="8.5" ${F}/>` + chu(9, 9.5, s, 0, 7));
  const tamGiac = noi => svg(18, 16, `<polygon points="9,0 18,16 0,16" ${F}/>` + noi);
  // lăng: vẽ gọn đầu mũi tên hướng phải
  const lang = dau => svg(35, 12, `<line x1="0" y1="6" x2="24" y2="6" ${N}/>` + dau);

  const KH = {
    // tình huống
    co_chay: { ten: "Điểm phát sinh cháy", muc: 2, neo: "chan", s: () => svg(20, 30, `<line x1="3" y1="2" x2="3" y2="27" ${N}/><polygon points="0,30 6,30 3,26" ${N}/><rect x="3" y="2" width="16" height="10" ${N}/>` + [6, 9, 12, 15].map(x => `<line x1="${x}" y1="2" x2="${x + 3}" y2="12" ${N}/>`).join("")) },
    su_co: { ten: "Điểm phát sinh sự cố, tai nạn", muc: 116, neo: "chan", s: () => KH.co_chay.s() },
    huong_lan: { ten: "Hướng đám cháy phát triển", muc: 4, s: () => svg(44, 20, `<polygon points="0,4 30,4 30,0 44,10 30,20 30,16 0,16 6,10" ${N}/>`) },
    khu_chay: { ten: "Khu vực đám cháy", muc: 11, vung: true, s: () => svg(30, 18, `<defs><pattern id="kh-luoi-ic" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0 L6 6 M6 0 L0 6" stroke="#111" stroke-width=".6"/></pattern></defs><rect x="0" y="0" width="30" height="18" fill="url(#kh-luoi-ic)" stroke="#111" stroke-width="1.4"/>`) },
    nha_moi_ben: { ten: "Nhà mới bén cháy", muc: 12, s: () => svg(30, 20, `<rect x="0" y="0" width="30" height="14" ${N}/>` + [3, 9, 15, 21, 27].map(x => `<path d="M${x - 2} 16 l4 4 M${x + 2} 16 l-4 4" ${N}/>`).join("")) },
    // nước
    tru_noi: { ten: "Trụ nước chữa cháy loại nổi", muc: 23, s: () => svg(28, 24, `<circle cx="14" cy="14" r="6" ${F}/><line x1="14" y1="22" x2="14" y2="2" ${N}/><polyline points="11,6 14,1 17,6" ${N}/>`) },
    hong_vach_tuong: { ten: "Họng nước chữa cháy trong nhà (vách tường)", muc: 24, s: () => svg(22, 22, `<rect x="1" y="1" width="20" height="20" ${F}/><circle cx="11" cy="11" r="6" ${N}/><line x1="11" y1="5" x2="11" y2="17" ${N}/><line x1="7" y1="11" x2="15" y2="11" ${N}/>`) },
    ho_nuoc: { ten: "Ao, hồ", muc: 16, vung: true, s: () => svg(30, 18, `<defs><pattern id="kh-cham-ic" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r=".7" fill="#111"/></pattern></defs><rect x="0" y="0" width="30" height="18" rx="7" fill="url(#kh-cham-ic)" stroke="#111" stroke-width="1.4"/>`) },
    // vòi, lăng
    voi_a: { ten: "Đường vòi A chữa cháy", muc: 26, s: () => svg(40, 14, `<line x1="0" y1="7" x2="40" y2="7" ${N}/><line x1="1" y1="3" x2="1" y2="11" ${N}/><line x1="39" y1="3" x2="39" y2="11" ${N}/><ellipse cx="20" cy="7" rx="7" ry="6" fill="#fff" stroke="#111" stroke-width="1.4"/>` + chu(20, 7.5, "A", 0, 8)) },
    voi_b: { ten: "Đường vòi B chữa cháy", muc: 27, s: () => svg(40, 14, `<line x1="0" y1="7" x2="40" y2="7" ${N}/><line x1="1" y1="3" x2="1" y2="11" ${N}/><line x1="39" y1="3" x2="39" y2="11" ${N}/><ellipse cx="20" cy="7" rx="7" ry="6" fill="#fff" stroke="#111" stroke-width="1.4"/>` + chu(20, 7.5, "B", 0, 8)) },
    rulo: { ten: "Cuộn vòi ru lô chữa cháy", muc: 28, s: () => svg(40, 16, `<ellipse cx="8" cy="7" rx="7" ry="6" ${N}/>` + chu(8, 7.5, "R", 0, 8) + `<line x1="8" y1="14" x2="38" y2="14" ${N}/><polyline points="34,11 38,14 34,17" ${N}/>`) },
    ong_hut: { ten: "Ống hút, giỏ lọc xe, máy bơm chữa cháy", muc: 29, s: () => svg(40, 8, `<circle cx="3" cy="4" r="3" ${N}/><rect x="6" y="2" width="34" height="4" ${N}/>` + Array.from({ length: 14 }, (_, i) => `<line x1="${8 + i * 2.3}" y1="2" x2="${8 + i * 2.3}" y2="6" stroke="#111" stroke-width=".8"/>`).join("")) },
    ezecto: { ten: "Ezectơ", muc: 30, s: () => svg(22, 14, `<path d="M0 9 H14 a4 4 0 1 0 0 -8" ${N}/><line x1="3" y1="13" x2="17" y2="13" ${N}/>`) },
    lang_a: { ten: "Lăng A", muc: 33, s: () => lang(`<polygon points="22,1 34,6 22,11" ${D}/>`) },
    lang_b: { ten: "Lăng B", muc: 34, s: () => lang(`<polyline points="24,1 34,6 24,11" ${N}/>`) },
    lang_bot: { ten: "Lăng phun bọt", muc: 35, s: () => lang(`<polyline points="20,1 28,6 20,11" ${N}/><polyline points="26,1 34,6 26,11" ${N}/>`) },
    lang_gia: { ten: "Lăng giá di động", muc: 32, s: () => svg(34, 20, `<line x1="4" y1="18" x2="10" y2="10" ${N}/><line x1="16" y1="18" x2="10" y2="10" ${N}/><line x1="2" y1="14" x2="26" y2="5" ${N}/><polygon points="24,1 34,2 27,9" ${D}/>`) },
    ba_chac: { ten: "Ba chạc chữa cháy", muc: 39, s: () => svg(24, 16, `<line x1="0" y1="8" x2="12" y2="8" ${N}/><line x1="12" y1="8" x2="22" y2="1" ${N}/><line x1="12" y1="8" x2="23" y2="8" ${N}/><line x1="12" y1="8" x2="22" y2="15" ${N}/><line x1="3" y1="4" x2="3" y2="12" ${N}/>`) },
    // phương tiện chữa cháy
    binh_nuoc: { ten: "Bình chữa cháy xách tay gốc nước", muc: 41, s: () => tamGiac(`<circle cx="9" cy="11" r="3.2" ${N}/><path d="M7 9 l4 4 M11 9 l-4 4" stroke="#111" stroke-width=".9"/>`) },
    binh_bot: { ten: "Bình bột chữa cháy xách tay", muc: 42, s: () => tamGiac(`<rect x="6" y="8" width="6" height="6" ${D}/>`) },
    binh_khi: { ten: "Bình khí chữa cháy xách tay", muc: 43, s: () => tamGiac(`<polygon points="9,6 13,14 5,14" ${D}/>`) },
    // xe
    xe_ch: { ten: "Xe chỉ huy", muc: 44, s: () => xe(chu(17, 9.5, "CH", 0, 10), "o") },
    xe_tec: { ten: "Xe chữa cháy có téc", muc: 45, s: () => xe(`<ellipse cx="17" cy="9" rx="7" ry="5" ${N}/>`, "o") },
    xe_bom: { ten: "Xe chữa cháy không téc (xe bơm)", muc: 46, s: () => xe(chu(17, 9.5, "B", 0, 11), "o") },
    xe_tb: { ten: "Xe trạm bơm", muc: 47, s: () => xe(chu(17, 9.5, "TB", 0, 10), "o") },
    may_bom: { ten: "Máy bơm chữa cháy khiêng tay", muc: 56, s: () => svg(30, 26, `<rect x="4" y="5" width="20" height="16" ${N}/><line x1="8" y1="5" x2="8" y2="0" ${N}/><line x1="5" y1="0" x2="11" y2="0" ${N}/><line x1="8" y1="21" x2="8" y2="26" ${N}/><line x1="5" y1="26" x2="11" y2="26" ${N}/><rect x="24" y="10" width="5" height="6" ${N}/>`) },
    may_bom_noi: { ten: "Máy bơm chữa cháy loại nổi", muc: 57, s: () => svg(30, 22, `<rect x="4" y="4" width="22" height="14" ${N}/><rect x="2" y="0" width="26" height="4" ${D}/><rect x="2" y="18" width="26" height="4" ${D}/>`) },
    xe_cnch: { ten: "Xe cứu nạn, cứu hộ", muc: 62, s: () => xe(chu(17, 9.5, "CNCH", 0, 8), "v") },
    xe_cuu_thuong: { ten: "Xe cứu thương", muc: 63, s: () => xe(`<path d="M14 4 h6 v3 h3 v4 h-3 v3 h-6 v-3 h-3 v-4 h3 z" ${N}/>`, "v") },
    xe_thang: { ten: "Xe thang", muc: 64, s: () => svg(52, 18, `<rect x="6" y="0" width="34" height="18" ${F}/><rect x="40" y="0" width="9" height="18" ${F}/><polyline points="40,0 49,9 40,18" ${N}/><line x1="0" y1="7" x2="52" y2="7" ${N}/><line x1="0" y1="11" x2="52" y2="11" ${N}/>` + Array.from({ length: 13 }, (_, i) => `<line x1="${2 + i * 4}" y1="7" x2="${2 + i * 4}" y2="11" stroke="#111" stroke-width=".9"/>`).join("")) },
    xe_chieu_sang: { ten: "Xe chiếu sáng chữa cháy", muc: 67, s: () => xe(`<path d="M10 4 v10 M10 4 a5 5 0 0 1 0 10" ${N}/><path d="M18 5 h8 M18 9 h8 M18 13 h8" ${N} stroke-dasharray="2 2"/>`, "v") },
    xe_cho_nuoc: { ten: "Xe chở nước", muc: 69, ghi: "ghi đúng như Công báo in (\"H20\")", s: () => xe(chu(17, 9.5, "H20", 0, 9), "v") },
    xe_cq: { ten: "Xe chở quân", muc: 70, s: () => xe(chu(17, 9.5, "CQ", 0, 10), "v") },
    xe_cau: { ten: "Xe cẩu", muc: 76, s: () => svg(58, 22, `<rect x="0" y="4" width="34" height="18" ${F}/><rect x="34" y="4" width="9" height="18" ${F}/><polyline points="34,4 43,13 34,22" ${N}/><rect x="3" y="9" width="10" height="7" ${N}/><polyline points="0,0 58,0 54,4 0,4" ${F}/>` + [6, 14, 22, 30, 38, 46].map(x => `<polyline points="${x},4 ${x + 4},0 ${x + 8},4" stroke="#111" stroke-width=".8" fill="none"/>`).join("")) },
    xe_xuc: { ten: "Xe máy xúc", muc: 77, s: () => svg(58, 18, `<rect x="0" y="0" width="34" height="18" ${F}/><rect x="34" y="0" width="9" height="18" ${F}/><polyline points="34,0 43,9 34,18" ${N}/><rect x="4" y="4" width="12" height="10" ${N}/><line x1="16" y1="9" x2="50" y2="9" ${N}/><rect x="50" y="5" width="6" height="8" ${F}/><path d="M56 6 h2 M56 9 h2 M56 12 h2" ${N}/>`) },
    xuong_cn: { ten: "Xuồng, ca nô cứu nạn", muc: 78, s: () => svg(44, 18, `<path d="M2 3 H28 Q40 3 43 9 Q40 15 28 15 H2 Z" ${F}/>` + chu(18, 9.5, "X", 0, 9)) },
    co_ch: { ten: "Cờ chỉ huy chữa cháy", muc: 79, neo: "chan", s: () => svg(22, 30, `<line x1="3" y1="2" x2="3" y2="27" ${N}/><polygon points="0,30 6,30 3,26" ${N}/><rect x="3" y="2" width="18" height="11" fill="#fff" stroke="#111" stroke-width="1.4"/>` + chu(12, 7.5, "Ch", 0, 8)) },
    // cứu nạn, thiết bị
    thang_3: { ten: "Thang ba", muc: 80, s: () => svg(36, 12, `<rect x="0" y="0" width="14" height="12" ${N}/><rect x="14" y="2" width="11" height="8" ${N}/><rect x="25" y="3" width="11" height="6" ${N}/>` + [3, 6, 9, 12, 17, 20, 23, 28, 31, 34].map(x => `<line x1="${x}" y1="${x < 14 ? 0 : x < 25 ? 2 : 3}" x2="${x}" y2="${x < 14 ? 12 : x < 25 ? 10 : 9}" stroke="#111" stroke-width=".8"/>`).join("")) },
    dem_hoi: { ten: "Đệm hơi cứu người", muc: 84, s: () => svg(30, 22, `<rect x="0" y="0" width="30" height="22" rx="2" fill="none" stroke="#111" stroke-width="1.4" stroke-dasharray="1 2"/><circle cx="15" cy="11" r="4" fill="#d22" stroke="#111"/>`) },
    may_hut_khoi: { ten: "Máy hút khói", muc: 85, s: () => svg(30, 14, `<path d="M0 12 h10 c6 0 4 -10 10 -10 h10" ${N}/><path d="M0 8 h8 c5 0 4 -10 10 -10" ${N} transform="translate(0,4)"/>`) },
    den: { ten: "Đèn chiếu sáng di động", muc: 86, s: () => svg(24, 22, `<path d="M6 2 v12 M6 2 a6 6 0 0 1 0 12" ${N}/><path d="M14 3 h9 M14 8 h9 M14 13 h9" ${N} stroke-dasharray="2 2"/><path d="M6 14 v5 M2 22 l4 -3 l4 3" ${N}/>`) },
    cat_tl: { ten: "Thiết bị cắt thủy lực", muc: 89, s: () => svg(30, 10, `<line x1="0" y1="5" x2="16" y2="5" stroke="#111" stroke-width="3"/><line x1="4" y1="1" x2="4" y2="9" stroke="#111" stroke-width="2"/><ellipse cx="23" cy="5" rx="6" ry="3.5" ${N}/>`) },
    banh_tl: { ten: "Thiết bị banh thủy lực", muc: 90, s: () => svg(30, 12, `<line x1="0" y1="6" x2="18" y2="6" stroke="#111" stroke-width="3"/><line x1="4" y1="2" x2="4" y2="10" stroke="#111" stroke-width="2"/><polyline points="29,0 18,6 29,12" ${N}/>`) },
    day_cnch: { ten: "Cuộn dây CNCH 50m", muc: 103, s: () => svg(32, 16, `<path d="M2 7 c0 -6 10 -6 14 0 c4 6 14 6 14 0 c0 -6 -10 -6 -14 0 c-4 6 -14 6 -14 0 z" fill="none" stroke="#111" stroke-width="2.2"/>` + chu(29, 14, "50", 0, 6)) },
    khoanh_vung: { ten: "Băng khoanh vùng nguy hiểm", muc: 109, s: () => svg(16, 18, `<polygon points="8,0 15,16 1,16" ${N}/><line x1="5" y1="9" x2="11" y2="9" stroke="#111" stroke-width="2.5"/><rect x="0" y="16" width="16" height="2" ${D}/>`) },
    cua_xich: { ten: "Máy cưa xích", muc: 110, s: () => khung("CX", 10) },
    may_cat: { ten: "Máy cắt", muc: 111, s: () => khung("MC", 10) },
    quat_gio: { ten: "Quạt gió", muc: 114, s: () => svg(18, 22, `<circle cx="9" cy="8" r="7.5" ${N}/><line x1="6" y1="8" x2="12" y2="8" ${N}/><rect x="3" y="17" width="12" height="5" ${N}/>`) },
    tui_cuu_thuong: { ten: "Túi cứu thương", muc: 87, s: () => svg(16, 16, `<rect x="0" y="0" width="16" height="16" ${D}/><path d="M6 3 h4 v3 h3 v4 h-3 v3 h-4 v-3 h-3 v-4 h3 z" fill="#fff"/>`) },
  };
  // món ngoài mẫu PC08: khung nét đứt + chữ tắt đậm rõ (0418r: nâng cỡ hộp & chữ đọc rõ ở mọi mức zoom)
  function ngoai(chuTat) {
    const fs = String(chuTat || "").length >= 4 ? 9 : 10;
    return svg(38, 22, `<rect x="0" y="0" width="38" height="22" rx="2" fill="#fff" stroke="#111" stroke-width="1.3" stroke-dasharray="3 2"/><text x="19" y="11.5" font-family="Arial,sans-serif" font-weight="700" font-size="${fs}" text-anchor="middle" dominant-baseline="central" fill="#111">${chuTat}</text>`);
  }

  // món trong app → ký hiệu
  const TU_XE = { hh_isuzu_fvr_5: "xe_tec", hh_isuzu_fvr_4: "xe_tec", hh_isuzu_frr: "xe_tec", hh_isuzu_nqr: "xe_tec", tohatsu_vc72as: "may_bom",
    xe_thang: "xe_thang", xe_cnch: "xe_cnch", xe_chi_huy: "xe_ch", xe_cuu_thuong: "xe_cuu_thuong", xe_cho_nuoc: "xe_cho_nuoc", xe_cho_quan: "xe_cq",
    xe_tram_bom: "xe_tb", xe_chieu_sang: "xe_chieu_sang", xe_cau: "xe_cau", xe_xuc: "xe_xuc", lang_gia: "lang_gia", xuong_cuu_nan: "xuong_cn", ca_no: "xuong_cn", xuong_hoi: "xuong_cn" };
  const NGOAI_XE = { xe_hut_khoi: "HK", xe_csgt: "CSGT", mo_to_csgt: "CSGT", xe_dien_luc: "ĐL" };
  const TU_TB = { lang_b: "lang_b", lang_a: "lang_a", lang_bot: "lang_bot", chac_ba: "ba_chac", ezecto: "ezecto", rulo: "rulo", tru_nuoc: "tru_noi", nguon_nuoc: "ho_nuoc", hong_vach_tuong: "hong_vach_tuong", dem_hoi: "dem_hoi", thang_3: "thang_3", binh_bot: "binh_bot",
    binh_co2: "binh_khi", may_cua_xich: "cua_xich", may_cat_dia: "may_cat", kim_cat_thuy_luc: "cat_tl", kich_thuy_luc: "banh_tl", day_cuu_nan: "day_cnch",
    den_chieu_sang: "den", thap_den: "den", quat_hut_khoi: "may_hut_khoi", may_bom_noi: "may_bom_noi", gio_loc: "ong_hut", ong_hut: "ong_hut", coc_canh_gioi: "khoanh_vung",
    day_canh_gioi: "khoanh_vung", cuon_voi: "voi_b" };
  const NGOAI_TB = { cang: "Cáng", hai_chac: "2C", scba: "SCBA", toi_dien: "Tời", phao_tron: "Phao", sao_cuu_ho: "Sào", tui_day_cuu_sinh: "Dây" };

  // mẫu tô cho vùng (chèn vào svg của Leaflet một lần) — thưa, gọn mắt
  const DEFS = `<defs><pattern id="kh-luoi" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0 L10 10 M10 0 L0 10" stroke="#111" stroke-width=".6"/></pattern>
    <pattern id="kh-cham" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".7" fill="#111"/></pattern></defs>`;

  function lay(ma) { const k = KH[ma]; return k ? k.s() : null; }
  const API = { KH, lay, ngoai, TU_XE, NGOAI_XE, TU_TB, NGOAI_TB, DEFS, NGUON: "Nghị định 105/2025/NĐ-CP, Phụ lục VIII, Mẫu PC08 (Công báo số 719+720, tr.57–59)" };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else g.KyHieu = API;
})(typeof window !== "undefined" ? window : globalThis);
