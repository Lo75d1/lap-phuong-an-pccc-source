// App lập phương án chữa cháy. Bố cục (người dùng chốt 28/11/2026, xem ../MO-TA-Y-TUONG.md, mục "Chỉnh lần 2"):
// bản đồ chiếm gần hết màn hình; trên chỉ có 4 bước; thanh bên nổi (trái) chứa công cụ của bước; bấm vào món thì hiện thẻ
// thông số (phải), chuột phải ra menu (thông số, nhân đôi, xóa…); thanh thời gian thu gọn ở đáy, biểu đồ bấm mới hiện.
// Bộ tính: tinh_toan.js (kiểm bằng node kiem_tinh_toan.js). Số liệu có nguồn: du_lieu.js (tạo bởi ../tao_du_lieu.py).
(function () {
  "use strict";
  const D = window.THONG_SO, T = window.TinhToan, N = window.NpcTinh, H = D.hang;
  const $ = s => document.querySelector(s);
  const fmt = (x, k = 1) => (x == null || !isFinite(x)) ? "–" : x.toLocaleString("vi-VN", { maximumFractionDigits: k, minimumFractionDigits: 0 });
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // 0426w: Chỉ cho phép ảnh nền dạng data:image/(png|jpeg|jpg|webp|gif);base64 — chặn javascript:, data:image/svg+xml hay URL ngoài từ file .json lạ
  const laUrlAnhAnToan = u => typeof u === "string" && /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(u.trim());
  // 0426x: Xử lý fallback ảnh tập trung qua data-fb-* (bỏ onerror inline để giữ CSP script-src 'self' chặt tuyệt đối, 0 lỗi console)
  document.addEventListener("error", e => {
    const t = e.target;
    if (!t || t.tagName !== "IMG") return;
    if (t.dataset.fbPng) { const p = t.dataset.fbPng; delete t.dataset.fbPng; t.src = p; return; }
    if (t.dataset.fbSrc) { const s = t.dataset.fbSrc; delete t.dataset.fbSrc; t.src = s; return; }
    if (t.dataset.fbTxt != null) { t.replaceWith(document.createTextNode(t.dataset.fbTxt)); return; }
    if (t.dataset.fbSpan != null) { const sp = document.createElement("span"); sp.className = t.dataset.fbCls || "ic"; sp.textContent = t.dataset.fbSpan; t.replaceWith(sp); return; }
    if (t.dataset.fbVis === "1") { t.style.visibility = "hidden"; return; }
    if (t.dataset.fbAn === "1") { t.style.display = "none"; return; }
    if (t.dataset.fbXoa === "1") { t.remove(); return; }
  }, true);
  const nguon = (ma, trang, them) => { const n = D.nguon[ma]; return `Nguồn: ${n ? n.ten : ma}${trang != null ? ", PDF tr. " + trang : ""}${them ? "\n" + them : ""}`; };
  const ab = (txt, title) => `<abbr title="${esc(title)}">${txt}</abbr>`;
  const GD = y => `<span class="gd" title="${esc(y || "Số tự đặt để chạy thử, chưa có nguồn. Sửa theo thực tế.")}">giả định</span>`;
  const chon = (ds, gt, attr) => `<select ${attr}>${ds.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(gt) ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;

  const coSo = ma => D.co_so.find(c => c.ma === ma) || D.co_so[0];
  const mauXe = ma => D.xe.find(x => x.ma === ma) || D.xe[0];
  const voi = ma => D.voi.find(v => v.ma === ma);
  // Lăng bọt LPB-600 (giáo trình đội hình bài X), coi như ГПС-600: 0,4–0,6 MPa, 5,64 l/s nước + 0,36 l/s chất tạo bọt
  // (Справочник МЧС 2002, Bảng 68 tr.78; HDKT ГПС NTRT tr.1). Tầm phun bọt 8 m: chưa có nguồn — giả định.
  const LANG_BOT = { ma: "LPB600", d: "bot", loai: "bot", H: [40, 60], Q: [5.64, 5.64], R: [8, 8], ten: "Lăng bọt LPB-600 (≈ ГПС-600)" };
  const lang = d => String(d) === "bot" ? LANG_BOT : D.lang.find(l => l.d === +d);
  const tenLang = l => l.loai === "bot" ? "bọt LPB-600" : l.d + " mm";
  const xeChay = D.xe.filter(x => !x.khieng_tay);
  const tenNgan = m => m.khieng_tay ? "Bơm khiêng tay" : m.ten.replace("Xe chữa cháy ", "").replace(" (Hiệp Hòa)", "").replace("Isuzu ", "");
  const LOAI_VUNG = [["khu_dan_cu", "Khu dân cư"], ["kiet", "Kiệt, hẻm, ngõ"], ["cho", "Chợ, trung tâm thương mại"], ["kcn", "Khu, cụm công nghiệp"], ["kho", "Kho, bãi"], ["khac", "Khác"]];
  const TI_LE_CAT = [["tu_do", "Tự do"], ["16:9", "16:9 (Ngang)"], ["4:3", "4:3"], ["1:1", "1:1 (Vuông)"], ["3:4", "3:4"], ["9:16", "9:16 (Dọc)"], ["man_hinh", "Theo khung hình"]];
  const NGUOI = { chi_huy: { ten: "Chỉ huy", hinh: "🎖️", so: 1 }, co_so: { ten: "Chữa cháy cơ sở", hinh: "🧯", so: 4 }, trinh_sat: { ten: "Tổ trinh sát", hinh: "🔦", so: 3 }, tieu_doi: { ten: "Tiểu đội", hinh: "👥", so: 6 } };

  // ---------------- trạng thái ----------------
  const MAC_DINH = () => ({
    buoc: 1, tab: "chay", vung: null, co_vung: 80, ti_le_cat: "tu_do", anh_vung: null, vi_tri_nguoi: {}, moc_vi_tri: {}, thu_tu_viec: {}, quet: null, tay_rong: {}, duong_bo: {}, chay: null, chay_them: [], chay_vung: [], duong_bang: [], duong_tay: [], nhom: [], rao: [], nuoc_tay: [], thuyen: [], dong_chay: { v_ms: 0, huong: 90, nhiet_do_c: 24, sau_m: 1.5 }, vat_can: [], xuat_phat: null, xp_them: [], cau_dao: [], cong: [], xe: [], tuyen: [], nguoi: [], cuu_nan: [], thiet_bi: [], kho: [], viec_giao: [],
    chon: null, t: 0, lop: { ban_do_con: true, duong: true, nha: false, tam: false, nuoc: true, vung: true, duong_xe: true, net: true, nen_map: true, phu_sang: true, mo_nen: true, keo_nguoi: false, bd: false, hieu_ung: true },
    xe_xet: xeChay[0].ma, tu_do: true, cach_lua: H.do_xe_cach_lua.gia_tri, ben_gon: false,
    ban_do: { tam: [16.4637, 107.5909], zoom: 18 },
  });
  let S = MAC_DINH();
  // Nhiều điểm cháy (28/11/2026): S.chay là đám chính (giữ loại cơ sở, tốc độ lan, cường độ phun);
  // S.chay_them là các điểm cháy thêm, dùng chung thông số đám chính, riêng vị trí, hình dạng, hướng.
  const dsDam = () => !S.chay ? [] : [Object.assign({ k: 0, id: 0 }, S.chay, { loai: "chay" })] /* 0426cl4: S.chay.loai (chất cháy, từ mẫu/AI) không được đè loại marker */.concat((S.chay_them || []).map((c, i) => Object.assign({}, S.chay, c, { k: i + 1, loai: "chay_them" })));
  // ---- Đường đi thật (duong_di.js, Claude 28/11/2026): lưới quanh vùng, nhà OSM là vật cản, đi qua cổng ----
  const DD = window.DuongDi || null, V_DI = 2.5, H_CONG = 4; // cổng rộng 4 m; chạy bộ chữa cháy 2,5 m/s (đồng bộ npc_tinh.js — giả định)
  let luoiNho = { k: null, L: null }, luoiLuaNho = { k: null, L: null }; const duongNho = new Map(), voiNho = new Map();
  // JOB-SUA-4 (Mục 2) + JOB-SUA-7 (Mục 2): Bán kính vùng cháy theo phút + đệm 2 m (người/vòi B), và vùng cấm rộng cho vòi A/xe bồn/tiếp sức (rMax + 5 m hoặc tới lưng xe gần nhất — giả định)
  const DEM_LUA = 4.2, DEM_VOI_A = 6.0; // đệm an toàn ngoài mép cháy (>= 4,2 m cho người/lăng, >= 6 m cho vòi A — giả định)
  function banKinhVungChay(d, tPhut) {
    if (!d) return 3.0;
    const t = tPhut != null ? tPhut : (S.buoc === 4 ? S.t : 0);
    const mp = KQ && KQ.mp;
    let rLua = 0;
    if (mp && mp.buoc && mp.buoc.length) {
      const idx = Math.min(mp.buoc.length - 1, Math.max(0, Math.round(t / 0.5)));
      const b = mp.buoc[idx];
      rLua = b && b.dam && b.dam[d.k] ? b.dam[d.k].L : (b ? b.L : 0);
    } else if (S.chay && (+S.chay.t_truoc || 0) > 0) {
      const v0 = (S.chay.v_chon === "tay" ? +S.chay.v_tay : (coSo(S.chay.co_so)?.v?.[1] || 0.8)) || 0.8;
      rLua = T.quangChay(v0, +S.chay.t_truoc || 0, null, null, H.he_so_10_phut.gia_tri);
    }
    return Math.max(2.0, rLua) + DEM_LUA;
  }
  function banKinhCamVoiA(d) {
    if (!d) return 8.0;
    const mp = KQ && KQ.mp;
    let rMax = 0;
    if (mp && mp.buoc && mp.buoc.length) {
      mp.buoc.forEach(b => { const v = (b.dam && b.dam[d.k]) ? b.dam[d.k].L : (b.L || 0); if (v > rMax) rMax = v; });
    } else {
      const v0 = (S.chay && S.chay.v_chon === "tay" ? +S.chay.v_tay : (coSo(S.chay && S.chay.co_so)?.v?.[1] || 0.8)) || 0.8;
      rMax = T.quangChay(v0, (+(S.chay && S.chay.t_truoc) || 8) + 5, null, null, H.he_so_10_phut.gia_tri);
    }
    let rCam = Math.max(Math.max(3.0, rMax) * 2, Math.max(3.0, rMax) + DEM_VOI_A); // 04/12 (ní): vòng qua ít nhất gấp đôi vùng nguy hiểm (giả định)
    // Nếu xe chữa cháy đỗ xa hơn mức đó, nới vùng cấm tới sát lưng xe gần nhất để vòi A đi phía SAU LƯNG xe
    const xeCC = (S.xe || []).filter(x => !mauXe(x.mau).khieng_tay);
    if (xeCC.length) {
      const dXeGan = Math.min(...xeCC.map(x => kc([d.lat, d.lng], [x.lat, x.lng])));
      if (dXeGan - 1.5 > rCam) rCam = Math.min(dXeGan - 1.5, 35);
    }
    return rCam;
  }
  function moRongDaGiac(poly, demM) {
    if (!Array.isArray(poly) || poly.length < 3 || !(demM > 0)) return poly;
    const tam = (T && T.dienTichChuViVung) ? T.dienTichChuViVung(poly).tam
      : [poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length];
    return poly.map(p => {
      const g = kc(tam, p) > 0.05 ? huong(tam, p) : 0;
      return diem(p[0], p[1], demM, g);
    });
  }
  function dsHinhVungChay(tu, den, tPhut, laVoiA) {
    const dsD = dsDam();
    const ra = [];
    dsD.forEach(d => {
      const rCoBan = banKinhVungChay(d, tPhut);
      const tam = [d.lat, d.lng];
      const ngoai2x = (!tu || kc(tu, tam) > rCoBan * 2 + 0.5) && (!den || kc(den, tam) > rCoBan * 2 + 0.5);
      // 04/12 (ní): cả vòi, đồ hay người đi vòng qua lửa thì vòng ít nhất gấp đôi (2×) vùng nguy hiểm!
      let rC = laVoiA ? banKinhCamVoiA(d) : (ngoai2x ? rCoBan * 2 : rCoBan);
      if (laVoiA) {
        const dMin = Math.min(tu ? kc(tu, tam) : Infinity, den ? kc(den, tam) : Infinity);
        if (dMin <= rC + 0.5) rC = Math.max(banKinhVungChay(d, tPhut), dMin - 1.2);
      }
      // Chỉ chặn đám cháy khi cả điểm đầu và điểm cuối nằm ngoài vùng cháy đó (nếu lăng đang nhằm đúng đám này thì vẫn chặn các đám cháy KHÁC!)
      if (tu && kc(tu, tam) <= rC + 0.4) return;
      if (den && kc(den, tam) <= rC + 0.4) return;
      ra.push(DD && DD.hinhTronLua ? DD.hinhTronLua(tam, rC, 16) : [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => diem(d.lat, d.lng, rC, a)));
    });
    // 0422y + 0423u: Né vùng cháy (S.chay_vung) với đệm an toàn 3,5 m ngoài mép lửa khi tìm đường rải vòi;
    // nếu điểm đầu/đích nằm ngay trên mép hoặc trong vùng cháy (vd choDungLang đặt lăng phun vào vùng đó) thì KHÔNG biến vùng đó thành vật cản chặn đường vòi!
    (S.chay_vung || []).forEach(v => {
      if (!v || !Array.isArray(v.diem) || v.diem.length < 3) return;
      let demV = 3.5;
      if (T && T.kcDenMepVung) {
        const kTu = tu ? T.kcDenMepVung(tu, v.diem) : { trong: false, d: Infinity };
        const kDen = den ? T.kcDenMepVung(den, v.diem) : { trong: false, d: Infinity };
        if (kTu.trong || kDen.trong || kTu.d < 1.0 || kDen.d < 1.0) return;
        const dMin = Math.min(kTu.d, kDen.d);
        if (dMin <= demV + 0.3) demV = Math.max(0.5, dMin - 0.8);
      }
      ra.push(moRongDaGiac(v.diem, demV));
    });
    return ra;
  }
  function dayRaKhoiLua(p, tPhut) {
    if (!p || !isFinite(p[0])) return p;
    let out = p;
    dsDam().forEach(d => {
      const rC = banKinhVungChay(d, tPhut), tam = [d.lat, d.lng];
      const dist = kc(out, tam);
      if (dist < rC) {
        const g = dist > 0.1 ? huong(tam, out) : 180;
        out = diem(tam[0], tam[1], rC + 0.35, g);
      }
    });
    // 0422k: Áp luôn logic đẩy người ra khỏi đa giác Cháy vùng (không ai đứng/đi trong vùng đang cháy!)
    if (T.kcDenMepVung) {
      const bCur = S.buoc === 4 ? buocT() : null;
      (S.chay_vung || []).forEach(v => {
        if (!v.diem || v.diem.length < 3) return;
        const idxV = S.buoc === 4 && KQ && KQ.mp && KQ.mp.vung_idx ? KQ.mp.vung_idx[v.id] : null;
        const dmV = (idxV != null && bCur && bCur.dam) ? bCur.dam[idxV] : null;
        const poly = (dmV && dmV.diem_vung && dmV.diem_vung.length >= 3) ? dmV.diem_vung : v.diem;
        const kv = T.kcDenMepVung(out, poly);
        if (kv && kv.diem_gan && (kv.trong || kv.d < DEM_LUA)) {
          const dtV = T.dienTichChuViVung ? T.dienTichChuViVung(poly) : null;
          const g = dtV && dtV.tam ? huong(dtV.tam, kv.diem_gan) : 180;
          out = diem(kv.diem_gan[0], kv.diem_gan[1], DEM_LUA + 0.35, g);
        }
      });
    }
    return out;
  }
  // 0419a (JOB-SUA-22 Đợt 1): Bề rộng ước tính (m) khi đường nước OSM không có thẻ width — giả định
  const RONG_NUOC_MAC_DINH = { river: 36, canal: 14, stream: 5, ditch: 2.5, coastline: 28 };
  function daiNuocTuDuong(pts, rongM, motBenPhai) {
    if (!pts || pts.length < 2 || !DD) return null;
    const H_ = DD.heToaDo(pts[0]), P = pts.map(H_.xy), w = Math.max(1, +rongM || 6);
    const trai = [], phai = [];
    for (let i = 0; i < P.length; i++) {
      let dx = 0, dy = 0;
      if (i > 0) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; dx += (b[0] - a[0]) / l; dy += (b[1] - a[1]) / l; }
      if (i < P.length - 1) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; dx += (b[0] - a[0]) / l; dy += (b[1] - a[1]) / l; }
      const nl = Math.hypot(dx, dy) || 1;
      // Vector pháp tuyến bên PHẢI theo chiều đường OSM: (dy/nl, -dx/nl) — quy ước coastline OSM: biển ở bên phải!
      const rx = dy / nl, ry = -dx / nl;
      if (motBenPhai) {
        trai.push(H_.ll([P[i][0], P[i][1]]));
        phai.push(H_.ll([P[i][0] + rx * w, P[i][1] + ry * w]));
      } else {
        trai.push(H_.ll([P[i][0] - rx * (w / 2), P[i][1] - ry * (w / 2)]));
        phai.push(H_.ll([P[i][0] + rx * (w / 2), P[i][1] + ry * (w / 2)]));
      }
    }
    return trai.concat(phai.reverse());
  }
  function ghepVongRelation(members) {
    const outers = (members || []).filter(m => m.type === "way" && (m.role === "outer" || !m.role) && Array.isArray(m.geometry) && m.geometry.length >= 2)
      .map(m => m.geometry.map(p => [p.lat, p.lon]));
    const rings = [], con = outers.slice();
    const gan = (a, b) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
    while (con.length) {
      let cur = con.shift().slice(), doi_ = true;
      while (doi_ && !gan(cur[0], cur[cur.length - 1])) {
        doi_ = false;
        for (let i = 0; i < con.length; i++) {
          const s = con[i];
          if (gan(cur[cur.length - 1], s[0])) { cur = cur.concat(s.slice(1)); con.splice(i, 1); doi_ = true; break; }
          if (gan(cur[cur.length - 1], s[s.length - 1])) { cur = cur.concat(s.slice(0, -1).reverse()); con.splice(i, 1); doi_ = true; break; }
        }
      }
      if (cur.length >= 3) rings.push(cur);
    }
    return rings;
  }
  // 0423b: Lọc bỏ các dải nước trùng lặp (vd OSM vừa có đa giác sông vừa có đường tim river 36 m đè chồng nhau) để mặt nước gọn thành 1 lớp duy nhất
  function locTrungMatNuoc(ds) {
    if (!Array.isArray(ds) || ds.length <= 1 || !DD || !DD.trongDaGiac) return ds || [];
    const dtPoly = poly => {
      if (!poly || poly.length < 3) return 0;
      let s = 0;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        s += a[0] * b[1] - b[0] * a[1];
      }
      return Math.abs(s) * 0.5;
    };
    const coDt = ds.map((p, idx) => ({ p, idx, dt: dtPoly(p) }));
    const bo = new Set();
    for (let i = 0; i < coDt.length; i++) {
      if (bo.has(i)) continue;
      const pi = coDt[i].p;
      if (!pi || pi.length < 3) { bo.add(i); continue; }
      for (let j = 0; j < coDt.length; j++) {
        if (i === j || bo.has(j)) continue;
        // Chỉ bỏ đa giác nhỏ hơn (hoặc bằng mà đứng sau) khi >= 55% đỉnh của nó nằm lọt trong đa giác lớn hơn
        if (coDt[i].dt > coDt[j].dt * 1.05) continue;
        if (Math.abs(coDt[i].dt - coDt[j].dt) <= coDt[j].dt * 0.05 && i < j) continue;
        const pj = coDt[j].p;
        const buoc = Math.max(1, Math.floor(pi.length / 12));
        let dem = 0, trong = 0;
        for (let k = 0; k < pi.length; k += buoc) {
          dem++;
          if (DD.trongDaGiac(pi[k], pj)) trong++;
        }
        if (dem > 0 && trong / dem >= 0.55) { bo.add(i); break; }
      }
    }
    return coDt.filter((_, idx) => !bo.has(idx)).map(o => o.p);
  }
  let _nuocOsmRef = null, _nuocOsmLen = -1, _nuocOsmCache = [];
  function dsNuocOSMHienHanh() {
    const tay = (S.nuoc_tay || []).filter(n => n.diem && n.diem.length >= 3);
    const thayOSM = tay.some(n => n.thay_osm);
    if (thayOSM || !S.quet || !Array.isArray(S.quet.nuoc)) return [];
    // 0423i: Memoize locTrungMatNuoc(osm) tránh chạy O(N^2) mỗi frame Bước 4
    if (_nuocOsmRef !== S.quet.nuoc || _nuocOsmLen !== S.quet.nuoc.length) {
      _nuocOsmRef = S.quet.nuoc;
      _nuocOsmLen = S.quet.nuoc.length;
      _nuocOsmCache = locTrungMatNuoc(S.quet.nuoc.filter(p => p && p.length >= 3));
    }
    return _nuocOsmCache;
  }
  function dsNuocHienHanh() {
    const tay = (S.nuoc_tay || []).filter(n => n.diem && n.diem.length >= 3);
    const osm = dsNuocOSMHienHanh();
    return tay.map(n => n.diem).concat(osm);
  }
  function dsCauHienHanh() {
    if (S.quet && Array.isArray(S.quet.cau) && S.quet.cau.length) return S.quet.cau;
    if (!S.quet || !Array.isArray(S.quet.ways)) return [];
    return S.quet.ways.filter(w => w.tags && w.tags.bridge && w.tags.bridge !== "no" && w.geometry && w.geometry.length >= 2)
      .map(w => ({ diem: w.geometry.map(p => [p.lat, p.lon]), rong_m: parseFloat(w.tags.width) || ((w.tags.highway === "footway" || w.tags.highway === "path") ? 3 : 8) }));
  }
  const laXuong = t => !!(t && (t.ma === "xuong_cuu_nan" || t.ma === "ca_no" || t.ma === "xuong_hoi"));
  const laXuongKeoDen = t => !!(laXuong(t) && t.che_do_xuong === "keo_den");
  // 0420p: Giới hạn thiết bị & lực lượng trên bờ KHÔNG được đặt/kéo xuống nước
  const diemTrongNuocApp = p => !!(p && DD && DD.trongDaGiac && dsNuocHienHanh().some(poly => poly && poly.length >= 3 && DD.trongDaGiac(p, poly)));
  const laThietBiDuoiNuoc = (nh, ma) => (nh === "xe" && (ma === "xuong_cuu_nan" || ma === "ca_no" || ma === "xuong_hoi")) || ma === "may_bom_noi" || ma === "nguon_nuoc" || ma === "phao_tron" || ma === "cuon_voi" || ma === "ong_hut" || ma === "gio_loc";
  function epLenBo(p, pRef) {
    if (!p || !diemTrongNuocApp(p)) return { p, daEp: false };
    let pBo = null;
    if (pRef && !diemTrongNuocApp(pRef) && typeof mepBoCungPhia === "function") pBo = mepBoCungPhia(pRef, p);
    if (!pBo) {
      const bm = bamMepNuoc(p, 300);
      pBo = bm ? bm.p : null;
    }
    if (!pBo) return { p, daEp: false };
    const hLenBo = (pRef && !diemTrongNuocApp(pRef) && kc(pBo, pRef) > 0.5)
      ? huong(pBo, pRef)
      : (kc(p, pBo) > 0.5 ? huong(p, pBo) : 0);
    for (const d of [1.5, 3.0, 5.0]) {
      const q = diem(pBo[0], pBo[1], d, hLenBo);
      if (!diemTrongNuocApp(q)) return { p: q, daEp: true };
    }
    return { p: pBo, daEp: true };
  }
  // 0420k: Tự động canh chỉnh đặt Xe kéo xuồng (rơ-moóc) trên bờ sát bến hạ (đuôi rơ-moóc quay ra mặt nước, né nhà/vật cản/nước)
  function canhXeKeoXuong(xeKeo, xuong) {
    if (!xeKeo) return null;
    const pRef = xuong ? [xuong.lat, xuong.lng] : [xeKeo.lat, xeKeo.lng];
    const XP0 = S.xuat_phat || null;
    let pBo = null;
    if (xuong && XP0 && typeof mepBoCungPhia === "function") pBo = mepBoCungPhia(XP0, pRef);
    if (!pBo) {
      const bm = bamMepNuoc(pRef, 350);
      pBo = bm ? bm.p : pRef;
    }
    const hRaNuoc = kc(pBo, pRef) > 0.5 ? huong(pBo, pRef) : (+xeKeo.huong || 0);
    const hVaoBo = (hRaNuoc + 180) % 360;
    const pDo = diem(pBo[0], pBo[1], 6.5, hVaoBo);
    xeKeo.lat = pDo[0]; xeKeo.lng = pDo[1];
    xeKeo.huong = Math.round(hVaoBo); // đầu xe quay vào bờ, đuôi rơ-moóc lùi sát mép nước để hạ xuồng
    kiemVaDayChoDoXe("tb", xeKeo, true);
    const bmSau = bamMepNuoc([xeKeo.lat, xeKeo.lng], 120);
    const ben = bmSau ? bmSau.p : pBo;
    if (xuong) { xuong.ben_ha = ben; xuong.ben_ha_tay = ben; }
    return ben;
  }
  function damBaoXeKeoChoXuong(xu) {
    if (!xu || !laXuong(xu)) return null;
    let xk = xu.xe_keo_id != null ? (S.thiet_bi || []).find(q => q.id === xu.xe_keo_id && q.ma === "xuong_tren_ro_mooc") : null;
    if (!xk) {
      xk = { id: dem++, nhom: "xe", ma: "xuong_tren_ro_mooc", lat: xu.lat, lng: xu.lng, huong: 0, cho_xuong_id: xu.id, tu_tao_cho_xuong: true, nhiem_vu: "Kéo & hạ xuồng" };
      S.thiet_bi.push(xk);
      xu.xe_keo_id = xk.id;
      canhXeKeoXuong(xk, xu);
    } else {
      xk.cho_xuong_id = xu.id;
    }
    return xk;
  }
  // 0419e (Đợt R): Đảm bảo xuồng luôn nằm trên mặt nước khi người dùng thả/kéo bằng chuột
  function epXuongVaoNuoc(t) {
    if (!t || !laXuong(t) || !DD || !DD.trongDaGiac) return false;
    const nuocDs = dsNuocHienHanh();
    if (!nuocDs.length) {
      nhac("⚠ Chưa có mặt nước ở đây — hãy vẽ 🟦 Mặt nước (Bước 2) hoặc quét sông OSM trước.", 4500);
      return false;
    }
    const p = [t.lat, t.lng];
    if (nuocDs.some(poly => poly && poly.length >= 3 && DD.trongDaGiac(p, poly))) return true;
    const bm = bamMepNuoc(p, 500);
    if (!bm) return false;
    // Đẩy nhẹ 2,5 m vào phía trong mặt nước từ mép nước gần nhất
    let pIn = bm.p;
    for (let g = 0; g < 360; g += 30) {
      const cand = diem(bm.p[0], bm.p[1], 2.5, g);
      if (nuocDs.some(poly => poly && poly.length >= 3 && DD.trongDaGiac(cand, poly))) { pIn = cand; break; }
    }
    t.lat = pIn[0]; t.lng = pIn[1];
    nhac("🚤 Xuồng chỉ hoạt động trên nước — đã tự đưa xuống mép nước gần nhất.", 3800);
    return true;
  }
  const luoiNuocNho = new Map();
  function duongNuoc(tu, den) {
    if (!DD || !DD.taoLuoiNuoc || !tu || !den) return [tu, den];
    const nuocDs = dsNuocHienHanh();
    if (!nuocDs.length) return [tu, den];
    const thuyenCan = (S.thuyen || []).map(th => {
      const co = (T.CHAY_THUYEN_CO && T.CHAY_THUYEN_CO[th.co]) || { dai_m: 7.5, rong_m: 2.2 };
      return DD.khungXeLL([th.lat, th.lng], +th.huong || 0, co.dai_m, co.rong_m);
    });
    const k = nuocDs.length + "|" + (S.nuoc_tay || []).length + "|" + (S.thuyen || []).map(th => `${th.id}:${th.lat.toFixed(4)},${th.lng.toFixed(4)}`).join(";") + "|" + Math.round(tu[0] * 2e3) + "," + Math.round(tu[1] * 2e3) + "," + Math.round(den[0] * 2e3) + "," + Math.round(den[1] * 2e3);
    // 0423i: Map 8 entry thay vì 1 entry để tránh rebuild taoLuoiNuoc liên tục khi có >= 2 tuyến nước cùng frame
    if (!luoiNuocNho.has(k)) {
      if (luoiNuocNho.size >= 8) luoiNuocNho.delete(luoiNuocNho.keys().next().value);
      luoiNuocNho.set(k, DD.taoLuoiNuoc({ diem: [tu, den], nuoc: nuocDs, thuyen_can: thuyenCan }));
    }
    const L_ = luoiNuocNho.get(k);
    const r = L_ ? DD.timDuong(L_, [tu, den]) : null;
    return r && r.length >= 2 ? r : [tu, den];
  }
  // 0419f (JOB-SUA-23): Tính cháy lan THẬT giữa các thuyền neo đậu (kèm tự nhận lăng phun làm mát gần thuyền)
  let _lanSigCu = "", _lanCache = { t_chay: {}, tu_nguon: {}, kc_lan: {}, su_kien: [] };
  function ketQuaChayLanThuyen() {
    if (!(S.thuyen && S.thuyen.length) || !T.tinhChayLanThuyen) return { t_chay: {}, tu_nguon: {}, kc_lan: {}, su_kien: [] };
    const hGio = Number.isFinite(+S.huong_gio) ? +S.huong_gio : 135;
    const sig = `${hGio}|`
      + S.thuyen.map(t => `${t.id}:${t.lat.toFixed(5)},${t.lng.toFixed(5)},${t.co},${t.dang_chay ? 1 : 0},${t.dang_lam_mat ? 1 : 0}`).join(";")
      + "|" + (S.tuyen || []).map(tu => {
        const pts = (tu.nhanh_diem && tu.nhanh_diem.length) ? tu.nhanh_diem.map(nd => nd[nd.length - 1]) : (tu.diem && tu.diem.length ? [tu.diem[tu.diem.length - 1]] : []);
        return `${tu.id}:` + pts.filter(Boolean).map(p => `${p[0].toFixed(4)},${p[1].toFixed(4)}`).join(",");
      }).join(";");
    if (sig === _lanSigCu) return _lanCache;
    _lanSigCu = sig;
    const ds = S.thuyen.map(th => {
      let mat = !!th.dang_lam_mat;
      if (!mat && !th.dang_chay) {
        const coLangMat = (S.tuyen || []).some(tu => {
          const pts = (tu.nhanh_diem && tu.nhanh_diem.length) ? tu.nhanh_diem.map(nd => nd[nd.length - 1]) : (tu.diem && tu.diem.length ? [tu.diem[tu.diem.length - 1]] : []);
          return pts.some(p => p && kc(p, [th.lat, th.lng]) <= 12);
        });
        if (coLangMat) mat = true;
      }
      return Object.assign({}, th, { dang_lam_mat: mat });
    });
    _lanCache = T.tinhChayLanThuyen({ thuyen: ds, huong_gio: hGio });
    return _lanCache;
  }
  function veThuyen(canhChay, tDT) {
    if (!T.CHAY_THUYEN_CO || !(S.thuyen || []).length) return;
    const lan = ketQuaChayLanThuyen();
    (S.thuyen || []).forEach(th => {
      const co = T.CHAY_THUYEN_CO[th.co] || T.CHAY_THUYEN_CO.thuyen_may;
      const tCh = lan.t_chay[th.id];
      const dangChayLuc = canhChay
        ? (isFinite(tCh) && S.t >= tCh - 1e-6 && !(tDT != null && S.t >= tDT - 1e-9))
        : !!th.dang_chay;
      const maHinh = dangChayLuc ? co.img_chay : co.img;
      if (th.dang_lam_mat && !S.lop.so_do) {
        L.circle([th.lat, th.lng], { radius: Math.max(3, co.dai_m * 0.45), color: "#0ea5e9", weight: 2, dashArray: "5 4", fillColor: "#bae6fd", fillOpacity: 0.16, interactive: false }).addTo(lopVe);
      }
      const mk = gan(L.marker([th.lat, th.lng], {
        draggable: !canhChay,
        icon: hinhTinh("xe", maHinh, +th.huong || 0, dangChon("thuyen", th.id)),
        zIndexOffset: dangChayLuc ? 520 : 480,
      }), "thuyen", th.id, `${th.ten || co.ten}${dangChayLuc ? " · 🔥 Đang cháy" : th.dang_lam_mat ? " · 💧 Làm mát" : " · Đang neo"}`);
      if (!canhChay) mk.on("dragend", e => {
        const q = e.target.getLatLng(); th.lat = q.lat; th.lng = q.lng;
        if (S.chay && String(S.chay.thuyen_id) === String(th.id)) { S.chay.lat = th.lat; S.chay.lng = th.lng; }
        (S.chay_them || []).forEach(c => { if (String(c.thuyen_id) === String(th.id)) { c.lat = th.lat; c.lng = th.lng; } });
        bayXe(); doi(); ghiLichSu();
      });
      mk.addTo(lopVe);
    });
  }
  function viTriXuongTai(t, tPhut) {
    // 0420a: 2 chế độ — "tai_cho" (mặc định, sẵn trên nước từ 0') hoặc "keo_den" (xe CNCH kéo rơ-moóc tới bến hạ -> chạy trên nước)
    const hCuoi = +t.huong || 0;
    if (!laXuongKeoDen(t)) return { hien: true, pha: "tai_cho", p: [t.lat, t.lng], huong: hCuoi };
    const tBen = t.t_toi_ben != null ? +t.t_toi_ben : 0;
    const tHa = t.t_ha_xong != null ? +t.t_ha_xong : tBen;
    const tDen = t.t_den != null ? +t.t_den : tHa;
    const ben = t.ben_ha || [t.lat, t.lng];
    const coKip = !!(typeof lichKipXuong === "function" && lichKipXuong(t));
    if (coKip && tPhut >= tDen - 1e-6) return { hien: true, pha: "tai_cho", p: [t.lat, t.lng], huong: hCuoi };
    if (Array.isArray(t.duong_xe) && t.duong_xe.length >= 2 && tPhut < tBen) {
      const L0 = dai(t.duong_xe), vXe = (H.toc_do_xe.gia_tri || 30) * 1000 / 60;
      const tDi = Math.max(0.05, L0 / vXe), tXuat = Math.max(0, tBen - tDi);
      if (tPhut < tXuat) return { hien: false, pha: "chua_xuat", p: t.duong_xe[0], huong: hCuoi };
      const f0 = Math.max(0, Math.min(1, (tPhut - tXuat) / tDi)), f = N && N.tiLeQuangEm ? N.tiLeQuangEm(f0, tDi) : f0; // 0427cl19: tăng/giảm tốc
      const p_ = diemDoc(t.duong_xe, f * L0), q_ = diemDoc(t.duong_xe, Math.min(L0, f * L0 + 1));
      return { hien: true, pha: "chay_bo", p: p_, huong: kc(p_, q_) > 0.05 ? huong(p_, q_) : hCuoi };
    }
    if (tPhut < tHa || !(typeof lichKipXuong === "function" && lichKipXuong(t))) {
      const p0 = Array.isArray(t.duong_nuoc) && t.duong_nuoc.length >= 2 ? t.duong_nuoc[0] : ben;
      const p1 = Array.isArray(t.duong_nuoc) && t.duong_nuoc.length >= 2 ? t.duong_nuoc[1] : [t.lat, t.lng];
      return { hien: true, pha: "ha_xuong", p: p0, huong: kc(p0, p1) > 0.1 ? huong(p0, p1) : hCuoi };
    }
    if (Array.isArray(t.duong_nuoc) && t.duong_nuoc.length >= 2 && tPhut < tDen) {
      const L1 = dai(t.duong_nuoc), f = Math.max(0, Math.min(1, (tPhut - tHa) / Math.max(1e-6, tDen - tHa)));
      const p_ = diemDoc(t.duong_nuoc, f * L1), q_ = diemDoc(t.duong_nuoc, Math.min(L1, f * L1 + 1));
      return { hien: true, pha: "chay_nuoc", chay_nuoc: true, p: p_, huong: kc(p_, q_) > 0.05 ? huong(p_, q_) : hCuoi };
    }
    return { hien: true, pha: "tai_cho", p: [t.lat, t.lng], huong: hCuoi };
  }
  function bamMepNuoc(p, maxM) {
    if (!DD || !DD.mepNuocGanNhat || !p) return null;
    const ds = dsNuocHienHanh();
    if (!ds.length) return null;
    return DD.mepNuocGanNhat(p, ds, maxM != null ? maxM : 35);
  }
  // 0419w: Kéo vòi nổi từ xe chữa cháy trên bờ ra xuồng dưới nước (phao đỡ mỗi ~3,5 m)
  function taoHinhVoiRaXuong(x, xuong) {
    const pXe = [x.lat, x.lng], pBom = hongBom(x), pXuong = [xuong.lat, xuong.lng];
    const bm = bamMepNuoc(pXe, 350);
    const pBo = (bm && bm.p) ? bm.p : (Array.isArray(xuong.ben_ha) ? xuong.ben_ha : diem(pXe[0], pXe[1], kc(pXe, pXuong) * 0.4, huong(pXe, pXuong)));
    const duongBoX = DD ? (duongQuaCong(pBom, pBo) || [pBom, pBo]) : [pBom, pBo];
    const nSeg = 6, diemNuoc = [];
    const Lthang = kc(pBo, pXuong), hChinh = huong(pBo, pXuong);
    const vDong = S.dong_chay ? (+S.dong_chay.v_ms || 0) : 0;
    const hCong = vDong > 0 ? (+S.dong_chay.huong || 90) : (hChinh + 90) % 360;
    const amp = vDong > 0
      ? Math.min(Lthang * 0.22, Math.max(1.5, Lthang * 0.12 * Math.min(2, vDong)))
      : Math.min(3.5, Math.max(0.8, Lthang * 0.08));
    for (let k = 0; k <= nSeg; k++) {
      const f = k / nSeg;
      const pLin = [pBo[0] + (pXuong[0] - pBo[0]) * f, pBo[1] + (pXuong[1] - pBo[1]) * f];
      diemNuoc.push((k === 0 || k === nSeg || amp < 0.1) ? pLin : diem(pLin[0], pLin[1], amp * Math.sin(Math.PI * f), hCong));
    }
    const diemFull = duongBoX.concat(diemNuoc.slice(1));
    return { diem: diemFull, diem_nuoc: diemNuoc, L_bo_m: dai(duongBoX), L_nuoc_m: dai(diemNuoc) };
  }
  function noiVoiRaXuong(x, xuong) {
    if (!x || !xuong || !laXuong(xuong)) return null;
    const h = taoHinhVoiRaXuong(x, xuong);
    S.tuyen = S.tuyen.filter(t => !(t.xe === x.id && t.ra_xuong === xuong.id));
    x.bay_dh = null;
    let vId = null;
    if (S.chay) {
      S.viec_giao = S.viec_giao || [];
      const dsD = dsDam();
      const dGan = dsD.length ? dsD.slice().sort((a, b) => kc([xuong.lat, xuong.lng], [a.lat, a.lng]) - kc([xuong.lat, xuong.lng], [b.lat, b.lng]))[0] : null;
      vId = dGan ? (dGan.k === 0 ? 0 : dGan.id) : 0;
      if (!S.viec_giao.some(g => g.loai_xe === "xe" && g.xe_id === x.id && g.loai_viec === "chay")) {
        S.viec_giao.push({ id: dem++, loai_xe: "xe", xe_id: x.id, loai_viec: "chay", viec_id: vId, tay: true });
      }
      // 0421e: Đồng bộ việc chữa cháy sang cả Xuồng nhận vòi nổi để thẻ xuồng hiện Việc đã giao & kíp hiện Phun trên xuồng
      if (!S.viec_giao.some(g => g.loai_xe === "tb" && g.xe_id === xuong.id && g.loai_viec === "chay" && String(g.viec_id) === String(vId))) {
        S.viec_giao.push({ id: dem++, loai_xe: "tb", xe_id: xuong.id, loai_viec: "chay", viec_id: vId, tay: true });
      }
    }
    const tuMoi = {
      id: dem++, xe: x.id, diem: h.diem, diem_nuoc: h.diem_nuoc,
      L_bo_m: h.L_bo_m, L_nuoc_m: h.L_nuoc_m, ra_xuong: xuong.id,
      voi: "B51", lang: 19, dz: 0, t_trien_khai: 2, che_do: "chuan",
      Hb_tay: 60, nhanh: 1, n_nhanh: 0, voi_nhanh: "B51",
      viec_chay_id: vId
    };
    S.tuyen.push(tuMoi);
    bayXe(); doi(); ghiLichSu();
    nhac(`🚤 Đã kéo vòi nổi từ Xe ${S.xe.indexOf(x) + 1} ra xuồng (bờ ${fmt(h.L_bo_m, 0)} m + nước ${fmt(h.L_nuoc_m, 0)} m).`, 4500);
    return tuMoi;
  }
  function vePhaoVoiNuoc(diemNuoc, maxDistM) {
    if (!Array.isArray(diemNuoc) || diemNuoc.length < 2) return;
    const daiN = dai(diemNuoc);
    if (!(daiN > 0.5)) return;
    const step = (T.VOI_XUONG_HANG && +T.VOI_XUONG_HANG.kc_phao_m) || 3.5;
    const lim = maxDistM != null ? Math.min(daiN, maxDistM) : daiN;
    if (lim > 0.5) {
      const nSeg = Math.max(2, Math.ceil(lim / 3));
      const ptsV = [];
      for (let i = 0; i <= nSeg; i++) ptsV.push(diemDoc(diemNuoc, (lim * i) / nSeg));
      L.polyline(ptsV, { color: "#1d4ed8", weight: 4.5, opacity: 0.9, interactive: false }).addTo(lopVe);
      L.polyline(ptsV, { color: "#93c5fd", weight: 2, dashArray: "6 6", opacity: 0.95, interactive: false }).addTo(lopVe);
    }
    for (let s = step * 0.5; s < lim - 0.4; s += step) {
      const p = diemDoc(diemNuoc, s);
      if (!p) continue;
      L.circleMarker(p, {
        radius: 3.5, color: "#1f2937", weight: 1.2,
        fillColor: "#f97316", fillOpacity: 0.95, interactive: false
      }).addTo(lopVe);
    }
  }
  function luoiDi(neLua) {
    if (!DD) return null;
    const pts = [].concat(S.vung && S.vung.cat ? [[S.vung.b[0], S.vung.b[1]], [S.vung.b[2], S.vung.b[3]]] : [], ...(S.rao || []).map(r => r.diem), ...(S.nuoc_tay || []).map(n => n.diem), ...(S.chay_vung || []).map(v => v.diem), (S.vat_can || []).map(v => [v.lat, v.lng]), dsDam().map(d => [d.lat, d.lng]), S.xe.map(x => [x.lat, x.lng]), S.cong.map(c => [c.lat, c.lng]), (S.nguoi || []).map(n => [n.lat, n.lng])).filter(p => p && isFinite(p[0]));
    if (!pts.length) return null;
    const r = v => Math.round(v / 2e-4) * 2e-4; // làm tròn ~22 m: kéo món nhẹ không dựng lại lưới
    const bb = [r(Math.min(...pts.map(p => p[0])) - 1e-4), r(Math.min(...pts.map(p => p[1])) - 1e-4), r(Math.max(...pts.map(p => p[0])) + 1e-4), r(Math.max(...pts.map(p => p[1])) + 1e-4)];
    const raoDs = (S.rao || []).filter(r => r.diem.length >= 2).map(r => r.kin ? r.diem.concat([r.diem[0]]) : r.diem);
    const chanVCObj = (S.vat_can || []).filter(v => v.de_nguyen || v.xu_ly == null || v.xu_ly === "");
    const chanVC = chanVCObj.map(hinhVatCan);
    // 03/12 + 04/12: Cổng bị khóa/bịt (c.bi_khoa chưa có xe phá khóa) hoặc bị vật cản chưa dọn chắn -> KHÔNG đục lỗ mở trên lưới đi bộ
    const mo = S.cong.filter(c => (!c.bi_khoa || c.xu_ly != null) && !chanVCObj.some(v => v.bam_cong === c.id || kc([v.lat, v.lng], [c.lat, c.lng]) <= 4.5)).map(c => ({ p: [c.lat, c.lng], r_m: (+c.rong || H_CONG) / 2 }));
    // JOB-SUA-4 (Mục 2) + 0422r: Lưới né lửa gồm cả đám điểm (bán kính theo phút + đệm 2 m) và đa giác Cháy vùng (S.chay_vung)
    const vungLuaDs = (S.chay_vung || []).filter(v => v && Array.isArray(v.diem) && v.diem.length >= 3);
    const chanLua = neLua ? dsDam().map(d => {
      const rC = banKinhVungChay(d);
      return DD.hinhTronLua ? DD.hinhTronLua([d.lat, d.lng], rC, 12) : [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => diem(d.lat, d.lng, rC, a));
    }).concat(vungLuaDs.map(v => v.diem)) : [];
    const nuocDs = dsNuocHienHanh(), cauDs = dsCauHienHanh();
    const kLua = neLua ? "|L:" + dsDam().map(d => `${d.lat.toFixed(5)},${d.lng.toFixed(5)},${banKinhVungChay(d).toFixed(1)}`).join(";") + "|V:" + JSON.stringify(vungLuaDs.map(v => v.diem)) : "";
    const kNuoc = "|W:" + nuocDs.length + ":" + cauDs.length + ":" + JSON.stringify((S.nuoc_tay || []).map(n => [n.thay_osm, n.diem]));
    const k = bb.join(",") + "|" + (S.quet ? S.quet.nha.length + ":" + S.quet.ways.length : 0) + "|" + JSON.stringify(raoDs) + JSON.stringify(mo) + JSON.stringify(chanVC) + kLua + kNuoc;
    const boNho = neLua ? luoiLuaNho : luoiNho;
    if (boNho.k !== k) {
      boNho.k = k;
      boNho.L = DD.taoLuoi({ rao: raoDs, mo, nuoc: nuocDs, cau: cauDs, diem: [[bb[0], bb[1]], [bb[2], bb[3]]], nha: (S.quet ? S.quet.nha : []).concat(chanVC, chanLua), duong: S.quet ? S.quet.ways.map(w => w.geometry.map(q => [q.lat, q.lon])) : [], bien_m: 25 });
      duongNho.clear();
    }
    return boNho.L;
  }
  function duongBo(tu, den, qua, khongLua) { // đường đi bộ / rải vòi tu -> (qua) -> den, né nhà & né đi xuyên qua vùng cháy
    const dsD = dsDam();
    const vungLua = (S.chay_vung || []).filter(v => v && Array.isArray(v.diem) && v.diem.length >= 3);
    const dungNeLua = !khongLua && (dsD.length > 0 || vungLua.length > 0) && dsD.every(d => {
      const rC = banKinhVungChay(d) + 0.4;
      return kc(tu, [d.lat, d.lng]) > rC && kc(den, [d.lat, d.lng]) > rC;
    }) && (!T.kcDenMepVung || vungLua.every(v => !T.kcDenMepVung(tu, v.diem).trong && !T.kcDenMepVung(den, v.diem).trong));
    const L_ = luoiDi(dungNeLua), dsd = [tu].concat(qua ? [qua] : [], [den]);
    if (!L_) return dsd;
    const k = (dungNeLua ? "L" + Math.round(S.t * 2) + "|" : "") + dsd.map(p => p[0].toFixed(6) + "," + p[1].toFixed(6)).join(";");
    if (!duongNho.has(k)) { if (duongNho.size > 3000) duongNho.clear(); duongNho.set(k, DD.timDuong(L_, dsd) || (dungNeLua ? DD.timDuong(luoiDi(false), dsd) : null) || dsd); }
    return duongNho.get(k);
  }
  // Cổng phải đi qua: cổng gần đích nhất, khi điểm đi ở ngoài (xa đích hơn cổng) — vd xe đỗ ngoài đường, lửa trong sân.
  const raoKin = () => (S.rao || []).filter(r => r.kin && r.diem.length >= 3).map(r => r.diem.concat([r.diem[0]]));
  // Trong khu (sau cổng) hay ngoài: có rào kín thì xét thật; chưa vẽ rào thì đoán (gần đích hơn gần cổng = ở trong)
  const oTrongKhu = (p, pc, dich) => raoKin().length ? DD.trongRao(p, raoKin()) : kc(p, dich) < kc(p, pc);
  function congQua(tu, den) {
    if (!S.cong.length) return null;
    if ((S.rao || []).length) return null; // đã vẽ rào: lưới chặn rào, chỉ chừa lỗ ở cổng, đường tự đi qua cổng
    const dsCMo = S.cong.filter(c => !c.bi_khoa);
    const nguonC = dsCMo.length ? dsCMo : S.cong;
    const c = nguonC.slice().sort((a, b) => kc([a.lat, a.lng], den) - kc([b.lat, b.lng], den))[0], pc = [c.lat, c.lng];
    // "ở trong" khi gần đích hơn gần cổng; còn lại coi là ở ngoài, phải vào qua cổng (chưa có dữ liệu tường rào)
    return kc(tu, den) >= kc(tu, pc) && kc(tu, pc) > 1.5 && kc(pc, den) > 1.5 ? pc : null;
  }
  const duongQuaCong = (tu, den, khongLua) => duongBo(tu, den, congQua(tu, den), khongLua);
  // 04/12 (ní: "người cứu nạn… chạy rìa ngoài vùng an toàn"): đoạn đường lọt vào vòng cháy thì thay bằng cung tròn men theo mép vùng an toàn
  function vongQuanhLua(ds, tPhut) {
    if (!Array.isArray(ds) || ds.length < 2) return ds;
    let out = ds;
    dsDam().forEach(d => {
      // 04/12 (ní): đường đi vòng qua vùng cháy cách ít nhất gấp đôi (2×) vùng nguy hiểm (giả định)
      const C = [d.lat, d.lng], R = Math.max(banKinhVungChay(d, tPhut) * 2, (+S.cach_lua || 15));
      const day = []; // chia nhỏ ~0,5 m để bắt đoạn cắt vòng
      for (let i = 0; i + 1 < out.length; i++) { const a = out[i], b = out[i + 1], n = Math.max(1, Math.ceil(kc(a, b) / 0.5)); for (let k = 0; k < n; k++) day.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
      day.push(out[out.length - 1]);
      let trong = day.map(p => kc(p, C) < R);
      if (!trong.some(Boolean) || (trong[0] && trong[trong.length - 1])) return; // không cắt, hoặc cả 2 đầu trong vòng
      const dao = trong[0]; // xuất phát trong vòng (khiêng nạn nhân sát lửa ra): xử lý ngược chiều rồi lật lại
      if (dao) { day.reverse(); trong = trong.reverse(); }
      const moi = []; let i = 0;
      while (i < day.length) {
        if (!trong[i]) { moi.push(day[i]); i++; continue; }
        const vao = moi.length ? moi[moi.length - 1] : day[i]; let j = i; while (j < day.length && trong[j]) j++;
        const ra = j < day.length ? day[j] : day[day.length - 1];
        const a1 = huong(C, vao), a2 = huong(C, ra), lech = ((a2 - a1 + 540) % 360) - 180, n = Math.max(2, Math.ceil(Math.abs(lech) / 8));
        for (let k = 1; k <= n; k++) moi.push(diem(C[0], C[1], R, a1 + lech * k / n));
        if (j >= day.length) moi.push(day[day.length - 1]); // đích nằm trong vòng (nạn nhân sát lửa): men mép rồi mới vào
        i = j;
      }
      // gộp điểm thẳng hàng cho nhẹ
      out = moi.filter((p, k) => k === 0 || k === moi.length - 1 || kc(p, moi[k - 1]) > 0.2);
      if (dao) out.reverse();
    });
    return out;
  }
  // T2: Đường vòi né thân các xe đang đỗ (coi thân xe đỗ là vật cản, đệm +0,9 m — giả định). Bỏ qua xe nguồn/đích trong boQuaIds.
  const luoiXeNho = new Map();
  function hinhThanXe(lat, lng, huongDo, daiM, rongM) {
    const h = +huongDo || 0, halfL = (daiM || 7.5) / 2 + 0.9, halfW = (rongM || 2.4) / 2 + 0.9;
    const f = diem(lat, lng, halfL, h), b = diem(lat, lng, halfL, (h + 180) % 360);
    return [
      diem(f[0], f[1], halfW, (h + 90) % 360),
      diem(f[0], f[1], halfW, (h + 270) % 360),
      diem(b[0], b[1], halfW, (h + 270) % 360),
      diem(b[0], b[1], halfW, (h + 90) % 360),
    ];
  }
  // V1: Hàm chung dựng thông số & khung 4 góc ĐÚNG HÌNH ĐANG VẼ (tính cả SCALE_HIEN = 1,5× của hinhTinh!) cho mọi loại xe (xe CC, xe thang, xe hỗ trợ)
  function thongSoKhungXe(loai, obj) {
    if (!obj || !isFinite(obj.lat)) return null;
    const sc = 1.5; // khớp SCALE_HIEN trong hinhTinh()
    if (loai === "xe") {
      const m = mauXe(obj.mau);
      if (m.khieng_tay) return null;
      const dm = window.HinhVe && HinhVe.DM && HinhVe.DM.xe && HinhVe.DM.xe[obj.mau];
      const dai_m = ((dm && dm.dai_m) || (m.dai_mm ? m.dai_mm / 1000 : 7.5)) * sc;
      const rong_m = ((dm && dm.rong_m) || (m.rong_mm ? m.rong_mm / 1000 : 2.4)) * sc;
      return { tam: [obj.lat, obj.lng], huong: +obj.huong || 0, dai_m, rong_m, lech_truoc: 0 };
    }
    if (obj.nhom !== "xe") return null;
    const dm = window.HinhVe && HinhVe.DM && HinhVe.DM.xe && (obj.ma === "xe_thang" ? (HinhVe.DM.xe.xe_thang_than || HinhVe.DM.xe.xe_thang) : HinhVe.DM.xe[obj.ma]);
    const dai_m = ((dm && dm.dai_m) || (obj.ma === "xe_thang" ? 10.5 : 7.5)) * sc;
    const rong_m = ((dm && dm.rong_m) || 2.5) * sc;
    return { tam: [obj.lat, obj.lng], huong: +obj.huong || 0, dai_m, rong_m, lech_truoc: 0 };
  }
  function khungHinhXe(loai, obj, demThem) {
    const ts = thongSoKhungXe(loai, obj);
    if (!ts) return null;
    if (DD && DD.khungXeLL) return DD.khungXeLL(ts.tam, ts.huong, ts.dai_m, ts.rong_m, demThem || 0, ts.lech_truoc);
    return hinhThanXe(ts.tam[0], ts.tam[1], ts.huong, ts.dai_m + (demThem || 0) * 2, ts.rong_m + (demThem || 0) * 2);
  }
  function dsKhungTatCaXe(boQuaSet) {
    const ra = [];
    (S.xe || []).forEach(x => {
      if (boQuaSet && boQuaSet.has("xe:" + x.id)) return;
      const ts = thongSoKhungXe("xe", x); if (ts) ra.push(ts);
    });
    (S.thiet_bi || []).filter(t => t.nhom === "xe").forEach(t => {
      if (boQuaSet && boQuaSet.has("tb:" + t.id)) return;
      const ts = thongSoKhungXe("tb", t); if (ts) ra.push(ts);
    });
    return ra;
  }
  function dsHinhXeDo(boQuaSet, demM) {
    const dem = demM != null ? +demM : 0.4;
    const ra = [];
    (S.xe || []).forEach(x => {
      if (boQuaSet && boQuaSet.has("xe:" + x.id)) return;
      const kh = khungHinhXe("xe", x, dem); if (kh) ra.push(kh);
    });
    (S.thiet_bi || []).filter(t => t.nhom === "xe").forEach(t => {
      if (boQuaSet && boQuaSet.has("tb:" + t.id)) return;
      const kh = khungHinhXe("tb", t, dem); if (kh) ra.push(kh);
    });
    return ra;
  }
  // U3 + V1: Kiểm tra đúng khung hình đang vẽ của xe không đè lên rào, nhà hay thân xe khác; nếu đè thì đẩy ra chỗ hợp lệ gần nhất kèm dòng nhắc ngắn
  function kiemVaDayChoDoXe(loai, obj, imLang) {
    if (!DD || !DD.dayXeRaKhoiVatCan || !obj || !isFinite(obj.lat) || laXuong(obj)) return false;
    const ts = thongSoKhungXe(loai, obj);
    if (!ts) return false;
    const raoDs = (S.rao || []).filter(r => r.diem && r.diem.length >= 2).map(r => r.kin ? r.diem.concat([r.diem[0]]) : r.diem);
    const nhaDs = (S.quet && S.quet.nha) ? S.quet.nha : [];
    const xeKhac = dsHinhXeDo(new Set([loai + ":" + obj.id]));
    const res = DD.dayXeRaKhoiVatCan(ts.tam, ts.huong, ts.dai_m, ts.rong_m, { rao: raoDs, nha: nhaDs, nuoc: dsNuocHienHanh(), cau: dsCauHienHanh(), xe_khac: xeKhac, dem: 0.25, lech_truoc: ts.lech_truoc });
    if (res && res.da_day) {
      obj.lat = res.p[0]; obj.lng = res.p[1];
      if (!imLang) nhac("⚠ Xe đỗ đè rào / nhà / mặt nước / xe khác — đã đẩy ra chỗ hợp lệ gần nhất.", 4000);
      return true;
    }
    return false;
  }
  function duongVoiNeXe(tu, den, boQuaIds, dungCong, laVoiA) {
    const qua = dungCong ? congQua(tu, den) : null;
    if (!DD) return [tu].concat(qua ? [qua] : [], [den]);
    const boQua = new Set(boQuaIds || []);
    // 0422y: Né thân mọi xe khác (đúng kích thước xe + đệm 1,0 m) & vùng cháy S.chay_vung (đệm 3,5 m)
    const xePolys = dsHinhXeDo(boQua, 1.0);
    const luaPolys = dsHinhVungChay(tu, den, null, !!laVoiA);
    if (!xePolys.length && !luaPolys.length) return duongBo(tu, den, qua);
    const pts = [].concat(S.vung && S.vung.cat ? [[S.vung.b[0], S.vung.b[1]], [S.vung.b[2], S.vung.b[3]]] : [], [tu, den], qua ? [qua] : [], ...(S.rao || []).map(r => r.diem), ...(S.chay_vung || []).map(v => v.diem || []), dsDam().map(d => [d.lat, d.lng]), S.xe.map(x => [x.lat, x.lng]), (S.thiet_bi || []).filter(t => t.nhom === "xe").map(t => [t.lat, t.lng])).filter(p => p && isFinite(p[0]));
    const r = v => Math.round(v / 2e-4) * 2e-4;
    const bb = [r(Math.min(...pts.map(p => p[0])) - 1e-4), r(Math.min(...pts.map(p => p[1])) - 1e-4), r(Math.max(...pts.map(p => p[0])) + 1e-4), r(Math.max(...pts.map(p => p[1])) + 1e-4)];
    const raoDs = (S.rao || []).filter(r_ => r_.diem.length >= 2).map(r_ => r_.kin ? r_.diem.concat([r_.diem[0]]) : r_.diem);
    const chanVCObj = (S.vat_can || []).filter(v => v.de_nguyen || v.xu_ly == null || v.xu_ly === "");
    const chanVC = chanVCObj.map(hinhVatCan);
    const mo = S.cong.filter(c => (!c.bi_khoa || c.xu_ly != null) && !chanVCObj.some(v => v.bam_cong === c.id || kc([v.lat, v.lng], [c.lat, c.lng]) <= 4.5)).map(c => ({ p: [c.lat, c.lng], r_m: (+c.rong || H_CONG) / 2 }));
    const nuocDs = dsNuocHienHanh(), cauDs = dsCauHienHanh();
    const polyKey = pl => pl.length >= 3 ? `${pl[0][0].toFixed(5)},${pl[0][1].toFixed(5)}:${pl[2][0].toFixed(5)},${pl[2][1].toFixed(5)}` : `${pl[0][0].toFixed(5)},${pl[0][1].toFixed(5)}`;
    const kLuoi = bb.join(",") + "|" + JSON.stringify(raoDs) + "|" + JSON.stringify(mo) + "|W:" + nuocDs.length + ":" + cauDs.length + ":" + JSON.stringify((S.nuoc_tay || []).map(n => [n.thay_osm, n.diem])) + "|X:" + xePolys.map(polyKey).join(";") + "|F:" + luaPolys.map(polyKey).join(";");
    let L_ = luoiXeNho.get(kLuoi);
    if (!L_) {
      if (luoiXeNho.size > 24) luoiXeNho.clear();
      L_ = DD.taoLuoi({ rao: raoDs, mo, nuoc: nuocDs, cau: cauDs, diem: [[bb[0], bb[1]], [bb[2], bb[3]]], nha: (S.quet ? S.quet.nha : []).concat(chanVC, xePolys, luaPolys), duong: S.quet ? S.quet.ways.map(w => w.geometry.map(q => [q.lat, q.lon])) : [], bien_m: 25 });
      luoiXeNho.set(kLuoi, L_);
    }
    const dsd = [tu].concat(qua ? [qua] : [], [den]);
    const kD = "X|" + kLuoi + "|" + dsd.map(p => p[0].toFixed(6) + "," + p[1].toFixed(6)).join(";");
    if (!duongNho.has(kD)) {
      if (duongNho.size > 3000) duongNho.clear();
      duongNho.set(kD, DD.timDuong(L_, dsd) || duongBo(tu, den, qua));
    }
    return duongNho.get(kD);
  }
  const hongBom = x => { const m = mauXe(x.mau); return m.dai_mm ? diem(x.lat, x.lng, m.dai_mm / 2000 + 0.4, (+x.huong || 0) + 180) : [x.lat, x.lng]; };
  function gonDuongVoi(ds) { // 03/12: giữ đường vòi thẳng gọn trên đoạn thẳng, loại bớt các gấp khúc nhỏ kiểu zig-zag lưới
    if (!ds || ds.length <= 2) return ds;
    const ra = [ds[0]];
    for (let i = 1; i < ds.length - 1; i++) {
      const a = ra[ra.length - 1], b = ds[i], c = ds[i + 1];
      if (kc(a, b) < 1.2) continue;
      const g1 = huong(a, b), g2 = huong(b, c), dg = Math.abs(((g2 - g1 + 540) % 360) - 180);
      if (dg < 12) continue;
      ra.push(b);
    }
    ra.push(ds[ds.length - 1]);
    return ra;
  }
  // 0422y: Chống chồng đè nhiều tuyến vòi song song — lệch vuông góc ~0,7 m (giả định) ở đoạn trùng, giữ nguyên 2 đầu mút
  function kcDiemDenDoanLL(p, a, b) {
    const ab = kc(a, b);
    if (ab < 0.05) return kc(p, a);
    const ap = kc(a, p), bp = kc(b, p);
    const cosA = (ap * ap + ab * ab - bp * bp) / (2 * ap * ab || 1);
    const t = Math.max(0, Math.min(1, (ap * cosA) / ab));
    return kc(p, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  function tachVoiSongSong(t, nd) {
    if (!nd || nd.length < 2 || t.chinh_tay || !S.tuyen || S.tuyen.length < 2) return nd;
    const idx = S.tuyen.indexOf(t);
    if (idx <= 0) return nd;
    const cacTruoc = S.tuyen.slice(0, idx).filter(o => o && Array.isArray(o.diem) && o.diem.length >= 2);
    if (!cacTruoc.length) return nd;
    const demTrung = (p, hDoan) => {
      let n = 0;
      for (let oi = 0; oi < cacTruoc.length; oi++) {
        const od = cacTruoc[oi].diem;
        let trung = false;
        for (let k = 0; k + 1 < od.length; k++) {
          if (kcDiemDenDoanLL(p, od[k], od[k + 1]) < 1.1) {
            const hO = huong(od[k], od[k + 1]);
            const dg = Math.abs(((hO - hDoan + 540) % 360) - 180);
            if (dg < 30 || dg > 150) { trung = true; break; }
          }
        }
        if (trung) n++;
      }
      return n;
    };
    const LECH_VOI_M = 0.7; // giả định: độ tách vòi song song
    let pts = nd;
    if (pts.length === 2 && kc(pts[0], pts[1]) > 4) {
      const a = pts[0], b = pts[1], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h = huong(a, b);
      const rank = demTrung(mid, h);
      if (rank > 0) {
        const side = (rank % 2 === 1 ? 1 : -1) * Math.ceil(rank / 2) * LECH_VOI_M;
        const p1 = [a[0] + (b[0] - a[0]) * 0.2, a[1] + (b[1] - a[1]) * 0.2];
        const p2 = [a[0] + (b[0] - a[0]) * 0.8, a[1] + (b[1] - a[1]) * 0.8];
        return [a, diem(p1[0], p1[1], Math.abs(side), h + (side > 0 ? 90 : -90)), diem(p2[0], p2[1], Math.abs(side), h + (side > 0 ? 90 : -90)), b];
      }
      return pts;
    }
    const ra = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const h = huong(pts[i - 1], pts[i + 1]);
      const rank = demTrung(pts[i], h);
      if (rank > 0) {
        const side = (rank % 2 === 1 ? 1 : -1) * Math.ceil(rank / 2) * LECH_VOI_M;
        ra.push(diem(pts[i][0], pts[i][1], Math.abs(side), h + (side > 0 ? 90 : -90)));
      } else ra.push(pts[i]);
    }
    ra.push(pts[pts.length - 1]);
    return ra;
  }
  function duongNhanh(t, j) {
    const nd = t.nhanh_diem?.[j];
    if (nd?.length >= 2) return nd;
    const e = t.diem.at(-1), h = huong(t.diem.at(-2), e);
    return [e, diem(e[0], e[1], 8, h + (j - (+t.nhanh - 1) / 2) * 70)];
  }
  function hinhNhanh(t, j) { // nhánh sau ba chạc: giữ thẳng gọn, chỉ bo nhẹ khi rẽ góc, bám sát 2 đầu mút
    const gocNd = duongNhanh(t, j);
    if (!gocNd || gocNd.length < 2) return gocNd || [];
    const nd = t.chinh_tay ? gocNd : gonDuongVoi(gocNd), du = Math.max(2, (+t.n_nhanh || 2) * 20 - dai(nd));
    const k = t.id + "_b" + j + "|" + nd.map(p => p[0].toFixed(6) + "," + p[1].toFixed(6)).join(";") + "|" + du.toFixed(1);
    if (!voiNho.has(k)) {
      if (voiNho.size > 500) voiNho.clear();
      const h = DD ? DD.hinhVoi(nd, { lech: 0, du_tru: 0, ban_kinh: t.chinh_tay ? 0.45 : 1.0 }) : nd.slice();
      if (h.length >= 2) { h[0] = gocNd[0]; h[h.length - 1] = gocNd[gocNd.length - 1]; }
      voiNho.set(k, h);
    }
    return voiNho.get(k);
  }
  function hinhTuyen(t) { // 03/12 + 0422y: đường vòi thẳng gọn, chống chồng đè song song, bám sát 2 đầu mút
    if (!DD || !t.diem || t.diem.length < 2) return t.diem;
    const nd0 = t.chinh_tay ? t.diem : gonDuongVoi(t.diem);
    const nd = tachVoiSongSong(t, nd0);
    const k = t.id + "|" + (S.tuyen ? S.tuyen.length : 0) + "|" + nd.map(p => p[0].toFixed(6) + "," + p[1].toFixed(6)).join(";");
    if (!voiNho.has(k)) {
      if (voiNho.size > 500) voiNho.clear();
      const h = DD.hinhVoi(nd, { lech: 0, du_tru: 0, ban_kinh: t.chinh_tay ? 0.45 : 1.0 });
      if (h.length >= 2) { h[0] = t.diem[0]; h[h.length - 1] = t.diem[t.diem.length - 1]; }
      voiNho.set(k, h);
    }
    return voiNho.get(k);
  }
  function tranhChongXe(p, rMin) { // 03/12: thiết bị đặt ra tự né khỏi thân các xe chữa cháy & xe hỗ trợ để không chồng hình
    const rr = rMin || 4.2;
    const xes = S.xe.map(x => [x.lat, x.lng]).concat((S.thiet_bi || []).filter(t => t.nhom === "xe").map(t => [t.lat, t.lng]));
    if (!xes.some(q => kc(p, q) < rr)) return p;
    for (let rad = rr; rad <= rr + 6; rad += 1.5) {
      for (let a = 0; a < 360; a += 45) {
        const cand = diem(p[0], p[1], rad, a);
        if (!xes.some(q => kc(cand, q) < rr)) return cand;
      }
    }
    return p;
  }
  function diemDoc(ds, s) { // điểm cách đầu polyline s mét
    if (s <= 0) return ds[0];
    for (let i = 1; i < ds.length; i++) { const d = kc(ds[i - 1], ds[i]); if (s <= d) { const f = d ? s / d : 0; return [ds[i - 1][0] + f * (ds[i][0] - ds[i - 1][0]), ds[i - 1][1] + f * (ds[i][1] - ds[i - 1][1])]; } s -= d; }
    return ds[ds.length - 1];
  }
  function doanCon(ds, s0, s1) { // phần polyline từ s0 tới s1 mét
    const ra = [diemDoc(ds, s0)]; let acc = 0;
    for (let i = 1; i < ds.length; i++) { acc += kc(ds[i - 1], ds[i]); if (acc > s0 && acc < s1) ra.push(ds[i]); }
    ra.push(diemDoc(ds, s1)); return ra;
  }
  // Vật cản (Claude 28/11/2026): kích thước là số dựng hình — giả định. Chưa ai xử lý thì chặn đường đi bộ, rải vòi;
  // giao cho xe nào xử lý thì coi như dọn được (người của xe đó tới di dời), đường đi không né nữa.
  const VAT_CAN = {
    xe_may: { ten: "Xe máy", i: "🛵", d: 2, r: 0.8 }, o_to: { ten: "Ô tô đỗ", i: "🚗", d: 4.5, r: 1.8 }, vat_lieu: { ten: "Đống hàng, vật liệu", i: "📦", d: 3, r: 3 },
    cay_do: { ten: "Cây đổ", i: "🌳", d: 8, r: 3 }, sap_do: { ten: "Đống đổ sập, mái tôn", i: "🧱", d: 5, r: 5 },
    // thêm 30/11/2026 từ báo chí đã cào (từ khóa: xe lật, chuồng cọp/khung sắt, cửa cuốn, dây/cột điện, lấn chiếm, bình gas, đám đông).
    // Cỡ và phút xử lý là số dựng hình — giả định. "can": ai/đồ cần để xử lý (gợi ý).
    xe_lat: { ten: "Xe tải lật", i: "🚛", d: 8, r: 2.5, t: 15, can: "xe cẩu, cứu hộ giao thông" },
    xe_tai: { ten: "Xe tải đỗ chắn lối", i: "🚚", d: 7, r: 2.3, t: 3, can: "tìm lái xe dời đi" },
    cot_dien: { ten: "Cột điện đổ, dây điện", i: "⚡", d: 9, r: 1.5, t: 10, can: "điện lực cắt điện trước" },
    chuong_cop: { ten: "Chuồng cọp, khung sắt bịt lối", i: "▦", d: 4, r: 0.6, t: 6, can: "máy cắt đĩa, kìm cộng lực" },
    cua_cuon: { ten: "Cửa cuốn khóa", i: "▤", d: 4, r: 0.4, t: 4, can: "máy cắt đĩa, phá khóa" },
    hang_hoa: { ten: "Hàng hóa, quầy sạp lấn chiếm", i: "📦", d: 3, r: 1.5, t: 3, can: "dời bằng tay" },
    binh_gas: { ten: "Bình gas (nguy cơ nổ)", i: "🛢", d: 1.5, r: 1.5, t: 2, can: "khóa van, đưa ra xa, làm mát" },
    dam_dong: { ten: "Đám đông hiếu kỳ", i: "👥", d: 8, r: 6, t: 5, can: "công an, dân phòng giải tán" },
  };
  // Luật tự giao xử lý 13 loại vật cản (mục F, vòng 8 — giả định thứ tự ưu tiên & dụng cụ)
  const TU_GIAO_VC = {
    xe_may:     { uu: ["xe"], so: 1, do_can: [] },
    o_to:       { uu: ["xe_csgt", "csgt", "xe"], so: 2, do_can: [] },
    vat_lieu:   { uu: ["xe"], so: 2, do_can: [] },
    cay_do:     { uu: ["xe_cnch", "xe_cau", "xe"], so: 2, do_can: ["may_cua_xich"] },
    sap_do:     { uu: ["xe_cnch", "xe_xuc", "xe"], so: 2, do_can: ["kich_thuy_luc", "may_cat_dia"] },
    xe_lat:     { uu: ["xe_cau"], so: 2, do_can: [], bao_thieu: "Cần xe cẩu để xử lý xe tải lật" },
    xe_tai:     { uu: ["xe_csgt", "csgt"], so: 1, do_can: [], bao_thieu: "Cần CSGT tìm lái xe tải" },
    cot_dien:   { uu: ["xe_dien_luc", "xe_cnch"], so: 2, do_can: ["may_cua_xich", "may_cat_dia"], cat_dien_truoc: true, bao_thieu: "Cần Xe điện lực cắt điện & xử lý cột điện đổ" },
    chuong_cop: { uu: ["xe_cnch", "xe"], so: 2, do_can: ["may_cat_dia", "kim_cat_thuy_luc"] },
    cua_cuon:   { uu: ["xe_cnch", "xe"], so: 2, do_can: ["may_cat_dia"] },
    hang_hoa:   { uu: ["xe"], so: 2, do_can: [] },
    binh_gas:   { uu: ["xe"], so: 1, do_can: [] },
    dam_dong:   { uu: ["xe_csgt", "csgt", "dan_phong", "bien_phong", "kiem_lam", "xe"], so: 2, do_can: [] },
  };
  // Số người tối thiểu khuyến nghị cho từng bài đội hình (mục B3 — giả định)
  const SO_NGUOI_CAN_DH = { "1b": 4, "1b_gap": 4, "1a": 4, rulo: 3, bot: 4, lang_gia: 4, lang_gia_xe: 2, "2b": 5, a_2b: 6, "2a": 6, truyen: 3 };
  // 0420k (ní kêu kéo 1 món mà chờ lâu): moPhong gọi hàm này ~460 lần/lần kéo, mỗi lần duyệt hết ~1.200 nhà OSM
  // (~550.000 phép thử điểm-trong-đa-giác, ~190 ms trên máy ní). Giờ: lọc nhanh theo khung bao + nhớ tạm theo điểm.
  const khungNha = new WeakMap();
  let nhoNha = { ds: null, n: -1, m: new Map() };
  function nhaChuaDiem(p) {
    if (!DD || !S.quet || !S.quet.nha || !p) return null;
    const ds = S.quet.nha;
    if (nhoNha.ds !== ds || nhoNha.n !== ds.length) nhoNha = { ds, n: ds.length, m: new Map() };
    const key = (+p[0]).toFixed(7) + "," + (+p[1]).toFixed(7);
    if (nhoNha.m.has(key)) return nhoNha.m.get(key);
    let kq = null;
    for (const poly of ds) {
      let bb = khungNha.get(poly);
      if (!bb) {
        bb = [Infinity, Infinity, -Infinity, -Infinity];
        for (const q of poly) { if (q[0] < bb[0]) bb[0] = q[0]; if (q[1] < bb[1]) bb[1] = q[1]; if (q[0] > bb[2]) bb[2] = q[0]; if (q[1] > bb[3]) bb[3] = q[1]; }
        khungNha.set(poly, bb);
      }
      if (p[0] < bb[0] || p[0] > bb[2] || p[1] < bb[1] || p[1] > bb[3]) continue;
      if (DD.trongDaGiac(p, poly)) { kq = poly; break; }
    }
    if (nhoNha.m.size > 5000) nhoNha.m.clear();
    nhoNha.m.set(key, kq);
    return kq;
  }
  function snapCongLenRao(c) {
    if (!DD || !(S.rao || []).length || !c) return;
    const raoDs = S.rao.filter(r => r.diem.length >= 2).map(r => r.kin ? r.diem.concat([r.diem[0]]) : r.diem);
    const g = DD.ganTrenRao([c.lat, c.lng], raoDs);
    if (g && g.d <= 3.0) { c.lat = g.p[0]; c.lng = g.p[1]; } // mục G3: cổng gần rào <= 3 m tự dời lên rào
  }
  function tuGiaoVatCan() {
    (S.vat_can || []).forEach(v => {
      v._canh_bao = null;
      if (v.de_nguyen || v.xu_ly_tay) return;
      const rule = TU_GIAO_VC[v.loai] || TU_GIAO_VC.vat_lieu;
      const p = [v.lat, v.lng];
      let chon = null;
      for (const k of rule.uu) {
        if (k === "xe") {
          const x = S.xe.filter(q => !mauXe(q.mau).khieng_tay).sort((a, b) => kc(p, [a.lat, a.lng]) - kc(p, [b.lat, b.lng]))[0];
          if (x) { chon = x.id; break; }
        } else {
          const t = (S.thiet_bi || []).filter(q => q.ma === k).sort((a, b) => kc(p, [a.lat, a.lng]) - kc(p, [b.lat, b.lng]))[0];
          if (t) { chon = "tb:" + t.id; break; }
        }
      }
      v.xu_ly = chon;
      if (chon == null && rule.bao_thieu) v._canh_bao = rule.bao_thieu;
    });
  }
  const T_DON = 2; // phút dọn 1 vật cản — giả định
  const coVatCan = v => { const o = VAT_CAN[v.loai] || VAT_CAN.vat_lieu; return { d: +v.d_tay || o.d, r: +v.r_tay || o.r }; };
  const hinhVatCan = v => { const o = coVatCan(v), h = +v.huong || 0, a = diem(v.lat, v.lng, o.d / 2, h), b = diem(v.lat, v.lng, -o.d / 2, h); return [diem(a[0], a[1], o.r / 2, h + 90), diem(a[0], a[1], o.r / 2, h - 90), diem(b[0], b[1], o.r / 2, h - 90), diem(b[0], b[1], o.r / 2, h + 90)]; };
  // 03/12/2026 (người dùng: "vật có thể nằm trên cổng, trên bờ rào; dung hợp vào hình thay vì đè chữ lên cổng"):
  // thả vật cản sát cổng (≤ 4 m) thì bám vào cổng, dài bằng bề rộng cổng, nằm dọc theo rào; sát rào (≤ 2,5 m) thì nằm dọc rào.
  const VC_BIT_CONG = new Set(["cua_cuon", "chuong_cop", "hang_hoa", "vat_lieu", "xe_may", "o_to", "xe_tai", "cay_do", "sap_do", "cot_dien"]);
  function bamVatCan(v) {
    v.tren = null; v.d_tay = null; v.r_tay = null;
    if (!DD) return;
    const raoDs = (S.rao || []).filter(r => r.diem.length >= 2).map(r => r.kin ? r.diem.concat([r.diem[0]]) : r.diem);
    const cg = S.cong.map(c => ({ c, d: kc([c.lat, c.lng], [v.lat, v.lng]) })).sort((a, b) => a.d - b.d)[0];
    if (cg && cg.d <= 4 && VC_BIT_CONG.has(v.loai)) {
      const g = raoDs.length ? DD.ganTrenRao([cg.c.lat, cg.c.lng], raoDs) : null;
      v.lat = cg.c.lat; v.lng = cg.c.lng; v.tren = "cong:" + cg.c.id;
      if (g && g.d < 3) v.huong = Math.round(g.h);
      if (v.loai === "cua_cuon" || v.loai === "chuong_cop") { v.d_tay = +cg.c.rong || H_CONG; v.r_tay = 0.5; }
      return;
    }
    const g = raoDs.length ? DD.ganTrenRao([v.lat, v.lng], raoDs) : null;
    if (g && g.d <= 2.5) { v.lat = g.p[0]; v.lng = g.p[1]; v.huong = Math.round(g.h); v.tren = "rao"; }
  }
  const kcDoanLL = (p, a, b) => { const H_ = DD.heToaDo(p), A = H_.xy(a), B = H_.xy(b), dx = B[0] - A[0], dy = B[1] - A[1], l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, (-A[0] * dx - A[1] * dy) / l2)) : 0; return Math.hypot(A[0] + t * dx, A[1] + t * dy); };
  // Trụ nước: người dùng tự đặt (bước 2 hoặc kéo từ Thiết bị). 30/11/2026 người dùng: dự án lớn cùng lắm vài chục trụ, tự đặt đơn giản hơn quét.
  const truNuoc = () => (S.thiet_bi || []).filter(t => t.ma === "tru_nuoc").map(t => [t.lat, t.lng]);
  const nguonNuocMo = () => (S.thiet_bi || []).filter(t => t.ma === "nguon_nuoc");
  const KC_NOI_TRU = 60; // m — trụ / bơm nổi đặt gần xe trong 60 m thì xe nối vòi A lấy nước (≈ 3 cuộn A) — giả định
  const KC_ONG_HUT = 8; // m — 2 ống hút cứng × 4 m + giỏ lọc trên mỗi xe / bơm khiêng tay (giả định)
  // 0427cl14 (ní: đặt bơm nổi giữa đường mà xe vẫn tự kéo vòi tới): máy bơm nổi chỉ là nguồn nước khi nằm trên mặt nước (vùng nước vẽ/OSM) hoặc sát biểu tượng Ao/Hồ (<= 15 m, giả định)
  const bomNoiTrenNuoc = t => !!(t && (diemTrongNuocApp([t.lat, t.lng]) || nguonNuocMo().some(n => kc([n.lat, n.lng], [t.lat, t.lng]) <= 15)));
  // 0427cl16 (ní): xe chữa cháy đẩy vòi A cấp nước cho bơm khiêng tay (bơm.nguon = id xe CC) — chiều ngược với bơm tiếp nước lên xe (xe.nguon = id bơm)
  const xeCapBomKT = x => { if (!x || !mauXe(x.mau).khieng_tay || x.nguon == null || !/^\d+$/.test(String(x.nguon))) return null; const v = S.xe.find(q => String(q.id) === String(x.nguon)); return v && !mauXe(v.mau).khieng_tay ? v : null; };
  const bomKTCoNuoc = x => !!(x && (x.nguon === "ao_ho" || truCuaXe(x) || xeCapBomKT(x) || (S.thiet_bi || []).some(t => laXeBon(t) && Array.isArray(t.cap_cho) && t.cap_cho.includes("xe:" + x.id))));
  const laNguonNuoc = t => !!(t && (t.ma === "tru_nuoc" || (t.ma === "may_bom_noi" && bomNoiTrenNuoc(t)) || t.ma === "nguon_nuoc"));
  const tamLayNuoc = t => (t && t.ma === "nguon_nuoc") ? (KC_ONG_HUT + 1.5) : KC_NOI_TRU; // +1,5 m lệch từ tâm xe ra họng hút
  const TAC_DUNG_TB = T.TAC_DUNG_TB || {};
  let _tbLe = null;
  function tSanSangTB(t) {
    if (!t) return 0;
    const cfg = TAC_DUNG_TB[t.ma];
    const tTrien = cfg ? (+cfg.t_trien_khai || 0) : 0;
    // 0427s33 (SUA-33): Máy bơm nổi chỉ sẵn sàng sau khi người vận hành (nguoi_bom_tu / xuồng di_kem_xuong / cap_xuong_id) tới + thời gian triển khai; không có người -> Infinity (không chạy)
    if (t.ma === "may_bom_noi" && typeof lichNguoiBomNoi === "function") {
      const lb = lichNguoiBomNoi(t);
      if (!lb || !lb.coNguoi || !isFinite(lb.tToi)) return Infinity;
      return lb.tToi + tTrien;
    }
    if (_tbLe?.cfgCua(t) && (_tbLe.viecCua(t) || ["den_chieu_sang", "thap_den", "quat_hut_khoi", "thang_3", "dem_hoi", "day_canh_gioi", "coc_canh_gioi"].includes(t.ma))) return _tbLe.gioTool(t);
    const l = (t.xe != null || t.kho != null) ? lichMangThietBi(t) : null;
    const tToi = l ? l.t1 : 0;
    return tToi + tTrien;
  }
  function truCuaXe(x) {
    if (!x || x.tru_id == null) return null;
    const ds = (S.thiet_bi || []).filter(laNguonNuoc);
    return ds.find(t => t.id === x.tru_id) || null;
  }
  function noiTru(t, xChon, imLang) { // nối xe chữa cháy / máy bơm gần nhất (chưa có trụ) vào trụ
    const p = [t.lat, t.lng], x = xChon || S.xe.filter(v => (!mauXe(v.mau).khieng_tay && v.nguon === "tec") || (mauXe(v.mau).khieng_tay && v.tru_id == null) || v.tru_id === t.id).sort((a, b) => kc(p, [a.lat, a.lng]) - kc(p, [b.lat, b.lng]))[0];
    if (!x || (!xChon && kc(p, [x.lat, x.lng]) > KC_NOI_TRU)) return false;
    x.nguon = "tru"; x.tru_id = t.id; if (!imLang) nhac(`Xe ${S.xe.indexOf(x) + 1} lấy nước trụ (${fmt(kc(p, [x.lat, x.lng]), 0)} m).`, 4000); return true;
  }
  // 03/12/2026 (người dùng: "thả xe bồn hoặc xe chữa cháy, trong khoảng cách có trụ nước thì tự dùng trụ; xe bồn được ưu tiên tiếp nước"):
  // trụ trong KC_NOI_TRU (60 m ≈ 3 cuộn A, giả định) -> xe bồn lấy trụ trước (bồn được nạp liên tục, cấp tiếp cho xe chữa cháy);
  // trụ không có xe bồn nào giữ thì xe chữa cháy đang dùng téc gần nhất tự nối.
  const truBonGiu = id => (S.thiet_bi || []).some(t => laXeBon(t) && t.tru_id === id);
  // 04/12 (ní: "trụ được 2 ống nên là 2 xe"): 1 trụ nước có 2 họng -> tối đa 2 xe cùng lấy (giả định)
  const SO_HONG_TRU = 2;
  const xeDungTru = (id, tru_) => S.xe.filter(x => x !== tru_ && x.nguon === "tru" && x.tru_id === id).concat((S.thiet_bi || []).filter(t => t !== tru_ && t.nhom === "xe" && t.tru_id === id));
  function truGan(p, boQua) { return (S.thiet_bi || []).filter(t => laNguonNuoc(t) && !(boQua && boQua(t))).map(t => ({ t, d: kc(p, [t.lat, t.lng]) })).filter(o => o.d <= tamLayNuoc(o.t)).sort((a, b) => a.d - b.d)[0] || null; }
  function tuNoiTru(mon, imLang) { // mon: xe chữa cháy (S.xe) hoặc xe bồn (thiet_bi)
    if (!mon) return false;
    if (laXeBon(mon)) {
      const g = truGan([mon.lat, mon.lng]);
      if (!g) { mon.tru_id = null; mon.voi_tru = null; return false; }
      mon.tru_id = g.t.id;
      const R = DD ? duongBo([g.t.lat, g.t.lng], [mon.lat, mon.lng]) : null; mon.voi_tru = R && R.length >= 2 ? R : [[g.t.lat, g.t.lng], [mon.lat, mon.lng]];
      // xe chữa cháy nào đang lấy trụ này mà xe bồn cấp được thì chuyển sang nhận nước bồn (bồn ưu tiên giữ trụ)
      const xeCC = S.xe.filter(x => x.nguon === "tru" && x.tru_id === g.t.id); // chỉ nhả xe chữa cháy khi trụ quá 2 họng
      while (xeCC.length && xeDungTru(g.t.id).length > SO_HONG_TRU) { const x = xeCC.pop(); if (!mauXe(x.mau).khieng_tay) x.nguon = "tec"; x.tru_id = null; }
      if (!imLang) nhac(`Xe bồn lấy nước trụ (${fmt(g.d, 0)} m), nạp liên tục để cấp tiếp cho xe chữa cháy.`, 4500);
      return true;
    }
    const laKT = !!mauXe(mon.mau).khieng_tay;
    if ((!laKT && mon.nguon !== "tec") || (laKT && mon.tru_id != null)) return false;
    const g = truGan([mon.lat, mon.lng], t => xeDungTru(t.id, mon).length >= SO_HONG_TRU);
    if (!g) return false;
    mon.nguon = "tru"; mon.tru_id = g.t.id;
    if (!imLang) nhac(`Xe ${S.xe.indexOf(mon) + 1} tự nối trụ nước cách ${fmt(g.d, 0)} m (trong ${KC_NOI_TRU} m).`, 4500);
    return true;
  }
  // xe có nhiệm vụ chiến thuật, chỉ huy: tự xoay về đám cháy gần nhất (30/11/2026, người dùng); xoay tay thì giữ hướng tay
  const XE_CHIEN_THUAT = new Set(["xe_thang", "xe_cnch", "xe_chieu_sang", "xe_hut_khoi", "xe_tram_bom", "xe_cau", "xe_xuc", "xe_chi_huy"]);
  // 0422c (Đợt 3): Tìm mục tiêu lửa gần nhất (so sánh giữa điểm cháy và mép đa giác cháy vùng)
  function mucTieuLuaGan(p) {
    let best = null;
    dsDam().forEach(d => {
      const dist = kc(p, [d.lat, d.lng]);
      if (!best || dist < best.d) best = { loai: "diem", k: d.k, p: [d.lat, d.lng], d };
    });
    if (T.kcDenMepVung) (S.chay_vung || []).forEach(v => {
      if (!v.diem || v.diem.length < 3) return;
      const kv = T.kcDenMepVung(p, v.diem);
      if (kv.diem_gan && (!best || kv.d < best.d)) best = { loai: "vung", vung: v, p: kv.diem_gan, d: kv.d, trong: kv.trong };
    });
    return best;
  }
  const huongLua = p => { const mt = mucTieuLuaGan(p); if (!mt) return null; return kc(p, mt.p) > 0.5 ? Math.round(huong(p, mt.p)) : null; };
  const damGan = p => { const ds = dsDam(); let best = 0, bd = Infinity; ds.forEach(d => { const v = kc(p, [d.lat, d.lng]); if (v < bd) { bd = v; best = d.k; } }); return best; };
  function napTrangThai(o) {
    S = Object.assign(MAC_DINH(), o);
    // 0426cl12 (bot test): trường mảng/đối tượng bị null hay sai kiểu (JSON dán vào) -> về mặc định, khỏi văng lỗi dây chuyền
    { const md = MAC_DINH(); Object.keys(md).forEach(k => { if (Array.isArray(md[k]) && !Array.isArray(S[k])) S[k] = md[k]; else if (md[k] && typeof md[k] === "object" && !Array.isArray(md[k]) && (S[k] == null || typeof S[k] !== "object")) S[k] = md[k]; }); }
    S.chay_them = S.chay_them || []; S.chay_vung = S.chay_vung || []; S.duong_bang = S.duong_bang || []; S.duong_tay = S.duong_tay || []; S.duong_bo = S.duong_bo || {}; S.nhom = S.nhom || []; S.rao = S.rao || []; S.nuoc_tay = S.nuoc_tay || []; S.thuyen = S.thuyen || []; S.vat_can = S.vat_can || []; S.xp_them = S.xp_them || []; S.cau_dao = S.cau_dao || [];
    S.lop = Object.assign(MAC_DINH().lop, o.lop || {});
    if (!o.ban_0312) { S.lop.tam = false; S.ban_0312 = 1; } // 03/12: tắt sẵn vòng tầm phun mọi lăng (chỉ hiện của xe đang chọn)
    if (S.vung && !S.vung.b && S.vung.diem) { const bb = L.latLngBounds(S.vung.diem); S.vung = { b: [bb.getSouth(), bb.getWest(), bb.getNorth(), bb.getEast()], loai: S.vung.loai }; }
    S.xe.forEach(x => { x.nguon = x.nguon || (x.nguon_ngoai ? "tru" : "tec"); x.huong = x.huong || 0; if (x.tu_dong == null) x.tu_dong = false; });
    S.tuyen.forEach(t => { t.nhanh = t.nhanh || 1; t.n_nhanh = t.n_nhanh || 2; t.voi_nhanh = t.voi_nhanh || "B51"; });
    // 0426w: Chặn XSS từ file .json lạ — lọc anh_vung.url không phải data:image/* hợp lệ & chuẩn hóa kiểu chuỗi cho tên
    if (S.anh_vung && !laUrlAnhAnToan(S.anh_vung.url)) S.anh_vung = null;
    if (S.ten_pa != null) S.ten_pa = String(S.ten_pa);
    (S.cong || []).forEach(c => { if (c && c.ten != null) c.ten = String(c.ten); });
    (S.kho || []).forEach(k => { if (k && k.ten != null) k.ten = String(k.ten); });
    (S.duong_tay || []).forEach(d => { if (d && d.ten != null) d.ten = String(d.ten); });
  }
  try { const c = localStorage.getItem("lap_phuong_an_v3") || localStorage.getItem("lap_phuong_an_v2"); if (c) napTrangThai(JSON.parse(c)); } catch (e) { }
  let dem = 1;
  const datDem = () => { dem = 1 + Math.max(0, ...S.xe.map(x => x.id), ...S.tuyen.map(t => t.id), ...S.nguoi.map(n => n.id), ...S.cong.map(c => c.id), ...(S.cuu_nan || []).map(c => c.id), ...(S.thiet_bi || []).map(c => c.id), ...(S.kho || []).map(c => c.id), ...(S.viec_giao || []).map(c => c.id), ...(S.vat_can || []).map(c => c.id), ...(S.cau_dao || []).map(c => c.id), ...(S.rao || []).map(c => c.id), ...(S.nuoc_tay || []).map(c => c.id), ...(S.chay_vung || []).map(c => c.id), ...(S.duong_bang || []).map(b => b.id), ...(S.duong_tay || []).map(d => d.id), ...(S.nhom || []).map(n => n.id), ...(S.chay_them || []).map(c => c.id), ...(S.xp_them || []).map(c => c.id)); };
  datDem();
  const lichSu = { truoc: [], sau: [], hien: null };
  const BO_QUA = new Set(["t", "muc2", "chon", "so_chon", "tab_xe", "nhom_tb", "ban_do", "ben_gon", "lop", "buoc", "tab", "anh_vung"]);
  const chup = () => { const c = Object.assign({}, S); BO_QUA.forEach(k => { delete c[k]; }); return JSON.stringify(c); };
  let henLuuTam = null;
  function luuTamNgay() {
    clearTimeout(henLuuTam); henLuuTam = null;
    let ok = true;
    try { localStorage.setItem("lap_phuong_an_v3", JSON.stringify(S)); }
    catch (e) { try { localStorage.setItem("lap_phuong_an_v3", JSON.stringify(Object.assign({}, S, { anh_vung: null }))); } catch (e2) { ok = false; } }
    const tl = document.getElementById("tu-luu-luc");
    if (tl) tl.textContent = ok ? "✓ Tự lưu trên máy lúc " + new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "⚠ Chưa tự lưu được (bộ nhớ đầy) — dùng Lưu phương án";
  }
  function luuTam(ngay) {
    if (ngay) { luuTamNgay(); return; }
    if (henLuuTam) return;
    henLuuTam = setTimeout(luuTamNgay, 900);
  }
  window.addEventListener("beforeunload", () => { if (henLuuTam) luuTamNgay(); });

  // ---------------- bản đồ ----------------
  // 0424c: Tối ưu Canvas renderer & zoom mượt vô cấp (preferCanvas + zoomSnap: 0 + wheelPxPerZoomLevel: 90)
  const map = L.map("ban-do", {
    preferCanvas: true,
    doubleClickZoom: false,
    zoomControl: false,
    maxZoom: 23,
    zoomSnap: 0,
    zoomDelta: 0.5,
    wheelPxPerZoomLevel: 90,
    wheelDebounceTime: 25,
    zoomAnimation: true,
    fadeAnimation: true,
    markerZoomAnimation: true
  }).setView(S.ban_do.tam, S.ban_do.zoom);
  const svgRieng = L.svg(); // 0424c: SVG renderer riêng cho các nét có CSS animation (hu-voi-chay) khi map dùng preferCanvas
  // 0417w + 0420b: 3 nút Về giữa + / − góc phải dưới (#cum-map-nav); khi đã cố định vùng thì phóng/thu mượt từng nấc 0.25 kiểu canvas
  const navMapEl = document.getElementById("cum-map-nav");
  if (navMapEl) {
    L.DomEvent.disableClickPropagation(navMapEl);
    L.DomEvent.disableScrollPropagation(navMapEl);
    const bGiua = document.getElementById("nut-ve-giua"), bCong = document.getElementById("nut-zoom-cong"), bTru = document.getElementById("nut-zoom-tru");
    if (bGiua) bGiua.onclick = () => vuaManHinh();
    if (bCong) bCong.onclick = () => map.zoomIn((S.vung && S.vung.cat) ? 0.25 : 1);
    if (bTru) bTru.onclick = () => map.zoomOut((S.vung && S.vung.cat) ? 0.25 : 1);
  }
  L.control.scale({ position: "bottomright", imperial: false, maxWidth: 40 }).addTo(map);
  // Phóng tới mức 22: quá mức ảnh gốc thì Leaflet phóng to ảnh, hơi mờ nhưng vẫn thao tác được.
  // Ảnh vệ tinh Esri ở Huế chỉ có tới mức 18; mức 19 trở lên máy chủ trả ảnh "Map data not yet available" (người dùng gặp 28/11/2026),
  // nên lấy ảnh gốc mức 18 rồi phóng to.
  // Mạng VNPT chặn openstreetmap.org; CARTO đòi khóa API (thử 28/11/2026).
  const nen = {
    "Vệ tinh (Esri)": L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 25, maxNativeZoom: 18, updateWhenZooming: false, updateWhenIdle: true, keepBuffer: 4, attribution: "Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics" }),
    "Bản đồ OSM": L.tileLayer("https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png", { maxZoom: 25, maxNativeZoom: 20, updateWhenZooming: false, updateWhenIdle: true, keepBuffer: 4, subdomains: "abc", attribution: "© OpenStreetMap contributors, nền OSM France" }),
    "Đường phố (Esri)": L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 25, maxNativeZoom: 19, updateWhenZooming: false, updateWhenIdle: true, keepBuffer: 4, attribution: "© Esri, HERE, Garmin, OpenStreetMap contributors" }),
  };
  nen["Vệ tinh (Esri)"].addTo(map);
  L.control.layers(nen, null, { position: "topright" }).addTo(map);
  let tenNenDangChon = "Vệ tinh (Esri)", dangDoiNen = false;
  map.on("baselayerchange", e => {
    if (dangDoiNen) return;
    if (e && e.name) tenNenDangChon = e.name;
    if (!S.lop.nen_map) { S.lop.nen_map = true; document.body.classList.remove("cat-nhe"); veLop(); veVung(); veNen(); veBen(); luuTam(); }
  });
  function capNhatNenBanDo() {
    const hien = S.lop.nen_map !== false;
    document.body.classList.toggle("cat-nhe", !hien);
    dangDoiNen = true;
    try {
      if (hien) {
        if (!Object.values(nen).some(l => map.hasLayer(l))) (nen[tenNenDangChon] || nen["Vệ tinh (Esri)"]).addTo(map);
      } else {
        Object.values(nen).forEach(l => { if (map.hasLayer(l)) map.removeLayer(l); });
      }
    } finally { dangDoiNen = false; }
    if (typeof capNhatPhuSang === "function") capNhatPhuSang();
  }
  // 0422u: Lớp phủ sáng trắng mờ nhẹ (rgba 255,255,255,0.20) phủ trên tilePane, nằm dưới đường đi & đối tượng
  map.createPane("phuSangPane");
  const phuSangPane = map.getPane("phuSangPane");
  if (phuSangPane) { phuSangPane.style.zIndex = 250; phuSangPane.style.pointerEvents = "none"; }
  const lopPhuSang = L.rectangle([[-85, -180], [85, 180]], { pane: "phuSangPane", stroke: false, fillColor: "#ffffff", fillOpacity: 0.20, interactive: false });
  function capNhatPhuSang() {
    const bat = !S.lop.so_do && S.lop.phu_sang !== false && S.lop.nen_map !== false;
    document.body.classList.toggle("phu-sang-map", bat);
    if (bat) { if (!map.hasLayer(lopPhuSang)) lopPhuSang.addTo(map); }
    else { if (map.hasLayer(lopPhuSang)) map.removeLayer(lopPhuSang); }
  }
  // 0417u: Lớp bóng nhà mờ từ ảnh vệ tinh đã cắt riêng cho PC08 (dưới lớp đường CAD)
  map.createPane("pc08SatPane");
  const pc08SatPane = map.getPane("pc08SatPane");
  if (pc08SatPane) { pc08SatPane.style.zIndex = 204; pc08SatPane.classList.add("lop-bong-nha-pc08"); }
  // 0417q: Lớp nền đường phố đơn sắc kiểu CAD riêng cho sơ đồ PC08 (dùng OSM HOT trên openstreetmap.fr — không bị VNPT chặn, không cần API key)
  map.createPane("cadUnderlayPane");
  const cadPane = map.getPane("cadUnderlayPane");
  if (cadPane) { cadPane.style.zIndex = 205; cadPane.classList.add("lop-nen-pc08"); }
  // 0422y: Pane riêng ưu tiên vòi & tay cầm ba chạc lên trên cùng khi bật chế độ Chỉnh vòi
  map.createPane("voiChinhPane");
  const voiChinhPane = map.getPane("voiChinhPane");
  if (voiChinhPane) voiChinhPane.style.zIndex = 760;
  map.createPane("voiTayKeoPane");
  const voiTayKeoPane = map.getPane("voiTayKeoPane");
  if (voiTayKeoPane) voiTayKeoPane.style.zIndex = 780;
  const nenPC08 = L.tileLayer("https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png", {
    pane: "cadUnderlayPane", maxZoom: 25, maxNativeZoom: 19, updateWhenZooming: false, updateWhenIdle: true, keepBuffer: 4, subdomains: "abc", crossOrigin: true,
    attribution: "© OpenStreetMap contributors (HOT)"
  });
  function capNhatNenPC08() {
    const bat = !!(S.lop.so_do && S.lop.nen_pc08 !== false);
    if (bat) {
      const coDuongOSM = !!(S.quet && S.quet.ways && S.quet.ways.length > 0);
      nenPC08.setOpacity(coDuongOSM ? 0.3 : 0.82);
      if (!map.hasLayer(nenPC08)) nenPC08.addTo(map);
    } else if (map.hasLayer(nenPC08)) {
      map.removeLayer(nenPC08);
    }
  }
  map.on("moveend", () => { const c = map.getCenter(); S.ban_do = { tam: [c.lat, c.lng], zoom: map.getZoom() }; luuTam(); });
  map.on("zoomend", () => { if (S.lop.so_do) { veNen(); ve(); } });
  const TK = window.TrienKhai ? window.TrienKhai.tao(map, { zIndex: 450 }) : null; // module vẽ cảnh triển khai (ChatGPT, trien_khai.js)
  const coHieuUng = () => S.lop.hieu_ung !== false && !S.lop.so_do;
  function ganDongChay(poly) {
    poly.on("add", () => {
      const el = poly.getElement && poly.getElement();
      if (el) el.style.animationDelay = (-((Date.now() % 500) / 1000)).toFixed(3) + "s";
    });
    return poly;
  }
  function veVoiChay(ds, opts) {
    const o = Object.assign({ color: "#0284c7", pulseColor: "#e0f7ff", weight: 6, opacity: 0.94, interactive: false }, opts);
    const tDT = tDapTat(), dangChayNuoc = S.buoc === 4 && !S.lop.so_do && !(tDT != null && S.t >= tDT - 1e-9);
    const nen = L.polyline(ds, { color: o.color, weight: o.weight, opacity: o.opacity, lineCap: "round", lineJoin: "round", interactive: o.interactive });
    if (!dangChayNuoc || !coHieuUng()) return nen;
    const dong = ganDongChay(L.polyline(ds, { renderer: svgRieng, color: o.pulseColor, weight: Math.max(2, o.weight - 2.6), opacity: 0.92, dashArray: "8 12", lineCap: "round", className: "hu-voi-chay", interactive: false }));
    return L.layerGroup([nen, dong]);
  }
  function vongCanhBao(p, mau, co) {
    if (!coHieuUng()) return;
    const sz = co || 16;
    L.marker(p, {
      interactive: false, keyboard: false, zIndexOffset: 380,
      icon: L.divIcon({
        className: "", iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2],
        html: `<div class="hu-vong-pulse" style="width:${sz}px;height:${sz}px;--hu-mau:${mau}"></div>`
      })
    }).addTo(lopVe);
  }
  const lopNet = L.layerGroup().addTo(map), lopNen = L.layerGroup().addTo(map), lopDuong = L.layerGroup().addTo(map), lopVung = L.layerGroup().addTo(map),
    lopVe = L.layerGroup().addTo(map), lopTam = L.layerGroup().addTo(map);
  let anhNetHienTai = null; // { key, url, bounds, cheDo }

  const diem = (lat, lng, m, gocDo) => { const a = gocDo * Math.PI / 180; return [lat + m * Math.cos(a) / 111320, lng + m * Math.sin(a) / (111320 * Math.cos(lat * Math.PI / 180))]; };
  const kc = (a, b) => T.kc(a, b);
  const dai = ds => { let s = 0; for (let i = 1; i < ds.length; i++) s += kc(ds[i - 1], ds[i]); return s; };
  const huong = (a, b) => { const y = (b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), x = b[0] - a[0]; return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; };
  const vungDiem = v => [[v.b[0], v.b[1]], [v.b[2], v.b[1]], [v.b[2], v.b[3]], [v.b[0], v.b[3]]];
  const vungDT = v => kc([v.b[0], v.b[1]], [v.b[2], v.b[1]]) * kc([v.b[0], v.b[1]], [v.b[0], v.b[3]]);
  function catDuong(ds, bot) {
    let con = dai(ds) - bot; if (con <= 0) return [ds[0], ds[0]];
    const ra = [ds[0]];
    for (let i = 1; i < ds.length; i++) {
      const d = kc(ds[i - 1], ds[i]);
      if (d >= con) { const f = con / d; ra.push([ds[i - 1][0] + f * (ds[i][0] - ds[i - 1][0]), ds[i - 1][1] + f * (ds[i][1] - ds[i - 1][1])]); return ra; }
      con -= d; ra.push(ds[i]);
    }
    return ra;
  }
  function catDuongTheoDai(pts, targetM) {
    if (!Array.isArray(pts) || pts.length < 2) return pts ? pts.slice() : [];
    const tong = dai(pts);
    const muc = Math.max(0, +targetM || 0);
    if (muc >= tong - 1e-6) return pts.map(p => p.slice());
    if (muc <= 0.05) {
      const d0 = kc(pts[0], pts[1]);
      if (d0 > 1e-6) {
        const f = Math.min(1, Math.max(0.05, muc) / d0);
        return [pts[0].slice(), [pts[0][0] + f * (pts[1][0] - pts[0][0]), pts[0][1] + f * (pts[1][1] - pts[0][1])]];
      }
      return [pts[0].slice(), pts[0].slice()];
    }
    let con = muc;
    const ra = [pts[0].slice()];
    for (let i = 1; i < pts.length; i++) {
      const d = kc(pts[i - 1], pts[i]);
      if (d <= 1e-9) continue;
      if (d >= con) {
        const f = con / d;
        ra.push([pts[i - 1][0] + f * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + f * (pts[i][1] - pts[i - 1][1])]);
        return ra;
      }
      con -= d;
      ra.push(pts[i].slice());
    }
    if (ra.length < 2) ra.push(pts[pts.length - 1].slice());
    return ra;
  }

  // ---------------- đường: đồ thị + xét xe ----------------
  let G = null;
  const doThi = (lamMoi) => {
    if (G && !lamMoi) return G;
    const coOSM = !!(S.quet && S.quet.ways && S.quet.ways.length);
    const dsDT = (S.duong_tay || []).filter(d => d && Array.isArray(d.diem) && d.diem.length >= 2);
    if (!coOSM && !dsDT.length) return null;
    const nuocDs = dsNuocHienHanh();
    // 0419a + 0423y: Loại đường OSM bị đánh dấu sai/bỏ (S.duong_bo) và đường không phải cầu nằm dưới mặt nước
    const duongBoMap = S.duong_bo || {};
    const waysCon = coOSM ? S.quet.ways.filter(w => !duongBoMap[w.id]) : [];
    const waysHopLe = waysCon.length ? ((nuocDs.length && DD && DD.trongDaGiac) ? waysCon.filter(w => {
      if (w.tags && w.tags.bridge && w.tags.bridge !== "no") return true;
      const g = w.geometry; if (!g || g.length < 2) return true;
      const mid = g[Math.floor(g.length / 2)];
      return !nuocDs.some(poly => DD.trongDaGiac([mid.lat, mid.lon], poly));
    }) : waysCon) : [];
    const g = T.doThiDuong(waysHopLe, D.duong, S.tay_rong);
    // 0422u + 0423y: Ghép thật các tuyến đường vẽ tay (S.duong_tay) vào đồ thị đường, ưu tiên trọng số nhẹ (uu_tien_tay=true) và snap/nối nút lân cận trong 15 m
    if (dsDT.length) {
      const SNAP_M = 15, BUOC_M = (D.duong && D.duong.buoc_m) || 10;
      const noi = (a, b, wayId, br) => {
        if (a === b || !g.nut[a] || !g.nut[b]) return;
        const d = Math.max(0.5, kc(g.nut[a], g.nut[b]));
        const k = g.canh.push({ a, b, d, way: wayId, br }) - 1;
        (g.ke[a] = g.ke[a] || []).push(k);
        (g.ke[b] = g.ke[b] || []).push(k);
      };
      dsDT.forEach(dt => {
        const rongM = Math.max(1.5, Math.min(20, +dt.rong_m || 6));
        const br = { w: rongM, nguon: "tay", xe_oto: rongM >= 2.0, uu_tien_tay: true };
        const wayId = "dt:" + dt.id;
        const cacNutDT = [];
        for (let i = 0; i < dt.diem.length; i++) {
          const nid = `${wayId}:v${i}`;
          g.nut[nid] = [dt.diem[i][0], dt.diem[i][1]];
          cacNutDT.push(nid);
        }
        const tatCaNutTuyen = cacNutDT.slice();
        for (let i = 1; i < cacNutDT.length; i++) {
          const a = cacNutDT[i - 1], b = cacNutDT[i], d = kc(g.nut[a], g.nut[b]);
          const m = Math.max(1, Math.ceil(d / BUOC_M));
          let truoc = a;
          for (let j = 1; j < m; j++) {
            const id = `${wayId}:${i}:${j}`, f = j / m;
            g.nut[id] = [g.nut[a][0] + f * (g.nut[b][0] - g.nut[a][0]), g.nut[a][1] + f * (g.nut[b][1] - g.nut[a][1])];
            tatCaNutTuyen.push(id);
            noi(truoc, id, wayId, br);
            truoc = id;
          }
          noi(truoc, b, wayId, br);
        }
        // Nối mỗi nút của đường vẽ tay với nút gần nhất thuộc đường khác (OSM hoặc đường vẽ tay khác) trong bán kính 12 m
        const prefix = wayId + ":";
        tatCaNutTuyen.forEach(nid => {
          const p = g.nut[nid];
          let bestId = null, bestD = SNAP_M;
          for (const oid in g.nut) {
            if (oid.startsWith(prefix)) continue;
            const dd = kc(p, g.nut[oid]);
            if (dd <= bestD) { bestD = dd; bestId = oid; }
          }
          if (bestId != null) noi(nid, bestId, wayId, br);
        });
      });
    }
    return (G = g);
  };
  // 0423y: Danh sách điểm xuất phát 🚩, bắt dính điểm vẽ đường tay & kiểm tra liên thông từ 🚩
  function dsDiemXuatPhat() {
    const out = [];
    if (Array.isArray(S.xuat_phat) && S.xuat_phat.length >= 2 && isFinite(S.xuat_phat[0])) out.push([S.xuat_phat[0], S.xuat_phat[1]]);
    (S.xp_them || []).forEach(v => { if (v && isFinite(v.lat) && isFinite(v.lng)) out.push([v.lat, v.lng]); });
    return out;
  }
  function snapDiemDuongTay(p) {
    if (!p || p.length < 2) return p;
    // 1. Ưu tiên bắt dính vào điểm xuất phát 🚩 trong 15 m
    let bestP = null, bestD = 15;
    dsDiemXuatPhat().forEach(xp => {
      const d = kc(p, xp);
      if (d <= bestD) { bestD = d; bestP = [xp[0], xp[1]]; }
    });
    if (bestP) return bestP;
    // 2. Bắt dính vào đỉnh đường vẽ tay khác hoặc đường OSM còn hoạt động trong 12 m
    bestD = 12;
    (S.duong_tay || []).forEach(dt => {
      (dt.diem || []).forEach(pt => {
        const d = kc(p, pt);
        if (d <= bestD) { bestD = d; bestP = [pt[0], pt[1]]; }
      });
    });
    const boMap = S.duong_bo || {};
    ((S.quet && S.quet.ways) || []).forEach(w => {
      if (boMap[w.id]) return;
      (w.geometry || []).forEach(q => {
        const pt = [q.lat, q.lon];
        const d = kc(p, pt);
        if (d <= bestD) { bestD = d; bestP = pt; }
      });
    });
    return bestP || p;
  }
  function kiemLienThongDuongTay(dt) {
    const xps = dsDiemXuatPhat();
    if (!dt || !Array.isArray(dt.diem) || dt.diem.length < 2) return { ok: false, co_xp: xps.length > 0 };
    if (!xps.length) return { ok: true, co_xp: false };
    // Kiểm tra trực tiếp các đỉnh của tuyến tới 🚩 (<= 16 m)
    for (let i = 0; i < dt.diem.length; i++) {
      if (xps.some(xp => kc(dt.diem[i], xp) <= 16)) return { ok: true, co_xp: true };
    }
    // BFS trên đồ thị doThi() từ các nút thuộc tuyến dt xem có tới được nút nào gần 🚩 (<= 16 m) không
    const g = doThi();
    if (g && g.nut && g.ke) {
      const prefix = "dt:" + dt.id + ":";
      const q = [], seen = new Set();
      for (const nid in g.nut) {
        if (nid.startsWith(prefix)) { q.push(nid); seen.add(nid); }
      }
      let head = 0;
      while (head < q.length) {
        const u = q[head++];
        if (xps.some(xp => kc(g.nut[u], xp) <= 16)) return { ok: true, co_xp: true };
        (g.ke[u] || []).forEach(ci => {
          const c = g.canh[ci]; if (!c) return;
          const v = String(c.a) === String(u) ? c.b : c.a;
          if (!seen.has(v)) { seen.add(v); q.push(v); }
        });
      }
    }
    // Chưa nối thông -> tìm điểm xuất phát gần đầu hoặc cuối tuyến nhất để gợi ý nút "Nối đầu tuyến vào 🚩"
    const pDau = dt.diem[0], pCuoi = dt.diem[dt.diem.length - 1];
    let bestXP = xps[0], bestD = Infinity, dauGan = "dau";
    xps.forEach(xp => {
      const d0 = kc(pDau, xp), d1 = kc(pCuoi, xp);
      if (d0 < bestD) { bestD = d0; bestXP = xp; dauGan = "dau"; }
      if (d1 < bestD) { bestD = d1; bestXP = xp; dauGan = "cuoi"; }
    });
    return { ok: false, co_xp: true, xp_gan: bestXP, dau_gan: dauGan };
  }
  const xeXet = () => { const c = S.chon; if (c && c.loai === "xe") { const x = S.xe.find(v => v.id === c.id); if (x && !mauXe(x.mau).khieng_tay) return mauXe(x.mau); } return mauXe(S.xe_xet); };
  const trangThaiDuong = (br, m) => T.xeQua(br, m.rong_mm / 1000, H.duong_xe_cc_toi_thieu.gia_tri, H.le_hai_ben.gia_tri);
  const MAU_DUONG = { vao: "#2fbf5e", chat: "#f0a020", khong: "#e04848", bo: "#b8c0cc" };
  const TEN_NGUON_RONG = { tay: "đo tay", osm: "OSM ghi", lan: "ước theo số làn", uoc_kiet: "ước theo tên kiệt/hẻm", uoc: "ước theo loại đường" };

  // Nhiều điểm xuất phát (30/11/2026, người dùng: "nhiều chỗ bắt đầu thì sao"): mỗi xe chạy từ điểm chọn tay (x.xp) hoặc điểm gần chỗ đỗ nhất.
  const dsXP = () => (S.xuat_phat ? [{ id: 0, p: S.xuat_phat }] : []).concat((S.xp_them || []).map(v => ({ id: v.id, p: [v.lat, v.lng] })));
  function xpCua(v) {
    const ds = dsXP();
    if (!ds.length) { const g = typeof goiYCuaVao === "function" ? goiYCuaVao() : []; return g.length ? g.slice().sort((a, b) => kc(a, [v.lat, v.lng]) - kc(b, [v.lat, v.lng]))[0] : null; } // chưa đặt 🚩: tự lấy chỗ đường vào gợi ý
    if (v.xp != null && v.xp !== "") { const c = ds.find(o => String(o.id) === String(v.xp)); if (c) return c.p; }
    return ds.slice().sort((a, b) => kc(a.p, [v.lat, v.lng]) - kc(b.p, [v.lat, v.lng]))[0].p;
  }
  // Vị trí xe chạy theo đường (xe hỗ trợ, cùng cách tính với xe chữa cháy): ẩn trước khi xuất phát, chạy dọc đường, tới nơi thì đứng yên.
  function viTriTheoDuong(v, t) {
    const tDen = +v.t_den || 0, d = v.duong_xe;
    if (!Array.isArray(d) || d.length < 2) return { hien: t >= tDen - 1e-9, chay: false };
    const L0 = dai(d), tChay = L0 / 1000 / (H.toc_do_xe.gia_tri || 30) * 60, tXuat = Math.max(0, tDen - tChay);
    if (t < tXuat) return { hien: false, chay: false };
    if (t >= tDen) return { hien: true, chay: false };
    const fE = (t - tXuat) / Math.max(1e-6, tChay), s_ = (N && N.tiLeQuangEm ? N.tiLeQuangEm(fE, tChay) : fE) * L0, p_ = diemDoc(d, s_), q_ = diemDoc(d, Math.min(L0, s_ + 1)); // 0427cl19: tăng/giảm tốc
    return { hien: true, chay: true, p: p_, huong: kc(p_, q_) > 0.05 ? huong(p_, q_) : +v.huong || 0 };
  }
  // 0417o: Danh sách TẤT CẢ các xe theo thứ tự vào (mặc định ưu tiên Xe chỉ huy đi trước -> xe chữa cháy -> xe hỗ trợ)
  function dsXeTheoThuTu() {
    const uuHT = ma => ma === "xe_chi_huy" ? 0 : (ma === "xe_csgt" || ma === "mo_to_csgt" ? 1 : (ma === "xe_thang" || ma === "xe_cnch" ? 2 : (ma === "xe_cho_nuoc" || ma === "xe_tram_bom" ? 3 : 4)));
    const ds = [];
    S.xe.filter(x => !mauXe(x.mau).khieng_tay).forEach((x, idx) => ds.push({ loai: "xe", obj: x, mac: 10 + idx }));
    (S.thiet_bi || []).filter(t => (t.nhom || "thiet_bi") === "xe" && t.xe == null && t.kho == null && (!laXuong(t) || (laXuongKeoDen(t) && t.xe_keo_id == null))).forEach((t, idx) => {
      const mac = t.ma === "xe_chi_huy" ? 0 : (1000 + uuHT(t.ma) * 100 + idx);
      ds.push({ loai: "tb", obj: t, mac });
    });
    ds.sort((a, b) => {
      const ra = a.obj.thu_tu_vao != null ? +a.obj.thu_tu_vao : a.mac;
      const rb = b.obj.thu_tu_vao != null ? +b.obj.thu_tu_vao : b.mac;
      return ra - rb || a.mac - b.mac;
    });
    return ds;
  }
  // Bày xe tự động theo thứ tự: xuất phát → (cổng) → chỗ đỗ gần lửa; xe đỗ trước chắn đường hẹp cho xe sau.
  function bayXe(daTuXep) {
    _tbLe?.doiLich();
    const vung0 = (S.chay_vung || []).find(v => v.diem && v.diem.length >= 3);
    const tamV0 = vung0 && T.dienTichChuViVung ? T.dienTichChuViVung(vung0.diem).tam : (vung0 ? vung0.diem[0] : null);
    const g = doThi(), lua = S.chay ? [S.chay.lat, S.chay.lng] : tamV0;
    const chan = [];
    const hasXeChiHuy = (S.thiet_bi || []).some(t => (t.nhom || "thiet_bi") === "xe" && t.ma === "xe_chi_huy" && t.xe == null && t.kho == null);
    let thu = hasXeChiHuy ? 1 : 0; // 03/12: mặc định xe chỉ huy đi trước (slot 0), tiếp theo mới tới xe chữa cháy và các xe hỗ trợ (đổi tay trên CapCut giữ nguyên t_tay)
    const congThu = {}; // mục G4: giãn đều thời gian khi nhiều xe qua cùng cổng
    // 03/12: Kiểm tra cổng có bị vật cản chắn không (chưa ai dọn = chặn hẳn; đang có đơn vị dọn = đợi dọn xong mới qua)
    const vatCanTrenCong = cong => {
      if (!cong) return null;
      if (cong.bi_khoa) {
        if (cong.xu_ly == null || cong.xu_ly === "") return { chan: true, ten: "cổng bị bịt / khóa" };
        const xXL = String(cong.xu_ly).startsWith("tb:") ? (S.thiet_bi || []).find(t => t.id === +String(cong.xu_ly).slice(3)) : S.xe.find(x => x.id === +cong.xu_ly);
        const tXeXL = xXL ? (+xXL.t_den || 1.2) : 1.2;
        return { chan: false, doiDen: tXeXL + 1.5, ten: "cổng bị bịt / khóa" }; // 1,5 phút cắt/phá khóa cổng — giả định
      }
      const v = (S.vat_can || []).find(q => q.bam_cong === cong.id || kc([q.lat, q.lng], [cong.lat, cong.lng]) <= 4.5);
      if (!v) return null;
      const o = VAT_CAN[v.loai] || VAT_CAN.vat_lieu;
      if (v.de_nguyen || v.xu_ly == null || v.xu_ly === "") return { chan: true, ten: o.ten };
      let t0 = 1.0;
      if (String(v.xu_ly).startsWith("tb:")) { const tb = (S.thiet_bi || []).find(q => q.id === +String(v.xu_ly).slice(3)); if (tb) t0 = (+tb.t_den || 0.8) + 0.3; }
      else { const xe_ = S.xe.find(q => q.id === +v.xu_ly); if (xe_) t0 = (+xe_.t_den || 0.8) + 0.3; }
      return { chan: false, doiDen: t0 + (o.t || T_DON) };
    };
    const T_XUAT_NHANH = 0.8, GIAN_NHANH = 0.4; // 03/12: nhịp tới gọn ~1 phút để xem diễn tập nhanh, sinh động
    const gianCong = (congId, tGoc) => {
      if (congId == null) return tGoc;
      const truoc = congThu[congId];
      const tMoi = truoc != null ? Math.max(tGoc, truoc + GIAN_NHANH) : tGoc;
      congThu[congId] = tMoi;
      return Math.round(tMoi * 10) / 10;
    };
    // 04/12 + 0422r: đường xe có đi xuyên vùng cháy (đám điểm hoặc đa giác S.chay_vung) không
    const rLuaXe = Math.max(6, Math.min(12, (+S.cach_lua || 15) - 3));
    const chanVungChay = rBase => {
      const out = [], rV = Math.max(8, rBase);
      (S.chay_vung || []).forEach(v => {
        if (!v || !Array.isArray(v.diem) || v.diem.length < 3) return;
        const d = v.diem;
        for (let i = 0; i < d.length; i++) {
          const a = d[i], b = d[(i + 1) % d.length];
          out.push({ p: a, r: rV });
          const Lc = kc(a, b), buoc = Math.min(20, Math.max(2, 2 * Math.ceil(Lc / (rV * 2))));
          for (let k = 1; k < buoc; k++) {
            const f = k / buoc;
            out.push({ p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], r: rV });
          }
        }
        const tam = T.dienTichChuViVung ? T.dienTichChuViVung(d).tam : [d.reduce((s, p) => s + p[0], 0) / d.length, d.reduce((s, p) => s + p[1], 0) / d.length];
        if (tam) out.push({ p: tam, r: rV });
      });
      return out;
    };
    const quaLua = ds => {
      if (!Array.isArray(ds) || ds.length < 2) return false;
      const chamDam = dsDam().some(d => {
        const F = [d.lat, d.lng];
        for (let i = 1; i < ds.length - 1; i++) if (kc(ds[i], F) < rLuaXe) return true;
        for (let i = 0; i + 1 < ds.length; i++) {
          const a = ds[i], b = ds[i + 1], L0 = kc(a, b);
          if (L0 < 0.5) continue;
          for (let f = 0.25; f < 1; f += 0.25) if (kc([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], F) < rLuaXe) return true;
        }
        return false;
      });
      if (chamDam) return true;
      const vungDs = (S.chay_vung || []).filter(v => v && Array.isArray(v.diem) && v.diem.length >= 3);
      if (!vungDs.length || !T.kcDenMepVung) return false;
      const chamVung = p => vungDs.some(v => { const kv = T.kcDenMepVung(p, v.diem); return kv.trong || kv.d < 3; });
      for (let i = 1; i < ds.length - 1; i++) if (chamVung(ds[i])) return true;
      for (let i = 0; i + 1 < ds.length; i++) {
        const a = ds[i], b = ds[i + 1], L0 = kc(a, b);
        if (L0 < 0.5) continue;
        const n = Math.min(20, Math.max(4, Math.ceil(L0 / 5)));
        for (let k = 1; k < n; k++) {
          const f = k / n;
          if (chamVung([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])) return true;
        }
      }
      return false;
    };
    // 04/12 + 0422r: mọi xe (chữa cháy, chỉ huy, thang, bồn, CSGT, kéo xuồng…) cùng một luật né lửa (gồm cả S.chay_vung)
    const chanLuaMoi = dsDam().map(d => ({ p: [d.lat, d.lng], r: rLuaXe })).concat(chanVungChay(rLuaXe));
    const duongNeLuaChung = (o, chanVCgoc, obj) => { let r_ = T.duongXe(o); if (r_.khong_toi && chanLuaMoi.length) { r_ = T.duongXe(Object.assign({}, o, { chan_vc: chanVCgoc })); if (!r_.khong_toi && obj) obj.loi = "đường vào duy nhất đi qua vùng cháy — nên đổi hướng xe vào / cổng"; } return r_; };
    S.xe.forEach(x => {
      const m = mauXe(x.mau);
      x.loi = null; x.bi_chan_tai = null; x.bi_chan_huong = null;
      if (m.khieng_tay) {
        // B6: máy bơm khiêng tay hạ từ xe -> 2 người của xe đó khiêng tới chỗ đặt (V_DI = 2,5 m/s + 0,5 phút lắp, giả định)
        if (x.thuoc_xe != null && !x.t_tay) {
          const xe0 = S.xe.find(v => v.id === x.thuoc_xe);
          if (xe0) {
            const dBo = DD ? dai(duongQuaCong([xe0.lat, xe0.lng], [x.lat, x.lng]) || [[xe0.lat, xe0.lng], [x.lat, x.lng]]) : kc([xe0.lat, xe0.lng], [x.lat, x.lng]);
            x.t_den = Math.round(2 * ((+xe0.t_den || 0) + 5 / 60 + dBo / V_DI / 60 + 0.5)) / 2;
          }
        }
        chan.push([x.lat, x.lng]); return;
      }
      const XP = xpCua(x);
      if (!XP || (x.tu_dong && !lua)) {
        if (x.tu_dong) x.loi = !XP ? "chưa có hướng xe vào" : "chưa có đám cháy";
        x.duong_xe = null;
        // 0419s: chưa đặt 🚩 hướng xe vào vẫn chạy theo nhịp tới nhanh (~0,8'), không kẹt 5 phút trống
        if (!x.t_tay) x.t_den = Math.round(10 * (T_XUAT_NHANH + thu * GIAN_NHANH)) / 10;
        if (!x.huong_tay && lua) { const hL = huongLua([x.lat, x.lng]); if (hL != null) x.huong = hL; }
        thu++; chan.push([x.lat, x.lng]); return;
      }
      if (!g) {
        // 03/12 + 04/12: Chưa quét đường OSM nhưng vẫn kiểm cổng bị vật cản chắn — ưu tiên cổng không khóa, bị chắn thì dừng ngoài cổng!
        const dsCMo0 = S.cong.filter(c => !c.bi_khoa), nguonC0 = dsCMo0.length ? dsCMo0 : S.cong;
        const congGan = nguonC0.length ? nguonC0.slice().sort((a, b) => kc([a.lat, a.lng], [x.lat, x.lng]) - kc([b.lat, b.lng], [x.lat, x.lng]))[0] : null;
        const vcC0 = congGan ? vatCanTrenCong(congGan) : null;
        if (congGan && vcC0 && vcC0.chan && (!DD || !raoKin().length || (DD.trongRao([x.lat, x.lng], raoKin()) && !DD.trongRao(XP, raoKin())))) {
          const pNgoai = diem(congGan.lat, congGan.lng, 6.5, huong([congGan.lat, congGan.lng], XP));
          x.loi = `${congGan.ten} bị ${vcC0.ten.toLowerCase()} chắn — xe dừng ngoài cổng chờ dọn!`;
          x.bi_chan_tai = pNgoai; x.bi_chan_huong = Math.round(huong(pNgoai, [congGan.lat, congGan.lng]));
          x.duong_xe = [XP, pNgoai]; x.L_den = dai(x.duong_xe); x.cong_dung = null;
          if (!x.t_tay) x.t_den = Math.round(10 * (T_XUAT_NHANH + x.L_den / 1000 / H.toc_do_xe.gia_tri * 60 + thu * GIAN_NHANH)) / 10;
          thu++; chan.push(pNgoai); return;
        }
        const dTruc = DD ? (duongQuaCong(XP, [x.lat, x.lng]) || [XP, [x.lat, x.lng]]) : [XP, [x.lat, x.lng]];
        x.duong_xe = dTruc; x.L_den = dai(dTruc); x.cong_dung = null;
        if (quaLua(dTruc)) x.loi = "đường xe vào đi xuyên vùng cháy — đổi hướng xe vào 🚩 / cổng, hoặc quét đường OSM để xe vòng";
        if (!x.t_tay) x.t_den = Math.round(10 * (T_XUAT_NHANH + x.L_den / 1000 / H.toc_do_xe.gia_tri * 60 + thu * GIAN_NHANH + (+x.t_doi_duong || 0))) / 10;
        if (!x.huong_tay && lua) { const hL = huongLua([x.lat, x.lng]); if (hL != null) x.huong = hL; }
        thu++; chan.push([x.lat, x.lng]); return;
      }
      // Vật cản chắn đường chưa có ai xử lý -> chặn đường xe (xe phải vòng tránh hoặc báo không tới)
      const chanVC = (S.vat_can || []).filter(v => v.de_nguyen || v.xu_ly == null || v.xu_ly === "").map(v => {
        const ov = VAT_CAN[v.loai] || VAT_CAN.vat_lieu;
        return { p: [v.lat, v.lng], r: Math.max(2.5, Math.max(ov.d, ov.r) / 2 + 1.2) };
      });
      // 04/12 + 0422r: đoạn đường đi qua vùng cháy (đám điểm + đa giác S.chay_vung) coi như bị chắn — xe vòng đường khác; hết đường thì mới đi qua và báo
      const rLua = Math.max(6, Math.min(12, (+S.cach_lua || 15) - 3));
      const chanLua = dsDam().map(d => ({ p: [d.lat, d.lng], r: rLua })).concat(chanVungChay(rLua));
      const chung = { g, rong_xe_m: m.rong_mm / 1000, w_chuan: H.duong_xe_cc_toi_thieu.gia_tri, le: H.le_hai_ben.gia_tri, cho_chat: true, chan, chan_vc: chanVC.concat(chanLua), w_tranh: H.w_tranh.gia_tri };
      const duongNeLua = o => { let r_ = T.duongXe(o); if (r_.khong_toi && chanLua.length) { r_ = T.duongXe(Object.assign({}, o, { chan_vc: chanVC })); if (!r_.khong_toi) x.loi = "đường vào duy nhất đi qua vùng cháy — nên đổi hướng xe vào / cổng"; } return r_; };
      const dich_ = lua || [x.lat, x.lng];
      let cong = x.cong != null ? S.cong.find(c => c.id === +x.cong) : null;
      if (!cong && x.cong == null && S.cong.length) {
        const congMo = S.cong.filter(c => !c.bi_khoa);
        const dsC = congMo.length ? congMo : S.cong;
        cong = dsC.slice().sort((a, b) => kc([a.lat, a.lng], x.tu_dong ? dich_ : [x.lat, x.lng]) - kc([b.lat, b.lng], x.tu_dong ? dich_ : [x.lat, x.lng]))[0];
      }
      let d1 = null, vao = XP, doiCong = 0;
      if (cong) {
        const rongCong = +cong.rong || H_CONG, rongCan = m.rong_mm / 1000 + 2 * H.le_hai_ben.gia_tri;
        const pNgoai = diem(cong.lat, cong.lng, 6.5, huong([cong.lat, cong.lng], XP));
        if (rongCong < rongCan) {
          x.loi = `${cong.ten} rộng ${fmt(rongCong)} m < xe cần ${fmt(rongCan)} m — xe dừng ngoài cổng!`;
          x.bi_chan_tai = pNgoai; x.bi_chan_huong = Math.round(huong(pNgoai, [cong.lat, cong.lng]));
          x.duong_xe = [XP, pNgoai]; x.L_den = dai(x.duong_xe); chan.push(pNgoai); return;
        }
        const vcC = vatCanTrenCong(cong);
        if (vcC && vcC.chan) {
          x.loi = `${cong.ten} bị ${vcC.ten.toLowerCase()} chắn — xe dừng ngoài cổng chờ dọn!`;
          x.bi_chan_tai = pNgoai; x.bi_chan_huong = Math.round(huong(pNgoai, [cong.lat, cong.lng]));
          x.duong_xe = [XP, pNgoai]; x.L_den = dai(x.duong_xe); chan.push(pNgoai); return;
        }
        if (vcC && vcC.doiDen) doiCong = vcC.doiDen;
        d1 = duongNeLua(Object.assign({ tu: XP, den: [cong.lat, cong.lng] }, chung));
        if (d1.khong_toi) { x.loi = `không có đường xe vào tới ${cong.ten} (hẹp hoặc bị vật cản chắn)`; x.duong_xe = null; chan.push([x.lat, x.lng]); return; }
        vao = [cong.lat, cong.lng];
      }
      if (!x.tu_dong) { // xe người dùng đặt đúng chỗ: chỉ tính đường chạy vào tới chỗ đó
        let d2 = duongNeLua(Object.assign({ tu: vao, den: [x.lat, x.lng] }, chung));
        // xe đặt trong sân (gần lửa hơn cổng): qua cổng rồi chạy trong sân tới chỗ đỗ, né nhà & tường rào
        if (cong && DD && oTrongKhu([x.lat, x.lng], vao, lua || vao)) { const san = duongBo(vao, [x.lat, x.lng]); if (san && san.length >= 2) d2 = { duong: san, L: dai(san) }; }
        if (d2.khong_toi) { x.loi = "xe không có đường vào tới chỗ đặt (đường hẹp hoặc bị xe trước chắn)"; x.duong_xe = null; chan.push([x.lat, x.lng]); return; }
        x.duong_xe = (d1 ? d1.duong : []).concat(d2.duong);
        if (!x.loi && quaLua(x.duong_xe.slice(0, -1))) x.loi = "đường xe vào đi xuyên vùng cháy — đổi hướng xe vào 🚩 / cổng";
        x.L_den = (d1 ? d1.L : 0) + d2.L; x.cong_dung = cong ? cong.id : null;
        const dd = d2.duong.length >= 2 ? d2.duong : x.duong_xe;
        if (!x.huong_tay) { const hL = huongLua([x.lat, x.lng]); x.huong = hL != null ? hL : dd.length >= 2 ? Math.round(huong(dd[dd.length - 2], dd[dd.length - 1])) : x.huong; }
        if (!x.t_tay) x.t_den = gianCong(x.cong_dung, Math.max(doiCong, Math.round(10 * (T_XUAT_NHANH + x.L_den / 1000 / H.toc_do_xe.gia_tri * 60 + thu * GIAN_NHANH)) / 10));
        thu++; chan.push([x.lat, x.lng]); return;
      }
      // 30/11/2026: xe không phải lúc nào cũng đỗ sát lửa — không đỗ chắn cổng (6 m), lấy nước trụ thì đỗ gần trụ (cộng quãng vòi trụ → xe),
      // đám cháy xăng dầu / khí đốt đỗ xa gấp đôi. Các ngưỡng là giả định.
      // 0427cl12 (ní: "auto để sát quá"): cách lửa tính từ MÉP lửa lan lúc xe tới (ước theo đường chim bay, lửa cháy tự do trước khi có nước), không phải từ tâm
      const kGan0 = damGan(lua), lc0 = loaiDam(kGan0), dGan0 = dsDam().find(d => d.k === kGan0);
      const tToiUoc = H.t_xuat_xe.gia_tri + kc(vao, lua) / 1000 / H.toc_do_xe.gia_tri * 60 + 1;
      const rLan0 = dGan0 && !laDamThuyen(kGan0) ? Math.max(0, banKinhVungChay(dGan0, tToiUoc) - DEM_LUA) : 0;
      const cachL = +S.cach_lua * (lc0 === "long" || lc0 === "khi" ? 2 : 1) + rLan0, tru_ = truNuoc();
      const r = T.xeToiDau(Object.assign({ tu: vao, lua, cach_lua: cachL,
        cam: q => S.cong.some(c => kc(q, [c.lat, c.lng]) < 6 && kc(q, lua) > 12),
        phat: x.nguon === "tru" && tru_.length ? q => Math.min(...tru_.map(t => kc(q, t))) : null }, chung));
      if (r.khong_toi) { x.loi = "không tìm được chỗ đỗ gần lửa"; chan.push([x.lat, x.lng]); return; }
      x.lat = r.vi_tri[0]; x.lng = r.vi_tri[1];
      x.duong_xe = (d1 ? d1.duong : [XP]).concat(r.duong_xe);
      if (!x.loi && quaLua(x.duong_xe.slice(0, -1))) x.loi = "đường xe vào đi xuyên vùng cháy — đổi hướng xe vào 🚩 / cổng";
      x.L_den = (d1 ? d1.L : 0) + r.L_xe; x.cong_dung = cong ? cong.id : null;
      const dx = r.duong_xe.length >= 2 ? r.duong_xe : x.duong_xe;
      if (!x.huong_tay) { const hL = huongLua([x.lat, x.lng]); x.huong = hL != null ? hL : dx.length >= 2 ? Math.round(huong(dx[dx.length - 2], dx[dx.length - 1])) : x.huong; }
      if (!x.t_tay) x.t_den = gianCong(x.cong_dung, Math.round(2 * (H.t_xuat_xe.gia_tri + x.L_den / 1000 / H.toc_do_xe.gia_tri * 60 + thu * H.gian_cach_xe.gia_tri)) / 2);
      thu++;
      // vòi tự kéo: thay tuyến tự động cũ của xe này
      S.tuyen = S.tuyen.filter(t => !(t.xe === x.id && t.tu_dong));
      // 03/12/2026 (người dùng: "kéo đường thẳng, xuyên tường rào… phải đi vòng qua"): vòi theo lưới đi bộ (né nhà, rào, vật cản; qua cổng)
      const rVoi = DD ? (duongQuaCong(hongBom(x), lua) || r.duong_voi) : r.duong_voi;
      const ds = catDuong(rVoi, Math.min(kc(rVoi[rVoi.length - 1], lua) > 2 ? 1 : 8, dai(rVoi) / 2));
      // 04/12: chỉ xe đã nhận việc chữa cháy mới tự kéo vòi (không tự nhắm lửa)
      const coViecChay = (S.viec_giao || []).some(g => g.loai_xe === "xe" && g.xe_id === x.id && g.loai_viec === "chay");
      if (coViecChay && dai(ds) > 1) S.tuyen.push({ id: dem++, xe: x.id, diem: ds, voi: "B51", lang: 13, dz: 0, t_trien_khai: 3, che_do: "chuan", Hb_tay: 60, nhanh: 1, n_nhanh: 2, voi_nhanh: "B51", tu_dong: true });
      x.L_voi = r.L_voi;
      chan.push(r.vi_tri);
    });
    // 0418i: Nếu có xe đi sau bị xe đỗ ngoài chắn đường hẹp ("không có đường") -> tự xếp lại thứ tự để xe đỗ SÂU hơn vào TRƯỚC, xe đỗ gần cổng/XP vào SAU!
    if (!daTuXep && g && S.xe.length >= 2 && S.xe.some(x => x.loi && /không có đường/.test(x.loi))) {
      const loiTruoc = S.xe.filter(x => x.loi && /không có đường/.test(x.loi)).length;
      const gocOrder = S.xe.slice();
      const sauHon = x => {
        const XP_ = xpCua(x);
        return (!XP_ || mauXe(x.mau).khieng_tay) ? -1 : kc(XP_, [x.lat, x.lng]);
      };
      const thuMoi = S.xe.slice().sort((a, b) => sauHon(b) - sauHon(a));
      const coDoi = thuMoi.some((x, idx) => x !== gocOrder[idx]);
      if (coDoi) {
        S.xe.length = 0; thuMoi.forEach((x, idx) => { S.xe.push(x); if (x.thu_tu_vao != null) x.thu_tu_vao = idx + 1; });
        bayXe(true);
        const loiSau = S.xe.filter(x => x.loi && /không có đường/.test(x.loi)).length;
        if (loiSau < loiTruoc) {
          nhac("🔄 Đã tự xếp lại thứ tự xe vào (xe đỗ sâu vào trước để không bị xe đỗ ngoài chắn đường hẹp).", 4500);
          return;
        }
        // Không giảm lỗi (do vật cản thật) -> trả lại thứ tự cũ
        S.xe.length = 0; gocOrder.forEach(x => S.xe.push(x));
        bayXe(true);
        return;
      }
    }
    S.tuyen.forEach(t => {
      const x = S.xe.find(v => v.id === t.xe);
      if (!x) return;
      if (t.ra_xuong != null) {
        const xu = (S.thiet_bi || []).find(q => q.id === t.ra_xuong && laXuong(q));
        if (xu) {
          const h = taoHinhVoiRaXuong(x, xu);
          t.diem = h.diem; t.diem_nuoc = h.diem_nuoc; t.L_bo_m = h.L_bo_m; t.L_nuoc_m = h.L_nuoc_m;
        }
      } else {
        t.diem[0] = [x.lat, x.lng];
      }
    });
    // 03/12: Thứ tự mặc định đẹp cho diễn tập: CSGT mở đường -> Xe chỉ huy (slot 0) -> Xe chữa cháy -> Xe thang/CNCH -> Xe bồn/trạm bơm -> Cứu thương/hỗ trợ khác
    const tXeDau = S.xe.length ? Math.min(...S.xe.filter(x => !mauXe(x.mau).khieng_tay).map(x => +x.t_den || 0)) : 2;
    const uuTienHT = ma => ma === "xe_chi_huy" ? 0 : (ma === "xe_csgt" || ma === "mo_to_csgt") ? 1 : (ma === "xe_thang" || ma === "xe_cnch") ? 2 : (ma === "xe_cho_nuoc" || ma === "xe_tram_bom") ? 3 : 4;
    (S.thiet_bi || []).filter(t => (t.nhom || "thiet_bi") === "xe" && t.xe == null && t.kho == null).slice().sort((a, b) => uuTienHT(a.ma) - uuTienHT(b.ma)).forEach(t => {
      if (laXuong(t) && !laXuongKeoDen(t)) {
        // 0419z + 0420a: Chế độ tại chỗ (mặc định) -> đậu sẵn trên nước từ phút 0, không cần Điểm xuất phát
        t.duong_xe = null; t.duong_nuoc = null; t.ben_ha = null; t.ben_ha_tay = null;
        t.t_toi_ben = 0; t.t_ha_xong = 0; t.t_den = 0; t.L_den = 0;
        t.cong_dung = null; t.xp = null; t.loi = null; t.bi_chan_tai = null; t.bi_chan_huong = null;
        return;
      }
      const XP = xpCua(t), dm = window.HinhVe && HinhVe.DM.xe[t.ma], dich = [t.lat, t.lng]; t.loi = null; t.bi_chan_tai = null; t.bi_chan_huong = null;
      const slotHT = t.ma === "xe_chi_huy" ? 0 : thu;
      if (!XP) {
        t.duong_xe = null;
        if (!t.t_tay) t.t_den = (t.ma === "xe_csgt" ? Math.max(0.4, Math.round(10 * (tXeDau - 0.3)) / 10) : t.ma === "mo_to_csgt" ? Math.max(0.4, Math.round(10 * (tXeDau - 0.2)) / 10) : t.ma === "xe_chi_huy" ? Math.max(0.4, Math.round(10 * (tXeDau - 0.2)) / 10) : Math.round(10 * (T_XUAT_NHANH + slotHT * GIAN_NHANH)) / 10);
        if (t.ma !== "xe_csgt" && t.ma !== "mo_to_csgt" && t.ma !== "xe_chi_huy") thu++;
        return;
      }
      if (!g) {
        if (laXuong(t)) {
          const bmX = t.ben_ha_tay ? { p: t.ben_ha_tay } : (bamMepNuoc(XP, 400) || bamMepNuoc(dich, 400));
          t.ben_ha = bmX ? bmX.p : dich;
          const dBoX = DD ? (duongQuaCong(XP, t.ben_ha) || [XP, t.ben_ha]) : [XP, t.ben_ha];
          t.duong_xe = dBoX; t.L_den = dai(dBoX);
          if (quaLua(dBoX)) t.loi = "đường xe kéo xuồng đi xuyên vùng cháy — đổi hướng xe vào 🚩 / bến hạ";
          const tBen = Math.round(10 * (T_XUAT_NHANH + t.L_den / 1000 / H.toc_do_xe.gia_tri * 60 + slotHT * GIAN_NHANH)) / 10;
          const tHaP = (T.XUONG_HANG && T.XUONG_HANG.t_ha_xuong_phut[t.ma]) || 3.0;
          t.t_toi_ben = tBen; t.t_ha_xong = Math.round(10 * (tBen + tHaP)) / 10;
          t.duong_nuoc = duongNuoc(t.ben_ha, dich);
          const LNuoc = dai(t.duong_nuoc), vNuoc = (T.tocDoXuongMs ? T.tocDoXuongMs(t.ma) : 3.5);
          if (!t.t_tay) t.t_den = Math.round(10 * (t.t_ha_xong + LNuoc / vNuoc / 60)) / 10;
          if (!t.huong_tay && t.duong_nuoc.length >= 2) t.huong = Math.round(huong(t.duong_nuoc[t.duong_nuoc.length - 2], dich));
          thu++; return;
        }
        const dsCMoT = S.cong.filter(c => !c.bi_khoa), nguonCT = dsCMoT.length ? dsCMoT : S.cong;
        const congGanT = nguonCT.length ? nguonCT.slice().sort((a, b) => kc([a.lat, a.lng], dich) - kc([b.lat, b.lng], dich))[0] : null;
        const vcCT0 = congGanT ? vatCanTrenCong(congGanT) : null;
        if (congGanT && vcCT0 && vcCT0.chan && (!DD || !raoKin().length || (DD.trongRao(dich, raoKin()) && !DD.trongRao(XP, raoKin())))) {
          const pNgoaiT = diem(congGanT.lat, congGanT.lng, 7.0, huong([congGanT.lat, congGanT.lng], XP));
          t.loi = `${congGanT.ten} bị ${vcCT0.ten.toLowerCase()} chắn — chờ dọn mới vào được`;
          t.bi_chan_tai = pNgoaiT; t.bi_chan_huong = Math.round(huong(pNgoaiT, [congGanT.lat, congGanT.lng]));
          t.duong_xe = [XP, pNgoaiT]; t.L_den = dai(t.duong_xe); t.cong_dung = null;
          chan.push(pNgoaiT); return;
        }
        const dTrucT = DD ? (duongQuaCong(XP, dich) || [XP, dich]) : [XP, dich];
        t.duong_xe = dTrucT; t.L_den = dai(dTrucT); t.cong_dung = null;
        if (quaLua(dTrucT)) t.loi = "đường xe vào đi xuyên vùng cháy — đổi hướng xe vào 🚩 / cổng, hoặc quét đường OSM để xe vòng";
        if (!t.t_tay) {
          if (t.ma === "xe_csgt") t.t_den = Math.max(0.4, Math.round(10 * (tXeDau - 0.3)) / 10);
          else if (t.ma === "mo_to_csgt") t.t_den = Math.max(0.4, Math.round(10 * (tXeDau - 0.2)) / 10);
          else if (t.ma === "xe_chi_huy") t.t_den = Math.round(10 * (T_XUAT_NHANH + t.L_den / 1000 / H.toc_do_xe.gia_tri * 60)) / 10;
          else t.t_den = Math.round(10 * (T_XUAT_NHANH + t.L_den / 1000 / H.toc_do_xe.gia_tri * 60 + slotHT * GIAN_NHANH)) / 10;
        }
        if (t.ma !== "xe_csgt" && t.ma !== "mo_to_csgt" && t.ma !== "xe_chi_huy") thu++;
        chan.push(dich); return;
      }
      if (laXuong(t)) {
        // 0419b + 0419e + 0422n: Xe CNCH chở rơ-moóc xuồng đi cùng hệ định tuyến (né vật cản, lửa, ưu tiên bến gần vị trí xuồng) → hạ xuồng → chạy trên nước!
        const bmX = t.ben_ha_tay ? { p: t.ben_ha_tay } : (bamMepNuoc(dich, 400) || bamMepNuoc(XP, 400));
        t.ben_ha = bmX ? bmX.p : dich;
        const chanVCX = (S.vat_can || []).filter(v => v.de_nguyen || v.xu_ly == null || v.xu_ly === "").map(v => {
          const ov = VAT_CAN[v.loai] || VAT_CAN.vat_lieu;
          return { p: [v.lat, v.lng], r: Math.max(2.5, Math.max(ov.d, ov.r) / 2 + 1.2) };
        });
        const chungX = { g, rong_xe_m: 2.0, w_chuan: H.duong_xe_cc_toi_thieu.gia_tri, le: H.le_hai_ben.gia_tri, cho_chat: true, chan: [], chan_vc: chanVCX.concat(chanLuaMoi), w_tranh: H.w_tranh.gia_tri };
        let dBo = duongNeLuaChung(Object.assign({ tu: XP, den: t.ben_ha }, chungX), chanVCX, t);
        if (dBo.khong_toi) dBo = { duong: DD ? (duongQuaCong(XP, t.ben_ha) || [XP, t.ben_ha]) : [XP, t.ben_ha], L: kc(XP, t.ben_ha) };
        t.duong_xe = dBo.duong; t.L_den = dai(t.duong_xe); t.cong_dung = null;
        if (!t.loi && quaLua(t.duong_xe.slice(0, -1))) t.loi = "đường xe kéo xuồng đi xuyên vùng cháy — đổi hướng xe vào 🚩 / bến hạ";
        const tBen = Math.round(10 * (T_XUAT_NHANH + t.L_den / 1000 / H.toc_do_xe.gia_tri * 60 + slotHT * GIAN_NHANH)) / 10;
        const tHaP = (T.XUONG_HANG && T.XUONG_HANG.t_ha_xuong_phut[t.ma]) || 3.0;
        t.t_toi_ben = tBen; t.t_ha_xong = Math.round(10 * (tBen + tHaP)) / 10;
        t.duong_nuoc = duongNuoc(t.ben_ha, dich);
        const LNuoc = dai(t.duong_nuoc), vNuoc = (T.tocDoXuongMs ? T.tocDoXuongMs(t.ma) : 3.5);
        if (!t.t_tay) t.t_den = Math.round(10 * (t.t_ha_xong + LNuoc / vNuoc / 60)) / 10;
        if (!t.huong_tay && t.duong_nuoc.length >= 2) t.huong = Math.round(huong(t.duong_nuoc[t.duong_nuoc.length - 2], dich));
        thu++; return;
      }
      const chanVCT = (S.vat_can || []).filter(v => v.de_nguyen || v.xu_ly == null || v.xu_ly === "").map(v => {
        const ov = VAT_CAN[v.loai] || VAT_CAN.vat_lieu;
        return { p: [v.lat, v.lng], r: Math.max(2.5, Math.max(ov.d, ov.r) / 2 + 1.2) };
      });
      const chungT = { g, rong_xe_m: dm ? dm.rong_m : 2.5, w_chuan: H.duong_xe_cc_toi_thieu.gia_tri, le: H.le_hai_ben.gia_tri, cho_chat: true, chan, chan_vc: chanVCT.concat(chanLuaMoi), w_tranh: H.w_tranh.gia_tri };
      const dsCMoH = S.cong.filter(c => !c.bi_khoa), nguonCH = dsCMoH.length ? dsCMoH : S.cong;
      const cong = t.cong != null ? S.cong.find(c => c.id === +t.cong) : nguonCH.slice().sort((a, b) => kc([a.lat, a.lng], dich) - kc([b.lat, b.lng], dich))[0];
      const canQuaCong = cong && ((raoKin().length && DD && DD.trongRao(dich, raoKin()) && !DD.trongRao(XP, raoKin())) || (lua && oTrongKhu(dich, [cong.lat, cong.lng], lua)));
      let d1 = null, vao = XP, doiCongT = 0;
      if (canQuaCong) {
        const rongCong = +cong.rong || H_CONG, rongCan = (dm ? dm.rong_m : 2.5) + 2 * H.le_hai_ben.gia_tri;
        const vcC = vatCanTrenCong(cong);
        if (rongCong < rongCan) { t.loi = `${cong.ten} rộng ${fmt(rongCong)} m < xe cần ${fmt(rongCan)} m`; }
        else if (vcC && vcC.chan) { t.loi = `${cong.ten} bị ${vcC.ten.toLowerCase()} chắn — chờ dọn mới vào được`; }
        else {
          if (vcC && vcC.doiDen) doiCongT = vcC.doiDen;
          d1 = duongNeLuaChung(Object.assign({ tu: XP, den: [cong.lat, cong.lng] }, chungT), chanVCT, null);
          // 0418m: Nếu d1 bị xe đỗ trước ở ngoài cổng chắn (chan) -> thử lại trên đúng đường OSM với chan:[] để xe thang / xe hỗ trợ vẫn đi đúng đường ô tô qua cổng, KHÔNG cắt chéo xuyên nhà bằng duongBo!
          if (d1.khong_toi && chan.length) d1 = duongNeLuaChung(Object.assign({ tu: XP, den: [cong.lat, cong.lng] }, chungT, { chan: [] }), chanVCT, null);
          if (d1.khong_toi) d1 = null; else vao = [cong.lat, cong.lng];
        }
      }
      if (t.loi && canQuaCong) {
        const pNgoaiT = diem(cong.lat, cong.lng, 7.0, huong([cong.lat, cong.lng], XP));
        t.bi_chan_tai = pNgoaiT; t.bi_chan_huong = Math.round(huong(pNgoaiT, [cong.lat, cong.lng]));
        t.duong_xe = [XP, pNgoaiT]; t.L_den = dai(t.duong_xe); chan.push(pNgoaiT); return;
      } // KHÔNG vượt tường hay nhảy vào sân khi cổng bị chặn!
      let d2 = d1 && DD ? (() => { const san = duongBo(vao, dich); return san && san.length >= 2 ? { duong: san, L: dai(san) } : null; })() : null;
      if (!d2) d2 = duongNeLuaChung(Object.assign({ tu: vao, den: dich }, chungT), chanVCT, null);
      if (chan.length) {
        // 0422n: Nếu bị xe đỗ trước trên đường hẹp ép vòng xa bất thường (> 1,35x) hoặc không tới -> đi chung tuyến đoàn (chan: []) như các xe khác
        const d2Doan = duongNeLuaChung(Object.assign({ tu: vao, den: dich }, chungT, { chan: [] }), chanVCT, null);
        if (!d2Doan.khong_toi && (d2.khong_toi || (d2.L > d2Doan.L * 1.35 + 25))) d2 = d2Doan;
      }
      if (d2.khong_toi) {
        // Nếu có rào kín -> dùng lưới đi bộ né rào qua cổng, tuyệt đối KHÔNG kẻ thẳng xuyên tường
        const sanBo = DD ? duongQuaCong(vao, dich) : null;
        if (sanBo && sanBo.length >= 2 && (!raoKin().length || cong)) d2 = { duong: sanBo, L: dai(sanBo) };
        else { t.loi = "không có đường xe vào tới chỗ đặt (bị tường rào/vật cản chắn)"; t.duong_xe = null; chan.push(dich); return; }
      }
      t.duong_xe = (d1 ? d1.duong : []).concat(d2.duong); t.L_den = (d1 ? d1.L : 0) + d2.L; t.cong_dung = d1 && cong ? cong.id : null;
      if (!t.loi && quaLua(t.duong_xe.slice(0, -1))) t.loi = "đường xe vào đi xuyên vùng cháy — đổi hướng xe vào 🚩 / cổng";
      if (!t.t_tay) {
        if (t.ma === "xe_csgt") t.t_den = Math.max(0.4, Math.round(10 * (tXeDau - 0.3)) / 10);
        else if (t.ma === "mo_to_csgt") t.t_den = Math.max(0.4, Math.round(10 * (tXeDau - 0.2)) / 10);
        else if (t.ma === "xe_chi_huy") t.t_den = Math.max(doiCongT, Math.round(10 * (T_XUAT_NHANH + t.L_den / 1000 / H.toc_do_xe.gia_tri * 60)) / 10);
        else t.t_den = gianCong(t.cong_dung, Math.max(doiCongT, Math.round(10 * (T_XUAT_NHANH + t.L_den / 1000 / H.toc_do_xe.gia_tri * 60 + slotHT * GIAN_NHANH)) / 10));
      }
      if (t.ma !== "xe_csgt" && t.ma !== "mo_to_csgt" && t.ma !== "xe_chi_huy") thu++;
      chan.push(dich);
    });
    (S.thiet_bi || []).forEach(t => { if ((t.nhom || "thiet_bi") === "xe" && XE_CHIEN_THUAT.has(t.ma) && !t.huong_tay) { const hL = huongLua([t.lat, t.lng]); if (hL != null) t.huong = hL; }
      if (t.ma === "xe_thang" && !t.can_tay && dichXeThang(t)) {
        // 03/12: Ngoài trời xe thang mặc định hướng vào ĐÁM CHÁY để phun nước trên cao (chỉ hướng nạn nhân khi người dùng chọn "Cứu người trên cao")
        const dThan = window.HinhVe && HinhVe.DM.xe.xe_thang_than;
        const lechSau = dThan ? (dThan.dai_m / 2 - (dThan.tam_mam_tu_duoi_m || 1.4)) : 3.85;
        const tamMam = diem(t.lat, t.lng, -lechSau, +t.huong || 0);
        const dg = dichXeThang(t), F = [dg.lat, dg.lng]; // 04/12: chỉ quay cần khi đã nhận việc
        t.goc_can = Math.round(huong(tamMam, F)); t.vuon_m = Math.max(4, Math.min(23, Math.round(kc(tamMam, F))));
      }
    });
    // JOB-SUA-7 (Mục 4): Đoàn xe cùng điểm xuất phát chạy nối đuôi đều (~15 m, giả định), cùng tốc độ, không vượt nhau, tới cổng lần lượt
    const KC_DOAN_M = 15; // khoảng cách giữa 2 xe trong đoàn — giả định
    const vMsDoan = (H.toc_do_xe.gia_tri || 30) / 3.6;
    const dtDoan = (KC_DOAN_M / Math.max(1, vMsDoan)) / 60; // 04/12: bỏ sàn 0,08' (≈ 40 m) — đúng 15 m ở tốc độ đoàn
    const nhomXP = new Map();
    const gopDoan = (v, laCC) => {
      if (!v || !v.duong_xe || v.duong_xe.length < 2 || v.t_tay) return;
      const p0 = v.duong_xe[0], k = p0[0].toFixed(5) + "," + p0[1].toFixed(5);
      if (!nhomXP.has(k)) nhomXP.set(k, []);
      nhomXP.get(k).push({ v, laCC });
    };
    // 0417o: Danh sách TẤT CẢ các xe theo thứ tự vào (ưu tiên Xe chỉ huy đi trước mặc định, hỗ trợ đổi thứ tự ↑ ↓ cho mọi xe)
    const dsDoan = dsXeTheoThuTu();
    dsDoan.forEach(it => gopDoan(it.obj, it.loai === "xe"));
    nhomXP.forEach(ds => {
      let tXuatGoc = 0.5, tDenTruoc = -1;
      ds.forEach((item, idx) => {
        const v = item.v, L0 = dai(v.duong_xe), tChay = L0 / 1000 / (H.toc_do_xe.gia_tri || 30) * 60;
        const tDenDoan = Math.max(tXuatGoc + idx * dtDoan + tChay, tDenTruoc >= 0 ? tDenTruoc + dtDoan : 0);
        if (laXuong(v)) {
          if (!laXuongKeoDen(v)) return;
          const tBenD = Math.round(tDenDoan * 100) / 100;
          const tHaP = (T.XUONG_HANG && T.XUONG_HANG.t_ha_xuong_phut[v.ma]) || 3.0;
          const LNuoc = Array.isArray(v.duong_nuoc) ? dai(v.duong_nuoc) : 0;
          const vNuoc = T.tocDoXuongMs ? T.tocDoXuongMs(v.ma) : 3.5;
          v.t_toi_ben = tBenD;
          v.t_ha_xong = Math.round((tBenD + tHaP) * 100) / 100;
          v.t_den = Math.round((v.t_ha_xong + LNuoc / vNuoc / 60) * 100) / 100;
          tDenTruoc = tBenD;
          return;
        }
        v.t_den = Math.round(tDenDoan * 100) / 100;
        tDenTruoc = v.t_den;
      });
    });
    // 0420k: Đồng bộ xuồng chế độ kéo đến theo đúng vị trí & giờ tới của Xe kéo xuồng thật trên bờ
    (S.thiet_bi || []).filter(t => t.nhom === "xe" && laXuongKeoDen(t) && t.xe_keo_id != null).forEach(t => {
      const xk = (S.thiet_bi || []).find(q => q.id === t.xe_keo_id && q.ma === "xuong_tren_ro_mooc");
      if (!xk) return;
      const bmK = bamMepNuoc([xk.lat, xk.lng], 120);
      t.ben_ha = bmK ? bmK.p : (t.ben_ha_tay || [xk.lat, xk.lng]);
      t.duong_xe = xk.duong_xe || null;
      t.L_den = xk.L_den || 0;
      const tBen = +xk.t_den || 0;
      const tHaP = (T.XUONG_HANG && T.XUONG_HANG.t_ha_xuong_phut[t.ma]) || 3.0;
      t.t_toi_ben = tBen;
      t.t_ha_xong = Math.round((tBen + tHaP) * 100) / 100;
      t.duong_nuoc = duongNuoc(t.ben_ha, [t.lat, t.lng]);
      const LNuoc = dai(t.duong_nuoc), vNuoc = T.tocDoXuongMs ? T.tocDoXuongMs(t.ma) : 3.5;
      if (!t.t_tay) t.t_den = Math.round((t.t_ha_xong + LNuoc / vNuoc / 60) * 100) / 100;
    });
    // U3: Đảm bảo mọi xe sau khi tự đỗ (bayXe) không nằm đè lên rào, nhà hay thân xe khác
    S.xe.forEach(x => kiemVaDayChoDoXe("xe", x, true));
    (S.thiet_bi || []).filter(t => t.nhom === "xe").forEach(t => kiemVaDayChoDoXe("tb", t, true));
    // 03/12 + 0417n: Xe bồn / trạm bơm chỉ nối khi đã được giao trong cap_cho (hoặc bấm Tự giao việc / AUTO); không tự nối lậu khi vừa thả hay sau khi xóa!
    dongBoNguonBon();
    (S.thiet_bi || []).filter(laXeBon).forEach(t => { if (Array.isArray(t.cap_cho) && t.cap_cho.length) { const x = S.xe.find(v => t.cap_cho.includes("xe:" + v.id)); if (x) noiBon(t, x, true); } });
    // 03/12 (Việc 3a): Chỉ dọn tham chiếu xe đã bị xóa; KHÔNG tự gán nạn nhân / vật cản / đội hình khi vừa thả xe (chỉ gán khi giao việc ở 3b hoặc bấm Tự giao việc / Auto)
    (S.cuu_nan || []).forEach(c => {
      if (c.xe != null && !S.xe.some(x => x.id === c.xe)) c.xe = null;
      if (c.tb_cuu != null && !(S.thiet_bi || []).some(t => t.id === c.tb_cuu)) c.tb_cuu = null;
    });
    (S.vat_can || []).forEach(v => {
      if (v.xu_ly != null && v.xu_ly !== "") {
        const s = String(v.xu_ly);
        if (s.startsWith("tb:") && !(S.thiet_bi || []).some(t => t.id === +s.slice(3))) v.xu_ly = null;
        else if (!s.startsWith("tb:") && !S.xe.some(x => x.id === +s)) v.xu_ly = null;
      }
    });
    (S.thiet_bi || []).filter(t => t.nhom === "xe" && !t.nv_tay).forEach(t => {
      if (t.ma === "xe_cnch") {
        const coNN = (S.cuu_nan || []).some(c => c.tb_cuu === t.id);
        const coVC = (S.vat_can || []).some(v => !v.de_nguyen && v.xu_ly === "tb:" + t.id);
        t.nhiem_vu = coNN && coVC ? "Cứu nạn & phá dỡ vật cản" : coNN ? "Cứu nạn nhân" : coVC ? "Phá dỡ vật cản" : "Chờ giao việc";
      } else if (t.ma === "xe_cuu_thuong") {
        t.nhiem_vu = (S.cuu_nan || []).length ? "Sơ cứu & chuyển viện 115" : "Trực cấp cứu hiện trường";
      } else if (t.ma === "xe_thang") {
        const vgT = (S.viec_giao || []).filter(g => g.loai_xe === "tb" && g.xe_id === t.id);
        t.nhiem_vu = vgT.some(g => g.loai_viec === "chay") ? "Phun nước trên cao" : vgT.some(g => g.loai_viec === "nan_nhan") ? "Cứu người trên cao" : "Chờ giao việc"; // 04/12: theo việc đã giao
      } else if (t.ma === "xe_cho_nuoc" || t.ma === "xe_tram_bom") {
        const coThang = (S.thiet_bi || []).some(q => q.nhom === "xe" && q.ma === "xe_thang");
        const coNNBon = t.ma === "xe_cho_nuoc" && (S.cuu_nan || []).some(c => c.tb_cuu === t.id);
        const coCap = Array.isArray(t.cap_cho) && t.cap_cho.length > 0;
        t.nhiem_vu = coNNBon ? (coCap ? "Cấp nước & cứu nạn" : "Cứu nạn nhân") : ((S.xe.length && coThang) ? "Cấp nước xe CC & xe thang" : coThang ? "Cấp nước xe thang" : "Cấp nước xe chữa cháy");
      } else if (t.ma === "xe_dien_luc") {
        t.nhiem_vu = (S.cau_dao || []).length ? "Cắt điện cầu dao" : "Kiểm tra an toàn điện";
      } else if (t.ma === "xe_cau" || t.ma === "xe_xuc") {
        t.nhiem_vu = (S.vat_can || []).length ? "Dọn vật cản nặng" : "Sẵn sàng cơ giới";
      }
    });
    (S.nguoi || []).forEach(n => {
      if (n.loai !== "co_so" && (n.xe == null || !S.xe.some(x => x.id === n.xe)) && S.xe.length) {
        const x = S.xe.filter(v => !mauXe(v.mau).khieng_tay).sort((a, b) => kc([n.lat, n.lng], [a.lat, a.lng]) - kc([n.lat, n.lng], [b.lat, b.lng]))[0];
        if (x) n.xe = x.id;
      }
    });
    // Đồng bộ danh sách việc giao (xóa việc của xe/mục đã bị xóa)
    if (Array.isArray(S.viec_giao)) {
      S.viec_giao = S.viec_giao.filter(g => (g.loai_xe === "xe" ? S.xe.some(x => x.id === g.xe_id) : (S.thiet_bi || []).some(t => t.id === g.xe_id)));
    }
    return;
    // B2: xe chữa cháy đã có lửa mà chưa có tuyến vòi và chưa bị người dùng xóa tay -> máy tự bày bài gợi ý ngay
    S.xe.forEach(x => {
      const m = mauXe(x.mau);
      if (m.khieng_tay || x.loi) return;
      if (x.bay_dh) { bayDoiHinh(x, x.bay_dh, true); return; }
      if (lua && !x.khong_tu_bay && !S.tuyen.some(t => t.xe === x.id)) {
        const gy = goiYDoiHinh(x);
        if (gy && gy.k) bayDoiHinh(x, gy.k, true);
      }
    });
  }

  // ---------------- tính ----------------
  function laCatLangA(tu, x) {
    return +tu.nhanh === 3 && !tu.tren_xe && tu.ra_xuong == null && (tu.doi_hinh || x?.doi_hinh) === "a_2b";
  }
  function tinhTuyen(tu) {
    const x = S.xe.find(v => v.id === tu.xe), mx = x && mauXe(x.mau);
    const catA = laCatLangA(tu, x);
    const v = voi(tu.voi), vb = voi(tu.voi_nhanh), l = lang(catA ? 19 : tu.lang);
    const xuong = tu.ra_xuong != null ? (S.thiet_bi || []).find(q => q.id === tu.ra_xuong && laXuong(q)) : null;
    const vx = tu.ra_xuong != null && T.tinhVoiRaXuong ? T.tinhVoiRaXuong({
      L_bo_m: tu.L_bo_m != null ? +tu.L_bo_m : dai(tu.diem) * 0.5,
      L_nuoc_m: tu.L_nuoc_m != null ? +tu.L_nuoc_m : dai(tu.diem) * 0.5,
      v_dong_ms: S.dong_chay ? +S.dong_chay.v_ms : 0
    }) : null;
    const laNocXe = Boolean(tu.tren_xe || tu.doi_hinh === "lang_gia_xe");
    const Ld = laNocXe ? 0 : (vx && isFinite(vx.L_tong_m) ? vx.L_tong_m : dai(tu.diem));
    const n = laNocXe ? 0 : T.soCuon(Ld, H.he_so_tuyen.gia_tri);
    const Hmax = mx ? mx.bom_bar * 10.197 : 0; // 1 bar = 10,197 m cột nước
    const Hl = l.loai === "bot" ? 50 : l.loai === "cam_tay" ? H.H_lang_cam_tay.gia_tri : H.H_lang_gia.gia_tri; // bọt: 0,5 MPa ≈ 50 m (giữa 0,4–0,6 MPa)
    const k = +tu.nhanh || 1;
    let r, thieuAp = false, Hb;
    if (k === 1) {
      if (tu.che_do === "tay") { r = T.giaiTuyen({ Hb: +tu.Hb_tay, dz: +tu.dz, Hr: 0, n, S: v.S, lang: l }); Hb = +tu.Hb_tay; }
      else {
        r = T.apBomCan({ n, S: v.S, dz: +tu.dz, Hr: 0, H_lang: Hl, lang: l }); Hb = r.Hb;
        if (r.Hb > Hmax) { thieuAp = true; r = T.giaiTuyen({ Hb: Hmax, dz: +tu.dz, Hr: 0, n, S: v.S, lang: l }); Hb = Hmax; }
      }
      r.Qn = [r.Q];
    } else {
      const giai = nhanh => {
        const o = { n_c: n, S_c: v.S, dz_c: 0, nhanh };
        if (tu.che_do === "tay") return { ...T.giaiChacBa({ ...o, Hb: +tu.Hb_tay }), Hb: +tu.Hb_tay };
        const c = T.apBomCanChacBa({ ...o, H_lang: Hl, Hmax: 400 });
        if (c.Hb <= Hmax) return c;
        thieuAp = true;
        return { ...T.giaiChacBa({ ...o, Hb: Hmax }), Hb: Hmax };
      };
      const nh = Array.from({ length: k }, () => ({ n: +tu.n_nhanh, S: vb.S, dz: +tu.dz, lang: catA ? lang(13) : l }));
      const nA = catA ? T.soCuon(dai(duongNhanh(tu, 1)), H.he_so_tuyen.gia_tri) : 0;
      const c = giai(catA ? [{ n: nA, S: v.S, dz: +tu.dz, lang: l }] : nh);
      Hb = c.Hb;
      const b0 = c.nhanh[0];
      r = { Q: c.Q, Qn: c.nhanh.map(b => b.Q), H_lang: b0.H_lang, R: b0.R, ngoai: b0.ngoai, ton_that: c.ton_that_chinh, Hc: c.Hc };
      if (catA) {
        const [bTrai, bPhai] = giai([nh[0], nh[2]]).nhanh;
        r.Qn = [bTrai.Q, b0.Q, bPhai.Q];
        r.Rn = [bTrai.R, b0.R, bPhai.R];
        r.phaCatA = {
          xe: x.id, nA, tThu: Math.max(.35, dai(duongNhanh(tu, 1)) / (60 * V_DI)),
          tRai: Math.max(dai(duongNhanh(tu, 0)), dai(duongNhanh(tu, 2))) / (60 * N.tocDoRaiVoiB(D.trien_khai)),
          tLapLang: +D.trien_khai.tham_so.t_ra_lang_s.gia_tri / 60,
          nuocNap: 2 * (+tu.n_nhanh || 2) * vb.the_tich_l,
        };
      }
    }
    const pXeNoc = (laNocXe && Array.isArray(tu.p_do_noc)) ? tu.p_do_noc : (x ? [x.lat, x.lng] : null);
    const hNocXe = (laNocXe && Array.isArray(tu.duong_chay_xe) && tu.duong_chay_xe.length >= 2 && pXeNoc)
      ? huong(tu.duong_chay_xe[tu.duong_chay_xe.length - 2], pXeNoc)
      : ((x ? +x.huong : 0) || 0);
    const pNocXe = laNocXe && pXeNoc ? diem(pXeNoc[0], pXeNoc[1], ((mx && mx.dai_m) || 7) * 0.14, hNocXe) : null;
    const dau = pNocXe || tu.diem[tu.diem.length - 1];
    // đầu lăng từng nhánh (tự bày đội hình): cuối đường nhánh; nhánh cũ 8 m thì lấy chỗ ba chạc
    const dauN = Array.from({ length: k }, (_, j) => (catA ? duongNhanh(tu, j) : tu.nhanh_diem?.[j])?.at(-1) || dau);
    let t_phun = (x ? +x.t_den : 0) + (laNocXe && !tu.t_tk_tay ? ((+tu.t_chay_noc || 0) + 0.5) : (+tu.t_trien_khai));
    if (tu.ra_xuong != null) {
      const tXeDen = x ? (+x.t_den || 0) : 0;
      const lkXu_ = xuong && typeof lichKipXuong === "function" ? lichKipXuong(xuong) : null;
      const tXuongSS = lkXu_ ? lkXu_.tLenXuong : 0;
      const tKeoNuoc = vx && isFinite(vx.t_keo_nuoc_phut) ? vx.t_keo_nuoc_phut : 0.8;
      t_phun = Math.max(tXeDen, tXuongSS) + tKeoNuoc;
    }
    const kD = S.chay ? damGan(dauN[0]) : 0, cho = S.chay && choCat(kD);
    if (cho) t_phun = Math.max(t_phun, tCatNguon());
    return Object.assign(r, { L: Ld, n, Hb, Hmax, thieuAp, v, vb, l, k, x, mx, dau, dauN, t_phun, vx, xuong, cho_cat: cho ? LOAI_CHAY[loaiDam(kD)].cho : null });
  }
  function tinhCap(x, tuyenKQ) {
    if (x.nguon === "tec" || x.nguon === "tru" || x.nguon == null) return null;
    if (String(x.nguon).startsWith("bon:")) { // xe bồn cấp nước: chỉ tính khi CÓ trong cap_cho và CÓ vòi rải xong (lichXeBon)
      const t = S.thiet_bi.find(v => v.id === +String(x.nguon).slice(4));
      if (!t || !laXeBon(t) || !Array.isArray(t.cap_cho) || !t.cap_cho.includes("xe:" + x.id)) return null;
      const lb = lichXeBon(t), tCapX = lb ? lb.capXong["xe:" + x.id] : null;
      if (tCapX == null) return null; // chưa có vòi cấp thật -> không nhận nước không vòi
      const dsCap = lb && Array.isArray(lb.dsCap) ? lb.dsCap : [];
      const itemCap = dsCap.find(q => q.key === "xe:" + x.id);
      const can = tuyenKQ.filter(q => q.goc.xe === x.id).reduce((s_, q) => s_ + q.Q, 0);
      const L0 = itemCap ? dai(itemCap.diem) : kc([t.lat, t.lng], [x.lat, x.lng]);
      const trus = truNuoc();
      const Lkm = trus.length ? Math.min(...trus.map(q => kc([t.lat, t.lng], q))) / 1000 : 0.5;
      const conThoi = can > 0 ? T.soXeChoNuoc({ L_km: Math.max(0.1, Lkm), V_kmh: H.toc_do_xe.gia_tri || 30, V_tec: +t.tec_l || V_BON, Q_nap_lpm: 1500, Q_lang_ls: can }) : null;
      const trBon = t.tru_id != null ? S.thiet_bi.find(v => v.id === t.tru_id && laNguonNuoc(v)) : null;
      const bomKTBon = t.bom_kt_id != null ? S.xe.find(v => v.id === t.bom_kt_id && mauXe(v.mau).khieng_tay) : null;
      const coBomKT = !!(bomKTBon && (bomKTBon.nguon === "ao_ho" || !!truCuaXe(bomKTBon)));
      const coTru = !!(trBon && kc([trBon.lat, trBon.lng], [t.lat, t.lng]) <= (trBon.ma === "nguon_nuoc" ? tamLayNuoc(trBon) : KC_NOI_TRU + 20)) || coBomKT;
      const t_bat = Math.max(+x.t_den || 0, tCapX);
      return { tu: { id: "bon" + t.id, lat: t.lat, lng: t.lng }, bon: t, tru: coTru, tru_xong: coTru ? (lb && lb.truXong != null ? lb.truXong : 1e9) : null, V: +t.tec_l || V_BON, Q: can, L: L0, n: T.soCuon(L0, H.he_so_tuyen.gia_tri), Nmax: Infinity, xa: false, soXe: conThoi ? conThoi.N : 1, conThoi, v: voi("A77"), t_bat };
    }
    if (String(x.nguon).startsWith("tram:")) { // xe trạm bơm tiếp sức: phải có trong cap_cho, có vòi cấp xong và nối trụ nước hợp lệ
      const t = S.thiet_bi.find(v => v.id === +String(x.nguon).slice(5));
      if (!t || !laXeBon(t) || !Array.isArray(t.cap_cho) || !t.cap_cho.includes("xe:" + x.id)) return null;
      const trTram = t.tru_id != null ? S.thiet_bi.find(v => v.id === t.tru_id && laNguonNuoc(v)) : null;
      if (!trTram || kc([trTram.lat, trTram.lng], [t.lat, t.lng]) > (trTram.ma === "nguon_nuoc" ? tamLayNuoc(trTram) : KC_NOI_TRU + 20)) return null;
      const lb = lichXeBon(t), tCapX = lb ? lb.capXong["xe:" + x.id] : null;
      if (tCapX == null || lb.truXong == null) return null;
      const itemCap = (lb.dsCap || []).find(q => q.key === "xe:" + x.id);
      const can = tuyenKQ.filter(q => q.goc.xe === x.id).reduce((s_, q) => s_ + q.Q, 0);
      const L0 = itemCap ? dai(itemCap.diem) : kc([t.lat, t.lng], [x.lat, x.lng]);
      const v = voi("A77"), n = T.soCuon(L0, H.he_so_tuyen.gia_tri);
      const cl = T.cuLyTiepSuc({ Hb: 100, H_vao: H.H_vao_tec.gia_tri, S: v.S, Q: Math.max(can, 0.1) }); // 10 bar — giả định
      const t_bat = Math.max(+x.t_den || 0, tCapX, lb.truXong);
      return { tu: { id: null, lat: t.lat, lng: t.lng }, tram: t, Q: can, L: L0, n, Nmax: cl.N, xa: n > cl.N, soXe: n > cl.N ? T.soXeTiepSuc({ L_tong: L0, L_dau: 0, L_giua: cl.L, heSo: H.he_so_tuyen.gia_tri }) : 1, v, t_bat };
    }
    const tu = S.xe.find(v => v.id === +x.nguon); if (!tu) return null;
    const mt = mauXe(tu.mau), v = voi("A77");
    const can = tuyenKQ.filter(t => t.goc.xe === x.id).reduce((s, t) => s + t.Q, 0);
    const Q = Math.min(can || 0, mt.bom_lpm / 60);
    const L0 = kc([tu.lat, tu.lng], [x.lat, x.lng]), n = T.soCuon(L0, H.he_so_tuyen.gia_tri);
    const cl = T.cuLyTiepSuc({ Hb: mt.bom_bar * 10.197, H_vao: H.H_vao_tec.gia_tri, S: v.S, Q: Math.max(Q, 0.1) });
    const xa = n > cl.N;
    const soXe = xa ? T.soXeTiepSuc({ L_tong: L0, L_dau: 0, L_giua: cl.L, heSo: H.he_so_tuyen.gia_tri }) : 1;
    return { tu, Q, L: L0, n, Nmax: cl.N, xa, soXe, v, t_bat: Math.max(+tu.t_den, +x.t_den) + 1 }; // nối vòi 1 phút rồi cấp luôn — giả định
  }
  // 04/12 (ní: "kíp người tính theo thời gian"): người đi cứu nạn làm xong cứu nạn mới quay về việc vòi.
  // Việc vòi của người đó dời ra sau lúc cứu nạn xong; nếu vì thế rải vòi xong trễ thì lăng phun trễ theo (cả lịch số 1, số 2 và t_trien_khai tuyến).
  // 04/12 (ní): thứ tự việc của 1 xe. Mặc định chữa cháy (triển khai đội hình) trước, rồi cắt nguồn, dọn cản, cứu nạn — app huấn luyện chữa cháy.
  // Người dùng kéo đổi thứ tự ở thẻ xe (x.thu_tu = [id việc giao]).
  // 04/12: đích của xe thang theo việc đã giao (cháy → đám đã giao, cứu nạn → nạn nhân); chưa có việc → null
  // 0427cl14 (ní: "nước lên thang ước lượng thôi"): xe thang có việc chữa cháy, giỏ trong tầm 18 m, có vòi cấp -> tính 1 lăng giá vào khống chế.
  // Lưu lượng: lăng giá N28 ở cột áp 30 m (du_lieu.js, mchs2002 tr.88); nước lấy từ xe CC cấp, hoặc từ téc xe bồn cấp (thêm "xe" thang_<id>).
  function thangPa() {
    const xe = [], tuyen = [];
    (S.thiet_bi || []).filter(t => t.ma === "xe_thang" && t.lat != null && (S.viec_giao || []).some(g => g.loai_xe === "tb" && g.xe_id === t.id && g.loai_viec === "chay")).forEach(t => {
      if (typeof nuocThang !== "function") return;
      const nt = nuocThang(t); if (!nt || !nt.dichT || nt.dichT.k == null || !isFinite(nt.tCoNuocThang)) return;
      const g = viTriGioThang(t, 1e9, true), tPhun = Math.max(nt.tCoNuocThang, g.tDen + 0.35 + g.tTrien);
      const rLua = typeof banKinhVungChay === "function" ? Math.max(0, banKinhVungChay(nt.dichT, tPhun) - DEM_LUA) : 0;
      if (kc(g.pGio, [nt.dichT.lat, nt.dichT.lng]) > 18 + rLua) return; // tầm phun 18 m tính tới mép lửa
      const lg = lang(28), Q = lg && Array.isArray(lg.Q) ? +lg.Q[0] : 15;
      let idXe = nt.xeCap ? nt.xeCap.id : null;
      if (idXe == null) {
        const bon = (S.thiet_bi || []).find(q => Array.isArray(q.cap_cho) && q.cap_cho.includes("tb:" + t.id));
        if (!bon) return;
        const lb = lichXeBon(bon), coTru = bon.tru_id != null;
        idXe = "thang_" + t.id;
        xe.push({ id: idXe, tec_l: +bon.tec_l || V_BON, nguon_ngoai: coTru, t_nguon_ngoai: coTru && lb && lb.truXong != null ? lb.truXong : undefined });
      }
      tuyen.push({ xe: idXe, Q, n: 0, V_cuon: 0, t_phun: tPhun, dam: nt.dichT.k, toi_lua: () => true, toi_lua_k: () => true, khong_dap: false });
    });
    return { xe, tuyen };
  }
  // 0427cl16 (ní: "máy bơm nổi lên chữa cháy cũng méo được"): bơm nổi chế độ "kéo vòi lên bờ phun" -> chiến sĩ kéo vòi từ mép bờ
  // về phía đám cháy gần nhất, tối đa 2 cuộn B (40 m, giả định), dừng cách mép lửa DEM_LUA; phun được khi mép lửa trong tầm 21 m.
  const VOI_BOM_NOI_MAX_M = 40;
  function langBomNoi(t, tPhut) {
    if (!t || t.ma !== "may_bom_noi") return null;
    const ds = dsDam(); if (!ds.length) return null;
    const dGan = ds.slice().sort((a, b) => kc([t.lat, t.lng], [a.lat, a.lng]) - kc([t.lat, t.lng], [b.lat, b.lng]))[0];
    const F = [dGan.lat, dGan.lng];
    const pBo = epLenBo([t.lat, t.lng], F).p || [t.lat, t.lng];
    const rAT = banKinhVungChay(dGan, tPhut), rLua = Math.max(0, rAT - DEM_LUA);
    const D = kc(pBo, F), keo = Math.max(0, Math.min(VOI_BOM_NOI_MAX_M, D - rAT));
    let pLang = keo > 0.5 ? diem(pBo[0], pBo[1], keo, huong(pBo, F)) : pBo;
    // 0427cl25 (ní: "vòi thì méo chỉnh sửa đc"): người dùng kéo được đầu lăng (t.lang_bo) và uốn vòi trên bờ (S.voi_uon["bn:ID"])
    if (Array.isArray(t.lang_bo) && t.lang_bo.length === 2) pLang = t.lang_bo.slice();
    const uBN = S.voi_uon && S.voi_uon["bn:" + t.id];
    const coUon = !!(uBN && Array.isArray(uBN.p) && uBN.p.length && Array.isArray(uBN.tu) && kc(uBN.tu, pBo) < 3);
    const duong = coUon ? [pBo].concat(uBN.p.map(q => q.slice()), [pLang]) : [pBo, pLang];
    const keoT = (coUon || Array.isArray(t.lang_bo)) ? dai(duong) : keo;
    const tRai = keoT / V_RAI / 60;
    return { dam: dGan, pBo, pLang, keo: keoT, tRai, duong, tu_chinh: !!(coUon || Array.isArray(t.lang_bo)), qua_dai: keoT > VOI_BOM_NOI_MAX_M + 0.5, ok: kc(pLang, F) - rLua <= 21 };
  }
  function dichXeThang(t) {
    const vg = (S.viec_giao || []).filter(g => g.loai_xe === "tb" && g.xe_id === t.id);
    const gC = vg.find(g => g.loai_viec === "chay"), gN = vg.find(g => g.loai_viec === "nan_nhan");
    if (gC) { const ds = dsDam(); return ds.find(d => (d.k === 0 ? 0 : d.id) === gC.viec_id) || ds[0] || null; }
    if (gN) return (S.cuu_nan || []).find(c => String(c.id) === String(gN.viec_id)) || null;
    return null;
  }
  const UU_TIEN_VIEC = { chay: 0, chay_vung: 0, cau_dao: 1, cong_khoa: 1, vat_can: 2, duong_bang: 2, nan_nhan: 3 };
  const UU_TIEN_HOP_LY = { nan_nhan: 0, cau_dao: 1, cong_khoa: 1, chay: 2, chay_vung: 2, duong_bang: 3, vat_can: 3 };
  function thuTuViecXe(x) {
    const ds = (S.viec_giao || []).filter(g => g.loai_xe === "xe" && g.xe_id === x.id);
    const tt = Array.isArray(x.thu_tu) ? x.thu_tu : [];
    return ds.slice().sort((a, b) => {
      const ia = tt.indexOf(a.id), ib = tt.indexOf(b.id);
      if (ia >= 0 || ib >= 0) return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
      return ((UU_TIEN_VIEC[a.loai_viec] ?? 5) - (UU_TIEN_VIEC[b.loai_viec] ?? 5)) || (a.id - b.id);
    });
  }
  // 0422s: Đồng bộ lại mục tiêu tuyến vòi ưu tiên #1 khi đổi thứ tự việc (↑↓, kéo thả, hoặc ⚡ Sắp xếp hợp lý)
  function dongBoMucTieuTuyenXe(x) {
    if (!x) return;
    const dsTT = thuTuViecXe(x);
    const gChayDau = dsTT.find(g => g.loai_viec === "chay" || g.loai_viec === "chay_vung");
    if (!gChayDau) return;
    const vcMoi = gChayDau.loai_viec === "chay_vung" ? ("vung:" + gChayDau.viec_id) : gChayDau.viec_id;
    const tuyenXe = (S.tuyen || []).filter(t => t.xe === x.id && t.ra_xuong == null);
    if (!tuyenXe.length) return;
    const huongTuyenVao = (tu, gV) => {
      const gocV = hongBom(x);
      if (gV.loai_viec === "chay_vung") {
        const vObj = (S.chay_vung || []).find(v => String(v.id) === String(gV.viec_id));
        if (vObj && vObj.diem && vObj.diem.length >= 3) {
          const kv = T.kcDenMepVung ? T.kcDenMepVung([x.lat, x.lng], vObj.diem) : null;
          const F_mep = (kv && kv.diem_gan) || vObj.diem[0];
          const dtV = T.dienTichChuViVung ? T.dienTichChuViVung(vObj.diem) : null;
          const hRa = dtV && dtV.tam ? huong(dtV.tam, F_mep) : huong(F_mep, gocV);
          const pLang = diem(F_mep[0], F_mep[1], 7, hRa);
          tu.diem = DD ? (duongQuaCong(gocV, pLang) || [gocV, pLang]) : [gocV, pLang];
          tu.tu_dong = false;
        }
      } else {
        const dam = dsDam().find(d => String(d.k === 0 ? 0 : d.id) === String(gV.viec_id)) || dsDam()[0];
        if (dam) {
          const F = [dam.lat, dam.lng];
          const pLang = diem(F[0], F[1], Math.min(10, Math.max(6, kc(gocV, F) * 0.3)), huong(F, gocV));
          tu.diem = DD ? (duongQuaCong(gocV, pLang) || [gocV, pLang]) : [gocV, pLang];
          tu.tu_dong = false;
        }
      }
    };
    if (tuyenXe.length === 1) {
      const tu = tuyenXe[0];
      if (String(tu.viec_chay_id ?? "") !== String(vcMoi ?? "")) {
        tu.viec_chay_id = vcMoi;
        huongTuyenVao(tu, gChayDau);
      }
    } else {
      const match = tuyenXe.find(t => String(t.viec_chay_id ?? "") === String(vcMoi ?? ""));
      if (match) {
        const idx0 = S.tuyen.indexOf(tuyenXe[0]), idxM = S.tuyen.indexOf(match);
        if (idx0 >= 0 && idxM > idx0) { S.tuyen.splice(idxM, 1); S.tuyen.splice(idx0, 0, match); }
      } else {
        tuyenXe[0].viec_chay_id = vcMoi;
        huongTuyenVao(tuyenXe[0], gChayDau);
      }
    }
  }
  // 0422s: Nút ⚡ Sắp xếp hợp lý — tự xếp lại thứ tự việc theo ưu tiên nghiệp vụ
  function sapXepHopLyViec(loaiXe, xeId) {
    const obj = loaiXe === "xe" ? S.xe.find(v => v.id === xeId) : (S.thiet_bi || []).find(v => v.id === xeId);
    if (!obj) return;
    const ds = loaiXe === "xe" ? thuTuViecXe(obj) : viecCuaXe("tb", xeId);
    if (!ds.length) return;
    ds.sort((a, b) => ((UU_TIEN_HOP_LY[a.loai_viec] ?? 9) - (UU_TIEN_HOP_LY[b.loai_viec] ?? 9)) || (a.id - b.id));
    obj.thu_tu = ds.map(g => g.id);
    if (loaiXe === "xe") dongBoMucTieuTuyenXe(obj);
    bayXe(); doi(); ghiLichSu(); veOGiaoChiTiet();
    nhac("⚡ Đã sắp xếp thứ tự việc hợp lý (Cứu nạn → Cắt nguồn → Chữa cháy → Dọn cản).", 3000);
  }
  // Người đi cứu nạn: nếu chữa cháy đứng trước thì triển khai đội hình xong (rải vòi xong) mới đi cứu, lăng không trễ;
  // nếu cứu nạn đứng trước thì cứu xong mới quay về việc vòi, vòi rải xong trễ thì lăng phun trễ theo.
  function doiLichNguoiCuuNan(x, khVe, khGoc) {
    const cnX = (S.cuu_nan || []).filter(c => c.xe === x.id && Array.isArray(c.nguoi) && c.nguoi.length);
    cnX.forEach(c => { c._t_som = null; });
    if (!cnX.length || !khVe || !Array.isArray(khVe.lich)) return 0;
    const L_ = khVe.lich, vl = e => (e.viec || "").toLowerCase(), laRai = e => /rải vòi|rải 2 cuộn|rải cuộn/.test(vl(e)), laCN = e => /cứu|nạn|sơ cứu/.test(vl(e));
    const tt = thuTuViecXe(x), iChay = tt.findIndex(g => g.loai_viec === "chay" || g.loai_viec === "chay_vung"), iCN = tt.findIndex(g => g.loai_viec === "nan_nhan");
    const iVC = tt.findIndex(g => g.loai_viec === "vat_can" || g.loai_viec === "cau_dao");
    const chayTruoc = iChay >= 0 && (iCN < 0 || iChay < iCN) && S.tuyen.some(t => t.xe === x.id);
    const vcTruoc = iVC >= 0 && (iCN < 0 || iVC < iCN);
    if (chayTruoc) {
      // ai đi cứu thì xong phần việc ngắn (rải vòi, lấy nước…) mới rảnh
      let tRanh = 0;
      cnX.forEach(c => c.nguoi.map(Number).forEach(so => {
        L_.filter(e => +e.nguoi === so && !laCN(e) && e.den_phut < 59.9).forEach(e => { tRanh = Math.max(tRanh, +e.den_phut || 0); });
      }));
      cnX.forEach(c => { c._t_som = tRanh; });
    }
    // 04/12: nếu xe có việc dọn vật cản / cắt nguồn đứng trước cứu nạn -> người đi dọn vật cản làm xong vật cản rồi mới đi cứu nạn!
    if (vcTruoc) {
      const laVC = e => /tới vật cản|xử lý |cắt cầu dao|khóa van gas|tới cầu dao|tới van gas/.test(vl(e));
      cnX.forEach(c => {
        let tXongVC = c._t_som || 0;
        c.nguoi.map(Number).forEach(so => {
          L_.filter(e => +e.nguoi === so && laVC(e)).forEach(e => { tXongVC = Math.max(tXongVC, +e.den_phut || 0); });
        });
        if (tXongVC > (c._t_som || 0)) c._t_som = tXongVC;
      });
    }
    const ban = {}; // số người -> [bắt đầu, xong] cứu nạn
    cnX.forEach(c => {
      const l = lichCuuNan(c); if (!l) return;
      c.nguoi.map(Number).forEach(so => { const w = ban[so]; ban[so] = w ? [Math.min(w[0], l.t0), Math.max(w[1], l.t3)] : [l.t0, l.t3]; });
    });
    if (chayTruoc) {
      // việc trực lâu dài (trực vòi…) cắt ở lúc đi cứu, cứu xong quay lại trực tiếp
      Object.entries(ban).forEach(([so, [a, b]]) => {
        L_.filter(e => +e.nguoi === +so && !laCN(e) && e.den_phut >= 59.9 && e.tu_phut < b).forEach(e => {
          const sau = Object.assign({}, e, { tu_phut: b + 0.1 });
          if (e.tu_phut < a) { e.den_phut = a; L_.push(sau); } else { e.tu_phut = b + 0.1; }
        });
      });
      return 0;
    }
    const xongRai = () => Math.max(0, ...L_.filter(laRai).map(e => Math.min(+e.den_phut || 0, 59)));
    const raiCu = xongRai();
    Object.entries(ban).forEach(([so, [a, b]]) => {
      let moc = b + 0.1; // bàn giao nạn nhân xong ~6 giây rồi quay lại — giả định
      L_.filter(e => +e.nguoi === +so && !laCN(e)).sort((p, q) => p.tu_phut - q.tu_phut).forEach(e => {
        if (e.den_phut <= a + 1e-6) return; // việc xong trước khi đi cứu: giữ nguyên
        const mai = e.den_phut >= 59.9, dur = Math.max(0, e.den_phut - e.tu_phut);
        if (e.tu_phut < moc) { e.tu_phut = moc; e.den_phut = mai ? Math.max(e.den_phut, moc + 0.05) : moc + dur; }
        if (!mai) moc = Math.max(moc, e.den_phut);
      });
    });
    const tre = xongRai() - raiCu;
    if (tre > 0.01) {
      L_.filter(e => !ban[+e.nguoi] && /phun|hỗ trợ lăng|cầm lăng|trực chạc ba|trông đường vòi/.test(vl(e))).forEach(e => {
        e.tu_phut += tre; if (e.den_phut < 59.9) e.den_phut += tre;
      });
      const daDoi = new Set();
      [khGoc, khVe].forEach(k => (k && k.tuyen || []).forEach(kt => {
        if (daDoi.has(kt)) return; daDoi.add(kt);
        kt.t_trien_khai = (+kt.t_trien_khai || 0) + tre; if (kt.t_phun != null) kt.t_phun += tre;
      }));
    }
    return Math.max(0, tre);
  }
  // 0417k: xe chữa cháy chọn nguồn "bon:<id>" (thẻ xe, vẽ vòi tay, file cũ) mà xe bồn đó chưa có "xe:<id>" trong cap_cho
  // thì coi như bồn cấp cho xe này: thêm vào cap_cho -> có vòi cấp, lịch rải (lichXeBon) và nước (tinhCap) đúng một nguồn.
  // An toàn vì mọi đường BỎ cấp nước (bonCapCho bấm lại, nút bonCap, ✕ ô giao / xoaMon voi_cap, Bỏ hết việc, xóa bồn) đều trả x.nguon = "tec".
  // Chỉ "bon:" — "tram:" do khối xe_tram_bom trong bayXe tự gán nên không đụng. cap_cho chưa là mảng (file cũ) thì dsVoiCapXeBon đã tự lấy theo nguồn.
  // 0417n: Chuẩn hóa 1 nguồn sự thật cho nguồn nước: mặc định xe chữa cháy dùng téc trên xe ("tec");
  // chỉ giữ "bon:"/"tram:" khi xe bồn thật sự có "xe:"+id trong cap_cho, và chỉ giữ "tru" khi có tru_id hợp lệ trong tầm.
  function dongBoNguonBon() {
    S.xe.forEach(x => {
      const m = mauXe(x.mau);
      const ng = String(x.nguon || "tec");
      if (ng.startsWith("bon:") || ng.startsWith("tram:")) {
        const bId = +ng.split(":")[1];
        const bon = (S.thiet_bi || []).find(t => t.id === bId && laXeBon(t));
        const coCap = bon && Array.isArray(bon.cap_cho) && bon.cap_cho.map(String).includes("xe:" + x.id);
        if (!coCap) x.nguon = "tec";
      } else if (ng === "tru") {
        const tr = truCuaXe(x);
        const tamMax = tr && tr.ma === "nguon_nuoc" ? tamLayNuoc(tr) : (KC_NOI_TRU + 20);
        if (!tr || kc([tr.lat, tr.lng], [x.lat, x.lng]) > tamMax) {
          x.nguon = m.khieng_tay ? "" : "tec"; x.tru_id = null;
        }
      }
    });
  }
  // 0422v: Tính tiến độ tổng hợp nhiều đội mở Dải ngăn cháy (co_san === false)
  // Tích phân chiều dài theo thời điểm t_toi của từng đội (đội tới sớm mở trước, đội tới sau cộng dồn tốc độ rút ngắn t_xong).
  let _tienDoBangTam = {};
  function tinhTienDoDuongBang() {
    const kq = {};
    const V_NGUOI_DB = { bang_trang: 1.6, bang_uot: 2.4, dot_chan: 2.0 }; // m/phút/người — giả định
    (S.duong_bang || []).forEach(b => {
      if (!b || !Array.isArray(b.diem) || b.diem.length < 2) return;
      const coGiaoDB = (S.viec_giao || []).some(g => g.loai_viec === "duong_bang" && String(g.viec_id) === String(b.id))
        || (S.nguoi || []).some(n => Array.isArray(n.viec_cs) && n.viec_cs.some(vc => vc.loai === "duong_bang" && String(vc.id) === String(b.id)));
      if (b.co_san !== false && !coGiaoDB) return;
      const Ldb = dai(b.diem);
      const kieu = b.kieu || "bang_trang";
      const vNguoi = V_NGUOI_DB[kieu] || 1.6;
      const dsDoi = [];
      const kcToiBang = p => {
        if (!p || !Array.isArray(p)) return 0;
        let best = Infinity;
        for (let i = 0; i < b.diem.length; i++) {
          const d = kc(p, b.diem[i]);
          if (d < best) best = d;
        }
        return isFinite(best) ? best : 0;
      };
      // 0423v: Hình chiếu 1 điểm lên tuyến đường băng để chia 2 đầu / nhiều phân đoạn theo vị trí thực tế của từng đội
      const hinhChieuDocBang = p => {
        if (!p || !Array.isArray(p) || b.diem.length < 2) return { s: 0, d: Infinity };
        let acc = 0, bestS = 0, bestD = Infinity;
        for (let i = 0; i < b.diem.length - 1; i++) {
          const a = b.diem[i], c = b.diem[i + 1];
          const seg = kc(a, c);
          if (seg <= 1e-6) continue;
          const cosLat = Math.cos(((a[0] + c[0]) * 0.5) * Math.PI / 180);
          const dx = (c[1] - a[1]) * cosLat, dy = c[0] - a[0];
          const px = (p[1] - a[1]) * cosLat, py = p[0] - a[0];
          const f = Math.max(0, Math.min(1, (px * dx + py * dy) / ((dx * dx + dy * dy) || 1e-12)));
          const q = [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f];
          const d = kc(p, q);
          if (d < bestD) { bestD = d; bestS = acc + seg * f; }
          acc += seg;
        }
        return { s: Math.max(0, Math.min(Ldb, bestS)), d: bestD };
      };
      const pDau0 = b.diem[0], pDau1 = b.diem[b.diem.length - 1];
      // 1. Xe chữa cháy & Thiết bị được giao vào đường băng này
      (S.viec_giao || []).filter(g => g.loai_viec === "duong_bang" && String(g.viec_id) === String(b.id)).forEach(g => {
        if (g.loai_xe === "xe") {
          const x = S.xe.find(q => q.id === g.xe_id);
          if (!x) return;
          const m = mauXe(x.mau);
          const kip = x.kip != null ? +x.kip : (m.khieng_tay ? 4 : 6);
          const nCS = Math.max(1, (+x.nguoi || kip || 6) - 2); // trừ Chỉ huy & Lái xe
          const pGoc = [x.lat, x.lng];
          const dDi = kcToiBang(pGoc);
          const tToi = (+x.t_den || 0) + 5 / 60 + dDi / V_DI / 60;
          const hc = hinhChieuDocBang(pGoc);
          dsDoi.push({ loai: "xe", id: x.id, ten: tenNganXeViec("xe", x.id), t_toi: tToi, toc_do: nCS * vNguoi, n_nguoi: nCS, p_goc: pGoc, s_proj: hc.s, d0: kc(pGoc, pDau0), d1: kc(pGoc, pDau1) });
        } else if (g.loai_xe === "tb") {
          const tb = (S.thiet_bi || []).find(q => q.id === g.xe_id);
          if (!tb) return;
          const lXe = _tbLe?.tuXuLy(tb) ? _tbLe.lichXe(tb).find(l => l.g.id === g.id) : null;
          if (_tbLe?.tuXuLy(tb) && !lXe) return;
          const nQuan = tb.ma === "xe_cho_quan" ? kipXeKhac(tb).filter(k => k.vai !== "lai_xe" && k.vai !== "chi_huy").length : 0;
          if (tb.ma === "xe_cho_quan" && !nQuan) return;
          const vTB = nQuan ? nQuan * vNguoi : (tb.ma === "xe_xuc" || tb.ma === "may_xuc") ? 12 : 8;
          const pGoc = lXe?.den || [tb.lat, tb.lng];
          const tToi = lXe ? lXe.toi + (nQuan ? .25 + kcToiBang(pGoc) / V_DI / 60 : 0)
            : (+tb.t_den || 0) + 0.3 + (tb.nhom === "nguoi" ? kcToiBang(pGoc) / V_DI / 60 : 0);
          const hc = hinhChieuDocBang(pGoc);
          dsDoi.push({ loai: "tb", id: tb.id, ten: tenNganXeViec("tb", tb.id), t_toi: tToi, toc_do: vTB, n_nguoi: nQuan, p_goc: pGoc, s_proj: hc.s, d0: kc(pGoc, pDau0), d1: kc(pGoc, pDau1) });
        }
      });
      // 2. PCCC cơ sở / Lực lượng tại chỗ được giao mở đường băng
      (S.nguoi || []).forEach(n => {
        if (!Array.isArray(n.viec_cs)) return;
        if (!n.viec_cs.some(vc => vc.loai === "duong_bang" && String(vc.id) === String(b.id))) return;
        const soNg = Math.max(1, +n.so || 1);
        const pGoc = [n.lat, n.lng];
        const dDi = kcToiBang(pGoc);
        const tToi = 0.3 + dDi / V_DI / 60;
        const hc = hinhChieuDocBang(pGoc);
        dsDoi.push({ loai: "cs", id: n.id, ten: n.ten || "PCCC cơ sở", t_toi: tToi, toc_do: soNg * 1.2, n_nguoi: soNg, p_goc: pGoc, s_proj: hc.s, d0: kc(pGoc, pDau0), d1: kc(pGoc, pDau1) }); // 1,2 m/phút/người — giả định
      });
      dsDoi.sort((a, b2) => a.t_toi - b2.t_toi);
      const tongTocDo = dsDoi.reduce((s, d) => s + d.toc_do, 0);
      if (!dsDoi.length || tongTocDo <= 0) {
        kq[b.id] = { t_bat_dau: null, t_xong: null, chieu_dai_m: Ldb, tong_toc_do: 0, ds_doi: [], phan_doan: [], daMoTai: () => 0, doanDaMoTai: () => [], muiDangMoTai: () => [] };
        return;
      }
      const tBatDau = dsDoi[0].t_toi;
      let daMo = 0, vCur = 0, tXong = tBatDau;
      for (let i = 0; i < dsDoi.length; i++) {
        vCur += dsDoi[i].toc_do;
        const t0 = dsDoi[i].t_toi;
        const t1 = (i + 1 < dsDoi.length) ? dsDoi[i + 1].t_toi : Infinity;
        if (t1 <= t0 + 1e-9) continue;
        const conLai = Math.max(0, Ldb - daMo);
        const dtCan = conLai / vCur;
        if (t0 + dtCan <= t1) {
          tXong = t0 + dtCan;
          daMo = Ldb;
          break;
        }
        daMo += vCur * (t1 - t0);
        tXong = t1;
      }
      // 0423v: Chia phân đoạn hợp lý theo vị trí thực tế của từng đội (1 đội: đầu gần nhất; 2 đội: 2 đầu tiến gặp nhau; 3+ đội: 2 đầu + giữa tỏa 2 phía)
      const phanDoan = [];
      if (dsDoi.length === 1) {
        const d0_ = dsDoi[0];
        const xuoi = d0_.d0 <= d0_.d1;
        phanDoan.push({
          loai: d0_.loai, id: d0_.id, ten: d0_.ten,
          s_bat_dau: xuoi ? 0 : Ldb, s_ket_thuc: xuoi ? Ldb : 0, huong: xuoi ? 1 : -1,
          diem_chi: diemDoc(b.diem, Ldb * 0.5) || pDau0, _doi: d0_,
        });
      } else if (dsDoi.length === 2) {
        const byPos = dsDoi.slice().sort((a, c) => (a.s_proj - c.s_proj) || (a.d0 - c.d0));
        const dA = byPos[0], dB = byPos[1];
        const lenA = Math.max(0, (tXong - dA.t_toi) * dA.toc_do);
        const sGap = Math.max(0, Math.min(Ldb, lenA));
        const sChiA = Math.min(Ldb * 0.28, Math.max(2, sGap * 0.35));
        const sChiB = Math.max(Ldb * 0.72, Math.min(Ldb - 2, sGap + (Ldb - sGap) * 0.65));
        phanDoan.push({
          loai: dA.loai, id: dA.id, ten: dA.ten,
          s_bat_dau: 0, s_ket_thuc: Math.round(sGap * 10) / 10, huong: 1,
          diem_chi: diemDoc(b.diem, sChiA) || pDau0, _doi: dA,
        });
        phanDoan.push({
          loai: dB.loai, id: dB.id, ten: dB.ten,
          s_bat_dau: Ldb, s_ket_thuc: Math.round(sGap * 10) / 10, huong: -1,
          diem_chi: diemDoc(b.diem, sChiB) || pDau1, _doi: dB,
        });
      } else {
        const byPos = dsDoi.slice().sort((a, c) => (a.s_proj - c.s_proj) || (a.d0 - c.d0));
        const contribs = byPos.map(d => Math.max(0.5, (tXong - d.t_toi) * d.toc_do));
        const sumC = contribs.reduce((s, v) => s + v, 0) || 1;
        let curS = 0;
        byPos.forEach((d, idxP) => {
          const w = (contribs[idxP] / sumC) * Ldb;
          const aS = curS, bS = idxP === byPos.length - 1 ? Ldb : Math.min(Ldb, curS + w);
          curS = bS;
          if (idxP === 0) {
            phanDoan.push({ loai: d.loai, id: d.id, ten: d.ten, s_bat_dau: 0, s_ket_thuc: Math.round(bS * 10) / 10, huong: 1, diem_chi: diemDoc(b.diem, Math.min(bS * 0.45, Ldb * 0.25)) || pDau0, _doi: d });
          } else if (idxP === byPos.length - 1) {
            phanDoan.push({ loai: d.loai, id: d.id, ten: d.ten, s_bat_dau: Ldb, s_ket_thuc: Math.round(aS * 10) / 10, huong: -1, diem_chi: diemDoc(b.diem, Math.max(aS + (Ldb - aS) * 0.55, Ldb * 0.75)) || pDau1, _doi: d });
          } else {
            const sMid = Math.max(aS, Math.min(bS, d.s_proj));
            phanDoan.push({ loai: d.loai, id: d.id, ten: d.ten, s_bat_dau: Math.round(sMid * 10) / 10, s_ket_thuc: Math.round(bS * 10) / 10, s_min: aS, s_max: bS, huong: 0, diem_chi: diemDoc(b.diem, (aS + bS) * 0.5) || pDau0, _doi: d });
          }
        });
      }
      const gopDoan = raw => {
        const clean = raw.map(s => [Math.max(0, Math.min(Ldb, s[0])), Math.max(0, Math.min(Ldb, s[1]))]).filter(s => s[1] - s[0] > 0.05).sort((a, c) => a[0] - c[0]);
        const out = [];
        for (let i = 0; i < clean.length; i++) {
          if (!out.length || clean[i][0] > out[out.length - 1][1] + 0.05) out.push(clean[i].slice());
          else out[out.length - 1][1] = Math.max(out[out.length - 1][1], clean[i][1]);
        }
        return out;
      };
      const doanDaMoTai = t => {
        if (t <= tBatDau || Ldb <= 0.1) return [];
        if (t >= tXong - 1e-6) return [[0, Ldb]];
        const raw = [];
        phanDoan.forEach(pd => {
          const d = pd._doi;
          if (!d || t <= d.t_toi) return;
          const len = Math.max(0, (t - d.t_toi) * d.toc_do);
          if (len <= 0.05) return;
          if (pd.huong > 0) raw.push([pd.s_bat_dau, Math.min(Ldb, pd.s_bat_dau + len)]);
          else if (pd.huong < 0) raw.push([Math.max(0, pd.s_bat_dau - len), pd.s_bat_dau]);
          else raw.push([Math.max(0, pd.s_bat_dau - len * 0.5), Math.min(Ldb, pd.s_bat_dau + len * 0.5)]);
        });
        return gopDoan(raw);
      };
      const muiDangMoTai = t => {
        if (t <= tBatDau || t >= tXong - 1e-6 || Ldb <= 0.1) return [];
        const segs = doanDaMoTai(t);
        if (segs.length === 1 && segs[0][0] <= 0.1 && segs[0][1] >= Ldb - 0.1) return [];
        const tips = [];
        segs.forEach(([aM, bM]) => {
          if (aM > 0.25 && aM < Ldb - 0.25) tips.push(aM);
          if (bM > 0.25 && bM < Ldb - 0.25) tips.push(bM);
        });
        return tips;
      };
      const daMoTai = t => doanDaMoTai(t).reduce((s, seg) => s + (seg[1] - seg[0]), 0);
      kq[b.id] = {
        t_bat_dau: Math.round(tBatDau * 100) / 100,
        t_xong: Math.round(tXong * 100) / 100,
        chieu_dai_m: Ldb,
        tong_toc_do: Math.round(tongTocDo * 10) / 10,
        ds_doi: dsDoi,
        phan_doan: phanDoan.map(({ _doi, ...rest }) => rest),
        daMoTai,
        doanDaMoTai,
        muiDangMoTai,
      };
    });
    return kq;
  }
  function tinhTatCa() {
    dongBoNguonBon(); // 0417k
    const tienDoBang = tinhTienDoDuongBang();
    _tienDoBangTam = tienDoBang;
    // 04/12: cứu nạn chỉ lấy người rảnh (không chỉ huy, lái xe, không người đang cầm/phụ lăng) — sửa cả bản cũ đã lưu
    (S.cuu_nan || []).forEach(c => {
      const xC = c.xe != null ? S.xe.find(x => x.id === c.xe) : null;
      if (xC && Array.isArray(c.nguoi) && c.nguoi.length) { const ban = nguoiDangPhun(xC); if (c.nguoi.some(n => ban.has(+n))) c.nguoi = chonNguoiCuuNan(xC, c.nguoi.length); }
    });
    // 04/12: xe có nhiều nạn nhân mà người rảnh đủ 2 tổ (vd bỏ việc chữa cháy -> Số 1–4 rảnh) thì chia tổ làm song song;
    // chỉ chia khi mọi nạn nhân đang cùng 1 tổ máy chọn (không đụng tổ người dùng tự chọn)
    S.xe.forEach(xC => {
      const cnX = (S.cuu_nan || []).filter(c => c.xe === xC.id && Array.isArray(c.nguoi) && c.nguoi.length);
      if (cnX.length < 2) return;
      const k0 = cnX[0].nguoi.map(Number).sort().join(",");
      const can = Math.max(...cnX.map(c => (CACH_CUU[c.cach] || CACH_CUU.khieng).can || 2));
      const ban = nguoiDangPhun(xC), kip = xC.kip != null ? +xC.kip : 6;
      const ranh = [6, 5, 4, 3, 7, 8].filter(v => v <= kip && !ban.has(v));
      const to = []; for (let i = 0; i + can <= ranh.length; i += can) to.push(ranh.slice(i, i + can));
      if (to.length < 2 || !cnX.every(c => c.nguoi.map(Number).sort().join(",") === k0)) return; // đã chia / người dùng tự chọn thì giữ
      cnX.forEach((c, i) => { c.nguoi = to[i % to.length].slice(); });
    });
    const keHoach = {};
    // B3 + C (xe_cho_quan, tieu_doi): tính người bổ sung cho xe chữa cháy thiếu người
    let quanDu = (S.nguoi || []).filter(n => n.loai === "tieu_doi").reduce((s, n) => s + (+n.so || 6), 0);
    if (N) {
      S.xe.forEach(x => {
        const m = mauXe(x.mau);
        const tuXe = S.tuyen.filter(t => t.xe === x.id && t.diem.length >= 2).map(t => {
          const vx_ = t.ra_xuong != null && T.tinhVoiRaXuong ? T.tinhVoiRaXuong({
            L_bo_m: t.L_bo_m != null ? +t.L_bo_m : dai(t.diem) * 0.5,
            L_nuoc_m: t.L_nuoc_m != null ? +t.L_nuoc_m : dai(t.diem) * 0.5,
            v_dong_ms: S.dong_chay ? +S.dong_chay.v_ms : 0
          }) : null;
          const L_ = vx_ && isFinite(vx_.L_tong_m) ? vx_.L_tong_m : dai(t.diem);
          const catA = laCatLangA(t, x);
          return {
            id: t.id, diem: t.diem, n_cuon: T.soCuon(L_, H.he_so_tuyen.gia_tri),
            voi: t.voi || "B51", nhanh: catA ? 2 : +t.nhanh || 1,
            voi_gap: t.doi_hinh === "1b_gap" || x.doi_hinh === "1b_gap",
            n_nhanh: catA ? T.soCuon(dai(duongNhanh(t, 1)), H.he_so_tuyen.gia_tri) : +t.n_nhanh || 2,
            voi_nhanh: catA ? t.voi : t.voi_nhanh,
            dai_nhanh_m: +t.nhanh > 1 && !catA ? Math.max(...Array.from({ length: +t.nhanh }, (_, j) => dai(duongNhanh(t, j)))) : undefined,
          };
        });
        const kipGoc = x.kip != null ? +x.kip : (m.khieng_tay ? 4 : 6);
        // B6: hạ máy bơm khiêng tay từ xe -> kíp bơm đi theo 4 người (Chỉ huy, Trực bơm, Số 1, Số 2 — giữ lại tối thiểu 2 người tại xe gốc)
        const bomHa = !m.khieng_tay && S.xe.some(b => b.thuoc_xe === x.id);
        let kipHieuDung = Math.max(2, kipGoc - (bomHa ? 4 : 0));
        const dhDuKien = x.doi_hinh || x.bay_dh || (tuXe.length >= 2 ? "2a" : tuXe[0] && tuXe[0].nhanh > 1 ? "2b" : "1b");
        const canNguoi = m.khieng_tay ? 4 : (SO_NGUOI_CAN_DH[dhDuKien] || 4);
        let duocBoSung = 0;
        if (!m.khieng_tay && kipHieuDung < canNguoi && quanDu > 0) {
          duocBoSung = Math.min(canNguoi - kipHieuDung, quanDu);
          quanDu -= duocBoSung;
          kipHieuDung += duocBoSung;
        }
        x._bo_sung = duocBoSung;
        x._thieu_nguoi = Math.max(0, canNguoi - kipHieuDung);
        x._tu_chuyen_tru = null;
        const kh = N.keHoachKip({ kip: kipHieuDung, tuyen: tuXe, t_den: +x.t_den || 0, trien_khai: D.trien_khai, vi_tri_xe: [x.lat, x.lng], huong_xe: +x.huong || 0 });
        keHoach[x.id] = DD ? lapDoiHinh(x, kh) : kh;
        // B6: thêm đoạn khiêng máy bơm vào lịch của xe gốc
        if (bomHa) {
          const bXe = S.xe.find(b => b.thuoc_xe === x.id);
          if (bXe && keHoach[x.id]) {
            const dBo = DD ? dai(duongQuaCong([x.lat, x.lng], [bXe.lat, bXe.lng]) || [[x.lat, x.lng], [bXe.lat, bXe.lng]]) : kc([x.lat, x.lng], [bXe.lat, bXe.lng]);
            const t0 = (+x.t_den || 0) + 5 / 60, t1 = t0 + dBo / V_DI / 60 + 0.5;
            keHoach[x.id].lich.push({ nguoi: kipHieuDung + 1, vai: "so_4", viec: "khiêng máy bơm ra nguồn nước", tu_phut: t0, den_phut: t1, tu: [x.lat, x.lng], den: [bXe.lat, bXe.lng] });
          }
        }
        // 04/12 (ní: "phân tích đội hình để xác định đúng người rảnh"): chọn người cứu nạn theo kíp của BÀI ĐỘI HÌNH VỪA TÍNH
        // (không dùng KQ lần trước): người cầm / phụ lăng trong bài này không đi cứu; bài dùng hết người thì báo thiếu
        {
          const khM = keHoach[x.id], lichM = khM && khM.lich;
          if (lichM) {
            const ban = new Set([1, 2]);
            if (S.tuyen.some(t => t.xe === x.id)) lichM.forEach(e => { if (/phun|cầm lăng|hỗ trợ lăng|hỗ trợ cầm lăng|điều khiển lăng/.test((e.viec || "").toLowerCase())) ban.add(+e.nguoi); });
            const kipN = (khM.nguoi || []).map(n => +n.so);
            (S.cuu_nan || []).filter(c => c.xe === x.id && Array.isArray(c.nguoi) && c.nguoi.length).forEach(c => {
              const can = (CACH_CUU[c.cach] || CACH_CUU.khieng).can || 2;
              const ranh = [6, 5, 4, 3, 7, 8].filter(v => kipN.includes(v) && !ban.has(v));
              c._het_nguoi = ranh.length < Math.min(2, can);
              if (c.nguoi.some(n => ban.has(+n) || !kipN.includes(+n)) && ranh.length) c.nguoi = ranh.slice(0, Math.min(2, can));
            });
          }
        }
        doiLichNguoiCuuNan(x, keHoach[x.id], kh);
        // 0422v: Nếu xe mở đường băng trước khi chữa cháy -> dời mốc rải vòi (kh.rai) sang sau t_xong_duong_bang để không rải vòi song song khi cả đội đang mở băng
        if (keHoach[x.id] && keHoach[x.id].t_xong_duong_bang != null && keHoach[x.id].rai) {
          const tXongDB = keHoach[x.id].t_xong_duong_bang;
          const allRai = Object.values(keHoach[x.id].rai).flat();
          const tMinRai = allRai.length ? Math.min(...allRai.map(c => +c.t0 || 0)) : null;
          if (tMinRai != null && tMinRai < tXongDB) {
            const offR = tXongDB - tMinRai;
            Object.values(keHoach[x.id].rai).forEach(arr => arr.forEach(c => { c.t0 += offR; c.t1 += offR; }));
          }
        }
        kh.tuyen.forEach(kt => {
          const tu = S.tuyen.find(t => t.id === kt.id);
          if (tu && !tu.t_tk_tay) {
            const coVoiB = tu.voi === "B51" || (+tu.nhanh > 1 && tu.voi_nhanh === "B51");
            tu.t_trien_khai = coVoiB ? +kt.t_trien_khai.toFixed(3) : +kt.t_trien_khai.toFixed(1);
          }
        });
      });
    }
    const tuyen = S.tuyen.filter(t => t.diem.length >= 2 && S.xe.some(x => x.id === t.xe)).map(t => {
      const rT = Object.assign({ goc: t }, tinhTuyen(t));
      // 0422v: Dời t_phun của các tuyến thuộc xe có mở đường băng đứng trước chữa cháy sang sau t_xong + t_rai_voi
      const khXe = keHoach[t.xe];
      if (khXe && khXe.t_xong_duong_bang != null) {
        const tRai = Math.max(0.3, +t.t_trien_khai || 0.5);
        rT.t_phun = Math.max(rT.t_phun, khXe.t_xong_duong_bang + tRai);
      }
      return rT;
    });
    const cap = {};
    S.xe.forEach(x => { const c = tinhCap(x, tuyen); if (c) cap[x.id] = c; });
    let mp = null;
    const vungHopLe = (S.chay_vung || []).filter(v => v.diem && v.diem.length >= 3);
    if (S.chay || vungHopLe.length) {
      const c = S.chay ? coSo(S.chay.co_so) : D.co_so[0];
      const cfgV0 = vungHopLe.length && T.CHAY_VUNG_LOAI ? (T.CHAY_VUNG_LOAI[vungHopLe[0].loai] || T.CHAY_VUNG_LOAI.rung_duoi_tan_nhanh) : null;
      const vlan = S.chay ? (S.chay.v_chon === "tay" ? +S.chay.v_tay : (S.chay.v_chon === "min" ? c.v[0] : c.v[1])) : (cfgV0 ? cfgV0.v_m_phut : 2.5);
      const coLangGia = tuyen.some(t => t.l.loai === "lang_gia");
      const muc = [], pt = [];
      const ds = dsDam(), L_ = luoiDi();
      const lanDamThem = S.chay ? ketQuaChayLanThuyen().su_kien.filter(sk => !ds.some(d => String(d.thuyen_id) === String(sk.id))) : [];
      const vungIdx = {};
      const offsetVung = ds.length + lanDamThem.length;
      vungHopLe.forEach((v, vi) => { vungIdx[v.id] = offsetVung + vi; });
      const damGanVung = p => {
        if (!vungHopLe.length || !T.kcDenMepVung) return { idx: 0, p: [0, 0] };
        let best = { idx: offsetVung, d: Infinity, p: vungHopLe[0].diem[0] };
        vungHopLe.forEach((v, vi) => {
          const kv = T.kcDenMepVung(p, v.diem);
          if (kv.diem_gan && kv.d < best.d) best = { idx: offsetVung + vi, d: kv.d, p: kv.diem_gan };
        });
        return best;
      };
      tuyen.forEach(t => { t.dam = ds.length ? damGan(t.dauN[0]) : damGanVung(t.dauN[0]).idx; t.thay_lua = []; t.tia_chan = []; });
      tuyen.forEach((t, i) => t.Qn.forEach((q, j) => {
        muc.push(i);
        const dj = t.dauN[j] || t.dau;
        const phaA = t.phaCatA, laLangA = phaA && j === 1, tamPhun = t.Rn?.[j] ?? t.R;
        const pMuc = phaA ? t.dauN[1] : dj;
        // S4 + 0422p (L2): Nếu tuyến có viec_chay_id (đám điểm hoặc "vung:ID") thì mô phỏng đúng mục tiêu đó
        const vcStr = t.goc.viec_chay_id != null ? String(t.goc.viec_chay_id) : "";
        const damVungChiDinh = vcStr.startsWith("vung:") && vungIdx[+vcStr.slice(5)] != null ? vungIdx[+vcStr.slice(5)] : -1;
        const damChiDinh = damVungChiDinh >= 0 ? damVungChiDinh : ((ds.length && t.goc.viec_chay_id != null) ? ds.findIndex(d => (d.k === 0 ? 0 : d.id) === t.goc.viec_chay_id) : -1);
        const gVung = damGanVung(pMuc);
        const damJ = damChiDinh >= 0 ? damChiDinh : (ds.length ? damGan(pMuc) : gVung.idx);
        if (j === 0) t.dam = damJ;
        const laDamVung = damJ >= offsetVung;
        const dk = !laDamVung ? ds[damJ] : null;
        const F = dk ? [dk.lat, dk.lng] : gVung.p;
        const nhaC = nhaChuaDiem(F);
        // G1: lăng phải thấy lửa (không cắt nhà/rào chặn của luoiDi; nhà chứa lửa coi như thông)
        const thay = laDamVung || !DD || !L_ ? true : DD.nhinThayLua(L_, dj, F, nhaC);
        const chanP = !thay && DD && L_ ? DD.tiaChanTai(L_, dj, F, nhaC) : null;
        t.thay_lua.push(thay);
        t.tia_chan.push(chanP);
        const kiemToiK = (k2, Lc, dm, pos) => {
          const p = (Array.isArray(pos) && pos.length >= 2) ? pos : dj;
          if (dm && dm.diem_vung && T.kcDenMepVung) return T.kcDenMepVung(p, dm.diem_vung).d <= tamPhun;
          const dk2 = ds[k2];
          let F2 = dk2 ? [dk2.lat, dk2.lng] : null;
          if (!F2 && k2 >= ds.length && k2 < offsetVung) {
            const skLan = lanDamThem[k2 - ds.length];
            const thLan = skLan ? (S.thuyen || []).find(q => String(q.id) === String(skLan.id)) : null;
            if (thLan) F2 = [thLan.lat, thLan.lng];
          }
          if (!F2 && dk) F2 = [dk.lat, dk.lng];
          if (!F2) return false;
          if (!(Lc > 0 && kc(p, F2) - Lc <= tamPhun)) return false;
          if (!DD || !L_) return true;
          const nC2 = nhaChuaDiem(F2), dF = kc(p, F2);
          const mep = dF > Lc + 0.5 ? diem(F2[0], F2[1], Math.min(Lc, dF - 0.5), huong(F2, p)) : F2;
          return DD.nhinThayLua(L_, p, mep, nC2);
        };
        // 04/12 (ní): Nếu tia nước đi qua cổng đang bị vật cản khóa/chắn (vd cửa cuốn khóa) -> lăng phải CHỜ đội phá xong vật cản trên cổng rồi mới phun tới lửa!
        let tPhunThuc = Math.max(t.t_phun, _tbLe?.gioLapTaiMuc("voi", t.goc.id) || 0);
        if (!phaA || laLangA) t.t_phun = tPhunThuc;
        if (thay && (!phaA || laLangA)) {
          (S.vat_can || []).forEach(vc => {
            if (!vc.tren || !String(vc.tren).startsWith("cong:") || vc.de_nguyen || vc.xu_ly == null) return;
            const pVc = [vc.lat, vc.lng];
            if (kc(dj, pVc) + kc(pVc, F) > kc(dj, F) + 6) return; // tia nước không đi qua cổng này
            const oVc = VAT_CAN[vc.loai] || VAT_CAN.vat_lieu, tdVc = oVc.t || T_DON;
            let tXongVc = 0;
            if (String(vc.xu_ly).startsWith("tb:")) {
              const tbXL = (S.thiet_bi || []).find(q => q.id === +String(vc.xu_ly).slice(3));
              tXongVc = (tbXL ? (+tbXL.t_den || 0.5) : 0.5) + 0.3 + tdVc;
            } else {
              const xXL = S.xe.find(q => q.id === +vc.xu_ly);
              const khXL = xXL && keHoach[xXL.id];
              const lichVc = khXL && khXL.lich ? khXL.lich.filter(e => /xử lý /.test((e.viec || "").toLowerCase())) : [];
              tXongVc = lichVc.length ? Math.max(...lichVc.map(e => +e.den_phut || 0)) : ((xXL ? (+xXL.t_den || 0.5) : 0.5) + 0.3 + tdVc);
            }
            if (tXongVc > tPhunThuc) { tPhunThuc = tXongVc; t.t_phun = Math.max(t.t_phun, tXongVc); t.cho_cat = t.cho_cat || ("phá " + oVc.ten.toLowerCase()); }
          });
        }
        const xGoc = S.xe.find(x => x.id === t.goc.xe);
        const gocVoiJ = t.k > 1
          ? ((t.goc.nhanh_diem && t.goc.nhanh_diem[j] && t.goc.nhanh_diem[j][0]) || t.dau)
          : (xGoc ? hongBom(xGoc) : (t.goc.diem && t.goc.diem[0]) || dj);
        // 0427cl16: bơm khiêng tay do xe chữa cháy cấp -> lăng của bơm lấy thẳng nước téc xe đó, phun sau khi nối vòi A xong
        const xeCapJ = xGoc ? xeCapBomKT(xGoc) : null, capJ = xeCapJ ? cap[xGoc.id] : null;
        if (capJ && capJ.t_bat > tPhunThuc) {
          tPhunThuc = capJ.t_bat;
          if (!phaA || laLangA) t.t_phun = Math.max(t.t_phun, capJ.t_bat);
        }
        // 0427s34 (JOB-SUA-34): Gắn mốc đổi đội hình giữa chừng (x.doi_dh) vào tuyến của xe/bơm
        const mocDoiJ = (!phaA && xGoc && typeof _doiDH !== "undefined" && _doiDH && Array.isArray(xGoc.doi_dh) && xGoc.doi_dh.length)
          ? _doiDH.chuanHoaDoiDH(xGoc, "xe").map(m => ({
            t0: m.t0, t1: m.t1,
            Q: j < m.so_lang ? +(m.Q / Math.max(1, Math.min(t.k, m.so_lang))).toFixed(2) : 0,
            so_lang: m.so_lang, dh: m.dh, kieu: m.kieu, cau_ho: m.cau_ho, xe: xGoc.id
          }))
          : null;
        pt.push({ dam: damJ, tuyen_id: t.goc.id, nhanh_idx: j,
          xe: xeCapJ ? xeCapJ.id : t.goc.xe, Q: phaA && !laLangA ? 0 : q, n: 0, V_cuon: 0, t_phun: tPhunThuc,
          ...(phaA ? { pha_cat_a: { ...phaA, langA: laLangA, Q: q } } : {}),
          ...(t.goc.tren_xe ? { tren_xe: true, tu_noi_voi: false } : {}),
          ...(mocDoiJ && mocDoiJ.length ? { doi_dh: mocDoiJ } : {}),
          dau: dj, goc_voi: gocVoiJ,
          n_cuon: laLangA ? phaA.nA : t.k > 1 ? Math.max(1, +t.goc.n_nhanh || 2) : Math.max(1, t.n || 1),
          he_so_tuyen: H.he_so_tuyen.gia_tri, chieu_dai_cuon: 20,
          // 0423u: Tách tầm phun tới lửa (tam_phun_m = t.R) với bán kính dập cục bộ thực tế của 1 đầu lăng (r_dap_m ~ 7-10 m, không lấy cả t.R=21-35 m khiến xịt 1 phát tắt cả vùng)
          r_chan_m: (t.l && t.l.loai === "lang_gia") ? 10 : ((phaA ? laLangA : t.l?.d >= 19) ? 8.5 : 7),
          r_dap_m: (t.l && t.l.loai === "lang_gia") ? 10 : ((phaA ? laLangA : t.l?.d >= 19) ? 8.5 : 7),
          tam_phun_m: Math.max((T.CHAY_VUNG_HANG && T.CHAY_VUNG_HANG.tam_chan_lang_m) || 15, tamPhun || 15),
          V_them: (j === 0 ? t.n * t.v.the_tich_l : 0) + (phaA ? (laLangA ? phaA.nA * t.v.the_tich_l : 0) : (t.k > 1 ? +t.goc.n_nhanh * t.vb.the_tich_l : 0)),
          toi_lua: (Lc, dm) => kiemToiK(damJ, Lc, dm),
          toi_lua_k: kiemToiK,
          khong_dap: !laDamVung && loaiDam(damJ) === "long" && t.l.loai !== "bot" && !(xGoc && xGoc.chat_bot), // nước vào xăng dầu chỉ làm mát; bọt từ xe (0427cl11) hay LPB-600 thì dập được
        });
      }));
      const tTruocChay = S.chay && S.chay.t_truoc != null ? Math.max(0, +S.chay.t_truoc) : (S.chay ? 8 : 0); // mặc định phát hiện muộn 8 phút — giả định
      const damVungList = vungHopLe.map(v => {
        const cfgV = (T.CHAY_VUNG_LOAI && T.CHAY_VUNG_LOAI[v.loai]) || { v_m_phut: 2.5, I: 0.15, h_t: 5, bang_min_m: 8 };
        // 0422j: Tổ người dập rừng (PCCC cơ sở / Dân phòng giao vào cháy vùng) tạo điểm chặn sống dọc viền lửa
        const toDap = [];
        const rNguoi = (T.CHAY_VUNG_HANG && T.CHAY_VUNG_HANG.tam_chan_nguoi_m) || 10;
        (S.nguoi || []).forEach(n => {
          if (Array.isArray(n.viec_cs) && n.viec_cs.some(vc => vc.loai === "chay_vung" && String(vc.id) === String(v.id))) {
            const kv = T.kcDenMepVung ? T.kcDenMepVung([n.lat, n.lng], v.diem) : null;
            if (kv && kv.diem_gan) toDap.push({ p: kv.diem_gan, r_m: rNguoi, t_bat: 0.5 });
          }
        });
        (S.viec_giao || []).filter(g => g.loai_viec === "chay_vung" && String(g.viec_id) === String(v.id) && g.loai_xe === "tb").forEach(g => {
          const tb = (S.thiet_bi || []).find(q => q.id === g.xe_id);
          if (!tb) return;
          if (tb.ma === "xe_cho_quan") {
            const l = _tbLe?.lichXe(tb).find(q => q.g.id === g.id);
            if (l && kipXeKhac(tb).some(k => k.vai !== "lai_xe" && k.vai !== "chi_huy")) {
              toDap.push({ p: l.pD, r_m: rNguoi + 2, t_bat: l.toi + .25 + kc(l.den, l.pD) / V_DI / 60 });
            }
            return;
          }
          const kv = T.kcDenMepVung ? T.kcDenMepVung([tb.lat, tb.lng], v.diem) : null;
          if (kv && kv.diem_gan) toDap.push({ p: kv.diem_gan, r_m: rNguoi + 2, t_bat: (+tb.t_den || 0) + 0.5 });
        });
        const dsBangVung = (S.duong_bang || []).map(b => {
          if (b.co_san !== false) return b;
          const tdB = tienDoBang[b.id];
          const tHL = (tdB && tdB.t_xong != null && isFinite(tdB.t_xong))
            ? tdB.t_xong // 0423t: chặn lửa lũy tiến theo đoạn đã mở [0 -> daMoTai(t)]; chưa giao lực lượng => Infinity (không chặn)
            : Infinity;
          return Object.assign({}, b, {
            kieu: b.kieu || "bang_trang",
            t_bat_dau: tdB ? tdB.t_bat_dau : null,
            t_xong: tdB ? tdB.t_xong : null,
            t_hieu_luc: tHL,
            chieu_dai_m: tdB ? tdB.chieu_dai_m : dai(b.diem),
            da_mo_tai: tdB && typeof tdB.daMoTai === "function" ? tdB.daMoTai : null,
            doan_da_mo_tai: tdB && typeof tdB.doanDaMoTai === "function" ? tdB.doanDaMoTai : null,
          });
        });
        return { kieu: "vung", vung_id: v.id, diem: v.diem, v: cfgV.v_m_phut, I: cfgV.I, h_t: cfgV.h_t, huong_gio: +v.huong_gio || 0, v_gio_ms: +v.v_gio_ms || 0, duong_bang: dsBangVung, bang_min_m: cfgV.bang_min_m, to_dap: toDap, t_truoc: 0 };
      });
      // 0422w: Cháy thuyền/ghe trên mặt nước giới hạn bán kính cháy theo chiều dài thân thuyền (~0,52 × dài thuyền, giả định); chỉ cháy lan sang thuyền khác qua ketQuaChayLanThuyen()
      const gioiHanLuaThuyen = (d, thIdOpt) => {
        const thId = thIdOpt != null ? thIdOpt : (d && d.thuyen_id != null ? d.thuyen_id : null);
        const laTh = thId != null || (d && (loaiDam(d.k) === "thuyen" || d.co_so === "chay_thuyen"));
        if (!laTh || !T.CHAY_THUYEN_CO) return null;
        const thObj = thId != null ? (S.thuyen || []).find(t => String(t.id) === String(thId)) : null;
        const coKey = (thObj && thObj.co) || (d && d.co_thuyen) || (S.chay && S.chay.co_thuyen) || "thuyen_may";
        const coTh = T.CHAY_THUYEN_CO[coKey] || T.CHAY_THUYEN_CO.thuyen_may || { dai_m: 7.5 };
        return +(Math.max(2.2, (+coTh.dai_m || 7.5) * 0.52)).toFixed(2);
      };
      const damTatCa = ds.map(d => {
        const LmaxTh = gioiHanLuaThuyen(d);
        return { v: vlan, I: S.chay.I_chon === "tay" ? +S.chay.I_tay : (loaiDam(d.k) === "long" ? LOAI_CHAY.long.I_bot : loaiDam(d.k) === "thuyen" && T.CHAY_THUYEN_HANG ? T.CHAY_THUYEN_HANG.I_mac_dinh : c.I), goc: +d.goc || 360, tam: [d.lat, d.lng], t_truoc: d.t_truoc != null ? Math.max(0, +d.t_truoc) : tTruocChay, ...(LmaxTh != null ? { L_max: LmaxTh } : {}) };
      })
        .concat(lanDamThem.map(sk => {
          const LmaxTh = gioiHanLuaThuyen(null, sk.id);
          const thSk = (S.thuyen || []).find(q => String(q.id) === String(sk.id));
          return { v: vlan, I: T.CHAY_THUYEN_HANG ? T.CHAY_THUYEN_HANG.I_mac_dinh : 0.15, goc: 360, ...(thSk ? { tam: [thSk.lat, thSk.lng] } : {}), t_truoc: 0, t_bat_dau: sk.t_phut, thuyen_id: sk.id, ...(LmaxTh != null ? { L_max: LmaxTh } : {}) };
        }))
        .concat(damVungList);
      const LmaxChay0 = S.chay ? gioiHanLuaThuyen(Object.assign({ k: 0 }, S.chay)) : null;
      const buildPa = (extraCap) => ({
        tu_chuyen_dam: damTatCa.length >= 2,
        // 0423c: giữ vị trí đứng chuyển mũi trên bờ nếu rơi xuống mặt nước (vd thuyền cháy trên sông)
        duong_co_dong_noc: (tu, den) => {
          if (kc(tu, den) <= 1.5) return [tu, den];
          const ds = duongQuaCong(tu, den, true);
          if (!ds?.length) return null;
          const d = dai(ds);
          for (let s = 0; s <= d; s += 2) {
            const p = diemDoc(ds, s);
            if (diemTrongNuocApp(p) || nhaChuaDiem(p)) return null;
          }
          return ds;
        },
        ep_vi_tri_bo: (p, goc, tamMoi) => {
          if (!p || !diemTrongNuocApp(p)) return p;
          const ref = (goc && !diemTrongNuocApp(goc)) ? goc : null;
          let pBo = (ref && tamMoi && typeof mepBoCungPhia === "function") ? mepBoCungPhia(ref, tamMoi) : null;
          if (!pBo || diemTrongNuocApp(pBo)) pBo = epLenBo(p, ref || tamMoi).p;
          return pBo || p;
        },
        // 0417j: dập tắt = khống chế (từng đám) + 2,0' (giả định, MOC_DAU_KB) -> moPhong thôi phun, không trừ nước sau mốc đó
        t_dap_tat_sau_kc: MOC_DAU_KB.t_dap_tat_sau_kc_phut,
        chay: S.chay ? { v: vlan, I: S.chay.I_chon === "tay" ? +S.chay.I_tay : c.I, goc: +S.chay.goc, tam: [S.chay.lat, S.chay.lng], t_truoc: tTruocChay, ...(LmaxChay0 != null ? { L_max: LmaxChay0 } : {}) } : damVungList[0],
        dam: damTatCa,
        hang: { h_t: coLangGia ? H.h_t_lang_gia.gia_tri : H.h_t_cam_tay.gia_tri, he_so_10_phut: H.he_so_10_phut.gia_tri },
        xe: S.xe.map(x => {
          const m = mauXe(x.mau);
          const tr = x.nguon === "tru" ? truCuaXe(x) : null;
          const tamMax = tr && tr.ma === "nguon_nuoc" ? tamLayNuoc(tr) : (KC_NOI_TRU + 20);
          const coTruHopLe = !!(tr && kc([tr.lat, tr.lng], [x.lat, x.lng]) <= tamMax && (tr.ma !== "may_bom_noi" || isFinite(tSanSangTB(tr))));
          let tTruXong;
          if (coTruHopLe) {
            if (tr.ma === "nguon_nuoc") {
              tTruXong = (+x.t_den || 0) + T_HUT / 60; // 2 ống hút + giỏ lọc + mồi bơm (~30 s, giả định)
              tTruXong = Math.max(tTruXong, _tbLe?.gioLapTaiMuc("hut", x.id) || 0);
            } else {
              const kh = keHoach[x.id], evT = kh && kh.lich.find(e => /trụ/.test(e.viec) && e.duong);
              tTruXong = evT ? evT.den_phut : ((+x.t_den || 0) + 0.7);
              if (tr.ma === "may_bom_noi") tTruXong = Math.max(tTruXong, tSanSangTB(tr) + 0.5);
            }
          }
          const coAoHo = !!(m.khieng_tay && x.nguon === "ao_ho");
          const coNguonNgoai = coTruHopLe || coAoHo;
          return { id: x.id, tec_l: m.tec_l, nguon_ngoai: coNguonNgoai, t_nguon_ngoai: coTruHopLe ? tTruXong : (coAoHo ? ((+x.t_den || 0) + 0.5) : undefined) };
        }).concat(Object.values(cap).filter(c => c.bon).map(c => ({ id: c.tu.id, tec_l: c.V, nguon_ngoai: !!c.tru, t_nguon_ngoai: c.tru && c.tru_xong != null ? c.tru_xong : undefined }))
          .filter((b, i, a) => a.findIndex(q => q.id === b.id) === i)) // 0417n: mặc định dùng téc xe; chỉ vô hạn sau khi vòi trụ rải xong!
          .concat((S.thiet_bi || []).filter(t => (t.nhom === "xe" && laXuong(t) && t.co_bom_chua_chay && typeof lichKipXuong === "function" && lichKipXuong(t)) || (t.ma === "may_bom_noi" && bomNoiTrenNuoc(t) && ((t.che_do_bom === "cap_xuong" && t.cap_xuong_id != null) || (t.che_do_bom === "chua_chay_bo" && t.nguoi_bom_tu)))).map(t => ({ id: "tb_" + t.id, tec_l: 0, nguon_ngoai: true }))).concat(thangPa().xe),
        tuyen: pt.concat((S.thiet_bi || []).filter(t => t.nhom === "xe" && laXuong(t) && t.co_bom_chua_chay && T.CHAY_THUYEN_HANG).map(t => {
          const lkXuB = typeof lichKipXuong === "function" ? lichKipXuong(t) : null;
          if (!lkXuB) return null;
          const dGan = ds.slice().sort((a, b) => kc([t.lat, t.lng], [a.lat, a.lng]) - kc([t.lat, t.lng], [b.lat, b.lng]))[0];
          if (!dGan || kc([t.lat, t.lng], [dGan.lat, dGan.lng]) > T.CHAY_THUYEN_HANG.xuong_bom_tam_phun_m) return null;
          return { xe: "tb_" + t.id, Q: T.CHAY_THUYEN_HANG.xuong_bom_Q_ls, n: 0, V_cuon: 0, t_phun: lkXuB.tLenXuong + 0.2, dam: dGan.k, toi_lua: () => true, toi_lua_k: () => true, khong_dap: false };
        }).filter(Boolean)).concat((S.thiet_bi || []).filter(t => t.ma === "may_bom_noi" && bomNoiTrenNuoc(t) && (t.che_do_bom === "cap_xuong" || t.che_do_bom === "chua_chay_bo")).flatMap(t => {
          if (t.che_do_bom === "cap_xuong") {
            const xuC = (S.thiet_bi || []).find(q => q.id === t.cap_xuong_id && laXuong(q));
            const lkX = xuC && typeof lichKipXuong === "function" ? lichKipXuong(xuC) : null;
            if (!xuC || !lkX) return [];
            const dGan = ds.slice().sort((a, b) => kc([xuC.lat, xuC.lng], [a.lat, a.lng]) - kc([xuC.lat, xuC.lng], [b.lat, b.lng]))[0];
            if (!dGan || kc([xuC.lat, xuC.lng], [dGan.lat, dGan.lng]) > 21) return [];
            return [{ xe: "tb_" + t.id, Q: 7.4, n: 0, V_cuon: 0, t_phun: Math.max(tSanSangTB(t), lkX.tLenXuong + 0.2), dam: dGan.k, toi_lua: () => true, toi_lua_k: () => true, khong_dap: false }];
          }
          if (!t.nguoi_bom_tu) return [];
          const tSS = tSanSangTB(t), lg = isFinite(tSS) ? langBomNoi(t, tSS) : null;
          if (!lg || !lg.ok) return [];
          // 0427s34: Tuyến bơm nổi theo đội hình đã chọn (chặn công suất bơm nổi + hỗ trợ nhiều lăng & mốc đổi đội hình)
          if (typeof _doiDH !== "undefined" && _doiDH) return _doiDH.tuyenBomNoiPa(t, tSS, lg);
          return [{ xe: "tb_" + t.id, Q: 7.4, n: 0, V_cuon: 0, t_phun: tSS + lg.tRai, dam: lg.dam.k, toi_lua: () => true, toi_lua_k: () => true, khong_dap: false }];
        }).filter(Boolean)).concat(thangPa().tuyen),
        cap: Object.entries(cap).filter(([den]) => !xeCapBomKT(S.xe.find(v => String(v.id) === String(den)))).map(([den, c]) => ({ tu: c.tu.id, den: +den, Q: c.xa ? 0 : c.Q, t_bat: c.t_bat, n: c.n, V_cuon: c.v.the_tich_l })).concat(extraCap || []),
        // 0417j: chỉ bình CÓ NGƯỜI CẦM và thật sự phun (lichBinh); t_bat = lúc người tới chỗ phun + rút chốt, t_het = t_bat + t_phun_s.
        // Bình không ai cầm / bình mang từ xe-kho đặt ngoài tầm phun -> không tính dập. (KQ cũ chỉ ảnh hưởng chuỗi có việc họng VT / dập cháy đứng trước bình)
        binh: (S.thiet_bi || []).filter(laBinhCC).map(tb => {
          const cfg = TAC_DUNG_TB[tb.ma]; if (!cfg) return null;
          const lb = lichBinh(tb); if (!lb || !lb.phun) return null;
          return { dam: lb.dam, t_bat: lb.tPhun, t_het: lb.tHet, L_max: cfg.L_max_m, dien_ok: !!cfg.dien_ok };
        }).filter(Boolean),
      });
      let pa = buildPa([]);
      // Mọi nhánh của bài dùng cùng mốc sẵn sàng sau khi kiểm nguồn và lối tiếp cận.
      pt.forEach(tu => {
        if (tu.pha_cat_a) tu.t_phun = tuyen.find(t => t.goc.id === tu.tuyen_id).t_phun;
      });
      mp = T.moPhong(pa, 60, 0.5);
      lapLichCatLangA(mp.su_kien_doi_dh, tuyen, keHoach);
      // 04/12 (ní): tuyệt đối KHÔNG tự chuyển sang lấy nước trụ khi người dùng chưa giao trụ (bỏ hẳn x._tu_chuyen_tru tự động)!
      mp.pa = pa; mp.v = vlan; mp.muc = muc; mp.vung_idx = vungIdx;
    }
    return { tuyen, cap, mp, keHoach, tien_do_bang: tienDoBang };
  }
  // ---- Đội hình người theo giáo trình "Huấn luyện đội hình chữa cháy" (tài liệu nội bộ, chỉ đọc trên máy; ở đây chỉ dựng THỨ TỰ
  // động tác bằng lời của mình, không chép chữ, không lấy số của đơn vị). Các bài dùng: I lăng giá di động, III 1 lăng B vòi cuộn,
  // IV 1 lăng B vòi gấp, V 1 lăng A có ống hút, VI.3 lăng A phát triển 2 lăng B, VII 2 lăng B, VIII 2 lăng A, XIII truyền nước vào xitec.
  // Nếp chung của giáo trình: mỗi số xách cuộn của mình chạy theo đường vòi; số rải phía lửa "quay về hướng xe rải vòi"; số rải từ xe
  // "đứng cạnh xe hướng lên mặt lửa rải 2 cuộn nối sẵn, để đầu nối đơn cho lái xe"; thiếu cuộn thì về xe lấy rải bù; số 4 cùng lái xe
  // làm ống hút (không có nguồn hút thì số 4 rải vòi A từ trụ về xe); lái xe lắp vòi vào họng ra của bơm, điều khiển bơm theo lệnh TT.
  // Tổng thời gian rải vẫn co giãn theo keHoachKip (số có nguồn URFU tr.20); tốc độ dưới đây chỉ để chia nhịp — giả định.
  const V_CHAY = 2.5, V_RAI = 2.0, V_GAP = 3.0, T_LAY = 6, T_NOI = 4, T_HUT = 30; // m/s, m/s, m/s, giây, giây, giây
  const DOI_HINH = {
    "1b": "1 lăng B vòi cuộn", "1b_gap": "1 lăng B vòi gấp", "1a": "1 lăng A", "lang_gia": "Lăng giá di động", "lang_gia_xe": "Lăng giá nóc xe",
    "2b": "2 lăng B (ba chạc)", "a_2b": "Lăng A cắt thành 2 lăng B", "2a": "2 đường lăng A", "rulo": "Lăng Ru-lô", "bot": "Phun bọt LPB-600",
    "truyen": "Truyền nước vào xitec",
  };
  const MO_TA_DH = {
    "1b": "vòi B từ xe tới lăng", "1b_gap": "vòi gấp, kéo cả đường lên một lần", "1a": "vòi A, ba chạc ~20 m trước lửa, 1 lăng A",
    "2b": "vòi A tới ba chạc, 2 nhánh × 2 cuộn B", "a_2b": "Phun 1 lăng A. Khi đám cháy được khống chế, thu A rồi triển khai 2 lăng B từ ba chạc.", "2a": "2 đường vòi A, 2 lăng A hai bên",
    "lang_gia": "đám cháy lớn ngoài trời, cần nước liên tục", "lang_gia_xe": "phun thẳng từ nóc xe, 0 cuộn vòi đất, triển khai 0,5' (giả định)",
    "rulo": "vòi Ru-lô 30 m, cháy xe cộ, cột điện", "bot": "Ezectơ + lăng bọt, cháy xăng dầu",
  };
  // ---- Loại đám cháy (Claude 30/11/2026; người dùng: "cháy điện, cháy xăng, cháy đồ thì sao") ----
  // Theo giáo trình đội hình: chất lỏng cháy -> bài X phun bọt; phương tiện cơ giới, cột điện -> bài II lăng Ru-lô.
  // Cắt điện / khóa van trước khi phun dập: nguyên tắc chung (chờ đối chiếu giáo trình chiến thuật); thời gian T_CAT_NGUON là giả định.
  // Cường độ bọt bội số trung bình cho chất lỏng tràn 0,05 l/(s·m²) (Справочник РТП qua fireman.club, bảng cường độ bọt).
  const LOAI_CHAY = {
    ran: { ten: "Chất rắn", phu: "đồ đạc, gỗ, giấy, vải", i: "🔥", ghi: "Dập bằng nước (lăng B, lăng A)." },
    long: { ten: "Xăng dầu", phu: "chất lỏng cháy", i: "🛢", ghi: "Phun bọt (bài X). Nước phun vào chỉ làm mát, không tính là dập.", I_bot: 0.05 },
    dien: { ten: "Điện", phu: "thiết bị đang có điện", i: "⚡", ghi: "Phải cắt điện trước (điện lực phối hợp); lăng chỉ phun sau khi cắt điện.", cho: "cắt điện" },
    khi: { ten: "Khí đốt", phu: "bình gas, đường ống", i: "💨", ghi: "Khóa van cắt nguồn khí trước; trong lúc chờ chỉ làm mát bình, xung quanh.", cho: "khóa van" },
    xe: { ten: "Xe cộ", phu: "ô tô, xe máy cháy", i: "🚗", ghi: "Đám cháy nhỏ, cần nhanh: lăng Ru-lô (bài II)." },
    thuyen: { ten: "Thuyền / ghe", phu: "cháy thuyền trên sông, bến", i: "🚤", ghi: "Dập từ bờ (khi trong tầm phun lăng) hoặc dùng xuồng chở máy bơm hút nước sông tại chỗ. Cường độ phun 0,15 l/(s·m²) giả định (NFPA 303 không định mức cố định)." },
  };
  const T_CAT_NGUON = 3; // phút sau khi xe đầu tới mới cắt được điện / khóa được van — giả định
  const loaiDam = k => { const d = k === 0 ? S.chay : (S.chay_them || [])[k - 1]; return (d && d.loai_chay) || (S.chay && S.chay.loai_chay) || "ran"; };
  // Cầu dao / tủ điện (cháy điện), van khóa gas (cháy khí) — người dùng đặt ở bước 2 (30/11/2026: "không thấy chỗ để cầu dao").
  // Có đặt thì 1 chiến sĩ của xe tới sớm nhất chạy bộ tới cắt: phút cắt = xe tới + xuống xe + quãng chạy ÷ 1,5 m/s + 0,5 phút thao tác (giả định).
  // Chưa đặt thì dùng mặc định T_CAT_NGUON sau xe đầu (giả định).
  const T_THAO_CAT = 0.5;
  const loaiCatCan = () => { const ds = dsDam(); return ds.some(d => loaiDam(d.k) === "dien") ? "dien" : ds.some(d => loaiDam(d.k) === "khi") ? "gas" : null; };
  function catNguon() { // {x: xe cắt, tb: xe/người điện lực cắt, cd: cầu dao, t: phút cắt xong} hoặc null
    const lo = loaiCatCan(), cds = (S.cau_dao || []).filter(c => !lo || c.loai === lo);
    if (!lo || !cds.length) return null;
    // 04/12: ưu tiên đơn vị được giao trực tiếp trong S.viec_giao (loai_viec === "cau_dao")
    const dsGiaoCD = (S.viec_giao || []).filter(g => g.loai_viec === "cau_dao");
    if (dsGiaoCD.length) {
      let bestG = null;
      dsGiaoCD.forEach(g => {
        const cd = cds.find(c => String(c.id) === String(g.viec_id));
        const obj = g.loai_xe === "xe" ? S.xe.find(v => v.id === g.xe_id) : (S.thiet_bi || []).find(v => v.id === g.xe_id);
        if (!cd || !obj) return;
        if (_tbLe?.tuXuLy(obj)) {
          const l = _tbLe.lichXe(obj).find(q => q.g.id === g.id);
          if (l && (!bestG || l.tXong < bestG.t)) bestG = { x: null, tb: obj, cd, t: l.tXong, t0: l.toi };
          return;
        }
        const d_ = DD ? dai(duongQuaCong([obj.lat, obj.lng], [cd.lat, cd.lng]) || [[obj.lat, obj.lng], [cd.lat, cd.lng]]) : kc([obj.lat, obj.lng], [cd.lat, cd.lng]);
        const t0 = (g.loai_xe === "xe" || obj.nhom === "xe") ? (+obj.t_den || 0) + 5 / 60 : 0;
        const t = t0 + d_ / V_DI / 60 + T_THAO_CAT;
        if (!bestG || t < bestG.t) bestG = { x: g.loai_xe === "xe" ? obj : null, tb: g.loai_xe === "tb" ? obj : null, cd, t, t0 };
      });
      return bestG;
    }
    // C & D: có xe điện lực hoặc người điện lực thì tính phút cắt điện theo điện lực (thay số 4 của xe chữa cháy)
    if (lo === "dien") {
      const dls = (S.thiet_bi || []).filter(t => t.ma === "dien_luc");
      if (dls.length) {
        let best = null;
        dls.forEach(dl => cds.forEach(cd => {
          const d_ = DD ? dai(duongQuaCong([dl.lat, dl.lng], [cd.lat, cd.lng]) || [[dl.lat, dl.lng], [cd.lat, cd.lng]]) : kc([dl.lat, dl.lng], [cd.lat, cd.lng]);
          const t0 = dl.nhom === "xe" ? (+dl.t_den || 0) : 0;
          const t = t0 + 5 / 60 + d_ / V_DI / 60 + T_THAO_CAT;
          if (!best || t < best.t) best = { x: null, tb: dl, cd, t, t0 };
        }));
        if (best) return best;
      }
    }
    if (!S.xe.length) return null;
    let best = null;
    S.xe.forEach(x => cds.forEach(cd => { const d_ = DD ? dai(duongQuaCong([x.lat, x.lng], [cd.lat, cd.lng]) || [[x.lat, x.lng], [cd.lat, cd.lng]]) : kc([x.lat, x.lng], [cd.lat, cd.lng]);
      const t = (+x.t_den || 0) + 5 / 60 + d_ / V_DI / 60 + T_THAO_CAT; if (!best || t < best.t) best = { x, tb: null, cd, t, t0: (+x.t_den || 0) + 5 / 60 }; }));
    return best;
  }
  const tCatNguon = () => { const c = catNguon(); return c ? c.t : (S.xe.length ? Math.min(...S.xe.map(x => +x.t_den || 0)) : 0) + T_CAT_NGUON; };
  const choCat = k => !!LOAI_CHAY[loaiDam(k)].cho;
  function chonDoiHinh(x, ds) { // tự chọn theo cách bày; người dùng chọn tay ở thẻ xe (x.doi_hinh)
    const nhan = S.xe.filter(v => String(v.nguon) === String(x.id)).concat((S.thiet_bi || []).filter(t => laXeBon(t) && t.bom_kt_id === x.id));
    if (!ds.length) return nhan.length ? "truyen" : null;
    if (x.doi_hinh && DOI_HINH[x.doi_hinh]) return x.doi_hinh;
    const g = ds[0].g, lang_ = lang(g.lang) || {};
    if (g.tren_xe) return "lang_gia_xe";
    if (g.rulo) return "rulo";
    if (lang_.loai === "bot") return "bot";
    if (ds.length >= 2) return "2a";
    if (lang_.loai === "lang_gia") return "lang_gia";
    if (+g.nhanh >= 3) return "a_2b";
    if (+g.nhanh === 2) return "2b";
    if ((g.voi || "B51")[0] === "A" || +g.lang >= 19) return "1a";
    return "1b";
  }
  // Nhiệm vụ từng số theo bài. Đường: "M0", "M1" (đường chính), "B0".."B2" (nhánh sau ba chạc của M0). Cuộn k: [k·l, (k+1)·l] trên M.
  // Việc: {k:"lay"} lấy đồ khoang sau; {k:"rai", L, c (số cuộn), ve} rải (ve = quay về hướng xe rải); {k:"ve_xe"} về xe lấy cuộn bù;
  // {k:"toi", L, s, viec} chạy tới; {k:"hut"} cùng lái xe làm ống hút / vòi từ trụ. Sau cùng: {L, s, lech, viec, phun}.
  function nhiemVu(loai, nC, nC1, coHut, nNhanh, catA) {
    const nv = { so_1: [{ k: "lay" }], so_2: [{ k: "lay" }], so_3: [{ k: "lay" }], so_4: [{ k: "lay" }] }, sau = {};
    const bu = (tu, den, L, ai) => { let i = 0; for (let k = tu; k < den; k++) { const n = ai[i++ % ai.length]; nv[n].push({ k: "ve_xe" }, { k: "rai", L, c: k, ve: true }); } };
    const tuXe = (n, L, cs) => cs.forEach(c => nv[n].push({ k: "rai", L, c, ve: false })); // rải từ xe lên
    const s4ranh = !coHut;
    if (coHut) nv.so_4.push({ k: "hut" });
    if (loai === "1b") {
      nv.so_1.push({ k: "rai", L: "M0", c: nC - 1, ve: false, nhan: "rải cuộn sát lăng, lắp lăng" });
      if (nC >= 2) nv.so_2.push({ k: "rai", L: "M0", c: nC - 2, ve: true });
      if (nC >= 3) nv.so_3.push({ k: "rai", L: "M0", c: nC - 3, ve: true });
      const n4 = Math.max(0, Math.min(2, nC - 3)); tuXe("so_4", "M0", [...Array(n4).keys()]);
      bu(2, nC - 3, "M0", ["so_3", "so_4"]);
      Object.assign(sau, { so_1: { L: "M0", s: 1, viec: "phun", phun: true }, so_2: { L: "M0", s: 1 - 1 / 9, lech: 1, viec: "hỗ trợ lăng", phun: true },
        so_3: { L: "M0", s: "khop2", lech: 0.5, viec: "trực cuộn dự trữ, sửa đường vòi" }, so_4: { L: "M0", s: "giua", lech: -0.8, viec: "trực thay, vá vòi" } });
    } else if (loai === "1b_gap") { // vòi gấp: số 1 cầm lăng kéo cả đường vòi lên, các số gỡ vòi, cầm đầu nối thứ 2, 3, 4 chạy theo
      nv.so_1.push({ k: "keo", L: "M0" });
      ["so_2", "so_3", "so_4"].forEach((n, i) => nv[n].push({ k: "theo", L: "M0", tre: i + 1 }));
      bu(5, nC, "M0", ["so_3", "so_4"]);
      Object.assign(sau, { so_1: { L: "M0", s: 1, viec: "phun", phun: true }, so_2: { L: "M0", s: 1 - 1 / 9, lech: 1, viec: "hỗ trợ lăng", phun: true },
        so_3: { L: "M0", s: "khop2", lech: 0.5, viec: "trực cuộn dự trữ, sửa đường vòi" }, so_4: { L: "M0", s: "giua", lech: -0.8, viec: "trực thay vòi" } });
    } else if (loai === "rulo") { // bài II: số 1 mở khoang Ru-lô, cầm lăng kéo vòi theo TT; số 2 giúp kéo rồi cùng cầm lăng
      nv.so_1.push({ k: "keo", L: "M0", nhan: "cầm lăng kéo vòi Ru-lô" });
      nv.so_2.push({ k: "theo", L: "M0", tre: 1 });
      Object.assign(sau, { so_1: { L: "M0", s: 1, viec: "phun lăng Ru-lô", phun: true }, so_2: { L: "M0", s: 1 - 1 / 9, lech: 1, viec: "cùng cầm lăng Ru-lô", phun: true },
        so_3: { L: "XE", viec: "nhiệm vụ khác theo lệnh TT" }, so_4: { L: "XE", viec: coHut ? "trực ống hút" : "nhiệm vụ khác theo lệnh TT" } });
    } else if (loai === "lang_gia_xe") {
      // Lăng giá trên nóc xe: không rải vòi đất; Số 1 lên nóc xe mở khóa & điều khiển phun ngay; Số 2 hỗ trợ tại xe; Số 3–4 nối nguồn tiếp nước / nhiệm vụ khác
      nv.so_1.push({ k: "toi", L: "M0", s: 0, viec: "leo lên nóc xe mở khóa lăng giá" });
      Object.assign(sau, {
        so_1: { L: "NOC_XE", s: 0, viec: "điều khiển lăng giá trên nóc xe", phun: true },
        so_2: { L: "XE", viec: coHut ? "hỗ trợ cấp nước cho xe" : "hỗ trợ tại xe, theo dõi lệnh TT" },
        so_3: { L: "XE", viec: coHut ? "trực nguồn tiếp nước" : "nhiệm vụ khác theo lệnh TT" },
        so_4: { L: "XE", viec: coHut ? "trực ống hút / trụ nước" : "nhiệm vụ khác theo lệnh TT" },
      });
    } else if (loai === "1a" || loai === "lang_gia" || loai === "bot") {
      const bot = loai === "bot", tenBC = bot ? "Ezectơ" : "ba chạc";
      if (bot && (+nNhanh || 1) >= 2) {
        // 0423e: Phun bọt 2 nhánh LPB-600 (từ Ezectơ chia 2 nhánh B0, B1): Số 1 phun B0, Số 2 đặt Ezectơ + phun B1, Số 3 trực vòi cạnh Ezectơ, Số 4 vận chuyển & trực can chất tạo bọt
        nv.so_2.push({ k: "rai", L: "M0", c: nC - 1, ve: true, nhan: "đặt Ezectơ, rải vòi A về xe" });
        const n3 = Math.max(0, Math.min(3, nC - 1)); tuXe("so_3", "M0", [0, 1].filter(c => c < n3));
        if (n3 >= 3) nv.so_3.push({ k: "ve_xe" }, { k: "rai", L: "M0", c: 2, ve: false });
        bu(3, nC - 1, "M0", s4ranh ? ["so_3", "so_4"] : ["so_3"]);
        nv.so_1.push({ k: "rai", L: "B0", c: 0, ve: false, nhan: "rải nhánh trái từ Ezectơ, lắp lăng LPB-600" });
        nv.so_2.push({ k: "ve_xe" }, { k: "rai", L: "B1", c: 0, ve: false, nhan: "rải nhánh phải từ Ezectơ, lắp lăng LPB-600" });
        nv.so_4.push({ k: "ve_xe" }, { k: "toi", L: "M0", s: 1, viec: "vận chuyển chất tạo bọt lên Ezectơ" });
        Object.assign(sau, {
          so_1: { L: "B0", s: 1, viec: "phun bọt LPB-600 (nhánh trái)", phun: true },
          so_2: { L: "B1", s: 1, viec: "phun bọt LPB-600 (nhánh phải)", phun: true },
          so_3: { L: "M0", s: 1, lech: 1.0, viec: "trực vòi dự trữ cạnh Ezectơ" },
          so_4: { L: "M0", s: 1, lech: -1.0, viec: "trực can chất tạo bọt, tuy ô hút bọt" },
        });
      } else {
        if (loai !== "lang_gia") nv.so_1.push({ k: "rai", L: "M0", c: nC - 1, ve: false, nhan: bot ? "rải vòi A từ Ezectơ, lắp lăng LPB-600" : "rải vòi A từ ba chạc, lắp lăng A" });
        else nv.so_1.push({ k: "toi", L: "M0", s: 1, viec: "mang lăng giá tới vị trí" });
        if (nC >= 2) nv.so_2.push({ k: "rai", L: "M0", c: nC - 2, ve: true, nhan: `đặt ${tenBC}, rải vòi A về xe` });
        if (loai === "lang_gia") nv.so_2.push({ k: "ve_xe" }, { k: "rai", L: "M0", c: nC - 1, ve: false, nhan: "rải vòi A từ ba chạc tới lăng giá" });
        const n3 = Math.max(0, Math.min(3, nC - 2)); tuXe("so_3", "M0", [0, 1].filter(c => c < n3));
        if (n3 >= 3) nv.so_3.push({ k: "ve_xe" }, { k: "rai", L: "M0", c: 2, ve: false });
        bu(3, nC - 2, "M0", s4ranh ? ["so_3", "so_4"] : ["so_3"]);
        if (loai === "1a" || bot) Object.assign(sau, { so_1: { L: "M0", s: 1, viec: bot ? "phun bọt LPB-600" : "phun lăng A", phun: true }, so_2: { L: "M0", s: 1 - 1 / 9, lech: 1, viec: bot ? "hỗ trợ lăng bọt" : "hỗ trợ lăng A", phun: true }, so_3: { L: "M0", s: "bc", lech: 0.5, viec: `trực vòi A dự trữ cạnh ${tenBC}` } });
        else Object.assign(sau, { so_1: { L: "M0", s: 1, lech: -0.6, viec: "điều khiển lăng giá", phun: true }, so_2: { L: "M0", s: 1, lech: 0.6, viec: "điều khiển lăng giá", phun: true }, so_3: { L: "M0", s: "bc", lech: 0.5, viec: "trực vòi A dự trữ cạnh ba chạc" } });
        sau.so_4 = { L: "XE", viec: coHut ? "trực ống hút" : "nhiệm vụ khác theo lệnh TT" };
        if (bot) { // bài X: số 4 (sau khi làm ống hút) cùng số 3 vận chuyển chất tạo bọt lên Ezectơ, cho tuy ô vào hút bọt
          nv.so_4.push({ k: "ve_xe" }, { k: "toi", L: "M0", s: nC > 1 ? (nC - 1) / nC : 0.5, viec: "vận chuyển chất tạo bọt lên Ezectơ" });
          sau.so_4 = { L: "M0", s: "bc", lech: -0.8, viec: "trực can chất tạo bọt, tuy ô hút bọt" };
        }
      }
    } else if (loai === "2b" || loai === "a_2b") { // đường A tới ba chạc (số 2 đặt ba chạc, số 3 rải từ xe), các nhánh sau ba chạc
      nv.so_2.push({ k: "rai", L: "M0", c: nC - 1, ve: true, nhan: "đặt ba chạc, rải vòi A về xe" });
      const n3 = Math.max(0, Math.min(3, nC - 1)); tuXe("so_3", "M0", [0, 1].filter(c => c < n3));
      if (n3 >= 3) nv.so_3.push({ k: "ve_xe" }, { k: "rai", L: "M0", c: 2, ve: false });
      bu(3, nC - 1, "M0", s4ranh ? ["so_3", "so_4"] : ["so_3"]);
      if (loai === "2b") {
        nv.so_1.push({ k: "rai", L: "B0", c: 0, ve: false, nhan: "rải 2 cuộn B từ ba chạc, lắp lăng" });
        nv.so_2.push({ k: "ve_xe" }, { k: "rai", L: "B1", c: 0, ve: false, nhan: "rải 2 cuộn B bên phải, lắp lăng" });
        Object.assign(sau, { so_1: { L: "B0", s: 1, viec: "phun lăng B trái", phun: true }, so_2: { L: "B1", s: 1, viec: "phun lăng B phải", phun: true },
          so_3: { L: "M0", s: 1, lech: 1.2, viec: "trực 2 cuộn B dự trữ cạnh ba chạc" }, so_4: { L: "XE", viec: coHut ? "trực ống hút" : "nhiệm vụ khác theo lệnh TT" } });
      } else if (catA) {
        nv.so_1.push({ k: "rai", L: "B1", c: 0, ve: false, nhan: "rải vòi A từ ba chạc, lắp lăng A" });
        nv.so_4.push({ k: "toi", L: "B1", s: 0.85, viec: "lên hỗ trợ lăng A" });
        Object.assign(sau, { so_1: { L: "B1", s: 1, viec: "phun lăng A", phun: true },
          so_2: { L: "M0", s: 1, lech: 1.2, viec: "trực ba chạc" },
          so_3: { L: "M0", s: 1, lech: -1.2, viec: "trực vòi ở ba chạc" },
          so_4: { L: "B1", s: 0.85, lech: 0.8, viec: "hỗ trợ lăng A", phun: true } });
      } else {
        nv.so_1.push({ k: "rai", L: "B1", c: 0, ve: false, nhan: "rải vòi A từ ba chạc, lắp lăng A" });
        nv.so_2.push({ k: "ve_xe" }, { k: "rai", L: "B2", c: 0, ve: false, nhan: "phát triển lăng B bên phải" });
        nv.so_3.push({ k: "ve_xe" }, { k: "rai", L: "B0", c: 0, ve: false, nhan: "phát triển lăng B bên trái" });
        nv.so_4.push({ k: "toi", L: "B1", s: 0.85, viec: "lên hỗ trợ cầm lăng A" });
        Object.assign(sau, { so_1: { L: "B1", s: 1, viec: "phun lăng A", phun: true }, so_2: { L: "B2", s: 1, viec: "phun lăng B phải", phun: true },
          so_3: { L: "B0", s: 1, viec: "phun lăng B trái", phun: true }, so_4: { L: "B1", s: 0.85, lech: 0.8, viec: "hỗ trợ lăng A, khóa ba chạc khi cắt lăng A" } });
      }
    } else if (loai === "2a") { // 2 đường A: đường 1 như bài 1 lăng A; đường 2 số 4 rải 2 cuộn từ xe, số 2 rải tiếp rồi mang lăng lên
      nv.so_1.push({ k: "rai", L: "M0", c: nC - 1, ve: false, nhan: "rải vòi A, lắp lăng A" });
      if (nC >= 2) nv.so_2.push({ k: "rai", L: "M0", c: nC - 2, ve: true });
      tuXe("so_3", "M0", [0, 1].filter(c => c < nC - 2)); if (nC - 2 > 2) nv.so_3.push({ k: "ve_xe" }, { k: "rai", L: "M0", c: 2, ve: false });
      bu(3, nC - 2, "M0", ["so_3"]);
      tuXe("so_4", "M1", [0, 1].filter(c => c < nC1 - 1));
      for (let c = 2; c < nC1 - 1; c++) { const n = c % 2 ? "so_4" : "so_2"; nv[n].push({ k: "ve_xe" }, { k: "rai", L: "M1", c, ve: false }); }
      nv.so_2.push({ k: "ve_xe" }, { k: "rai", L: "M1", c: nC1 - 1, ve: true, nhan: "mang lăng A lên, rải cuộn đầu đường 2" });
      Object.assign(sau, { so_1: { L: "M0", s: 1, viec: "phun lăng A (đường 1)", phun: true }, so_3: { L: "M0", s: 1 - 1 / 9, lech: 1, viec: "hỗ trợ lăng A đường 1", phun: true },
        so_2: { L: "M1", s: 1, viec: "phun lăng A (đường 2)", phun: true }, so_4: { L: "M1", s: 1 - 1 / 9, lech: 1, viec: "hỗ trợ lăng A đường 2", phun: true } });
    } else if (loai === "truyen") { // truyền nước vào xitec xe khác: số 1, 2 rải phía xe nhận rồi giữ đầu nối ở nắp xitec
      nv.so_1.push({ k: "rai", L: "M0", c: nC - 1, ve: true, nhan: "rải vòi A từ xe nhận về" });
      if (nC >= 2) nv.so_2.push({ k: "rai", L: "M0", c: nC - 2, ve: true });
      tuXe("so_3", "M0", [0, 1].filter(c => c < nC - 2)); if (nC - 2 > 2) nv.so_3.push({ k: "ve_xe" }, { k: "rai", L: "M0", c: 2, ve: false });
      bu(3, nC - 2, "M0", s4ranh ? ["so_3", "so_4"] : ["so_3"]);
      Object.assign(sau, { so_1: { L: "M0", s: 1, lech: -0.6, viec: "giữ đầu nối ở nắp xitec xe nhận" }, so_2: { L: "M0", s: 1, lech: 0.6, viec: "giữ đầu nối ở nắp xitec xe nhận" },
        so_3: { L: "M0", s: "giua", lech: 0.8, viec: "sửa đường vòi truyền nước" }, so_4: { L: "XE", viec: coHut ? "trực ống hút" : "nhiệm vụ khác theo lệnh TT" } });
    }
    return { nv, sau };
  }
  // ---- Tự bày đội hình (Claude 30/11/2026; người dùng: "thả xe xuống, bấm đội hình cái là tự động, ba chạc, vòi nhìn cho hợp lý") ----
  // Vị trí theo giáo trình đội hình: ba chạc (Ezectơ) cách mặt lửa khoảng 20 m (bài VIII); sau ba chạc mỗi nhánh 2 cuộn B (bài VII);
  // lăng A cách ba chạc 1 cuộn A (bài V, VI); số 2 đứng bên phải số 1 cách 1 m. Vòi Ru-lô 30 m, 150 l/ph ở 10 bar: catalogue Hiệp Hòa tr.3. Khoảng lăng đứng cách mép lửa (8 m; bọt 6 m; lăng giá 15 m) và góc tỏa hai lăng (±35°) là số dựng hình — giả định.
  const KC_BA_CHAC = 20, KC_LANG = 8, KC_LANG_BOT = 6, KC_LANG_GIA = 15, DAI_RULO = 30, GOC_TOA = 35;
  function banKinhLuaKhi(k, t) { const mp = KQ && KQ.mp; if (!mp) return 0; const b = mp.buoc[Math.min(mp.buoc.length - 1, Math.max(0, Math.round(t / 0.5)))]; return b && b.dam && b.dam[k] ? b.dam[k].L : 0; }
  function choDungLang(tu, F, rL, kcL, boQuaIds) { // đường bộ (né nhà, rào, thân xe đỗ khác, qua cổng) từ tu tới lửa F; s = chỗ đứng lăng trên đường (G1: thử vòng 20° tìm chỗ thấy lửa)
    const L_ = luoiDi(), nhaC = nhaChuaDiem(F);
    const timVoi = (a, b) => (boQuaIds && boQuaIds.length) ? duongVoiNeXe(a, b, boQuaIds, true) : duongQuaCong(a, b);
    // 0420p + 0422q: Nếu đám cháy nằm trên mặt nước (thuyền cháy), đường vòi bộ đi dọc bờ tới điểm mép bờ GẦN THUYỀN NHẤT cùng phía với xe!
    if (diemTrongNuocApp(F)) {
      let pBoF = (typeof mepBoCungPhia === "function") ? mepBoCungPhia(tu, F) : null;
      if (!pBoF) pBoF = epLenBo(F, tu).p;
      if (diemTrongNuocApp(pBoF)) pBoF = epLenBo(pBoF, tu).p;
      const RBo = timVoi(tu, pBoF) || [tu, pBoF];
      const LBo = dai(RBo);
      return { R0: RBo, L0: LBo, sMep: LBo, sL: LBo, toi: true, thay: true, dau: RBo[RBo.length - 1], tren_bo_nuoc: true };
    }
    const evalDuong = (R0) => {
      const L0 = dai(R0), toi = kc(R0[R0.length - 1], F) < Math.max(1.5, rL + 0.5);
      const sMep = toi ? Math.max(0, L0 - rL) : L0;
      const sL = toi ? Math.max(Math.min(3, L0), sMep - kcL) : Math.max(0, L0 - 1);
      let dau = diemDoc(R0, sL);
      if (diemTrongNuocApp(dau)) dau = epLenBo(dau, tu).p;
      const thay = !DD || !L_ ? true : DD.nhinThayLua(L_, dau, F, nhaC);
      return { R0, L0, sMep, sL, toi, thay, dau };
    };
    let best = evalDuong(timVoi(tu, F) || [tu, F]);
    if (!best.thay && DD && L_) {
      // G1: thử vòng quanh lửa mỗi 20° để tìm chỗ đứng thấy lửa
      const rThu = Math.max(4, rL + Math.min(kcL, 7));
      for (let ang = 0; ang < 360; ang += 20) {
        const pThu = diem(F[0], F[1], rThu, ang);
        if (!DD.nhinThayLua(L_, pThu, F, nhaC)) continue;
        const R = timVoi(tu, pThu);
        if (!R || R.length < 2 || kc(R[R.length - 1], pThu) > 2.5) continue;
        const cand = { R0: R, L0: dai(R), sMep: dai(R), sL: dai(R), toi: true, thay: true, dau: R[R.length - 1] };
        if (!best.thay || cand.L0 < best.L0) best = cand;
      }
    }
    return best;
  }
  // 0422y: Kiểm tra & chỉnh vị trí chạc ba (không đè xe khác đệm ≥ 2 m, không trong nhà/mặt nước/lửa đệm ≥ 6 m, góc tách hướng về phía trước ≤ 100°)
  function viTriBaChacHopLe(RM, F, boQuaIds) {
    if (!Array.isArray(RM) || RM.length < 2) return { RM: RM || [], bc: RM && RM[0], hopLe: false };
    const boQua = new Set(boQuaIds || []);
    const xeCam = dsHinhXeDo(boQua, 2.0);
    const nhaDs = (S.quet && S.quet.nha) ? S.quet.nha : [];
    const dsD = dsDam();
    const vungLua = (S.chay_vung || []).filter(v => v && Array.isArray(v.diem) && v.diem.length >= 3);
    const kiemDiem = (p, pTruoc) => {
      if (!p || !isFinite(p[0]) || !isFinite(p[1])) return false;
      if (diemTrongNuocApp(p)) return false;
      if (DD && DD.trongDaGiac) {
        if (xeCam.some(pl => DD.trongDaGiac(p, pl))) return false;
        if (nhaDs.some(pl => DD.trongDaGiac(p, pl))) return false;
      }
      if (dsD.some(d => kc(p, [d.lat, d.lng]) < banKinhVungChay(d) + 6)) return false;
      if (T && T.kcDenMepVung && vungLua.some(v => { const kv = T.kcDenMepVung(p, v.diem); return kv.trong || kv.d < 6; })) return false;
      if (F && pTruoc && kc(pTruoc, p) > 0.3 && kc(p, F) > 0.5) {
        const hDen = huong(pTruoc, p), hLua = huong(p, F);
        const dg = Math.abs(((hLua - hDen + 540) % 360) - 180);
        if (dg > 100) return false;
      }
      return true;
    };
    const Lrm = dai(RM);
    const bcGoc = RM[RM.length - 1];
    const pTruocGoc = diemDoc(RM, Math.max(0, Lrm - Math.min(4, Lrm * 0.5)));
    if (kiemDiem(bcGoc, pTruocGoc)) return { RM, bc: bcGoc, hopLe: true };
    // Thử lùi dọc theo tuyến chính RM (mỗi bước 2 m)
    for (let s = Lrm - 2; s >= Math.min(4, Lrm * 0.25); s -= 2) {
      const cand = diemDoc(RM, s), pTr = diemDoc(RM, Math.max(0, s - 3));
      if (kiemDiem(cand, pTr)) {
        const RMmoi = doanCon(RM, 0, s);
        if (RMmoi.length >= 2) return { RM: RMmoi, bc: RMmoi[RMmoi.length - 1], hopLe: true };
      }
    }
    // Thử dịch quanh bcGoc theo các bán kính 3 m, 5 m, 8 m
    const hDen0 = kc(pTruocGoc, bcGoc) > 0.2 ? huong(pTruocGoc, bcGoc) : (F ? huong(RM[0], F) : 0);
    const gocThu = [0, 30, -30, 60, -60, 90, -90, 120, -120, 180];
    for (const rM of [3, 5, 8]) {
      for (const dg of gocThu) {
        const cand = diem(bcGoc[0], bcGoc[1], rM, hDen0 + dg);
        if (!kiemDiem(cand, RM[0])) continue;
        const R = duongVoiNeXe(RM[0], cand, boQuaIds, true);
        if (R && R.length >= 2) {
          R[R.length - 1] = cand;
          return { RM: R, bc: cand, hopLe: true };
        }
      }
    }
    return { RM, bc: bcGoc, hopLe: false };
  }
  function khoiTaoNhanhTuyen(tGoc) { // 0422z: tự động khởi tạo nhanh_diem hợp lệ (2–3 nhánh hướng về đám cháy) khi nhanh > 1 mà thiếu/chưa có
    if (!tGoc || !Array.isArray(tGoc.diem) || tGoc.diem.length < 2) return false;
    const k = Math.max(2, Math.min(3, +tGoc.nhanh || 2));
    const bc = [tGoc.diem[tGoc.diem.length - 1][0], tGoc.diem[tGoc.diem.length - 1][1]];
    const cu = Array.isArray(tGoc.nhanh_diem) ? tGoc.nhanh_diem.filter(nd => Array.isArray(nd) && nd.length >= 2) : [];
    const mt = mucTieuLuaGan(bc);
    const F = mt ? mt.p : (S.chay ? [S.chay.lat, S.chay.lng] : null);
    const h0 = (F && kc(bc, F) > 1) ? huong(bc, F) : huong(tGoc.diem[tGoc.diem.length - 2], bc);
    const lenBr = F ? Math.max(6, Math.min(18, kc(bc, F) - 6)) : 10;
    const spread = k === 2 ? 32 : 28;
    const dsMoi = [];
    for (let j = 0; j < k; j++) {
      if (cu[j]) {
        const cp = cu[j].slice();
        cp[0] = [bc[0], bc[1]];
        dsMoi.push(cp);
      } else {
        const dich = diem(bc[0], bc[1], lenBr, h0 + (j - (k - 1) / 2) * spread);
        dsMoi.push([[bc[0], bc[1]], dich]);
      }
    }
    tGoc.nhanh_diem = dsMoi;
    tGoc.voi_nhanh = tGoc.voi_nhanh || "B51";
    tGoc.n_nhanh = Math.max(1, ...dsMoi.map(nd => T.soCuon(dai(nd), H.he_so_tuyen.gia_tri)));
    return true;
  }
  function capNhatDiemBaChac1Nhanh(diemArr, pMoi, oldBc) { // 0422z: chèn/cập nhật điểm uốn ba chạc trên tuyến 1 nhánh (1a, bot, lang_gia)
    const pts = (Array.isArray(diemArr) ? diemArr : []).map(pt => [pt[0], pt[1]]);
    if (pts.length < 2) return pts;
    const pNew = [pMoi[0], pMoi[1]];
    if (pts.length === 2) return [pts[0], pNew, pts[1]];
    if (oldBc) {
      let bestIdx = -1, bestD = 1.8;
      for (let i = 1; i < pts.length - 1; i++) {
        const d = kc(pts[i], oldBc);
        if (d < bestD) { bestD = d; bestIdx = i; }
      }
      if (bestIdx >= 1) { pts[bestIdx] = pNew; return pts; }
    }
    const ref = oldBc || pNew;
    let bestSeg = 0, bestDist = Infinity;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
      let t_ = l2 > 0 ? ((ref[0] - a[0]) * dx + (ref[1] - a[1]) * dy) / l2 : 0;
      t_ = Math.max(0, Math.min(1, t_));
      const proj = [a[0] + t_ * dx, a[1] + t_ * dy];
      const d = kc(ref, proj);
      if (d < bestDist) { bestDist = d; bestSeg = i; }
    }
    pts.splice(bestSeg + 1, 0, pNew);
    return pts;
  }
  function datLaiVoiTuDong(tGoc) {
    if (!tGoc || !Array.isArray(tGoc.diem) || tGoc.diem.length < 2) return false;
    const x = S.xe.find(v => v.id === tGoc.xe);
    if (!x) return false;
    delete tGoc.chinh_tay;
    delete tGoc.bc_tay;
    tGoc.tu_dong = true;
    const boQua = ["xe:" + x.id], P = hongBom(x);
    if (+tGoc.nhanh > 1 && Array.isArray(tGoc.nhanh_diem) && tGoc.nhanh_diem.length >= 2) {
      const mt = mucTieuLuaGan([x.lat, x.lng]);
      const F = mt ? mt.p : tGoc.nhanh_diem[0][tGoc.nhanh_diem[0].length - 1];
      const bcDich = tGoc.diem[tGoc.diem.length - 1];
      let RM = duongVoiNeXe(P, bcDich, boQua, true) || [P, bcDich];
      const kqBC = viTriBaChacHopLe(RM, F, boQua);
      RM = kqBC.RM;
      const bc = kqBC.bc;
      RM[RM.length - 1] = bc;
      tGoc.diem = RM;
      tGoc.nhanh_diem = tGoc.nhanh_diem.map(nd => {
        const dich = (Array.isArray(nd) && nd.length >= 2) ? nd[nd.length - 1] : bc;
        const R = duongVoiNeXe(bc, dich, boQua, false) || [bc, dich];
        R[0] = [bc[0], bc[1]]; R[R.length - 1] = dich;
        return R;
      });
      tGoc.n_nhanh = Math.max(1, ...tGoc.nhanh_diem.map(nd => T.soCuon(dai(nd), H.he_so_tuyen.gia_tri)));
    } else {
      const dich = tGoc.diem[tGoc.diem.length - 1];
      let R = duongVoiNeXe(P, dich, boQua, true) || [P, dich];
      R[0] = P; R[R.length - 1] = dich;
      if (tGoc.rulo && dai(R) > DAI_RULO) R = doanCon(R, 0, DAI_RULO);
      tGoc.diem = R;
    }
    return true;
  }
  function bayDoiHinh(x, loai, imLang, opt) {
    const ds = dsDam(), coVung = (S.chay_vung || []).some(v => v.diem && v.diem.length >= 3);
    if (!ds.length && !coVung) { if (!imLang) nhac("⚠ Chưa có đám cháy: đặt 🔥 hoặc vẽ 🌲 Cháy vùng ở bước 2 trước.", 4000); return false; }
    if (!DD || !DOI_HINH[loai] || loai === "truyen") return false;
    const giuKhac = !!(opt && opt.viec_chay_id != null);
    const P = hongBom(x), mt = giuKhac ? null : mucTieuLuaGan([x.lat, x.lng]);
    const laVung = giuKhac ? !!opt.laVung : !!(mt && mt.loai === "vung");
    const k = laVung ? 0 : (giuKhac && opt.k != null ? opt.k : (mt ? mt.k : damGan([x.lat, x.lng])));
    const F = (giuKhac && Array.isArray(opt.F)) ? opt.F : (laVung ? mt.p : [ds[k].lat, ds[k].lng]);
    const rL = laVung ? 0 : (giuKhac && opt.rL != null ? Math.min(15, +opt.rL) : Math.min(15, banKinhLuaKhi(k, (+x.t_den || 0) + 2)));
    const thayTuyenXe = raMoi => {
      if (giuKhac) {
        const keyV = String(opt.viec_chay_id);
        raMoi.forEach(t => { t.viec_chay_id = opt.viec_chay_id; });
        S.tuyen = S.tuyen.filter(t => !(t.xe === x.id && String(t.viec_chay_id) === keyV)).concat(raMoi);
      } else {
        S.tuyen = S.tuyen.filter(t => t.xe !== x.id).concat(raMoi);
      }
    };
    if (loai === "lang_gia_xe") {
      const mxN = mauXe(x.mau);
      if (mxN.khieng_tay) { if (!imLang) nhac("⚠ Bơm khiêng tay không có lăng giá trên nóc xe.", 4000); return false; }
      const pXe0 = [x.lat, x.lng];
      let pDo = pXe0, dChay = null, tChay = 0;
      const kcMep0 = Math.max(0, kc(pXe0, F) - rL);
      // 0423p: Lăng giá nóc xe không rải vòi đất -> nếu xe đang đỗ xa mép lửa (> 26 m), xe tự chạy lại gần (cách mép lửa ~16 m) rồi mới phun!
      if (kcMep0 > 26) {
        const R = (DD && duongQuaCong(pXe0, F)) || [pXe0, F];
        const Lr = dai(R);
        const sTarget = Math.max(0, Lr - (rL + 16));
        let sChon = sTarget;
        for (let ds_ = 0; ds_ <= 12; ds_ += 2) {
          const sThu = Math.max(0, sTarget - ds_);
          const pThu = diemDoc(R, sThu);
          if (!diemTrongNuocApp(pThu) && !nhaChuaDiem(pThu)) { sChon = sThu; break; }
        }
        const rawDo = epLenBo(diemDoc(R, sChon), pXe0).p;
        if (kc(pXe0, rawDo) >= 3) {
          pDo = rawDo;
          dChay = doanCon(R, 0, Math.max(1, sChon));
          if (!dChay || dChay.length < 2) dChay = [pXe0, pDo];
          else dChay[dChay.length - 1] = pDo;
          tChay = Math.max(0.15, dai(dChay) / (20 * 1000 / 60)); // chạy cơ động ~20 km/h trong hiện trường (giả định)
        }
      }
      const hDo = dChay && dChay.length >= 2 ? huong(dChay[dChay.length - 2], pDo) : (+x.huong || 0);
      const pNoc = diem(pDo[0], pDo[1], (mxN.dai_m || 7) * 0.14, hDo);
      const kcMep = Math.max(0, kc(pNoc, F) - rL);
      const tNoc = {
        id: dem++, xe: x.id, diem: [pNoc, pNoc], voi: "A66", lang: 28, dz: 0,
        t_trien_khai: Math.round((tChay + 0.5) * 10) / 10, t_chay_noc: tChay,
        duong_chay_xe: dChay, p_do_noc: dChay ? pDo : null,
        che_do: "chuan", Hb_tay: 60, nhanh: 1, n_nhanh: 0, voi_nhanh: "B51",
        doi_hinh: "lang_gia_xe", tren_xe: true, ba_chac: false, rulo: false
      };
      thayTuyenXe([tNoc]);
      x.doi_hinh = "lang_gia_xe"; x.bay_dh = "lang_gia_xe"; x.khong_tu_bay = false;
      const loiNoc = kcMep > 36 ? `Điểm đỗ gần nhất vẫn cách mép lửa ~${fmt(kcMep, 0)} m (> tầm phun lăng giá nóc ~35,5 m): nên bổ sung đường vào hoặc dùng lăng di động.` : null;
      const ghiChay = dChay ? ` · xe chạy tiến ${fmt(dai(dChay), 0)} m (${fmt(tChay, 1)}') tới vị trí phun` : "";
      if (!imLang) { nhac(`Xe ${S.xe.indexOf(x) + 1}: đã bày Lăng giá nóc xe (0 cuộn vòi đất${ghiChay})${choCat(k) ? ` · chờ ${LOAI_CHAY[loaiDam(k)].cho} rồi mới phun` : ""}.${loiNoc ? " " + loiNoc : ""}`, loiNoc ? 7000 : 4500); doi(); }
      return true;
    }
    const kcL = loai === "bot" ? 5.5 : loai === "lang_gia" ? KC_LANG_GIA : KC_LANG; // bọt: đứng 5,5 m (< tầm 8 m giả định)
    const boQuaXe = ["xe:" + x.id];
    let g0 = choDungLang(P, F, rL, kcL, boQuaXe); if (g0.L0 < 1) return false;
    // 03/12/2026 (người dùng: "thêm xe thì mở rộng thêm các vị trí chữa cháy"): lăng xe sau tránh hướng các xe trước đã chiếm (lệch ≥ 50°),
    // chọn chỗ đứng thấy lửa trên vòng quanh lửa, đường vòi không dài hơn quá 60 m (ngưỡng giả định).
    const daDung = [];
    S.tuyen.filter(t => t.xe !== x.id && t.diem.length >= 2).forEach(t => { const ends = t.nhanh_diem && +t.nhanh > 1 ? t.nhanh_diem.map(nd => nd[nd.length - 1]) : [t.diem[t.diem.length - 1]]; ends.forEach(e => { if (damGan(e) === k && kc(e, F) > 0.5) daDung.push(huong(F, e)); }); });
    if (daDung.length && DD && luoiDi()) {
      const lech = a => Math.min(...daDung.map(b => Math.abs(((a - b + 540) % 360) - 180)));
      if (lech(huong(F, g0.dau)) < 50) {
        const L_ = luoiDi(), nhaC = nhaChuaDiem(F), rThu = Math.max(4, rL + Math.min(kcL, 7)); let best = null;
        for (let ang = 0; ang < 360; ang += 15) {
          const l_ = lech(ang); if (l_ < 50) continue;
          const pThu = diem(F[0], F[1], rThu, ang); if (!DD.nhinThayLua(L_, pThu, F, nhaC)) continue;
          const R = duongVoiNeXe(P, pThu, boQuaXe, true); if (!R || R.length < 2 || kc(R[R.length - 1], pThu) > 2.5) continue;
          const Lr = dai(R); if (Lr > g0.L0 + 60) continue;
          const diem_ = Lr - 0.4 * Math.min(l_, 120);
          if (!best || diem_ < best.d) best = { d: diem_, g: { R0: R, L0: Lr, sMep: Lr, sL: Lr, toi: true, thay: true, dau: R[R.length - 1] } };
        }
        if (best) g0 = best.g;
      }
    }
    const moi = (d_, o) => Object.assign({ id: dem++, xe: x.id, diem: d_, voi: "B51", lang: 13, dz: 0, t_trien_khai: 3, che_do: "chuan", Hb_tay: 60, nhanh: 1, n_nhanh: 2, voi_nhanh: "B51", doi_hinh: loai }, o);
    const cat = s_ => doanCon(g0.R0, 0, Math.max(0.5, Math.min(g0.L0, s_)));
    const R1 = cat(g0.sL), dauL = R1[R1.length - 1], hb = kc(F, dauL) > 0.5 ? huong(F, dauL) : huong(dauL, P);
    // lửa ngoài trời: 2 lăng tỏa ±35° quanh lửa; lửa trong nhà (đường dừng ở tường): 2 lăng đứng sát tường hai bên, cách chỗ lăng 1 bài 3 m
    const hVao = huong(diemDoc(R1, Math.max(0, dai(R1) - 3)), dauL), CACH_BEN = 3; // giả định
    const chech = j => {
      let raw = (g0.toi && !g0.tren_bo_nuoc) ? diem(F[0], F[1], rL + kcL, hb + j * GOC_TOA) : diem(dauL[0], dauL[1], CACH_BEN, hVao + (j > 0 ? 90 : -90));
      // 0423w: Với cháy vùng, đảm bảo đầu lăng nhánh nằm NGOÀI vùng cháy (>= 4 m) thay vì rơi vào trong đa giác khiến duongVoiNeXe móc vòng chữ V sang tận bên kia bản đồ!
      if (laVung && T && T.kcDenMepVung) {
        (S.chay_vung || []).forEach(v => {
          if (!v || !Array.isArray(v.diem) || v.diem.length < 3) return;
          const kv = T.kcDenMepVung(raw, v.diem);
          if (kv && (kv.trong || kv.d < 3.5)) {
            const dtV = T.dienTichChuViVung ? T.dienTichChuViVung(v.diem) : null;
            const hRa = (kv.diem_gan && dtV && dtV.tam) ? huong(dtV.tam, kv.diem_gan) : hb;
            raw = diem((kv.diem_gan || F)[0], (kv.diem_gan || F)[1], Math.max(5.5, kcL * 0.75), hRa);
          }
        });
      }
      return epLenBo(raw, P).p;
    };
    const ben = (tu, j) => {
      const dichB = chech(j);
      const dThang = kc(tu, dichB);
      const R = duongVoiNeXe(tu, dichB, boQuaXe, false);
      // 0423w: Chặn đường vòng vô lý (> max(28 m, 2.8 × đường thẳng)) làm nhánh B móc chữ V qua tận bên kia bản đồ rồi quay lại sát ba chạc
      const hopLy = R && R.length >= 2 && dai(R) > 1 && dai(R) <= Math.max(28, dThang * 2.8);
      if (hopLy) { R[0] = [tu[0], tu[1]]; return R; }
      return [[tu[0], tu[1]], dichB];
    };
    // 0422y: Chống 2 nhánh vắt chéo qua thân đường chính
    const xepHaiNhanh = (RM_, bc_, nd2) => {
      if (!nd2 || nd2.length !== 2) return nd2;
      const hChinh = huong(diemDoc(RM_, Math.max(0, dai(RM_) - 3)), bc_);
      const gocLech = d_ => (((huong(bc_, d_[d_.length - 1]) - hChinh + 540) % 360) - 180);
      if (gocLech(nd2[0]) > gocLech(nd2[1])) return [nd2[1], nd2[0]];
      return nd2;
    };
    const ra = []; let loi = null;
    if (!g0.thay && raoKin().length && !S.cong.length && DD.trongRao(F, raoKin())) loi = "Lửa trong rào kín chưa có cổng: thêm cổng hoặc dùng xe thang.";
    if (loai === "1b" || loai === "1b_gap") ra.push(moi(R1, {}));
    else if (loai === "rulo") { ra.push(moi(cat(Math.min(g0.sL, DAI_RULO)), { rulo: true })); if (g0.sL > DAI_RULO + 0.5) loi = `Vòi Ru-lô chỉ ${DAI_RULO} m: lăng còn thiếu ${fmt(g0.sL - DAI_RULO, 0)} m mới tới chỗ đứng, nên đưa xe lại gần hoặc chọn bài khác.`; }
    else if (loai === "bot") {
      // G2: 1 lăng bọt LPB-600 ≈ 5,7 l/s (chỉ phủ ~113 m² ở I_bot=0,05); nếu Qcan > 5,7 l/s và bơm đủ -> bày 2 nhánh bọt
      const bBot = KQ && KQ.mp && KQ.mp.buoc[Math.min(KQ.mp.buoc.length - 1, Math.round(((+x.t_den || 0) + 3) / 0.5))];
      const qCanBot = bBot && bBot.dam && bBot.dam[k] ? bBot.dam[k].Qcan : 0;
      const mx = mauXe(x.mau);
      if (qCanBot > 5.7 && mx.bom_lpm / 60 >= 11) {
        const sB = Math.max(Math.min(6, g0.sL * 0.5), Math.min(g0.sL - 4, g0.sMep - KC_BA_CHAC));
        const kqBC = viTriBaChacHopLe(cat(sB), F, boQuaXe), RM = kqBC.RM, bc = kqBC.bc;
        const nd = xepHaiNhanh(RM, bc, [ben(bc, -1), ben(bc, 1)]);
        const nN = Math.max(2, ...nd.map(d_ => T.soCuon(dai(d_), H.he_so_tuyen.gia_tri)));
        ra.push(moi(RM, { voi: "A66", lang: "bot", nhanh: 2, n_nhanh: nN, voi_nhanh: "B51", nhanh_diem: nd, ba_chac: true }));
        if (qCanBot > 11.4) loi = `Đám cháy xăng dầu cần ${fmt(qCanBot, 1)} l/s bọt (~${Math.ceil(qCanBot / 5.7)} lăng LPB-600): nên gọi thêm xe bọt.`;
      } else {
        ra.push(moi(R1, { voi: "A66", lang: "bot", ba_chac: true }));
        if (qCanBot > 5.7) loi = `1 lăng bọt LPB-600 (~5,7 l/s) không đủ cho ${fmt(qCanBot, 1)} l/s cần: nên thêm lăng bọt hoặc xe hỗ trợ.`;
      }
    }
    else if (loai === "1a" || loai === "lang_gia") ra.push(moi(R1, { voi: "A66", lang: loai === "1a" ? 19 : 28, ba_chac: true }));
    else if (loai === "2b" || loai === "a_2b") {
      // E + 0422y + 0423w: Chỉ dùng chạc ba đã đặt nếu nằm gần chính xe & mục tiêu này (<= 40 m tới F và không kéo ngược ra xa), tránh hút nhầm chạc ba của xe khác ở bên kia bản đồ!
      const dPF = kc(P, F);
      const cbDat = (S.thiet_bi || [])
        .filter(t => t.ma === "chac_ba" && kc([t.lat, t.lng], F) <= 40 && kc([t.lat, t.lng], P) <= dPF + 25)
        .sort((a, b) => kc([a.lat, a.lng], F) - kc([b.lat, b.lng], F))[0];
      const sB = Math.max(Math.min(6, g0.sL * 0.5), Math.min(g0.sL - 4, g0.sMep - KC_BA_CHAC));
      const RM0 = cbDat ? (duongVoiNeXe(P, [cbDat.lat, cbDat.lng], boQuaXe, true) || cat(sB)) : cat(sB);
      const kqBC = cbDat ? { RM: RM0, bc: RM0[RM0.length - 1] } : viTriBaChacHopLe(RM0, F, boQuaXe);
      const RM = kqBC.RM, bc = kqBC.bc;
      const giuaRaw = duongVoiNeXe(bc, dauL, boQuaXe, false);
      const giua = (giuaRaw && giuaRaw.length >= 2 && dai(giuaRaw) <= Math.max(28, kc(bc, dauL) * 2.8)) ? giuaRaw : [bc, dauL];
      if (giua.length >= 2) giua[0] = [bc[0], bc[1]];
      const hai = xepHaiNhanh(RM, bc, [ben(bc, -1), ben(bc, 1)]);
      const nd = loai === "2b" ? hai : [hai[0], giua, hai[1]];
      const nN = Math.max(2, ...nd.map(d_ => T.soCuon(dai(d_), H.he_so_tuyen.gia_tri))); // giáo trình: mỗi nhánh 2 cuộn B; xa hơn thì thêm cuộn
      ra.push(moi(RM, { voi: "A66", lang: loai === "a_2b" ? 19 : 13, nhanh: nd.length, n_nhanh: nN, voi_nhanh: "B51", nhanh_diem: nd }));
    } else if (loai === "2a") {
      [-1, 1].forEach(j => { const dichJ = chech(j), gj = choDungLang(P, dichJ, 0, 0, boQuaXe); const rJ = (gj.R0 && gj.R0.length >= 2 && gj.L0 > 1) ? gj.R0 : (duongVoiNeXe(P, dichJ, boQuaXe, true) || [P, dichJ]); ra.push(moi(rJ, { voi: "A66", lang: 19, ba_chac: true })); });
    }
    if (!ra.length) return false;
    thayTuyenXe(ra);
    x.doi_hinh = loai; x.bay_dh = loai; x.khong_tu_bay = false;
    if (!imLang) { nhac(`Xe ${S.xe.indexOf(x) + 1}: đã bày ${DOI_HINH[loai]} (${ra.reduce((s_, t) => s_ + (+t.nhanh || 1), 0)} lăng)${choCat(k) ? ` · chờ ${LOAI_CHAY[loaiDam(k)].cho} rồi mới phun` : ""}.${loi ? " " + loi : ""}`, loi ? 7000 : 4500); doi(); }
    return true;
  }
  // Máy gợi ý bài theo loại cháy, lượng nước cần lúc xe tới, quãng xa và số người trên xe
  function goiYDoiHinh(x) {
    const ds = dsDam(); if (!ds.length) return { k: "1b", ly: "chưa có đám cháy" };
    const k = damGan([x.lat, x.lng]), lc = loaiDam(k), d = ds[k], Lx = dai(duongQuaCong(hongBom(x), [d.lat, d.lng]) || [[x.lat, x.lng], [d.lat, d.lng]]);
    const kh = KQ.keHoach && KQ.keHoach[x.id], nNg = kh ? kh.nguoi.length : (x.kip != null ? +x.kip : 6), mp = KQ.mp;
    if (lc === "long") return { k: "bot", ly: "xăng dầu cháy: phun bọt (giáo trình bài X)" };
    if ((lc === "xe" || lc === "dien") && Lx <= DAI_RULO + 5) return { k: "rulo", ly: lc === "xe" ? "cháy xe, gần xe chữa cháy: lăng Ru-lô (bài II)" : "cháy điện nhỏ, sau khi cắt điện: lăng Ru-lô (bài II)" };
    if (lc === "khi") return { k: "2b", ly: "khí đốt: khóa van trước, 2 lăng B làm mát bình và xung quanh" };
    const b = mp && mp.buoc[Math.min(mp.buoc.length - 1, Math.round(((+x.t_den || 0) + 3) / 0.5))], Qc = b && b.dam && b.dam[k] ? b.dam[k].Qcan : 0;
    const nL = Math.max(1, Math.ceil(Qc / 3.7 - 1e-9)); // lăng 13 mm ở 40 m ≈ 3,7 l/s (Bảng 77)
    const xa = Lx > 60; // quá 3 cuộn thì dùng đường vòi A cho đỡ tụt áp — ngưỡng giả định
    if (nNg <= 4) return { k: xa ? "1a" : "1b", ly: `kíp ${nNg} người: chỉ làm được 1 lăng` };
    // 0424m (ní: "mặc định là 2 lăng b nhé"): mặc định gợi ý 2 lăng B (ba chạc) cho mọi xe đủ kíp
    return { k: "2b", ly: nL >= 3 ? `mặc định 2 lăng B (ba chạc) — đám cần khoảng ${nL} lăng B, có thể chọn 2 lăng A` : "mặc định 2 lăng B (ba chạc chia 2 nhánh)" };
  }
  function lapDoiHinh(x, kh) {
    const m = mauXe(x.mau), hx = +x.huong || 0, dl = m.dai_mm ? m.dai_mm / 1000 : 1, tDen = +x.t_den || 0, tX = tDen + 5 / 60;
    const tam = [x.lat, x.lng], P = hongBom(x), Pp = diem(P[0], P[1], 1.0, hx + 90);
    const lich = [], cuoi = {}, rai = {};
    const them = (n, viec, t0, t1, tu, den, duong, nhin_ve) => { lich.push({ nguoi: n.so, vai: n.vai, viec, tu_phut: t0, den_phut: Math.max(t0, t1), tu, den, duong, nhin_ve }); cuoi[n.so] = { p: den, t: Math.max(t0, t1) }; };
    const diBo = (n, viec, t0, den) => { const tu = cuoi[n.so].p; if (kc(tu, den) < 0.3) return t0; const d = duongQuaCong(tu, den); const t1 = t0 + dai(d) / V_DI / 60; them(n, viec, t0, t1, tu, den, d); return t1; };
    const dung = (n, viec, t0, t1, nhin_ve) => { if (t1 > t0) them(n, viec, t0, t1, cuoi[n.so].p, cuoi[n.so].p, null, nhin_ve); };
    const doc = (Dd, a, b) => a <= b ? doanCon(Dd, a, b) : doanCon(Dd, b, a).reverse();
    let iSau = 0;
    const tScba = (x && x.dung_scba) ? (((D && D.trien_khai && D.trien_khai.tham_so && D.trien_khai.tham_so.t_deo_scba_s && D.trien_khai.tham_so.t_deo_scba_s.gia_tri) || 15) / 60) : 0;
    kh.nguoi.forEach(n => { // xuống xe: TT cửa phải cabin, lái xe cửa trái, chiến sĩ hai cửa sau (giãn khe >= 1,4 m)
      const p = n.vai === "chi_huy" ? diem(...diem(x.lat, x.lng, dl / 2 - 1.0, hx), 2.1, hx + 90)
        : n.vai === "lai_xe" ? diem(...diem(x.lat, x.lng, dl / 2 - 1.0, hx), 2.1, hx - 90)
        : diem(...diem(x.lat, x.lng, -0.4 - 1.4 * Math.floor(iSau / 2), hx), 2.1, hx + (iSau++ % 2 ? -90 : 90));
      cuoi[n.so] = { p: tam }; them(n, "xuống xe", tDen, tX, tam, p);
      if (tScba > 0 && (n.vai === "so_1" || n.vai === "so_2" || n.vai === "trinh_sat")) dung(n, "đeo mặt nạ cách ly SCBA", tX, tX + tScba);
    });
    // 04/12 (ní): vật cản giao cho xe này -> cử đội 2 người (số 4 + số 3) cùng xử lý; chỉ cắt cầu dao/gas thì 1 người; bài đội hình tự dồn việc theo mục "Chú ý"
    const cat_ = catNguon(), catXe = cat_ && cat_.x && cat_.x.id === x.id ? cat_ : null;
    const vcXe = (S.vat_can || []).filter(v => !v.de_nguyen && v.xu_ly === x.id)
      .concat((S.cong || []).filter(c => c.bi_khoa && c.xu_ly === x.id).map(c => ({ id: "cong_" + c.id, lat: c.lat, lng: c.lng, loai: "cua_cuon", ten_rieng: "phá khóa " + (c.ten || "cổng") })));
    // 0418j: Ưu tiên rút người đang rảnh/thêm (so >= 7) trước khi rút Số 4, Số 3 khỏi đội hình rải vòi!
    const ngThem = kh.nguoi.filter(n => n.so >= 7);
    const uuDon = ngThem.concat([kh.nguoi.find(n => n.vai === "so_4"), kh.nguoi.find(n => n.vai === "so_3")].filter(Boolean));
    const doiDon = vcXe.length
      ? uuDon.slice(0, 2)
      : (catXe ? uuDon.slice(0, 1) : []);
    const vai = v => kh.nguoi.find(n => n.vai === v && !doiDon.includes(n));
    // T3: Xe chưa nhận việc nào (không tuyến vòi, không truyền nước, không dọn vật cản/cắt điện, không cứu nạn, không giao tay) -> kíp đứng thẳng hàng gọn cạnh xe chờ việc!
    const coViecKhac = (S.cuu_nan || []).some(c => c.xe === x.id) || (x.chi_dinh && Object.values(x.chi_dinh).some(a => Array.isArray(a) && a.length)) || (S.viec_giao || []).some(g => (g.loai_xe === "xe" && g.xe_id === x.id) || g.xe === "xe:" + x.id);
    const coTiepNuoc = S.xe.some(v => String(v.nguon) === String(x.id)) || (S.thiet_bi || []).some(t => laXeBon(t) && t.bom_kt_id === x.id);
    if (!(kh.tuyen && kh.tuyen.length) && !coTiepNuoc && !vcXe.length && !catXe && !coViecKhac) {
      return raViecTheoGiao(x, kh);
    }
    if (doiDon.length) {
      doiDon.forEach((nguoiDon, idxD) => {
        let t = tX;
        if (catXe && idxD === 0) { const p = diem(catXe.cd.lat, catXe.cd.lng, 0.8, 180); t = diBo(nguoiDon, catXe.cd.loai === "gas" ? "chạy tới van gas" : "chạy tới cầu dao", t, p); dung(nguoiDon, catXe.cd.loai === "gas" ? "khóa van gas" : "cắt cầu dao", t, t + T_THAO_CAT, [catXe.cd.lat, catXe.cd.lng]); t += T_THAO_CAT; }
        vcXe.forEach(v => {
          const o = VAT_CAN[v.loai] || VAT_CAN.vat_lieu;
          const gocDung = (+v.huong || 0) + (idxD === 0 ? 90 : -90);
          const p = diem(v.lat, v.lng, o.r / 2 + 0.9, gocDung), td = o.t || T_DON;
          t = diBo(nguoiDon, "tới vật cản", t, p);
          dung(nguoiDon, `xử lý ${o.ten.toLowerCase()}`, t, t + td, [v.lat, v.lng]);
          t += td;
        });
        // 04/12 (ní): phá dỡ / dọn vật cản xong -> đi về đứng gọn cạnh xe chờ nhận nhiệm vụ!
        const pVeXe = diem(...diem(P[0], P[1], 1.6 + 1.5 * idxD, hx + 180), 1.6, hx + 90);
        const tVe = diBo(nguoiDon, "phá dỡ xong, về xe", t, pVeXe);
        dung(nguoiDon, "chờ nhận nhiệm vụ cạnh xe", tVe, 60, tam);
      });
    }
    // các đường: M0, M1 (đường chính), B0..B2 (nhánh sau ba chạc M0, cùng góc với hình vẽ nhánh của module vẽ: 70°)
    let ds = (kh.tuyen || []).map(kt => ({ kt, g: S.tuyen.find(t => t.id === kt.id) })).filter(o => o.g && o.g.diem.length >= 2);
    const nhanXe = S.xe.filter(v => String(v.nguon) === String(x.id)).concat((S.thiet_bi || []).filter(t => laXeBon(t) && t.bom_kt_id === x.id));
    const loai = chonDoiHinh(x, ds);
    const DUONG = {};
    if (loai === "truyen") { const v = nhanXe[0], Dt = duongBo(P, [v.lat, v.lng]); DUONG.M0 = { D: Dt, L: dai(Dt), n: Math.max(1, T.soCuon(dai(Dt), H.he_so_tuyen.gia_tri)) }; }
    ds.slice(0, 2).forEach((o, i) => {
      let Dd = o.g.diem;
      if (o.g.ra_xuong != null && Array.isArray(o.g.diem_nuoc) && o.g.diem_nuoc.length >= 2) {
        const nBo = Math.max(2, o.g.diem.length - (o.g.diem_nuoc.length - 1));
        Dd = o.g.diem.slice(0, nBo);
      }
      const L_ = dai(Dd);
      DUONG["M" + i] = { D: Dd, L: L_, n: Math.max(1, T.soCuon(L_, H.he_so_tuyen.gia_tri)), id: o.g.id, voiB: o.g.voi === "B51" };
    });
    if (DUONG.M0 && ds[0] && +ds[0].g.nhanh > 1) { // nhánh sau ba chạc: đường thật (tự bày đội hình) hoặc nhánh ngắn 8 m như cũ
      const g0 = ds[0].g, k = +g0.nhanh;
      for (let j = 0; j < k; j++) {
        const nd = duongNhanh(g0, j);
        const catA = laCatLangA(g0, x);
        DUONG["B" + j] = { D: nd, L: Math.max(0.5, dai(nd)), n: Math.max(1, +g0.n_nhanh || 2), cha: "M0",
          id: (g0.nhanh_diem || catA) ? g0.id + "_b" + j : null, voiB: !(catA && j === 1) && (g0.voi_nhanh || "B51") === "B51" };
      }
    }
    const tPhunCua = o => (o.g && o.g.t_tk_tay) ? ((+x.t_den || 0) + Math.max(0.15, +o.g.t_trien_khai || 0.5)) : o.kt.t_phun;
    const tRaiCua = o => (o.g && o.g.t_tk_tay) ? Math.max(tX + 0.08, tPhunCua(o) - 8 / 60)
      : (+o.g.nhanh > 1 && !laCatLangA(o.g, x) && (o.g.voi_nhanh || "B51") === "B51" ? o.kt.t_rai_nhanh_xong : o.kt.t_rai_xong);
    let tPhun = ds.length ? Math.min(...ds.map(tPhunCua)) : null; const tRaiXong = ds.length ? Math.max(...ds.map(tRaiCua)) : null;
    if (tPhun != null && DUONG.M0 && choCat(damGan(DUONG.M0.D[DUONG.M0.D.length - 1]))) tPhun = Math.max(tPhun, tCatNguon()); // chờ cắt điện / khóa van
    // nguồn hút: trụ / mặt nước gần xe (≤ 40 m) khi xe lấy nước ngoài
    const coHut = x.nguon === "tru";
    const nguonHut = (() => { if (!coHut) return null; const t_ = truCuaXe(x); if (t_ && kc([t_.lat, t_.lng], tam) <= KC_NOI_TRU + 20) return [t_.lat, t_.lng]; return diem(...diem(x.lat, x.lng, -dl / 2 - 2, hx), 3, hx - 90); })();
    if (loai && DUONG.M0) {
      const nNhanhM0 = DUONG.B2 ? 3 : (DUONG.B1 ? 2 : 1);
      const { nv, sau } = nhiemVu(loai, DUONG.M0.n, DUONG.M1 ? DUONG.M1.n : 0, coHut, nNhanhM0, ds[0] && laCatLangA(ds[0].g, x));
      // thiếu số: theo mục "Chú ý" — thiếu số 3 và 4 thì số 1 làm thêm việc số 2, số 2 làm thêm việc số 3, số 4; thiếu 1 số thì số kề làm thay
      const co = r => !!vai(r), gop = (tu, den) => { if (!nv[tu]) return; nv[den] = nv[den].concat(nv[tu].filter(t => t.k !== "lay")); if (!sau[den] && sau[tu]) sau[den] = sau[tu]; delete nv[tu]; delete sau[tu]; };
      if (!co("so_3") && !co("so_4")) { const v2 = nv.so_2, s2 = sau.so_2; nv.so_2 = [{ k: "lay" }]; gop("so_3", "so_2"); gop("so_4", "so_2"); nv.so_1 = nv.so_1.concat((v2 || []).filter(t => t.k !== "lay")); if (s2 && !sau.so_2) sau.so_2 = s2; }
      else { if (!co("so_4")) gop("so_4", "so_3"); if (!co("so_3")) gop("so_3", co("so_4") ? "so_4" : "so_2"); }
      if (!co("so_2")) gop("so_2", "so_1");
      // vị trí trên đường: đi giữa hai đường qua gốc (họng bơm) hoặc qua ba chạc
      const len = Lk => DUONG[Lk].L, pt = (Lk, s) => diemDoc(DUONG[Lk].D, Math.max(0, Math.min(len(Lk), s)));
      const veGoc = (Lk, s) => DUONG[Lk].cha ? doc(DUONG[Lk].D, s, 0).concat(doc(DUONG.M0.D, len("M0"), 0)) : doc(DUONG[Lk].D, s, 0);
      const duongGiua = (a, b) => { // a, b: {L, s}
        if (a.L === b.L) return doc(DUONG[a.L].D, a.s, b.s);
        if (DUONG[a.L].cha === "M0" && DUONG[b.L].cha === "M0") return doc(DUONG[a.L].D, a.s, 0).concat(doc(DUONG[b.L].D, 0, b.s));
        if (a.L === "M0" && DUONG[b.L].cha === "M0") return doc(DUONG.M0.D, a.s, len("M0")).concat(doc(DUONG[b.L].D, 0, b.s));
        if (b.L === "M0" && DUONG[a.L].cha === "M0") return doc(DUONG[a.L].D, a.s, 0).concat(doc(DUONG.M0.D, len("M0"), b.s));
        return veGoc(a.L, a.s).concat(veGoc(b.L, b.s).reverse());
      };
      // lịch chưa co giãn (giây sau khi xuống xe)
      const lichS = {}, vRaiB = N.tocDoRaiVoiB(D.trien_khai);
      Object.entries(nv).forEach(([r, ts]) => {
        const n = vai(r); if (!n) return;
        let t = 0, o = { L: "M0", s: 0 }; const v = [];
        const di = (den, viec, vt) => { const d = duongGiua(o, den), l_ = dai(d); if (l_ > 0.3) { v.push({ viec, t0: t, t1: t + l_ / (vt || V_CHAY), d }); t += l_ / (vt || V_CHAY); } o = den; };
        ts.forEach(tk => {
          if (tk.L && !DUONG[tk.L]) return; // đường không có (vd chọn bài 2 đường mà chỉ có 1 đường vòi)
          if (tk.k === "lay") { v.push({ viec: "lấy vòi, lăng ở khoang sau", t0: t, t1: t + T_LAY, toi: P }); t += T_LAY; }
          else if (tk.k === "ve_xe") { di({ L: "M0", s: 0 }, "về xe lấy cuộn vòi bù"); v.push({ viec: "lấy cuộn vòi", t0: t, t1: t + T_LAY, toi: P }); t += T_LAY; }
          else if (tk.k === "hut") { v.push({ viec: nguonHut && truNuoc().some(q => q[0] === nguonHut[0] && q[1] === nguonHut[1]) ? "rải vòi A từ xe ra trụ, nối trụ" : "cùng lái xe làm ống hút", t0: t, t1: t + T_HUT, toi: nguonHut, hut: true }); t += T_HUT; o = { L: "M0", s: 0 }; }
          else if (tk.k === "toi") { const s = tk.s * len(tk.L); di({ L: tk.L, s }, tk.viec); }
          else if (tk.k === "rai") {
            const Lk = tk.L, l = len(Lk) / DUONG[Lk].n, a = DUONG[Lk].cha ? 0 : tk.c * l, b = DUONG[Lk].cha ? len(Lk) : Math.min(len(Lk), (tk.c + 1) * l);
            if (b - a < 0.3) return;
            const dau = tk.ve ? b : a; di({ L: Lk, s: dau }, tk.ve ? "xách cuộn vòi chạy lên" : (DUONG[Lk].cha ? "chạy lên ba chạc" : "xách cuộn vòi"));
            const tl = (b - a) / (DUONG[Lk].voiB ? vRaiB : V_RAI);
            v.push({ viec: tk.nhan || (tk.ve ? "rải vòi về phía xe" : "rải vòi lên hướng lửa"), t0: t, t1: t + tl, d: doc(DUONG[Lk].D, dau, tk.ve ? a : b), rai: { Lk, a, b, ve: tk.ve } });
            t += tl; o = { L: Lk, s: tk.ve ? a : b };
            v.push({ viec: "nối đầu nối", t0: t, t1: t + T_NOI }); t += T_NOI;
          } else if (tk.k === "keo") { // vòi gấp: kéo cả đường từ xe lên
            const Lk = tk.L, tl = len(Lk) / (DUONG[Lk].voiB ? vRaiB : V_GAP);
            v.push({ viec: tk.nhan || "cầm lăng kéo vòi gấp lên", t0: t, t1: t + tl, d: doc(DUONG[Lk].D, 0, len(Lk)), rai: { Lk, a: 0, b: len(Lk), ve: false } });
            t += tl; o = { L: Lk, s: len(Lk) };
          } else if (tk.k === "theo") { // gỡ vòi, cầm đầu nối thứ (tre+1) chạy theo, dừng sau người trước một cuộn
            const Lk = tk.L, l = len(Lk) / DUONG[Lk].n, s = Math.max(0, len(Lk) - (tk.tre === 1 ? 0 : (tk.tre - 1) * l)), tl = s / V_GAP;
            v.push({ viec: "gỡ vòi, cầm đầu nối chạy theo", t0: t + T_LAY * tk.tre * 0.3, t1: t + T_LAY * tk.tre * 0.3 + tl, d: doc(DUONG[Lk].D, 0, s) });
            t += T_LAY * tk.tre * 0.3 + tl; o = { L: Lk, s };
          }
        });
        lichS[r] = { v, o };
      });
      // co giãn vào khung có nguồn: rải xong đúng t_rai_xong (keHoachKip); truyền nước thì lấy 3 phút sau khi xuống xe (giả định)
      const raiB = e => e.rai && DUONG[e.rai.Lk].voiB;
      const nhomThoiGian = Object.values(lichS).map(({ v }) => ({
        tong: v.at(-1)?.t1 || 0,
        coDinh: v.reduce((s, e) => s + (raiB(e) ? e.t1 - e.t0 : 0), 0),
      }));
      const tMaxS = Math.max(1, ...nhomThoiGian.map(m => m.tong));
      const tDich = loai === "lang_gia_xe" ? (tX + 0.5) : (tRaiXong != null ? tRaiXong : tX + Math.max(1, tMaxS / 60));
      const khungS = (tDich - tX) * 60;
      // Co giãn các thao tác còn lại, giữ số giây rải B theo đúng mét và tốc độ đã đặt.
      const kS = Math.max(1e-6, Math.min(...nhomThoiGian.map(m => (khungS - m.coDinh) / Math.max(1, m.tong - m.coDinh))));
      Object.entries(lichS).forEach(([r, l]) => {
        const n = vai(r);
        let bu = 0;
        l.v.forEach(e => {
          const t0 = tX + (e.t0 * kS + bu) / 60;
          if (raiB(e)) bu += (e.t1 - e.t0) * (1 - kS);
          const t1 = tX + (e.t1 * kS + bu) / 60;
          if (e.d) them(n, e.viec, t0, t1, e.d[0], e.d[e.d.length - 1], e.d);
          else if (e.toi) { const tu = cuoi[n.so].p, dd = e.hut ? duongBo(tu, e.toi) : [tu, e.toi]; them(n, e.viec, t0, t1, tu, e.toi, dd); }
          else dung(n, e.viec, t0, t1);
          if (e.rai) {
            const { Lk, a, b, ve } = e.rai, id = DUONG[Lk].id;
            if (id != null) (rai[id] ||= []).push({ a, b, ve, t0, t1 });
          }
        });
        // vị trí sau khi rải xong
        const sv = sau[r] && (sau[r].L === "XE" || sau[r].L === "NOC_XE" || DUONG[sau[r].L]) ? sau[r] : null; if (!sv) { dung(n, "nhiệm vụ khác theo lệnh TT", cuoi[n.so].t, 60); return; }
        let p;
        if (sv.L === "NOC_XE") p = diem(x.lat, x.lng, dl * 0.14, hx);
        else if (sv.L === "XE") p = coHut && nguonHut ? diem(nguonHut[0], nguonHut[1], 1.2, huong(nguonHut, tam)) : diem(...diem(P[0], P[1], 1.6, hx + 180), 1.2, hx - 90);
        else {
          const Lk = sv.L, L_ = len(Lk), s = sv.s === "khop2" ? Math.max(0, L_ - 2 * L_ / DUONG[Lk].n) : sv.s === "bc" ? Math.max(0, L_ - L_ / DUONG[Lk].n) : sv.s === "giua" ? Math.min(L_, 1.5 * L_ / DUONG[Lk].n) : sv.s * L_;
          const a = pt(Lk, s), b = pt(Lk, Math.min(L_, s + 1)), c0 = pt(Lk, Math.max(0, s - 1)), h = huong(kc(a, b) > 0.1 ? a : c0, kc(a, b) > 0.1 ? b : a);
          p = sv.lech ? diem(a[0], a[1], Math.abs(sv.lech), h + (sv.lech > 0 ? 90 : -90)) : a;
        }
        const t1 = diBo(n, sv.phun ? "vào vị trí lăng" : sv.viec, cuoi[n.so].t, p);
        if (sv.phun && tPhun != null) { dung(n, "cầm lăng sẵn sàng", t1, tPhun); dung(n, sv.viec, Math.max(t1, tPhun), 60); } else dung(n, sv.viec, t1, 60);
      });
      kh.doi_hinh = loai;
    }
    // lái xe: đứng trực tại họng bơm & bảng điều khiển bơm (khi lấy nước trụ thì số 4 đi mở trụ/rải vòi A; chỉ hỗ trợ khi hút ống cứng sát xe)
    const lx = vai("lai_xe");
    // 04/12 (ní: "chỉ huy xe này không giao cháy mà chạy đến như đúng rồi"): rà theo việc đã giao — xe không có việc chữa cháy, không tuyến lăng thì không bơm, không trinh sát lửa
    const coViecChayXe = (S.viec_giao || []).some(g => g.loai_xe === "xe" && g.xe_id === x.id && g.loai_viec === "chay");
    const khongChay = !coViecChayXe && !(DUONG.M0 && DUONG.M0.D);
    if (lx && khongChay) dung(lx, "trực xe, giữ liên lạc", tX, 60);
    else if (lx) {
      let t = tX;
      const laTruNuoc = !!(nguonHut && truNuoc().some(q => q[0] === nguonHut[0] && q[1] === nguonHut[1]));
      if (coHut && nguonHut && !laTruNuoc && kc(tam, nguonHut) <= 8) { t = diBo(lx, "cùng số 4 làm ống hút", t, diem(nguonHut[0], nguonHut[1], 1.2, huong(nguonHut, tam) + 40)); dung(lx, "cùng số 4 làm ống hút", t, t + T_HUT / 60 * 0.6); t += T_HUT / 60 * 0.6; }
      t = diBo(lx, "ra họng bơm", t, Pp); const tn = Math.max(t, tX + 0.15); dung(lx, "chờ đầu vòi", t, tn); dung(lx, "lắp vòi vào họng ra của bơm", tn, tn + 4 / 60);
      const tb = tPhun != null ? Math.max(tn + 4 / 60, tPhun - 10 / 60) : tn + 4 / 60; dung(lx, "chuẩn bị bơm", tn + 4 / 60, tb); dung(lx, coHut ? "điều khiển bơm hút, phun nước" : "điều khiển bơm", tb, 60);
    }
    // tổ trưởng: chạy trước theo đường chính chọn vị trí ba chạc / lăng, đứng lệch 3 m quan sát, ra lệnh bơm, hô "Xong"
    const tt = vai("chi_huy"), dg = dsDam().length ? dsDam()[damGan(tam)] : null;
    if (tt) {
      const D0 = DUONG.M0 && DUONG.M0.D;
      if (D0) {
        const L0 = dai(D0), a = diemDoc(D0, Math.max(0, L0 - 4)), b = diemDoc(D0, Math.max(0, L0 - 5)), pCH = diem(a[0], a[1], 3, huong(b, a) - 90);
        const d = doc(D0, 0, Math.max(0, L0 - 4)).concat([pCH]), t1 = tX + dai(d) / V_CHAY / 60;
        them(tt, "dẫn tổ, chọn vị trí đặt ba chạc, lăng", tX, t1, cuoi[tt.so].p, pCH, [cuoi[tt.so].p].concat(d)); dung(tt, "quan sát, ra lệnh bơm", t1, tPhun || t1 + 1); dung(tt, "chỉ huy chữa cháy", Math.max(t1, tPhun || t1 + 1), 60);
      } else if (khongChay) {
        // chỉ huy đi theo việc ĐẦU TIÊN của xe (thứ tự ↑↓ ở thẻ xe), đứng cách điểm việc ~3 m phía xe (giả định); không có việc thì đứng cạnh xe chờ lệnh
        const g0 = thuTuViecXe(x)[0], v0 = g0 ? dsViecCanXuLy().find(q => q.loai === g0.loai_viec && String(q.id) === String(g0.viec_id)) : null;
        if (v0 && v0.p) { const pCH = diem(v0.p[0], v0.p[1], 3, huong(v0.p, tam)); const t1 = diBo(tt, "chỉ huy " + v0.ten.toLowerCase(), tX, pCH); dung(tt, "chỉ huy " + v0.ten.toLowerCase(), t1, 60); }
        else dung(tt, "chờ lệnh", tX, 60);
      } else if (dg) { const dT = duongQuaCong(cuoi[tt.so].p, [dg.lat, dg.lng]), p = diemDoc(dT, Math.max(0, dai(dT) - 6)); const t1 = diBo(tt, "trinh sát đám cháy", tX, p); dung(tt, "chỉ huy", t1, 60); }
      else dung(tt, "chỉ huy", tX, 60);
    }
    // còn ai chưa có việc (kíp đông hơn bài): cảnh giới lối vào hoặc dự bị sau xe (giãn khe >= 1,5 m)
    kh.nguoi.filter(n => !lich.some(e => e.nguoi === n.so && e.den_phut >= 59)).forEach((n, j) => {
      const c = S.cong.length ? S.cong.slice().sort((a, b) => kc([a.lat, a.lng], tam) - kc([b.lat, b.lng], tam))[0] : null;
      const viec = j === 0 && c ? "cảnh giới lối vào" : "dự bị sau xe";
      const p = j === 0 && c ? diem(c.lat, c.lng, 2.5, huong([c.lat, c.lng], tam)) : diem(...diem(P[0], P[1], 1.6 + 1.5 * j, hx + 180), 1.6, hx + 90);
      const t1 = diBo(n, viec, cuoi[n.so] ? cuoi[n.so].t : tX, p); dung(n, viec, t1, 60);
    });
    kh.lich = lich; kh.rai = rai;
    return raViecTheoGiao(x, kh);
  }
  function lapLichCatLangA(moc, tuyen, keHoach) {
    const vRaiB = N.tocDoRaiVoiB(D.trien_khai);
    for (const sk of moc) {
      if (sk.kieu !== "cat_a_2b") continue;
      const g = tuyen.find(t => t.goc.id === sk.tuyen_id)?.goc, kh = keHoach[sk.xe];
      if (!g || !kh?.lich || !kh.rai) continue;
      const [trai, A, phai] = [0, 1, 2].map(j => duongNhanh(g, j));
      const bc = A[0], L_A = dai(A);
      const coSo3 = kh.nguoi.some(n => n.vai === "so_3");
      for (const n of kh.nguoi) {
        const nhanh = n.vai === "so_2" ? phai : (n.vai === (coSo3 ? "so_3" : "so_1") ? trai : null);
        const thuA = n.vai === "so_1" || n.vai === "so_4";
        if (!nhanh && !thuA) continue;
        const cu = kh.lich.find(e => e.nguoi === n.so && e.tu_phut <= sk.t0 && sk.t0 < e.den_phut);
        if (!cu) continue;
        const them = (viec, t0, t1, tu, den, duong, nhin_ve) => {
          if (t1 > t0) kh.lich.push({ nguoi: n.so, vai: n.vai, viec, tu_phut: t0, den_phut: t1, tu, den, duong, nhin_ve });
        };
        cu.den_phut = sk.t0;
        if (thuA) {
          const s = n.vai === "so_1" ? L_A : .85 * L_A;
          const ve = doanCon(A, 0, s).reverse();
          them("thu lăng A về ba chạc", sk.t0, sk.tThuXong, cu.den, bc, [cu.den, ...ve], bc);
        }
        const p = thuA ? bc : cu.den;
        if (nhanh) {
          const dau = nhanh.at(-1);
          const tRaiXong = sk.tThuXong + dai(nhanh) / (60 * vRaiB);
          if (!thuA) them("chờ lăng A thu xong", sk.t0, sk.tThuXong, p, p, null, bc);
          them("rải vòi B từ ba chạc", sk.tThuXong, tRaiXong, bc, dau, nhanh, dau);
          them("lắp lăng B, chờ nước", tRaiXong, sk.t1, dau, dau, null, dau);
          them("phun lăng B", sk.t1, 60, dau, dau, null, dau);
        } else {
          const pTruc = diem(bc[0], bc[1], n.vai === "so_1" ? 1 : 1.6, huong(bc, A.at(-1)) + (n.vai === "so_1" ? 90 : -90));
          them("trực ba chạc", sk.tThuXong, 60, pTruc, pTruc, null, A.at(-1));
        }
      }
      for (const j of [0, 2]) {
        const nd = j === 0 ? trai : phai;
        const dNhanh = dai(nd);
        kh.rai[g.id + "_b" + j] = [{ a: 0, b: dNhanh, t0: sk.tThuXong, t1: sk.tThuXong + dNhanh / (60 * vRaiB) }];
      }
    }
  }
  // JOB-SUA-9: Rà lại lịch việc cả kíp của 1 xe theo đúng danh sách việc đã giao (thứ tự ↑↓ trong S.viec_giao).
  // Mọi thay đổi giao / bỏ / đổi thứ tự việc đều đi qua tính toán -> lapDoiHinh -> raViecTheoGiao.
  function raViecTheoGiao(x, kh) {
    if (!x || !kh || !N || typeof N.raViecTheoGiao !== "function") return kh;
    const dsAll = dsViecCanXuLy(false);
    const viecDs = thuTuViecXe(x).map(g => {
      const v = dsAll.find(q => q.loai === g.loai_viec && String(q.id) === String(g.viec_id));
      const o = { loai_viec: g.loai_viec, ten: v ? v.ten : g.loai_viec, p: v ? v.p : null };
      if (g.loai_viec === "duong_bang") {
        const db = (S.duong_bang || []).find(q => String(q.id) === String(g.viec_id));
        const td = db && _tienDoBangTam ? _tienDoBangTam[db.id] : null;
        const doiXe = td && Array.isArray(td.ds_doi) ? td.ds_doi.find(d => d.loai === "xe" && d.id === x.id) : null;
        const pdXe = td && Array.isArray(td.phan_doan) ? td.phan_doan.find(d => d.loai === "xe" && d.id === x.id) : null;
        o.co_san = db ? db.co_san !== false : true;
        o.diem_bang = db ? db.diem : null;
        o.t_bat_dau_bang = td ? td.t_bat_dau : null;
        o.t_xong_bang = td ? td.t_xong : null;
        o.t_toi_xe = doiXe ? doiXe.t_toi : null;
        if (pdXe) {
          o.s_bat_dau_xe = pdXe.s_bat_dau;
          o.s_ket_thuc_xe = pdXe.s_ket_thuc;
          o.huong_xe_bang = pdXe.huong;
        }
      }
      return o;
    });
    const coTiepKT = S.xe.some(v => String(v.nguon) === String(x.id)) || (S.thiet_bi || []).some(t => laXeBon(t) && t.bom_kt_id === x.id);
    const coChay = viecDs.some(v => v.loai_viec === "chay" || v.loai_viec === "chay_vung") || (viecDs.length === 0 && (S.tuyen.some(t => t.xe === x.id) || coTiepKT));
    return N.raViecTheoGiao(kh, {
      goc_xe: [x.lat, x.lng],
      huong_xe: +x.huong || 0,
      t_den: +x.t_den || 0,
      viec_ds: viecDs,
      co_chay: coChay,
      duong_di: (a, b) => DD ? (duongQuaCong(a, b) || [a, b]) : [a, b],
      v_di: V_DI,
    });
  }
  let KQ = null, canhCuoi = null;
  const buocT = () => KQ && KQ.mp ? KQ.mp.buoc[Math.min(KQ.mp.buoc.length - 1, Math.round(S.t / 0.5))] : null;
  function trangThaiTuyen(i) {
    const b = buocT(); if (!b) return null;
    const ds = KQ.mp.muc.map((m, j) => m === i ? b.dangPhun[j] : null).filter(Boolean);
    return { phun: ds.some(d => d.phun), toi: ds.some(d => d.toi) };
  }

  // ---------------- vẽ lên bản đồ ----------------
  const dangChon = (loai, id) => S.chon && S.chon.loai === loai && S.chon.id === id;
  const cumXe = () => { const c = S.chon; if (!c) return null; if (c.loai === "xe") return c.id; if (c.loai === "tuyen") { const t = S.tuyen.find(v => v.id === c.id); return t && t.xe; } if (c.loai === "nguoi") { const n = S.nguoi.find(v => v.id === c.id); return n && n.xe; } return null; };
  const icon = (hinh, so, chonN) => L.divIcon({ className: "nhan" + (chonN ? " chon" : ""), html: `<div class="h">${hinh}</div>${so != null ? `<span class="s">${so}</span>` : ""}`, iconSize: [22, 22], iconAnchor: [11, 11] });
  // biểu tượng bằng hình (cùng kiểu với ô bấm, 30/11/2026); chưa có hình thì hiện emoji dự phòng
  const anhIcon = (src, du, so, chonN, w, h) => L.divIcon({ className: "nhan anh" + (chonN ? " chon" : ""), html: `<div class="h"><img src="${src}" alt="" style="width:${w}px;height:${h}px;object-fit:contain;filter:${window.HinhVe && HinhVe.VIEN ? HinhVe.VIEN : ""}" data-fb-txt="${esc(du)}"></div>${so != null ? `<span class="s">${so}</span>` : ""}`, iconSize: [w, h], iconAnchor: [w / 2, h / 2] });
  let henRe = null;
  function gan(mk, loai, id, ten) { // 01/12: khi đang cầm công cụ đặt món (cheDo !== "chon"), ưu tiên cắm món mới thay vì bấm nhầm chọn tường/vật thể cũ
    mk._loai = loai; mk._ma = id;
    mk.on("click", e => {
      const tbLe = loai === "tb" && xeDangGiao ? S.thiet_bi.find(t => t.id === id && _tbLe.cfgCua(t)) : null;
      if (tbLe && (cheDo === "chon" || cheDo === "giao_viec") && S.buoc === 3) {
        L.DomEvent.stop(e); clearTimeout(henRe);
        const { loai_xe, xe_id } = xeDangGiao;
        if (giaoViecChoXe(loai_xe, xe_id, "van_hanh_tb", id, true)) { doi(); veOGiaoChiTiet(); }
        return;
      }
      if (cheDo === "voi" && !dangVe && (loai === "xe" || (loai === "tb" && laXeBon((S.thiet_bi || []).find(t => t.id === id))))) { // 03/12: công cụ Kéo vòi -> bấm thẳng vào xe để bắt đầu
        L.DomEvent.stop(e); if (loai === "xe") batDauVe(S.xe.find(x => x.id === id)); else batDauVeBon(S.thiet_bi.find(t => t.id === id)); return;
      }
      if (cheDo === "giao_viec") {
        L.DomEvent.stop(e);
        const ll = e.latlng || (mk.getLatLng && mk.getLatLng());
        if (ll) thucHienGiaoViec([ll.lat, ll.lng]);
        return;
      }
      // JOB-SUA-3: Ưu tiên giao việc 2 chiều ở mọi tab con Bước 3 (3a/3b/3c), báo rõ ở Bước 2 & Bước 4
      const laCongKhoa = loai === "cong" && (S.cong || []).some(c => c.id === id && c.bi_khoa);
      const laViec = ["chay", "chay_them", "chay_vung", "duong_bang", "cuu_nan", "vat_can", "cau_dao"].includes(loai) || laCongKhoa;
      const laXeBam = (loai === "xe") || (loai === "tb" && (S.thiet_bi || []).some(t => t.id === id && t.nhom === "xe"));
      if (cheDo === "chon" && laViec && xeDangGiao?.loai_xe === "tb") {
        const tb = S.thiet_bi.find(t => t.id === xeDangGiao.xe_id), p = e.latlng;
        if (p && giaoVungXeHoTro(tb, [p.lat, p.lng])) { L.DomEvent.stop(e); return; }
      }
      // 0420u: Giao việc 2 chiều cho Máy bơm nổi bằng cách bấm thẳng mục tiêu trên bản đồ (Xe CC / Xe bồn / Xuồng / Đám cháy)
      if (cheDo === "chon" && xeDangGiao && xeDangGiao.loai_xe === "tb") {
        const bnG = (S.thiet_bi || []).find(t => t.id === xeDangGiao.xe_id && t.ma === "may_bom_noi");
        if (bnG) {
          if (loai === "xe") {
            const xDich = S.xe.find(v => v.id === id);
            if (xDich) {
              L.DomEvent.stop(e); clearTimeout(henRe);
              bnG.che_do_bom = "cap_xe"; bnG.cap_xuong_id = null; bnG.nguoi_bom_tu = null;
              if (xDich.tru_id === bnG.id) {
                xDich.tru_id = null; if (xDich.nguon === "tru") xDich.nguon = mauXe(xDich.mau).khieng_tay ? "" : "tec";
                nhac(`Đã ngắt vòi cấp từ Máy bơm nổi sang Xe ${S.xe.indexOf(xDich) + 1}.`, 3000);
              } else {
                xDich.tru_id = bnG.id; xDich.nguon = "tru";
                nhac(`💧 Đã nối vòi từ Máy bơm nổi cấp nước cho Xe ${S.xe.indexOf(xDich) + 1}!`, 3500);
              }
              bayXe(); doi(); ghiLichSu(); veOGiaoChiTiet();
              return;
            }
          } else if (loai === "tb" && id !== bnG.id) {
            const tbDich = (S.thiet_bi || []).find(t => t.id === id);
            if (tbDich && laXuong(tbDich)) {
              L.DomEvent.stop(e); clearTimeout(henRe);
              if (bnG.che_do_bom === "cap_xuong" && bnG.cap_xuong_id === tbDich.id) {
                bnG.cap_xuong_id = null; bnG.che_do_bom = "cap_xe";
                nhac(`Đã ngắt vòi từ Máy bơm nổi ra ${tenNganXeViec("tb", tbDich.id)}.`, 3000);
              } else {
                bnG.che_do_bom = "cap_xuong"; bnG.cap_xuong_id = tbDich.id; bnG.nguoi_bom_tu = null;
                nhac(`🚤 Đã nối vòi từ Máy bơm nổi cấp cho ${tenNganXeViec("tb", tbDich.id)} phun chữa cháy!`, 3500);
              }
              doi(); ghiLichSu(); veOGiaoChiTiet();
              return;
            } else if (tbDich && laXeBon(tbDich)) {
              L.DomEvent.stop(e); clearTimeout(henRe);
              bnG.che_do_bom = "cap_xe"; bnG.cap_xuong_id = null; bnG.nguoi_bom_tu = null;
              if (tbDich.tru_id === bnG.id) {
                tbDich.tru_id = null; tbDich.voi_tru = null;
                nhac(`Đã ngắt vòi từ Máy bơm nổi sang ${tenNganXeViec("tb", tbDich.id)}.`, 3000);
              } else {
                tbDich.tru_id = bnG.id; tuNoiTru(tbDich, true);
                nhac(`💧 Đã nối vòi từ Máy bơm nổi cấp nước cho ${tenNganXeViec("tb", tbDich.id)}!`, 3500);
              }
              bayXe(); doi(); ghiLichSu(); veOGiaoChiTiet();
              return;
            }
          } else if (loai === "chay" || loai === "chay_them" || loai === "chay_vung") {
            L.DomEvent.stop(e); clearTimeout(henRe);
            bnG.che_do_bom = "chua_chay_bo"; bnG.cap_xuong_id = null;
            if (!bnG.nguoi_bom_tu) {
              const xGan = S.xe.slice().sort((a, b) => kc([bnG.lat, bnG.lng], [a.lat, a.lng]) - kc([bnG.lat, bnG.lng], [b.lat, b.lng]))[0];
              if (xGan) bnG.nguoi_bom_tu = { loai: "xe", id: xGan.id };
            }
            nhac(bnG.nguoi_bom_tu ? "🔥 Đã giao Máy bơm nổi kéo vòi lên bờ phun chữa cháy!" : "🔥 Đã chuyển bơm nổi sang phun trên bờ — nhớ chọn xe cử người cầm lăng!", 3800);
            doi(); ghiLichSu(); veOGiaoChiTiet();
            return;
          }
        }
        // Chiều ngược: từ Xuồng bấm Giao việc -> bấm thẳng vào Máy bơm nổi
        const xuG = (S.thiet_bi || []).find(t => t.id === xeDangGiao.xe_id && laXuong(t));
        const bnDich = loai === "tb" ? (S.thiet_bi || []).find(t => t.id === id && t.ma === "may_bom_noi") : null;
        if (xuG && bnDich) {
          L.DomEvent.stop(e); clearTimeout(henRe);
          if (bnDich.che_do_bom === "cap_xuong" && bnDich.cap_xuong_id === xuG.id) {
            bnDich.cap_xuong_id = null; bnDich.che_do_bom = "cap_xe";
            nhac(`Đã ngắt vòi từ Máy bơm nổi ra ${tenNganXeViec("tb", xuG.id)}.`, 3000);
          } else {
            bnDich.che_do_bom = "cap_xuong"; bnDich.cap_xuong_id = xuG.id; bnDich.nguoi_bom_tu = null;
            nhac(`🚤 Đã nối vòi từ Máy bơm nổi cấp cho ${tenNganXeViec("tb", xuG.id)}!`, 3500);
          }
          doi(); ghiLichSu(); veOGiaoChiTiet();
          return;
        }
      }
      // 04/12 (ní): ưu tiên xử lý giao việc cho 1 người PCCC cơ sở (xeDangGiao.loai_xe === "cs") trước laViec để giao được cả ở Bước 2 lẫn Bước 3!
      if (cheDo === "chon" && xeDangGiao && xeDangGiao.loai_xe === "cs") {
        const cs = (S.nguoi || []).find(v => v.id === xeDangGiao.xe_id);
        if (cs) {
          let loCS = null, idCS = id;
          if (loai === "tb") {
            const tbB = (S.thiet_bi || []).find(t => t.id === id);
            if (tbB && (tbB.ma === "binh_bot" || tbB.ma === "binh_co2")) loCS = "binh";
            else if (tbB && tbB.ma === "hong_vach_tuong") loCS = "hong_vt";
            else if (tbB && tbB.ma === "tru_nuoc") loCS = "tru";
          } else if (loai === "cau_dao") loCS = "cau_dao";
          else if (loai === "cuu_nan") loCS = "nan_nhan";
          else if (loai === "chay_vung") loCS = "chay_vung";
          else if (loai === "duong_bang") loCS = "duong_bang";
          else if (loai === "chay" || loai === "chay_them") {
            // 0417m: Nếu vừa bấm bình/họng/trụ ở cảnh >=2 đám cháy -> bấm vào lửa sẽ chỉ định đám cháy mục tiêu cho việc đó!
            const idxCho = xeDangGiao.cho_lua_idx;
            if (idxCho != null && Array.isArray(cs.viec_cs) && cs.viec_cs[idxCho] && ["binh", "hong_vt", "tru"].includes(cs.viec_cs[idxCho].loai)) {
              L.DomEvent.stop(e); clearTimeout(henRe);
              const dsD_ = dsDam();
              const dObj = loai === "chay" ? dsD_[0] : dsD_.find(q => q.id === id);
              const dK = dObj ? dObj.k : 0;
              cs.viec_cs[idxCho].dam = dK;
              xeDangGiao.cho_lua_idx = null;
              doi(); veOGiaoChiTiet();
              nhac(`✅ Đã chỉ định phun vào Đám cháy ${dK + 1}.`, 3000);
              return;
            }
            loCS = "chay"; idCS = loai === "chay" ? 0 : id;
            // 0427cl12 (ní: "tay không bắt giặc à"): cơ sở bấm thẳng vào lửa phải có bình / họng vách tường — tự lấy cái gần nhất chưa ai cầm, không có thì báo
            const daCoChay = Array.isArray(cs.viec_cs) && cs.viec_cs.some(q => q.loai === "chay" && String(q.id) === String(idCS));
            if (!daCoChay) {
              L.DomEvent.stop(e); clearTimeout(henRe);
              const dsD2 = dsDam(), dObj2 = loai === "chay" ? dsD2[0] : dsD2.find(q => q.id === id);
              const daCam = new Set((S.nguoi || []).flatMap(n2 => Array.isArray(n2.viec_cs) ? n2.viec_cs.filter(q => ["binh", "hong_vt"].includes(q.loai)).map(q => String(q.id)) : []));
              const pCS = [cs.lat, cs.lng];
              const ung = (S.thiet_bi || []).filter(t => (t.ma === "binh_bot" || t.ma === "binh_co2" || t.ma === "hong_vach_tuong") && !daCam.has(String(t.id)) && t.xe == null && t.lat != null)
                .sort((a, b) => kc(pCS, [a.lat, a.lng]) - kc(pCS, [b.lat, b.lng]))[0];
              if (!ung || kc(pCS, [ung.lat, ung.lng]) > 60) {
                nhac("⚠ PCCC cơ sở không dập tay không được — kéo 🧯 bình chữa cháy hoặc họng vách tường ra gần rồi bấm vào nó.", 5000);
                return;
              }
              cs.viec_cs = Array.isArray(cs.viec_cs) ? cs.viec_cs : [];
              const vcMoi = { loai: ung.ma === "hong_vach_tuong" ? "hong_vt" : "binh", id: ung.id };
              if (dObj2 && dsD2.length >= 2) vcMoi.dam = dObj2.k;
              cs.viec_cs.push(vcMoi);
              if (cs.viec_cs.length > (+cs.so || 1)) cs.so = cs.viec_cs.length;
              xeDangGiao.cho_lua_idx = null;
              doi(); veOGiaoChiTiet();
              nhac(`✅ Cơ sở lấy ${ung.ma === "hong_vach_tuong" ? "họng vách tường" : (ung.ma === "binh_co2" ? "bình CO2" : "bình bột")} gần nhất để dập đám cháy.`, 3500);
              return;
            }
          }
          if (loCS) {
            L.DomEvent.stop(e); clearTimeout(henRe);
            cs.viec_cs = Array.isArray(cs.viec_cs) ? cs.viec_cs : [];
            const idxC = cs.viec_cs.findIndex(q => q.loai === loCS && String(q.id) === String(idCS));
            if (idxC >= 0) {
              cs.viec_cs.splice(idxC, 1);
              xeDangGiao.cho_lua_idx = null;
            } else {
              cs.viec_cs.push({ loai: loCS, id: idCS });
              if (loCS === "duong_bang") {
                const dbCS = (S.duong_bang || []).find(q => String(q.id) === String(idCS));
                if (dbCS && dbCS.co_san !== false) dbCS.co_san = false;
              }
              // Tự tăng số người theo số việc nếu đang ít hơn số việc (vẫn cho người dùng chỉnh tay)
              if (cs.viec_cs.length > (+cs.so || 1)) cs.so = cs.viec_cs.length;
              if (["binh", "hong_vt", "tru"].includes(loCS) && dsDam().length >= 2) {
                xeDangGiao.cho_lua_idx = cs.viec_cs.length - 1;
                const tbB = (S.thiet_bi || []).find(t => t.id === idCS);
                const dGan = tbB ? damCuaViecCS(cs.viec_cs[xeDangGiao.cho_lua_idx], [tbB.lat, tbB.lng]) : dsDam()[0];
                nhac(`✅ Đã giao (tự nhắm Đám ${dGan ? dGan.k + 1 : 1} gần nhất). Bấm vào Đám cháy khác nếu muốn đổi mục tiêu!`, 4500);
              } else {
                xeDangGiao.cho_lua_idx = null;
              }
            }
            doi(); veOGiaoChiTiet();
            return;
          }
        }
      }
      if (cheDo === "chon" && laViec) {
        if (S.buoc === 3 && (xeDangGiao || viecDangChon)) { // 04/12 (ní: "bấm xe rồi bấm khác là dính vào lớp chọn việc"): chỉ đang giao việc mới coi bấm lửa/nạn nhân là giao; còn lại chỉ chọn món, mở thẻ
          L.DomEvent.stop(e); clearTimeout(henRe);
          xuLyBamViec(loai, id, e);
          return;
        }
        if (S.buoc === 4) {
          L.DomEvent.stop(e); clearTimeout(henRe);
          const loV = (loai === "chay" || loai === "chay_them") ? "chay" : (loai === "cuu_nan" ? "nan_nhan" : (loai === "cong" ? "cong_khoa" : loai));
          hienTooltipViecBuoc4(loV, id, e.originalEvent);
          return;
        }
      }
      if (cheDo === "chon" && S.buoc === 3 && laXeBam && viecDangChon) {
        L.DomEvent.stop(e); clearTimeout(henRe);
        if (giaoViecChoXe(loai, id, viecDangChon.loai_viec, viecDangChon.viec_id, true)) { bayXe(); doi(); }
        return;
      }
      // 04/12: đang giao việc cho xe bồn (nút Giao việc ở thẻ) mà bấm lên xe chữa cháy / xe thang -> cấp nước cho xe đó
      if (cheDo === "chon" && xeDangGiao && xeDangGiao.loai_xe === "tb" && laXeBam && !(loai === "tb" && id === xeDangGiao.xe_id)) {
        const bon = (S.thiet_bi || []).find(t => t.id === xeDangGiao.xe_id), ll = mk.getLatLng && mk.getLatLng();
        if (bon && ll && bonCapCho(bon, [ll.lat, ll.lng])) { L.DomEvent.stop(e); clearTimeout(henRe); return; } // giữ chế độ giao
      }
      // 0418e: Đang giao việc cho Xe chữa cháy mà bấm Xe thang (hoặc đang giao cho Xe thang mà bấm Xe chữa cháy) -> nối / ngắt vòi cấp nước sang Xe thang
      if (cheDo === "chon" && xeDangGiao && laXeBam) {
        let xeCC_ = null, thang_ = null, xuongCC_ = null;
        const hoiLienKetXeXuong = (ev0, xC, xuC) => {
          const dangDD = xuC.dieu_dong_tu && xuC.dieu_dong_tu.loai === "xe" && String(xuC.dieu_dong_tu.id) === String(xC.id);
          const dangVoi = (S.tuyen || []).some(t => t.xe === xC.id && t.ra_xuong === xuC.id);
          const tenX = "Xe " + (S.xe.indexOf(xC) + 1), tenXu = tenNganXeViec("tb", xuC.id);
          const dieuNguoi = () => {
            const tongKip = xC.kip != null ? +xC.kip : 6;
            const maxSrc = Math.max(1, tongKip - 1);
            const coLangBo = (S.tuyen || []).some(q => q.xe === xC.id && q.ra_xuong == null);
            // 0420z: Nếu xe chỉ hỗ trợ xuồng -> mặc định chỉ huy + lính đi theo, để lại lái xe + 1 số (vd xe 6 -> đi 4); nếu có lăng bộ thì đi 2
            const macSo = coLangBo ? 2 : Math.max(2, tongKip - 2);
            xuC.dieu_dong_tu = { loai: "xe", id: xC.id, so: Math.min(maxSrc, macSo) };
          };
          const opts = [];
          if (!dangDD || !dangVoi) opts.push({ v: "ca2", t: "Cả hai: Điều động người + Kéo vòi nổi", i: "🚤" });
          opts.push({ v: "kip", t: dangDD ? "Thu hồi kíp khỏi xuồng" : "Điều động chiến sĩ lên xuồng", i: dangDD ? "✕" : "👮", do: dangDD });
          opts.push({ v: "voi", t: dangVoi ? "Ngắt vòi nổi ra xuồng" : "Kéo vòi nổi cấp nước ra xuồng", i: dangVoi ? "✕" : "💧", do: dangVoi });
          const chuyenGiaoSangXuong = xuObj => {
            if (!xuObj || !xeDangGiao) return;
            if (xeDangGiao.loai_xe === "tb" && xeDangGiao.xe_id === xuObj.id) return;
            xeDangGiao = { loai_xe: "tb", xe_id: xuObj.id };
            S.chon = { loai: "tb", id: xuObj.id };
            vaoCheDoGiaoViec(tenNganXeViec("tb", xuObj.id));
            veThe(); ve(); veOGiaoChiTiet();
          };
          hoiNhanh(ev0, `${tenX} ↔ ${tenXu}`, [{ k: "a", o: opts }], c => {
            if (c.a === "ca2") {
              if (!dangDD) dieuNguoi();
              if (!dangVoi) noiVoiRaXuong(xC, xuC); else { doi(); ghiLichSu(); }
              chuyenGiaoSangXuong(xuC);
              nhac(`🚤 Đã điều động ${xuC.dieu_dong_tu.so} chiến sĩ & kéo vòi nổi từ ${tenX} ra ${tenXu} — chuyển sang giao việc cho ${tenXu}!`, 4500);
            } else if (c.a === "kip") {
              if (dangDD) {
                xuC.dieu_dong_tu = null;
                doi(); ghiLichSu(); veOGiaoChiTiet();
                nhac(`Đã thu hồi kíp từ ${tenXu} về ${tenX}.`, 3000);
              } else {
                dieuNguoi();
                doi(); ghiLichSu();
                chuyenGiaoSangXuong(xuC);
                nhac(`👮 Đã điều động ${xuC.dieu_dong_tu.so} chiến sĩ từ ${tenX} lên ${tenXu} — chuyển sang giao việc cho ${tenXu}!`, 4500);
              }
            } else if (c.a === "voi") {
              if (dangVoi) {
                S.tuyen = (S.tuyen || []).filter(t => !(t.xe === xC.id && t.ra_xuong === xuC.id));
                doi(); ghiLichSu();
                nhac(`Đã ngắt vòi nổi từ ${tenX} ra ${tenXu}.`, 3000);
              } else {
                noiVoiRaXuong(xC, xuC);
              }
              veOGiaoChiTiet();
            }
          });
        };
        if (xeDangGiao.loai_xe === "xe" && loai === "tb") {
          xeCC_ = S.xe.find(v => v.id === xeDangGiao.xe_id);
          thang_ = (S.thiet_bi || []).find(t => t.id === id && t.ma === "xe_thang");
          xuongCC_ = (S.thiet_bi || []).find(t => t.id === id && laXuong(t));
          if (xeCC_ && xuongCC_) {
            L.DomEvent.stop(e); clearTimeout(henRe);
            hoiLienKetXeXuong(e.originalEvent, xeCC_, xuongCC_);
            return;
          }
        } else if (xeDangGiao.loai_xe === "tb" && loai === "tb" && id !== xeDangGiao.xe_id) {
          const tbA = (S.thiet_bi || []).find(t => t.id === xeDangGiao.xe_id && t.nhom === "xe");
          const tbB = (S.thiet_bi || []).find(t => t.id === id && t.nhom === "xe");
          const srcTb = (tbA && !laXuong(tbA) && tbB && laXuong(tbB)) ? tbA : ((tbB && !laXuong(tbB) && tbA && laXuong(tbA)) ? tbB : null);
          const xuong_ = (tbA && laXuong(tbA)) ? tbA : ((tbB && laXuong(tbB)) ? tbB : null);
          if (srcTb && xuong_ && kipXeKhac(srcTb).length >= 2) {
            L.DomEvent.stop(e); clearTimeout(henRe);
            const dangDD = xuong_.dieu_dong_tu && xuong_.dieu_dong_tu.loai === "tb" && String(xuong_.dieu_dong_tu.id) === String(srcTb.id);
            const tenS = tenNganXeViec("tb", srcTb.id);
            if (dangDD) {
              xuong_.dieu_dong_tu = null;
              doi(); ghiLichSu(); veOGiaoChiTiet();
              nhac(`Đã thu hồi kíp từ ${tenNganXeViec("tb", xuong_.id)} về ${tenS}.`, 3000);
            } else {
              const maxSrc = Math.max(1, kipXeKhac(srcTb).length - 1);
              const macSo = (T.XUONG_HANG && T.XUONG_HANG.kip_mac_dinh && T.XUONG_HANG.kip_mac_dinh[xuong_.ma]) || 2;
              xuong_.dieu_dong_tu = { loai: "tb", id: srcTb.id, so: Math.min(maxSrc, macSo) };
              doi(); ghiLichSu();
              if (xeDangGiao && !(xeDangGiao.loai_xe === "tb" && xeDangGiao.xe_id === xuong_.id)) {
                xeDangGiao = { loai_xe: "tb", xe_id: xuong_.id };
                S.chon = { loai: "tb", id: xuong_.id };
                vaoCheDoGiaoViec(tenNganXeViec("tb", xuong_.id));
                veThe(); ve();
              }
              veOGiaoChiTiet();
              nhac(`👮 Đã điều động ${xuong_.dieu_dong_tu.so} chiến sĩ từ ${tenS} lên ${tenNganXeViec("tb", xuong_.id)} — chuyển sang giao việc cho xuồng!`, 4500);
            }
            return;
          }
        } else if (xeDangGiao.loai_xe === "tb" && loai === "xe") {
          thang_ = (S.thiet_bi || []).find(t => t.id === xeDangGiao.xe_id && t.ma === "xe_thang");
          xuongCC_ = (S.thiet_bi || []).find(t => t.id === xeDangGiao.xe_id && laXuong(t));
          xeCC_ = S.xe.find(v => v.id === id);
          if (xeCC_ && xuongCC_) {
            L.DomEvent.stop(e); clearTimeout(henRe);
            hoiLienKetXeXuong(e.originalEvent, xeCC_, xuongCC_);
            return;
          }
        }
        if (xeCC_ && thang_) {
          L.DomEvent.stop(e); clearTimeout(henRe);
          const tenX = "Xe " + (S.xe.indexOf(xeCC_) + 1);
          if (thang_.xe_cap_id === xeCC_.id) {
            thang_.xe_cap_id = null;
            nhac(`Đã ngắt vòi cấp nước từ ${tenX} sang Xe thang.`, 3500);
          } else {
            thang_.xe_cap_id = xeCC_.id;
            nhac(`💧 Đã nối vòi cấp nước từ ${tenX} sang Xe thang!`, 4000);
          }
          bayXe(); doi(); veOGiaoChiTiet();
          return;
        }
        // 0418x: Đang giao việc cho Bơm khiêng tay mà bấm Xe chữa cháy / Xe bồn (hoặc ngược lại) -> nối / ngắt vòi A tiếp nước!
        let bomKT_ = null, dichLo = null, dichObj = null;
        if (xeDangGiao.loai_xe === "xe") {
          const xeG = S.xe.find(v => v.id === xeDangGiao.xe_id);
          if (xeG && mauXe(xeG.mau).khieng_tay) {
            bomKT_ = xeG;
            if (loai === "xe" && id !== xeG.id) { const d = S.xe.find(v => v.id === id && !mauXe(v.mau).khieng_tay); if (d) { dichLo = "xe"; dichObj = d; } }
            else if (loai === "tb") { const d = (S.thiet_bi || []).find(v => v.id === id && laXeBon(v)); if (d) { dichLo = "tb"; dichObj = d; } }
          } else if (xeG && !mauXe(xeG.mau).khieng_tay && loai === "xe" && id !== xeG.id) {
            const b = S.xe.find(v => v.id === id && mauXe(v.mau).khieng_tay);
            if (b) { bomKT_ = b; dichLo = "xe"; dichObj = xeG; }
          }
        } else if (xeDangGiao.loai_xe === "tb" && loai === "xe") {
          const bonG = (S.thiet_bi || []).find(v => v.id === xeDangGiao.xe_id && laXeBon(v));
          const b = S.xe.find(v => v.id === id && mauXe(v.mau).khieng_tay);
          if (bonG && b) { bomKT_ = b; dichLo = "tb"; dichObj = bonG; }
        }
        if (bomKT_ && dichObj) {
          L.DomEvent.stop(e); clearTimeout(henRe);
          if (dichLo === "xe") {
            hoiChieuKT(bomKT_, dichObj, e.originalEvent, () => veOGiaoChiTiet());
            return;
          } else {
            const tenD = tenNganXeViec("tb", dichObj.id);
            if (dichObj.bom_kt_id === bomKT_.id) { dichObj.bom_kt_id = null; nhac(`Đã ngắt vòi A từ Bơm khiêng tay → ${tenD}.`, 3500); }
            else { dichObj.bom_kt_id = bomKT_.id; nhac(`💧 Bơm khiêng tay → đẩy vòi A tiếp nước cho ${tenD} (${fmt(kc([bomKT_.lat, bomKT_.lng], [dichObj.lat, dichObj.lng]), 0)} m)!`, 4000); }
          }
          bayXe(); doi(); veOGiaoChiTiet();
          return;
        }
      }
      // 04/12 + 0418v: bấm giao việc vào trụ nước / nguồn nước Ao-Hồ-Sông / máy bơm nổi -> kiểm tra tầm 2 ống hút (8 m) cho nguồn nước mở!
      const truBam = cheDo === "chon" && xeDangGiao && loai === "tb" ? (S.thiet_bi || []).find(t => t.id === id && laNguonNuoc(t)) : null;
      if (truBam) {
        L.DomEvent.stop(e); clearTimeout(henRe);
        const { loai_xe: lx, xe_id: xid } = xeDangGiao;
        const obj = lx === "xe" ? S.xe.find(v => v.id === xid) : (S.thiet_bi || []).find(v => v.id === xid);
        if (!obj) return;
        if (lx !== "xe" && !laXeBon(obj)) { nhac(`⚠ ${tenNganXeViec(lx, xid)} không lấy nước nguồn này được.`, 3500); return; }
        const dNc = kc([truBam.lat, truBam.lng], [obj.lat, obj.lng]);
        if (truBam.ma === "nguon_nuoc" && dNc > tamLayNuoc(truBam)) {
          nhac(`⚠ Cách Ao/Hồ/Sông ${fmt(dNc, 0)} m (> ${KC_ONG_HUT} m tầm 2 ống hút): đưa xe sát bờ, hoặc thả Máy bơm nổi / hạ Bơm khiêng tay xuống bờ rồi đẩy vòi A lên xe!`, 6000);
          return;
        }
        if (truBam.ma !== "nguon_nuoc") {
          const dsKhac = xeDungTru(truBam.id, obj), tenX = v => S.xe.includes(v) ? "Xe " + (S.xe.indexOf(v) + 1) : tenNganXeViec("tb", v.id);
          if (dsKhac.length >= SO_HONG_TRU) { // trụ 2 họng đã đủ 2 xe -> hỏi nhả xe vào sau
            const nha = dsKhac[dsKhac.length - 1];
            if (!confirm(`Trụ nước đã đủ ${SO_HONG_TRU} họng: ${dsKhac.map(tenX).join(", ")}.\nĐổi ${tenX(nha)} sang ${tenNganXeViec(lx, xid)}?`)) return;
            if (S.xe.includes(nha)) { if (!mauXe(nha.mau).khieng_tay) nha.nguon = "tec"; nha.tru_id = null; } else nha.tru_id = null;
          }
        }
        if (lx === "xe") { obj.nguon = "tru"; obj.tru_id = truBam.id; } else obj.tru_id = truBam.id;
        bayXe(); doi();
        const nhanNc = truBam.ma === "nguon_nuoc" ? "thả 2 ống hút + giỏ lọc (Ao/Hồ/Sông)" : (truBam.ma === "may_bom_noi" ? "nhận nước bơm nổi" : "lấy nước trụ");
        nhac(`✅ ${tenNganXeViec(lx, xid)} → ${nhanNc} (${fmt(dNc, 0)} m)`, 3500);
        return; // giữ chế độ giao
      }
      if (cheDo === "chon_nhieu" || (cheDo === "chon" && e.originalEvent && e.originalEvent.shiftKey)) {
        L.DomEvent.stop(e); clearTimeout(henRe);
        if (cheDo === "chon" && S.chon && !(S.chon.loai === loai && String(S.chon.id) === String(id))) {
          if (!laTrongChonNhieu(S.chon.loai, S.chon.id)) chonNhieu.push({ loai: S.chon.loai, id: S.chon.id });
        }
        toggleChonNhieu(loai, id);
        S.chon = null; anThe = false;
        ve();
        return;
      }
      if (cheDo === "chinh_voi" && loai === "tuyen") {
        L.DomEvent.stop(e); clearTimeout(henRe);
        // 0423m: Kích lần 1 bôi chọn; kích lần 2 vào chính đối tượng đang chọn (không giới hạn thời gian) mở chi tiết #the
        const daChonV = !!(S.chon && S.chon.loai === loai && String(S.chon.id) === String(id));
        chonMon("tuyen", id, false, !daChonV);
        return;
      }
      if (cheDo !== "chon") return;
      L.DomEvent.stop(e); clearTimeout(henRe);
      // 04/12 + 0423g + 0423m: Kích lần 1 chỉ bôi sáng đối tượng trên bản đồ (không bung #the); kích lần 2 vào chính đối tượng đang bôi (bất kể thời gian) thì mở chi tiết #the!
      const daChonSan = !!(S.chon && S.chon.loai === loai && String(S.chon.id) === String(id));
      if (daChonSan) {
        const bDich = buocCua(loai, id);
        monDangMove = { loai, id, den: Date.now() + 5000 };
        if (bDich !== S.buoc && (bDich === 2 || bDich === 3)) {
          sangBuoc(bDich);
          chonMon(loai, id, false, false, true);
          return;
        }
        chonMon(loai, id, false, false, true);
        return;
      }
      // 0426v (SUA-29 Việc B): bấm 1 lần vào hình cổng trên bản đồ mở thẳng thẻ cổng (giữ laCongKhoa khi đang giao việc ở trên)
      if (loai === "cong") { chonMon("cong", id, false, false); return; }
      chonMon(loai, id, false, true);
      if (S.buoc === 2 && laViec) nhac("Sang bước 3 để giao xe · Bấm thêm lần nữa để mở chi tiết.", 3000);
    }).on("contextmenu", e => { L.DomEvent.stop(e); moMenu(loai, id, e.originalEvent); }).on("dblclick", e => { L.DomEvent.stop(e); });
    // 03/12: Bấm vào xe / thiết bị / vật cản mở thẳng thẻ chi tiết #the luôn (bỏ bong bóng trung gian rườm rà; chuột phải vẫn mở menu nhanh)
    if (ten) mk.bindTooltip(esc(ten), { direction: "top", offset: [0, -10] });
    return mk;
  }
  let cuBamMon = null, monDangMove = null;

  // Hình tĩnh phóng to ~1.5x cho dễ nhìn (đồng bộ với bước 4). Hỗ trợ lớp hình 2D bản đồ (JOB-SUA-11).
  const SCALE_HIEN = 1.5;
  const coVatThe = () => { const k = +window.CO_VAT_THE; return k > 0 ? Math.max(0.5, Math.min(2.0, k)) : 1; };
  function hinhTinh(nhom, ma, huongDo, sang, viecCls) {
    // 04/12 Claude: lớp mk-nguoi cho nút 👥 ẩn/hiện người (trước nút chỉ ẩn pane trien-khai-*-nguoi-pane đang rỗng nên vô dụng); nạn nhân không ẩn
    const d = HinhVe.DM[nhom][ma], p = map.getCenter();
    const b2 = HinhVe.tra2D ? HinhVe.tra2D(nhom, ma) : null;
    const clsExtra = viecCls ? ` class="${viecCls}"` : "";
    const kVT = nhom === "nguoi" ? 1 : coVatThe();
    if (b2 && b2.nhin === "ngang") {
      // JOB-SUA-14 Mục 10 + 0417o: Món đứng kiểu ghim co nhẹ theo zoom khi thu xa để đồng nhất tỉ lệ mắt nhìn
      const fZ = Math.max(0.55, Math.min(1, (map.getZoom() - 15.5) / 3.0)) * (nhom === "nguoi" && HinhVe.coNguoi ? HinhVe.coNguoi() : kVT);
      const w = Math.round(b2.w * fZ), h = Math.round(b2.h * fZ);
      const html = `<div${clsExtra} style="width:${w}px;height:${h}px;${sang ? "filter:drop-shadow(0 0 4px #2563eb)" : ""}">` +
        `<img draggable="false" src="${b2.src}" style="width:100%;height:100%;display:block;object-fit:contain;filter:${HinhVe.VIEN_2D}"></div>`;
      return L.divIcon({ className: (nhom === "nguoi" && ma !== "nan_nhan" ? "mk-nguoi" : ""), html, iconSize: [w, h], iconAnchor: [Math.round(w / 2), Math.round(h * 0.92)] });
    }
    const pxm = map.project([p.lat, p.lng + 1 / (111320 * Math.cos(p.lat * Math.PI / 180))]).x - map.project(p).x;
    const kNg = nhom === "nguoi" && HinhVe.coNguoi ? HinhVe.coNguoi() : 1; // 0426cl2: cỡ người trong Cài đặt
    const tl = (nhom === "nguoi" ? (ma === "nan_nhan" ? 1.05 : 1.35) * kNg : kVT) * SCALE_HIEN;
    const minPx = nhom === "nguoi" ? (ma === "nan_nhan" ? 12 : 16) * kNg : Math.round(8 * SCALE_HIEN * kVT);
    const maxPx = nhom === "nguoi" ? 44 * kNg : Infinity;
    const laNN = ma === "nan_nhan", laThuyenPng = /^(xuong_|ca_no|ghe_|thuyen_)/.test(ma);
    const minDai = laNN ? 24 : minPx * d.dai_m / d.rong_m, minRong = laNN ? Math.max(11, minDai * d.rong_m / d.dai_m) : minPx;
    const h = Math.min(maxPx * d.dai_m / d.rong_m, Math.max(minDai, d.dai_m * pxm * tl));
    const w = laThuyenPng ? h : Math.min(maxPx, Math.max(minRong, d.rong_m * pxm * tl));
    const svgTam = encodeURIComponent(HinhVe.lay(nhom, ma));
    const laSvgSan = ma === "nguon_nuoc";
    const srcImg = b2 ? b2.src : (laSvgSan ? `hinh/o2d/${ma}.svg` : `hinh/${nhom}/${ma}.png?v=dot5`);
    const flt = b2 ? `filter:${HinhVe.VIEN_2D}` : (HinhVe.coVien && HinhVe.coVien(nhom, ma) ? "filter:" + HinhVe.VIEN : "");
    const html = `<div${clsExtra} style="width:${w}px;height:${h}px;transform:translate(${-w / 2}px,${-h / 2}px) rotate(${huongDo}deg);${sang ? "filter:drop-shadow(0 0 3px #fff)" : ""}">` +
      `<img draggable="false" src="${srcImg}" style="width:100%;height:100%;display:block;${(laNN || laThuyenPng) ? "object-fit:contain;" : ""}${flt}" data-fb-src="data:image/svg+xml,${svgTam}"></div>`;
    return L.divIcon({ className: (nhom === "nguoi" && ma !== "nan_nhan" ? "mk-nguoi" : ""), html, iconSize: [0, 0], iconAnchor: [0, 0] });
  }
  // 0420i (ní chê zoom nặng): lăn chuột nấc 0,25 bắn zoomend liên tục -> trước đây mỗi nấc vẽ lại TOÀN BỘ + tính lại.
  // Giờ đợi lăn xong 140 ms mới vẽ 1 lần, và ở bước 4 đi đường nhanh (không tính lại, zoom không đổi kết quả).
  let henVeZoom = null;
  map.on("zoomstart", () => { const el = document.getElementById("ban-do"); if (el) el.classList.add("dang-zoom"); });
  map.on("zoomend", () => {
    clearTimeout(henVeZoom);
    henVeZoom = setTimeout(() => { henVeZoom = null; const el = document.getElementById("ban-do"); if (el) el.classList.remove("dang-zoom"); ve(true); }, 140);
  });

  let tUiCu = 0;
  function ve(chiThoiGian) {
    const nhanh = !!(chiThoiGian && KQ && S.buoc === 4 && !S.lop.so_do && TK && N);
    if (S.buoc !== 4) canhCuoi = null;
    if (!chiThoiGian) _tbLe?.doiLich();
    if (!nhanh) { try { capNhatDaiCheDo(); } catch (e) { } }
    if (!nhanh) KQ = tinhTatCa();
    lopVe.clearLayers();
    lopGoiY.clearLayers();
    if (S.lop.so_do && window.KyHieu) { if (TK) TK.xoa(); veSoDo(); veBen(); veThe(); veDuoi(); veBuoc(); veMenuCC(); luuTam(); return; }
    { const cg = $("#chu-giai"); if (cg) cg.hidden = true; }
    const b = buocT(), cum = cumXe();
    dsXP().forEach((o, i, ds) => gan(L.marker(o.p, { draggable: true, icon: icon("🚩", ds.length > 1 ? i + 1 : null, dangChon("xp", o.id)) }), "xp", o.id, ds.length > 1 ? `Điểm xuất phát ${i + 1}` : "Điểm xuất phát của xe")
      .on("dragend", e => { const p = e.target.getLatLng(); if (o.id === 0) S.xuat_phat = [p.lat, p.lng]; else { const v = S.xp_them.find(q => q.id === o.id); v.lat = p.lat; v.lng = p.lng; } bayXe(); doi(); }).addTo(lopVe));
    {
      const pc_ = map.getCenter(), pxm_ = map.project([pc_.lat, pc_.lng + 1 / (111320 * Math.cos(pc_.lat * Math.PI / 180))]).x - map.project(pc_).x;
      S.cong.forEach((c, i) => {
        const rM = +c.rong || H_CONG, wPx = Math.max(30, Math.min(260, Math.round(rM * pxm_ * SCALE_HIEN * coVatThe()))), hPx = Math.max(16, Math.round(wPx * 0.42));
        const b2Cong = window.HinhVe && HinhVe.tra2D ? HinhVe.tra2D("ban_do", "cong") : null;
        gan(L.marker([c.lat, c.lng], { draggable: true, zIndexOffset: 200, icon: anhIcon(b2Cong ? b2Cong.src : "hinh/ban_do/cong.png", "🚪", c.bi_khoa ? "🔒" : (i + 1), dangChon("cong", c.id), wPx, hPx) }), "cong", c.id, `${c.ten} (rộng ${fmt(rM)} m${c.bi_khoa ? " · 🔒 bị bịt/khóa" : ""})`)
          .on("dragend", e => { const p = e.target.getLatLng(); c.lat = p.lat; c.lng = p.lng; snapCongLenRao(c); bayXe(); doi(); }).addTo(lopVe);
      });
    }
    // vật cản: vẽ ở mọi bước; đỏ = chặn đường, xám nét đứt = có người xử lý
    (S.vat_can || []).forEach(v => {
      const xuLy = _tbLe.xuLyVatCan(v.id);
      const o0 = VAT_CAN[v.loai] || VAT_CAN.vat_lieu, o = Object.assign({}, o0, coVatCan(v)),
        chan = xuLy ? !Number.isFinite(xuLy.xong) || (S.buoc === 4 && S.t < xuLy.xong) : v.xu_ly == null, ch = dangChon("vat_can", v.id);
      const ten = `${o0.ten}${v.tren && v.tren.startsWith("cong") ? " trên cổng" : v.tren === "rao" ? " sát rào" : ""}${chan ? " · chặn đường" : " · " + (String(v.xu_ly).startsWith("tb:") ? "đơn vị chuyên dụng" : "xe " + (S.xe.findIndex(x => x.id === v.xu_ly) + 1)) + " xử lý"}`;
      const b2vc = window.HinhVe && HinhVe.tra2D ? HinhVe.tra2D("vat_can", v.loai) : null;
      const laXeDan = v.loai === "o_to" || v.loai === "xe_tai" || v.loai === "xe_may" || v.loai === "xe_lat";
      const tlVC = (laXeDan ? SCALE_HIEN : 1) * coVatThe();
      const pc = map.getCenter(), pxm = map.project([pc.lat, pc.lng + 1 / (111320 * Math.cos(pc.lat * Math.PI / 180))]).x - map.project(pc).x;
      const w = Math.max(18, o.r * pxm * tlVC), hh = Math.max(18, o.d * pxm * tlVC);
      let daDonB4 = S.buoc === 4 && !!xuLy && S.t >= xuLy.xong;
      if (!xuLy && S.buoc === 4 && !chan && v.xu_ly != null) {
        const td_ = o.t || T_DON;
        const xXL = String(v.xu_ly).startsWith("tb:") ? (S.thiet_bi || []).find(q => q.id === +String(v.xu_ly).slice(3)) : S.xe.find(q => q.id === +v.xu_ly);
        const tDenXL = xXL ? (+xXL.t_den || 0.5) : 0.5;
        if (S.t >= tDenXL + 0.4 + td_) daDonB4 = true;
      }
      const opVC = daDonB4 ? 0.14 : (chan ? 1 : 0.72);
      const srcVC = b2vc ? b2vc.src : `hinh/vat_can/${v.loai}.png`;
      const fltVC = b2vc ? HinhVe.VIEN_2D : (laXeDan ? "drop-shadow(0 2px 4px rgba(0,0,0,.45))" : "");
      if (v.tren) { // nằm trên cổng / rào: polygon + hình nhìn từ trên
        L.marker([v.lat, v.lng], { interactive: false, keyboard: false, icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<img src="${srcVC}" alt="" style="position:absolute;left:${-w / 2}px;top:${-hh / 2}px;width:${w}px;height:${hh}px;transform:rotate(${+v.huong || 0}deg);pointer-events:none;object-fit:cover;opacity:${opVC};${fltVC ? "filter:" + fltVC : ""}" data-fb-xoa="1">` }) }).addTo(lopVe);
        gan(L.polygon(hinhVatCan(v), { color: chan ? "#b3261e" : "#8a95a3", weight: ch ? 3.5 : 2.5, dashArray: chan ? null : "4 3", fillColor: chan ? "#b3261e" : "#8a95a3", fillOpacity: chan ? .45 : .2, className: chan ? "vc-soc" : "" }), "vat_can", v.id, ten).addTo(lopVe);
        gan(L.marker([v.lat, v.lng], { draggable: true, icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="vc-nam${ch ? " dang" : ""}${chan ? "" : " xong"}"></div>` }) }), "vat_can", v.id, ten)
          .on("dragend", e => { const q = e.target.getLatLng(); v.lat = q.lat; v.lng = q.lng; bamVatCan(v); bayXe(); doi(); }).addTo(lopVe);
        return;
      }
      // JOB-SUA-14 Mục 10: Vùng bấm vật cản khớp đúng cỡ hình đang vẽ (bỏ ô 22×22 cũ)
      if (b2vc && b2vc.nhin === "ngang") {
        const wG = b2vc.w, hG = b2vc.h;
        const icG = L.divIcon({ className: "", iconSize: [wG, hG], iconAnchor: [Math.round(wG / 2), Math.round(hG * 0.92)], html: `<div style="width:${wG}px;height:${hG}px;opacity:${opVC};${ch ? "filter:drop-shadow(0 0 4px #2563eb)" : ""}"><img src="${srcVC}" alt="" style="width:100%;height:100%;display:block;object-fit:contain;filter:${HinhVe.VIEN_2D}"></div>` });
        gan(L.marker([v.lat, v.lng], { draggable: true, icon: icG }), "vat_can", v.id, ten)
          .on("dragend", e => { const q = e.target.getLatLng(); v.lat = q.lat; v.lng = q.lng; bamVatCan(v); bayXe(); doi(); }).addTo(lopVe);
      } else {
        L.polygon(hinhVatCan(v), { color: chan ? "#d64545" : "#8a95a3", weight: ch ? 3 : 2, dashArray: chan ? null : "4 3", fillColor: chan ? "#d64545" : "#8a95a3", fillOpacity: .22, interactive: false }).addTo(lopVe);
        const icT = L.divIcon({ className: "", iconSize: [0, 0], iconAnchor: [0, 0], html: `<div style="position:absolute;left:0;top:0;width:${w}px;height:${hh}px;transform:translate(${-w / 2}px,${-hh / 2}px) rotate(${+v.huong || 0}deg);pointer-events:auto;opacity:${opVC};${ch ? "outline:2px solid #2563eb;outline-offset:2px;border-radius:4px;" : ""}"><img src="${srcVC}" alt="" style="width:100%;height:100%;display:block;object-fit:fill;${fltVC ? "filter:" + fltVC : ""}" data-fb-an="1"></div>` });
        gan(L.marker([v.lat, v.lng], { draggable: true, icon: icT }), "vat_can", v.id, ten)
          .on("dragend", e => { const q = e.target.getLatLng(); v.lat = q.lat; v.lng = q.lng; bamVatCan(v); bayXe(); doi(); }).addTo(lopVe);
      }
    });
    // 0422u + 0423y + 0423z: Đường đi vẽ tay (S.duong_tay) — style mảnh, bán trong suốt hài hòa với đường OSM trên nền vệ tinh
    (S.duong_tay || []).forEach(dt => {
      if (!dt.diem || dt.diem.length < 2) return;
      const ch = dangChon("duong_tay", dt.id) || laTrongChonNhieu("duong_tay", dt.id);
      const rongM = Math.max(1.5, Math.min(20, +dt.rong_m || 6));
      const Ldt = dai(dt.diem);
      const lt = kiemLienThongDuongTay(dt);
      const biDut = lt.co_xp && !lt.ok;
      const laChinh = (S.buoc === 1 || (S.buoc === 2 && S.muc2 === "ha_tang") || ch);
      const mpp = 156543.03 * Math.cos(dt.diem[0][0] * Math.PI / 180) / Math.pow(2, map.getZoom());
      const rongPx = rongM / Math.max(0.05, mpp);
      const wNen = ch ? Math.min(10, Math.max(6, rongPx * 0.5)) : (laChinh ? Math.min(8, Math.max(4.5, rongPx * 0.42)) : Math.min(6, Math.max(3.5, rongPx * 0.3)));
      const wLoi = ch ? 3.2 : (laChinh ? 2.4 : 1.8);
      const tipDT = `🛣 ${dt.ten || "Đường vẽ tay"} · dài ${fmt(Ldt, 0)} m · rộng ${fmt(rongM, 1)} m${biDut ? " · ⚠️ Chưa nối tới điểm xuất phát 🚩!" : (lt.co_xp ? " · ✅ Nối thông từ 🚩" : "")}`;
      gan(L.polyline(dt.diem, {
        color: biDut ? "#ea580c" : (ch ? "#0ea5e9" : "#10b981"),
        weight: wNen,
        opacity: ch ? 0.34 : (laChinh ? 0.24 : 0.15),
        lineCap: "round", lineJoin: "round"
      }), "duong_tay", dt.id, tipDT).addTo(lopVe);
      L.polyline(dt.diem, {
        color: biDut ? "#f97316" : (ch ? "#0284c7" : "#34d399"),
        weight: wLoi,
        opacity: ch ? 0.9 : (biDut ? 0.78 : (laChinh ? 0.72 : 0.48)),
        dashArray: biDut ? "6 5" : null,
        lineCap: "round", lineJoin: "round", interactive: false
      }).addTo(lopVe);
      if (ch && S.buoc !== 4) {
        const midPt = diemDoc(dt.diem, Ldt / 2) || dt.diem[0];
        L.marker(midPt, { interactive: false, icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="dt-nhan" style="transform:translate(-50%,-130%)">🛣 ${esc(dt.ten || "Đường")} · ${fmt(rongM, 1)} m</div>` }), zIndexOffset: 880 }).addTo(lopVe);
        if (dangChon("duong_tay", dt.id)) {
          dt.diem.forEach((pt, idx) => {
            L.marker(pt, { draggable: true, icon: L.divIcon({ className: "nhan-goc", iconSize: [12, 12] }), zIndexOffset: 900 })
              .on("dragend", e => {
                const q = e.target.getLatLng();
                dt.diem[idx] = [q.lat, q.lng];
                G = null; veNen(); bayXe(); doi();
              })
              .addTo(lopVe);
          });
        }
      }
    });
    // tường rào: vẽ ở mọi bước (cả cảnh chạy)
    (S.rao || []).forEach(r => {
      const ds = r.kin ? r.diem.concat([r.diem[0]]) : r.diem, ch = dangChon("rao", r.id);
      L.polyline(ds, { color: "#3b2a1a", weight: ch ? 9 : 7, opacity: .55, interactive: false }).addTo(lopVe);
      gan(L.polyline(ds, { color: ch ? "#ffd27a" : "#e0a45a", weight: ch ? 5 : 4, dashArray: "10 4" }), "rao", r.id, `Tường rào ${r.kin ? "kín" : "hở"} · ${fmt(dai(ds), 0)} m`).addTo(lopVe);
    });
    // 0419a (JOB-SUA-22 Đợt 1): Mặt nước vẽ tay (S.nuoc_tay) — bấm chọn, kéo đỉnh trực tiếp trên ảnh vệ tinh
    (S.nuoc_tay || []).forEach(n => {
      if (!n.diem || n.diem.length < 3) return;
      const ch = dangChon("nuoc_tay", n.id);
      gan(L.polygon(n.diem, { color: ch ? "#0369a1" : "#0284c7", weight: ch ? 3 : 2, dashArray: ch ? "6 4" : null, fillColor: "#38bdf8", fillOpacity: ch ? .38 : .26 }), "nuoc_tay", n.id, `Mặt nước vẽ tay · ${n.diem.length} đỉnh`).addTo(lopVe);
      if (ch && S.buoc !== 4) {
        n.diem.forEach((pt, idx) => {
          L.marker(pt, { draggable: true, icon: L.divIcon({ className: "nhan-goc", iconSize: [12, 12] }), zIndexOffset: 900 })
            .on("dragend", e => {
              const q = e.target.getLatLng();
              n.diem[idx] = [q.lat, q.lng];
              G = null; veNen(); bayXe(); doi();
            })
            .addTo(lopVe);
        });
      }
    });
    // 0422b + 0422f (Đợt 2 & 4): Cháy vùng / Cháy rừng (S.chay_vung) — Bước 2-3 kéo chỉnh đỉnh; Bước 4 lan theo gió & dừng tại đường băng
    const tDTB4 = tDapTat(), daTatB4 = S.buoc === 4 && tDTB4 != null && S.t >= tDTB4 - 1e-9;
    (S.chay_vung || []).forEach(v => {
      if (!v.diem || v.diem.length < 3) return;
      const ch = dangChon("chay_vung", v.id);
      const cfg = (T.CHAY_VUNG_LOAI && T.CHAY_VUNG_LOAI[v.loai]) || { ten: "Cháy vùng" };
      const idxV = S.buoc === 4 && KQ && KQ.mp && KQ.mp.vung_idx ? KQ.mp.vung_idx[v.id] : null;
      const dmV = (idxV != null && b && b.dam) ? b.dam[idxV] : null;
      if (S.buoc === 4 && dmV && dmV.diem_vung && dmV.diem_vung.length >= 3) {
        const sTxt = dmV.S >= 10000 ? fmt(dmV.S / 10000, 2) + " ha" : fmt(dmV.S, 0) + " m²";
        const tipB4 = `🌲 ${cfg.ten} · ${sTxt} · P cháy=${fmt(dmV.P_chay, 0)}/${fmt(dmV.P, 0)} m · Q cần=${fmt(dmV.Qcan, 1)} l/s`;
        // 0422t: Vẽ vùng tro tàn cong mềm mại (Catmull-Rom) lan tràn dần + dải lửa cong liên tục dọc viền chưa chặn (bỏ hoàn toàn các cục tròn!)
        const poly = dmV.diem_vung, bc = Array.isArray(dmV.bi_chan) ? dmV.bi_chan : [];
        const nP = poly.length;
        const crPt = (p0, p1, p2, p3, u) => {
          const u2 = u * u, u3 = u2 * u;
          return [
            0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
            0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)
          ];
        };
        const vongCong = [], doanChay = [], doanChan = [];
        let nhomHien = null, loaiHien = null;
        for (let i = 0; i < nP; i++) {
          const j = (i + 1) % nP;
          const p0 = poly[(i - 1 + nP) % nP], p1 = poly[i], p2 = poly[j], p3 = poly[(j + 1) % nP];
          const dAB = kc(p1, p2), hCanh = huong(p1, p2);
          const biChanDoan = !!(bc[i] && bc[j]);
          const buoc = Math.max(4, Math.min(10, Math.round(dAB / 2.4)));
          const segPts = [];
          for (let s = 0; s <= buoc; s++) {
            const u = s / buoc;
            let q = biChanDoan
              ? [p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u]
              : crPt(p0, p1, p2, p3, u);
            if (!biChanDoan) {
              const wFade = (bc[i] ? u : 1) * (bc[j] ? (1 - u) : 1);
              const pha = (i + u) * 2.35 + v.id * 1.9;
              const lech = (Math.sin(pha * 2.1) * 0.55 + Math.cos(pha * 3.7 + (S.t || 0) * 0.6) * 0.35) * Math.min(1.5, dAB * 0.14) * wFade;
              if (Math.abs(lech) > 0.02) q = diem(q[0], q[1], lech, (hCanh + 90) % 360);
            }
            segPts.push(q);
            if (s < buoc) vongCong.push(q);
          }
          const loai = biChanDoan ? "chan" : "chay";
          if (loai !== loaiHien) {
            nhomHien = segPts.slice();
            (loai === "chay" ? doanChay : doanChan).push(nhomHien);
            loaiHien = loai;
          } else {
            nhomHien.push(...segPts.slice(1));
          }
        }
        // Nối khép kín nhóm đầu-cuối nếu cùng loại
        if (doanChay.length > 1 && !(bc[0] && bc[1]) && !(bc[nP - 1] && bc[0])) {
          const cuoi = doanChay.pop();
          doanChay[0] = cuoi.concat(doanChay[0].slice(1));
        }
        if (doanChan.length > 1 && (bc[0] && bc[1]) && (bc[nP - 1] && bc[0])) {
          const cuoi = doanChan.pop();
          doanChan[0] = cuoi.concat(doanChan[0].slice(1));
        }
        const tKCV = (idxV != null && KQ && KQ.mp && KQ.mp.tKCK) ? KQ.mp.tKCK[idxV] : null;
        const daTatVung = daTatB4 || (tKCV != null && S.t >= tKCV + MOC_DAU_KB.t_dap_tat_sau_kc_phut - 1e-9);
        const dangChayVung = !daTatVung && dmV.P_chay > 0.5 && doanChay.length > 0;
        // 0424a: Chuyển màu nền lõi vùng cháy rõ rệt theo tỷ lệ đã khống chế (nóng đỏ → nâu dịu → tro xám-xanh ẩm)
        const tyLeChan = Math.max(0, Math.min(1, dmV.P > 0 ? (dmV.P_chan || 0) / dmV.P : 0));
        const nenMau = (daTatVung || tyLeChan >= 0.75)
          ? { fill: "#1e293b", stroke: "#334155", op: 0.34 }
          : (tyLeChan >= 0.25
            ? { fill: tyLeChan < 0.5 ? "#9a3412" : "#57534e", stroke: "#7c2d12", op: 0.36 }
            : { fill: "#b91c1c", stroke: "#dc2626", op: 0.42 });
        gan(L.polygon(vongCong.length >= 3 ? vongCong : poly, {
          color: nenMau.stroke,
          weight: 1.5,
          fillColor: nenMau.fill,
          fillOpacity: nenMau.op,
          smoothFactor: 1.0,
        }), "chay_vung", v.id, tipB4).addTo(lopVe);
        // Lõi tro ban đầu bên trong để thấy rõ vùng cháy đang tràn dần ra ngoài
        const dtGoc = T.dienTichChuViVung ? T.dienTichChuViVung(v.diem) : null;
        if (dtGoc && dmV.S > dtGoc.S * 1.12 && v.diem.length >= 3) {
          const n0 = v.diem.length, loiCong = [];
          for (let i = 0; i < n0; i++) {
            const p0 = v.diem[(i - 1 + n0) % n0], p1 = v.diem[i], p2 = v.diem[(i + 1) % n0], p3 = v.diem[(i + 2) % n0];
            for (let s = 0; s < 4; s++) loiCong.push(crPt(p0, p1, p2, p3, s / 4));
          }
          L.polygon(loiCong, { color: "#292524", weight: 1, dashArray: "4 4", fillColor: "#0c0a09", fillOpacity: 0.24, interactive: false }).addTo(lopVe);
        }
        // 0424a: Viền đoạn đã xịt dập / làm mát — xanh lam-trắng ẩm mát rõ ràng thay vì nét đen chìm
        doanChan.forEach(pts => {
          if (pts.length < 2) return;
          L.polyline(pts, { color: "#38bdf8", weight: 7, opacity: 0.38, lineCap: "round", lineJoin: "round", interactive: false }).addTo(lopVe);
          L.polyline(pts, { color: "#e0f2fe", weight: 2.5, opacity: 0.85, dashArray: "6 5", lineCap: "round", lineJoin: "round", interactive: false }).addTo(lopVe);
        });
        if (!daTatVung) {
          const mauChinh = v.loai === "rung_tan" ? "#dc2626" : "#ea580c";
          doanChay.forEach((pts, gIdx) => {
            if (pts.length < 2) return;
            const ptsNgoai = pts.map((q, k) => {
              const pPrev = pts[Math.max(0, k - 1)], pNext = pts[Math.min(pts.length - 1, k + 1)];
              const hLoc = huong(pPrev, pNext);
              const song = 0.5 + 0.9 * Math.sin(k * 0.95 + gIdx * 2.1 + (S.t || 0) * 1.4);
              return diem(q[0], q[1], song, (hLoc + 90) % 360);
            });
            L.polyline(ptsNgoai, { color: "#dc2626", weight: 18, opacity: 0.22, lineCap: "round", lineJoin: "round", interactive: false }).addTo(lopVe);
            L.polyline(pts, { color: mauChinh, weight: 11, opacity: 0.72, lineCap: "round", lineJoin: "round", interactive: false }).addTo(lopVe);
            L.polyline(ptsNgoai, { color: "#f97316", weight: 5.5, opacity: 0.92, lineCap: "round", lineJoin: "round", interactive: false }).addTo(lopVe);
            L.polyline(pts, { color: "#fef08a", weight: 2.2, opacity: 0.90, lineCap: "round", lineJoin: "round", interactive: false }).addTo(lopVe);
          });
        }
      } else {
        const cv = T.tinhChayVung ? T.tinhChayVung({ diem: v.diem, loai: v.loai, L_m: 0, huong_gio: v.huong_gio, v_gio_ms: v.v_gio_ms }) : null;
        const tipV = `🌲 ${cfg.ten}${cv ? ` · ${cv.S >= 10000 ? fmt(cv.S_ha, 2) + " ha" : fmt(cv.S, 0) + " m²"} · P=${fmt(cv.P, 0)} m` : ""}`;
        gan(L.polygon(v.diem, { color: ch ? "#dc2626" : "#ea580c", weight: ch ? 3.5 : 2.5, dashArray: ch ? "6 4" : null, fillColor: v.loai === "rung_tan" ? "#dc2626" : "#f97316", fillOpacity: ch ? .42 : .30 }), "chay_vung", v.id, tipV).addTo(lopVe);
      }
      const dtV = T.dienTichChuViVung ? T.dienTichChuViVung(v.diem) : null;
      if (dtV && dtV.tam && (+v.v_gio_ms || 0) > 0) {
        const gGio = (+v.huong_gio || 0);
        L.marker(dtV.tam, { interactive: false, icon: L.divIcon({ className: "", iconSize: [28, 28], iconAnchor: [14, 14], html: `<div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fff;text-shadow:0 1px 3px #000;transform:rotate(${gGio}deg)" title="Hướng gió ${gGio}°">⬆</div>` }) }).addTo(lopVe);
      }
      if (ch && S.buoc !== 4) {
        v.diem.forEach((pt, idx) => {
          L.marker(pt, { draggable: true, icon: L.divIcon({ className: "nhan-goc", iconSize: [12, 12] }), zIndexOffset: 900 })
            .on("dragend", e => {
              const q = e.target.getLatLng();
              v.diem[idx] = [q.lat, q.lng];
              bayXe(); doi();
            })
            .addTo(lopVe);
        });
      }
    });
    // 0422c + 0422i: Dải ngăn cháy / Đường băng cản lửa (S.duong_bang) — 3 kiểu (băng trắng / phun ẩm / đốt chặn) + mở dần ở Bước 4
    const KIEU_DB = {
      bang_trang: { ten: "Băng trắng (cày/phát dọn)", mau: "#d97706", ch: "#b45309", tim: "#fef3c7" },
      bang_uot: { ten: "Dải phun ẩm (nước/bọt)", mau: "#0284c7", ch: "#0369a1", tim: "#bae6fd" },
      dot_chan: { ten: "Dải đốt chặn (đốt ngược)", mau: "#9a3412", ch: "#7c2d12", tim: "#fdba74" },
    };
    (S.duong_bang || []).forEach(db => {
      if (!db.diem || db.diem.length < 2) return;
      const ch = dangChon("duong_bang", db.id);
      const kd = KIEU_DB[db.kieu] || KIEU_DB.bang_trang;
      const rongM = Math.max(4, +db.rong_m || 10);
      const Ldb = dai(db.diem);
      const mpp = 156543.03 * Math.cos(db.diem[0][0] * Math.PI / 180) / Math.pow(2, map.getZoom());
      const wPx = Math.max(12, Math.min(48, Math.round(rongM / Math.max(0.05, mpp))));
      const tdDB = KQ && KQ.tien_do_bang ? KQ.tien_do_bang[db.id] : null;
      const coDoiMo = !!(tdDB && tdDB.ds_doi && tdDB.ds_doi.length);
      const cbBang = (KQ && KQ.mp && Array.isArray(KQ.mp.canh_bao_bang))
        ? KQ.mp.canh_bao_bang.find(q => String(q.bang_id) === String(db.id))
        : null;
      const laDotChan = db.kieu === "dot_chan";
      const tuHD = laDotChan ? "đốt chặn" : (db.kieu === "bang_uot" ? "phun ẩm" : "mở");
      let tipDB = `${laDotChan ? "🔥" : "🪓"} Dải ngăn cháy (${kd.ten}) · dài ${fmt(Ldb, 0)} m · rộng ${fmt(rongM, 0)} m`;
      let dsDiemHien = [db.diem];
      let veDuKien = false;
      let muiDotB4 = [];
      const choBamDB = cheDo !== "voi" && cheDo !== "chinh_voi";
      if (S.buoc === 4 && db.co_san === false) {
        // 0422v + 0423t + 0423v: Mở dần từ 1 hoặc 2 đầu (nhiều phân đoạn) theo tiến độ thực tế của từng đội
        const segsDaMo = (tdDB && typeof tdDB.doanDaMoTai === "function")
          ? tdDB.doanDaMoTai(S.t)
          : (() => {
            const m0 = tdDB && typeof tdDB.daMoTai === "function" ? Math.max(0, Math.min(Ldb, tdDB.daMoTai(S.t))) : 0;
            return m0 > 0.5 ? [[0, m0]] : [];
          })();
        const daMo = segsDaMo.reduce((s, q) => s + (q[1] - q[0]), 0);
        const pct = Ldb > 0 ? Math.min(100, Math.round((daMo / Ldb) * 100)) : 100;
        const biVuotTaiT = !!(cbBang && S.t >= cbBang.t_cham - 1e-9 && daMo < Ldb - 0.1);
        tipDB += coDoiMo
          ? ` · đã ${tuHD} ${fmt(daMo, 0)}/${fmt(Ldb, 0)} m (${pct}% · ${tdDB.ds_doi.length} đội · xong phút ${fmt(tdDB.t_xong, 1)})`
          : ` · ⚠️ chưa ${tuHD} & chưa giao lực lượng (không chặn lửa)`;
        if (biVuotTaiT) tipDB += ` · ⚠️ Lửa đã vượt qua đoạn chưa ${tuHD} ở phút ${fmt(cbBang.t_cham, 1)}!`;
        // Phần bù chưa mở -> vẽ nét đứt mờ
        const segsChuaMo = [];
        let curM = 0;
        segsDaMo.forEach(([aM, bM]) => {
          if (aM - curM > 0.5) segsChuaMo.push([curM, aM]);
          if (bM > curM) curM = bM;
        });
        if (Ldb - curM > 0.5) segsChuaMo.push([curM, Ldb]);
        segsChuaMo.forEach(([cM, dM]) => {
          const ptsC = (cM <= 0.1 && dM >= Ldb - 0.1) ? db.diem : doanCon(db.diem, cM, dM);
          if (ptsC.length >= 2) {
            const interC = choBamDB && daMo <= 1;
            const duKienPoly = L.polyline(ptsC, { color: biVuotTaiT ? "#dc2626" : kd.mau, weight: wPx, opacity: biVuotTaiT ? 0.36 : 0.18, dashArray: "6 6", lineCap: "butt", interactive: interC });
            (interC ? gan(duKienPoly, "duong_bang", db.id, tipDB) : duKienPoly).addTo(lopVe);
          }
        });
        dsDiemHien = segsDaMo.map(([aM, bM]) => (aM <= 0.1 && bM >= Ldb - 0.1) ? db.diem : doanCon(db.diem, aM, bM)).filter(pts => pts.length >= 2);
        muiDotB4 = (laDotChan && tdDB && typeof tdDB.muiDangMoTai === "function") ? tdDB.muiDangMoTai(S.t) : [];
      } else if (db.co_san === false) {
        // 0423s + 0423t: Bước 2–3 hiển thị nét đứt rõ phân biệt với dải đã có sẵn
        veDuKien = true;
        tipDB += coDoiMo
          ? ` · dự kiến ${tuHD} ở Bước 4 (${tdDB.ds_doi.length} đội · xong phút ${fmt(tdDB.t_xong, 1)})`
          : ` · ⚠️ CHƯA ${tuHD.toUpperCase()} & chưa giao lực lượng (chưa chặn lửa)`;
        if (cbBang) tipDB += ` · ⚠️ Lửa tới phút ${fmt(cbBang.t_cham, 1)} trước khi ${tuHD} xong!`;
      }
      dsDiemHien.forEach(diemHien => {
        if (diemHien.length < 2) return;
        if (veDuKien) {
          L.polyline(diemHien, { color: coDoiMo ? "#111827" : "#dc2626", weight: wPx + 3, opacity: coDoiMo ? 0.25 : 0.45, dashArray: "10 7", lineCap: "butt", lineJoin: "round", interactive: false }).addTo(lopVe);
          const pDB1 = L.polyline(diemHien, { color: ch ? kd.ch : kd.mau, weight: wPx, opacity: ch ? 0.48 : 0.30, dashArray: "10 7", lineCap: "butt", lineJoin: "round", interactive: choBamDB });
          (choBamDB ? gan(pDB1, "duong_bang", db.id, tipDB) : pDB1).addTo(lopVe);
          L.polyline(diemHien, { color: coDoiMo ? kd.tim : "#fecaca", weight: 2, dashArray: "6 6", opacity: 0.92, interactive: false }).addTo(lopVe);
        } else if (S.buoc === 4 && db.co_san === false && laDotChan) {
          // 0423t + 0423v: Hiệu ứng Đốt chặn (đốt ngược đón gió) cho từng đoạn đã đốt
          L.polyline(diemHien, { color: "#ea580c", weight: wPx + 4, opacity: 0.42, lineCap: "butt", lineJoin: "round", interactive: false }).addTo(lopVe);
          const pDB2 = L.polyline(diemHien, { color: "#3f3f46", weight: wPx, opacity: ch ? 0.82 : 0.72, lineCap: "butt", lineJoin: "round", interactive: choBamDB });
          (choBamDB ? gan(pDB2, "duong_bang", db.id, tipDB) : pDB2).addTo(lopVe);
          L.polyline(diemHien, { color: "#fdba74", weight: 2.5, dashArray: "6 5", opacity: 0.85, interactive: false }).addTo(lopVe);
        } else {
          L.polyline(diemHien, { color: "#111827", weight: wPx + 3, opacity: 0.32, lineCap: "butt", lineJoin: "round", interactive: false }).addTo(lopVe);
          const pDB3 = L.polyline(diemHien, { color: ch ? kd.ch : kd.mau, weight: wPx, opacity: ch ? 0.65 : 0.50, lineCap: "butt", lineJoin: "round", interactive: choBamDB });
          (choBamDB ? gan(pDB3, "duong_bang", db.id, tipDB) : pDB3).addTo(lopVe);
          L.polyline(diemHien, { color: kd.tim, weight: 2, dashArray: "8 6", opacity: 0.92, interactive: false }).addTo(lopVe);
        }
      });
      if (S.buoc === 4 && db.co_san === false && laDotChan && muiDotB4.length) {
        const daiMui = Math.min(10, Math.max(4, rongM * 0.7));
        muiDotB4.forEach(sMui => {
          const doanChay = doanCon(db.diem, Math.max(0, sMui - daiMui * 0.5), Math.min(Ldb, sMui + daiMui * 0.5));
          if (doanChay.length >= 2) {
            L.polyline(doanChay, { color: "#f97316", weight: Math.max(8, Math.round(wPx * 0.72)), opacity: 0.85, lineCap: "round", interactive: false }).addTo(lopVe);
            L.polyline(doanChay, { color: "#fde047", weight: Math.max(4, Math.round(wPx * 0.32)), opacity: 0.95, lineCap: "round", interactive: false }).addTo(lopVe);
          }
          const pMui = diemDoc(db.diem, sMui);
          if (pMui) {
            L.marker(pMui, {
              interactive: false,
              zIndexOffset: 750,
              icon: L.divIcon({
                className: "dot-chan-mui",
                iconSize: [28, 28],
                iconAnchor: [14, 14],
                html: `<div style="width:28px;height:28px;border-radius:50%;background:radial-gradient(circle,#fef08a 0%,#f97316 50%,rgba(234,88,12,0) 75%);display:flex;align-items:center;justify-content:center;font-size:15px;filter:drop-shadow(0 0 6px #ea580c)">🔥</div>`,
              }),
            }).addTo(lopVe);
          }
        });
      }
      if (ch && S.buoc !== 4) {
        db.diem.forEach((pt, idx) => {
          L.marker(pt, { draggable: true, icon: L.divIcon({ className: "nhan-goc", iconSize: [12, 12] }), zIndexOffset: 900 })
            .on("dragend", e => {
              const q = e.target.getLatLng();
              db.diem[idx] = [q.lat, q.lng];
              doi();
            })
            .addTo(lopVe);
        });
      }
    });
    // cầu dao / van gas (mọi bước); đã cắt thì có dấu ✓ — JOB-SUA-14: hỗ trợ 2D ghim khớp vùng bấm
    (S.cau_dao || []).forEach(c => {
      const maCD = c.loai === "gas" ? "van_gas" : "tu_dien", chCD = dangChon("cau_dao", c.id);
      const b2cd = window.HinhVe && HinhVe.tra2D ? HinhVe.tra2D("ban_do", maCD) : null;
      const szCD = Math.round(32 * Math.max(0.62, Math.min(1, (map.getZoom() - 15.5) / 3.0)));
      const icCD = b2cd
        ? L.divIcon({ className: "", iconSize: [b2cd.w, b2cd.h], iconAnchor: [Math.round(b2cd.w / 2), Math.round(b2cd.h * 0.92)], html: `<div style="width:${b2cd.w}px;height:${b2cd.h}px;${chCD ? "filter:drop-shadow(0 0 4px #2563eb)" : ""}"><img src="${b2cd.src}" alt="" style="width:100%;height:100%;display:block;object-fit:contain;filter:${HinhVe.VIEN_2D}"></div>` })
        : anhIcon(c.loai === "gas" ? "hinh/ban_do/van_gas.png?v=dot4" : "hinh/ban_do/tu_dien.png?v=dot4", c.loai === "gas" ? "🔧" : "⚡", null, chCD, szCD, szCD);
      gan(L.marker([c.lat, c.lng], { draggable: true, icon: icCD }), "cau_dao", c.id, c.loai === "gas" ? "Van khóa gas" : "Cầu dao / tủ điện")
        .on("dragend", e => { const q = e.target.getLatLng(); c.lat = q.lat; c.lng = q.lng; doi(); }).addTo(lopVe);
    });
    // Bước 4: cảnh triển khai chạy theo thời gian (gói cảnh của Anti → module vẽ của ChatGPT + thư viện hình)
    if (S.buoc === 4 && TK && N) {
      lopGoiY.clearLayers();
      const canh = apNhieuLua(_tbLe.apNguoi(apNguoiXeKhacVaKho(apMangThietBi(apGiaoViec(apCuuNan(N.goiCanh({ t: S.t, S, KQ, D, keHoach: KQ.keHoach, cumXe: cum })))))));
      if (typeof _doiDH !== "undefined" && _doiDH) _doiDH.veDoiDHXeBuoc4(canh);
      // U1 + V2: Bước chống chồng & đẩy ra khỏi khung mọi xe đang đỗ (đệm 0,4 m giả định) + né lửa ở cuối cùng của pipeline Bước 4
      if (canh && canh.nguoi) {
        canh.nguoi.forEach(ng => {
          if (!ng || ng.vai === "lai_xe" || ng.vai === "nan_nhan") return;
          const xeNg = S.xe.find(v => String(v.id) === String(ng.xe));
          if (!xeNg || !xeNg.dung_scba) return;
          const vLam = String(ng.dang_lam || "");
          if (/chờ lệnh|chờ việc|trực bơm|trực xe|cảnh giới|dự bị|trực vòi/i.test(vLam)) return;
          if (ng.vai === "so_1" || ng.vai === "so_2" || ng.vai === "trinh_sat" || /phun|lăng|trinh sát|cứu nạn|cõng|dìu|khiêng|mặt nạ|SCBA/i.test(vLam)) {
            ng.co_scba = true;
          }
        });
        const dsKhXe = dsKhungTatCaXe();
        for (let r_ = 0; r_ < 3; r_++) {
          canh.nguoi.forEach(ng => { if (ng && ng.vi_tri && ng.vai !== "nan_nhan" && !ng.tren_gio) ng.vi_tri = dayRaKhoiLua(ng.vi_tri, S.t); });
          if (N && N.dayNguoiRaKhoiKhungXe) N.dayNguoiRaKhoiKhungXe(canh.nguoi, dsKhXe, 0.4);
          if (N && N.chongChongNguoi) N.chongChongNguoi(canh.nguoi, 1.22);
        }
        if (N && N.dayNguoiRaKhoiKhungXe) N.dayNguoiRaKhoiKhungXe(canh.nguoi, dsKhXe, 0.4);
      }
      // 0419w + 0421j: Tuyến vòi nổi ra xuồng vẽ trọn bộ liên tục từ họng bơm xe -> bờ -> phao nổi trên mặt nước (tắt đoạn trùng của TK.ve)
      if (canh && Array.isArray(canh.tuyen)) {
        canh.tuyen.forEach(ct => {
          const gT = S.tuyen.find(q => q.id === (ct._cha != null ? ct._cha : ct.id));
          if (gT && gT.ra_xuong != null) { ct.da_rai_m = 0; ct.phun = false; ct.co_nuoc_chay = false; }
        });
      }
      TK.ve(canh); canhCuoi = canh;
      if (_thoai) _thoai.capNhat(S.t);
      veKho(true); veNanNhan(true); veThietBi(true); veVoiTru(true); veKhopCanh(canh);
      (KQ && KQ.tuyen || []).forEach(t => {
        if (t.goc && t.goc.ra_xuong != null && Array.isArray(t.goc.diem) && t.goc.diem.length >= 2) {
          const xG = S.xe.find(v => v.id === t.goc.xe);
          const tXeDen = xG ? (+xG.t_den || 0) : 0;
          if (S.t >= tXeDen - 1e-9) {
            const pFull = t.goc.diem;
            const dNuoc = Array.isArray(t.goc.diem_nuoc) && t.goc.diem_nuoc.length >= 2 ? t.goc.diem_nuoc : null;
            const nBo = dNuoc ? Math.max(2, pFull.length - (dNuoc.length - 1)) : pFull.length;
            const pBoSeg = pFull.slice(0, nBo);
            const LBo = dai(pBoSeg);
            const pMepBo = pBoSeg[pBoSeg.length - 1];
            // 0421m: Chặng 1 — chiến sĩ trên bờ rải vòi từ họng bơm xe ra mép bờ pMepBo
            const dtBo = Math.max(0.15, LBo / 90);
            const fBo = Math.max(0, Math.min(1, (S.t - tXeDen) / dtBo));
            const limBo = fBo * LBo;
            if (limBo > 0.5) {
              const nS = Math.max(2, Math.ceil(limBo / 3)), ptsB = [];
              for (let i = 0; i <= nS; i++) ptsB.push(diemDoc(pBoSeg, (limBo * i) / nS));
              L.polyline(ptsB, { color: "#1d4ed8", weight: 4.5, opacity: 0.9, interactive: false }).addTo(lopVe);
              L.polyline(ptsB, { color: "#93c5fd", weight: 2, dashArray: "6 6", opacity: 0.95, interactive: false }).addTo(lopVe);
            }
            // 0421m: Chặng 2 — vòi nổi trên nước CHỈ kéo ra khi xuồng có kíp rời bến (bám đúng vị trí xuồng đang chạy!)
            const xuV = t.xuong || (S.thiet_bi || []).find(q => q.id === t.goc.ra_xuong && laXuong(q));
            const lkXuV = (xuV && typeof lichKipXuong === "function") ? lichKipXuong(xuV) : null;
            if (xuV && lkXuV && S.t >= lkXuV.tLenXuong - 1e-9 && fBo >= 0.99) {
              let vxNow = (typeof viTriXuongQuaBom === "function" && viTriXuongQuaBom(xuV, S.t)) || null;
              if (!vxNow && !laXuongKeoDen(xuV) && kc(lkXuV.pBo, [xuV.lat, xuV.lng]) > 1.5 && S.t < lkXuV.tRaViTri) {
                const fX = Math.max(0, Math.min(1, (S.t - lkXuV.tLenXuong) / Math.max(1e-6, lkXuV.tRaViTri - lkXuV.tLenXuong)));
                vxNow = { hien: true, pha: "chay_nuoc", p: [lkXuV.pBo[0] + (xuV.lat - lkXuV.pBo[0]) * fX, lkXuV.pBo[1] + (xuV.lng - lkXuV.pBo[1]) * fX] };
              }
              if (!vxNow) vxNow = viTriXuongTai(xuV, S.t);
              if (vxNow && vxNow.hien && (vxNow.pha === "chay_nuoc" || vxNow.pha === "tai_cho")) {
                const daToiDich = kc(vxNow.p, [xuV.lat, xuV.lng]) < 1.5;
                if (daToiDich && dNuoc) {
                  vePhaoVoiNuoc(dNuoc);
                } else if (kc(pMepBo, vxNow.p) > 0.8) {
                  vePhaoVoiNuoc([pMepBo, vxNow.p]);
                }
              }
            }
          }
        }
      });
      veChiDinh(); try { thongBaoXe(); } catch (e) { }
      if (S.lop.duong_xe) veDuongXe(false);
      // JOB-SUA-3 + 0419d (Đợt 3b) + 0419f (SUA-23): Bước 4 vẽ thuyền neo (tự đổi sang _chay đúng phút cháy lan!) & thân thuyền cháy
      const tDT4 = tDapTat();
      veThuyen(true, tDT4);
      dsDam().forEach(d => {
        const idD = d.k === 0 ? 0 : d.id, rClick = Math.max(4.5, (b && b.dam && b.dam[d.k] ? b.dam[d.k].L : 4.5));
        if ((loaiDam(d.k) === "thuyen" || d.co_so === "chay_thuyen") && d.thuyen_id == null && T.CHAY_THUYEN_CO) {
          const coTh = T.CHAY_THUYEN_CO[d.co_thuyen || (S.chay && S.chay.co_thuyen) || "thuyen_may"] || T.CHAY_THUYEN_CO.thuyen_may;
          const daTatD = tDT4 != null && S.t >= tDT4 - 1e-9;
          const maHinh = daTatD ? coTh.img : coTh.img_chay;
          L.marker([d.lat, d.lng], { interactive: false, icon: hinhTinh("xe", maHinh, +d.huong || 0, false), zIndexOffset: 490 }).addTo(lopVe);
        }
        L.circle([d.lat, d.lng], { radius: rClick, opacity: 0, fillOpacity: 0, interactive: true })
          .on("click", e => { L.DomEvent.stop(e); hienTooltipViecBuoc4("chay", idD, e.originalEvent); }).addTo(lopVe);
      });
      if (nhanh) {
        const now = performance.now();
        veDuoi(true);
        if (now - tUiCu > 260) { tUiCu = now; veBen(); if (S.chon && !anThe) veThe(true); try { veBanDoCon(); } catch (e) { } }
        return;
      }
      tUiCu = performance.now();
      veBen(); veThe(); veDuoi(); veBuoc(); veMenuCC(); luuTam(); try { veBanDoCon(); } catch (e) { }
      return;
    }
    if (TK) TK.xoa();
    veKho(false); veThuyen(false, null); veNanNhan(false); veThietBi(false);
    dsDam().forEach(d => {
      if (d.thuyen_id != null && (S.thuyen || []).some(th => String(th.id) === String(d.thuyen_id))) return;
      const L0 = b ? (b.dam && b.dam[d.k] ? b.dam[d.k].L : b.L) : 0, goc = +d.goc || 360, c = [d.lat, d.lng];
      if (L0 > 0) {
        const kieu = { color: "#ff5a3c", fillColor: "#ff6a3c", fillOpacity: .35, weight: 1.5, interactive: false };
        if (goc >= 360) L.circle(c, Object.assign({ radius: L0 }, kieu)).addTo(lopVe);
        else { const ds = [c], h0 = +d.huong - goc / 2; for (let a = 0; a <= goc; a += 5) ds.push(diem(c[0], c[1], L0, h0 + a)); L.polygon(ds, kieu).addTo(lopVe); }
      }
      const goc_ = d.k === 0 ? S.chay : S.chay_them[d.k - 1], id = d.k === 0 ? 0 : goc_.id, nhieu = S.chay_them.length > 0;
      const laThuyenC = (loaiDam(d.k) === "thuyen" || d.co_so === "chay_thuyen") && T.CHAY_THUYEN_CO;
      if (laThuyenC) {
        const coTh = T.CHAY_THUYEN_CO[goc_.co_thuyen || (S.chay && S.chay.co_thuyen) || "thuyen_may"] || T.CHAY_THUYEN_CO.thuyen_may;
        gan(L.marker(c, { draggable: true, icon: hinhTinh("xe", coTh.img_chay, +goc_.huong || 0, dangChon(d.loai, id)), zIndexOffset: 560 }), d.loai, id, `Cháy ${coTh.ten}`)
          .on("dragend", e => { const p = e.target.getLatLng(); goc_.lat = p.lat; goc_.lng = p.lng; bayXe(); doi(); }).addTo(lopVe);
      } else {
        gan(L.marker(c, { draggable: true, icon: anhIcon("hinh/hieu_ung/lua_1.png", "🔥", nhieu ? d.k + 1 : null, dangChon(d.loai, id), 30, 30) }), d.loai, id, nhieu ? "Điểm cháy " + (d.k + 1) : "Đám cháy")
          .on("dragend", e => { const p = e.target.getLatLng(); goc_.lat = p.lat; goc_.lng = p.lng; bayXe(); doi(); }).addTo(lopVe);
      }
    });
    // đường xe chạy vào (dùng chung cho Bước 1-3, Bước 4 và PC08)
    veVoiTru(false);
    if (S.lop.duong_xe) veDuongXe(false);
    Object.entries(KQ.cap).forEach(([den, c]) => {
      if (c.bon) return; // vòi xe bồn đã vẽ tập trung tại veThietBi() -> dsVoiCapXeBon (tránh vẽ chồng 2 dây)
      const x = S.xe.find(v => v.id === +den);
      if (!x || (mauXe(c.tu.mau).khieng_tay && String(x.nguon) === String(c.tu.id)) || xeCapBomKT(x) === c.tu) return; // 0418z: đã có vòi A thật (bơm khiêng tay → xe) thì không vẽ thêm vạch chấm chỉ hướng
      L.polyline([[c.tu.lat, c.tu.lng], [x.lat, x.lng]], { color: c.xa ? "#e04848" : "#1f4f8a", weight: 5, dashArray: "2 6", opacity: .9 })
        .bindTooltip(`Xe ${c.tu.id} → xe ${x.id}: ${c.n} cuộn A77, ${fmt(c.Q)} l/s${c.xa ? " · QUÁ XA" : ""}`).addTo(lopVe);
    });
    const laChinhVoi = cheDo === "chinh_voi";
    const paneVoi = laChinhVoi ? "voiChinhPane" : "overlayPane";
    const paneKeo = laChinhVoi ? "voiTayKeoPane" : "markerPane";
    const veTayKeoDoanVoi = (tGoc, arr, laNhanh, nhanhIdx, polyRef) => {
      if (!laChinhVoi || !Array.isArray(arr) || arr.length < 2) return;
      for (let idx = 0; idx + 1 < arr.length; idx++) {
        const a = arr[idx], b = arr[idx + 1];
        if (arr.length > 2 && kc(a, b) < 1.5) continue;
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        L.marker(mid, {
          pane: paneKeo, zIndexOffset: 900,
          icon: L.divIcon({ className: "voi-nut-cong", html: `<span data-voi-chen="${tGoc.id}:${laNhanh ? ("b" + nhanhIdx) : "m"}:${idx}">+</span>`, iconSize: [16, 16], iconAnchor: [8, 8] })
        }).bindTooltip("Bấm + để chèn điểm bẻ góc", { direction: "top" })
          .on("click", e => {
            L.DomEvent.stop(e);
            arr.splice(idx + 1, 0, mid);
            tGoc.chinh_tay = true; tGoc.tu_dong = false;
            const xx = S.xe.find(v => v.id === tGoc.xe); if (xx) xx.bay_dh = null;
            doi();
          }).addTo(lopVe);
      }
      for (let idx = 1; idx < arr.length - 1; idx++) {
        const pt = arr[idx];
        const mkW = L.marker(pt, {
          draggable: true, pane: paneKeo, zIndexOffset: 920,
          icon: L.divIcon({ className: "voi-dinh-keo", html: `<span data-voi-dinh="${tGoc.id}:${laNhanh ? ("b" + nhanhIdx) : "m"}:${idx}"></span>`, iconSize: [13, 13], iconAnchor: [6.5, 6.5] })
        }).bindTooltip("Kéo để uốn vòi · Bấm đúp / chuột phải để xóa đỉnh", { direction: "top" });
        mkW.on("drag", e => {
          if (!polyRef) return;
          const p = e.target.getLatLng();
          const ptsLive = arr.slice();
          ptsLive[idx] = [p.lat, p.lng];
          polyRef.setLatLngs(ptsLive);
        });
        mkW.on("dragend", e => {
          const p = e.target.getLatLng();
          arr[idx] = [p.lat, p.lng];
          tGoc.chinh_tay = true; tGoc.tu_dong = false;
          if (laNhanh && Array.isArray(tGoc.nhanh_diem)) tGoc.n_nhanh = Math.max(1, ...tGoc.nhanh_diem.map(nd => T.soCuon(dai(nd), H.he_so_tuyen.gia_tri)));
          const xx = S.xe.find(v => v.id === tGoc.xe); if (xx) xx.bay_dh = null;
          doi();
        });
        const xoaDinh = e => {
          L.DomEvent.stop(e);
          arr.splice(idx, 1);
          tGoc.chinh_tay = true; tGoc.tu_dong = false;
          if (laNhanh && Array.isArray(tGoc.nhanh_diem)) tGoc.n_nhanh = Math.max(1, ...tGoc.nhanh_diem.map(nd => T.soCuon(dai(nd), H.he_so_tuyen.gia_tri)));
          doi();
        };
        mkW.on("dblclick", xoaDinh).on("contextmenu", xoaDinh).addTo(lopVe);
      }
    };
    KQ.tuyen.forEach((t, i) => {
      const tt = trangThaiTuyen(i), noi = cum != null && t.goc.xe === cum, lon = t.v.d >= 66;
      // 0422z: Phòng thủ — nếu tuyến có k > 1 nhưng chưa có nhanh_diem hợp lệ thì tự khởi tạo ngay để không có nhánh giả
      if (t.k > 1 && (!Array.isArray(t.goc.nhanh_diem) || t.goc.nhanh_diem.length !== t.k)) {
        khoiTaoNhanhTuyen(t.goc);
      }
      const hMain = hinhTuyen(t.goc);
      const polyMain = gan(L.polyline(hMain, { pane: paneVoi, color: lon ? "#1f4f8a" : "#4aa3ff", weight: (lon ? 5 : 3) + (noi || laChinhVoi ? 2 : 0), opacity: !laChinhVoi && cum != null && !noi ? .5 : 1 }), "tuyen", t.goc.id,
        `${t.n} cuộn ${t.v.ma}${t.k > 1 ? ` → chạc ba ${t.k} nhánh` : ""} · ${fmt(t.Q)} l/s`).addTo(lopVe);
      const polyBranches = [];
      const mau = tt && tt.toi ? "#2fbf5e" : (tt && tt.phun ? "#f0a020" : "#9aa5b1");
      khopNoi(hMain, t.n, noi ? `${t.n} cuộn ${t.v.ma}` : null);
      if (t.goc.ra_xuong != null && Array.isArray(t.goc.diem_nuoc) && t.goc.diem_nuoc.length >= 2) vePhaoVoiNuoc(t.goc.diem_nuoc);
      if (t.k > 1 && t.goc.nhanh_diem) t.goc.nhanh_diem.forEach((nd, j) => khopNoi(hinhNhanh(t.goc, j), +t.goc.n_nhanh || 2, noi ? `${t.goc.n_nhanh} cuộn ${t.goc.voi_nhanh}` : null));
      if (!laChinhVoi && (S.lop.tam || noi)) L.circle(t.dau, { radius: t.R, color: mau, weight: 1, dashArray: "5 5", fill: !!(tt && tt.phun), fillOpacity: .08, interactive: false }).addTo(lopVe);
      if (t.k > 1 && t.goc.nhanh_diem) t.goc.nhanh_diem.forEach((nd, j) => {
        // 0422y: Luôn đảm bảo đầu nhánh bám khít điểm ba chạc t.dau
        if (nd && nd.length >= 2 && kc(nd[0], t.dau) > 0.05) nd[0] = [t.dau[0], t.dau[1]];
        const polyB = L.polyline(hinhNhanh(t.goc, j), { pane: paneVoi, color: "#4aa3ff", weight: 3 + (noi || laChinhVoi ? 1.5 : 0), opacity: !laChinhVoi && cum != null && !noi ? .5 : 1, interactive: false }).addTo(lopVe);
        polyBranches[j] = polyB;
        const q = nd[nd.length - 1];
        if (!laChinhVoi && (S.lop.tam || noi)) L.circle(q, { radius: t.R, color: mau, weight: 1, dashArray: "5 5", fill: !!(tt && tt.phun), fillOpacity: .08, interactive: false }).addTo(lopVe);
        // 04/12 + 0422y + 0422z: đầu lăng từng nhánh kéo thả trực tiếp + live rubber-band
        const dangMoveT = laChinhVoi || dangChon("tuyen", t.goc.id) || (monDangMove && monDangMove.loai === "tuyen" && String(monDangMove.id) === String(t.goc.id) && Date.now() < monDangMove.den);
        gan(L.marker(q, { draggable: true, pane: paneKeo, zIndexOffset: 940, icon: L.divIcon({ className: "", html: `<div class="cham-keo-vong${dangMoveT ? " dang-move" : ""}" style="width:14px;height:14px;border-radius:50%;background:${mau};border:2px solid #fff;box-shadow:0 0 0 1.5px #0f172a99"></div>`, iconSize: [14, 14], iconAnchor: [7, 7] }) }), "tuyen", t.goc.id, `Lăng nhánh ${j + 1} (kéo để chỉnh vị trí)`)
          .on("drag", e => {
            const p = e.target.getLatLng(), ptsLive = nd.slice();
            ptsLive[0] = [t.dau[0], t.dau[1]];
            ptsLive[ptsLive.length - 1] = [p.lat, p.lng];
            polyB.setLatLngs(ptsLive);
          })
          .on("dragend", e => {
            const p = e.target.getLatLng(), pMoi = [p.lat, p.lng], gocNh = [t.dau[0], t.dau[1]];
            if (t.goc.chinh_tay && nd.length >= 2) {
              nd[0] = gocNh; nd[nd.length - 1] = pMoi;
            } else {
              const R = DD ? (duongVoiNeXe(gocNh, pMoi, ["xe:" + t.goc.xe], false) || [gocNh, pMoi]) : [gocNh, pMoi];
              R[0] = gocNh; R[R.length - 1] = pMoi;
              t.goc.nhanh_diem[j] = R;
            }
            if (laChinhVoi) t.goc.chinh_tay = true;
            t.goc.n_nhanh = Math.max(1, ...t.goc.nhanh_diem.map(d_ => T.soCuon(dai(d_), H.he_so_tuyen.gia_tri)));
            t.goc.tu_dong = false;
            const xx = S.xe.find(v => v.id === t.goc.xe); if (xx) xx.bay_dh = null;
            doi();
          }).addTo(lopVe);
        veTayKeoDoanVoi(t.goc, nd, true, j, polyB);
      });
      else if (t.k > 1) { const h0 = huong(t.goc.diem[t.goc.diem.length - 2], t.dau); for (let j = 0; j < t.k; j++) L.polyline([t.dau, diem(t.dau[0], t.dau[1], 8, h0 + (j - (t.k - 1) / 2) * 35)], { pane: paneVoi, color: "#4aa3ff", weight: 2, interactive: false }).addTo(lopVe); }
      const bcP = t.k > 1
        ? t.dau
        : (t.goc.ba_chac
          ? (Array.isArray(t.goc.bc_tay) && t.goc.bc_tay.length === 2 ? t.goc.bc_tay : diemDoc(t.goc.diem, Math.max(0, t.L - t.L / t.n)))
          : null);
      const canKeoBC = !t.goc.ra_xuong && ((t.k > 1 && Array.isArray(t.goc.nhanh_diem)) || !!t.goc.ba_chac);
      // 04/12 + 0422y + 0422z: căn hướng chạc ba đúng góc tiến đường chính; live rubber-band khi kéo + đồng bộ đường chính & các nhánh (hoặc uốn tuyến 1 nhánh có ba_chac)
      if (bcP) {
        const LhM = dai(hMain);
        let hBC;
        if (t.k > 1) {
          hBC = LhM > 0.5 ? huong(diemDoc(hMain, Math.max(0, LhM - 3)), bcP) : huong(t.goc.diem[Math.max(0, t.goc.diem.length - 2)], bcP);
        } else if (Array.isArray(t.goc.bc_tay) && t.goc.diem.length >= 2) {
          let idxBC = t.goc.diem.findIndex((pt, idx_) => idx_ > 0 && idx_ < t.goc.diem.length - 1 && kc(pt, bcP) < 1.8);
          hBC = idxBC > 0 ? huong(t.goc.diem[idxBC - 1], bcP) : huong(t.goc.diem[0], bcP);
        } else {
          hBC = huong(diemDoc(hMain, Math.max(0, Math.max(0, t.L - t.L / t.n) - 2)), bcP);
        }
        const chuBC = t.l.loai === "bot" ? "E" : "Y";
        const htmlBC = `<span class="bc-mui" style="transform:rotate(${(hBC - 90).toFixed(1)}deg)"></span><b>${chuBC}</b>`;
        const mkBC = gan(L.marker(bcP, { draggable: canKeoBC, pane: paneKeo, zIndexOffset: 960, icon: L.divIcon({ className: "ky-ba-chac" + (laChinhVoi && canKeoBC ? " dang-chinh" : ""), html: htmlBC, iconSize: [22, 22], iconAnchor: [11, 11] }) }), "tuyen", t.goc.id,
          (t.l.loai === "bot" ? "Ezectơ hút bọt" : `Ba chạc${t.k > 1 ? ` ${t.k} nhánh · ${t.goc.n_nhanh} cuộn ${t.goc.voi_nhanh}/nhánh` : ""}`) + (canKeoBC ? " (kéo để đặt lại vị trí)" : ""));
        if (canKeoBC) {
          mkBC.on("dragstart", () => document.body.classList.add("dang-keo-voi"));
          mkBC.on("drag", e => {
            const p = e.target.getLatLng(), pMoi = [p.lat, p.lng];
            const xx = S.xe.find(v => v.id === t.goc.xe);
            const gocXeP = xx ? hongBom(xx) : t.goc.diem[0];
            if (t.k > 1 && Array.isArray(t.goc.nhanh_diem)) {
              // 0423b: Kéo mượt đường chính & các nhánh thẳng tới ba chạc mới (không giữ đống đỉnh cũ đứng im quanh chỗ cũ)
              polyMain.setLatLngs([gocXeP, pMoi]);
              t.goc.nhanh_diem.forEach((nd, j) => {
                if (polyBranches[j] && Array.isArray(nd) && nd.length >= 2) {
                  polyBranches[j].setLatLngs([pMoi, nd[nd.length - 1]]);
                }
              });
            } else if (t.goc.ba_chac && t.goc.diem.length >= 2) {
              polyMain.setLatLngs([gocXeP, pMoi, t.goc.diem[t.goc.diem.length - 1]]);
            }
          });
          mkBC.on("dragend", e => {
            document.body.classList.remove("dang-keo-voi");
            const p = e.target.getLatLng();
            const xx = S.xe.find(v => v.id === t.goc.xe);
            const boQua = xx ? ["xe:" + xx.id] : [];
            const gocXeP = xx ? hongBom(xx) : t.goc.diem[0];
            // 0423i: Không thả ba chạc xuống mặt nước — tự đưa lên mép bờ gần nhất
            const epBC = epLenBo([p.lat, p.lng], gocXeP);
            const pMoi = epBC.p;
            if (epBC.daEp) nhac("⚠️ Ba chạc đặt trên bờ — đã tự đưa lên mép bờ gần nhất.", 2800);
            if (t.k > 1 && Array.isArray(t.goc.nhanh_diem)) {
              // 0423b: Tính lại đường vòi sạch (duongVoiNeXe) từ xe -> ba chạc mới và ba chạc mới -> từng đầu lăng để mọi điểm gắn xung quanh chuyển đổi hợp lý!
              const Rmain = DD ? (duongVoiNeXe(gocXeP, pMoi, boQua, true) || [gocXeP, pMoi]) : [gocXeP, pMoi];
              Rmain[0] = [gocXeP[0], gocXeP[1]];
              Rmain[Rmain.length - 1] = [pMoi[0], pMoi[1]];
              t.goc.diem = Rmain;
              t.goc.nhanh_diem = t.goc.nhanh_diem.map(nd => {
                const dichNh = (Array.isArray(nd) && nd.length >= 2) ? nd[nd.length - 1] : pMoi;
                const Rnh = DD ? (duongVoiNeXe(pMoi, dichNh, boQua, false) || [pMoi, dichNh]) : [pMoi, dichNh];
                Rnh[0] = [pMoi[0], pMoi[1]];
                Rnh[Rnh.length - 1] = [dichNh[0], dichNh[1]];
                return Rnh;
              });
              t.goc.n_nhanh = Math.max(1, ...t.goc.nhanh_diem.map(d_ => T.soCuon(dai(d_), H.he_so_tuyen.gia_tri)));
              t.goc.bc_tay = [pMoi[0], pMoi[1]];
            } else if (t.goc.ba_chac && t.goc.diem.length >= 2) {
              const dichCuoi = t.goc.diem[t.goc.diem.length - 1];
              const R1 = DD ? (duongVoiNeXe(gocXeP, pMoi, boQua, true) || [gocXeP, pMoi]) : [gocXeP, pMoi];
              const R2 = DD ? (duongVoiNeXe(pMoi, dichCuoi, boQua, false) || [pMoi, dichCuoi]) : [pMoi, dichCuoi];
              R1[0] = [gocXeP[0], gocXeP[1]]; R1[R1.length - 1] = [pMoi[0], pMoi[1]];
              R2[0] = [pMoi[0], pMoi[1]]; R2[R2.length - 1] = [dichCuoi[0], dichCuoi[1]];
              t.goc.diem = R1.concat(R2.slice(1));
              t.goc.bc_tay = [pMoi[0], pMoi[1]];
              t.goc.n = Math.max(1, T.soCuon(dai(t.goc.diem), H.he_so_tuyen.gia_tri));
            }
            // Đồng bộ thiết bị chac_ba (nếu đặt ngay tại ba chạc cũ) đi theo luôn
            (S.thiet_bi || []).forEach(tb => {
              if (tb.ma === "chac_ba" && kc([tb.lat, tb.lng], bcP) <= 4.0) { tb.lat = pMoi[0]; tb.lng = pMoi[1]; }
            });
            t.goc.chinh_tay = true;
            t.goc.tu_dong = false;
            if (xx) xx.bay_dh = null;
            KQ = tinhTatCa(); doi();
          });
        }
        mkBC.addTo(lopVe);
      }
      const dangMoveDau = laChinhVoi || dangChon("tuyen", t.goc.id) || (monDangMove && monDangMove.loai === "tuyen" && String(monDangMove.id) === String(t.goc.id) && Date.now() < monDangMove.den);
      if (!(t.k > 1 && t.goc.nhanh_diem)) gan(L.marker(t.dau, { draggable: !t.goc.ra_xuong, pane: paneKeo, zIndexOffset: 940, icon: L.divIcon({ className: "", html: `<div class="cham-keo-vong${dangMoveDau && !t.goc.ra_xuong ? " dang-move" : ""}" style="width:14px;height:14px;border-radius:50%;background:${mau};border:2px solid #fff;box-shadow:0 0 0 1.5px #0f172a99"></div>`, iconSize: [14, 14], iconAnchor: [7, 7] }) }),
        "tuyen", t.goc.id, t.k > 1 && t.goc.nhanh_diem ? `Ba chạc ${t.k} nhánh · ${t.goc.n_nhanh} cuộn ${t.goc.voi_nhanh}/nhánh` : `Lăng ${tenLang(t.l)} · ${fmt(t.H_lang)} m · tầm ${fmt(t.R)} m${t.cho_cat ? ` · chờ ${t.cho_cat}` : ""}`)
        .on("drag", e => {
          const p = e.target.getLatLng();
          if (t.goc.tren_xe) {
            const xx = S.xe.find(v => v.id === t.goc.xe);
            const pXe0 = xx ? [xx.lat, xx.lng] : (t.goc.diem[0] || [p.lat, p.lng]);
            polyMain.setLatLngs([pXe0, [p.lat, p.lng]]);
            return;
          }
          const ptsLive = t.goc.diem.slice();
          ptsLive[ptsLive.length - 1] = [p.lat, p.lng];
          polyMain.setLatLngs(ptsLive);
        })
        .on("dragend", e => {
          const p = e.target.getLatLng();
          const xx = S.xe.find(v => v.id === t.goc.xe);
          if (t.goc.tren_xe) {
            // 0423x: Kéo đầu lăng / điểm đỗ của đội hình Lăng giá nóc xe -> đồng bộ p_do_noc, duong_chay_xe, t_chay_noc và t.diem!
            const pXe0 = xx ? [xx.lat, xx.lng] : (t.goc.diem[0] || [p.lat, p.lng]);
            const ep = epLenBo([p.lat, p.lng], pXe0);
            const pDo = ep.p;
            if (ep.daEp) nhac("⚠️ Xe lăng giá nóc không chạy xuống mặt nước — đã đưa điểm đỗ lên mép bờ.", 3000);
            const dXeDo = kc(pXe0, pDo);
            let dChay = null, tChay = 0;
            if (dXeDo >= 3) {
              const rawR = (DD && duongQuaCong(pXe0, pDo)) || [pXe0, pDo];
              dChay = rawR.slice();
              dChay[0] = [pXe0[0], pXe0[1]];
              dChay[dChay.length - 1] = [pDo[0], pDo[1]];
              tChay = Math.max(0.15, dai(dChay) / (20 * 1000 / 60)); // ~20 km/h trong hiện trường (giả định)
            }
            const hDo = (dChay && dChay.length >= 2) ? huong(dChay[dChay.length - 2], pDo) : ((xx ? +xx.huong : 0) || 0);
            const mxN = xx ? mauXe(xx.mau) : null;
            const pNoc = diem(pDo[0], pDo[1], ((mxN && mxN.dai_m) || 7) * 0.14, hDo);
            t.goc.p_do_noc = dXeDo >= 3 ? [pDo[0], pDo[1]] : null;
            t.goc.duong_chay_xe = dChay;
            t.goc.t_chay_noc = tChay;
            t.goc.t_trien_khai = Math.round((tChay + 0.5) * 10) / 10;
            t.goc.diem = [pNoc, pNoc];
            t.goc.tu_dong = false;
            t.goc.chinh_tay = true;
            if (xx) xx.bay_dh = null;
            KQ = tinhTatCa(); doi();
            return;
          }
          const gocXeP = xx ? hongBom(xx) : (t.goc.diem[0] || [p.lat, p.lng]);
          const epL = epLenBo([p.lat, p.lng], gocXeP);
          const pMoi = epL.p;
          if (!t.goc.chinh_tay && !laChinhVoi && DD && xx) {
            const R = duongVoiNeXe(gocXeP, pMoi, ["xe:" + t.goc.xe], true) || [gocXeP, pMoi];
            R[0] = [gocXeP[0], gocXeP[1]];
            R[R.length - 1] = [pMoi[0], pMoi[1]];
            t.goc.diem = R;
          } else {
            t.goc.diem[t.goc.diem.length - 1] = pMoi;
          }
          t.goc.n = Math.max(1, T.soCuon(dai(t.goc.diem), H.he_so_tuyen.gia_tri));
          t.goc.tu_dong = false;
          if (laChinhVoi) t.goc.chinh_tay = true;
          if (xx) xx.bay_dh = null;
          KQ = tinhTatCa(); doi();
        }).addTo(lopVe);
      if (!t.goc.ra_xuong) veTayKeoDoanVoi(t.goc, t.goc.diem, false, 0, polyMain);
    });
    S.xe.forEach((x, i) => {
      const m = mauXe(x.mau), chonX = cum === x.id;
      const vCls = (S.buoc === 3 && viecDangChon) ? (xeLamDuocViec("xe", x, viecDangChon.loai_viec).ok ? "xe-hop-viec" : "xe-mo-viec") : "";
      let ten = `${tenNganXeViec("xe", x.id)}: ${tenNgan(m)}`;
      if (S.lop.nuoc && b && m.tec_l && x.nguon !== "tru") { const n = b.nuoc[x.id]; ten += ` · ${n > 0 ? fmt(n / 1000, 1) + " m³ nước" : "hết nước"}`; }
      if (x.loi) ten += ` · ${x.loi}`;
      const onXeDragEnd = e => { const p = e.target.getLatLng(); const ep = epLenBo([p.lat, p.lng], [x.lat, x.lng]); x.lat = ep.p[0]; x.lng = ep.p[1]; if (ep.daEp) nhac("⚠️ Xe trên bờ không đặt dưới nước — đã tự đưa lên mép bờ.", 3000); x.tu_dong = false; x.duong_xe = null; kiemVaDayChoDoXe("xe", x, false); if (x.nguon === "tru" && x.tru_id != null) { const tr = (S.thiet_bi || []).find(t => t.id === x.tru_id); if (!tr || kc([tr.lat, tr.lng], [x.lat, x.lng]) > tamLayNuoc(tr)) { x.nguon = m.khieng_tay ? "" : "tec"; x.tru_id = null; } } S.tuyen.filter(t => t.xe === x.id && t.ra_xuong == null).forEach(t => { if (t.tren_xe) { const pX = [x.lat, x.lng]; if (Array.isArray(t.p_do_noc) && kc(pX, t.p_do_noc) >= 3) { const dR = (DD && duongQuaCong(pX, t.p_do_noc)) || [pX, t.p_do_noc]; dR[0] = pX; dR[dR.length - 1] = t.p_do_noc; t.duong_chay_xe = dR; t.t_chay_noc = Math.max(0.15, dai(dR) / (20 * 1000 / 60)); } else { t.p_do_noc = null; t.duong_chay_xe = null; t.t_chay_noc = 0; const pN = diem(pX[0], pX[1], (m.dai_m || 7) * 0.14, +x.huong || 0); t.diem = [pN, pN]; } } else { t.diem[0] = [x.lat, x.lng]; } }); if (x.bay_dh && !S.tuyen.some(t => t.xe === x.id && t.chinh_tay)) bayDoiHinh(x, x.bay_dh, true); bayXe(); doi(); };
      if (window.HinhVe && HinhVe.DM.xe[x.mau]) {
        // JOB-SUA-14 Mục 10: Kéo/bấm trực tiếp trên toàn thân xe khớp đúng cỡ hình vẽ; số thứ tự không chặn bấm
        gan(L.marker([x.lat, x.lng], { draggable: true, icon: hinhTinh("xe", x.mau, +x.huong || 0, chonX, vCls), interactive: true }), "xe", x.id, ten)
          .on("dragstart", () => veVungAnToan("xe")).on("dragend", onXeDragEnd).addTo(lopVe);
        L.marker([x.lat, x.lng], { interactive: false, keyboard: false, icon: icon("", i + 1, chonX) }).addTo(lopVe);
      } else if (m.dai_mm) {
        const d2 = m.dai_mm / 2000, r2 = m.rong_mm / 2000, h = +x.huong || 0;
        const goc = [[d2, r2], [d2, -r2], [-d2, -r2], [-d2, r2]].map(([a, c]) => { const p = diem(x.lat, x.lng, a, h); return diem(p[0], p[1], c, h + 90); });
        gan(L.polygon(goc, { color: chonX ? "#ffffff" : "#7a1d1d", weight: chonX ? 3 : 1, fillColor: "#e03a3a", fillOpacity: .9 }), "xe", x.id, ten).addTo(lopVe);
        gan(L.marker([x.lat, x.lng], { draggable: true, icon: icon("", i + 1, chonX) }), "xe", x.id, ten)
          .on("dragstart", () => veVungAnToan("xe")).on("dragend", onXeDragEnd).addTo(lopVe);
      }
    });
    S.nguoi.forEach(n => {
      const k = NGUOI[n.loai];
      if (n.loai === "chi_huy") { const hL = huongLua([n.lat, n.lng]); if (hL != null) { const a = diem(n.lat, n.lng, 2.5, hL), e2 = diem(n.lat, n.lng, 9, hL);
        L.polyline([a, e2], { color: "#ffd24a", weight: 3, dashArray: "6 4", interactive: false }).addTo(lopVe);
        L.marker(e2, { interactive: false, icon: L.divIcon({ className: "", html: `<div style="transform:translate(-50%,-50%) rotate(${hL}deg);color:#ffd24a;font:900 16px/1 system-ui;text-shadow:0 0 3px #000">▲</div>`, iconSize: [0, 0] }) }).addTo(lopVe); } }
      if (n.loai === "co_so") {
        // 04/12 + 0417m: PCCC cơ sở chỉ vẽ mũi tên cho việc đã giao; bình/họng/trụ tự nhắm đám cháy gần nhất hoặc đúng đám người dùng bấm chọn!
        const dsD = dsDam();
        const pCS = [n.lat, n.lng];
        const veMuiTenCS = (pts, mauCS, tipCS, idxVC, laVoi) => {
          if (!pts || pts.length < 2) return;
          const p0 = pts[pts.length - 2], p1 = pts[pts.length - 1];
          const gocCS = huong(p0, p1), keyCS = `${n.id}:${idxVC}`, chonCS = dangChon("viec_cs", keyCS);
          const chonH = e => { L.DomEvent.stop(e); S.chon = { loai: "viec_cs", id: keyCS }; ve(); nhac(`Đã chọn việc PCCC cơ sở (${tipCS}). Nhấn Delete để bỏ.`, 3500); };
          const menuH = e => { L.DomEvent.stop(e); hoiNhanh(e.originalEvent, `PCCC cơ sở → ${tipCS}`, [{ k: "a", o: [{ v: "bo", t: "Bỏ việc này", i: "🗑", do: true }] }], c => { if (c.a === "bo") xoaMon("viec_cs", keyCS); }); };
          L.polyline(pts, { color: mauCS, weight: 14, opacity: 0, interactive: true }).on("click", chonH).on("contextmenu", menuH).bindTooltip(`PCCC cơ sở → ${tipCS} (bấm chọn + Delete để bỏ)`, { sticky: true }).addTo(lopVe);
          L.polyline(pts, { color: mauCS, weight: chonCS ? (laVoi ? 5 : 4.5) : (laVoi ? 3.5 : 2.5), dashArray: chonCS || laVoi ? null : "5 4", opacity: chonCS ? 1 : .9, interactive: false }).addTo(lopVe);
          L.polyline([diem(p1[0], p1[1], 1.8, gocCS + 150), p1, diem(p1[0], p1[1], 1.8, gocCS - 150)], { color: mauCS, weight: chonCS ? 4 : 2.5, opacity: chonCS ? 1 : .95, interactive: false }).addTo(lopVe);
        };
        if (Array.isArray(n.viec_cs)) {
          n.viec_cs.forEach((vc, idxVC) => {
            if (vc.loai === "binh") {
              const tb = (S.thiet_bi || []).find(t => t.id === vc.id);
              if (tb) {
                const pB = [tb.lat, tb.lng];
                const dMuc = damCuaViecCS(vc, pB), F_ = dMuc ? [dMuc.lat, dMuc.lng] : null;
                veMuiTenCS([pCS, pB], MAU_HO_TRO, "Lấy bình chữa cháy", idxVC, false);
                if (F_) {
                  const rCS = Math.max(4.5, (dMuc ? banKinhVungChay(dMuc, 1) : 3) + 1.5);
                  const pPhun = diem(F_[0], F_[1], rCS, huong(F_, pB));
                  veMuiTenCS([pB, pPhun], MAU_HO_TRO, `Phun bình → Đám ${dMuc.k + 1}`, idxVC, false);
                }
              }
            } else if (vc.loai === "hong_vt" || vc.loai === "tru") {
              const tb = (S.thiet_bi || []).find(t => t.id === vc.id);
              if (tb) {
                const pT = [tb.lat, tb.lng], tenN = vc.loai === "tru" ? "Trụ nước" : "Họng vách tường";
                const dMuc = damCuaViecCS(vc, pT), F_ = dMuc ? [dMuc.lat, dMuc.lng] : null;
                veMuiTenCS([pCS, pT], MAU_HO_TRO, `Tới ${tenN}`, idxVC, false);
                if (F_) {
                  const rCS = Math.max(5.5, (dMuc ? banKinhVungChay(dMuc, 1) : 3) + 1.5);
                  const pLang = diem(F_[0], F_[1], rCS, huong(F_, pT));
                  const dVoi = DD ? (duongBo(pT, pLang) || [pT, pLang]) : [pT, pLang];
                  veMuiTenCS(dVoi, "#0284c7", `Rải vòi từ ${tenN} → Đám ${dMuc.k + 1}`, idxVC, true);
                }
              }
            } else if (vc.loai === "cau_dao") {
              const cd = (S.cau_dao || []).find(c => c.id === vc.id);
              if (cd) veMuiTenCS([pCS, [cd.lat, cd.lng]], MAU_HO_TRO, cd.loai === "gas" ? "Khóa van gas" : "Cắt cầu dao", idxVC, false);
            } else if (vc.loai === "nan_nhan") {
              const nn = (S.cuu_nan || []).find(c => c.id === vc.id);
              if (nn) veMuiTenCS([pCS, [nn.lat, nn.lng]], MAU_HO_TRO, "Hỗ trợ nạn nhân", idxVC, false);
            } else if (vc.loai === "chay") {
              const damC = dsD.find(d => (d.k === 0 ? 0 : d.id) === vc.id) || dsD[0];
              const Fc = damC ? [damC.lat, damC.lng] : null;
              if (Fc) {
                const rCS = Math.max(4.5, (damC ? banKinhVungChay(damC, 1) : 3) + 1.5);
                const pPhun = diem(Fc[0], Fc[1], rCS, huong(Fc, pCS));
                veMuiTenCS([pCS, pPhun], MAU_HO_TRO, "Dập đám cháy", idxVC, false);
              }
            }
          });
        }
        if (window.HinhVe && HinhVe.DM.nguoi && HinhVe.DM.nguoi.co_so) {
          gan(L.marker([n.lat, n.lng], { draggable: true, icon: hinhTinh("nguoi", "co_so", 0, dangChon("nguoi", n.id)) }), "nguoi", n.id, `PCCC cơ sở${n.so > 1 ? ` (${n.so} người)` : ""}`)
            .on("dragend", e => { const p = e.target.getLatLng(); n.lat = p.lat; n.lng = p.lng; doi(); }).addTo(lopVe);
          return;
        }
      }
      gan(L.marker([n.lat, n.lng], { draggable: true, icon: icon(k.hinh, n.so, dangChon("nguoi", n.id) || (cum != null && n.xe === cum)) }), "nguoi", n.id, `${k.ten}: ${n.so} người`)
        .on("dragend", e => { const p = e.target.getLatLng(); n.lat = p.lat; n.lng = p.lng; doi(); }).addTo(lopVe);
    });
    tachBuoc(); veChiDinh(); veHuyHieuVaMuiTenViec(false); veHighlightChonNhieu(); try { veVungAnToan(kieuGoiY()); } catch (e) { }
    veBen(); veThe(); veDuoi(); veBuoc(); veMenuCC(); luuTam(); try { veBanDoCon(); } catch (e) { }
  }
  // ---- 03/12/2026 (người dùng: "xe chạy tự động chưa thấy cảnh báo hay thông báo hợp lý; lửa đặt quá gần"):
  // xe đỗ trong vòng an toàn quanh lửa -> cảnh báo khi thả xe / đặt lửa; bước 4 có dòng báo khi xe xuất phát, tới nơi, bị chặn.
  // 0421i + 0422c: Cháy thuyền trên sông (loaiDam === "thuyen" hoặc co_so === "chay_thuyen" hoặc thuyen_id != null) không có vùng sập đổ 15 m; xuồng/ca nô trên nước không bị cảnh báo vòng an toàn xe đường bộ
  const laDamThuyen = k => { const d = k === 0 ? S.chay : (S.chay_them || [])[k - 1]; return !!(loaiDam(k) === "thuyen" || (d && (d.co_so === "chay_thuyen" || d.thuyen_id != null))); };
  function rAnToan(k) { if (laDamThuyen(k)) return 0; const lc = loaiDam(k); return +S.cach_lua * (lc === "long" || lc === "khi" ? 2 : 1); }
  function xeQuaGanLua() { // [{ten, d, r}] các xe (chữa cháy + hỗ trợ, trừ xe thang và xuồng trên nước) đỗ trong vòng an toàn
    const ra = [], ds = dsDam(), vungs = (S.chay_vung || []).filter(v => v.diem && v.diem.length >= 3);
    if (!ds.length && !vungs.length) return ra;
    const xet = (p, ten) => {
      if (ds.length) {
        const k = damGan(p), d = ds[k], kk = kc(p, [d.lat, d.lng]), r = rAnToan(k);
        if (r > 0 && kk < r) { ra.push({ ten, d: kk, r }); return; }
      }
      if (vungs.length && T.kcDenMepVung) {
        const rV = +S.cach_lua || 15;
        for (const v of vungs) {
          const kv = T.kcDenMepVung(p, v.diem);
          if (kv.trong || kv.d < rV) { ra.push({ ten, d: kv.trong ? 0 : kv.d, r: rV }); return; }
        }
      }
    };
    S.xe.forEach((x, i) => { if (!mauXe(x.mau).khieng_tay) xet([x.lat, x.lng], `Xe ${i + 1}`); });
    (S.thiet_bi || []).filter(t => t.nhom === "xe" && t.ma !== "xe_thang" && !laXuong(t)).forEach(t => { const dm = window.HinhVe && HinhVe.DM.xe[t.ma]; xet([t.lat, t.lng], dm ? dm.ten.replace(/ \(.*\)$/, '') : t.ma); });
    return ra;
  }
  function nhacGanLua() { const ds = xeQuaGanLua(); if (ds.length) nhac(`⚠ Quá gần lửa: ${ds.map(o => `${o.ten} cách ${fmt(o.d, 0)} m`).join(", ")} (vòng an toàn ${fmt(ds[0].r, 0)} m). Kéo xe ra ngoài vòng đỏ.`, 7000); return ds.length > 0; }
  let tbDaBao = new Set(), tbTruoc = 0;
  function thongBaoXe() {
    if (S.t + 1e-6 < tbTruoc) tbDaBao = new Set();
    const tA = tbTruoc; tbTruoc = S.t; if (!hen) return; // chỉ báo khi đang chạy
    const ev = [];
    const xet = (v, ten) => {
      const d = v.duong_xe, tDen = +v.t_den || 0; let tX = tDen;
      if (Array.isArray(d) && d.length >= 2) tX = Math.max(0, tDen - dai(d) / 1000 / (H.toc_do_xe.gia_tri || 30) * 60);
      if (v.loi) ev.push({ k: ten + "loi", t: 0, s: `⚠ ${ten}: ${v.loi}` });
      if (tX < tDen) ev.push({ k: ten + "x", t: tX, s: `🚒 ${ten} đang chạy vào (${fmt(v.L_den || 0, 0)} m${v.cong_dung != null ? ", qua cổng" : ""}), tới phút ${fmt(tDen)}` });
      ev.push({ k: ten + "d", t: tDen, s: `✅ ${ten} tới nơi, đỗ xe, triển khai` });
    };
    S.xe.forEach((x, i) => { if (!mauXe(x.mau).khieng_tay) xet(x, `Xe ${i + 1} (${tenNgan(mauXe(x.mau))})`); });
    (S.thiet_bi || []).filter(t => t.nhom === "xe" && t.xe == null && t.kho == null).forEach(t => { const dm = window.HinhVe && HinhVe.DM.xe[t.ma]; xet(t, dm ? dm.ten.replace(/ \(.*\)$/, '') : t.ma); });
    const moi = ev.filter(e => !tbDaBao.has(e.k) && e.t <= S.t + 1e-6 && e.t >= tA - 0.25);
    moi.forEach(e => tbDaBao.add(e.k));
    if (moi.length) nhac(moi.map(e => e.s).join(" · "), 4000);
  }
  // ---- 03/12/2026: khớp nối giữa các cuộn vòi (người dùng: "quá 20 m thì nối thêm cuộn, phải thấy điểm nối") ----
  // n cuộn trên đường vòi -> n − 1 khớp nối chia đều theo chiều dài hình vòi (cuộn nằm có độ chùng nên chia đều, không đo đúng 20 m).
  function khopNoi(ds, n, nhan, phu) {
    if (!ds || ds.length < 2 || !(n > 0)) return;
    const Ld = dai(ds), l = Ld / n;
    const pOpt = cheDo === "chinh_voi" ? { pane: "voiChinhPane" } : {};
    for (let i = 1; i < n; i++) { const s_ = i * l; if (phu && !phu(s_)) continue;
      L.marker(diemDoc(ds, s_), Object.assign({ interactive: false, keyboard: false, zIndexOffset: 400, icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="khop-noi" title="Khớp nối cuộn ${i} – ${i + 1}"></div>` }) }, pOpt)).addTo(lopVe); }
    if (nhan) L.marker(diemDoc(ds, Ld / 2), Object.assign({ interactive: false, keyboard: false, zIndexOffset: 410, icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="nhan-cuon">${nhan}</div>` }) }, pOpt)).addTo(lopVe);
  }
  function veKhopCanh(canh) { // bước 4: khớp nối chỉ hiện ở đoạn vòi đã rải (0423f + 0424r: tuyệt đối không vẽ khi xe chưa tới hoặc chưa rải vòi)
    (canh && canh.tuyen || []).forEach(t => {
      if (!t.diem || t.diem.length < 2) return;
      const g = S.tuyen.find(v => v.id === (t._cha != null ? t._cha : t.id)); if (!g) return;
      const xeChu = S.xe.find(v => v.id === g.xe);
      if (xeChu && S.t < (+xeChu.t_den || 0) - 1e-6) return;
      const coDoanRai = Array.isArray(t.doan_rai) && t.doan_rai.some(([a, b]) => (b - a) > 0.5);
      const daRaiM = +t.da_rai_m || 0;
      if (!coDoanRai && daRaiM <= 0.5) return;
      const kq = KQ.tuyen.find(v => v.goc.id === g.id); if (!kq) return;
      const duongKhop = (Array.isArray(t.khop_duong) && t.khop_duong.length >= 2) ? t.khop_duong : t.diem;
      const n = t.khop_n != null ? t.khop_n : (t.n != null ? t.n : (t._cha != null ? (+g.n_nhanh || 2) : kq.n));
      const lenHien = Math.min(dai(t.diem), daRaiM > 0 ? daRaiM : dai(t.diem));
      const daRai = t.khop_duong
        ? (s_ => s_ <= lenHien - 0.6)
        : (s_ => coDoanRai ? t.doan_rai.some(([a, b]) => (b - a) > 0.5 && s_ >= a - 0.5 && s_ <= b + 0.5) : s_ <= daRaiM + 0.5);
      khopNoi(duongKhop, n, null, daRai);
    });
  }
  // Vòi trụ → xe chữa cháy, trụ → xe bồn. Bước 4: vòi dài dần đúng lúc người "rải vòi từ xe ra trụ" (lời nói khớp việc làm).
  // JOB-SUA-7 (Mục 1 & 2): Vòi A từ trụ rải ĐÚNG CHIỀU từ trụ -> xe nhận nước, né vùng cấm rộng (rMax + 5 m / sau lưng xe) và né thân xe đỗ khác
  // 0427cl21 (ní: "vòi ko điều chỉnh đc"): vòi A trụ / bơm nổi / bơm khiêng tay -> xe có đỉnh uốn tay, lưu ở S.voi_uon[voiKey] = { tu, p: [...] }.
  // Đầu nguồn (tu) dời quá 3 m (đổi trụ / dời bơm) thì bỏ đỉnh tay, quay về đường tự động.
  function duongVoiTruUon(tu, den, voiKey, boQuaIds, laOngHut) {
    const u = !laOngHut && S.voi_uon && S.voi_uon[voiKey];
    if (u && Array.isArray(u.p) && u.p.length && Array.isArray(u.tu) && kc(u.tu, tu) < 3) return [tu].concat(u.p.map(q => q.slice()), [den]);
    return laOngHut ? [tu, den] : (DD ? (duongVoiNeXe(tu, den, boQuaIds, true, true) || [tu, den]) : [tu, den]);
  }
  function veTayKeoVoiTru(R, voiKey, polyRef) {
    const pane = cheDo === "chinh_voi" ? "voiTayKeoPane" : "markerPane";
    const arr = R.map(q => q.slice());
    const luu = a => { S.voi_uon = S.voi_uon || {}; const p = a.slice(1, -1).map(q => q.slice()); if (p.length) S.voi_uon[voiKey] = { tu: a[0].slice(), p }; else delete S.voi_uon[voiKey]; doi(); ghiLichSu(); };
    for (let idx = 0; idx + 1 < arr.length; idx++) {
      const a = arr[idx], b = arr[idx + 1];
      if (kc(a, b) < 2) continue;
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      L.marker(mid, { pane, zIndexOffset: 900, icon: L.divIcon({ className: "voi-nut-cong", html: `<span>+</span>`, iconSize: [16, 16], iconAnchor: [8, 8] }) })
        .bindTooltip("Bấm + để chèn điểm uốn vòi", { direction: "top" })
        .on("click", e => { L.DomEvent.stop(e); const a2 = arr.slice(); a2.splice(idx + 1, 0, mid); luu(a2); }).addTo(lopVe);
    }
    for (let idx = 1; idx < arr.length - 1; idx++) {
      const mk = L.marker(arr[idx], { draggable: true, pane, zIndexOffset: 920, icon: L.divIcon({ className: "voi-dinh-keo", html: `<span></span>`, iconSize: [13, 13], iconAnchor: [6.5, 6.5] }) })
        .bindTooltip("Kéo để uốn vòi · Bấm đúp / chuột phải để xóa điểm", { direction: "top" });
      mk.on("drag", e => { const p = e.target.getLatLng(), l2 = arr.slice(); l2[idx] = [p.lat, p.lng]; if (polyRef) polyRef.setLatLngs(l2); });
      mk.on("dragend", e => { const p = e.target.getLatLng(), a2 = arr.slice(); a2[idx] = [p.lat, p.lng]; luu(a2); });
      const xoa = e => { L.DomEvent.stop(e); const a2 = arr.slice(); a2.splice(idx, 1); luu(a2); };
      mk.on("dblclick", xoa).on("contextmenu", xoa).addTo(lopVe);
    }
  }
  // 0427cl25: tay kéo cho bơm nổi "Kéo vòi lên bờ phun" — kéo chấm đầu lăng, bấm + để uốn vòi trên bờ (chỉ bước 3, khi chọn bơm hoặc chế độ chỉnh vòi)
  function veTayBomNoiBo(t, lg, canhChay) {
    if (canhChay || !t || !lg || S.buoc !== 3) return;
    if (!(cheDo === "chinh_voi" || dangChon("tb", t.id))) return;
    if (Array.isArray(lg.duong) && lg.duong.length >= 2) veTayKeoVoiTru(lg.duong, "bn:" + t.id, null);
    const pane = cheDo === "chinh_voi" ? "voiTayKeoPane" : "markerPane";
    const mk = L.marker(lg.pLang, { draggable: true, pane, zIndexOffset: 940, icon: L.divIcon({ className: "voi-dinh-keo voi-dau-lang-keo", html: `<span></span>`, iconSize: [18, 18], iconAnchor: [9, 9] }) })
      .bindTooltip(Array.isArray(t.lang_bo) ? "Kéo để dời chỗ cầm lăng · Bấm đúp / chuột phải để trả về tự động" : "Kéo để dời chỗ cầm lăng", { direction: "top" });
    mk.on("dragend", e => { const p = e.target.getLatLng(); t.lang_bo = [p.lat, p.lng]; doi(); ghiLichSu(); });
    const veTD = e => { L.DomEvent.stop(e); if (!Array.isArray(t.lang_bo)) return; delete t.lang_bo; doi(); ghiLichSu(); };
    mk.on("dblclick", veTD).on("contextmenu", veTD).addTo(lopVe);
  }
  function veVoiTru(canhChay) {
    const ve1 = (tu, den, t0, t1, ten, voiKey, cuonTay, boQuaIds, laOngHut) => {
      const R = duongVoiTruUon(tu, den, voiKey, boQuaIds, laOngHut), L_ = dai(R); let ds = R, xong = true;
      if (canhChay) { if (S.t < t0) return; const f = Math.min(1, (S.t - t0) / Math.max(1e-6, t1 - t0)); xong = f >= 1; ds = xong ? R : doanCon(R, 0, Math.max(0.3, f * L_)); }
      const n = laOngHut ? Math.max(1, Math.min(2, Math.ceil(L_ / 4))) : (cuonTay != null ? Math.max(1, +cuonTay) : T.soCuon(L_, H.he_so_tuyen.gia_tri));
      const chonV = dangChon("voi_tru", voiKey);
      const lVoi = L.polyline(ds, { color: chonV ? "#38bdf8" : (laOngHut ? "#0f766e" : "#1f4f8a"), weight: chonV ? 8 : (laOngHut ? 7 : 5), opacity: .94, interactive: true });
      const moTa = laOngHut ? `${ten}: ${fmt(L_, 1)} m · ${n} ống hút cứng + giỏ lọc (bấm để chỉnh)` : `${ten}: ${fmt(L_, 0)} m · ${n} cuộn A (bấm để chỉnh)`;
      gan(lVoi, "voi_tru", voiKey, moTa).addTo(lopVe);
      if (!canhChay && !laOngHut && S.buoc === 3 && (cheDo === "chinh_voi" || chonV)) veTayKeoVoiTru(R, voiKey, lVoi);
      if (laOngHut) {
        L.circleMarker(tu, { radius: 6, color: "#0f766e", weight: 2, fillColor: "#99f6e4", fillOpacity: .9, interactive: false }).addTo(lopVe);
      }
      const tDT = tDapTat();
      if (canhChay && xong && !S.lop.so_do && coHieuUng() && !(tDT != null && S.t >= tDT - 1e-9)) {
        ganDongChay(L.polyline(ds, { renderer: svgRieng, color: laOngHut ? "#ccfbf1" : "#e0f7ff", weight: 2.6, opacity: .92, dashArray: "8 12", lineCap: "round", className: "hu-voi-chay", interactive: false })).addTo(lopVe);
      }
      if (!laOngHut) khopNoi(R, n, null, s_ => s_ <= dai(ds) + 0.3);
    };
    S.xe.forEach(x => {
      let tr = null, t0 = null, t1 = null;
      if (x.nguon === "tru") {
        tr = truCuaXe(x);
        const tamMax = tr && tr.ma === "nguon_nuoc" ? tamLayNuoc(tr) : (KC_NOI_TRU + 20);
        if (!tr || kc([tr.lat, tr.lng], [x.lat, x.lng]) > tamMax) return;
      }
      else if (canhChay && x._tu_chuyen_tru) { tr = x._tu_chuyen_tru.tru; t0 = x._tu_chuyen_tru.t0; t1 = x._tu_chuyen_tru.t1; }
      else return;
      const laOH = tr && tr.ma === "nguon_nuoc";
      if (canhChay && t0 == null) {
        if (laOH) { t0 = (+x.t_den || 0) + 0.08; t1 = (+x.t_den || 0) + T_HUT / 60; }
        else { const kh = KQ.keHoach && KQ.keHoach[x.id], e = kh && kh.lich.find(e => /trụ/.test(e.viec) && e.duong); if (e) { t0 = e.tu_phut; t1 = e.den_phut; } else { t0 = (+x.t_den || 0) + 0.2; t1 = t0 + 0.5; } }
      }
      if (canhChay && tr && tr.ma === "may_bom_noi") { const tSS = tSanSangTB(tr); if (t0 < tSS) { const dt_ = (t1 || t0 + 0.5) - t0; t0 = tSS; t1 = t0 + dt_; } }
      // Mục 1: Rải từ trụ / máy bơm nổi / ống hút ao-hồ -> xe chữa cháy hoặc bơm khiêng tay
      const tenDich = mauXe(x.mau).khieng_tay ? "Bơm khiêng tay" : `Xe ${S.xe.indexOf(x) + 1}`;
      const tenNg = laOH ? "Ống hút Ao/Hồ/Sông" : (tr.ma === "may_bom_noi" ? "Vòi A bơm nổi" : "Vòi A trụ");
      ve1([tr.lat, tr.lng], hongBom(x), t0, t1, `${tenNg} → ${tenDich}`, "xe:" + x.id, x.cuon_tru, ["xe:" + x.id], laOH);
    });
    (S.thiet_bi || []).filter(t => laXeBon(t) && t.tru_id != null).forEach(t => {
      const tr = S.thiet_bi.find(v => v.id === t.tru_id); if (!tr) return;
      const laOH = tr.ma === "nguon_nuoc";
      if (laOH && kc([tr.lat, tr.lng], [t.lat, t.lng]) > tamLayNuoc(tr)) return;
      let t0 = null, t1 = null;
      if (canhChay) {
        if (laOH) { t0 = (+t.t_den || 0) + 0.1; t1 = t0 + T_HUT / 60; }
        else { const lb = lichXeBon(t), dR = lb && lb.doan.find(d => d.kieu === "rai_tru"); if (!dR) return; t0 = dR.t0; t1 = dR.t1; }
      }
      ve1([tr.lat, tr.lng], [t.lat, t.lng], t0, t1, laOH ? "Ống hút Ao/Hồ/Sông → Xe bồn" : "Vòi A trụ → Xe bồn (bổ sung sau khi cấp xe)", "tb:" + t.id, t.cuon_tru, ["tb:" + t.id], laOH);
    });
    // 0418x: Vòi A tiếp nước từ Bơm khiêng tay → Xe chữa cháy / Xe bồn
    S.xe.filter(x => !mauXe(x.mau).khieng_tay && x.nguon && S.xe.some(b => String(b.id) === String(x.nguon) && mauXe(b.mau).khieng_tay)).forEach(x => {
      const bom = S.xe.find(b => String(b.id) === String(x.nguon)); if (!bom) return;
      const t0 = Math.max(+bom.t_den || 0, +x.t_den || 0) + 0.15, t1 = t0 + 0.6;
      ve1(hongBom(bom), hongBom(x), t0, t1, `Vòi A Bơm khiêng tay → Xe ${S.xe.indexOf(x) + 1}`, "kt_xe:" + x.id, null, ["xe:" + bom.id, "xe:" + x.id], false);
    });
    // 0427cl16: Vòi A từ Xe chữa cháy → Bơm khiêng tay (xe cấp nước téc cho bơm)
    S.xe.filter(b => xeCapBomKT(b)).forEach(bom => {
      const xC = xeCapBomKT(bom);
      const t0 = Math.max(+bom.t_den || 0, +xC.t_den || 0) + 0.15, t1 = t0 + 0.6;
      ve1(hongBom(xC), hongBom(bom), t0, t1, `Vòi A Xe ${S.xe.indexOf(xC) + 1} → Bơm khiêng tay`, "xe_kt:" + bom.id, null, ["xe:" + xC.id, "xe:" + bom.id], false);
    });
    (S.thiet_bi || []).filter(t => laXeBon(t) && t.bom_kt_id != null).forEach(t => {
      const bom = S.xe.find(b => b.id === t.bom_kt_id && mauXe(b.mau).khieng_tay); if (!bom) return;
      const t0 = Math.max(+bom.t_den || 0, +t.t_den || 0) + 0.15, t1 = t0 + 0.6;
      ve1(hongBom(bom), [t.lat, t.lng], t0, t1, `Vòi A Bơm khiêng tay → ${tenNganXeViec("tb", t.id)}`, "kt_tb:" + t.id, null, ["xe:" + bom.id, "tb:" + t.id], false);
    });
  }
  // 30/11/2026 (người dùng: "các bước chưa tách bạch, phần này đè phần kia"): mỗi bước chỉ sửa món của bước đó.
  // Bước 1–2: xe, vòi, người, đồ của bước 3 mờ và không bấm được. Bước 3: lửa, cổng, rào, hướng xe vào đứng yên (không kéo lệch).
  const MON_B2 = new Set(["chay", "chay_them", "chay_vung", "duong_bang", "duong_tay", "cuu_nan", "cong", "xp", "rao", "nuoc_tay", "thuyen", "vat_can", "cau_dao", "kho"]);
  function nhomTabCua(loai, id) {
    if (!loai) return null;
    if (loai === "duong_tay" || loai === "rao" || loai === "cong" || loai === "nuoc_tay" || loai === "duong_bang" || loai === "xp") return "ha_tang";
    if (loai === "chay" || loai === "chay_them" || loai === "chay_vung" || loai === "cuu_nan" || loai === "vat_can" || loai === "cau_dao" || loai === "thuyen") return "ht";
    if (loai === "kho") return "cs";
    if (loai === "nguoi") { const n = (S.nguoi || []).find(v => String(v.id) === String(id)); return (n && n.loai === "co_so") ? "cs" : "cd"; }
    if (loai === "xe") { const x = (S.xe || []).find(v => String(v.id) === String(id)); return (x && x.co_so) ? "cs" : "cd"; }
    if (loai === "tb") {
      const t = (S.thiet_bi || []).find(v => String(v.id) === String(id));
      if (!t) return "cd";
      if (t.ma === "tru_nuoc" || t.ma === "nguon_nuoc") return "ha_tang";
      if (t.nhom === "thiet_bi" && (t.ma === "hong_vach_tuong" || (t.xe == null && t.kho == null))) return "cs";
      return "cd";
    }
    if (loai === "tuyen" || loai === "viec_giao" || loai === "voi_tru" || loai === "voi_cap") return "cd";
    return null;
  }
  function tabHienTai() {
    if (S.buoc === 3) return "cd";
    if (S.buoc === 2) return S.muc2 || "ht";
    return null;
  }
  function tachBuoc() {
    const tab = tabHienTai();
    const batMo = !!(tab && S.lop.mo_nen !== false && S.buoc !== 4);
    document.body.classList.toggle("mo-lop-khac", batMo);
    lopVe.eachLayer(l => {
      const lo = l._loai; if (!lo) return;
      // 0422z: Trong chế độ Chỉnh vòi & ba chạc, luôn giữ tuyến vòi & tay cầm ba chạc sáng rõ và kéo được ở mọi bước
      if (cheDo === "chinh_voi" && lo === "tuyen") {
        const elT = l.getElement && l.getElement();
        if (elT) { elT.classList.remove("lop-mo-khac-tab", "mo-trang-b2"); }
        if (l.setOpacity) l.setOpacity(1);
        else if (l.setStyle) l.setStyle({ opacity: 1 });
        if (l.dragging) l.dragging.enable();
        return;
      }
      const bMon = buocCua(lo, l._ma);
      const nhom = nhomTabCua(lo, l._ma);
      const el = l.getElement && l.getElement();
      const khacTab = batMo && nhom && nhom !== tab;
      if (el) el.classList.toggle("lop-mo-khac-tab", !!khacTab);
      if (khacTab) {
        if (l.setOpacity) l.setOpacity(0.38);
        else if (l.setStyle) l.setStyle({ opacity: 0.38, fillOpacity: 0.14 });
      }
      if (S.buoc <= 2 && bMon === 3) {
        if (el) el.classList.add("mo-trang-b2");
        if (l.setOpacity) l.setOpacity(.36); else if (l.setStyle) l.setStyle({ opacity: .36, fillOpacity: .10 });
        if (l.dragging) l.dragging.disable();
      } else if (S.buoc === 2 && bMon === 2) {
        if (l.dragging) l.dragging.enable();
      } else if (S.buoc === 3 && bMon === 2) {
        if (l.dragging) l.dragging.disable();
      } else if (S.buoc === 3 && bMon === 3) {
        if (l.dragging) l.dragging.enable();
      }
    });
  }

  // ---- Vòng gợi ý chỗ đỗ (30/11/2026, người dùng: "chọn đồ thì khoanh tròn vùng an toàn, thả xe cho hợp lý") ----
  // Đỏ: sát lửa, không đỗ (cách lửa ≥ S.cach_lua, mặc định 15 m — giả định; xăng dầu / khí đốt gấp đôi) tính từ mép lửa lúc đang xem.
  // Xanh: nên đỗ — thêm 40 m (≈ 2 cuộn vòi, giả định) ra ngoài vòng đỏ. Xe thang: xanh trong tầm vươn 18,1 m (Magirus M55L, giỏ 300 kg).
  const lopGoiY = L.layerGroup().addTo(map);
  let keoKieu = null;
  // Vùng vòi kéo tới được: tìm đường trên lưới đi bộ (né nhà, rào; qua cổng), tô các ô có quãng ≤ chiều dài vòi trên xe.
  // Chiều dài = số cuộn A + B trên xe × 20 m ÷ hệ số tuyến; xe bồn 4 cuộn A (giả định).
  let vungKeoNho = { k: null, lop: null };
  function veVungKeo(goc_, Lmax) {
    const lg = luoiDi(); if (!lg || !goc_) return;
    const G = lg.L || lg, H_ = G.H, om = G.om, nx = G.nx, ny = G.ny;
    const k = (luoiNho.k || "") + "|" + goc_[0].toFixed(6) + "," + goc_[1].toFixed(6) + "|" + Math.round(Lmax);
    if (vungKeoNho.k !== k) {
      const xy = H_.xy(goc_), i0 = Math.round((xy[0] - G.x0) / om), j0 = Math.round((xy[1] - G.y0) / om);
      // Dijkstra 8 hướng trên lưới, hàng đợi ưu tiên bằng mảng số (nhanh)
      const N_ = nx * ny, dist = new Float32Array(N_).fill(Infinity), hk = new Float32Array(N_ * 4 + 16), hv = new Int32Array(N_ * 4 + 16); let hn = 0;
      const day = (d, c) => { let i = hn++; hk[i] = d; hv[i] = c; while (i > 0) { const p_ = (i - 1) >> 1; if (hk[p_] <= d) break; hk[i] = hk[p_]; hv[i] = hv[p_]; i = p_; } hk[i] = d; hv[i] = c; };
      const lay = () => { const c = hv[0]; hn--; if (hn > 0) { const d = hk[hn], v = hv[hn]; let i = 0; for (;;) { const l = 2 * i + 1; if (l >= hn) break; const m = l + 1 < hn && hk[l + 1] < hk[l] ? l + 1 : l; if (hk[m] >= d) break; hk[i] = hk[m]; hv[i] = hv[m]; i = m; } hk[i] = d; hv[i] = v; } return c; };
      if (i0 >= 0 && j0 >= 0 && i0 < nx && j0 < ny) { dist[j0 * nx + i0] = 0; day(0, j0 * nx + i0); }
      const DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1], W = [om, om, om, om, om * 1.4142, om * 1.4142, om * 1.4142, om * 1.4142];
      while (hn > 0 && hn < N_ * 4) {
        const dTop = hk[0], c = lay(); if (dTop > dist[c]) continue;
        const i = c % nx, j = (c - i) / nx;
        for (let q = 0; q < 8; q++) { const a = i + DI[q], b = j + DJ[q]; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const c2 = b * nx + a; if (G.chan[c2] && dTop > 2) continue; const d2 = dTop + W[q]; if (d2 < dist[c2] && d2 <= Lmax) { dist[c2] = d2; day(d2, c2); } }
      }
      const L1 = Math.min(Lmax, 5 * 20 / (H.he_so_tuyen.gia_tri || 1)); // đậm: 1 đường vòi thường dùng ~5 cuộn (giáo trình: 4 cuộn A tới ba chạc + 1) — giả định
      const cv = document.createElement("canvas"); cv.width = nx; cv.height = ny; const g2 = cv.getContext("2d"), im = g2.createImageData(nx, ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const d = dist[j * nx + i]; if (!isFinite(d)) continue; const o = ((ny - 1 - j) * nx + i) * 4, gan_ = d <= L1, bien_ = (gan_ && d > L1 - 1.2) || d > Lmax - 1.2; im.data[o] = 30; im.data[o + 1] = gan_ ? 190 : 140; im.data[o + 2] = 255; im.data[o + 3] = bien_ ? 220 : gan_ ? 105 : 40; }
      g2.putImageData(im, 0, 0);
      const sw = H_.ll([G.x0 - om / 2, G.y0 - om / 2]), ne = H_.ll([G.x0 + (nx - 0.5) * om, G.y0 + (ny - 0.5) * om]);
      vungKeoNho = { k, url: cv.toDataURL(), b: [sw, ne] };
    }
    L.imageOverlay(vungKeoNho.url, vungKeoNho.b, { interactive: false, opacity: 1, className: "vung-keo" }).addTo(lopGoiY);
    // 04/12: bỏ nhãn chữ "vòi tới được" trên bản đồ (ní: không chữ trên bản đồ) — vùng đậm/nhạt tự nói
  }
  function chieuDaiVoiXe(x) { const tb = trangBiXe(x); const n = tb.cuon_voi_a == null ? (tb.cuon_voi != null ? +tb.cuon_voi : 18) : +tb.cuon_voi_a + (+tb.cuon_voi || 0); return n * 20 / (H.he_so_tuyen.gia_tri || 1); }
  function kieuGoiY() {
    if (S.buoc === 4 || S.buoc === 1) return null;
    if (keoKieu) return keoKieu;
    const m = cheDo || "";
    if (m.startsWith("xe:")) return "xe";
    if (m.startsWith("tb:xe/")) return m === "tb:xe/xe_thang" ? "xe_thang" : "xe";
    // 03/12/2026 (người dùng: "quá nhiều vòng tròn… chỉ giữ vòng an toàn quanh đám cháy"): khi không cầm công cụ đặt xe thì chỉ vẽ vòng an toàn đỏ;
    // vòng xanh "nên đỗ" chỉ hiện lúc đang thả / kéo xe. Bấm xe không còn tô vùng vòi kéo tới.
    if (S.buoc === 3) return "an_toan";
    if (S.buoc === 2 && m === "xp") return "vao"; // 04/12 (ní): cờ gợi ý hướng xe vào chỉ hiện khi đang cầm công cụ 🚩, không tự rải khắp mép vùng
    return null;
  }
  // Bước 2: gợi ý hướng xe vào = chỗ đường chính (ưu tiên đường màu xanh rộng rãi) cắt mép vùng đã cắt; bấm cờ mờ là đặt luôn
  function goiYCuaVao() {
    if (!S.vung || !S.vung.cat || !S.quet || !S.quet.ways) return [];
    const [s0, w0, n0, e0] = S.vung.b, trong = p => p[0] > s0 && p[0] < n0 && p[1] > w0 && p[1] < e0, ra = [];
    const mXet = mauXe(S.xe_xet), rXet = mXet ? mXet.rong_mm / 1000 : 2.5;
    S.quet.ways.forEach(w => {
      const br = T.beRongDuong(w.tags, D.duong, S.tay_rong[w.id]); if (!br.xe_oto) return;
      const muc = T.xeQua(br, rXet, H.duong_xe_cc_toi_thieu.gia_tri, H.le_hai_ben.gia_tri);
      if (muc === "khong") return; // hạn chế gợi ý đường màu đỏ
      const g = w.geometry.map(q => [q.lat, q.lon]);
      for (let i = 1; i < g.length; i++) { const a = g[i - 1], b = g[i]; if (trong(a) === trong(b)) continue;
        let tBest = null; [[0, s0], [0, n0], [1, w0], [1, e0]].forEach(([k, v]) => { const d = b[k] - a[k]; if (Math.abs(d) < 1e-12) return; const t = (v - a[k]) / d; if (t < 0 || t > 1) return; const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; if (q[0] >= s0 - 1e-9 && q[0] <= n0 + 1e-9 && q[1] >= w0 - 1e-9 && q[1] <= e0 + 1e-9) tBest = q; });
        if (tBest && !ra.some(q => kc(q.p, tBest) < 25) && !dsXP().some(o => kc(o.p, tBest) < 15)) ra.push({ p: tBest, xanh: muc === "vao" ? 1 : 0, w: br.w || 0 }); }
    });
    ra.sort((a, b) => b.xanh - a.xanh || b.w - a.w);
    return ra.slice(0, 8).map(o => o.p);
  }
  function veVungAnToan(kieu) {
    lopGoiY.clearLayers(); if (!kieu) return;
    if (kieu === "vao") {
      goiYCuaVao().forEach(q => L.marker(q, { icon: L.divIcon({ className: "", html: `<div class="co-goi-y" title="Bấm để đặt hướng xe vào ở đây">🚩</div>`, iconSize: [0, 0] }), zIndexOffset: 300 })
        .on("click", e => { L.DomEvent.stop(e); datMon("xp", q); }).bindTooltip("Đường xe vào vùng · bấm để đặt 🚩").addTo(lopGoiY));
      // G2: cháy điện / khí chưa đặt cầu dao / van gas -> hiện biểu tượng mờ ở mép nhà cháy gần đường nhất, bấm là đặt
      const loCat = loaiCatCan();
      if (loCat && S.chay && !(S.cau_dao || []).some(c => c.loai === loCat)) {
        const F = [S.chay.lat, S.chay.lng], nhaC = nhaChuaDiem(F);
        let pGoiY = diem(F[0], F[1], 5, 180);
        if (nhaC && nhaC.length >= 3) {
          const g_ = doThi(), ganD = g_ ? T.nutGanNhat(g_, F) : null, pDuong = ganD && ganD.id != null ? g_.nut[ganD.id] : diem(F[0], F[1], 20, 180);
          pGoiY = nhaC.slice().sort((a, b) => kc(a, pDuong) - kc(b, pDuong))[0];
        }
        L.marker(pGoiY, { icon: L.divIcon({ className: "", html: `<div class="co-goi-y" style="opacity:.75" title="Bấm để đặt ${loCat === "gas" ? "van khóa gas" : "cầu dao"} ở đây">${loCat === "gas" ? "🔧" : "⚡"}</div>`, iconSize: [0, 0] }), zIndexOffset: 310 })
          .on("click", e => { L.DomEvent.stop(e); datMonLoai("cau_dao", loCat, pGoiY); }).bindTooltip(`Gợi ý đặt ${loCat === "gas" ? "van khóa gas" : "cầu dao điện"} · bấm để đặt`).addTo(lopGoiY);
      }
      // G3: chưa vẽ rào -> gợi ý khuôn viên nhỏ nhất từ OSM chứa đám cháy (nét đứt mờ, bấm "Dùng rào này")
      if (S.chay && !(S.rao || []).length && S.quet && DD) {
        const F = [S.chay.lat, S.chay.lng];
        const dsKV = [].concat(S.quet.khuon_vien || [], S.quet.rao_osm || []).filter(poly => poly.length >= 3 && DD.trongDaGiac(F, poly));
        if (dsKV.length) {
          const polyDT = p => { const H_ = DD.heToaDo(p[0]), P = p.map(H_.xy); let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += (P[j][0] + P[i][0]) * (P[j][1] - P[i][1]); return Math.abs(a / 2); };
          const kv = dsKV.slice().sort((a, b) => polyDT(a) - polyDT(b))[0];
          L.polyline(kv.concat([kv[0]]), { color: "#e0a45a", weight: 3, dashArray: "6 6", opacity: 0.65, interactive: false }).addTo(lopGoiY);
          L.marker(kv[0], { icon: L.divIcon({ className: "", html: `<button class="nut-goi-y-rao">🧱 Dùng rào khuôn viên này</button>`, iconSize: [0, 0] }), zIndexOffset: 320 })
            .on("click", e => { L.DomEvent.stop(e); S.rao.push({ id: dem++, diem: kv.slice(), kin: true }); S.cong.forEach(snapCongLenRao); bayXe(); doi(); nhac("Đã dùng tường rào theo khuôn viên OSM. Đặt cổng 🚪 lên rào để xe, vòi đi qua.", 5000); }).addTo(lopGoiY);
        }
      }
      return;
    }
    if (kieu === "keo_xe" || kieu === "keo_bon") { // đang chọn xe: tô vùng vòi kéo tới được
      const c = S.chon; if (!c) return;
      if (kieu === "keo_xe") { const x = S.xe.find(v => v.id === c.id); if (x && !mauXe(x.mau).khieng_tay) veVungKeo(hongBom(x), chieuDaiVoiXe(x)); else if (x) veVungKeo([x.lat, x.lng], 80); }
      else { const t = S.thiet_bi.find(v => v.id === c.id); if (t) veVungKeo([t.lat, t.lng], 4 * 20 / (H.he_so_tuyen.gia_tri || 1)); }
      return;
    }
    const b = buocT();
    if (kieu === "an_toan") { // chỉ vòng an toàn quanh lửa (S3 + Phần B: bản đồ mặc định không chữ; 0421i: bỏ vòng 15 m cho cháy thuyền)
      dsDam().forEach(d => {
        if (laDamThuyen(d.k)) return;
        const lc = loaiDam(d.k);
        const c = [d.lat, d.lng], L0 = b && b.dam && b.dam[d.k] ? b.dam[d.k].L : 0, rDo = +S.cach_lua * (lc === "long" || lc === "khi" ? 2 : 1) + L0;
        L.circle(c, { radius: rDo, color: "#e04848", weight: 1.5, dashArray: "6 5", fillColor: "#e04848", fillOpacity: .12, interactive: false }).addTo(lopGoiY);
      });
      if (T.moRongVungChay) (S.chay_vung || []).forEach(v => {
        if (!v.diem || v.diem.length < 3) return;
        const mr = T.moRongVungChay({ diem: v.diem, L_m: +S.cach_lua || 15, v_gio_ms: 0 });
        L.polygon(mr.diem, { color: "#e04848", weight: 1.5, dashArray: "6 5", fillColor: "#e04848", fillOpacity: .12, interactive: false }).addTo(lopGoiY);
      });
      return;
    }
    if (T.moRongVungChay) (S.chay_vung || []).forEach(v => {
      if (!v.diem || v.diem.length < 3) return;
      const mr = T.moRongVungChay({ diem: v.diem, L_m: +S.cach_lua || 15, v_gio_ms: 0 });
      L.polygon(mr.diem, { color: "#e04848", weight: 2, dashArray: "6 5", fillColor: "#e04848", fillOpacity: .22, interactive: false }).addTo(lopGoiY);
    });
    dsDam().forEach(d => {
      if (laDamThuyen(d.k)) return;
      const c = [d.lat, d.lng], L0 = b && b.dam && b.dam[d.k] ? b.dam[d.k].L : 0, lc = loaiDam(d.k);
      const rDo = kieu === "xe_thang" ? Math.max(3, L0) : +S.cach_lua * (lc === "long" || lc === "khi" ? 2 : 1) + L0;
      const rXanh = kieu === "xe_thang" ? 18.1 + L0 : rDo + 40;
      L.circle(c, { radius: rXanh, color: "#2fbf5e", weight: 2, dashArray: "6 4", fillColor: "#2fbf5e", fillOpacity: .13, interactive: false }).addTo(lopGoiY);
      L.circle(c, { radius: rDo, color: "#e04848", weight: 2, fillColor: "#e04848", fillOpacity: .3, interactive: false }).addTo(lopGoiY);
      // 04/12: bỏ nhãn chữ "không đỗ / nên đỗ ở vòng xanh" — vòng đỏ / xanh tự nói (không chữ trên bản đồ)
    });
  }
  document.addEventListener("dragstart", e => { const d = e.target.closest && e.target.closest("[data-mon]"); if (!d) return; const m = d.dataset.mon; keoKieu = m.startsWith("xe:") ? "xe" : m === "tb:xe/xe_thang" ? "xe_thang" : m.startsWith("tb:xe/") ? "xe" : null; if (keoKieu && S.buoc !== 1) veVungAnToan(keoKieu); });
  document.addEventListener("dragend", () => { if (keoKieu) { keoKieu = null; veVungAnToan(kieuGoiY()); } });
  function veVung() {
    lopVung.clearLayers();
    if (!S.vung || !S.lop.vung || S.lop.so_do) return;
    const vd = vungDiem(S.vung);
    // Khi bản đồ nền vẫn đang mở thì phủ mờ ngoài vùng; khi đã cắt thành ảnh + cất bản đồ nền thì ngoài vùng tự trống nhẹ, không cần lớp che tối nặng.
    if (S.vung.cat && S.lop.nen_map !== false) {
      const ngoaiVung = [[[-89, -179], [-89, 179], [89, 179], [89, -179]], vd];
      L.polygon(ngoaiVung, { stroke: false, fillColor: "#1b2430", fillOpacity: .62, interactive: false }).addTo(lopVung);
    }
    L.polygon(vd, { color: S.vung.cat ? "#ffd24a" : "#2563eb", weight: S.vung.cat ? 2 : 2.5, dashArray: "6 4", fillColor: S.vung.cat ? null : "#3b82f6", fillOpacity: S.vung.cat ? 0 : 0.08, fill: !S.vung.cat, interactive: false }).addTo(lopVung);
    if (S.buoc !== 1 || S.vung.cat) return;
    vungDiem(S.vung).forEach((p, i) => { // 4 góc kéo được để chỉnh vùng trước khi bấm xác nhận
      L.marker(p, { draggable: true, icon: L.divIcon({ className: "nhan-goc", iconSize: [12, 12] }) })
        .on("drag", e => { const q = e.target.getLatLng(), b = S.vung.b; if (i === 0 || i === 3) b[0] = q.lat; else b[2] = q.lat; if (i <= 1) b[1] = q.lng; else b[3] = q.lng; })
        .on("dragend", () => {
          const b = S.vung.b;
          S.vung.b = [Math.min(b[0], b[2]), Math.min(b[1], b[3]), Math.max(b[0], b[2]), Math.max(b[1], b[3])];
          S.co_vung = Math.round(Math.max(kc([S.vung.b[0], S.vung.b[1]], [S.vung.b[2], S.vung.b[1]]), kc([S.vung.b[0], S.vung.b[1]], [S.vung.b[0], S.vung.b[3]])));
          veVung(); veBen(); luuTam();
        })
        .addTo(lopVung);
    });
  }
  // ---------------- Sơ đồ ký hiệu PC08 (Claude 30/11/2026; ký hiệu theo NĐ 105/2025, Phụ lục VIII, Mẫu PC08) ----------------
  // Cùng một phương án, đổi cách vẽ: nét đen trên nền trắng, mỗi món một ký hiệu chuẩn; người không vẽ (sơ đồ PC08 không có ký hiệu người).
  function kyHieu(p, ma, huongDo, o) {
    o = o || {};
    const sv = o.svg || KyHieu.lay(ma); if (!sv) return null;
    const pc = map.getCenter(), pxm = map.project([pc.lat, pc.lng + 1 / (111320 * Math.cos(pc.lat * Math.PI / 180))]).x - map.project(pc).x;
    const tl = Math.max(0.78, Math.min(1.45, pxm / 6.5)) * (o.tl || 1), chan = KyHieu.KH[ma] && KyHieu.KH[ma].neo === "chan";
    const xoay = huongDo == null || chan ? 0 : huongDo - 90; // ký hiệu vẽ đầu hướng sang phải (90°)
    const tf = chan ? `translate(-15%,-100%) scale(${tl})` : `translate(-50%,-50%) rotate(${xoay}deg) scale(${tl})`;
    const html = `<div class="kh-pc08" style="transform:${tf};transform-origin:${chan ? "15% 100%" : "50% 50%"}">${sv}</div>`;
    if (o.dung !== false) dungKH.add(o.ngoai ? "ngoai:" + o.ngoai : o.ten_xe ? `${ma}|${o.ten_xe}` : ma);
    return L.marker(p, { icon: L.divIcon({ className: "kh-o", html, iconSize: [0, 0] }), interactive: !!o.chon, keyboard: false, zIndexOffset: o.z || 0 });
  }
  const dungKH = { _m: new Map(), clear() { this._m.clear(); }, add(k) { if (k) this._m.set(k, (this._m.get(k) || 0) + 1); }, entries() { return [...this._m.entries()]; } };
  function nhanVoi(p, chu) { return L.marker(p, { interactive: false, keyboard: false, icon: L.divIcon({ className: "kh-o", html: `<div class="kh-nhan">${chu}</div>`, iconSize: [0, 0] }) }); }
  function maLang(l, j, k) { return l.loai === "bot" ? "lang_bot" : l.loai === "lang_gia" ? "lang_gia" : (k === 3 && j === 1) || +l.d >= 19 ? "lang_a" : "lang_b"; }
  function veSoDo() {
    dungKH.clear();
    const canhChaySD = S.buoc === 4;
    const items = _hinhSoDo ? _hinhSoDo.dsHinhSoDo({ t: S.t, canhChay: canhChaySD }) : [];
    items.forEach(it => {
      if (it.kieu === "vung") {
        if (it.loai === "khu_chay") {
          const kieu = { renderer: svgRieng, color: it.da_dap_tat ? "#94a3b8" : "#111", weight: it.da_dap_tat ? 1.0 : 1.4, fillColor: it.da_dap_tat ? "#e2e8f0" : "url(#kh-luoi)", fillOpacity: it.da_dap_tat ? 0.45 : 1, interactive: !!it.chon };
          const lop = it.hinh === "circle" ? L.circle(it.tam, Object.assign({ radius: it.r_m }, kieu)) : L.polygon(it.diem, kieu);
          (it.chon ? gan(lop, it.chon.loai, it.chon.id, it.chon.ten) : lop).addTo(lopVe);
          if (it.kh) dungKH.add(it.kh);
        } else if (it.loai === "vat_can") {
          const lop = L.polygon(it.diem, { color: "#444", weight: 1.1, dashArray: "3 3", fillColor: "#f8fafc", fillOpacity: .85 });
          (it.chon ? gan(lop, it.chon.loai, it.chon.id, it.chon.ten) : lop).addTo(lopVe);
        }
      } else if (it.kieu === "duong") {
        if (it.nhom === "phao_nuoc") {
          vePhaoVoiNuoc(it.diem);
        } else {
          const chonV = it.chon && it.chon.loai === "voi_tru" && dangChon("voi_tru", it.chon.id);
          const lop = L.polyline(it.diem, {
            color: chonV ? "#38bdf8" : (it.mau || "#111"),
            weight: chonV ? 8 : (it.net || 2),
            dashArray: it.dut || null,
            opacity: it.mo != null ? it.mo : 1,
            interactive: !!it.chon
          });
          (it.chon ? gan(lop, it.chon.loai, it.chon.id, it.chon.ten) : lop).addTo(lopVe);
          if (it.nhom === "duong_bang") {
            L.polyline(it.diem, { color: "#fff", weight: 2, dashArray: "10 5", interactive: false }).addTo(lopVe);
          } else if (it.nhom === "duong_xe" || it.nhom === "duong_xe_ht") {
            veMuiTenTuyen(it.diem, it.mau || "#111");
          } else if (it.nhom === "giao_duong_bang") {
            const dau = it.diem[it.diem.length - 1], truoc = it.diem[it.diem.length - 2];
            const h = huong(truoc, dau);
            L.marker(dau, { interactive: false, keyboard: false, icon: L.divIcon({
              className: "kh-o", iconSize: [0, 0],
              html: `<div class="kh-mui-ten-xe" style="transform:translate(-50%,-78%) rotate(${h}deg);color:#475569">▲</div>`
            }) }).addTo(lopVe);
          } else if (it.nhom === "ong_hut" && it.extra && it.extra.gio_loc) {
            L.circleMarker(it.extra.gio_loc, { radius: 6, color: "#0f766e", weight: 2, fillColor: "#99f6e4", fillOpacity: .9, interactive: false }).addTo(lopVe);
          } else if (it.chon && it.chon.loai === "voi_tru" && it.extra && !it.extra.laOngHut && it.extra.fullPts) {
            khopNoi(it.extra.fullPts, it.extra.nCuon, null, s_ => s_ <= dai(it.diem) + 0.3);
          }
        }
        if (it.kh) dungKH.add(it.kh);
      } else if (it.kieu === "can_thang") {
        const vuong = it.gocCan + 90, nuaR = 0.42;
        const a1 = diem(it.tamMam[0], it.tamMam[1], nuaR, vuong), b1 = diem(it.pGio[0], it.pGio[1], nuaR, vuong);
        const a2 = diem(it.tamMam[0], it.tamMam[1], -nuaR, vuong), b2 = diem(it.pGio[0], it.pGio[1], -nuaR, vuong);
        L.polyline([a1, b1], { color: "#111", weight: 1.6, interactive: false }).addTo(lopVe);
        L.polyline([a2, b2], { color: "#111", weight: 1.6, interactive: false }).addTo(lopVe);
        const soBac = Math.max(3, Math.floor(it.vuon / 1.5));
        for (let bi = 1; bi <= soBac; bi++) {
          const pGiua = diem(it.tamMam[0], it.tamMam[1], (it.vuon * bi) / (soBac + 0.4), it.gocCan);
          L.polyline([diem(pGiua[0], pGiua[1], nuaR, vuong), diem(pGiua[0], pGiua[1], -nuaR, vuong)], { color: "#111", weight: 1.1, interactive: false }).addTo(lopVe);
        }
        if (!it.coChay) {
          L.circleMarker(it.pGio, { radius: 4, color: "#111", weight: 1.6, fillColor: "#fff", fillOpacity: 1, interactive: false }).addTo(lopVe);
        }
      } else if (it.kieu === "ky_hieu") {
        const mk = it.ma
          ? kyHieu(it.diem, it.ma, it.huong, { chon: !!it.chon, z: it.z || 500, ten_xe: it.ten_xe })
          : kyHieu(it.diem, null, it.huong, { chon: !!it.chon, z: it.z || 500, svg: KyHieu.ngoai((it.ngoai || "?").split("|")[0]), ngoai: it.ngoai });
        if (mk) (it.chon ? gan(mk, it.chon.loai, it.chon.id, it.chon.ten) : mk).addTo(lopVe);
        if (it.so_xe != null) {
          L.marker(it.diem, { interactive: false, icon: L.divIcon({ className: "kh-o", html: `<div class="kh-so">${it.so_xe}</div>`, iconSize: [0, 0] }), zIndexOffset: 710 }).addTo(lopVe);
        }
      } else if (it.kieu === "nhan_voi") {
        nhanVoi(it.diem, it.chu).addTo(lopVe);
      } else if (it.kieu === "nhan_chu") {
        if (it.loai === "xp") {
          const mk = L.marker(it.diem, { icon: L.divIcon({ className: "kh-o", html: `<div class="kh-chu" style="font-style:normal;font-weight:700">🚩 ${esc(it.chu)}</div>`, iconSize: [0, 0] }), zIndexOffset: 650 });
          (it.chon ? gan(mk, it.chon.loai, it.chon.id, it.chon.ten) : mk).addTo(lopVe);
        } else if (it.loai === "cong") {
          const mk = L.marker(it.diem, { icon: L.divIcon({ className: "kh-o", html: `<div class="kh-chu">${it.bi_khoa ? "🔒 " : ""}${esc(it.chu)}</div>`, iconSize: [0, 0] }) });
          (it.chon ? gan(mk, it.chon.loai, it.chon.id, it.chon.ten) : mk).addTo(lopVe);
        } else if (["duong_bang", "giao_duong_bang", "vat_can"].includes(it.loai)) {
          const mk = L.marker(it.diem, { interactive: !!it.chon, icon: L.divIcon({ className: "kh-o",
            html: `<div class="kh-chu">${esc(it.chu)}</div>`, iconSize: [0, 0] }) });
          (it.chon ? gan(mk, it.chon.loai, it.chon.id, it.chon.ten) : mk).addTo(lopVe);
        } else if (it.loai === "ben_ha") {
          L.circleMarker(it.diem, { radius: 5, color: "#0369a1", weight: 2, fillColor: "#bae6fd", fillOpacity: .95, interactive: false }).addTo(lopVe);
        }
      }
    });
    // mẫu tô lưới chéo / chấm cho vùng (gắn vào cả svgRieng lẫn overlayPane svg để không bao giờ bị đen xì khi preferCanvas=true)
    const svList = [svgRieng && svgRieng._container, map.getPanes().overlayPane.querySelector("svg")].filter(Boolean);
    svList.forEach(sv => { if (!sv.querySelector("#kh-luoi")) sv.insertAdjacentHTML("afterbegin", KyHieu.DEFS); });
    veChuGiai();
  }
  function veChuGiai() {
    let el = $("#chu-giai");
    if (!el) {
      el = document.createElement("div"); el.id = "chu-giai";
      ($("#vung-map") || $("#canh")).appendChild(el);
      L.DomEvent.disableClickPropagation(el); L.DomEvent.disableScrollPropagation(el);
      el.addEventListener("click", e => {
        if (e.target.closest(".cg-dau")) {
          el.classList.toggle("cg-gon");
          const b = el.querySelector(".cg-dau button");
          if (b) b.textContent = el.classList.contains("cg-gon") ? "▸" : "▾";
        }
      });
    }
    const thuTuNhom = k => {
      if (k.startsWith("ngoai:")) return 7;
      if (["co_chay", "khu_chay", "huong_lan", "nha_moi_ben", "su_co"].includes(k)) return 1;
      if (k.startsWith("xe_") || ["xuong_cn", "may_bom", "may_bom_noi"].includes(k)) return 3;
      if (["voi_a", "voi_b", "ba_chac", "lang_a", "lang_b", "lang_bot", "lang_gia", "ong_hut", "rulo", "ezecto"].includes(k)) return 4;
      if (["tru_noi", "ho_nuoc", "hong_vach_tuong"].includes(k)) return 5;
      return 6;
    };
    const ds = dungKH.entries().map(([k, so]) => {
      if (k.startsWith("ngoai:")) {
        const [tat, ...chu] = k.slice(6).split("|"), ten = chu.join("|");
        return { nhom: 7, muc: 999, ngoai: true, svg: KyHieu.ngoai(tat), ten: `${ten || tat} ×${so} *` };
      }
      const [ma, ...chu] = k.split("|"), ten = chu.join("|");
      const o = KyHieu.KH[ma];
      if (!o) return null;
      return { nhom: thuTuNhom(ma), muc: o.muc || 999, ngoai: false, svg: KyHieu.lay(ma), ten: `${ten || o.ten}${so > 1 ? ` ×${so}` : ""}` };
    }).filter(Boolean).sort((a, b) => (a.nhom - b.nhom) || (a.muc - b.muc));
    const coNgoai = ds.some(o => o.ngoai);
    el.hidden = false;
    const gon = el.classList.contains("cg-gon");
    el.innerHTML = `<div class="cg-dau" title="Bấm để thu gọn / mở chú giải"><b>Chú giải ký hiệu</b><button type="button" aria-label="Thu gọn">${gon ? "▸" : "▾"}</button></div><div class="cg-than"><small>${esc(KyHieu.NGUON)}</small>`
      + ds.map(o => `<div class="cg-dong"><span>${o.svg}</span>${esc(o.ten)}</div>`).join("")
      + (coNgoai ? `<small style="font-style:italic">* ký hiệu bổ sung, ngoài bảng ký hiệu NĐ 105/2025</small>` : "")
      + `</div>`;
  }
  function veLaBanPC08() {
    let el = $("#la-ban-pc08");
    if (!S.lop.so_do) { if (el) el.hidden = true; return; }
    if (!el) { el = document.createElement("div"); el.id = "la-ban-pc08"; ($("#vung-map") || $("#canh")).appendChild(el); L.DomEvent.disableClickPropagation(el); }
    el.hidden = false;
    const gio = Number.isFinite(+S.huong_gio) ? (+S.huong_gio) : 135;
    el.innerHTML = `<div class="lb-muc" title="Hướng Bắc địa lý"><svg viewBox="0 0 28 32" width="24" height="28"><path d="M14 2 L20 22 L14 17 L8 22 Z" fill="#111"/><text x="14" y="31" text-anchor="middle" font-size="9" font-weight="700" fill="#111">B (N)</text></svg></div>`
      + `<div class="lb-muc" title="Hướng gió thổi (${Math.round(gio)}°)"><svg viewBox="0 0 28 28" width="24" height="24" style="transform:rotate(${gio}deg)"><line x1="14" y1="24" x2="14" y2="5" stroke="#0369a1" stroke-width="2.2" stroke-dasharray="3 2"/><path d="M9 10 L14 3 L19 10" fill="none" stroke="#0369a1" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Gió</span></div>`;
  }
  function veMuiTenTuyen(ds, mau) {
    const L_ = dai(ds); if (L_ < 18) return;
    const buoc = Math.max(28, L_ / 3);
    for (let s = Math.min(L_ * 0.45, 22); s < L_ - 10; s += buoc) {
      const p1 = diemDoc(ds, Math.max(0, s - 1)), p2 = diemDoc(ds, Math.min(L_, s + 1));
      const g = huong(p1, p2);
      L.marker(diemDoc(ds, s), {
        interactive: false, keyboard: false,
        icon: L.divIcon({ className: "kh-o", iconSize: [0, 0], html: `<div class="kh-mui-ten-xe" style="transform:translate(-50%,-50%) rotate(${g}deg);color:${mau}">▲</div>` })
      }).addTo(lopVe);
    }
  }
  function veDuongXe(laPC08) {
    // 0418m: Khi bấm Bắt đầu (Bước 4 chế độ ảnh thật) thì ẩn đường nét đứt xe đi cho bản đồ sạch đẹp (chỉ giữ lúc soạn Bước 1–3 và sơ đồ PC08)
    if (!laPC08 && S.buoc === 4) return;
    const cum = cumXe();
    (S.thiet_bi || []).forEach(t => {
      // 0422n: Xuồng đã gắn xe kéo rơ-moóc thật dùng chung đường với xe kéo -> không vẽ chồng 2 lần
      if (laXuongKeoDen(t) && t.xe_keo_id != null) return;
      if (t.duong_xe && t.duong_xe.length > 1) {
        L.polyline(t.duong_xe, { color: laPC08 ? "#475569" : "#c9b8ff", weight: laPC08 ? 2.0 : 2, dashArray: laPC08 ? "7 5" : "2 6", opacity: laPC08 ? .88 : .85, interactive: false }).addTo(lopVe);
        if (laPC08) veMuiTenTuyen(t.duong_xe, "#475569");
      }
    });
    S.xe.forEach(x => {
      if (x.duong_xe && x.duong_xe.length > 1) {
        L.polyline(x.duong_xe, { color: laPC08 ? "#111" : (cum === x.id ? "#ffffff" : "#9fd0ff"), weight: laPC08 ? 2.4 : (cum === x.id ? 3 : 2), dashArray: laPC08 ? "8 5" : "2 6", opacity: laPC08 ? .92 : .9, interactive: false }).addTo(lopVe);
        if (laPC08) veMuiTenTuyen(x.duong_xe, "#111");
      }
    });
    (S.thiet_bi || []).filter(t => t.nhom === "xe" && laXuongKeoDen(t)).forEach(t => {
      if (Array.isArray(t.duong_nuoc) && t.duong_nuoc.length >= 2) {
        L.polyline(t.duong_nuoc, { color: laPC08 ? "#111" : "#0284c7", weight: laPC08 ? 2 : 3, dashArray: "6 5", opacity: .88, interactive: false }).addTo(lopVe);
        if (t.ben_ha) {
          if (!laPC08 && S.buoc !== 4) {
            const mkBen = L.marker(t.ben_ha, {
              draggable: true, zIndexOffset: 620,
              icon: L.divIcon({ className: "kh-o", iconSize: [14, 14], iconAnchor: [7, 7], html: `<div title="Bến hạ xuồng (kéo dọc bờ để đổi vị trí)" style="width:14px;height:14px;border-radius:50%;background:#bae6fd;border:2.5px solid #0369a1;box-shadow:0 1px 4px rgba(0,0,0,.45);cursor:grab"></div>` })
            });
            mkBen.on("dragend", e => {
              const q = e.target.getLatLng();
              const bm = bamMepNuoc([q.lat, q.lng], 120);
              t.ben_ha_tay = bm ? bm.p : [q.lat, q.lng];
              bayXe(); doi(); ghiLichSu();
              nhac("⚓ Đã dời bến hạ xuồng tới vị trí mới dọc bờ.", 3000);
            });
            mkBen.addTo(lopVe);
          } else {
            L.circleMarker(t.ben_ha, { radius: 5, color: "#0369a1", weight: 2, fillColor: "#bae6fd", fillOpacity: .95, interactive: false }).addTo(lopVe);
          }
        }
      }
    });
  }
  function veNen() {
    lopNen.clearLayers(); lopDuong.clearLayers();
    capNhatNenPC08();
    veLaBanPC08();
    const dsNuocOSM = dsNuocOSMHienHanh();
    if (!S.quet) {
      // S.nuoc_tay đã được vẽ tại ve() (không vẽ đúp 2 lần ở veNen!)
      return;
    }
    if (S.lop.so_do) { // 0417q: sơ đồ PC08 vẽ đường 2 nét song song kiểu CAD + tim đường nét đứt + bối cảnh xung quanh
      const pc = map.getCenter(), pxm = map.project([pc.lat, pc.lng + 1 / (111320 * Math.cos(pc.lat * Math.PI / 180))]).x - map.project(pc).x;
      (S.quet.khuon_vien || []).forEach(g => L.polygon(g, { color: "#94a3b8", weight: 1, dashArray: "4 4", fillColor: "#f8fafc", fillOpacity: .55, interactive: false }).addTo(lopNen));
      (S.quet.rao_osm || []).forEach(g => L.polyline(g, { color: "#475569", weight: 1.4, dashArray: "5 3", opacity: .85, interactive: false }).addTo(lopNen));
      dsNuocOSM.forEach(g => L.polygon(g, { renderer: svgRieng, color: "#111", weight: 1.2, fillColor: "url(#kh-cham)", fillOpacity: 1, interactive: false }).addTo(lopNen));
      S.quet.nha.forEach(g => L.polygon(g, { color: "#334155", weight: 1.0, fillColor: "#f1f5f9", fillOpacity: .9, interactive: false }).addTo(lopNen));
      const dVe = (S.quet.ways || []).filter(w => !(S.duong_bo && S.duong_bo[w.id])).map(w => {
        const br = T.beRongDuong(w.tags, D.duong, S.tay_rong[w.id]);
        const pts = w.geometry.map(p => [p.lat, p.lon]);
        const wPx = br.xe_oto ? Math.max(7, Math.min(140, (br.w || 6) * pxm)) : Math.max(4, Math.min(56, (br.w || 2.5) * pxm));
        return { br, pts, wPx };
      });
      // Vẽ 3 lớp (viền -> ruột -> tim đường) để mọi ngã tư nối liền mạch không bị đầu tròn đè ngang đường!
      dVe.forEach(({ br, pts, wPx }) => L.polyline(pts, { color: br.xe_oto ? "#1e293b" : "#64748b", weight: wPx, lineCap: "round", lineJoin: "round", opacity: .9, interactive: false }).addTo(lopDuong));
      dVe.forEach(({ br, pts, wPx }) => L.polyline(pts, { color: br.xe_oto ? "#f1f5f9" : "#ffffff", weight: Math.max(2, wPx - 2.6), lineCap: "round", lineJoin: "round", opacity: 1, interactive: false }).addTo(lopDuong));
      dVe.forEach(({ br, pts, wPx }) => { if (br.xe_oto && wPx >= 11) L.polyline(pts, { color: "#94a3b8", weight: 1, dashArray: "6 6", opacity: .85, interactive: false }).addTo(lopDuong); });
      return;
    }
    const nhe = S.lop.nen_map === false;
    // 0419a + 0423b: Chỉ vẽ mặt nước OSM đã lọc trùng ở lopNen (S.nuoc_tay vẽ 1 lần duy nhất ở ve(), tránh chồng 2 lớp)
    dsNuocOSM.forEach(g => L.polygon(g, { color: "#0284c7", weight: 1.3, fillColor: "#38bdf8", fillOpacity: nhe ? .42 : .24, interactive: false }).addTo(lopNen));
    if (S.lop.nha) {
      (S.quet.khuon_vien || []).forEach(g => L.polygon(g, { color: nhe ? "#94a3b8" : "#cbd5e1", weight: 1, dashArray: "4 4", fillColor: "#e2ece0", fillOpacity: nhe ? .42 : .18, interactive: false }).addTo(lopNen));
      (S.quet.rao_osm || []).forEach(g => L.polyline(g, { color: "#b45309", weight: 1.5, dashArray: "5 4", opacity: nhe ? .65 : .45, interactive: false }).addTo(lopNen));
      S.quet.nha.forEach(g => L.polygon(g, { color: nhe ? "#64748b" : "#dfe5ec", weight: nhe ? 1.2 : 1, fillColor: nhe ? "#cbd5e1" : "#c3ccd6", fillOpacity: nhe ? .72 : .35, interactive: false }).addTo(lopNen));
    }
    if (!S.lop.duong || !S.quet.ways) return;
    const m = xeXet();
    const dangOHaTang = S.buoc === 1 || (S.buoc === 2 && S.muc2 === "ha_tang");
    S.quet.ways.forEach(w => {
      const biBo = !!(S.duong_bo && S.duong_bo[w.id]);
      if (biBo && !dangOHaTang) return; // 0423y: đoạn OSM bị đánh dấu sai/bỏ ẩn ở Bước 2(khác)/3/4 cho sạch bản đồ
      const br = T.beRongDuong(w.tags, D.duong, S.tay_rong[w.id]);
      const tt = br.xe_oto ? trangThaiDuong(br, m) : "bo";
      const polyOSM = L.polyline(w.geometry.map(p => [p.lat, p.lon]), biBo
        ? { color: "#94a3b8", weight: 2.5, opacity: 0.45, dashArray: "6 6" }
        : { color: MAU_DUONG[tt], weight: br.xe_oto ? 4 : 2, opacity: .8, dashArray: br.xe_oto ? null : "4 5" });
      polyOSM
        .on("contextmenu", e => { if (cheDo !== "chon") return; L.DomEvent.stop(e); hoiBeRong(w, br, tt, e.latlng); }) // 04/12 (ní: "đường hạn chế bấm được"): bấm trái đi xuyên, chuột phải mới đo bề rộng / bỏ đường sai
        .addTo(lopDuong);
    });
  }
  function hoiBeRong(w, br, tt, p) {
    const m = xeXet();
    const biBo = !!(S.duong_bo && S.duong_bo[w.id]);
    const html = `<b>${esc(w.tags.name || "Đường không tên")}</b> <small>(${esc(w.tags.highway)})</small><br>
      Bề rộng: <b>${fmt(br.w)} m</b> · ${TEN_NGUON_RONG[br.nguon]}${br.nguon.startsWith("uoc") || br.nguon === "lan" ? GD("Bề rộng ước, chưa đo. Nhập số đo thật bên dưới.") : ""}<br>
      ${esc(tenNgan(m))}: <b>${{ vao: "vào được", chat: "lọt nhưng chật (dưới 3,5 m)", khong: "không vào được", bo: "lối bộ, xe không vào" }[tt]}</b><br>
      Đo thật: <input id="o-rong" type="number" step="0.1" min="0" value="${S.tay_rong[w.id] != null ? S.tay_rong[w.id] : ""}" placeholder="m"> m
      <button id="nut-rong">Lưu</button> ${S.tay_rong[w.id] != null ? '<button id="nut-bo-rong">Bỏ số đo</button>' : ""}
      <div style="margin-top:6px;padding-top:6px;border-top:1px solid #e2e8f0">
        ${biBo ? '<div style="color:#b91c1c;font-size:12px;margin-bottom:4px">🚫 Đoạn đường OSM này đang bị bỏ (xe không đi qua).</div>' : ""}
        <button id="nut-bo-duong" type="button" style="width:100%;padding:4px 8px;border-radius:6px;cursor:pointer;${biBo ? "background:#dcfce7;color:#166534;border:1px solid #86efac" : "background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5"}">${biBo ? "↩ Khôi phục đoạn đường OSM" : "🚫 Đường OSM sai / Bỏ đoạn này"}</button>
      </div>`;
    const pp = L.popup().setLatLng(p).setContent(html).openOn(map);
    setTimeout(() => {
      const xong = () => { G = null; map.closePopup(pp); veNen(); bayXe(); doi(); };
      const ok = () => { const v = parseFloat(String($("#o-rong").value).replace(",", ".")); if (v > 0) { S.tay_rong[w.id] = v; xong(); } };
      $("#nut-rong") && ($("#nut-rong").onclick = ok);
      $("#o-rong") && $("#o-rong").addEventListener("keydown", e => { if (e.key === "Enter") ok(); });
      $("#nut-bo-rong") && ($("#nut-bo-rong").onclick = () => { delete S.tay_rong[w.id]; xong(); });
      $("#nut-bo-duong") && ($("#nut-bo-duong").onclick = () => {
        S.duong_bo = S.duong_bo || {};
        if (S.duong_bo[w.id]) { delete S.duong_bo[w.id]; nhac("↩ Đã khôi phục đoạn đường OSM vào mạng đường.", 3500); }
        else { S.duong_bo[w.id] = true; nhac("🚫 Đã bỏ đoạn đường OSM sai — xe sẽ tự định tuyến theo đường khác / đường vẽ tay.", 4000); }
        xong();
      });
    }, 0);
  }

  // ---------------- 4 bước ----------------
  function veBuoc() {
    document.body.classList.toggle("buoc-1", S.buoc === 1);
    document.body.classList.toggle("buoc-4", S.buoc === 4);
    if (S.buoc === 1 || S.buoc === 4) document.body.classList.remove("mo-lop-khac");
    const xong = { 1: !!(S.vung && S.vung.cat), 2: !!(S.chay || (S.chay_vung && S.chay_vung.length)), 3: S.xe.length > 0, 4: false };
    document.querySelectorAll("#buoc button").forEach(b => { const k = +b.dataset.buoc, dung = k === S.buoc && (!b.dataset.muc || b.dataset.muc === (S.muc2 || "ht")); b.classList.toggle("dang", dung); b.classList.toggle("mo", dung && !S.ben_gon); b.classList.toggle("xong", k !== S.buoc && xong[k]); });
  }
  // 0417q: Tự căn khung zoom vừa màn hình theo cụm chiến thuật đang hoạt động (tránh bị bảng trái, chú giải PC08 hoặc dải thời gian Bước 4 che khuất)
  function vuaManHinh(dungVung) {
    const pts = [];
    if (!dungVung) {
      dsDam().forEach(d => pts.push([d.lat, d.lng]));
      S.xe.forEach(x => pts.push([x.lat, x.lng]));
      (S.thiet_bi || []).forEach(t => { if (t.nhom === "xe" || t.ma === "tru_nuoc" || t.ma === "nguon_nuoc" || t.ma === "hong_vach_tuong") pts.push([t.lat, t.lng]); });
      (S.cong || []).forEach(c => pts.push([c.lat, c.lng]));
      (S.nguoi || []).forEach(n => pts.push([n.lat, n.lng]));
      (S.cuu_nan || []).forEach(c => pts.push([c.lat, c.lng]));
      (S.tuyen || []).forEach(t => (t.diem || []).forEach(p => pts.push(p)));
      if (S.lop.so_do) dsXP().forEach(o => pts.push(o.p));
    }
    if (pts.length < 2 && S.vung && S.vung.b) {
      pts.push([S.vung.b[0], S.vung.b[1]], [S.vung.b[2], S.vung.b[3]]);
    }
    if (pts.length < 2) return;
    const bb = L.latLngBounds(pts);
    const padL = (S.ben_gon || S.buoc === 4) ? 72 : 330;
    const padR = S.lop.so_do ? 330 : 72;
    const padB = S.buoc === 4 ? 148 : 64;
    map.fitBounds(bb, { paddingTopLeft: [padL, 54], paddingBottomRight: [padR, padB], maxZoom: 19.5, animate: true, duration: 0.35 });
  }
  function capNhatTrangThaiCatVung() {
    const mmd = $("#man-mo-dau"), mmdMo = !!(mmd && !mmd.hidden);
    document.body.classList.toggle("mo-dau-hien", mmdMo);
    document.body.classList.toggle("dang-cat-vung", S.buoc === 1 || cheDo === "cat" || mmdMo);
  }
  function sangBuoc(k) {
    if (k !== S.buoc) _tbLe?.huyNgam();
    if (k !== S.buoc && document.body.classList.contains("dang-giao-viec")) thoatCheDoGiaoViec(); // 04/12: đổi bước thì tự thoát chế độ giao việc, trả lại bảng nổi
    const theB4 = document.getElementById("the-nguoi-b4"); if (theB4) theB4.hidden = true;
    if (k !== S.buoc) { S.chon = null; $("#hoi").hidden = true; if (dangVe) { dangVe = null; lopTam.clearLayers(); } } // thẻ của bước trước không còn đè lên bước mới; tự thả Kéo vòi nếu đang kéo
    if (k !== 4) { if (hen) chayDung(); if (_map25D && _map25D.dangHoatDong()) _map25D.tat(); if (_xuatVideo) _xuatVideo.dong(); if (_thoai) _thoai.capNhat(-1); document.body.classList.remove("xem"); S.t = 0; if (oT) { oT.value = 0; $("#nhan-t").textContent = fmtGiay(0); } }
    S.buoc = k;
    if (k === 2) S.tab = "chay";
    if (k === 3 && S.tab === "chay") S.tab = "xe";
    datCheDo("chon");
    if (k === 2 && !S.chay) datCheDo("chay");
    veVung(); veLop(); capNhatTrangThaiCatVung(); doi();
    if (k === 4) setTimeout(() => vuaManHinh(), 60);
    else if (k === 1) setTimeout(() => { try { map.invalidateSize(); } catch {} }, 60);
  }
  // Cột icon: bấm bước khác thì sang bước và mở bảng; bấm lại bước đang mở thì đóng/mở bảng (bản đồ trống).
  document.querySelectorAll("#buoc button").forEach(b => b.onclick = () => {
    const k = +b.dataset.buoc, muc = b.dataset.muc;
    // 0417e (ní): tách Hiện trường / Lực lượng cơ sở (cùng bước 2, S.muc2) / Lực lượng chiến đấu (bước 3)
    if (k === S.buoc && (!muc || muc === (S.muc2 || "ht"))) { S.ben_gon = !S.ben_gon; veBen(); veBuoc(); luuTam(); return; }
    if (muc) S.muc2 = muc;
    S.ben_gon = false;
    if (k === S.buoc) {
      if (cheDo === "duong_tay" && S.muc2 !== "ha_tang") datCheDo("chon");
      ve(); return;
    }
    sangBuoc(k);
  });

  // ---------------- thanh bên (công cụ của bước) ----------------
  const mon = (key, hinh, ten, tip) => `<div class="mon${cheDo === key ? " dang" : ""}" data-mon="${key}" title="${esc(tip || "Bấm rồi bấm lên bản đồ")}"><b>${hinh}</b>${ten}</div>`;
  const chuGiai = () => `<div class="chu-giai"><span><b style="color:${MAU_DUONG.vao}">━</b> vào ≥ 3,5 m</span><span><b style="color:${MAU_DUONG.chat}">━</b> chật</span><span><b style="color:${MAU_DUONG.khong}">━</b> không vào</span><span><b style="color:${MAU_DUONG.bo}">┅</b> lối bộ</span></div>`;
  // Hình ô to ưu tiên ảnh minh họa riêng hinh/o/<ten>.png (ChatGPT vẽ góc 3/4); chưa có thì dùng hình bản đồ.
  // 0412zq (ní chọn hướng B): ô to ưu tiên hình 2D phẳng hinh/o2d/<ten>.svg; thiếu thì PNG cũ, rồi hình bản đồ.
  const imgO = (oTen, fallback) => !oTen ? `<img src="${fallback || ""}" alt="" draggable="false" data-fb-vis="1">` /* 0420p: món không có ô 2D thì dùng thẳng ảnh dự phòng, khỏi 404 hinh/o2d/.svg */ : `<img src="hinh/o2d/${oTen}.svg?v=0421m" alt="" draggable="false" data-fb-png="hinh/o/${oTen}.png" data-fb-src="${esc(fallback || "")}" data-fb-vis="1">`;

  // 0412zr (ní: "làm tiếp cả bộ" + "đã có hình minh họa còn có icon minh họa"): mọi <img> hinh/o/<ten>.png có bản 2D
  // (hinh/o2d/<ten>.svg, vẽ bằng tools/ve_o2d.py) thì tự đổi sang; tên ô to (.o-mon > b, .o-the > b) bỏ emoji đứng đầu.
  const O2D_DS = ["binh_bot", "binh_co2", "bien_phong", "ca_no", "cang", "canh_gioi", "cau_dao", "chac_ba", "chay_dien", "chay_khi", "chay_long", "chay_ran", "chay_thuyen", "chay_vung", "chay_xe", "chi_huy", "chien_si", "cn_cang", "cn_cong", "cn_diu", "cn_khieng", "co_so", "coc_canh_gioi", "cong", "csgt", "cuon_voi", "cuu_nan", "dam_chay", "dan_phong", "day_canh_gioi", "day_cuu_nan", "db_bang_trang", "db_bang_uot", "db_dot_chan", "dem_hoi", "den_chieu_sang", "dh_1a", "dh_1b", "dh_1b_gap", "dh_2a", "dh_2b", "dh_a_2b", "dh_bot", "dh_lang_gia", "dh_rulo", "dh_tu_chon", "dien_luc", "duong_bang", "duong_tay", "ezecto", "gio_loc", "hai_chac", "hh_isuzu_frr", "hh_isuzu_fvr_4", "hh_isuzu_fvr_5", "hh_isuzu_nqr", "hong_vach_tuong", "huong_xe_vao", "kich_thuy_luc", "kiem_lam", "kim_cat_thuy_luc", "lai_xe", "lang_a", "lang_b", "lang_bot", "may_bom", "may_bom_noi", "may_cat_dia", "may_cua_xich", "mo_to_csgt", "nan_nhan", "nan_nhan_duoi_nuoc", "nguon_nuoc", "ong_hut", "phao_tron", "phoi_hop", "quat_hut_khoi", "rulo", "sao_cuu_ho", "scba", "thang_3", "thap_den", "thiet_bi", "thuyen", "tieu_doi", "tohatsu_vc72as", "toi_dien", "trinh_sat", "tru_nuoc", "tu_dien", "tui_day_cuu_sinh", "tuong_rao", "van_gas", "vat_can", "vc_binh_gas", "vc_cay_do", "vc_chuong_cop", "vc_cot_dien", "vc_cua_cuon", "vc_dam_dong", "vc_hang_hoa", "vc_o_to", "vc_sap_do", "vc_vat_lieu", "vc_xe_lat", "vc_xe_may", "vc_xe_tai", "xe_cau", "xe_chi_huy", "xe_chieu_sang", "xe_cho_nuoc", "xe_cho_quan", "xe_chua_chay", "xe_cnch", "xe_csgt", "xe_cuu_thuong", "xe_dien_luc", "xe_ho_tro", "xe_hut_khoi", "xe_thang", "xe_tram_bom", "xe_xuc", "xuong_cuu_nan", "xuong_hoi", "y_te"];
  const O2D = new Set(O2D_DS);
  const O2D_PNG = new Set(["bien_phong", "kiem_lam", "may_bom", "may_bom_noi"]); // 0427cl18: ô 2D ChatGPT vẽ (hinh/sua35) dạng PNG
  const doiO2d = img => { const m = /^hinh\/o\/(\w+)\.png$/.exec(img.getAttribute("src") || ""); if (m && O2D.has(m[1])) img.setAttribute("src", O2D_PNG.has(m[1]) ? `hinh/o2d/${m[1]}.png?v=0427cl18` : `hinh/o2d/${m[1]}.svg?v=0421m`); };
  const boIconDau = el => { const t = el.firstChild; if (t && t.nodeType === 3) { const m = t.data.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\u20E3\s]+/u, ""); if (m !== t.data) t.data = m; } };
  const quetO2d = r => { if (!r || r.nodeType !== 1) return; if (r.tagName === "IMG") doiO2d(r); r.querySelectorAll('img[src^="hinh/o/"]').forEach(doiO2d); r.querySelectorAll(".o-mon > b, .o-the > b").forEach(boIconDau); if (r.matches(".o-mon > b, .o-the > b")) boIconDau(r); };
  new MutationObserver(ms => { for (const m of ms) { if (m.type === "attributes") doiO2d(m.target); else m.addedNodes.forEach(quetO2d); } })
    .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["src"] });
  quetO2d(document.body);

  // Loại xe hiện thành ô to; rê vào thì bung các mẫu cụ thể (người dùng chốt 28/11/2026).
  const NHOM_XE = (() => {
    const hv = (ma, nhom) => window.HinhVe && HinhVe.DM[nhom || "xe"][ma];
    const mauTb = (ma, oTen) => hv(ma) ? [{ key: "tb:xe/" + ma, oTen: oTen || ma, src: `hinh/xe/${ma}.png`, t: hv(ma).ten, phu: ma === "xe_thang" ? "xoay cần · vùng Magirus" : "chỉ hình, chưa tính" }] : [];
    return [
      { t: "Xe chữa cháy", oTen: "xe_chua_chay", mau: xeChay.map(x => ({ key: "xe:" + x.ma, oTen: x.ma, src: `hinh/xe/${x.ma}.png`, t: tenNgan(x), phu: `rộng ${fmt(x.rong_mm / 1000, 2)} m · téc ${fmt(x.tec_l, 0)} L` })) },
      { t: "Xe chở nước", oTen: "xe_cho_nuoc", phu: "tiếp nước cho xe CC", mau: mauTb("xe_cho_nuoc") },
      { t: "Xe cứu nạn", oTen: "xe_cnch", phu: "cắt phá · cứu nạn", mau: mauTb("xe_cnch") },
      { t: "Xe chỉ huy", oTen: "xe_chi_huy", phu: "chỉ huy hiện trường", mau: mauTb("xe_chi_huy") },
      { t: "Xe chuyên dụng", oTen: "xe_thang", phu: "thang · bơm · hút khói…", mau: ["xe_thang", "xe_tram_bom", "xe_cho_quan", "xe_chieu_sang", "xe_hut_khoi", "xe_cau", "xe_xuc"].flatMap(m => mauTb(m)) },
    ].filter(g => g.mau.length);
  })();
  // 0420a + 0420k: Đơn vị chiến đấu dưới nước tách riêng khỏi Xe & Phương tiện đường bộ (gồm 3 mẫu xuồng + Xe kéo xuồng tự canh bờ)
  const NHOM_DUOI_NUOC = (() => {
    const hv = ma => window.HinhVe && HinhVe.DM.xe[ma];
    const ds = ["xuong_cuu_nan", "ca_no", "xuong_hoi"].map(m => ({
      key: "tb:xe/" + m, oTen: m, src: `hinh/o2d/${m}.svg`,
      t: hv(m) ? hv(m).ten : m,
      phu: T.XUONG_THONG_SO && T.XUONG_THONG_SO[m] ? `tại chỗ · chở ${T.XUONG_THONG_SO[m].suc_cho} người` : "chạy trên nước"
    }));
    if (hv("xuong_tren_ro_mooc")) {
      ds.push({ key: "tb:xe/xuong_tren_ro_mooc", oTen: "", src: "hinh/xe/xuong_tren_ro_mooc.png", t: "Xe kéo xuồng", phu: "rơ-moóc · tự canh bờ" });
    }
    return ds;
  })();
  // 0427s35 (JOB-SUA-35): Nhóm mới "Đơn vị chiến đấu di động" (máy bơm khiêng tay & máy bơm nổi) đặt giữa Dưới nước và Phối hợp
  const NHOM_DI_DONG = [
    { key: "di_dong:bom_kt", oTen: "", src: "hinh/o/may_bom.png", t: "Máy bơm khiêng tay", phu: "cơ sở / hạ từ xe" },
    { key: "tb:may_bom_noi", oTen: "", src: "hinh/o/may_bom_noi.png", t: "Máy bơm nổi", phu: "thả nước · nguồn hút" },
  ];

  // Các nhóm ô to bổ sung (Thiết bị, Cứu nạn, Phối hợp) — tự đọc DM.thiet_bi để không bỏ sót món mới.
  function dsNhomMoRong(maNhom) {
    const hv = (ma, nhom) => window.HinhVe && HinhVe.DM[nhom || "thiet_bi"][ma];
    if (maNhom === "chay2") return { t: "Cháy gì", mau: Object.entries(LOAI_CHAY).map(([k, o]) => ({ key: "chay:" + k, oTen: "chay_" + k, src: "hinh/hieu_ung/lua_1.png", t: o.ten, phu: o.phu })) };
    if (maNhom === "vat_can2") return { t: "Vật cản", mau: Object.entries(VAT_CAN).map(([k, o]) => ({ key: "vat_can:" + k, oTen: "vc_" + k, src: `hinh/vat_can/${k}.png`, t: o.ten, phu: `${o.d}×${o.r} m · ${o.t || T_DON}'` })) };
    if (maNhom === "cau_dao2") return { t: "Cắt nguồn", mau: [{ key: "cau_dao:dien", oTen: "tu_dien", src: "hinh/ban_do/tu_dien.png", t: "Cầu dao, tủ điện", phu: "cháy điện" }, { key: "cau_dao:gas", oTen: "van_gas", src: "hinh/ban_do/van_gas.png", t: "Van khóa gas", phu: "cháy khí đốt" }] };
    if (maNhom === "binh2") return { t: "Bình chữa cháy tại chỗ", mau: [{ key: "tb:binh_bot", oTen: "binh_bot", src: "hinh/thiet_bi/binh_bot.png", t: "Bình bột MFZ", phu: "cháy rắn · lỏng · khí" }, { key: "tb:binh_co2", oTen: "binh_co2", src: "hinh/thiet_bi/binh_co2.png", t: "Bình khí CO2", phu: "cháy điện · thiết bị" }] };
    if (maNhom === "may_bom_cs") return { t: "Máy bơm tại chỗ", mau: [
      { key: "xe:tohatsu_vc72as", oTen: "tohatsu_vc72as", src: "hinh/xe/tohatsu_vc72as.png", t: "Máy bơm khiêng tay", phu: "Tohatsu VC72AS · hút bể/sông" },
      { key: "tb:may_bom_noi", oTen: "may_bom_noi", src: "hinh/thiet_bi/may_bom_noi.png", t: "Máy bơm nổi", phu: "hút ao hồ · cấp nước" },
    ] };
    if (maNhom === "dung_cu_cs") {
      const dsDC = ["thang_3", "den_chieu_sang", "cang", "day_cuu_nan", "coc_canh_gioi", "kim_cat_thuy_luc", "may_cua_xich"]
        .filter(m => hv(m, "thiet_bi")).map(m => ({ key: "tb:thiet_bi/" + m, oTen: m, src: `hinh/thiet_bi/${m}.png`, t: hv(m, "thiet_bi").ten, phu: "trang bị cơ sở" }));
      return { t: "Dụng cụ tại chỗ", mau: dsDC };
    }
    if (maNhom === "thiet_bi") {
      const dm = (window.HinhVe && HinhVe.DM.thiet_bi) || {};
      return {
        t: "Thiết bị",
        mau: Object.entries(dm).map(([ma, d]) => ({ key: "tb:thiet_bi/" + ma, oTen: ma, src: `hinh/thiet_bi/${ma}.png`, t: d.ten, phu: `${fmt(d.dai_m, 2)}×${fmt(d.rong_m, 2)} m` })),
      };
    }
    if (maNhom === "cuu_nan") {
      const dsXe = S.xe.map((x, i) => ({ key: "nan_nhan:" + x.id, oTen: "cuu_nan", src: "hinh/nguoi/nan_nhan.png", t: `Nạn nhân (xe ${i + 1})`, phu: "chọn người xe " + (i + 1) }));
      const dsTb = ["dem_hoi", "thang_3", "cang", "kim_cat_thuy_luc", "kich_thuy_luc", "may_cua_xich", "may_cat_dia", "day_cuu_nan"]
        .filter(m => hv(m, "thiet_bi")).map(m => ({ key: "tb:thiet_bi/" + m, oTen: m, src: `hinh/thiet_bi/${m}.png`, t: hv(m, "thiet_bi").ten, phu: "cứu nạn" }));
      return { t: "Cứu nạn", mau: dsXe.concat(dsTb) };
    }
    if (maNhom === "phoi_hop") {
      const dsNg = [["y_te", "Y tế 115"], ["csgt", "CSGT"], ["dien_luc", "Điện lực"], ["dan_phong", "Dân phòng"], ["bien_phong", "Bộ đội Biên phòng"], ["kiem_lam", "Kiểm lâm"], ["canh_gioi", "Cảnh giới"]]
        .filter(([m]) => hv(m, "nguoi")).map(([m, ten]) => ({ key: "tb:nguoi/" + m, oTen: m, src: `hinh/nguoi/${m}.png`, t: ten, phu: "phối hợp · giao việc nhãn" }));
      const dsXeP = ["xe_csgt", "mo_to_csgt", "xe_dien_luc", "xe_cuu_thuong", "xe_cau", "xe_xuc"]
        .filter(m => hv(m, "xe")).map(m => ({ key: "tb:xe/" + m, oTen: m, src: `hinh/xe/${m}.png`, t: hv(m, "xe").ten, phu: "xe hỗ trợ" }));
      return { t: "Lực lượng & xe phối hợp", mau: dsNg.concat(dsXeP) };
    }
    return null;
  }

  function veBay(k, o, loaiNhom) { // ô bung bên cạnh thanh bên
    const g = loaiNhom ? dsNhomMoRong(loaiNhom) : NHOM_XE[k];
    const el = $("#bay"), r = o.getBoundingClientRect(), c = (el.parentElement || $("#canh")).getBoundingClientRect(); // 04/12 Claude: SUA-17 dời #bay vào #vung-map — tính theo khung cha thật, không theo #canh
    if (!g || !g.mau.length || (!loaiNhom && g.mau.length < 2)) { el.hidden = true; return; }
    el.innerHTML = `<div class="tieu">${esc(g.t)}: kéo thả hoặc bấm chọn</div>` + g.mau.map(m =>
      `<div class="o-mon nho${cheDo === m.key ? " dang" : ""}" draggable="true" data-mon="${m.key}">${imgO(m.oTen || "", m.src)}<b>${esc(m.t)}</b><small>${esc(m.phu || "")}</small></div>`
    ).join("");
    el.hidden = false; el.style.left = ($("#ben").getBoundingClientRect().right - c.left + 8) + "px";
    el.style.maxHeight = Math.max(160, c.height - 16) + "px";
    el.style.overflowY = "auto";
    el.style.top = Math.max(6, Math.min(r.top - c.top, c.height - Math.min(el.offsetHeight, c.height - 20) - 10)) + "px";
  }
  // Ô bung KHÔNG tự tắt khi chuột rời ô to (người dùng: rê qua lỡ trúng món khác là mất). Rê ô khác phải dừng 0,3 s mới đổi;
  // tắt khi rời hẳn ô bung 0,8 s, bấm ra ngoài, Esc, hoặc đã chọn/thả món.
  let henBay = null, henDoi = null;
  $("#ben").addEventListener("mouseover", e => {
    const o = e.target.closest("[data-nhom-xe], [data-nhom-mo]");
    clearTimeout(henDoi);
    if (!o) return;
    clearTimeout(henBay);
    const mo = () => { if (o.dataset.nhomMo) veBay(0, o, o.dataset.nhomMo); else veBay(+o.dataset.nhomXe, o); $("#bay").dataset.goc = o.dataset.nhomMo || ("x" + o.dataset.nhomXe); };
    const cung = $("#bay").dataset.goc === (o.dataset.nhomMo || ("x" + o.dataset.nhomXe));
    if ($("#bay").hidden || !cung) henDoi = setTimeout(mo, 380);
  });
  $("#ben").addEventListener("mouseout", e => { if (e.target.closest && e.target.closest("[data-nhom-xe], [data-nhom-mo]")) clearTimeout(henDoi); });
  $("#ben").addEventListener("mousedown", () => clearTimeout(henDoi));
  $("#ben").addEventListener("mouseleave", () => clearTimeout(henDoi));
  $("#bay").addEventListener("mouseover", () => { clearTimeout(henBay); clearTimeout(henDoi); });
  $("#bay").addEventListener("mouseleave", e => { if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("#ben")) return; henBay = setTimeout(() => { $("#bay").hidden = true; }, 800); });
  document.addEventListener("mousedown", e => { if (!$("#bay").hidden && !e.target.closest("#bay, [data-nhom-xe], [data-nhom-mo]")) $("#bay").hidden = true; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") $("#bay").hidden = true; });
  $("#bay").addEventListener("click", e => { const d = e.target.closest("[data-mon]"); if (d) { $("#bay").hidden = true; datCheDo(cheDo === d.dataset.mon ? "chon" : d.dataset.mon); } });
  // Kéo thả từ ô vào bản đồ
  document.addEventListener("dragstart", e => { const d = e.target.closest && e.target.closest("[data-mon]"); if (d) { e.dataTransfer.setData("text/plain", d.dataset.mon); e.dataTransfer.effectAllowed = "copy"; } });
  map.getContainer().addEventListener("dragover", e => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; });
  map.getContainer().addEventListener("drop", e => {
    e.preventDefault(); $("#bay").hidden = true;
    const k = e.dataTransfer.getData("text/plain"); if (!k) return;
    const r = map.getContainer().getBoundingClientRect(), q = map.containerPointToLatLng(L.point(e.clientX - r.left, e.clientY - r.top));
    datMon(k, [q.lat, q.lng]); if (cheDo === k) datCheDo("chon");
  });

  let diaChiTim = "";
  function veBen() {
    try { capNhatDaiCheDo(); } catch (e) { }
    const el = $("#ben");
    el.classList.toggle("gon", S.ben_gon);
    document.body.classList.toggle("ben-dong", !!S.ben_gon);
    if (S.ben_gon) { $("#bay").hidden = true; return; }
    if ($("#b-tim")) diaChiTim = $("#b-tim").value;
    let h = "";
    const tieuDe = t => `<h2>${t}<button class="thu" data-thu="1" title="Thu gọn">«</button></h2>`;
    if (S.buoc === 1) {
      h += tieuDe("Cắt vùng làm việc");
      h += `<div class="hop-tim"><input id="b-tim" class="o-tim-to" placeholder="🔎 Gõ địa chỉ cơ sở để chọn gợi ý" autocomplete="off"><div id="b-tim-goi-y" class="ds-goi-y" hidden></div></div>`; // 01/12: gợi ý địa chỉ khi gõ
      h += `<div class="dong dong-doc"><label>Tỉ lệ vùng cắt</label>${chon(TI_LE_CAT, S.ti_le_cat || "tu_do", 'id="b-ti-le"')}</div>`;
      h += `<div class="dong dong-doc"><label>Loại khu vực</label>${chon(LOAI_VUNG, S.vung ? S.vung.loai : "khu_dan_cu", 'id="b-loai-vung"')}</div>`;
      h += `<p class="goi-y">Gõ địa chỉ rồi chọn từ gợi ý (hoặc kéo bản đồ tới chỗ cần), bấm <b>✂ Chọn khung cắt</b>, chỉnh 4 góc vừa ý rồi bấm <b>✓ Xác nhận cắt</b>. Khi xác nhận, máy mới cắt thành ảnh tĩnh, cất bản đồ nền cho nhẹ và quét nhà, đường xung quanh.</p>`;
      if (S.vung && !S.vung.cat) {
        const wM = kc([S.vung.b[0], S.vung.b[1]], [S.vung.b[0], S.vung.b[3]]), hM = kc([S.vung.b[0], S.vung.b[1]], [S.vung.b[2], S.vung.b[1]]);
        h += `<p><b>Khung đang chọn:</b> ${fmt(wM, 0)} × ${fmt(hM, 0)} m <small>(kéo 4 góc để chỉnh, chưa quét nặng máy)</small></p>`;
        h += `<p style="display:flex;gap:6px;flex-wrap:wrap"><button class="chinh" id="b-xac-nhan-cat">✓ Xác nhận cắt vùng</button><button id="b-cat-vung">✂ Kéo lại</button><button id="b-bo-cat">✕ Hủy khung</button></p>`;
      } else if (S.vung && S.vung.cat) {
        const wM = kc([S.vung.b[0], S.vung.b[1]], [S.vung.b[0], S.vung.b[3]]), hM = kc([S.vung.b[0], S.vung.b[1]], [S.vung.b[2], S.vung.b[1]]);
        h += `<p style="display:flex;gap:6px;flex-wrap:wrap"><button id="b-cat-vung">✂ Cắt lại</button><button id="b-quet-lai" title="Quét lại đường giao thông và khối nhà xung quanh từ OpenStreetMap">🔄 Quét lại nhà, đường</button><button id="b-bo-cat">Bỏ cắt (mở lại bản đồ)</button></p>`;
        h += `<p>Vùng ${fmt(wM, 0)} × ${fmt(hM, 0)} m · ${S.quet ? `${S.quet.nha.length} nhà · ${(S.quet.ways || []).length} đường` : "chưa lấy được nhà, đường"}${S.anh_vung ? " · đã cắt thành ảnh" : ""}${S.lop.nen_map === false ? " · đã cất bản đồ nền" : ""}</p><p><button class="chinh" id="b-sang-2">Sang bước 2 ▶</button></p>`;
        if (S.quet) h += `<p style="display:flex;gap:6px;flex-wrap:wrap"><button id="b-mau" title="Tự đặt cháy, lối vào và xe theo đúng nhà, đường đã quét">🎬 Dựng mẫu theo vùng</button><button id="b-lam-net" title="Tăng nét ảnh vùng cắt (2× hoặc AI)">✨ Làm nét ảnh 2× / AI</button></p>`;
      } else {
        h += `<p style="display:flex;gap:6px;flex-wrap:wrap"><button class="chinh" id="b-cat-vung">✂ Chọn khung cắt vùng</button></p>`;
      }
    } else if (S.buoc === 4) {
      h += tieuDe("Diễn biến & số liệu") + bangTong(buocT());
    } else if (S.buoc === 2) {
      // Bước 2: phân mục rõ ràng — Hạ tầng (ha_tang), Hiện trường (ht), Lực lượng cơ sở (cs)
      const mucCS = S.muc2 === "cs";
      const mucHT = S.muc2 === "ha_tang";
      h += tieuDe(mucHT ? "Hạ tầng & đường đi" : (mucCS ? "Lực lượng cơ sở" : "Hiện trường & việc cần xử lý"));
      const O2 = { chay: "dam_chay", chay_vung: "dam_chay", duong_bang: "tuong_rao", duong_tay: "duong_tay", nan_nhan: "cuu_nan", cong: "cong", xp: "huong_xe_vao", rao: "tuong_rao", vat_can: "vat_can", tru: "tru_nuoc", nuoc: "nguon_nuoc", mat_nuoc: "nguon_nuoc", thuyen: "thuyen", day_thuyen: "ca_no", cau_dao: "cau_dao", "tb:hong_vach_tuong": "hong_vach_tuong", "tb:binh_bot": "binh_bot", "tb:binh_co2": "binh_co2", "nguoi:co_so": "co_so", "xe:tohatsu_vc72as": "tohatsu_vc72as", "tb:may_bom_noi": "may_bom_noi", "tb:thang_3": "thang_3", "tb:den_chieu_sang": "den_chieu_sang", "tb:cang": "cang", "tb:day_cuu_nan": "day_cuu_nan", "tb:coc_canh_gioi": "coc_canh_gioi", "tb:kim_cat_thuy_luc": "kim_cat_thuy_luc", "tb:may_cua_xich": "may_cua_xich" };
      const BUNG2 = { chay: "chay2", vat_can: "vat_can2", cau_dao: "cau_dao2" };
      const o2 = (key, src, ten, phu) => `<div class="o-mon${cheDo === key || cheDo.startsWith(key + ":") ? " dang" : ""}" draggable="true" data-mon="${key}" ${BUNG2[key] ? `data-nhom-mo="${BUNG2[key]}"` : ""} title="Kéo thả vào bản đồ, hoặc bấm rồi bấm đúng chỗ${BUNG2[key] ? "; rê chuột để chọn loại" : ""}">${imgO(O2[key] || key, src)}<b>${ten}</b><small>${phu}</small></div>`;
      const soHongVT = (S.thiet_bi || []).filter(t => t.ma === "hong_vach_tuong").length;
      const soBinhBot = (S.thiet_bi || []).filter(t => t.ma === "binh_bot").length;
      const soBinhCO2 = (S.thiet_bi || []).filter(t => t.ma === "binh_co2").length;
      const soCoSo = (S.nguoi || []).filter(n => n.loai === "co_so").length;
      const soNNCan = (S.cuu_nan || []).filter(c => !c.duoi_nuoc).length;
      const soNNNuoc = (S.cuu_nan || []).filter(c => c.duoi_nuoc).length;
      const oNNNuoc = `<div class="o-mon${cheDo === "nan_nhan_nuoc" ? " dang" : ""}" draggable="true" data-mon="nan_nhan_nuoc" title="Kéo thả nạn nhân đuối nước (nhảy cầu, tắm sông, lật đò…) vào bản đồ"><img src="hinh/o2d/nan_nhan_duoi_nuoc.svg?v=0421m" alt=""><b>Nạn nhân đuối nước</b><small>${soNNNuoc ? `${soNNNuoc} người · thả thêm` : "nhảy cầu, sông hồ…"}</small></div>`;
      const oChayVung = `<div class="o-mon${cheDo === "chay_vung" ? " dang" : ""}" data-mon="chay_vung" title="Bấm từng điểm khoanh vùng cháy rừng / cháy diện rộng (Enter để khép kín)"><img src="hinh/o2d/chay_vung.svg?v=0422h" alt=""><b>🌲 Cháy vùng</b><small>${(S.chay_vung || []).length ? `${S.chay_vung.length} vùng · kéo sửa mép` : "cháy rừng, bãi rộng"}</small></div>`;
      const oDuongBang = `<div class="o-mon${cheDo === "duong_bang" ? " dang" : ""}" data-mon="duong_bang" title="Bấm từng điểm vẽ dải ngăn cháy / đường băng cản lửa (Enter để xong)"><img src="hinh/o2d/duong_bang.svg?v=0422i" alt=""><b>🪓 Dải ngăn cháy</b><small>${(S.duong_bang || []).length ? `${S.duong_bang.length} tuyến · kéo sửa` : "băng trắng / phun ẩm"}</small></div>`;
      const oDuongTay = `<div class="o-mon${cheDo === "duong_tay" ? " dang" : ""}" data-mon="duong_tay" title="Bấm từng điểm vẽ đường đi cho xe chữa cháy (Enter hoặc bấm đúp để xong)"><img src="hinh/o2d/duong_tay.svg?v=0422u" alt=""><b>🛣 Vẽ đường đi</b><small>${(S.duong_tay || []).length ? `${S.duong_tay.length} tuyến · kéo sửa` : "tích hợp mạng đường"}</small></div>`;
      if (mucHT) {
        h += `<h3>Đường đi & lối vào</h3><div class="o-lon">${oDuongTay}${o2("rao", "hinh/icon/lop_vung.png", "🧱 Tường rào", (S.rao || []).length ? `${S.rao.length} đoạn · vẽ thêm` : "tự nhận theo OSM")}${o2("cong", "hinh/icon/dat_cong.png", "🚪 Cổng vào", S.cong.length ? `${S.cong.length} cổng · chỉnh rộng` : "cổng khu vực")}${o2("xp", "hinh/icon/huong_xe_vao.png", "🚩 Hướng xe vào", S.xuat_phat ? `${dsXP().length} điểm · thả thêm` : "tự lấy gần nhất")}</div>`;
        h += `<h3>Mặt nước, nguồn nước & dải ngăn cháy</h3><div class="o-lon">${o2("mat_nuoc", "hinh/o2d/nguon_nuoc.svg", "🟦 Mặt nước", (S.nuoc_tay || []).length ? `${S.nuoc_tay.length} vùng · kéo sửa mép` : "vẽ / sửa mép sông hồ")}${oDuongBang}${o2("tru", "hinh/thiet_bi/tru_nuoc.png", "💧 Trụ nước", truNuoc().length ? `${truNuoc().length} trụ` : "đặt trụ nước")}${o2("nuoc", "hinh/o2d/nguon_nuoc.svg", "🌊 Ao / Hồ / Sông", nguonNuocMo().length ? `${nguonNuocMo().length} điểm hút` : "tự bám mép nước ≤ 8 m")}</div>`;
        if ((S.duong_tay || []).length) {
          h += `<h3>Đường đi đã vẽ (${S.duong_tay.length})</h3><ul class="dsx">${S.duong_tay.map(dt => `<li data-chon-loai="duong_tay" data-chon-id="${dt.id}" class="${dangChon("duong_tay", dt.id) ? "chon" : ""}"><div class="dong1">🛣 ${esc(dt.ten || "Đường vẽ tay")} <small>(rộng ${fmt(+dt.rong_m || 6, 1)} m · ${fmt(dai(dt.diem || []), 0)} m)</small></div></li>`).join("")}</ul>`;
        }
      }
      if (!mucCS && !mucHT) h += `<h3>Việc cần xử lý</h3><div class="o-lon">${o2("chay", "hinh/hieu_ung/lua_1.png", "🔥 Đám cháy", S.chay ? `${dsDam().length} điểm · thả thêm` : "bấm hoặc kéo thả")}${oChayVung}${o2("nan_nhan", "hinh/nguoi/nan_nhan.png", "🧑 Nạn nhân", soNNCan ? `${soNNCan} người · đặt thêm` : "nạn nhân trên cạn")}${oNNNuoc}${o2("vat_can", "hinh/icon/xoa.png", "🚧 Vật cản", (S.vat_can || []).length ? `${S.vat_can.length} cái · chắn lối` : "xe lật, cửa cuốn…")}${o2("cau_dao", "hinh/o/cau_dao.png", "⚡ Cầu dao / gas", (S.cau_dao || []).length ? `${S.cau_dao.length} cái` : loaiCatCan() ? "⚠ thiếu cầu dao/gas!" : "tủ điện, van gas")}</div>`;
      if (!mucCS && !mucHT) h += `<h3>Rào, cổng, nguồn nước & hướng vào</h3><div class="o-lon">${oDuongTay}${o2("rao", "hinh/icon/lop_vung.png", "🧱 Tường rào", (S.rao || []).length ? `${S.rao.length} đoạn · vẽ thêm` : "tự nhận theo OSM")}${oDuongBang}${o2("cong", "hinh/icon/dat_cong.png", "🚪 Cổng vào", S.cong.length ? `${S.cong.length} cổng · chỉnh rộng` : "cổng khu vực")}${o2("xp", "hinh/icon/huong_xe_vao.png", "🚩 Hướng xe vào", S.xuat_phat ? `${dsXP().length} điểm · thả thêm` : "tự lấy gần nhất")}${o2("tru", "hinh/thiet_bi/tru_nuoc.png", "💧 Trụ nước", truNuoc().length ? `${truNuoc().length} trụ` : "đặt trụ nước")}${o2("nuoc", "hinh/o2d/nguon_nuoc.svg", "🌊 Ao / Hồ / Sông", nguonNuocMo().length ? `${nguonNuocMo().length} điểm hút` : "tự bám mép nước ≤ 8 m")}${o2("mat_nuoc", "hinh/o2d/nguon_nuoc.svg", "🟦 Mặt nước", (S.nuoc_tay || []).length ? `${S.nuoc_tay.length} vùng · kéo sửa mép` : "vẽ / sửa mép sông hồ")}${o2("thuyen", "hinh/xe/thuyen_khach.png", "🚤 Thuyền / ghe", (S.thuyen || []).length ? `${S.thuyen.length} chiếc đang neo` : "thả thuyền neo trên sông")}</div>`;
      // 0419r (ní): trong LL cơ sở bày thẳng tất cả món ra 1 bảng (không bung tầng 3 nữa!)
      if (mucCS) h += `<h3>Phương tiện & người tại chỗ</h3><div class="o-lon">${o2("nguoi:co_so", "hinh/o/co_so.png", "👷 PCCC cơ sở", soCoSo ? `${soCoSo} tổ · dập ban đầu` : "rải vòi / phun bình")}${o2("tb:hong_vach_tuong", "hinh/o/hong_vach_tuong.png", "🚒 Họng vách tường", soHongVT ? `${soHongVT} tủ · cơ sở rải vòi` : "tủ vòi D50 tại chỗ")}${o2("tb:binh_bot", "hinh/o/binh_bot.png", "🧯 Bình bột", soBinhBot ? `${soBinhBot} bình` : "cháy rắn · lỏng · khí")}${o2("tb:binh_co2", "hinh/o/binh_co2.png", "🧯 Bình CO2", soBinhCO2 ? `${soBinhCO2} bình` : "cháy điện · thiết bị")}${o2("xe:tohatsu_vc72as", "hinh/xe/tohatsu_vc72as.png", "⛽ Bơm khiêng tay", "Tohatsu VC72AS")}${o2("tb:may_bom_noi", "hinh/thiet_bi/may_bom_noi.png", "⛽ Máy bơm nổi", "hút ao hồ · cấp nước")}<div class="o-mon${cheDo === "kho" ? " dang" : ""}" draggable="true" data-mon="kho" title="Kéo thả tạo kho / bãi tập kết trang bị tại chỗ">${imgO("thiet_bi", "hinh/thiet_bi/cuon_voi.png")}<b>📦 Kho trang bị</b><small>${(S.kho || []).length ? (S.kho.length + " kho") : "bãi tập kết"}</small></div></div>`
        + `<h3>Dụng cụ tại chỗ</h3><div class="o-lon">${o2("tb:thang_3", "hinh/thiet_bi/thang_3.png", "Thang ba", "trang bị cơ sở")}${o2("tb:den_chieu_sang", "hinh/thiet_bi/den_chieu_sang.png", "Đèn chiếu sáng", "trang bị cơ sở")}${o2("tb:cang", "hinh/thiet_bi/cang.png", "Cáng cứu thương", "trang bị cơ sở")}${o2("tb:day_cuu_nan", "hinh/thiet_bi/day_cuu_nan.png", "Dây cứu nạn", "trang bị cơ sở")}${o2("tb:coc_canh_gioi", "hinh/thiet_bi/coc_canh_gioi.png", "Cọc cảnh giới", "trang bị cơ sở")}${o2("tb:kim_cat_thuy_luc", "hinh/thiet_bi/kim_cat_thuy_luc.png", "Kìm cắt thủy lực", "trang bị cơ sở")}${o2("tb:may_cua_xich", "hinh/thiet_bi/may_cua_xich.png", "Máy cưa xích", "trang bị cơ sở")}</div>`;
      if (!mucCS && S.cong.length) {
        h += `<h3>Cổng vào khu vực</h3><ul class="dsx">${S.cong.map(c => `<li data-chon-loai="cong" data-chon-id="${c.id}" class="${dangChon("cong", c.id) ? "chon" : ""}"><div class="dong1">🚪 ${esc(c.ten)} <small>(rộng ${fmt(+c.rong || H_CONG)} m)</small></div></li>`).join("")}</ul>`;
      }
      if (S.chay || (S.chay_vung && S.chay_vung.length) || (S.cuu_nan && S.cuu_nan.length)) h += '<div class="ben-sticky-cuoi"><button class="chinh" id="b-sang-3" style="width:100%">Sang lực lượng chiến đấu ▶</button></div>';
    } else if (S.buoc === 3) {
      const b3 = "3a";
      h += tieuDe("Lực lượng chiến đấu");
      const oTo = (key, oTen, src, ten, phu, extra) => `<div ${extra || ""}class="o-mon${cheDo === key ? " dang" : ""}" draggable="true" data-mon="${key}" title="Kéo thả vào bản đồ, hoặc bấm rồi bấm đúng chỗ">${imgO(oTen, src)}<b>${esc(ten)}</b>${phu ? `<small>${esc(phu)}</small>` : ""}</div>`;
      const coDo = S.xe.length || S.nguoi.length || S.thiet_bi.length || (S.kho && S.kho.length);
      if (b3 === "3a") {
        h += `<h3>Xe & Phương tiện</h3><div class="o-lon">`
          + NHOM_XE.map((g, k) => oTo(g.mau[0].key, g.oTen, g.mau[0].src, g.t, g.mau.length > 1 ? `${g.mau.length} mẫu · rê để chọn` : g.phu, `data-nhom-xe="${k}" `)).join("") + `</div>`;
        h += `<h3>Đơn vị chiến đấu dưới nước</h3><div class="o-lon">`
          + NHOM_DUOI_NUOC.map(m => oTo(m.key, m.oTen, m.src, m.t, m.phu)).join("") + `</div>`;
        h += `<h3>Đơn vị chiến đấu di động</h3><div class="o-lon">`
          + NHOM_DI_DONG.map(m => oTo(m.key, m.oTen, m.src, m.t, m.phu)).join("") + `</div>`;
        h += `<h3>Lực lượng phối hợp & Thiết bị</h3><div class="o-lon">`
          + oTo("tb:nguoi/y_te", "phoi_hop", "hinh/nguoi/y_te.png", "Phối hợp", "115 · CSGT · BP · KL", `data-nhom-mo="phoi_hop" `)
          + oTo("tb:thiet_bi/cuon_voi", "thiet_bi", "hinh/thiet_bi/cuon_voi.png", "Thiết bị lẻ", "rê để chọn tất cả", `data-nhom-mo="thiet_bi" `)
          + `</div>`;
        h += `<h3>Thứ tự xe vào (tất cả xe)</h3>`;
        const dsTatCaXe = dsXeTheoThuTu();
        if (!dsTatCaXe.length) h += '<p class="goi-y">Thả xe vào bản đồ — xe chưa tự bày đội hình cho tới khi bạn giao việc ở 3b hoặc bấm Tự giao việc.</p>';
        h += `<ul class="dsx">${dsTatCaXe.map((it, i) => {
          const obj = it.obj, laXe = it.loai === "xe";
          const ten = laXe ? tenNgan(mauXe(obj.mau)) : tenNganXeViec("tb", obj.id);
          const soV = viecCuaXe(it.loai, obj.id).length + (!laXe && obj.tru_id != null ? 1 : 0) + (!laXe && Array.isArray(obj.cap_cho) ? obj.cap_cho.length : 0);
          const d2 = obj.loi ? `<span class="canh">${esc(obj.loi)}</span>` : `tới phút ${fmt(obj.t_den != null ? obj.t_den : 0)}${soV ? ` · ${soV} việc` : (obj.ma === "xe_chi_huy" ? " · chỉ huy hiện trường" : " · chờ việc")}`;
          const dangC = laXe ? (cumXe() === obj.id) : dangChon("tb", obj.id);
          const kKey = `${it.loai}:${obj.id}`;
          return `<li data-chon-loai="${it.loai}" data-chon-id="${obj.id}" class="${dangC ? "chon" : ""}">
            <div class="dong1"><span class="so-tt">${i + 1}</span> ${esc(ten)}<span class="nut-nho"><button data-len="${kKey}" title="Vào sớm hơn">↑</button><button data-xuong="${kKey}" title="Vào muộn hơn">↓</button></span></div>
            <div class="dong2">${d2}</div></li>`;
        }).join("")}</ul>`;
        if ((S.viec_giao || []).length) h += `<hr class="ngan-nguy-hiem"><p><button type="button" class="nut-nguy-hiem" style="width:100%" data-xoa-het-viec="1">↺ Bỏ hết việc đã giao</button></p>`;
      } else if (b3 === "3b") {
        const dsV = dsViecCanXuLy();
        const dsXeHT = (S.thiet_bi || []).filter(t => t.nhom === "xe");
        h += `<hr class="ngan-nguy-hiem"><div style="display:flex;gap:6px;margin-bottom:8px"><button type="button" class="nut-nguy-hiem" style="flex:1" data-xoa-het-viec="1" title="Xóa hết việc đã giao để giao lại">↺ Bỏ hết việc đã giao</button></div>`;
        const _nc = window.AppModules.nutChon;
        h += `<h3>1. Chọn xe cần giao việc</h3><div class="chip-tb">`
          + S.xe.map((x, i) => {
            const on = xeDangGiao && xeDangGiao.loai_xe === "xe" && xeDangGiao.xe_id === x.id;
            return _nc({ attrs: `data-chon-xe-giao="xe:${x.id}"`, dang: on, ma: x.mau, icon: "🚒", label: `Xe ${i + 1} (${viecCuaXe("xe", x.id).length})` });
          }).join("")
          + dsXeHT.map(t => {
            const on = xeDangGiao && xeDangGiao.loai_xe === "tb" && xeDangGiao.xe_id === t.id;
            return _nc({ attrs: `data-chon-xe-giao="tb:${t.id}"`, dang: on, ma: t.ma, icon: "🚐", label: `${tenNganXeViec("tb", t.id)} (${viecCuaXe("tb", t.id).length})` });
          }).join("")
          + `</div>`;
        if (xeDangGiao) h += `<p style="background:#eff6ff;color:#1d4ed8;padding:6px 8px;border-radius:7px;font-size:12px;margin:6px 0">👉 Đang chọn <b>${esc(tenNganXeViec(xeDangGiao.loai_xe, xeDangGiao.xe_id))}</b> — bấm vào một việc bên dưới (hoặc trên bản đồ) để giao!</p>`;
        h += `<h3>2. Bấm vào việc để giao (${dsV.length} việc)</h3>`;
        if (!dsV.length) h += `<p class="goi-y">Chưa có việc nào — quay lại Bước 2 để thả đám cháy, nạn nhân, vật cản hoặc cầu dao.</p>`;
        else h += dsV.map(v => {
          const dsG = xeNhanCuaViec(v.loai, v.id);
          const tag = dsG.length ? `<span class="tag-nhan">${esc(dsG.map(g => tenNganXeViec(g.loai_xe, g.xe_id)).join(", "))}</span>` : `<span class="tag-chua">chưa ai nhận</span>`;
          return `<div class="ds-viec-item" data-giao-viec-item="${v.loai}:${v.id}"><span>${v.icon} <b>${esc(v.ten)}</b></span>${tag}</div>`;
        }).join("");
        h += `<p class="goi-y">Bấm vào mũi tên trên bản đồ để bỏ việc. Một xe nhận được nhiều việc (giao thêm đám cháy 2 để mở lăng thứ 2).</p>`;
        h += `<p><button type="button" data-b3-con="3c">Tùy chọn: 3c. Chỉnh người ▶</button></p>`;
      } else {
        // 3c. Chỉnh người (L4: ô hình người, không dùng chip chữ!)
        h += `<h3>3c. Chỉnh từng người (bấm ô hình để đổi việc)</h3>`;
        const dsXeHT = (S.thiet_bi || []).filter(t => t.nhom === "xe");
        if (!S.xe.length && !dsXeHT.length) {
          h += `<p class="goi-y">Chưa có xe nào. Quay lại <b>3a</b> để thả xe trước.</p>`;
        } else {
          S.xe.forEach((x, i) => {
            const m = mauXe(x.mau), kipHien = x.kip != null ? +x.kip : (m.khieng_tay ? 2 : 6);
            const dsKip = kipMacDinhXeCC(x, kipHien);
            h += `<div class="ds-giao-muc"><b>🚒 Xe ${i + 1}: ${esc(tenNgan(m))}</b><small>${dsKip.length} người</small></div><div class="luoi-the ba">`
              + dsKip.map(n => {
                const cd = (x.chi_dinh || {})[n.so];
                const vTxt = cd && cd.length ? cd.map(q => q.nhan || VIEC[q.viec] || q.viec).join(" → ") : n.viec;
                return oNho(`data-b3-giao="xe:${x.id}:${n.so}"`, anh(`hinh/nguoi/${HINH_VAI[n.vai] || "chien_si"}.png`, "hinh/nguoi/chien_si.png"), TEN_VAI[n.vai] || ("Số " + n.so), esc(vTxt), "nguoi");
              }).join("") + `</div>`;
          });
          dsXeHT.forEach(t => {
            const kipK = kipXeKhac(t);
            h += `<div class="ds-giao-muc"><b>🚐 ${esc(tenNganXeViec("tb", t.id))}</b><small>${kipK.length} người</small></div><div class="luoi-the ba">`
              + kipK.map(k => {
                const cd = (t.chi_dinh || {})[k.so];
                const vTxt = cd && cd.length ? cd.map(q => q.nhan || VIEC[q.viec] || q.viec).join(" → ") : k.viec;
                const hinhK = HINH_VAI[k.vai] || (k.vai === "y_te" ? "y_te" : k.vai === "csgt" ? "csgt" : k.vai === "dien_luc" ? "dien_luc" : "chien_si");
                return oNho(`data-b3-giao="tb:${t.id}:${k.so}"`, anh(`hinh/nguoi/${hinhK}.png`, "hinh/nguoi/chien_si.png"), `${k.so}. ${k.vai}`, esc(vTxt), "nguoi");
              }).join("") + `</div>`;
          });
        }
      }
    } else {
      if (S.tab === "chay") {
        h += `<div class="luoi">${mon("chay", "🔥", S.chay ? "Dời điểm cháy" : "Đặt điểm cháy")}${mon("cong", "🚪", "Đặt cổng vào", "Bấm vào cổng của cơ sở. Xe sẽ vào qua cổng này.")}</div>`;
        if (S.chay) {
          h += `<h3>Đám cháy</h3><div class="dong"><label>Loại cơ sở</label>${chon(D.co_so.map(x => [x.ma, x.ten]), S.chay.co_so, 'data-k="chay.co_so"')}</div>
            <h3>Hình dạng</h3>${oHinhDang("0", S.chay.goc)}
            <p class="goi-y">Bấm vào 🔥 trên bản đồ để chỉnh tốc độ lan, cường độ phun.</p>`;
        } else h += '<p class="goi-y">Bấm "Đặt điểm cháy" rồi bấm vào chỗ phát sinh cháy.</p>';
        h += `<h3>Cổng vào cơ sở</h3>`;
        h += S.cong.length ? `<ul class="dsx">${S.cong.map((c, i) => `<li data-chon-loai="cong" data-chon-id="${c.id}" class="${dangChon("cong", c.id) ? "chon" : ""}"><div class="dong1">🚪 ${esc(c.ten)}<span class="nut-nho"><button data-xoa-cong="${c.id}" title="Xóa">✕</button></span></div></li>`).join("")}</ul>`
          : '<p class="goi-y">Chưa có cổng. Không đặt cổng thì xe vào theo đường gần nhất.</p>';
        if (S.chay) h += '<p><button id="b-sang-3">Sang bước 3: xe ▶</button></p>';
      } else if (S.tab === "xe") {
        h += `<div class="luoi">${mon("xp", "🚩", S.xuat_phat ? "Dời điểm xuất phát" : "Đặt điểm xuất phát", "Bấm vào chỗ xe xuất phát (đội, hoặc đầu đường xe vào khu này)")}</div>`;
        if (!S.xuat_phat) h += '<p class="goi-y">Đặt điểm xuất phát trước: đội PCCC, hoặc đầu đường lớn xe vào khu vực.</p>';
        h += `<h3>Thêm xe (theo thứ tự vào)</h3><div class="luoi">${xeChay.map(x => `<div class="mon" data-them-xe="${x.ma}" title="${esc(x.ten)} · rộng ${fmt(x.rong_mm / 1000, 2)} m"><b>🚒</b>${esc(tenNgan(x))}</div>`).join("")}</div>`;
        h += `<h3>Thứ tự xe vào</h3>`;
        if (!S.xe.length) h += '<p class="goi-y">Bấm một loại xe ở trên để thêm. Xe tự chạy từ điểm xuất phát, qua cổng, tới chỗ đỗ gần lửa nhất mà xe vào được, rồi tự kéo vòi.</p>';
        h += `<ul class="dsx">${S.xe.map((x, i) => {
          const m = mauXe(x.mau), het = KQ && KQ.mp && KQ.mp.hetNuoc[x.id];
          const d2 = x.loi ? `<span class="canh">${esc(x.loi)}</span>` : (x.tu_dong ? `tới phút ${fmt(x.t_den)} · đỗ cách lửa ${fmt(x.L_voi, 0)} m${het != null ? ` · <span class="canh">hết nước ${fmt(het)}'</span>` : ""}` : `đặt tay · tới phút ${fmt(x.t_den)}`);
          return `<li data-chon-loai="xe" data-chon-id="${x.id}" class="${cumXe() === x.id ? "chon" : ""}">
            <div class="dong1"><span class="so-tt">${i + 1}</span> ${esc(tenNgan(m))}<span class="nut-nho"><button data-len="${x.id}" title="Vào sớm hơn">↑</button><button data-xuong="${x.id}" title="Vào muộn hơn">↓</button></span></div>
            <div class="dong2">${d2}</div>
            ${!m.khieng_tay && S.cong.length ? `<div class="dong2">Vào qua ${chon([["", "cổng gần lửa nhất"]].concat(S.cong.map(c => [c.id, c.ten])), x.cong == null ? "" : x.cong, `data-xe-cong="${x.id}"`)}</div>` : ""}
          </li>`;
        }).join("")}</ul>`;
        h += `<h3>Cách bày</h3><label><input type="checkbox" id="b-tu-do" ${S.tu_do ? "checked" : ""}> Xe mới thêm tự tìm chỗ đỗ, tự kéo vòi</label>
          <div class="dong"><label>Đỗ cách lửa ≥</label><span><input type="number" id="b-cach-lua" min="0" step="1" value="${S.cach_lua}"> m${GD(H.do_xe_cach_lua.ghi_chu)}</span></div>
          <p class="goi-y">Phút tới = ${ab("1,5 phút xuất xe", nguon("tt37", 8, H.t_xuat_xe.ten))} + quãng đường ÷ ${H.toc_do_xe.gia_tri} km/h ${GD(H.toc_do_xe.ghi_chu)} + ${H.gian_cach_xe.gia_tri} phút mỗi xe sau ${GD()}. Xe đỗ trước chắn đường hẹp dưới ${H.w_tranh.gia_tri} m ${GD(H.w_tranh.ghi_chu)}.</p>`;
        if (S.xe.length) h += '<p><button id="b-sang-4">Sang bước 4: chạy ▶</button></p>';
      } else {
        h += `<p class="goi-y">Máy bơm khiêng tay ở trên xe: bấm vào xe chữa cháy → "Hạ máy bơm".</p>`;
        h += '<p class="goi-y">Xe cứu thương, CSGT, điện lực, xe cẩu… chờ số liệu Anti vòng 7.</p>';
        h += `<h3>Lực lượng</h3><div class="luoi">${Object.entries(NGUOI).map(([k, v]) => mon("nguoi:" + k, v.hinh, `${v.ten} (${v.so})`)).join("")}</div>`;
        h += '<p class="goi-y">Đặt gần xe nào thì tính vào lực lượng của xe đó.</p>';
      }
    }
    el.innerHTML = h; gonChu(el);
    if ($("#b-tim")) { $("#b-tim").value = diaChiTim; ganTimGoiY($("#b-tim"), $("#b-tim-goi-y"), true); }
  }
  $("#ben").addEventListener("click", e => {
    const t = e.target, d = t.closest("[data-mon]"), li = t.closest("[data-chon-loai]");
    if (t.closest("[data-thu]")) { S.ben_gon = !S.ben_gon; veBen(); veBuoc(); luuTam(); return; }
    const b3c = t.closest("[data-b3-con]");
    if (b3c) { S.buoc3_con = b3c.dataset.b3Con; xeDangGiao = null; datCheDo("chon"); veBen(); return; }
    const tv = t.closest("[data-toi-viec]");
    if (tv) {
      const [lo, idStr] = tv.dataset.toiViec.split(":"), v = dsViecCanXuLy().find(q => q.loai === lo && String(q.id) === idStr);
      if (v) { map.panTo(v.p); chonMon(lo === "chay" ? (idStr === "0" ? "chay" : "chay_them") : (lo === "nan_nhan" ? "cuu_nan" : lo), +idStr, false, false, true); }
      return;
    }
    if (t.closest("[data-tu-giao-viec]")) { tuGiaoViec(); return; }
    if (t.closest("[data-xoa-het-viec]")) {
      const nViec = (S.viec_giao || []).length;
      if (!confirm(`Bỏ hết ${nViec} việc đã giao?`)) return;
      S.viec_giao = []; S.tuyen = [];
      (S.cuu_nan || []).forEach(c => { c.xe = null; c.tb_cuu = null; c.nguoi = []; });
      (S.vat_can || []).forEach(v => { v.xu_ly = null; });
      (S.cong || []).forEach(c => { c.xu_ly = null; });
      (S.nguoi || []).forEach(n => { if (Array.isArray(n.viec_cs)) n.viec_cs = []; });
      (S.thiet_bi || []).forEach(tb => { if (Array.isArray(tb.cap_cho)) tb.cap_cho = []; tb.tru_id = null; tb.voi_tru = null; tb.dieu_dong_tu = null; tb.xe_cap_id = null; });
      S.xe.forEach(x => { if (x.nguon === "tru" || String(x.nguon).startsWith("bon:") || String(x.nguon).startsWith("tram:")) x.nguon = "tec"; x.tru_id = null; x.thu_tu = []; x.bay_dh = null; });
      if (S.chon && (S.chon.loai === "viec_giao" || S.chon.loai === "tuyen" || S.chon.loai === "voi_tru" || S.chon.loai === "voi_cap" || S.chon.loai === "viec_cs")) S.chon = null;
      bayXe(); doi(); nhac("Đã bỏ hết việc đã giao.", 3000); return;
    }
    const cxg = t.closest("[data-chon-xe-giao]");
    if (cxg) { const [lo, id_] = cxg.dataset.chonXeGiao.split(":"); xeDangGiao = { loai_xe: lo, xe_id: +id_ }; veBen(); return; }
    const gvi = t.closest("[data-giao-viec-item]");
    if (gvi) {
      const [loV, idV] = gvi.dataset.giaoViecItem.split(":");
      if (xeDangGiao) {
        if (giaoViecChoXe(xeDangGiao.loai_xe, xeDangGiao.xe_id, loV, +idV, true)) { bayXe(); doi(); }
      } else {
        const loMap = loV === "chay" ? (+idV === 0 ? "chay" : "chay_them") : (loV === "nan_nhan" ? "cuu_nan" : loV);
        xuLyBamViec(loMap, +idV);
      }
      return;
    }
    const b3g = t.closest("[data-b3-giao]");
    if (b3g) { const [lo, id_, so_] = b3g.dataset.b3Giao.split(":"); moChonViecBanDo(lo, +id_, so_ === "to" ? "to" : +so_, e); return; }
    const b3x = t.closest("[data-b3-xoa-cd]");
    if (b3x) { const [lo, id_, so_] = b3x.dataset.b3XoaCd.split(":"); const obj = lo === "xe" ? S.xe.find(v => v.id === +id_) : (S.thiet_bi || []).find(v => v.id === +id_); if (obj && obj.chi_dinh) { delete obj.chi_dinh[so_]; doi(); } return; }
    if (t.closest("[data-tab]")) { S.tab = t.closest("[data-tab]").dataset.tab; datCheDo("chon"); veBen(); return; }
    if (t.closest("[data-mo-xe]")) { S.tab = S.tab === "xe_mo" ? "" : "xe_mo"; datCheDo("chon"); veBen(); return; }
    if (t.id === "b-tha-auto") { thaAuto(); return; }
    if (t.id === "b-mau") { bayMauNhanh(); return; }
    if (d) { datCheDo(cheDo === d.dataset.mon ? "chon" : d.dataset.mon); return; }
    const tx = t.closest("[data-them-xe]");
    if (tx) { themXe(tx.dataset.themXe); return; }
    if (t.dataset.len || t.dataset.xuong) {
      const val = String(t.dataset.len || t.dataset.xuong);
      const ds = dsXeTheoThuTu();
      ds.forEach((it, idx) => { it.obj.thu_tu_vao = idx + 1; });
      const i = ds.findIndex(it => `${it.loai}:${it.obj.id}` === val || (it.loai === "xe" && String(it.obj.id) === val));
      const j = i + (t.dataset.len ? -1 : 1);
      if (i >= 0 && j >= 0 && j < ds.length) {
        const tmp = ds[i].obj.thu_tu_vao;
        ds[i].obj.thu_tu_vao = ds[j].obj.thu_tu_vao;
        ds[j].obj.thu_tu_vao = tmp;
        ds[i].obj.t_tay = false; ds[j].obj.t_tay = false;
        bayXe(); doi();
      }
      return;
    }
    if (t.dataset.xoaXe) { xoaMon("xe", +t.dataset.xoaXe); return; }
    if (t.dataset.xoaCong) { xoaMon("cong", +t.dataset.xoaCong); return; }
    if (t.tagName === "SELECT" || t.tagName === "INPUT") return;
    if (li) { chonMon(li.dataset.chonLoai, +li.dataset.chonId, true); return; }
    if (t.id === "b-xac-nhan-cat") { xacNhanCatVung(); return; }
    if (t.id === "b-cat-vung") { batDauCat(); return; }
    if (t.id === "b-quet-lai") { quet().then(() => { capNhatNenPC08(); veBen(); ve(); }); return; }
    if (t.id === "b-bo-cat") {
      if (S.vung && !S.vung.cat) S.vung = null;
      else if (S.vung) S.vung.cat = false;
      S.anh_vung = null; anhNetHienTai = null; S.lop.nen_map = true;
      khoaVung(); capNhatNenBanDo(); veLopNet(); veLop(); veVung(); veNen(); veBen(); luuTam(); return;
    }
    if (t.id === "b-lam-net") { lamNetVung(false); return; }
    if (t.id === "b-sang-2") sangBuoc(2);
    if (t.id === "b-sang-3") sangBuoc(3);
    if (t.id === "b-sang-4") sangBuoc(4);
    if (t.id === "b-ve-0") datT(0);
    if (t.id === "b-keo-nguoi") { S.lop.keo_nguoi = !S.lop.keo_nguoi; ve(); nhac(S.lop.keo_nguoi ? "✋ Kéo từng chiến sĩ trên bản đồ để chỉnh vị trí tại phút đang xem." : "Đã tắt chỉnh chỗ đứng người.", 3500); }
    if (t.id === "b-bat-dau-xem") { batDauXem(); return; }
  });
  $("#ben").addEventListener("change", e => {
    const el = e.target;
    if (el.id === "b-co-vung") { S.co_vung = +el.value; if (S.vung) { const c = [(S.vung.b[0] + S.vung.b[2]) / 2, (S.vung.b[1] + S.vung.b[3]) / 2]; datVung(c); } veBen(); luuTam(); }
    else if (el.id === "b-ti-le") { S.ti_le_cat = el.value; luuTam(); }
    else if (el.id === "b-loai-vung") { if (S.vung) S.vung.loai = el.value; luuTam(); }
    else if (el.id === "b-xe-xet") { S.xe_xet = el.value; veNen(); }
    else if (el.id === "b-tu-do") { S.tu_do = el.checked; luuTam(); }
    else if (el.id === "b-cach-lua") { S.cach_lua = Math.max(0, +el.value || 0); bayXe(); doi(); }
    else if (el.dataset.xeCong) { const x = S.xe.find(v => v.id === +el.dataset.xeCong); x.cong = el.value === "" ? null : +el.value; x.tu_dong = true; bayXe(); doi(); }
    else if (el.dataset.k) suaO(el);
  });

  let xeVuaTha = null;
  function danhDauXeVuaTha(loai, id) {
    xeVuaTha = { loai, id };
    anThe = false;
    S.chon = { loai, id };
    setTimeout(() => { if (xeVuaTha && xeVuaTha.loai === loai && xeVuaTha.id === id) { xeVuaTha = null; veThe(); } }, 5000);
  }
  function themXe(ma, sau) {
    const p = S.xuat_phat || [map.getCenter().lat, map.getCenter().lng];
    const x = { id: dem++, mau: ma, lat: p[0], lng: p[1], huong: 0, t_den: 5, nguon: "tec", tu_dong: S.tu_do && !mauXe(ma).khieng_tay, cong: null };
    if (sau != null) S.xe.splice(S.xe.findIndex(v => v.id === sau) + 1, 0, x); else S.xe.push(x);
    bayXe();
    danhDauXeVuaTha("xe", x.id);
    doi();
    nhac("Bấm vào mục tiêu trên bản đồ (lửa, nạn nhân, trụ, xe…) để bắt đầu công việc", 5000);
  }

  // ---------------- thẻ thông số (hiện khi bấm vào món) ----------------
  function bangXeXem(x, b) {
    // Giao diện riêng cho chế độ xem (chỉ đọc, gọn, cập nhật tại chỗ không mất cuộn)
    const m = mauXe(x.mau), tt = KQ.tuyen.filter(t => t.goc.xe === x.id), Qx = tt.reduce((s, t) => s + t.Q, 0), het = KQ.mp && KQ.mp.hetNuoc[x.id];
    const so = S.xe.indexOf(x) + 1;
    const laBon = String(x.nguon || "").startsWith("bon:") || String(x.nguon || "").startsWith("tram:");
    const laTru = x.nguon === "tru";
    const conTec = m.tec_l && !laTru && b ? b.nuoc[x.id] : null;
    const tenNguon = laTru ? "trụ" : laBon ? (het != null ? "bồn · hết " + fmt(het) + "'" : "xe bồn") : (het != null ? "phút " + fmt(het) : "đủ 60'");
    const xeChu = m.khieng_tay && x.thuoc_xe != null ? S.xe.find(v => v.id === x.thuoc_xe) : null;
    const tieuDeXe = m.khieng_tay ? "Bơm khiêng tay" : tenNganXeViec("xe", x.id);
    const phuDeXe = m.khieng_tay ? (xeChu ? `Hạ từ Xe ${S.xe.indexOf(xeChu) + 1} · ${tenNgan(mauXe(xeChu.mau))}` : "Của cơ sở / nhà dân tại chỗ") : tenNgan(m);
    let h = `<div class="dau-xe">${anh(`hinh/o/${x.mau}.png`, `hinh/xe/${x.mau}.png`)}<div><h2>${esc(tieuDeXe)}<button class="dong-the" title="Đóng">✕</button></h2><div class="ten-xe">${esc(phuDeXe)}</div></div></div>`;
    h += `<div class="so-to">
      <div><small>Tới phút</small><b>${fmt(x.t_den)}</b></div>
      <div><small>Nước ra</small><b data-xem-q class="${Qx > m.bom_lpm / 60 ? "canh" : ""}">${fmt(Qx)}<i> l/s</i></b></div>
      <div><small>${m.tec_l && !laTru && !laBon ? "Hết téc" : "Nguồn"}</small><b data-xem-nguon class="${het != null ? "canh" : "on"}">${tenNguon}</b></div></div>`;
    if (conTec != null && m.tec_l) {
      const pct = Math.max(0, Math.min(100, conTec / m.tec_l * 100));
      h += `<div class="thanh-tec" title="Còn ${fmt(conTec, 0)} / ${fmt(m.tec_l, 0)} L"><span data-xem-tec-bar style="width:${pct}%"></span><em data-xem-tec-txt>Téc còn ${fmt(conTec, 0)} L</em></div>`;
    }
    const kh = KQ.keHoach && KQ.keHoach[x.id];
    const kipHien = x.kip != null ? +x.kip : (m.khieng_tay ? 4 : 6);
    const dsKip = (kh && kh.nguoi && kh.nguoi.length) ? kh.nguoi : kipMacDinhXeCC(x, kipHien);
    const ngLive = (canhCuoi && canhCuoi.nguoi) || [];
    h += `<h3 style="margin:8px 0 4px">Kíp người (${dsKip.length}) · <span data-xem-t>phút ${fmt(S.t)}</span></h3><div class="xem-kip-ds">`;
    dsKip.forEach(n => {
      const idN = x.id * 100 + n.so;
      const cur = ngLive.find(g => g.id === idN);
      const tenVai = n.vai === "chi_huy" ? "Chỉ huy" : n.vai === "lai_xe" ? "Lái xe" : `Số ${n.so - 2}`;
      const hinh = HINH_VAI[n.vai] || "chien_si";
      const lam = cur ? (cur.dang_lam || "trực chiến") : (S.t < +x.t_den ? "đang trên xe tới" : "chờ lệnh");
      const dang = cur && cur.dang_lam && !/chờ|trực/.test(cur.dang_lam);
      h += `<div class="xem-kip-dong" data-xem-ng="${idN}"><img src="hinh/nguoi/${hinh}.png" alt="" data-fb-an="1"><b>${tenVai}</b><span class="xem-kip-lam${dang ? " dang" : ""}">${esc(lam)}</span></div>`;
    });
    h += `</div>`;
    const dsTT = thuTuViecXe(x), dsV = dsViecCanXuLy();
    if (dsTT.length) {
      h += `<h3 style="margin:8px 0 4px">Nhiệm vụ đã giao</h3><div class="xem-viec-ds">` + dsTT.map((g, i) => {
        const v = dsV.find(q => q.loai === g.loai_viec && String(q.id) === String(g.viec_id));
        const ten = g.loai_viec === "chay" ? `Chữa cháy · ${v ? v.ten : "đám cháy"}` : g.loai_viec === "nan_nhan" ? `Cứu ${v ? v.ten.toLowerCase() : "nạn nhân"}` : (v ? v.ten : g.loai_viec);
        return `<div class="xem-viec-dong"><i>${i + 1}</i><span>${v ? v.icon : "•"} ${esc(ten)}</span></div>`;
      }).join("") + `</div>`;
    }
    return h;
  }
  function capNhatTheXem() {
    const el = $("#the"), c = S.chon;
    if (!el || el.hidden || !c || c.loai !== "xe" || S.buoc !== 4 || el.dataset.xemKey !== `xe:${c.id}`) return false;
    const x = S.xe.find(v => v.id === c.id); if (!x) return false;
    const m = mauXe(x.mau), b = buocT();
    const conTec = m.tec_l && x.nguon !== "tru" && b ? b.nuoc[x.id] : null;
    const bar = el.querySelector("[data-xem-tec-bar]"), txt = el.querySelector("[data-xem-tec-txt]"), tEl = el.querySelector("[data-xem-t]");
    if (tEl) tEl.textContent = "phút " + fmt(S.t);
    if (conTec != null && m.tec_l && bar && txt) {
      bar.style.width = Math.max(0, Math.min(100, conTec / m.tec_l * 100)) + "%";
      txt.textContent = `Téc còn ${fmt(conTec, 0)} L`;
    }
    const ngLive = (canhCuoi && canhCuoi.nguoi) || [];
    el.querySelectorAll("[data-xem-ng]").forEach(row => {
      const idN = +row.dataset.xemNg, cur = ngLive.find(g => g.id === idN);
      const sp = row.querySelector(".xem-kip-lam"); if (!sp) return;
      const lam = cur ? (cur.dang_lam || "trực chiến") : (S.t < +x.t_den ? "đang trên xe tới" : "chờ lệnh");
      if (sp.textContent !== lam) sp.textContent = lam;
      sp.classList.toggle("dang", !!(cur && cur.dang_lam && !/chờ|trực/.test(cur.dang_lam)));
    });
    return true;
  }
  let theChonCu = null;
  function veThe(chiCapNhat) {
    const c = S.chon, b = buocT(), el = $("#the");
    if (!c && chonNhieu.length > 0 && S.buoc !== 4 && !anThe) {
      const hCN = bangChonNhieu();
      const chanCN = `<div class="the-chan"><div class="the-chan-trai"><button type="button" data-cn-bo="1">Bỏ chọn</button></div><button type="button" data-cn-xoa-het="1" class="nut-nguy-hiem" title="Xóa tất cả đối tượng đang chọn (Delete)">🗑 Xóa tất cả (${chonNhieu.length})</button></div>`;
      el.innerHTML = `<div class="the-than">${hCN}</div>${chanCN}`;
      el.hidden = false; el.dataset.xemKey = ""; theChonCu = "chon_nhieu:" + chonNhieu.length;
      gonChu(el);
      return;
    }
    if (!c || anThe) { el.hidden = true; el.dataset.xemKey = ""; theChonCu = null; return; }
    // Khi đang chạy xem, cập nhật số liệu & hành động kíp tại chỗ — KHÔNG vẽ lại HTML để người dùng cuộn mượt
    if (chiCapNhat && S.buoc === 4 && capNhatTheXem()) return;
    let h = "";
    const cheDoXem = S.buoc === 4;
    if (c.loai === "xe" && S.xe.some(x => x.id === c.id)) {
      const xObj = S.xe.find(x => x.id === c.id);
      h = cheDoXem ? bangXeXem(xObj, b) : bangXe(xObj, b);
    }
    else if (c.loai === "tuyen" && KQ.tuyen.some(t => t.goc.id === c.id)) h = bangTuyen(KQ.tuyen.findIndex(t => t.goc.id === c.id), b);
    else if (c.loai === "chay" && S.chay) h = bangChay(b);
    else if (c.loai === "vat_can" && S.vat_can.some(v => v.id === c.id)) h = bangVatCan(S.vat_can.find(v => v.id === c.id));
    else if (c.loai === "rao" && S.rao.some(r => r.id === c.id)) h = bangRao(S.rao.find(r => r.id === c.id));
    else if (c.loai === "nuoc_tay" && (S.nuoc_tay || []).some(n => n.id === c.id)) h = bangNuocTay(S.nuoc_tay.find(n => n.id === c.id));
    else if (c.loai === "chay_vung" && (S.chay_vung || []).some(v => v.id === c.id)) h = bangChayVung(S.chay_vung.find(v => v.id === c.id));
    else if (c.loai === "duong_bang" && (S.duong_bang || []).some(db => db.id === c.id)) h = bangDuongBang(S.duong_bang.find(db => db.id === c.id));
    else if (c.loai === "duong_tay" && (S.duong_tay || []).some(dt => dt.id === c.id)) h = bangDuongTay(S.duong_tay.find(dt => dt.id === c.id));
    else if (c.loai === "thuyen" && (S.thuyen || []).some(th => th.id === c.id)) h = bangThuyen(S.thuyen.find(th => th.id === c.id));
    else if (c.loai === "chay_them" && S.chay && S.chay_them.some(v => v.id === c.id)) h = bangChayThem(S.chay_them.find(v => v.id === c.id), b);
    else if (c.loai === "nguoi" && S.nguoi.some(n => n.id === c.id)) h = bangNguoi(S.nguoi.find(n => n.id === c.id));
    else if (c.loai === "cong" && S.cong.some(n => n.id === c.id)) h = bangCong(S.cong.find(n => n.id === c.id));
    else if (c.loai === "tb" && (S.thiet_bi || []).some(n => n.id === c.id)) h = bangThietBi(S.thiet_bi.find(n => n.id === c.id));
    else if (c.loai === "cuu_nan" && (S.cuu_nan || []).some(n => n.id === c.id)) h = bangCuuNan(S.cuu_nan.find(n => n.id === c.id));
    else if (c.loai === "kho" && (S.kho || []).some(k => k.id === c.id)) h = bangKho(S.kho.find(k => k.id === c.id));
    else if (c.loai === "cau_dao" && (S.cau_dao || []).some(v => v.id === c.id)) { const cd = S.cau_dao.find(v => v.id === c.id), tc = catNguon();
      const tenCat = tc && tc.cd === cd ? (tc.x ? "Xe " + (S.xe.indexOf(tc.x) + 1) : (tc.tb ? tenNganXeViec("tb", tc.tb.id) : "—")) : null;
      h = dauThe(cd.loai === "gas" ? "🔧 Van khóa gas" : "⚡ Cầu dao, tủ điện") + `<div class="luoi-the">${oNho(`data-cd-loai="${cd.id}:dien"`, anh("hinh/o2d/tu_dien.svg?v=0423j"), "Cầu dao", "cháy điện", cd.loai === "dien" ? "dang" : "")}${oNho(`data-cd-loai="${cd.id}:gas"`, anh("hinh/o2d/van_gas.svg?v=0423j"), "Van gas", "cháy khí", cd.loai === "gas" ? "dang" : "")}</div>`
        + (tenCat ? `<div class="so-to"><div><small>Đơn vị cắt</small><b>${esc(tenCat)}</b></div><div><small>Cắt xong</small><b>${fmt(tc.t)}<i> phút</i></b></div></div>` : "")
        + `<p class="goi-y">Lực lượng được giao chạy bộ tới ${cd.loai === "gas" ? "khóa van" : "cắt cầu dao"}; lăng chỉ phun sau khi cắt. Phút cắt = xe tới + xuống xe + quãng chạy ÷ ${V_DI} m/s + ${T_THAO_CAT} phút thao tác ${GD()}.</p>`; }
    else if (c.loai === "voi_tru") {
      const [lo, idStr] = String(c.id).split(":"), idN = +idStr;
      const obj = lo === "xe" ? S.xe.find(v => v.id === idN) : (S.thiet_bi || []).find(v => v.id === idN);
      const tr = obj ? (lo === "xe" ? truCuaXe(obj) : (S.thiet_bi || []).find(v => v.id === obj.tru_id)) : null;
      if (obj && tr) {
        const uV = S.voi_uon && S.voi_uon[String(c.id)]; // 0427cl21: vòi có điểm uốn tay thì đo theo đường uốn
        const L_ = uV && Array.isArray(uV.p) && uV.p.length ? dai([[tr.lat, tr.lng]].concat(uV.p, [[obj.lat, obj.lng]])) : kc([obj.lat, obj.lng], [tr.lat, tr.lng]);
        const nMac = T.soCuon(L_, H.he_so_tuyen.gia_tri);
        const nHien = obj.cuon_tru != null ? +obj.cuon_tru : nMac;
        const tenXe = lo === "xe" ? `Xe ${S.xe.indexOf(obj) + 1}` : "Xe bồn";
        h = dauThe(`💧 Vòi trụ ↔ ${tenXe}`)
          + `<div class="so-to"><div><small>Khoảng cách</small><b>${fmt(L_, 0)}<i> m</i></b></div><div><small>Số cuộn A</small><b>${nHien}</b></div></div>`
          + `<div class="dong"><label>Số cuộn vòi A (20 m)</label><span class="sua-sl"><button data-voi-tru-cuon="${lo}:${idN}:-1">−</button><em>${nHien}</em><button data-voi-tru-cuon="${lo}:${idN}:1">＋</button></span></div>`
          + `<p class="goi-y">Mặc định tự tính ${nMac} cuộn theo cự ly; bạn có thể giảm xuống 1 cuộn nếu trụ ngay sát xe.</p>`;
      }
    }
    else if (c.loai === "xp" && S.xuat_phat) h = `<h2>🚩 Điểm xuất phát<button class="dong-the" title="Đóng">✕</button></h2><p class="goi-y">Xe tự động chạy từ đây. Kéo cờ để dời; các xe bày lại theo.</p>`;
    if (!h) { el.hidden = true; theChonCu = null; return; }
    // 0422u: Nếu đối tượng đang chọn thuộc một nhóm (nhom_id), hiện thanh chọn cả nhóm
    if (!cheDoXem) {
      const objChon = timDoiTuong(c.loai, c.id);
      if (objChon && objChon.nhom_id != null) {
        const nh = (S.nhom || []).find(q => String(q.id) === String(objChon.nhom_id));
        const tenNh = nh ? nh.ten : ("Nhóm #" + objChon.nhom_id);
        h = `<div class="nhom-bar"><span>🔗 <b>${esc(tenNh)}</b></span><button type="button" data-chon-nhom="${esc(String(objChon.nhom_id))}">Chọn cả nhóm</button></div>` + h;
      }
    }
    // JOB-SUA-13 (Đợt 1): Thẻ #the có phần thân cuộn (.the-than) + footer ghim cố định (.the-chan); nút 🗑 Xóa đỏ nhạt nằm mép phải, tách xa nút thường!
    let chanTrai = "", chanPhai = "";
    if (c.loai === "vat_can") {
      chanTrai = `<button type="button" data-hoi-vc="${c.id}">Đổi loại…</button><button type="button" data-xoay-vc="${c.id}">⟳ Xoay 45°</button>`;
      chanPhai = `<button type="button" data-xoa-vc="${c.id}" class="nut-nguy-hiem" title="Xóa vật cản này (Delete)">🗑 Xóa</button>`;
    } else if (c.loai === "rao") {
      const rObj = S.rao.find(v => v.id === c.id);
      chanTrai = rObj ? `<button type="button" data-rao-kin="${rObj.id}">${rObj.kin ? "Đổi rào hở" : "Khép kín rào"}</button>` : "";
      chanPhai = `<button type="button" data-xoa-rao="${c.id}" class="nut-nguy-hiem" title="Xóa tường rào (Delete)">🗑 Xóa</button>`;
    } else if (c.loai === "nuoc_tay") {
      const nObj = (S.nuoc_tay || []).find(v => v.id === c.id);
      chanTrai = nObj ? `<button type="button" data-nuoc-osm="${nObj.id}">${nObj.thay_osm ? "Hiện lại nước OSM" : "Thay nước OSM"}</button>` : "";
      chanPhai = `<button type="button" data-xoa-nuoc="${c.id}" class="nut-nguy-hiem" title="Xóa vùng mặt nước (Delete)">🗑 Xóa</button>`;
    } else if (c.loai === "thuyen") {
      chanPhai = `<button type="button" data-xoa-thuyen="${c.id}" class="nut-nguy-hiem" title="Xóa thuyền này (Delete)">🗑 Xóa</button>`;
    } else if (c.loai === "chay_them") {
      chanPhai = `<button type="button" data-xoa-chay="${c.id}" class="nut-nguy-hiem" title="Xóa điểm cháy này (Delete)">🗑 Xóa</button>`;
    } else if (c.loai === "cau_dao") {
      chanPhai = `<button type="button" data-xoa-cd="${c.id}" class="nut-nguy-hiem" title="Xóa cầu dao/van gas (Delete)">🗑 Xóa</button>`;
    } else if (c.loai === "voi_tru") {
      chanPhai = `<button type="button" data-voi-tru-ngat="${esc(String(c.id))}" class="nut-nguy-hiem" title="Ngắt nối trụ nước (Delete)">🗑 Ngắt trụ</button>`;
    } else if (c.loai !== "vung" && !/(data-xoa-(?:cd|chay|cong|mon|rao|vc)=|data-voi-tru-ngat)/.test(h)) {
      chanPhai = `<button type="button" data-xoa-mon="${esc(c.loai)}:${esc(String(c.id))}" class="nut-nguy-hiem" title="Xóa món này (Delete)">🗑 Xóa</button>`;
    }
    const chanHtml = (!cheDoXem && (chanTrai || chanPhai)) ? `<div class="the-chan"><div class="the-chan-trai">${chanTrai}</div>${chanPhai}</div>` : "";
    const keyChon = `${c.loai}:${c.id}:${cheDoXem ? "xem" : "sua"}`;
    const scCu = el.querySelector(".the-than");
    const scrollCu = (keyChon === theChonCu && scCu) ? scCu.scrollTop : 0;
    el.innerHTML = `<div class="the-than">${h}</div>${chanHtml}`; el.hidden = false;
    el.dataset.xemKey = (cheDoXem && c.loai === "xe") ? `xe:${c.id}` : "";
    gonChu(el);
    const scMoi = el.querySelector(".the-than");
    if (scMoi && scrollCu > 0) scMoi.scrollTop = scrollCu;
    if (keyChon !== theChonCu) {
      theChonCu = keyChon;
      if (coHieuUng()) { el.classList.remove("hu-mo"); void el.offsetWidth; el.classList.add("hu-mo"); }
    }
  }
  // 30/11/2026 (người dùng: "nhiều chữ quá, nhét hết vào dấu hỏi"): mọi đoạn giải thích (p.goi-y) thu vào nút ❔ cạnh tiêu đề gần nhất phía trên.
  function gonChu(el) {
    el.querySelectorAll("p.goi-y").forEach(p_ => {
      if (!p_.textContent.trim()) { p_.remove(); return; }
      let goc = p_.previousElementSibling;
      while (goc && !/^H[23]$/.test(goc.tagName)) goc = goc.previousElementSibling;
      if (!goc) goc = p_.parentElement && p_.parentElement !== el ? p_.parentElement.querySelector("b, h2, h3") : null;
      if (!goc) goc = el.querySelector("h2, h3");
      const cu = goc && goc.querySelector(":scope > .nut-hoi"); if (cu) { cu.dataset.noi += "<br><br>" + p_.innerHTML; p_.remove(); return; } // cùng tiêu đề: gộp 1 dấu hỏi
      const n = document.createElement("span"); n.className = "nut-hoi"; n.tabIndex = 0; n.textContent = "?";
      n.dataset.noi = p_.innerHTML;
      if (goc) { const btn = goc.tagName === "H2" ? goc.querySelector("button") : null; goc.insertBefore(n, btn); } else { const d = document.createElement("div"); d.appendChild(n); p_.before(d); }
      p_.remove();
    });
  }
  const goiYNoi = document.createElement("div"); goiYNoi.id = "goi-y-noi"; goiYNoi.hidden = true; document.body.appendChild(goiYNoi);
  const hienNoi = n => { goiYNoi.innerHTML = n.dataset.noi; goiYNoi.hidden = false; const r = n.getBoundingClientRect(), w = Math.min(300, window.innerWidth - 16); goiYNoi.style.width = w + "px"; goiYNoi.style.left = Math.max(8, Math.min(r.left - 10, window.innerWidth - w - 8)) + "px"; const h = goiYNoi.offsetHeight; goiYNoi.style.top = (r.bottom + 6 + h > window.innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + "px"; };
  let henGoiY = null;
  document.addEventListener("mouseover", e => {
    const n = e.target.closest && e.target.closest(".nut-hoi");
    if (n) { clearTimeout(henGoiY); henGoiY = setTimeout(() => hienNoi(n), 420); }
    else if (!e.target.closest || !e.target.closest("#goi-y-noi")) { clearTimeout(henGoiY); goiYNoi.hidden = true; }
  });
  document.addEventListener("click", e => { const n = e.target.closest && e.target.closest(".nut-hoi"); if (n) { clearTimeout(henGoiY); e.stopPropagation(); hienNoi(n); } }, true);
  const dauThe = (t, loai, id) => `<h2>${t}<button class="dong-the" title="Đóng">✕</button></h2>`;
  function bangTong(b) {
    const tongNguoi = S.nguoi.reduce((s, n) => s + +n.so, 0), tongCuon = KQ.tuyen.reduce((s, t) => s + t.n + (t.k > 1 ? t.k * t.goc.n_nhanh : 0), 0);
    let h = document.body.classList.contains("xem") ? "" : `<p style="display:flex;gap:6px;flex-wrap:wrap"><button id="b-keo-nguoi" class="${S.lop.keo_nguoi ? "chinh" : ""}" title="Bật để kéo từng chiến sĩ sang vị trí mới tại phút đang xem">${S.lop.keo_nguoi ? "✓ Xong chỉnh chỗ đứng" : "✋ Chỉnh chỗ đứng"}</button><button id="b-sang-3">✎ Sửa / thêm xe, người</button></p>`;
    if (!S.chay || !KQ || !KQ.mp) {
      if ((S.cuu_nan || []).length) {
        const rowsCN = (S.cuu_nan || []).map((c, i) => {
          const l = lichCuuNan(c), v = viTriCuuNan(c, S.t);
          const tt = v && v.viec ? v.viec : (l ? "đang triển khai cứu nạn" : "chưa giao đơn vị cứu");
          return `<tr><td>${c.duoi_nuoc ? "🌊" : "🧍"} Nạn nhân ${i + 1}</td><td>${esc(tt)}</td></tr>`;
        }).join("");
        return h + `<h3>Diễn biến cứu nạn (phút ${fmt(S.t)})</h3><table class="kq">${rowsCN}</table><p class="goi-y">Tổng lực lượng: ${S.xe.length} xe · ${tongCBCS()} CBCS · ${S.cuu_nan.length} nạn nhân.</p>`;
      }
      return h + '<p class="goi-y">Cần đặt đám cháy hoặc nạn nhân (bước 2) để chạy.</p>';
    }
    // JOB-SUA-13 (Đợt 1): 3 số chính Bước 4 thành 3 dòng ngang (tên trái, số to phải — không gãy chữ)
    if (b) h += `<div class="the-so-ngang">
      <div><span>${ab("Bán kính cháy", nguon("ivanovo", "11–12", D.cong_thuc.ban_kinh_chay.bt))}</span><b>${fmt(b.L)} m</b></div>
      <div><span>${ab("Nước cần", nguon("ivanovo", 22, D.cong_thuc.luu_luong_can.bt))}</span><b>${fmt(b.Qcan)} l/s</b></div>
      <div><span>Nước phun</span><b class="${b.Qphun >= b.Qcan && b.Qcan > 0 ? "on" : "canh"}">${fmt(b.Qphun)} l/s</b></div></div>`
      + `<p class="goi-y">Diện tích cháy: ${fmt(b.S, 0)} m² · Diện tích cần dập: ${fmt(b.St, 0)} m² · Cháy trước khi xe xuất phát: ${fmt(S.chay.t_truoc != null ? +S.chay.t_truoc : 8, 0)} phút (giả định).</p>`;
    const mp = KQ.mp;
    // S4 + U2: Ghi nhận các mốc lăng tự chuyển sang đám cháy khác — gom 1 lần chuyển / 1 xe / 1 đích thành ĐÚNG 1 dòng, không lặp
    const dsChuyenLang = [], daGhiChuyen = new Set();
    if (mp.buoc && mp.buoc.length > 1 && mp.muc) {
      const truocDam = {};
      mp.buoc.forEach(bu => {
        (bu.dangPhun || []).forEach((dp, idx) => {
          if (!dp.phun) return;
          if (truocDam[idx] != null && truocDam[idx] !== dp.dam) {
            const tKCDich = mp.tKCK && mp.tKCK[dp.dam];
            if (tKCDich != null && tKCDich <= bu.t + 1e-6) { truocDam[idx] = dp.dam; return; }
            const ti = mp.muc[idx], tu = KQ.tuyen[ti];
            const soXe = tu ? S.xe.findIndex(x => x.id === tu.goc.xe) + 1 : 0;
            const kGhi = `${bu.t.toFixed(2)}|${soXe}|${truocDam[idx]}->${dp.dam}`;
            if (!daGhiChuyen.has(kGhi)) {
              daGhiChuyen.add(kGhi);
              dsChuyenLang.push(`<li>Phút ${fmt(bu.t)}: lăng Xe ${soXe || "?"} chuyển sang đám cháy ${dp.dam + 1}</li>`);
            }
          }
          truocDam[idx] = dp.dam;
        });
      });
    }
    h += `<h3>Diễn biến</h3><ul class="su-kien">
      ${S.xe.map((x, i) => `<li>Phút ${fmt(x.t_den)}: xe ${i + 1} tới</li>`).join("")}
      <li>${mp.tLang != null ? `Phút ${fmt(mp.tLang)}: lăng đầu tiên phun vào lửa` : '<span class="canh">Chưa lăng nào phun tới lửa trong 60 phút</span>'}</li>
      ${mp.tKCK && mp.tKCK.length > 1 ? mp.tKCK.map((v, k) => `<li>${v != null ? `<span class="on">Phút ${fmt(v)}: khống chế điểm cháy ${k + 1}</span>` : `<span class="canh">Điểm cháy ${k + 1}: chưa đủ nước khống chế</span>`}</li>`).join("") : ""}
      ${dsChuyenLang.join("")}
      <li>${mp.tKC != null ? `<span class="on">Phút ${fmt(mp.tKC)}: đủ nước khống chế${mp.tKCK && mp.tKCK.length > 1 ? " mọi điểm cháy" : ""}</span>` : '<span class="canh">Chưa đủ nước khống chế trong 60 phút</span>'}</li>
      ${Object.entries(mp.hetNuoc).filter(([k, v]) => v != null && (mp.tKC == null || v < mp.tKC) && S.xe.some(x => x.id === +k)).map(([k, v]) => `<li class="canh">Phút ${fmt(v)}: xe ${S.xe.findIndex(x => x.id === +k) + 1} hết nước téc</li>`).join("")}
      ${Object.values(KQ.cap).filter(c => c.xa).map(c => `<li class="canh">Xe tiếp nước ở quá xa: cần ${c.soXe} xe tiếp sức</li>`).join("")}</ul>`;
    const xeKhac = (S.thiet_bi || []).filter(t => t.nhom === "xe");
    const nguoiKipXe = S.xe.reduce((s, x) => s + ((KQ.keHoach && KQ.keHoach[x.id]) ? KQ.keHoach[x.id].nguoi.length : 0), 0);
    const nguoiXeKhac = xeKhac.reduce((s, t) => s + kipXeKhac(t).length, 0);
    const tongTatCaNguoi = tongNguoi + nguoiKipXe + nguoiXeKhac + (S.kho || []).length;
    const soLangThang = (typeof thangPa === "function" ? thangPa().tuyen.length : 0);
    h += `<h3>Tổng lực lượng</h3><table class="kq"><tr><td>Xe chữa cháy / bơm</td><td>${S.xe.length}${xeKhac.length ? ` (+${xeKhac.length} xe khác)` : ""}</td></tr><tr><td>Tuyến vòi / cuộn</td><td>${KQ.tuyen.length + soLangThang}${soLangThang ? ` (gồm ${soLangThang} lăng xe thang)` : ""} / ${tongCuon}</td></tr><tr><td>Tổng quân số (CBCS)</td><td>${tongCBCS()}</td></tr>${(S.cuu_nan || []).length ? `<tr><td>Nạn nhân</td><td>${S.cuu_nan.length}</td></tr>` : ""}${(S.kho || []).length ? `<tr><td>Kho trang bị hiện trường</td><td>${S.kho.length}</td></tr>` : ""}</table>`;
    h += `<p class="goi-y">Rê chuột lên chữ gạch chấm để xem công thức, trang nguồn. Nhãn ${GD()} là số tự đặt.</p>`;
    return h;
  }
  // ô chọn hình dạng đám cháy (tròn / nửa tròn sát tường / góc nhà) bằng hình
  function oHinhDang(id, goc) {
    const ve_ = g => { const c = 32, r = 22, a0 = -90 - g / 2, a1 = -90 + g / 2, P = a => [c + r * Math.cos(a * Math.PI / 180), 34 + r * Math.sin(a * Math.PI / 180)];
      const lua = g >= 360 ? `<circle cx="32" cy="30" r="20" fill="#ff8a3d" fill-opacity=".55" stroke="#e2541b" stroke-width="2"/>` : `<path d="M32 34 L${P(a0).join(" ")} A22 22 0 ${g > 180 ? 1 : 0} 1 ${P(a1).join(" ")} Z" fill="#ff8a3d" fill-opacity=".55" stroke="#e2541b" stroke-width="2"/>`;
      const tuong = g === 180 ? `<line x1="4" y1="34" x2="60" y2="34" stroke="#555" stroke-width="4"/>` : g === 90 ? `<polyline points="32,6 32,34 60,34" fill="none" stroke="#555" stroke-width="4" transform="rotate(-45 32 34) translate(-14,0)"/>` : "";
      return `<svg viewBox="0 0 64 44" width="64" height="44">${lua}${tuong}<circle cx="32" cy="${g >= 360 ? 30 : 34}" r="2.5" fill="#b3200c"/></svg>`; };
    return `<div class="luoi-the">` + [[360, "Tròn", "giữa nhà"], [180, "Nửa tròn", "sát tường"], [90, "Góc", "góc nhà"]].map(([g, t, phu]) => oNho(`data-hinh-dang="${id}:${g}"`, ve_(g), t, phu, +goc === g ? "dang" : "")).join("") + `</div>`;
  }
  // ô số to cho đám cháy; bước 2–3 (phút 0) thì lấy lúc xe đầu tới cho có số mà nhìn
  function soToChay(b, k) {
    const mp = KQ && KQ.mp; let bb = b, nhan = `phút ${fmt(S.t)}`;
    if (mp && (!b || S.t < 0.01)) { const t0 = S.xe.length ? Math.min(...S.xe.map(x => +x.t_den || 0)) : 5; bb = mp.buoc[Math.min(mp.buoc.length - 1, Math.round(t0 / 0.5))]; nhan = `lúc xe đầu tới (phút ${fmt(t0)})`; }
    if (!bb) return "";
    const d = k != null && bb.dam && bb.dam[k] ? bb.dam[k] : bb, nL = d.Qcan > 0 ? Math.ceil(d.Qcan / 3.7 - 1e-9) : 0;
    return `<h3>${nhan}</h3><div class="so-to"><div><small>Bán kính</small><b>${fmt(d.L)}<i> m</i></b></div><div><small>Diện tích</small><b>${fmt(d.S, 0)}<i> m²</i></b></div><div><small>Nước cần</small><b>${fmt(d.Qcan)}<i> l/s</i></b></div><div><small>Lăng B cần</small><b>${nL}</b></div></div>`
      + `<p class="goi-y">Diện tích cần dập ${fmt(d.St, 0)} m². Nước cần = diện tích cần dập × cường độ phun; số lăng B tính với lăng 13 mm ở 40 m ≈ 3,7 l/s (Bảng 77). Công thức theo Học viện Ivanovo 2020 tr.22–23, 98–99.</p>`;
  }
  document.addEventListener("click", e => { const o = e.target.closest && e.target.closest("[data-hinh-dang]"); if (!o) return; const [id, g] = o.dataset.hinhDang.split(":"); const c = id === "0" ? S.chay : S.chay_them.find(v => String(v.id) === id); if (c) { c.goc = +g; doi(); } });
  // 0419d (JOB-SUA-22 Đợt 3b): Người trên thuyền cháy nhảy xuống sông -> tạo nạn nhân dưới nước (nối sang Đợt 3)
  function nhayXuongNuocTuThuyen(idDam) {
    const goc = String(idDam) === "0" ? S.chay : (S.chay_them || []).find(v => String(v.id) === String(idDam));
    if (!goc) return null;
    const gocLech = (((S.cuu_nan || []).length * 67 + 45) % 360);
    const pNN = diem(goc.lat, goc.lng, 6.0, gocLech);
    const bm = bamMepNuoc(pNN, 500);
    const coX = (S.thiet_bi || []).some(t => t.nhom === "xe" && laXuong(t));
    const goiY = T.goiYCachCuuNuoc ? T.goiYCachCuuNuoc({ kc_bo_m: bm ? bm.d : 25, co_xuong: coX, loai_nn: "choi_voi" }) : "cheo_xuong";
    const cn = { id: dem++, xe: null, tb_cuu: null, lat: pNN[0], lng: pNN[1], nguoi: [], cach: "khieng", duoi_nuoc: true, loai_nuoc: "choi_voi", cach_nuoc: goiY };
    S.cuu_nan.push(cn);
    bayXe(); doi(); ghiLichSu();
    nhac("🏊 Người trên thuyền nhảy xuống nước — đã tạo nạn nhân cứu đuối (Đợt 3).", 4500);
    return cn;
  }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-nhay-nuoc]"); if (!b) return; nhayXuongNuocTuThuyen(b.dataset.nhayNuoc); });
  function bangChay(b) {
    const c = coSo(S.chay.co_so);
    const tTruoc = S.chay.t_truoc != null ? +S.chay.t_truoc : 8;
    return dauThe("🔥 Đám cháy") + oLoaiChay("0") + `
      <div class="dong"><label>Phút cháy trước khi xe xuất phát ${GD("Mặc định phát hiện muộn 8 phút (0–30 phút) — giả định.")}</label>
        <span><input type="range" min="0" max="30" step="1" value="${tTruoc}" data-k="chay.t_truoc" style="width:92px;vertical-align:middle"> <b>${fmt(tTruoc, 0)} phút</b></span></div>
      <div class="dong"><label>Loại cơ sở</label>${chon(D.co_so.map(x => [x.ma, x.ten]), S.chay.co_so, 'data-k="chay.co_so"')}</div>
      <div class="dong"><label>${ab("Tốc độ cháy lan", nguon("sibpsa", "29–31", "Phụ lục 9: " + c.v[0] + "–" + c.v[1] + " m/phút"))}</label>
        <span>${chon([["min", "Thấp: " + c.v[0] + " m/phút"], ["max", "Cao: " + c.v[1] + " m/phút"], ["tay", "Tự nhập"]], S.chay.v_chon, 'data-k="chay.v_chon"')}
        ${S.chay.v_chon === "tay" ? `<input type="number" step="0.1" min="0" value="${S.chay.v_tay}" data-k="chay.v_tay"> m/phút` : ""}</span></div>
      <div class="dong"><label>${ab("Cường độ phun", nguon("sibpsa", 32, "Phụ lục 10: " + c.I + " l/(s·m²)"))}</label>
        <span>${chon([["bang", c.I + " l/(s·m²) theo bảng"], ["tay", "Tự nhập"]], S.chay.I_chon, 'data-k="chay.I_chon"')}
        ${S.chay.I_chon === "tay" ? `<input type="number" step="0.01" min="0" value="${S.chay.I_tay}" data-k="chay.I_tay">` : ""}</span></div>
      <h3>${ab("Hình dạng", nguon("ivanovo", 98, "Phụ lục 2"))}</h3>${oHinhDang("0", S.chay.goc)}
      ${+S.chay.goc < 360 ? `<div class="dong"><label>Hướng lửa lan</label><span><input type="range" min="0" max="359" value="${S.chay.huong}" data-k="chay.huong"> ${S.chay.huong}°</span></div>` : ""}
      ${soToChay(b, 0)}
      ${(() => {
        const laTh = S.chay.loai_chay === "thuyen" || S.chay.co_so === "chay_thuyen";
        if (!laTh || !T.CHAY_THUYEN_CO) return `<p class="goi-y">Tốc độ lan, cường độ phun là số sách Nga; nhà ở VN có thể khác.</p>`;
        const coKey = S.chay.co_thuyen || "thuyen_may";
        const coO = T.CHAY_THUYEN_CO[coKey] || T.CHAY_THUYEN_CO.thuyen_may;
        const bm = bamMepNuoc([S.chay.lat, S.chay.lng], 500);
        const kcBo = bm ? bm.d : Infinity;
        const thuyenKhac = (S.chay_them || []).filter(q => (q.loai_chay || S.chay.loai_chay) === "thuyen").map(q => [q.lat, q.lng])
          .concat((S.thiet_bi || []).filter(t => t.nhom === "xe" && (laXuong(t) || /^(ghe_|thuyen_)/.test(t.ma))).map(t => [t.lat, t.lng]));
        const kcThuyen = thuyenKhac.length ? Math.min(...thuyenKhac.map(p => kc([S.chay.lat, S.chay.lng], p))) : Infinity;
        const cbLan = T.canhBaoChayLanThuyen({ kc_bo_m: kcBo, kc_thuyen_gan_m: kcThuyen });
        return `<h3>🚤 Thuyền cháy (Đợt 3b)</h3>
          <div class="dong"><label>Cỡ thuyền ${GD("Kích thước 3 cỡ thuyền là giả định.")}</label>${chon(Object.entries(T.CHAY_THUYEN_CO).map(([k, o]) => [k, `${o.ten} (${o.dai_m}×${o.rong_m} m)`]), coKey, 'data-k="chay.co_thuyen"')}</div>
          <div class="dong"><label>Hướng mũi thuyền</label><span><input type="range" min="0" max="359" value="${+S.chay.huong || 0}" data-k="chay.huong"> ${+S.chay.huong || 0}°</span></div>
          <button type="button" class="nut-giao-viec-to" data-nhay-nuoc="0" style="margin:6px 0">🏊 Người trên thuyền nhảy xuống nước (cứu đuối)</button>
          ${cbLan.canh.map(msg => `<p class="canh">⚠️ ${esc(msg)}</p>`).join("")}
          <p class="goi-y">${esc(T.CHAY_THUYEN_HANG.nguon_cuong_do)} Dập từ bờ chỉ tới khi lăng trong tầm phun; ngoài tầm cần <b>Xuồng chở máy bơm</b> hút nước sông tại chỗ (${T.CHAY_THUYEN_HANG.xuong_bom_Q_ls} l/s, tầm ${T.CHAY_THUYEN_HANG.xuong_bom_tam_phun_m} m).</p>`;
      })()}`;
  }
  function oLoaiChay(id) { // id "0" = điểm cháy 1, còn lại id điểm thêm
    const goc_ = id === "0" ? S.chay : S.chay_them.find(c => String(c.id) === id), lc = (goc_ && goc_.loai_chay) || (id === "0" ? "ran" : loaiDam(0));
    return `<h3>Cháy gì</h3><div class="luoi-the">` + Object.entries(LOAI_CHAY).map(([k, o]) => oNho(`data-loai-chay="${id}:${k}"`, anh(`hinh/o2d/chay_${k}.svg?v=0423j`), o.ten, o.phu, lc === k ? "dang" : "")).join("")
      + `</div><p class="goi-y">${esc(LOAI_CHAY[lc].ghi)}${LOAI_CHAY[lc].cho ? ` Thời gian chờ ${LOAI_CHAY[lc].cho}: ${T_CAT_NGUON} phút sau xe đầu ${GD()}.` : ""}</p>`;
  }
  function bangVatCan(v) {
    const o = VAT_CAN[v.loai] || VAT_CAN.vat_lieu;
    const tenXL = v.xu_ly == null ? "—" : (String(v.xu_ly).startsWith("tb:") ? tenNganXeViec("tb", +String(v.xu_ly).slice(3)) : "Xe " + (S.xe.findIndex(x => x.id === v.xu_ly) + 1));
    return dauThe(`${o.i} ${o.ten}`) + `<div class="so-to"><div><small>Cỡ</small><b>${o.d}×${o.r}<i> m</i></b></div><div><small>Trạng thái</small><b class="${v.xu_ly == null ? "canh" : "on"}">${v.xu_ly == null ? "chặn" : "dọn"}</b></div><div><small>Xử lý</small><b>${esc(tenXL)}</b></div></div>
      <p class="goi-y">Cỡ vật cản là số dựng hình ${GD()}. Chưa ai xử lý thì người, vòi đi vòng; giao cho xe thì lực lượng tới xử lý ${o.t || T_DON} phút ${GD()} rồi về.${o.can ? " Cần: " + esc(o.can) + "." : ""}</p>`;
  }
  function bangRao(r) {
    const ds = r.kin ? r.diem.concat([r.diem[0]]) : r.diem;
    const sat = S.cong.filter(c => Math.min(...ds.slice(1).map((q, i) => kcDoanLL([c.lat, c.lng], ds[i], q))) < 3);
    return dauThe(`🧱 Tường rào`) + `<div class="so-to"><div><small>Dài</small><b>${fmt(dai(ds), 0)}<i> m</i></b></div><div><small>Kiểu</small><b>${r.kin ? "kín" : "hở"}</b></div><div><small>Cổng trên rào</small><b class="${sat.length ? "on" : "canh"}">${sat.length}</b></div></div>
      <p class="goi-y">Vòi, người, xe chỉ qua rào ở chỗ có cổng (đặt cổng ngay trên rào). ${r.kin ? "Rào kín: máy biết chỗ nào ở trong khu, chỗ nào ở ngoài." : "Rào hở: chỉ chặn đường đi, không phân trong ngoài."}</p>
      ${sat.length ? "" : '<p class="canh">Chưa có cổng nằm trên rào: không ai vào được khu bên trong.</p>'}`;
  }
  function bangNuocTay(n) {
    const ds = n.diem.concat([n.diem[0]]);
    const dc = Object.assign({ v_ms: 0, huong: 90, nhiet_do_c: 24, sau_m: 1.5 }, S.dong_chay || {});
    return dauThe(`🟦 Mặt nước vẽ tay`) + `<div class="so-to"><div><small>Chu vi</small><b>${fmt(dai(ds), 0)}<i> m</i></b></div><div><small>Số đỉnh</small><b>${n.diem.length}</b></div><div><small>Nước OSM</small><b>${n.thay_osm ? "đã ẩn" : "gộp"}</b></div></div>
      <label style="display:block;margin:6px 0;font-weight:600"><input type="checkbox" data-nt-thay="${n.id}" ${n.thay_osm ? "checked" : ""}> Thay nước OSM (ẩn mặt nước OSM bị lệch)</label>
      <h3>Dòng chảy mặt nước</h3>
      <div class="dong"><label>Tốc độ dòng (m/s)</label><input type="number" min="0" max="5" step="0.1" value="${dc.v_ms}" data-dc="v_ms" style="width:68px"></div>
      <div class="dong"><label>Hướng dòng (°)</label><input type="number" min="0" max="359" step="15" value="${dc.huong}" data-dc="huong" style="width:68px"></div>
      <div class="dong"><label>Nhiệt độ nước (°C)</label><input type="number" min="0" max="35" step="1" value="${dc.nhiet_do_c}" data-dc="nhiet_do_c" style="width:68px"></div>
      <div class="dong"><label>Độ sâu (m)</label><input type="number" min="0.2" max="10" step="0.2" value="${dc.sau_m}" data-dc="sau_m" style="width:68px"></div>
      <p class="goi-y">Kéo từng chấm trắng trên bản đồ để chỉnh mép nước khớp ảnh vệ tinh. Xe, người và vòi không đi xuyên qua mặt nước (trừ cầu). Ô <b>Ao / Hồ / Sông</b> thả gần sẽ tự bám mép này.</p>`;
  }
  // 0422b (Đợt 2): Thẻ thông số Cháy vùng / Cháy rừng
  function bangChayVung(v) {
    const loaiKey = (T.CHAY_VUNG_LOAI && T.CHAY_VUNG_LOAI[v.loai]) ? v.loai : "rung_duoi_tan_nhanh";
    const cfg = (T.CHAY_VUNG_LOAI && T.CHAY_VUNG_LOAI[loaiKey]) || { ten: "Cháy vùng", v_m_phut: 2.5, I: 0.15, h_t: 5, bang_min_m: 8, nguon: "" };
    const cv = T.tinhChayVung ? T.tinhChayVung({ diem: v.diem, loai: loaiKey, L_m: 0, huong_gio: v.huong_gio, v_gio_ms: v.v_gio_ms }) : { S: 0, S_ha: 0, P: 0, St: 0, Q_can: 0, so_lang_B: 0, so_lang_A: 0, can_gian_tiep: false, nguoi_gio_bang: 0 };
    const dsNhanCV = xeNhanCuaViec("chay_vung", v.id).map(g => tenNganXeViec(g.loai_xe, g.xe_id));
    const sText = cv.S >= 10000 ? `${fmt(cv.S_ha, 2)}<i> ha</i>` : `${fmt(cv.S, 0)}<i> m²</i>`;
    return dauThe(`🌲 ${esc(cfg.ten)}`)
      + `<div class="so-to"><div><small>Diện tích</small><b>${sText}</b></div><div><small>Chu vi lửa</small><b>${fmt(cv.P, 0)}<i> m</i></b></div><div><small>Q cần (theo viền)</small><b class="canh">${fmt(cv.Q_can, 1)}<i> l/s</i></b></div></div>`
      + (dsNhanCV.length ? `<div class="dong"><label>🚒 Đang giao chữa cháy</label><b>${esc(dsNhanCV.join(", "))}</b></div>` : "")
      + `<button type="button" class="nut-giao-viec-to" data-cv-chia-mui="${v.id}" style="margin:6px 0;background:#0f766e">⚡ Tự chia mũi bao vây (ưu tiên chặn đầu gió)</button>`
      + `<div class="so-to"><div><small>S dập (h<sub>t</sub>=${cfg.h_t}m)</small><b>${fmt(cv.St, 0)}<i> m²</i></b></div><div><small>Gợi ý lăng B</small><b>${cv.so_lang_B}</b></div><div><small>Gợi ý lăng A</small><b>${cv.so_lang_A}</b></div></div>`
      + (cv.can_gian_tiep ? `<p class="canh">⚠️ <b>Cháy tán rừng</b> (I ≈ 1,0 l/(s·m²)): không hiệu quả khi dập trực tiếp bằng lăng cầm tay từ mặt đất — cần lập <b>đường băng cản lửa ≥ ${cfg.bang_min_m} m</b>, đốt chặn hoặc hỗ trợ hàng không.</p>` : "")
      + `<h3>Thông số vùng cháy</h3>`
      + `<div class="dong"><label>Loại cháy vùng</label>${chon(Object.entries(T.CHAY_VUNG_LOAI || {}).map(([k, o]) => [k, o.ten]), loaiKey, `data-cv="${v.id}" data-f="loai"`)}</div>`
      + `<div class="dong"><label>Hướng gió thổi tới</label><span><input type="range" min="0" max="359" step="5" value="${+v.huong_gio || 0}" data-cv="${v.id}" data-f="huong_gio"> ${+v.huong_gio || 0}°</span></div>`
      + `<div class="dong"><label>Tốc độ gió (m/s) ${GD("Hệ số dị hướng lan theo gió là giả định.")}</label><input type="number" min="0" max="20" step="0.5" value="${+v.v_gio_ms || 0}" data-cv="${v.id}" data-f="v_gio_ms" style="width:68px"></div>`
      + `<p class="goi-y">Tốc độ lan gốc: <b>${fmt(cfg.v_m_phut, 1)} m/phút</b> · Cường độ phun: <b>${fmt(cfg.I, 2)} l/(s·m²)</b> · Đường băng cản lửa tối thiểu: <b>≥ ${cfg.bang_min_m} m</b> · Ước tính phát dọn chu vi: ~<b>${fmt(cv.nguoi_gio_bang, 1)} người·giờ</b> ${GD("15 m/người/giờ")}.</p>`
      + `<p class="goi-y">Kéo từng chấm trắng trên bản đồ để chỉnh viền vùng cháy. ${esc(cfg.nguon || "")}</p>`;
  }
  // 0422c + 0422i: Thẻ thông số Dải ngăn cháy / Đường băng cản lửa (TCVN 12829-1:2020)
  function bangDuongBang(db) {
    const L_ = dai(db.diem || []), rongM = Math.max(4, +db.rong_m || 10);
    const kieu = db.kieu || "bang_trang";
    const coSan = db.co_san !== false;
    const dm = (T.CHAY_VUNG_HANG && T.CHAY_VUNG_HANG.dinh_muc_bang_m_nguoi_gio) || 15;
    const cong = L_ > 0 ? Math.round((L_ / dm) * 10) / 10 : 0;
    const vungs = (S.chay_vung || []).filter(v => v.diem && v.diem.length >= 3);
    const danhGia = vungs.map((v, i) => {
      const cfg = (T.CHAY_VUNG_LOAI && T.CHAY_VUNG_LOAI[v.loai]) || { ten: "Cháy vùng", bang_min_m: 8 };
      const du = rongM >= cfg.bang_min_m;
      return `<p class="${du ? "goi-y" : "canh"}">${du ? "✅" : "⚠️"} Vùng ${i + 1} (${esc(cfg.ten)}): ${du ? `đủ bề rộng chặn lửa (≥ ${cfg.bang_min_m} m)` : `quá hẹp — cần dải ≥ ${cfg.bang_min_m} m mới chặn được`}</p>`;
    }).join("");
    const dsNhanDB = xeNhanCuaViec("duong_bang", db.id).map(g => tenNganXeViec(g.loai_xe, g.xe_id))
      .concat((S.nguoi || []).filter(n => Array.isArray(n.viec_cs) && n.viec_cs.some(vc => vc.loai === "duong_bang" && String(vc.id) === String(db.id))).map(n => n.ten || "PCCC cơ sở"));
    const tdDB = !coSan && KQ && KQ.tien_do_bang ? KQ.tien_do_bang[db.id] : null;
    const cbBang = !coSan && KQ && KQ.mp && Array.isArray(KQ.mp.canh_bao_bang)
      ? KQ.mp.canh_bao_bang.find(q => String(q.bang_id) === String(db.id))
      : null;
    const tuHD = kieu === "dot_chan" ? "đốt chặn" : (kieu === "bang_uot" ? "phun ẩm" : "mở");
    const htmlCanhBaoBang = cbBang
      ? (cbBang.chua_giao
        ? `<p class="canh">⚠️ Lửa lan tới dải ngăn cháy ở phút ${fmt(cbBang.t_cham, 1)} khi chưa giao lực lượng ${tuHD} — KHÔNG chặn được lửa!</p>`
        : (cbBang.da_mo_m >= 0.5
          ? `<p class="canh">⚠️ Lửa vượt qua đoạn chưa ${tuHD} xong ở phút ${fmt(cbBang.t_cham, 1)} (đã ${tuHD} ${fmt(cbBang.da_mo_m, 0)}/${fmt(cbBang.chieu_dai_m || L_, 0)} m, xong phút ${fmt(cbBang.t_xong != null ? cbBang.t_xong : (tdDB ? tdDB.t_xong : 0), 1)})!</p>`
          : `<p class="canh">⚠️ Lửa lan tới dải ngăn cháy ở phút ${fmt(cbBang.t_cham, 1)} trước khi ${tuHD} xong (phút ${fmt(cbBang.t_xong != null ? cbBang.t_xong : (tdDB ? tdDB.t_xong : 0), 1)}) — chưa kịp chặn lửa!</p>`))
      : "";
    const htmlTienDoDB = !coSan
      ? (tdDB && tdDB.ds_doi.length
        ? `<div class="dong"><label>⏱ Tiến độ ${tuHD}</label><b>${tdDB.ds_doi.length} đội · ${fmt(tdDB.tong_toc_do, 1)} m/phút ${GD("tốc độ mở dải")} · xong phút ${fmt(tdDB.t_xong, 1)}</b></div><p class="goi-y">Chặn lửa lũy tiến: ${tuHD} tới đâu chặn lửa tới đó; đoạn chưa ${tuHD} lửa vẫn lan qua.</p>${htmlCanhBaoBang}`
        : `<p class="canh">⚠️ Dải ngăn cháy chưa được ${tuHD} và chưa giao lực lượng — sẽ KHÔNG chặn được lửa! Sang Bước 3 giao xe chữa cháy, xe xúc hoặc PCCC cơ sở (hoặc tick "Đã có sẵn từ đầu").</p>${htmlCanhBaoBang}`)
      : (dsNhanDB.length
        ? `<p class="canh">⚠️ Đang bật "Đã có sẵn từ đầu" nhưng đã giao ${esc(dsNhanDB.join(", "))} ${tuHD} dải — bỏ tick nếu muốn lực lượng ${tuHD} dần ở Bước 4.</p>`
        : "");
    return dauThe(`🪓 Dải ngăn cháy`)
      + `<div class="so-to"><div><small>Chiều dài</small><b>${fmt(L_, 0)}<i> m</i></b></div><div><small>Bề rộng</small><b>${fmt(rongM, 0)}<i> m</i></b></div><div><small>Công phát dọn</small><b>${fmt(cong, 1)}<i> ng·giờ</i></b></div></div>`
      + (dsNhanDB.length ? `<div class="dong"><label>🚜 Đơn vị mở dải</label><b>${esc(dsNhanDB.join(", "))}</b></div>` : "")
      + htmlTienDoDB
      + `<h3>Kiểu dải ngăn cháy</h3>`
      + `<div class="luoi-the">${[["bang_trang", "db_bang_trang", "Băng trắng", "cày / phát dọn"], ["bang_uot", "db_bang_uot", "Dải phun ẩm", "nước / bọt ≥0,5 l/m²"], ["dot_chan", "db_dot_chan", "Đốt chặn", "đốt ngược đón gió"]].map(([k, ic, t, p]) => oNho(`data-db-kieu="${db.id}:${k}"`, anh(`hinh/o2d/${ic}.svg?v=0423j`), t, p, kieu === k ? "dang" : "")).join("")}</div>`
      + `<label style="display:block;margin:6px 0;font-weight:600"><input type="checkbox" data-db-cosan="${db.id}" ${coSan ? "checked" : ""}> Đã có sẵn từ đầu (bỏ chọn để mở dần ở Bước 4)</label>`
      + `<h3>Bề rộng dải ngăn cháy (TCVN 12829-1:2020)</h3>`
      + `<div class="dong"><label>Bề rộng (m)</label><span><input type="range" min="4" max="25" step="1" value="${rongM}" data-db="${db.id}" data-f="rong_m"> ${rongM} m</span></div>`
      + `<div class="luoi-the">${[[6, "Băng phụ", "5–12 m"], [10, "Băng chính", "8–20 m"], [16, "Băng rộng", "chặn cháy tán"]].map(([w, t, p]) => oNho(`data-db-rong="${db.id}:${w}"`, `<span class="cong">${w}m</span>`, t, p, Math.abs(rongM - w) < 0.5 ? "dang" : "")).join("")}</div>`
      + danhGia
      + `<p class="goi-y">Kéo các chấm trắng trên bản đồ để chỉnh tuyến dải ngăn cháy. Khi mặt lửa vùng cháy lan tới dải đủ bề rộng, cạnh đó sẽ dừng lan. Định mức phát dọn thủ công ${dm} m/người/giờ là giả định.</p>`;
  }
  // 0422u + 0423y: Thẻ thông số Đường đi vẽ tay (S.duong_tay) — kèm trạng thái liên thông từ 🚩 & nút nối nhanh
  function bangDuongTay(dt) {
    const L_ = dai(dt.diem || []), rongM = Math.max(1.5, Math.min(20, +dt.rong_m || 6));
    const mXe = xeXet(), br = { w: rongM, nguon: "tay", xe_oto: rongM >= 2.0, uu_tien_tay: true };
    const tt = br.xe_oto ? trangThaiDuong(br, mXe) : "bo";
    const ttTxt = { vao: "Xe vào tốt", chat: "Vào được (chật)", khong: "Quá hẹp", bo: "Lối bộ" }[tt] || "—";
    const ttCls = tt === "vao" ? "on" : (tt === "chat" ? "" : "canh");
    const lt = kiemLienThongDuongTay(dt);
    const htmlLienThong = lt.co_xp
      ? (lt.ok
        ? `<div class="dong"><label>Liên thông</label><b class="on">✅ Đã nối thông từ điểm xuất phát 🚩</b></div>`
        : `<p class="canh">⚠️ Tuyến đường chưa nối tới điểm xuất phát 🚩 hoặc mạng đường — xe chưa thể tự chạy vào tuyến này!</p><button type="button" class="nut-giao-viec-to" data-dt-noi-xp="${dt.id}" style="margin:4px 0">🔗 Nối đầu tuyến vào 🚩 gần nhất</button>`)
      : `<div class="dong"><label>Liên thông</label><span>💡 Chưa đặt điểm xuất phát 🚩</span></div>`;
    return dauThe(`🛣 ${esc(dt.ten || "Đường vẽ tay")}`)
      + `<div class="so-to"><div><small>Chiều dài</small><b>${fmt(L_, 0)}<i> m</i></b></div><div><small>Bề rộng</small><b>${fmt(rongM, 1)}<i> m</i></b></div><div><small>${esc(tenNgan(mXe))}</small><b class="${ttCls}">${ttTxt}</b></div></div>`
      + htmlLienThong
      + `<div class="dong"><label>Tên đường</label><input type="text" value="${esc(dt.ten || "")}" data-dt="${dt.id}" data-f="ten" placeholder="Đường nội bộ…" style="width:140px"></div>`
      + `<div class="dong"><label>Bề rộng (m)</label><span><input type="range" min="1.5" max="20" step="0.5" value="${rongM}" data-dt="${dt.id}" data-f="rong_m"> <b>${fmt(rongM, 1)} m</b></span></div>`
      + `<div class="luoi-the">${[[3.5, "Đường hẹp", "tối thiểu xe CC"], [5, "Nội bộ", "1 làn rộng"], [6, "Tiêu chuẩn", "2 làn nhỏ"], [8, "Đường lớn", "xe tránh nhau"], [12, "Trục chính", "rất thoáng"]].map(([w, t, p]) => oNho(`data-dt-rong="${dt.id}:${w}"`, `<span class="cong">${w}m</span>`, t, p, Math.abs(rongM - w) < 0.25 ? "dang" : "")).join("")}</div>`
      + `<p class="goi-y">Đường vẽ tay được ưu tiên hơn đường OSM cũ (tự nối với 🚩 và nút đường lân cận trong 15 m). Chuột phải lên đường OSM bị sai để bỏ khỏi mạng đường. Kéo các chấm trắng trên bản đồ để chỉnh tuyến.</p>`;
  }
  // 0422u: Chọn nhiều đối tượng & Gom nhóm (chonNhieu + S.nhom)
  let chonNhieu = [], buocDichNhom = 3;
  const TEN_LOAI_CN = {
    duong_tay: "Đường đi", rao: "Tường rào", nuoc_tay: "Mặt nước", duong_bang: "Dải ngăn cháy",
    chay_vung: "Cháy vùng", cong: "Cổng", vat_can: "Vật cản", cau_dao: "Cầu dao/gas",
    xe: "Xe CC", tb: "Thiết bị/Xe HT", nguoi: "Lực lượng", cuu_nan: "Nạn nhân",
    kho: "Kho", thuyen: "Thuyền", chay: "Đám cháy", chay_them: "Điểm cháy"
  };
  const laTrongChonNhieu = (loai, id) => chonNhieu.some(it => it.loai === loai && String(it.id) === String(id));
  function toggleChonNhieu(loai, id) {
    const idx = chonNhieu.findIndex(it => it.loai === loai && String(it.id) === String(id));
    if (idx >= 0) chonNhieu.splice(idx, 1);
    else chonNhieu.push({ loai, id });
  }
  function timDoiTuong(loai, id) {
    const idS = String(id);
    if (loai === "duong_tay") return (S.duong_tay || []).find(v => String(v.id) === idS);
    if (loai === "rao") return (S.rao || []).find(v => String(v.id) === idS);
    if (loai === "nuoc_tay") return (S.nuoc_tay || []).find(v => String(v.id) === idS);
    if (loai === "duong_bang") return (S.duong_bang || []).find(v => String(v.id) === idS);
    if (loai === "chay_vung") return (S.chay_vung || []).find(v => String(v.id) === idS);
    if (loai === "cong") return (S.cong || []).find(v => String(v.id) === idS);
    if (loai === "vat_can") return (S.vat_can || []).find(v => String(v.id) === idS);
    if (loai === "cau_dao") return (S.cau_dao || []).find(v => String(v.id) === idS);
    if (loai === "xe") return (S.xe || []).find(v => String(v.id) === idS);
    if (loai === "tb" || loai === "thiet_bi") return (S.thiet_bi || []).find(v => String(v.id) === idS);
    if (loai === "nguoi") return (S.nguoi || []).find(v => String(v.id) === idS);
    if (loai === "cuu_nan") return (S.cuu_nan || []).find(v => String(v.id) === idS);
    if (loai === "kho") return (S.kho || []).find(v => String(v.id) === idS);
    if (loai === "thuyen") return (S.thuyen || []).find(v => String(v.id) === idS);
    if (loai === "chay") return S.chay || null;
    if (loai === "chay_them") return (S.chay_them || []).find(v => String(v.id) === idS);
    return null;
  }
  function diemCuaDoiTuong(loai, obj) {
    if (!obj) return [];
    if (Array.isArray(obj.diem) && obj.diem.length) return obj.diem;
    if (obj.lat != null && obj.lng != null) return [[obj.lat, obj.lng]];
    return [];
  }
  function tamCuaDoiTuong(loai, obj) {
    const pts = diemCuaDoiTuong(loai, obj);
    if (!pts.length) return null;
    let sLat = 0, sLng = 0;
    pts.forEach(p => { sLat += p[0]; sLng += p[1]; });
    return [sLat / pts.length, sLng / pts.length];
  }
  function dichDoiTuong(loai, obj, dLat, dLng) {
    if (!obj) return;
    if (Array.isArray(obj.diem) && obj.diem.length) {
      obj.diem = obj.diem.map(p => [p[0] + dLat, p[1] + dLng]);
    } else if (obj.lat != null && obj.lng != null) {
      obj.lat += dLat; obj.lng += dLng;
      if (loai === "xe") {
        obj.tu_dong = false; obj.duong_xe = null;
        (S.tuyen || []).filter(t => t.xe === obj.id && t.ra_xuong == null).forEach(t => { if (t.diem && t.diem.length) t.diem[0] = [obj.lat, obj.lng]; });
      }
    }
  }
  function dichChonNhieu(dLat, dLng) {
    let doiDoThi = false;
    chonNhieu.forEach(it => {
      const obj = timDoiTuong(it.loai, it.id);
      if (!obj) return;
      dichDoiTuong(it.loai, obj, dLat, dLng);
      if (it.loai === "duong_tay" || it.loai === "nuoc_tay") doiDoThi = true;
    });
    if (doiDoThi) { G = null; veNen(); }
    bayXe(); doi();
  }
  function tatCaDoiTuongChonDuoc() {
    const ds = [];
    const them = (loai, arr) => (arr || []).forEach(o => { if (o) ds.push({ loai, id: o.id, obj: o }); });
    them("duong_tay", S.duong_tay); them("rao", S.rao); them("nuoc_tay", S.nuoc_tay);
    them("duong_bang", S.duong_bang); them("chay_vung", S.chay_vung); them("cong", S.cong);
    them("vat_can", S.vat_can); them("cau_dao", S.cau_dao); them("xe", S.xe);
    them("tb", S.thiet_bi); them("nguoi", S.nguoi); them("cuu_nan", S.cuu_nan);
    them("kho", S.kho); them("thuyen", S.thuyen); them("chay_them", S.chay_them);
    if (S.chay) ds.push({ loai: "chay", id: 0, obj: S.chay });
    return ds;
  }
  function chonCaNhom(nhomId) {
    const idS = String(nhomId);
    chonNhieu = tatCaDoiTuongChonDuoc().filter(x => x.obj && String(x.obj.nhom_id) === idS).map(x => ({ loai: x.loai, id: x.id }));
    S.chon = null; anThe = false;
    ve();
  }
  function veHighlightChonNhieu() {
    if (!chonNhieu.length || S.buoc === 4) return;
    // Lọc bỏ phần tử đã bị xóa
    chonNhieu = chonNhieu.filter(it => !!timDoiTuong(it.loai, it.id));
    if (!chonNhieu.length) return;
    let sLat = 0, sLng = 0, nTam = 0;
    chonNhieu.forEach(it => {
      const obj = timDoiTuong(it.loai, it.id);
      if (!obj) return;
      const pts = diemCuaDoiTuong(it.loai, obj);
      if (pts.length >= 2) {
        if (it.loai === "nuoc_tay" || it.loai === "chay_vung" || (it.loai === "rao" && obj.kin)) {
          L.polygon(pts, { color: "#2563eb", weight: 3.5, dashArray: "6 4", fillColor: "#3b82f6", fillOpacity: 0.14, interactive: false }).addTo(lopVe);
        } else {
          L.polyline(pts, { color: "#2563eb", weight: 7, dashArray: "7 5", opacity: 0.85, interactive: false }).addTo(lopVe);
        }
      } else if (pts.length === 1) {
        L.circleMarker(pts[0], { radius: 18, color: "#2563eb", weight: 2.5, dashArray: "5 4", fillColor: "#3b82f6", fillOpacity: 0.16, interactive: false }).addTo(lopVe);
      }
      const tm = tamCuaDoiTuong(it.loai, obj);
      if (tm) { sLat += tm[0]; sLng += tm[1]; nTam++; }
    });
    if (nTam > 0) {
      const tamChung = [sLat / nTam, sLng / nTam];
      L.marker(tamChung, {
        draggable: true, zIndexOffset: 950,
        icon: L.divIcon({ className: "", iconSize: [26, 26], iconAnchor: [13, 13], html: `<div class="chon-nhieu-tay-keo" title="Kéo để di chuyển cả ${chonNhieu.length} đối tượng">✥</div>` })
      }).on("dragend", e => {
        const q = e.target.getLatLng();
        dichChonNhieu(q.lat - tamChung[0], q.lng - tamChung[1]);
      }).addTo(lopVe);
    }
  }
  function bangChonNhieu() {
    chonNhieu = chonNhieu.filter(it => !!timDoiTuong(it.loai, it.id));
    const demLoai = {};
    let coNhom = false, dsDT = [];
    chonNhieu.forEach(it => {
      demLoai[it.loai] = (demLoai[it.loai] || 0) + 1;
      const obj = timDoiTuong(it.loai, it.id);
      if (obj && obj.nhom_id != null) coNhom = true;
      if (it.loai === "duong_tay" && obj) dsDT.push(obj);
    });
    const chips = Object.entries(demLoai).map(([lo, so]) => `<span class="cn-chip">${so} ${esc(TEN_LOAI_CN[lo] || lo)}</span>`).join("");
    const rongChung = dsDT.length ? (+dsDT[0].rong_m || 6) : 6;
    return dauThe(`☑ Đã chọn ${chonNhieu.length} đối tượng`)
      + `<div class="cn-tom-tat">${chips}</div>`
      + `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">`
      + `<button type="button" class="chinh" data-cn-gom="1" style="flex:1">🔗 Gom nhóm</button>`
      + (coNhom ? `<button type="button" data-cn-tach="1" style="flex:1">🔓 Tách nhóm</button>` : "")
      + `</div>`
      + `<h3>Di chuyển cả cụm (kéo nút ✥ trên bản đồ hoặc bấm mũi tên)</h3>`
      + `<div class="dong"><label>Bước dịch (m)</label><select data-cn-buoc="1">${[1, 3, 5, 10].map(m => `<option value="${m}" ${buocDichNhom === m ? "selected" : ""}>${m} m</option>`).join("")}</select></div>`
      + `<div class="cn-luoi-dieu-huong"><span></span><button type="button" data-cn-dich="0" title="Lên Bắc">↑</button><span></span><button type="button" data-cn-dich="270" title="Sang Tây">←</button><button type="button" disabled style="opacity:.4">✥</button><button type="button" data-cn-dich="90" title="Sang Đông">→</button><span></span><button type="button" data-cn-dich="180" title="Xuống Nam">↓</button><span></span></div>`
      + (dsDT.length ? `<h3>Đổi bề rộng chung (${dsDT.length} đường đi)</h3><div class="dong"><label>Bề rộng (m)</label><input type="number" id="o-cn-rong" min="1.5" max="20" step="0.5" value="${rongChung}" style="width:68px"><button type="button" data-cn-rong="1">Áp dụng</button></div>` : "")
      + `<p class="goi-y">Kéo khung nét đứt trên bản đồ để chọn hàng loạt, hoặc giữ Shift+Click để thêm/bớt từng đối tượng. Kéo nút xanh ✥ ở tâm cụm để dời cả nhóm trực tiếp.</p>`;
  }
  // 0419f (JOB-SUA-23): Thẻ thuyền đang neo — nút "🔥 Cháy chiếc này", "💧 Phun làm mát", dự báo cháy lan thật theo gió & khoảng cách
  function bangThuyen(th) {
    const co = (T.CHAY_THUYEN_CO && T.CHAY_THUYEN_CO[th.co]) || { ten: "Thuyền máy", dai_m: 7.5, rong_m: 2.2 };
    const lan = ketQuaChayLanThuyen();
    const tCh = lan.t_chay[th.id], tuId = lan.tu_nguon[th.id], dLan = lan.kc_lan[th.id];
    const thNguon = tuId != null ? (S.thuyen || []).find(q => q.id === tuId) : null;
    const hGio = Number.isFinite(+S.huong_gio) ? Math.round(+S.huong_gio) : 135;
    let duBaoHtml = "";
    if (th.dang_chay) {
      const dsLanTu = (lan.su_kien || []).filter(sk => sk.tu_id === th.id);
      duBaoHtml = dsLanTu.length
        ? `<p class="canh">🔥 <b>Cháy lan thật:</b> sẽ lan sang ${dsLanTu.map(sk => `<b>${esc(sk.ten)}</b> (phút ${fmt(sk.t_phut)}, cách ${fmt(sk.d_m, 1)} m)`).join("; ")}. Gợi ý chỉ huy: dập chiếc này + phun làm mát chiếc cuối gió!</p>`
        : `<p class="goi-y">🔥 Đang cháy (chưa có thuyền không làm mát nào trong tầm cháy lan ≤ ${T.CHAY_LAN_THUYEN_HANG.tam_lan_max_m} m).</p>`;
    } else if (th.dang_lam_mat) {
      duBaoHtml = `<p class="goi-y">💧 Đang được phun làm mát — <b>chặn cháy lan</b> từ thuyền đang cháy lân cận.</p>`;
    } else if (isFinite(tCh) && thNguon) {
      duBaoHtml = `<p class="canh">⚠️ Dự kiến <b>bắt cháy ở phút ${fmt(tCh)}</b> (lan từ ${esc(thNguon.ten || "Thuyền")} cách ${fmt(dLan, 1)} m, gió ${hGio}°). Bấm <b>💧 Phun làm mát</b> hoặc bố trí lăng làm mát để chặn lan!</p>`;
    }
    const dangChayB4 = S.buoc === 4 && (th.dang_chay || (isFinite(tCh) && S.t >= tCh));
    const damCuaTh = dsDam().find(d => String(d.thuyen_id) === String(th.id));
    const nhayId = damCuaTh ? (damCuaTh.k === 0 ? "0" : String(damCuaTh.id)) : "0";
    return dauThe(`🚤 ${esc(th.ten || co.ten)}`)
      + `<div class="so-to"><div><small>Kích thước</small><b>${co.dai_m}×${co.rong_m}<i> m</i></b></div><div><small>Trạng thái</small><b class="${(th.dang_chay || dangChayB4) ? "canh" : th.dang_lam_mat ? "on" : ""}">${(th.dang_chay || dangChayB4) ? "Đang cháy" : th.dang_lam_mat ? "Làm mát" : "Đang neo"}</b></div></div>`
      + `<button type="button" class="nut-giao-viec-to" data-thuyen-chay="${th.id}" style="margin:6px 0;background:${th.dang_chay ? "#b91c1c" : "#dc2626"}">${th.dang_chay ? "🧯 Tắt trạng thái cháy chiếc này" : "🔥 Cháy chiếc này"}</button>`
      + (!th.dang_chay ? `<button type="button" class="nut-giao-viec-to" data-thuyen-mat="${th.id}" style="margin:4px 0;background:${th.dang_lam_mat ? "#0284c7" : "#475569"}">${th.dang_lam_mat ? "💧 Đang phun làm mát (bấm để tắt)" : "💧 Phun làm mát (chặn cháy lan)"}</button>` : "")
      + (th.dang_chay ? `<button type="button" class="nut-giao-viec-to" data-nhay-nuoc="${nhayId}" style="margin:4px 0;background:#0369a1">🏊 Người trên thuyền nhảy xuống nước</button>` : "")
      + duBaoHtml
      + `<div class="dong"><label>Cỡ thuyền ${GD("Kích thước 3 cỡ thuyền là giả định.")}</label>${chon(Object.entries(T.CHAY_THUYEN_CO).map(([k, o]) => [k, `${o.ten} (${o.dai_m}×${o.rong_m} m)`]), th.co, `data-thuyen="${th.id}" data-f="co"`)}</div>`
      + `<div class="dong"><label>Hướng mũi thuyền</label><span><input type="range" min="0" max="359" value="${+th.huong || 0}" data-thuyen="${th.id}" data-f="huong"> ${+th.huong || 0}°</span></div>`
      + `<p class="goi-y">${esc(T.CHAY_LAN_THUYEN_HANG.nguon)} Thuyền neo là vật cản trên mặt nước (xuồng cứu nạn sẽ đi vòng).</p>`;
  }
  function bangChayThem(c, b) {
    const k = S.chay_them.indexOf(c) + 1, bd = b && b.dam && b.dam[k], tk = KQ.mp && KQ.mp.tKCK ? KQ.mp.tKCK[k] : null;
    const soLang = KQ.tuyen.filter(t => t.dam === k).length;
    return dauThe(`🔥 Điểm cháy ${k + 1}`) + oLoaiChay(String(c.id)) + `<p class="goi-y">Dùng chung loại cơ sở, tốc độ lan, cường độ phun với điểm cháy 1 (bấm 🔥 số 1 để sửa). Lăng phun vào điểm cháy gần đầu lăng nhất.</p>
      <h3>Hình dạng</h3>${oHinhDang(String(c.id), c.goc)}
      ${+c.goc < 360 ? `<div class="dong"><label>Hướng lửa lan</label><span><input type="range" min="0" max="359" value="${c.huong}" data-cthem="${c.id}" data-f="huong"> ${c.huong}°</span></div>` : ""}
      <div class="so-to"><div><small>Bán kính</small><b>${bd ? fmt(bd.L) : 0}<i> m</i></b></div><div><small>Nước cần</small><b>${bd ? fmt(bd.Qcan) : 0}<i> l/s</i></b></div><div><small>Khống chế</small><b class="${tk != null ? "on" : "canh"}">${tk != null ? "phút " + fmt(tk) : "chưa"}</b></div></div>
      <p>${soLang} tuyến lăng đang nhắm điểm này.</p>`;
  }
  function bangVung() {
    let h = dauThe("⬡ Vùng") + `<div class="dong"><label>Loại khu vực</label>${chon(LOAI_VUNG, S.vung.loai, 'data-vung="loai"')}</div><p>Diện tích ${fmt(vungDT(S.vung), 0)} m²</p>`;
    if (S.quet) {
      const m = xeXet(), d_ = { vao: 0, chat: 0, khong: 0, bo: 0 }; let uoc = 0;
      (S.quet.ways || []).forEach(w => { const br = T.beRongDuong(w.tags, D.duong, S.tay_rong[w.id]), tt = br.xe_oto ? trangThaiDuong(br, m) : "bo"; d_[tt] += dai(w.geometry.map(p => [p.lat, p.lon])); if (br.nguon.startsWith("uoc") || br.nguon === "lan") uoc++; });
      h += `<h3>Quét được (OSM)</h3><table class="kq"><tr><td>Nhà</td><td>${S.quet.nha.length}</td></tr><tr><td>Trụ nước</td><td>${S.quet.tru.length}</td></tr></table>
        <h3>Đường cho ${esc(tenNgan(m))}</h3><table class="kq">
        <tr><td>Vào được (≥ 3,5 m)</td><td>${fmt(d_.vao, 0)} m</td></tr><tr><td>Lọt nhưng chật</td><td>${fmt(d_.chat, 0)} m</td></tr>
        <tr><td>Không vào</td><td>${fmt(d_.khong, 0)} m</td></tr><tr><td>Lối bộ</td><td>${fmt(d_.bo, 0)} m</td></tr></table>
        <p class="goi-y">${uoc}/${(S.quet.ways || []).length} đoạn là bề rộng ước ${GD("OSM ít ghi bề rộng. Bấm vào đoạn đường để nhập số đo thật.")}. ${ab("Chuẩn 3,5 m", nguon("qcvn06", 101, "QCVN 06:2022 mục 6.2.1.1"))}; xe lọt đường chật nếu rộng ≥ thân xe + 2 × ${H.le_hai_ben.gia_tri} m ${GD()}.</p>`;
    }
    return h;
  }
  function bangCong(c) {
    const r = +c.rong || H_CONG;
    return dauThe("🚪 Cổng vào") + `<div class="dong"><label>Tên</label><input data-cong="${c.id}" data-f="ten" value="${esc(c.ten)}"></div>
      <div class="dong"><label>Trạng thái</label>${chon([["", "🔓 Cổng mở (xe, người đi qua)"], ["1", "🔒 Cổng bị bịt / khóa"]], c.bi_khoa ? "1" : "", `data-cong="${c.id}" data-f="bi_khoa"`)}</div>
      ${c.bi_khoa ? `<div class="dong"><label>Phá khóa</label><b>${c.xu_ly == null ? "Chưa giao xe" : esc(String(c.xu_ly).startsWith("tb:") ? tenNganXeViec("tb", +String(c.xu_ly).slice(3)) : "Xe " + (S.xe.findIndex(x => x.id === c.xu_ly) + 1))}</b></div>` : ""}
      <div class="dong"><label>Rộng cổng</label><span style="display:flex;flex-wrap:wrap;align-items:center;gap:4px"><input type="range" min="1.5" max="15" step="0.5" value="${r}" data-cong="${c.id}" data-f="rong" style="min-width:56px;flex:1 1 56px"> <input type="number" min="0.8" max="20" step="0.1" style="width:50px;min-width:50px;flex:none" value="${r}" data-cong="${c.id}" data-f="rong"> m${GD("Nới rộng hoặc thu hẹp cổng sẽ cập nhật ngay hình cổng và kiểm tra xe có lọt qua hay không.")}</span></div>
      <p class="goi-y">Bật <b>Cổng bị bịt / khóa</b> để chặn xe, vòi và tia nước mà không cần ghép vật cản đè lên cổng (nhẹ máy hơn nhiều).</p>`;
  }
  // Thẻ xe kiểu Ô TO (người dùng chê dạng form 28/11/2026): bấm ô để đổi, kéo ô thiết bị thả ra bản đồ; số liệu, nguồn thu vào "Số liệu chi tiết".
  const HINH_VAI = { chi_huy: "chi_huy", lai_xe: "lai_xe", so_1: "cam_lang", so_2: "keo_voi", so_3: "vac_cuon", so_4: "vac_cuon", trinh_sat: "trinh_sat" };
  const TEN_VAI = { chi_huy: "Chỉ huy xe", lai_xe: "Lái xe", so_1: "Số 1", so_2: "Số 2", so_3: "Số 3", so_4: "Số 4", trinh_sat: "Trinh sát" };
  const oNho = (attrs, img, ten, phu, lop) => `<div class="o-the${lop ? " " + lop : ""}" ${attrs}>${img}<b>${ten}</b>${phu ? `<small>${phu}</small>` : ""}</div>`;
  const anh = (src, fb) => { const m = /^hinh\/o\/(\w+)\.png$/.exec(src || ""); const s = (m && O2D.has(m[1])) ? `hinh/o2d/${m[1]}.svg?v=0423j` : src; return `<img src="${s}" alt="" draggable="false"${fb ? ` data-fb-src="${esc(fb)}"` : ""} data-fb-vis="1">`; };
  // JOB-SUA-7 (Mục 6): Chuỗi việc từng đoạn trên nền sáng (không trục thời gian, không cắt chữ, cùng nhóm sáng lên khi rê chuột, kéo thả đổi thứ tự / chuyển người)
  function gomViecNgan(loaiXe, obj, n, kh) {
    const tDen = +obj.t_den || 0;
    const ra = [];
    let moTaGoc = ""; // 04/12: chữ việc gốc theo giáo trình, để bấm ô ra chi tiết cụ thể
    const them = (ma, icon_, ten, cls, nhom, t0, t1, pDich) => {
      if (ma === "phun" && n.vai === "so_2" && ten === "Phun nước") { ma = "phu_lang"; ten = "Phụ lăng"; } // 04/12: số 2 phụ lăng, không ghi "phun" trùng số 1
      const mt = (moTaGoc || "").trim();
      if (ra.length && ra[ra.length - 1].ma === ma && ra[ra.length - 1].nhom === nhom) {
        const cu = ra[ra.length - 1];
        cu.t1 = Math.max(cu.t1, t1); cu.t0 = Math.min(cu.t0, t0);
        if (mt && !cu.mo_ta.includes(mt)) cu.mo_ta.push(mt);
        return;
      }
      ra.push({ ma, icon: icon_, ten, cls, nhom, t0, t1, p: pDich, mo_ta: mt ? [mt] : [] });
    };
    const tuXe = loaiXe === "xe" ? S.tuyen.filter(t => t.xe === obj.id) : [];
    const pLua0 = tuXe[0] && tuXe[0].diem ? tuXe[0].diem[tuXe[0].diem.length - 1] : (S.chay ? [S.chay.lat, S.chay.lng] : [obj.lat, obj.lng]);
    const nhomTu0 = tuXe[0] ? ("tuyen:" + tuXe[0].id) : ("xe:" + obj.id);
    if (kh && kh.lich) {
      const ls = kh.lich.filter(e => e.nguoi === n.so).sort((a, b) => a.tu_phut - b.tu_phut);
      // 04/12 (Claude sửa): xếp việc theo VAI trước, chữ việc sau — chỉ huy không bơm/phun, lái xe chỉ bơm (+ lấy nước trụ)
      const vai = n.vai || "";
      ls.forEach(e => {
        const v = (e.viec || "").toLowerCase();
        moTaGoc = e.viec || "";
        if (vai === "chi_huy") { // chỉ huy: chỉ huy / trinh sát, không làm việc tay chân
          if (/cứu|nạn/.test(v)) return;
          them("chi_huy", "🎖", /trinh sát/.test(v) ? "Trinh sát" : "Chỉ huy", "lo-ch", "xe:" + obj.id, e.tu_phut, e.den_phut, pLua0); return;
        }
        if (vai === "lai_xe") { // lái xe: có cháy thì trực bơm (+ lấy nước trụ); không có việc cháy thì Trực xe (bỏ qua "xuống xe")
          if (/xuống xe/.test(v)) return;
          if (/trụ|ống hút|nguồn nước/.test(v)) them("lay_nuoc", "🚰", "Lấy nước", "lo-nuoc", "tru:" + (obj.tru_id || obj.id), e.tu_phut, e.den_phut, [obj.lat, obj.lng]);
          else if (/trực xe|giữ liên lạc/.test(v) && !/bơm/.test(v)) them("truc_xe", "🚗", "Trực xe", "lo-cho", "xe:" + obj.id, e.tu_phut, e.den_phut, [obj.lat, obj.lng]);
          else them("bom", "⚙", "Trực bơm", "lo-bom", "xe:" + obj.id, e.tu_phut, e.den_phut, [obj.lat, obj.lng]);
          return;
        }
        // Gộp việc nhỏ lặt vặt (xuống xe, lấy vòi, nối đầu nối, chờ nước…) vào việc chính — nhưng giữ dòng có rải/trực/phun
        if (/xuống xe|lấy vòi|lấy cuộn|nối họng|nối đầu nối|chờ nước|mang cuộn|chuẩn bị bơm|ra lăng|lắp vòi/.test(v) && !/rải|trực|phun|cầm lăng/.test(v)) return;
        if (/rải vòi/.test(v) && /cầm lăng/.test(v)) { // "rải vòi, cầm lăng" = 2 ô nối nhau
          const giua = (e.tu_phut + e.den_phut) / 2;
          them("rai_voi", "〰", "Rải vòi", "lo-rai", nhomTu0, e.tu_phut, giua, pLua0);
          them("phun", "💧", "Phun nước", "lo-phun", nhomTu0, giua, e.den_phut, pLua0); return;
        }
        if (/cứu|nạn|sơ cứu|cắt phá|chống đỡ/.test(v)) them("cuu_nan", "🚑", "Cứu nạn", "lo-cn", "cn:" + obj.id, e.tu_phut, e.den_phut, [obj.lat, obj.lng]);
        else if (/^phun|cầm lăng|điều khiển lăng/.test(v) || (/phun/.test(v) && !/hỗ trợ|bơm/.test(v))) them("phun", "💧", "Phun nước", "lo-phun", nhomTu0, e.tu_phut, e.den_phut, pLua0);
        else if (/hỗ trợ lăng|hỗ trợ cầm lăng|giữ vòi|lên hỗ trợ/.test(v)) them("phu_lang", "💧", "Phụ lăng", "lo-phun", nhomTu0, e.tu_phut, e.den_phut, pLua0);
        else if (/trụ|ống hút|máy bơm ra nguồn/.test(v)) them("lay_nuoc", "🚰", "Lấy nước", "lo-nuoc", "tru:" + (obj.tru_id || obj.id), e.tu_phut, e.den_phut, [obj.lat, obj.lng]);
        else if (/rải vòi/.test(v)) them("rai_voi", "〰", "Rải vòi", "lo-rai", nhomTu0, e.tu_phut, e.den_phut, pLua0);
        else if (/trực|trông đường vòi|vá vòi|sửa đường vòi|thay vòi|vận chuyển vòi|hỗ trợ triển khai|gỡ vòi/.test(v)) them("truc_voi", "🧰", "Trực vòi", "lo-rai", nhomTu0, e.tu_phut, e.den_phut, pLua0);
        else if (/đường băng|dải ngăn cháy/.test(v)) them("duong_bang", "🪓", "Mở đường băng", "lo-vc", "db:" + obj.id, e.tu_phut, e.den_phut, e.den || pLua0);
        else if (/cầu dao|van gas|lưới điện/.test(v)) them("cat_dien", "⚡", "Cắt nguồn", "lo-vc", "cd:" + obj.id, e.tu_phut, e.den_phut, [obj.lat, obj.lng]);
        else if (/vật cản|don_vc/.test(v)) them("vat_can", "🪓", "Dọn cản", "lo-vc", "vc:" + obj.id, e.tu_phut, e.den_phut, [obj.lat, obj.lng]);
        else if (/cảnh giới|chốt chặn/.test(v)) them("canh_gioi", "🚧", "Cảnh giới", "lo-cho", "xe:" + obj.id, e.tu_phut, e.den_phut, [obj.lat, obj.lng]);
        else if (/bọt|ezectơ/.test(v)) them("bot", "🫧", "Cấp bọt", "lo-rai", nhomTu0, e.tu_phut, e.den_phut, pLua0);
        else if (/chờ việc|dự bị|nhiệm vụ khác/.test(v)) them("cho", "⏸", "Chờ lệnh", "lo-cho", "xe:" + obj.id, e.tu_phut, e.den_phut, [obj.lat, obj.lng]);
      });
    } else {
      const cd = (obj.chi_dinh || {})[n.so];
      if (cd && cd.length) {
        cd.forEach(q => them(q.viec, "🎯", (q.nhan || VIEC[q.viec] || q.viec).slice(0, 14), "lo-rai", "cd:" + obj.id, tDen, tDen + 2, q.p || [obj.lat, obj.lng]));
      } else {
        const v = (n.viec || "").toLowerCase();
        // 04/12 (Claude kiểm bài Anti): nhãn kíp xe hỗ trợ theo VIỆC ĐÃ GIAO, không theo chữ mặc định của vị trí (vd CNCH chỉ nhận dọn vật cản mà lái xe ghi "Cấp nước", số 3–4 ghi "Cứu nạn")
        const vhT = loaiXe === "tb" && typeof viecCuaXeHoTro === "function" ? viecCuaXeHoTro(obj) : null;
        const p0 = [obj.lat, obj.lng];
        // 0418j: Phân công rõ ràng theo VIỆC THẬT — người thêm (n.them) mặc định Đang rảnh; không bao giờ gán Cứu nạn khi không có nạn nhân!
        if (vhT && !vhT.coViec) {
          if (obj.ma === "xe_chi_huy" && n.vai === "chi_huy") them("chi_huy", "🎖", "Chỉ huy hiện trường", "lo-ch", "tb:" + obj.id, tDen, 60, p0);
          else if (n.vai === "lai_xe") them("truc_xe", "🚗", "Trực xe", "lo-cho", "tb:" + obj.id, tDen, 60, p0);
          else them("cho", "⏸", "Đang rảnh", "lo-cho", "tb:" + obj.id, tDen, 60, p0);
        } else if (vhT && n.them) {
          const lb_ = laXeBon(obj) ? lichXeBon(obj) : null;
          if (lb_ && lb_.doan.some(d => d.so === n.so)) them("lay_nuoc", "🚰", "Cấp nước", "lo-nuoc", "bon:" + obj.id, tDen, 60, p0);
          else them("cho", "⏸", "Đang rảnh", "lo-cho", "tb:" + obj.id, tDen, 60, p0);
        } else if (vhT && obj.ma === "xe_thang") {
          if (n.vai === "lai_xe") them("bom", "⚙", "Vận hành", "lo-bom", "tb:" + obj.id, tDen, 60, p0);
          else if (n.vai === "chi_huy") them(vhT.coChay ? "phun" : "chi_huy", vhT.coChay ? "💧" : "🎖", vhT.coChay ? "Xe thang" : "Chỉ huy", vhT.coChay ? "lo-phun" : "lo-ch", "tb:" + obj.id, tDen, 60, pLua0);
          else if (vhT.coChay) them("phun", "💧", "Phun cao", "lo-phun", "tb:" + obj.id, tDen, 60, pLua0);
          else if (vhT.cnTrucTiep.length) them("cuu_nan", "🚑", "Cứu nạn", "lo-cn", "cn:" + obj.id, tDen, 60, p0);
          else them("cho", "⏸", "Đang rảnh", "lo-cho", "tb:" + obj.id, tDen, 60, p0);
        } else if (vhT && n.vai === "lai_xe") {
          if (vhT.dsVoiBon.length) them("lay_nuoc", "🚰", "Cấp nước", "lo-nuoc", "bon:" + obj.id, tDen, 60, p0);
          else them("bom", "⚙", "Vận hành", "lo-bom", "tb:" + obj.id, tDen, 60, p0);
        } else if (vhT && n.vai === "y_te") {
          if (vhT.cnTrucTiep.length || (S.cuu_nan || []).some(c => { const l = lichCuuNan(c); return l && l.ct && l.ct.id === obj.id; })) them("cuu_nan", "🚑", "Cứu nạn", "lo-cn", "cn:" + obj.id, tDen, 60, p0);
          else them("cho", "⏸", "Đang rảnh", "lo-cho", "tb:" + obj.id, tDen, 60, p0);
        } else if (vhT && n.vai === "csgt") {
          them("canh_gioi", "🚧", "Phân luồng", "lo-vc", "tb:" + obj.id, tDen, 60, p0);
        } else if (vhT && n.vai === "dien_luc") {
          them("cat_dien", "⚡", "Cắt nguồn", "lo-vc", "cd:" + obj.id, tDen, 60, p0);
        } else if (vhT) {
          const coCN = vhT.cnTrucTiep.length > 0;
          const coChayT = !!(vhT.coChay || vhT.vg.some(q => q.loai_viec === "chay"));
          const coVC = !!(vhT.vcGiao.length || vhT.vg.some(q => q.loai_viec === "vat_can" || q.loai_viec === "cong_khoa"));
          const coCD = vhT.vg.some(q => q.loai_viec === "cau_dao");
          const coCS = vhT.vg.some(q => q.loai_viec === "chieu_sang");
          const coHK = vhT.vg.some(q => q.loai_viec === "hut_khoi");
          if (coCN) them("cuu_nan", "🚑", "Cứu nạn", "lo-cn", "cn:" + obj.id, tDen, 60, p0);
          if (coChayT) {
            if (n.vai === "chi_huy") them("chi_huy", "🎖", "Chỉ huy phun", "lo-ch", "tb:" + obj.id, tDen, 60, pLua0);
            else them("phun", "💧", laXuong(obj) ? "Phun trên xuồng" : "Chữa cháy", "lo-phun", "tb:" + obj.id, tDen, 60, pLua0);
          }
          if (coVC) them("vat_can", "🪓", "Dọn cản", "lo-vc", "vc:" + obj.id, tDen, 60, p0);
          if (coCD) them("cat_dien", "⚡", "Cắt nguồn", "lo-vc", "cd:" + obj.id, tDen, 60, p0);
          if (coCS) them("chieu_sang", "🔦", "Chiếu sáng", "lo-vc", "tb:" + obj.id, tDen, 60, p0);
          if (coHK) them("hut_khoi", "💨", "Hút khói", "lo-vc", "tb:" + obj.id, tDen, 60, p0);
          if (!coCN && !coChayT && !coVC && !coCD && !coCS && !coHK && vhT.dsVoiBon.length) them("lay_nuoc", "🚰", "Cấp nước", "lo-nuoc", "bon:" + obj.id, tDen, 60, p0);
          if (!ra.length) them("cho", "⏸", "Đang rảnh", "lo-cho", "tb:" + obj.id, tDen, 60, p0);
        } else them("cho", "⏸", "Đang rảnh", "lo-cho", "tb:" + obj.id, tDen, 60, p0);
      }
    }
    if (loaiXe === "xe") {
      (S.cuu_nan || []).filter(c => c.xe === obj.id && (c.nguoi || []).map(Number).includes(n.so)).forEach(cnN => { const l = lichCuuNan(cnN); moTaGoc = `tới nạn nhân ${(S.cuu_nan || []).indexOf(cnN) + 1}, sơ cứu nhanh rồi ${((CACH_CUU[cnN.cach] || {}).ten || "khiêng").replace(/ (.*)/, "").toLowerCase()} ra chỗ an toàn`; them("cuu_nan", "🚑", "Cứu nạn", "lo-cn", "cn:" + cnN.id, l ? l.t0 : tDen, l ? l.t3 : tDen + 1, [cnN.lat, cnN.lng]); });
    }
    if (!ra.length) them("cho", "⏸", "Chờ việc", "lo-cho", "xe:" + obj.id, tDen, 60, [obj.lat, obj.lng]);
    ra.sort((a, b) => a.t0 - b.t0); // 04/12: kíp tính theo thời gian — việc nào làm trước đứng trước
    // việc trực lâu dài bị cứu nạn chen giữa thì tách 2 ô: trực › cứu nạn › trực lại
    ra.filter(v => v.ma === "cuu_nan").forEach(c => {
      ra.slice().forEach(v => { if (v !== c && v.ma !== "cuu_nan" && v.t0 < c.t0 - 0.01 && v.t1 > c.t1 + 0.01) { ra.push(Object.assign({}, v, { t0: c.t1, mo_ta: (v.mo_ta || []).slice() })); v.t1 = c.t0; } });
    });
    ra.sort((a, b) => a.t0 - b.t0);
    // 04/12 (ní): "chờ lệnh thì cũng ko đúng, cứ ko có gì mới là chờ lệnh nha" -> có việc thật thì bỏ hết ô Chờ lệnh chen giữa/cuối!
    if (ra.some(v => v.ma !== "cho")) {
      for (let i = ra.length - 1; i >= 0; i--) { if (ra[i].ma === "cho") ra.splice(i, 1); }
    }
    const ngId = `${loaiXe}:${obj.id}:${n.so}`;
    const tt = S.thu_tu_viec && S.thu_tu_viec[ngId];
    if (Array.isArray(tt) && tt.length) {
      ra.sort((a, b) => {
        const ia = tt.indexOf(a.ma), ib = tt.indexOf(b.ma);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      });
    }
    return ra;
  }
  function daiGioKipMini(loaiXe, obj, dsKip) {
    const kh = loaiXe === "xe" ? (KQ.keHoach && KQ.keHoach[obj.id]) : null;
    const TEN_V = { chi_huy: "Chỉ huy", lai_xe: "Lái xe", so_1: "Số 1", so_2: "Số 2", so_3: "Số 3", so_4: "Số 4", y_te: "Y tế", csgt: "CSGT", dien_luc: "Điện lực", trinh_sat: "Trinh sát" };
    const MAU_NHOM = ["#2563eb", "#059669", "#d97706", "#9333ea", "#dc2626", "#0891b2"];
    const laKT = loaiXe === "xe" && !!mauXe(obj.mau).khieng_tay;
    const hangData = dsKip.map(n => ({ n, ten: (laKT && n.vai === "lai_xe") ? "Trực bơm" : ((loaiXe === "xe" && n.so >= 7) ? ("Số " + (n.so - 2)) : (TEN_V[n.vai] || (/^so_(\d+)$/.test(n.vai || "") ? "Số " + n.vai.slice(3) : "Số " + n.so))), viecs: gomViecNgan(loaiXe, obj, n, kh) }));
    // Gom danh sách những người làm chung từng nhóm (cùng lăng / cùng tuyến / cùng nạn nhân)
    const nhomNguoi = {};
    hangData.forEach(hd => hd.viecs.forEach(v => {
      if (!nhomNguoi[v.nhom]) nhomNguoi[v.nhom] = new Set();
      nhomNguoi[v.nhom].add(hd.ten);
    }));
    const nhomKeys = Object.keys(nhomNguoi).filter(k => nhomNguoi[k].size >= 2);
    const mauNhom = k => { const i = nhomKeys.indexOf(k); return i >= 0 ? MAU_NHOM[i % MAU_NHOM.length] : ""; };
    let h = `<div class="kip-chuoi">`;
    hangData.forEach(hd => {
      const n = hd.n, ngId = `${loaiXe}:${obj.id}:${n.so}`;
      const hinh = HINH_VAI[n.vai] || (n.vai === "y_te" ? "y_te" : n.vai === "csgt" ? "csgt" : n.vai === "dien_luc" ? "dien_luc" : "chien_si");
      const attrMenu = loaiXe === "xe" ? `data-kip-menu-xe="${obj.id}:${n.so}"` : `data-kip-menu-tb="${obj.id}:${n.so}"`;
      h += `<div class="kip-row" ${attrMenu} data-kip-ng="${ngId}" data-kip-vai="${esc(n.vai)}">`
        + `<span class="kip-nguoi" data-b3-giao="${loaiXe}:${obj.id}:${n.so}" title="Bấm để giao việc trên bản đồ · Chuột phải đổi việc"><img src="hinh/nguoi/${hinh}.png" alt="" data-fb-an="1"><b>${esc(hd.ten)}</b></span>`
        + `<div class="kip-viec-ds">`
        + hd.viecs.map((v, idx) => {
          const mN = mauNhom(v.nhom);
          const cung = nhomNguoi[v.nhom] && nhomNguoi[v.nhom].size >= 2 ? `Cùng: ${[...nhomNguoi[v.nhom]].join(", ")}` : "";
          const dangLam = S.buoc === 4 && S.t >= v.t0 - 0.05 && S.t <= v.t1 + 0.05;
          const tip = `${v.ten}${cung ? " · " + cung : ""} (bấm xem · kéo đổi thứ tự · chuột phải bỏ)`;
          return (idx > 0 ? `<span class="viec-mui-ten">›</span>` : "")
            + `<span class="viec-o ${v.cls}${dangLam ? " dang-lam" : ""}" draggable="true" data-viec-o="${ngId}|${v.ma}|${idx}" data-nhom-viec="${esc(v.nhom)}" data-ct-viec="${esc(JSON.stringify({ ng: hd.ten, ten: v.ten, icon: v.icon, mo_ta: v.mo_ta || [], cung: nhomNguoi[v.nhom] && nhomNguoi[v.nhom].size >= 2 ? [...nhomNguoi[v.nhom]].filter(t => t !== hd.ten) : [], t0: v.t0, t1: v.t1 }))}" data-nhay-t="${v.t0.toFixed(2)}" data-nhay-p="${v.p ? v.p[0].toFixed(6) + "," + v.p[1].toFixed(6) : ""}" title="${esc(tip)}">${mN ? `<i class="cham-nhom" style="background:${mN}"></i>` : ""}${v.icon} ${esc(v.ten)}</span>`;
        }).join("")
        + `</div></div>`;
    });
    return h + `</div>`;
  }
  function oTenXe(loai, x, tenMacDinh) {
    return `<label class="the-ten-xe"><span>Tên xe</span><input type="text" maxlength="60" data-ten-xe="${loai}:${x.id}" value="${esc(x.ten_rieng)}" placeholder="${esc(tenMacDinh)}" title="${esc(x.ten_rieng || tenMacDinh)}"></label>`;
  }
  function oGiaoViecXe(loai, id, { dang, nhay, daCoViec, minhHoa, moTa } = {}) {
    const attrs = `type="button" data-bat-giao-xe="${loai}:${id}" aria-pressed="${!!dang}"`;
    if (daCoViec) return `<button ${attrs} class="tt-them${dang ? " dang" : ""}"><img src="hinh/o2d/huong_xe_vao.svg" alt=""> Bấm vào bản đồ để thêm việc</button>`;
    const hinh = minhHoa
      ? minhHoa.map(ma => `<img src="hinh/o2d/${ma}.svg" alt="">`)
      : ["dam_chay", "nan_nhan", "tru_nuoc"].map(ma => `<img src="hinh/o/${ma}.png" alt="">`);
    return `<button ${attrs} class="o-trien-khai${nhay ? " nhay-giao" : ""}${dang ? " dang" : ""}">
      <b class="otk-tieu-de">Triển khai công việc</b>
      <span class="otk-hinh">${hinh.join('<i aria-hidden="true">➜</i>')}</span>
      <span class="otk-chu">Bấm vào bản đồ để triển khai công việc</span>
      ${moTa ? `<small>${esc(moTa)}</small>` : ""}
    </button>`;
  }
  function bangXe(x, b) {
    const m = mauXe(x.mau), tt = KQ.tuyen.filter(t => t.goc.xe === x.id), Qx = tt.reduce((s, t) => s + t.Q, 0), het = KQ.mp && KQ.mp.hetNuoc[x.id];
    const cap = KQ.cap[x.id], khac = S.xe.filter(v => v.id !== x.id && mauXe(v.mau).tec_l > 0), so = S.xe.indexOf(x) + 1;
    const nhay = xeVuaTha && xeVuaTha.loai === "xe" && xeVuaTha.id === x.id;
    const xeChu = m.khieng_tay && x.thuoc_xe != null ? S.xe.find(v => v.id === x.thuoc_xe) : null;
    const tieuDeXe = m.khieng_tay ? "Bơm khiêng tay" : tenNganXeViec("xe", x.id);
    const phuDeXe = m.khieng_tay ? (xeChu ? `Hạ từ Xe ${S.xe.indexOf(xeChu) + 1} · ${tenNgan(mauXe(xeChu.mau))}` : "Của cơ sở / nhà dân tại chỗ") : tenNgan(m);
    let h = `<div class="dau-xe">${anh(`hinh/o/${x.mau}.png`, `hinh/xe/${x.mau}.png`)}<div><h2>${esc(tieuDeXe)}<button class="dong-the" title="Đóng">✕</button></h2><div class="ten-xe">${esc(phuDeXe)}</div></div></div>`;
    if (!m.khieng_tay) h += oTenXe("xe", x, "Xe " + so);
    if (m.khieng_tay) {
      const dsXeCC = S.xe.filter(v => !mauXe(v.mau).khieng_tay), _nc = window.AppModules.nutChon;
      h += `<div style="margin:6px 0 8px"><h3>Nguồn gốc máy bơm <small style="font-weight:400;color:#64748b">(mỗi xe CC chỉ có 1 bơm)</small></h3><div class="chip-tb">`
        + _nc({ attrs: `data-dat-xe="${x.id}:thuoc_xe:"`, dang: x.thuoc_xe == null, icon: "🏠", label: "Cơ sở / nhà dân (0')" })
        + dsXeCC.map(v => {
          const iXe = S.xe.indexOf(v) + 1;
          const daCoKhac = S.xe.some(b => b.id !== x.id && b.thuoc_xe === v.id);
          const dangChonXe = x.thuoc_xe === v.id;
          return _nc({ attrs: `data-dat-xe="${x.id}:thuoc_xe:${v.id}"`, dang: dangChonXe, disabled: daCoKhac, title: daCoKhac ? "Xe này đã hạ bơm khiêng tay khác" : "", ma: v.mau, icon: "🚒", label: `Hạ từ Xe ${iXe}${daCoKhac ? " (đã hạ)" : ""}` });
        }).join("")
        + `</div></div>`;
    }
    // JOB-SUA-4 (Mục 5): Nút Giao việc to nhất đặt ngay dưới tên xe
    const dangGiaoXe = xeDangGiao && xeDangGiao.loai_xe === "xe" && xeDangGiao.xe_id === x.id;
    // 04/12 (ní gửi mẫu ô "Thả tập tin vào đây"): chưa có việc -> ô nét đứt to "Bấm vào bản đồ để triển khai công việc"; có việc -> danh sách thứ tự việc
    {
      const dsTT = thuTuViecXe(x), dsV = dsViecCanXuLy();
      if (!dsTT.length) {
        h += oGiaoViecXe("xe", x.id, { dang: dangGiaoXe, nhay, moTa: "lửa · nạn nhân · trụ nước · cầu dao · vật cản · thiết bị" });
      } else {
        h += `<div class="tt-viec"><div class="tt-dau"><h3>Thứ tự việc</h3>${dsTT.length >= 2 ? `<button type="button" data-tt-sap-xep="xe:${x.id}" title="Tự sắp xếp theo ưu tiên: Cứu nạn → Cắt nguồn → Chữa cháy → Dọn cản" style="margin-left:auto;padding:2px 7px;font-size:11px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;font-weight:600">⚡ Sắp xếp hợp lý</button>` : `<small>bấm bản đồ để thêm việc</small>`}</div>`
          + dsTT.map((g, i) => {
            const v = dsV.find(q => q.loai === g.loai_viec && String(q.id) === String(g.viec_id));
            const tuRaXu = g.loai_viec === "chay" && !S.tuyen.some(t => t.xe === x.id && t.ra_xuong == null)
              ? (S.tuyen || []).find(t => t.xe === x.id && t.ra_xuong != null) : null;
            const ten = g.loai_viec === "chay"
              ? (tuRaXu ? `Lên ${tenNganXeViec("tb", tuRaXu.ra_xuong)} triển khai đội hình · ${v ? v.ten : "đám cháy"}` : `Triển khai đội hình chữa cháy · ${v ? v.ten : "đám cháy"}`)
              : g.loai_viec === "nan_nhan" ? `Cứu ${v ? v.ten.toLowerCase() : "nạn nhân"}` : (v ? v.ten : g.loai_viec);
            const icTT = tuRaXu ? "🚤" : (v ? v.icon : "•");
            const MAU_BUOC_TT = ["#dc2626", "#2563eb", "#16a34a", "#d97706", "#7c3aed"];
            const mauB = MAU_BUOC_TT[Math.min(MAU_BUOC_TT.length - 1, i)];
            return `<div class="tt-dong" data-chon-viec-giao="${g.id}"${dsTT.length > 1 ? ` draggable="true" data-tt-keo="${x.id}:${g.id}" title="Kéo thả để đổi thứ tự"` : ""}><em style="background:${mauB};color:#fff">${i + 1}</em><span>${icTT} ${esc(ten)}</span>`
              + `<button type="button" data-tt-viec="${x.id}:${g.id}:-1" title="Lên trước"${i === 0 ? " disabled" : ""}>↑</button>`
              + `<button type="button" data-tt-viec="${x.id}:${g.id}:1" title="Xuống sau"${i === dsTT.length - 1 ? " disabled" : ""}>↓</button>`
              + `<button type="button" data-bo-viec-giao="${g.id}" title="Bỏ việc">✕</button></div>`;
          }).join("")
          + oGiaoViecXe("xe", x.id, { dang: dangGiaoXe, daCoViec: true }) + `</div>`;
      }
    }
    const conTec = m.tec_l && x.nguon !== "tru" && b ? b.nuoc[x.id] : null;
    const truNoi = truCuaXe(x);
    const dsBonCap = (S.thiet_bi || []).filter(t => laXeBon(t) && Array.isArray(t.cap_cho) && t.cap_cho.includes("xe:" + x.id));
    const coAoHo = !!(m.khieng_tay && x.nguon === "ao_ho");
    const xeCapKT = m.khieng_tay ? xeCapBomKT(x) : null;
    const coNuocKT = !!(truNoi || coAoHo || dsBonCap.length || xeCapKT);
    const nhanNguonKT = xeCapKT ? "Xe " + (S.xe.indexOf(xeCapKT) + 1) : truNoi ? (truNoi.ma === "nguon_nuoc" ? "ao/hồ/sông" : (truNoi.ma === "may_bom_noi" ? "bơm nổi" : "trụ")) : coAoHo ? "ao/hồ/bể" : dsBonCap.length ? "xe bồn" : "thiếu nước!";
    h += `<div class="so-to">
      <div><small>Tới phút</small><b>${fmt(x.t_den)}</b></div>
      <div><small>Nước ra</small><b class="${Qx > m.bom_lpm / 60 ? "canh" : ""}">${fmt(Qx)}<i> l/s</i></b></div>
      <div><small>${m.tec_l && x.nguon !== "tru" ? "Hết téc" : "Nguồn"}</small><b class="${(m.khieng_tay ? !coNuocKT : het != null) ? "canh" : "on"}">${m.tec_l && x.nguon !== "tru" ? (het != null ? "phút " + fmt(het) : "đủ 60'") : (m.khieng_tay ? nhanNguonKT : "trụ")}</b></div></div>`;
    if (m.khieng_tay && !coNuocKT) h += `<p class="canh">⚠️ Bơm khiêng tay không có téc nước — chưa nối nguồn hút nên chưa bơm được. Chọn nguồn bên dưới (ao/hồ/sông/bể, trụ nước, bơm nổi, xe bồn hoặc xe chữa cháy cấp).</p>`;
    if (conTec != null && m.tec_l) h += `<div class="thanh-tec" title="Còn ${fmt(conTec, 0)} / ${fmt(m.tec_l, 0)} L ở phút ${fmt(S.t)}"><span style="width:${Math.max(0, Math.min(100, conTec / m.tec_l * 100))}%"></span><em>Téc còn ${fmt(conTec, 0)} L</em></div>`;
    if (x.loi) h += `<p class="canh">${esc(x.loi)}</p>`;
    if (x._duong_chan) {
      const dc = x._duong_chan;
      h += `<div class="ds-giao-muc" style="border-color:#f59e0b;background:#fffbeb"><div><b>🚧 Đường vào bị chắn (${esc(dc.ten)})</b><small>${x.chon_duong_vao === "vong" ? `Đang đi vòng (+${fmt(dc.them_m, 0)} m · +${fmt(dc.them_phut, 1)}')` : `Đang đợi dọn/sơ tán xong (phút ${fmt(dc.t_doi, 1)}')`}</small></div><button type="button" data-hoi-duong="xe:${x.id}">Chọn lại</button></div>`;
    }
    // JOB-SUA-4 (Mục 5): Dải thời gian kíp mini thay cho lưới ô người, giữ ± số người ở góc
    {
      const kh = KQ.keHoach && KQ.keHoach[x.id];
      const kipHien = x.kip != null ? +x.kip : (m.khieng_tay ? 4 : 6);
      const dsKip = (kh && kh.nguoi && kh.nguoi.length) ? kh.nguoi : kipMacDinhXeCC(x, kipHien);
      h += `<div class="dong" style="margin-top:8px"><h3 style="margin:0">Kíp người (${dsKip.length})</h3><span class="sua-sl"><button data-kip-doi="${x.id}:-1" title="Giảm">−</button><em>${kipHien}</em><button data-kip-doi="${x.id}:1" title="Tăng">＋</button></span></div>`;
      if (x._bo_sung > 0) h += `<p class="goi-y">Đã được bổ sung +${x._bo_sung} chiến sĩ từ xe chở quân / tiểu đội.</p>`;
      if (x._thieu_nguoi > 0) h += `<p class="canh">Thiếu ${x._thieu_nguoi} người cho bài đội hình hiện tại.</p>`;
      if (x._tu_chuyen_tru) h += `<p class="goi-y">💧 Téc sắp hết: tự chuyển sang lấy nước trụ từ phút ${fmt(x._tu_chuyen_tru.t0)}.</p>`;
      h += daiGioKipMini("xe", x, dsKip);
      // 04/12: nạn nhân đã nằm trong "Thứ tự việc" — bỏ danh sách trùng ở đây
    }
    // JOB-SUA-4 (Mục 5) + 0417n: Bỏ 3 nút Nguồn nước thủ công (tránh lệch vòi thật); hiển thị tự động từ téc xe + vòi trụ/xe bồn đang nối
    {
      const dhTu = KQ.keHoach && KQ.keHoach[x.id] && KQ.keHoach[x.id].doi_hinh;
      const gyDH = goiYDoiHinh(x), xpDs = dsXP();
      const dsTruNguon = (S.thiet_bi || []).filter(laNguonNuoc);
      const _nc = window.AppModules.nutChon;
      const chipNguon = tr => {
        const d_ = kc([tr.lat, tr.lng], [x.lat, x.lng]);
        const quaTam = tr.ma === "nguon_nuoc" && d_ > tamLayNuoc(tr);
        const dangNoi = x.tru_id === tr.id && x.nguon === "tru";
        const tenN = tr.ma === "nguon_nuoc" ? "Ao/Hồ" : (tr.ma === "may_bom_noi" ? "Bơm nổi" : "Trụ");
        const icDu = tr.ma === "nguon_nuoc" ? "🌊" : (tr.ma === "may_bom_noi" ? "⛽" : "🚰");
        return _nc({
          attrs: `data-tru-cap="${tr.id}:xe:${x.id}"`, dang: dangNoi, disabled: quaTam,
          title: quaTam ? `Cách ${fmt(d_, 0)} m > ${KC_ONG_HUT} m (tầm 2 ống hút): đưa xe lại sát bờ hoặc dùng Bơm nổi / Bơm khiêng tay` : "",
          ma: tr.ma, icon: icDu, label: `${tenN} (${fmt(d_, 0)} m${quaTam ? " · >8m" : ""})`
        });
      };
      const bomKTCap = !m.khieng_tay ? S.xe.find(b => mauXe(b.mau).khieng_tay && String(b.id) === String(x.nguon)) : null;
      // 0427cl26: mục dưới chỉ còn chiều bơm hút nguồn rồi đẩy vòi A lên xe / xe bồn (chiều xe cấp cho bơm nằm ở Nguồn nước)
      const dsCapKT = m.khieng_tay ? (
        S.xe.filter(v => !mauXe(v.mau).khieng_tay).map(v => _nc({
          attrs: `data-kt-len="${x.id}:xe:${v.id}"`, dang: String(v.nguon) === String(x.id),
          title: "Bơm hút ao/hồ/trụ rồi đẩy vòi A tiếp nước lên xe",
          ma: v.mau, icon: "🚒", label: `Xe ${S.xe.indexOf(v) + 1} (${fmt(kc([x.lat, x.lng], [v.lat, v.lng]), 0)} m)`
        })).concat((S.thiet_bi || []).filter(laXeBon).map(b => _nc({
          attrs: `data-kt-len="${x.id}:tb:${b.id}"`, dang: b.bom_kt_id === x.id,
          title: "Bơm hút ao/hồ/trụ rồi đẩy vòi A tiếp nước lên xe bồn",
          ma: b.ma, icon: "💧", label: `${tenNganXeViec("tb", b.id)} (${fmt(kc([x.lat, x.lng], [b.lat, b.lng]), 0)} m)`
        })))
      ) : [];
      const nguonHtml = `<div class="chip-tb" style="margin-bottom:6px">`
        + (m.tec_l ? `<span class="nuoc-tt">💧 Nước téc (${fmt(m.tec_l, 0)} L)</span>` + dsTruNguon.map(chipNguon).join("")
          : (dsTruNguon.length ? dsTruNguon.map(chipNguon).join("") : _nc({ attrs: `data-dat-xe="${x.id}:nguon:${coAoHo ? "" : "ao_ho"}"`, dang: coAoHo, title: "Thả 2 ống hút + giỏ lọc xuống ao, hồ, sông hoặc bể nước tại chỗ", ma: "nguon_nuoc", icon: "🌊", label: "Hút ao/hồ/bể tại chỗ" })))
        // 0427cl26 (ní: "bơm nổi nước có mà xe đâu"): bơm khiêng tay lấy nước từ xe chữa cháy / xe bồn chọn ngay ở mục Nguồn nước
        + (m.khieng_tay ? S.xe.filter(v => !mauXe(v.mau).khieng_tay).map(v => _nc({ attrs: `data-kt-nguon="${x.id}:xe:${v.id}"`, dang: xeCapBomKT(x) === v, title: "Xe chữa cháy đẩy vòi A từ téc sang bơm", ma: v.mau, icon: "🚒", label: `Xe ${S.xe.indexOf(v) + 1} cấp (${fmt(kc([x.lat, x.lng], [v.lat, v.lng]), 0)} m)` })).join("")
          + (S.thiet_bi || []).filter(laXeBon).map(b => _nc({ attrs: `data-kt-nguon="${x.id}:tb:${b.id}"`, dang: Array.isArray(b.cap_cho) && b.cap_cho.includes("xe:" + x.id), title: "Xe bồn đẩy vòi A từ téc sang bơm", ma: b.ma, icon: "💧", label: `${tenNganXeViec("tb", b.id)} cấp (${fmt(kc([x.lat, x.lng], [b.lat, b.lng]), 0)} m)` })).join("") : "")
        + (bomKTCap ? `<span class="nuoc-tt bat">⛽ Bơm khiêng tay cấp <button type="button" data-ngat-nuoc="kt:${x.id}" title="Ngắt vòi tiếp nước">✕</button></span>` : "")
        + (m.khieng_tay ? [] : dsBonCap).map(b => `<span class="nuoc-tt bat">🚛 ${b.ma === "xe_tram_bom" ? "Trạm bơm" : "Xe bồn"} cấp <button type="button" data-ngat-nuoc="bon:${b.id}:xe:${x.id}" title="Ngắt cấp nước">✕</button></span>`).join("")
        + (S.thiet_bi || []).filter(tb => laXuong(tb) && tb.dieu_dong_tu && tb.dieu_dong_tu.loai === "xe" && String(tb.dieu_dong_tu.id) === String(x.id))
          .map(tb => `<span class="nuoc-tt bat">🚤 Điều ${tb.dieu_dong_tu.so} chiến sĩ → ${esc(tenNganXeViec("tb", tb.id))} <button type="button" data-xuong-nguon="${tb.id}:" title="Thu hồi kíp khỏi xuồng">✕</button></span>`).join("")
        + `</div>`
        + (m.khieng_tay && dsCapKT.length ? `<h3>Bơm tiếp nước lên xe <small style="font-weight:400;color:#64748b">(bơm hút nguồn rồi đẩy vòi A lên xe)</small></h3><div class="chip-tb" style="margin-bottom:6px">${dsCapKT.join("")}</div>` : "");
      h += `<details class="chi-tiet" open><summary>⚙ Nguồn nước, xuất phát & đội hình</summary>`
        + `<h3>Chất chữa cháy</h3><div class="chip-tb" style="margin-bottom:6px">${_nc({ attrs: `data-dat-xe="${x.id}:chat_bot:"`, dang: !x.chat_bot, icon: "💧", label: "Phun nước" })}${_nc({ attrs: `data-dat-xe="${x.id}:chat_bot:1"`, dang: !!x.chat_bot, icon: "🫧", label: "Phun bọt (từ xe)", title: "Bọt trộn sẵn từ két bọt của xe, giữ nguyên đội hình đang chọn. Dùng can bọt + Ezectơ thì chọn đội hình Phun bọt LPB-600 bên dưới" })}</div>`
        + `<h3>Nguồn nước <small style="font-weight:400;color:#64748b">${m.khieng_tay ? "(bắt buộc có nguồn: Ao/Hồ ≤ 8 m · Trụ · Bơm nổi · Xe chữa cháy · Xe bồn)" : "(mặc định téc xe · 2 ống hút Ao/Hồ ≤ 8 m · Trụ/Bơm nổi ≤ 60 m)"}</small></h3>`
        + nguonHtml
        + (!m.khieng_tay ? (`<h3>Điểm xuất phát</h3>` + (xpDs.length ? `<div class="chip-tb">${_nc({ attrs: `data-dat-xe="${x.id}:xp:"`, dang: x.xp == null || x.xp === "", label: "Tự động" })}${xpDs.map((o, i) => _nc({ attrs: `data-dat-xe="${x.id}:xp:${o.id}"`, dang: String(x.xp) === String(o.id), icon: "🚩", label: `Điểm ${i + 1}` })).join("")}</div>` : `<p class="goi-y">Chưa cắm 🚩 Điểm xuất phát.</p>`)) : "")
        + `<h3>Đội hình (giáo trình)</h3><p class="goi-y">Máy gợi ý: <b>${esc(DOI_HINH[gyDH.k])}</b> (${esc(gyDH.ly)}).</p><div class="luoi-dh">`
        + `<button type="button" data-dat-xe="${x.id}:doi_hinh:" class="dh-o${!x.doi_hinh ? " dang" : ""}" title="Để máy tự chọn theo đường vòi"><img src="${hinhDH("tu_chon")}" alt=""><span>Tự chọn${!x.doi_hinh && dhTu ? ": " + esc(DOI_HINH[dhTu]) : ""}</span></button>`
        + Object.entries(DOI_HINH).filter(([k]) => k !== "truyen" && (!m.khieng_tay || k !== "lang_gia_xe")).map(([k, t]) => `<button type="button" data-dat-xe="${x.id}:doi_hinh:${k}" class="dh-o${x.doi_hinh === k ? " dang" : ""}${k === gyDH.k ? " gy" : ""}" title="${esc(MO_TA_DH[k] || t)}"><img src="${hinhDH(k)}" alt=""><span>${esc(t)}</span></button>`).join("") + `</div>`
        + (tt.some(t => t.phaCatA) ? `<p class="goi-y">${MO_TA_DH.a_2b}</p>`
          : (typeof _doiDH !== "undefined" && _doiDH ? _doiDH.htmlDoiDoiHinh("xe", x) : ""))
        + `<h3>Vòi, lăng</h3><div class="luoi-the">`
        + tt.map(t => oNho(`data-chon-tuyen="${t.goc.id}"`, anh("hinh/icon/keo_voi.png"), t.goc.tren_xe ? "Lăng giá nóc xe" : `${t.n} cuộn ${t.v.ma}${t.k > 1 ? " ×" + t.k : ""}`, `${fmt(t.Q)} l/s · tầm ${fmt(t.R)} m`)).join("")
        + (tt.length ? oNho(`data-bat-chinh-voi="xe:${x.id}"`, `<img class="ui-ic" src="hinh/ui/chinh_voi.svg?v=0422y" alt="" style="width:22px;height:22px">`, "Chỉnh vòi & ba chạc", cheDo === "chinh_voi" ? "đang bật · bấm tắt" : "kéo ba chạc, uốn vòi", cheDo === "chinh_voi" ? "dang" : "") : "")
        + oNho(`data-keo-voi="${x.id}"`, `<span class="cong">＋</span>`, "Kéo thêm vòi", "vẽ trên bản đồ", "them")
        + (((S.thiet_bi || []).some(t => (t.nhom || "thiet_bi") === "xe" && laXuong(t)) && S.chay) ? oNho(`data-keo-voi-xuong="${x.id}"`, `<span style="font-size:20px;line-height:1">🚤</span>`, "Kéo vòi ra xuồng", "nối vòi nổi", tt.some(t => t.goc.ra_xuong != null) ? "dang" : "them") : "")
        + (!m.khieng_tay ? (() => { const mb = D.xe.find(v => v.khieng_tay); const bHa = S.xe.find(v => v.thuoc_xe === x.id); return oNho(`data-ha-bom="${x.id}"${mb ? ` draggable="true" data-mon="xe:${mb.ma}"` : ""}`, anh("hinh/o/may_bom.png", "hinh/thiet_bi/may_bom_kt.png"), bHa ? "Đã hạ máy bơm" : "Hạ máy bơm", bHa ? "bấm xem · kéo dời" : (bomTuXe === x.id ? "bấm bản đồ để đặt" : "kéo hoặc bấm đặt"), (bHa || bomTuXe === x.id) ? "dang" : ""); })() : "")
        + (!x.tu_dong && !m.khieng_tay ? oNho(`data-tu-do-lai="${x.id}"`, anh("hinh/icon/tu_do.png"), "Tự đỗ", "gợi ý chỗ") : "")
        + `</div>`
        + (() => {
          const tXu = tt.find(t => t.goc.ra_xuong != null);
          if (!tXu) return "";
          const vx_ = tXu.vx || (T.tinhVoiRaXuong ? T.tinhVoiRaXuong({ L_bo_m: tXu.goc.L_bo_m || 0, L_nuoc_m: tXu.goc.L_nuoc_m || 0, v_dong_ms: S.dong_chay ? +S.dong_chay.v_ms : 0 }) : null);
          const soPhao = vx_ && vx_.so_phao != null ? vx_.so_phao : Math.max(1, Math.ceil((tXu.goc.L_nuoc_m || 0) / 3.5));
          const cbPL = (vx_ && vx_.canh_bao_phan_luc) ? esc(vx_.canh_bao_phan_luc) : "Phản lực lăng phun trên xuồng cần ghì chắc để giữ ổn định mũi xuồng";
          return `<p class="goi-y">🚤 <b>Cấp vòi nổi ra xuồng:</b> bờ ${fmt(tXu.goc.L_bo_m || 0, 0)} m + nước ${fmt(tXu.goc.L_nuoc_m || 0, 0)} m · ${soPhao} phao đỡ · ${tXu.n} cuộn ${tXu.v.ma}. ${cbPL} ${GD()}.</p>`;
        })()
        + (m.dai_mm ? `<div class="dong"><label>Hướng xe</label><span><input type="range" min="0" max="359" value="${x.huong || 0}" data-xe="${x.id}" data-f="huong"> ${x.huong || 0}°</span></div>` : "")
        + `<details class="doi-xe"><summary>Đổi loại xe ▸</summary><div class="luoi-the">${D.xe.map(v => oNho(`data-dat-xe="${x.id}:mau:${v.ma}"`, anh(`hinh/o/${v.ma}.png`, `hinh/xe/${v.ma}.png`), esc(tenNgan(v)), v.tec_l ? "téc " + fmt(v.tec_l, 0) + " L" : "khiêng tay", x.mau === v.ma ? "dang" : "")).join("")}</div></details>`
        + `</details>`;
      h += `<details class="chi-tiet" open><summary>Thông số & Thiết bị trên xe</summary>
        <div class="dong"><label>Thông số</label><span>${ab(`téc ${fmt(m.tec_l, 0)} L · bơm ${fmt(m.bom_lpm, 0)} l/ph`, nguon(m.nguon, m.trang))}</span></div>
        <div class="dong"><label>Tới phút</label><span><input type="number" min="0" step="0.5" value="${x.t_den}" data-xe="${x.id}" data-f="t_den">${x.t_tay ? ' <button data-t-tu-dong="' + x.id + '" title="Tính lại">↺</button>' : ""}</span></div>
        <div class="dong"><label>Mặt nạ cách ly</label><label style="display:inline-flex;align-items:center;gap:6px;font-weight:500;cursor:pointer"><input type="checkbox" ${x.dung_scba ? "checked" : ""} data-xe="${x.id}" data-f="dung_scba"> Kíp đeo mặt nạ SCBA (4 bộ trên xe)</label></div>
        ${cayTrangBi(x, m)}</details>`;
    }
    if (!m.khieng_tay) {
      const soDen = +trangBiXe(x).den_chieu_sang || 0;
      const hetDen = !conDenTrenXe(x);
      h += window.AppModules.hangNutChon(window.AppModules.nutChon({
        attrs: `data-den-xe="${x.id}"`, ma: "den_chieu_sang",
        label: "Triển khai chiếu sáng", disabled: hetDen,
        title: hetDen ? "Đã triển khai hết đèn của xe"
          : soDen ? "Bấm bản đồ để đặt đèn và tự giao người vận hành"
          : "Thêm 1 đèn mô phỏng cho xe khi đặt trên bản đồ",
      }));
    }
    return h;
  }
  function bangTuyen(i, b) {
    const t = KQ.tuyen[i], g = t.goc, tt = trangThaiTuyen(i);
    const cuLy = S.chay ? kc(t.dau, [S.chay.lat, S.chay.lng]) : null;
    const trang = !tt ? "" : (tt.toi ? '<span class="on">đang phun vào lửa</span>' : (tt.phun ? (t.thay_lua && t.thay_lua.every(v => !v) ? '<span class="canh">bị nhà / rào che tầm phun</span>' : (t.l.loai === "bot" ? '<span class="vang">bọt chưa tới lửa (tầm 8 m giả định)</span>' : '<span class="vang">phun chưa tới lửa</span>')) : (S.t < t.t_phun ? "chưa phun" : '<span class="canh">hết nước</span>')));
    const soXe = S.xe.findIndex(x => x.id === g.xe) + 1;
    return dauThe(`〰 Lăng & Tuyến vòi (Xe ${soXe})`) + `<p style="display:flex;align-items:center;justify-content:space-between;gap:6px"><span>${trang}</span><button data-mo-xe-goc="${g.xe}" title="Mở thẻ điều khiển xe chủ quản">🚒 Mở Xe ${soXe}</button></p>
      <div class="voi-nut-hang">
        <button type="button" class="${cheDo === "chinh_voi" ? "dang" : ""}" data-bat-chinh-voi="${g.id}" title="Bật/tắt chế độ chỉnh đường vòi & ba chạc (ưu tiên vòi lên trên cùng)">✏ Chỉnh vòi &amp; ba chạc</button>
        <button type="button" data-dat-lai-voi="${g.id}" title="Xóa chỉnh tay và tự định tuyến lại vòi né xe, né lửa">↺ Đặt lại vòi tự động</button>
      </div>
      <div class="dong"><label>Vòi đường chính</label>${chon(D.voi.map(v => [v.ma, v.ten]), g.voi, `data-tuyen="${g.id}" data-f="voi"`)}</div>
      <div class="dong"><label>${ab("Chạc ba", nguon("strelov", 3, D.cong_thuc.chac_ba.bt))}</label>${chon([[1, "Không, 1 lăng"], [2, "Chạc ba 2 nhánh"], [3, "Chạc ba 3 nhánh"]], g.nhanh, `data-tuyen="${g.id}" data-f="nhanh"`)}</div>
      ${t.k > 1 ? `<div class="dong"><label>Mỗi nhánh</label><span><input type="number" min="1" step="1" value="${g.n_nhanh}" data-tuyen="${g.id}" data-f="n_nhanh"> cuộn ${chon(D.voi.map(v => [v.ma, v.ma]), g.voi_nhanh, `data-tuyen="${g.id}" data-f="voi_nhanh"`)}</span></div>` : ""}
      <div class="dong"><label>Lăng</label>${chon(D.lang.map(l => [l.d, l.ten]), g.lang, `data-tuyen="${g.id}" data-f="lang"`)}</div>
      <div class="dong"><label>Lăng cao hơn xe</label><span><input type="number" step="0.5" value="${g.dz}" data-tuyen="${g.id}" data-f="dz"> m</span></div>
      <div class="dong"><label>Triển khai mất</label><span><input type="number" min="0" step="0.5" value="${g.t_trien_khai}" data-tuyen="${g.id}" data-f="t_trien_khai"> phút${GD()}</span></div>
      <div class="dong"><label>Áp bơm</label><span>${chon([["chuan", "Tự tính cho lăng đủ áp"], ["tay", "Tự nhập"]], g.che_do, `data-tuyen="${g.id}" data-f="che_do"`)}
        ${g.che_do === "tay" ? `<input type="number" min="0" value="${g.Hb_tay}" data-tuyen="${g.id}" data-f="Hb_tay"> m` : ""}</span></div>
      <h3>Kết quả</h3><table class="kq">
        <tr><td>Chiều dài đường chính</td><td>${fmt(t.L, 0)} m</td></tr>
        <tr><td>${ab("Số cuộn 20 m", nguon("mchs2002", 95, D.cong_thuc.so_cuon.bt))}</td><td>${t.n}${t.k > 1 ? ` + ${t.k} × ${g.n_nhanh}` : ""} cuộn</td></tr>
        <tr><td>${ab("Tổn thất đường chính", nguon("mchs2002", 93, D.cong_thuc.ton_that.bt + "; S = " + t.v.S))}</td><td>${fmt(t.ton_that)} m</td></tr>
        ${t.k > 1 ? `<tr><td>Áp tại chạc ba</td><td>${fmt(t.Hc)} m</td></tr>` : ""}
        <tr><td>${ab("Áp ở bơm", nguon("strelov", 3, "Bơm tối đa " + fmt(t.Hmax, 0) + " m (" + (t.mx ? t.mx.bom_bar : "–") + " bar)"))}</td><td class="${t.thieuAp ? "canh" : ""}">${fmt(t.Hb, 0)} m${t.thieuAp ? " · bơm không đủ áp" : ""}</td></tr>
        <tr><td>${ab("Áp đầu lăng", nguon("mchs2002", 87, "Chuẩn: lăng cầm tay 4 atm (40 m), lăng giá 6 atm (60 m)"))}</td><td>${fmt(t.H_lang)} m</td></tr>
        <tr><td>${ab("Lưu lượng", nguon("mchs2002", 88, D.cong_thuc.luu_luong_lang.bt))}</td><td>${fmt(t.Q, 2)} l/s${t.k > 1 ? ` (${t.k} × ${fmt(t.Qn[0], 2)})` : ""}</td></tr>
        <tr><td>${ab("Tầm tia đặc", nguon("mchs2002", 88, "Bảng 77, nội suy theo áp đầu lăng"))}</td><td class="${t.ngoai ? "vang" : ""}">${fmt(t.R)} m${t.ngoai ? " (ngoài bảng)" : ""}</td></tr>
        <tr><td>Phun từ phút</td><td>${fmt(t.t_phun)}</td></tr>
        ${cuLy != null ? `<tr><td>Lăng tới tâm cháy</td><td class="${b && cuLy < b.L ? "canh" : ""}">${fmt(cuLy, 0)} m${b && cuLy < b.L ? " · lăng trong vùng cháy" : ""}</td></tr>` : ""}
      </table><p class="goi-y">Kéo chấm đầu lăng trên bản đồ để dời chỗ phun.</p>`;
  }
  // Việc giao cho từng người (ngoài lịch đội hình tự động). Cứu nạn thì gắn vào nạn nhân của xe.
  const VIEC = { phun: "Phun nước", rai_voi: "Rải vòi", lay_tru: "Lấy nước trụ", bom: "Vận hành bơm", trinh_sat: "Trinh sát", canh_gioi: "Cảnh giới", cuu_nan: "Cứu nạn", so_tan: "Sơ tán", cat_dien: "Cắt điện / gas", don_vc: "Dọn vật cản", mang_tb: "Mang thiết bị", chi_huy: "Chỉ huy xe" };
  function kipMacDinhXeCC(x, kipHien) {
    const m = mauXe(x.mau);
    if (m.khieng_tay) {
      const gocKT = [
        { so: 0, vai: "chi_huy", viec: "chỉ huy tổ bơm" },
        { so: 9, vai: "lai_xe", viec: "trực vận hành bơm" },
        { so: 1, vai: "so_1", viec: "cầm lăng, rải vòi" },
        { so: 2, vai: "so_2", viec: "phụ lăng, rải vòi" },
      ];
      const nKT = Math.max(2, Math.min(8, +kipHien || 4));
      const raKT = gocKT.slice(0, nKT);
      while (raKT.length < nKT) { const so = raKT.length - 1; raKT.push({ so, vai: "so_" + so, viec: "chiến sĩ bổ sung" }); }
      return raKT;
    }
    const goc = [
      { so: 0, vai: "chi_huy", viec: "chỉ huy xe" },
      { so: 9, vai: "lai_xe", viec: "trực bơm" },
      { so: 1, vai: "so_1", viec: "cầm lăng" },
      { so: 2, vai: "so_2", viec: "hỗ trợ lăng" },
      { so: 3, vai: "so_3", viec: "rải vòi, cơ động" },
      { so: 4, vai: "so_4", viec: "lấy trụ, cơ động" },
    ];
    const n = Math.max(2, Math.min(10, +kipHien || 6));
    const ra = goc.slice(0, n);
    while (ra.length < n) { const so = ra.length - 1; ra.push({ so, vai: "so_" + Math.min(4, so), viec: "chiến sĩ bổ sung" }); }
    return ra;
  }
  let dangGiao = null; // { loaiXe: "xe"|"tb", xeId, so, viec, nhanViec }
  function dsViecTheoXe(loaiXe, obj, vai) {
    const ma = loaiXe === "xe" ? "xe_cc" : (obj && obj.ma) || "";
    // L2: Lọc việc theo vai — Chỉ huy không phun/cứu nạn; Lái xe chỉ trực bơm/lấy trụ; Số 1-4 đủ việc
    if (vai === "chi_huy") {
      return [
        { k: "trinh_sat", t: "Trinh sát", i: "🔦", phu: "bấm chỗ cần trinh sát" },
        { k: "chi_huy", t: "Chỉ huy tại chỗ", i: "🎖️", phu: "bấm vị trí đứng chỉ huy" },
        { k: "canh_gioi", t: "Cảnh giới", i: "🚧", phu: "bấm chỗ đứng cảnh giới" },
        { k: "so_tan", t: "Sơ tán", i: "🏃", phu: "bấm chỗ hướng dẫn sơ tán" },
        { k: "khac", t: "Khác…", i: "✏️", phu: "ghi ngắn việc riêng" },
      ];
    }
    if (vai === "lai_xe") {
      return [
        { k: "bom", t: "Trực bơm", i: "⚙️", phu: "đứng vận hành bơm tại xe" },
        { k: "lay_tru", t: "Lấy nước trụ", i: "🚰", phu: "bấm trụ nước để nối vòi A" },
        { k: "khac", t: "Khác…", i: "✏️", phu: "ghi ngắn việc riêng" },
      ];
    }
    const chung = [
      { k: "trinh_sat", t: "Trinh sát", i: "🔦", phu: "bấm chỗ cần trinh sát" },
      { k: "cuu_nan", t: "Cứu nạn", i: "🚑", phu: "bấm nạn nhân hoặc vị trí cứu" },
      { k: "canh_gioi", t: "Cảnh giới", i: "🚧", phu: "bấm chỗ đứng cảnh giới" },
      { k: "so_tan", t: "Sơ tán", i: "🏃", phu: "bấm chỗ hướng dẫn sơ tán" },
      { k: "cat_dien", t: "Cắt điện / gas", i: "⚡", phu: "bấm tủ điện hoặc van gas" },
      { k: "don_vc", t: "Dọn vật cản", i: "🪓", phu: "bấm vật cản cần dọn" },
      { k: "mang_tb", t: "Mang thiết bị", i: "🧰", phu: "bấm chỗ đặt thiết bị" },
      { k: "khac", t: "Khác…", i: "✏️", phu: "ghi ngắn việc riêng" },
    ];
    if (loaiXe === "xe" || ma === "xe_thang") {
      return [
        { k: "phun", t: "Phun nước", i: "💧", phu: "bấm đám cháy: tự rải vòi & phun" },
        { k: "rai_voi", t: "Rải vòi", i: "〰", phu: "bấm điểm đặt lăng trên bản đồ" },
        { k: "lay_tru", t: "Lấy nước trụ", i: "🚰", phu: "bấm trụ nước để nối vòi A" },
      ].concat(chung);
    }
    return chung;
  }
  // JOB-SUA-7 (Mục 7): Ẩn tạm các bảng nổi (#the, #ban-do-con, gập #ben) khi vào chế độ giao việc để bản đồ thoáng; khôi phục đúng vị trí cuộn khi xong / Esc / ✕
  let trangThaiBangTruocGiao = null;
  function vaoCheDoGiaoViec(nhanDai) {
    if (cheDo === "chinh_voi" || cheDo === "chon_nhieu") datCheDo("chon");
    const theEl = $("#the");
    if (!trangThaiBangTruocGiao) {
      trangThaiBangTruocGiao = {
        chon: S.chon ? Object.assign({}, S.chon) : null,
        anThe,
        scrollThe: theEl ? theEl.scrollTop : 0,
      };
    }
    document.body.classList.add("dang-giao-viec");
    let daiEl = $("#dai-giao-viec");
    if (!daiEl) {
      daiEl = document.createElement("div");
      daiEl.id = "dai-giao-viec";
      document.body.appendChild(daiEl);
    }
    daiEl.innerHTML = `<span>🎯 Đang giao: <b>${esc(nhanDai)}</b> · bấm mục tiêu trên bản đồ</span><button type="button" id="nut-thoat-giao" title="Thoát (Esc)">✕</button>`;
    daiEl.hidden = false;
    const nutThoat = $("#nut-thoat-giao");
    if (nutThoat) nutThoat.onclick = () => { thoatCheDoGiaoViec(); ve(); };
  }
  function thoatCheDoGiaoViec() {
    document.body.classList.remove("dang-giao-viec");
    const daiEl = $("#dai-giao-viec");
    if (daiEl) daiEl.hidden = true;
    xeDangGiao = null; viecDangChon = null; dangGiao = null;
    if (cheDo === "giao_viec") datCheDo("chon");
    const oCt = document.getElementById("o-giao-ct"); if (oCt) oCt.remove();
    const st = trangThaiBangTruocGiao;
    trangThaiBangTruocGiao = null;
    if (st) {
      if (st.chon) S.chon = st.chon;
      anThe = st.anThe;
      veThe();
      const theEl = $("#the");
      if (theEl && st.scrollThe) setTimeout(() => { theEl.scrollTop = st.scrollThe; }, 0);
    }
    const ngX = ctSauGiao; ctSauGiao = null;
    if (ngX) setTimeout(() => { // xác nhận: mở chi tiết việc vừa giao của người đó
      const row = document.querySelector(`#the .kip-row[data-kip-ng="${ngX}"]`); if (!row) return;
      const os = row.querySelectorAll(".viec-o[data-ct-viec]"); if (!os.length) return;
      moChiTietViec(os[os.length - 1]);
      const box = row.nextElementSibling; if (box && box.classList.contains("ct-viec")) { box.classList.add("da-giao"); box.querySelector(".ct-dau").insertAdjacentHTML("afterbegin", "<em class=\"ct-ok\">✅ Đã giao</em>"); box.scrollIntoView({ block: "nearest" }); }
    }, 60);
  }
  // JOB-SUA-7 (Mục 5): Bỏ hẳn bảng 11 ô "Giao việc cho Số N" — bấm người là vào thẳng chế độ bấm mục tiêu trên bản đồ (lọc theo vai L2)
  function moChonViecBanDo(loaiXe, xeId, so) {
    const obj = loaiXe === "xe" ? S.xe.find(v => v.id === xeId) : (S.thiet_bi || []).find(v => v.id === xeId);
    if (!obj) return;
    let vai = null;
    if (so !== "to") {
      if (loaiXe === "xe") {
        const kh = KQ && KQ.keHoach && KQ.keHoach[obj.id];
        const ng = kh && kh.nguoi && kh.nguoi.find(n => n.so === +so);
        vai = ng ? ng.vai : (so === 1 ? "chi_huy" : (so === 2 ? "lai_xe" : "so_" + so));
      } else {
        const k_ = kipXeKhac(obj).find(q => q.so === +so);
        vai = k_ ? k_.vai : "so_1";
      }
    }
    const tenNguoi = so === "to" ? tenNganXeViec(loaiXe, xeId) : `${tenNganXeViec(loaiXe, xeId)} · ${TEN_VAI[vai] || ("Số " + so)}`;
    dangGiao = { loaiXe, xeId, so: so === "to" ? (loaiXe === "xe" ? 1 : 3) : +so, vai, viec: "tu_muc_tieu", nhanViec: "" };
    xeDangGiao = { loai_xe: loaiXe, xe_id: xeId };
    datCheDo("giao_viec");
    vaoCheDoGiaoViec(tenNguoi);
    ve();
    nhac("Bấm mục tiêu trên bản đồ (chỗ trống = vòng 4 icon).", 4500);
  }
  let ctSauGiao = null; // 04/12 (ní: "chọn xong thì có xác nhận"): giao xong mở hộp chi tiết việc vừa giao
  // 04/12 (ní: "xe bồn không nhấn xe chữa cháy, xe thang được"): xe bồn đang giao việc bấm/kéo lên xe CC hoặc xe thang -> nối cấp nước đích danh
  function bonCapCho(bon, p, imLang) {
    if (!bon || !(laXeBon(bon) || bon.ma === "xe_tram_bom")) return false;
    const xeCC = S.xe.filter(x => kc([x.lat, x.lng], p) <= 10).sort((a, b) => kc([a.lat, a.lng], p) - kc([b.lat, b.lng], p))[0];
    const th = !xeCC ? (S.thiet_bi || []).filter(q => q.nhom === "xe" && q.ma === "xe_thang" && kc([q.lat, q.lng], p) <= 12).sort((a, b) => kc([a.lat, a.lng], p) - kc([b.lat, b.lng], p))[0] : null;
    if (!xeCC && !th) return false;
    if (!Array.isArray(bon.cap_cho)) bon.cap_cho = dsVoiCapXeBon(bon).map(q => q.key).filter(Boolean);
    const key = xeCC ? "xe:" + xeCC.id : "tb:" + th.id;
    const tenDich = xeCC ? "Xe " + (S.xe.indexOf(xeCC) + 1) : "xe thang";
    // 04/12 (ní): kích lại vào xe vừa giao cấp nước -> xóa luôn việc cấp nước đó
    if (bon.cap_cho.includes(key)) {
      bon.cap_cho = bon.cap_cho.filter(k => k !== key);
      bon.cap_cho_tay = true;
      const maNguon = (bon.ma === "xe_tram_bom" ? "tram:" : "bon:") + bon.id;
      if (xeCC && xeCC.nguon === maNguon) xeCC.nguon = "tec";
      bayXe(); doi();
      if (!imLang) nhac(`Đã bỏ cấp nước ${tenDich} của ${tenNganXeViec("tb", bon.id)}.`, 3000);
      return true;
    }
    bon.cap_cho.push(key);
    bon.cap_cho_tay = true;
    if (xeCC) xeCC.nguon = (bon.ma === "xe_tram_bom" ? "tram:" : "bon:") + bon.id;
    bayXe(); doi();
    if (!imLang) nhac(`✅ ${tenNganXeViec("tb", bon.id)} → cấp nước ${tenDich}`, 3500);
    return true;
  }
  function thucHienGiaoViec(p, giuCheDo, ev) {
    if (!dangGiao) { datCheDo("chon"); return; }
    const { loaiXe, xeId, so, vai, viec } = dangGiao;
    ctSauGiao = `${loaiXe}:${xeId}:${so}`;
    const obj = loaiXe === "xe" ? S.xe.find(v => v.id === xeId) : (S.thiet_bi || []).find(v => v.id === xeId);
    if (!obj) { thoatCheDoGiaoViec(); return; }
    const damGanNhat = dsDam().find(d => kc([d.lat, d.lng], p) <= 18);
    const nnGan = (S.cuu_nan || []).find(c => kc([c.lat, c.lng], p) <= 16);
    const vcGan = (S.vat_can || []).find(v => kc([v.lat, v.lng], p) <= 16);
    const cdGan = (S.cau_dao || []).find(c => kc([c.lat, c.lng], p) <= 16);
    const trGan = (S.thiet_bi || []).find(t => t.ma === "tru_nuoc" && kc([t.lat, t.lng], p) <= 18);
    // Mục 5: Mục tiêu trên bản đồ quyết định việc (lọc theo vai L2)
    if (viec === "tu_muc_tieu") {
      if (loaiXe === "tb" && bonCapCho(obj, p)) { veOGiaoChiTiet(); /* giữ chế độ giao */ return; }
      if (damGanNhat) {
        if (giaoViecChoXe(loaiXe, xeId, "chay", damGanNhat.k === 0 ? 0 : damGanNhat.id, true)) {
          if (loaiXe === "xe") { obj.giao = obj.giao || {}; obj.giao[so] = "phun"; }
          bayXe(); doi(); veOGiaoChiTiet(); /* giữ chế độ giao */
        }
        return;
      }
      if (nnGan) {
        if (vai === "chi_huy" || vai === "lai_xe") { nhac("⚠ Cứu nạn không giao cho Chỉ huy hay Lái xe!", 4000); return; }
        if (giaoViecChoXe(loaiXe, xeId, "nan_nhan", nnGan.id, true)) {
          if (loaiXe === "xe") { nnGan.xe = obj.id; if (!nnGan.nguoi.includes(so)) nnGan.nguoi.push(so); }
          bayXe(); doi(); veOGiaoChiTiet(); /* giữ chế độ giao */
        }
        return;
      }
      if (trGan) {
        if (loaiXe !== "xe" && !laXeBon(obj)) { nhac(`⚠ ${tenNganXeViec(loaiXe, xeId)} không lấy nước trụ được.`, 3500); return; }
        if (loaiXe === "xe") { obj.nguon = "tru"; obj.tru_id = trGan.id; } else obj.tru_id = trGan.id;
        bayXe(); doi(); nhac(`✅ ${tenNganXeViec(loaiXe, xeId)} → lấy nước trụ`, 3500); veOGiaoChiTiet(); /* giữ chế độ giao */
        return;
      }
      if (cdGan) {
        if (giaoViecChoXe(loaiXe, xeId, "cau_dao", cdGan.id, true)) {
          if (loaiXe === "xe") { obj.giao = obj.giao || {}; obj.giao[so] = "cat_dien"; }
          bayXe(); doi(); veOGiaoChiTiet(); /* giữ chế độ giao */
        }
        return;
      }
      if (vcGan) {
        if (giaoViecChoXe(loaiXe, xeId, "vat_can", vcGan.id, true)) {
          bayXe(); doi(); veOGiaoChiTiet(); /* giữ chế độ giao */
        }
        return;
      }
      // Bấm vào chỗ trống -> hiện vòng 4 icon nhỏ không chữ (trinh sát, cảnh giới, sơ tán, đặt thiết bị)
      moMenuTronViec(loaiXe, xeId, p, ev, so);
      return;
    }
    // L2: Cứu nạn KHÔNG lấy Chỉ huy hay Lái xe
    if (viec === "cuu_nan" && (vai === "chi_huy" || vai === "lai_xe" || (loaiXe === "xe" && (so === 0 || so === 9)))) {
      nhac("⚠ Cứu nạn không giao cho Chỉ huy hay Lái xe — hãy chọn chiến sĩ Số 1–4 hoặc xe CNCH!", 5000);
      thoatCheDoGiaoViec(); return;
    }

    // L1: Hành động phụ thuộc TUYỆT ĐỐI vào `viec` đã chọn!
    if (viec === "phun" || viec === "rai_voi") {
      if (loaiXe !== "xe") { nhac("⚠ Chỉ xe chữa cháy mới rải vòi / phun nước trực tiếp.", 4000); dangGiao = null; datCheDo("chon"); return; }
      const muc = damGanNhat ? [damGanNhat.lat, damGanNhat.lng] : p;
      const gocV = hongBom(obj);
      const dichLang = damGanNhat ? diem(muc[0], muc[1], Math.min(10, Math.max(6, kc(gocV, muc) * 0.35)), huong(muc, gocV)) : p;
      const R = DD ? (duongQuaCong(gocV, dichLang) || [gocV, dichLang]) : [gocV, dichLang];
      const cuon = T.soCuon(dai(R), H.he_so_tuyen.gia_tri);
      const tuCu = S.tuyen.find(t => t.xe === obj.id && t.nguoi_chi_dinh === so);
      if (tuCu) { tuCu.diem = R; tuCu.tu_dong = false; }
      else S.tuyen.push({ id: dem++, xe: obj.id, diem: R, voi: "B51", lang: 13, dz: 0, t_trien_khai: 2, che_do: "chuan", Hb_tay: 60, nhanh: 1, n_nhanh: 2, voi_nhanh: "B51", tu_dong: false, nguoi_chi_dinh: so });
      obj.khong_tu_bay = true;
      obj.chi_dinh = obj.chi_dinh || {};
      obj.chi_dinh[so] = [{ viec, p: dichLang, nhan: `${viec === "phun" ? "Phun" : "Rải vòi"} (${cuon} cuộn)` }];
      nhac(`✅ Đã giao rải ${cuon} cuộn vòi B tới chỗ bấm (${fmt(dai(R), 0)} m) · số 2 phụ lăng, lái xe trực bơm.`, 5000);
    } else if (viec === "lay_tru") {
      if (loaiXe !== "xe" && !laXeBon(obj)) { nhac(`⚠ ${tenNganXeViec(loaiXe, xeId)} không lấy nước trụ được.`, 3500); return; }
      const tr = trGan || (S.thiet_bi || []).filter(t => t.ma === "tru_nuoc").sort((a, b) => kc([a.lat, a.lng], p) - kc([b.lat, b.lng], p))[0];
      if (tr) {
        if (loaiXe === "xe") { obj.nguon = "tru"; obj.tru_id = tr.id; }
        else obj.tru_id = tr.id;
        obj.chi_dinh = obj.chi_dinh || {};
        obj.chi_dinh[so] = [{ viec: "lay_tru", p: [tr.lat, tr.lng], nhan: "Lấy nước trụ" }];
        nhac(`✅ Đã giao lấy nước từ trụ cách ${fmt(kc([obj.lat, obj.lng], [tr.lat, tr.lng]), 0)} m.`, 4500);
      } else nhac("⚠ Chưa có trụ nước gần đó — hãy đặt trụ nước trước.", 4000);
    } else if (viec === "cuu_nan") {
      let c = nnGan;
      if (!c) { c = { id: dem++, lat: p[0], lng: p[1], xe: null, tb_cuu: null, nguoi: [], cach: "khieng" }; S.cuu_nan.push(c); }
      if (loaiXe === "xe") {
        c.xe = obj.id; c.tb_cuu = null;
        const ban = nguoiDangPhun(obj);
        c.nguoi = chonNguoiCuuNan(obj, (CACH_CUU[c.cach] || CACH_CUU.khieng).can, ban.has(so) ? null : so);
        if (ban.has(so)) nhac(`${so <= 2 ? (so === 1 ? "Chỉ huy" : "Lái xe") + " không đi cứu nạn" : "Số " + (so - 2) + " đang cầm/phụ lăng"} — máy giao cứu nạn cho ${c.nguoi.map(n => "Số " + (n - 2)).join(" + ")} đang rảnh.`, 5000);
      }
      else { c.tb_cuu = obj.id; c.xe = null; }
      obj.chi_dinh = obj.chi_dinh || {};
      obj.chi_dinh[so] = [{ viec: "cuu_nan", p: [c.lat, c.lng], nhan: "Cứu nạn" }];
      nhac(`✅ Đã giao cứu nạn nhân (${fmt(kc([obj.lat, obj.lng], [c.lat, c.lng]), 0)} m).`, 4500);
    } else if (viec === "don_vc") {
      if (vcGan) {
        vcGan.xu_ly = loaiXe === "xe" ? obj.id : "tb:" + obj.id; vcGan.de_nguyen = false;
        obj.chi_dinh = obj.chi_dinh || {};
        obj.chi_dinh[so] = [{ viec: "don_vc", p: [vcGan.lat, vcGan.lng], nhan: "Dọn vật cản" }];
        nhac(`✅ Đã giao dọn ${(VAT_CAN[vcGan.loai] || VAT_CAN.vat_lieu).ten.toLowerCase()}.`, 4500);
      } else {
        obj.chi_dinh = obj.chi_dinh || {};
        obj.chi_dinh[so] = [{ viec: "don_vc", p, nhan: "Dọn vật cản" }];
        nhac("✅ Đã chỉ định vị trí dọn vật cản.", 4000);
      }
    } else {
      // Trinh sát, Cảnh giới, Sơ tán, Chỉ huy tại chỗ, Cắt điện, Mang thiết bị, Khác: KHÔNG tạo tuyến vòi, KHÔNG đổi nguồn nước!
      const dich = (viec === "cat_dien" && cdGan) ? [cdGan.lat, cdGan.lng] : p;
      obj.chi_dinh = obj.chi_dinh || {};
      const entry = { viec, p: dich, nhan: (dangGiao && dangGiao.nhan) || VIEC[viec] || viec };
      obj.chi_dinh[so] = [entry];
      if (loaiXe === "tb") { obj.giao_kip = obj.giao_kip || {}; obj.giao_kip[so] = entry.nhan; }
      else { obj.giao = obj.giao || {}; obj.giao[so] = viec; }
      nhac(`✅ Đã giao ${entry.nhan} tại vị trí vừa bấm.`, 4500);
    }
    dangGiao = null; datCheDo("chon");
    bayXe(); doi();
  }
  // ---------------- 03/12: LÕI "VIỆC CẦN XỬ LÝ → XE NHẬN VIỆC" (Việc 2, 3, 4) ----------------
  const MAU_XE_VIEC = ["#dc2626", "#2563eb", "#16a34a", "#9333ea", "#ea580c", "#0891b2", "#ca8a04"];
  // 0427cl24 (ní: "màu mũi tên không đồng nhất"): bảng B1–B5 chỉ dành cho mũi tên giao việc. Mũi tên phụ (mang/cử người bơm nổi, điều động lên xuồng, PCCC cơ sở, Kiểm lâm dẫn đường) dùng chung 1 màu hồng, không trùng màu bước nào.
  const MAU_HO_TRO = "#db2777";
  let xeDangGiao = null; // { loai_xe: "xe"|"tb", xe_id } khi đang chọn xe để giao việc
  // 04/12 + 0424i: dải chế độ thường trực giữa trên — luôn nói rõ thao tác + có nút ✓ Hoàn thành (Enter) & ↩ Lùi 1 điểm cho 6 chế độ vẽ đa điểm
  const TEN_CHE_DO = {
    chinh_voi: "✏ Chỉnh vòi & ba chạc: kéo ba chạc (Y/E), đầu lăng, chấm bẻ góc; bấm + để chèn đỉnh; bấm đúp/chuột phải đỉnh để xóa",
    voi: "〰 Kéo vòi: bấm từng điểm → bấm ✓ Hoàn thành / Enter / bấm đúp để xong",
    cat: "✂ Cắt vùng: kéo khung trên bản đồ",
    rao: "🧱 Vẽ tường rào: bấm từng góc → bấm ✓ Hoàn thành / Enter hoặc bấm lại điểm đầu để khép kín",
    mat_nuoc: "🟦 Vẽ mặt nước: bấm ≥ 3 điểm theo mép → bấm ✓ Hoàn thành / Enter hoặc bấm lại điểm đầu để khép kín",
    chay_vung: "🔥 Vẽ khu cháy (vùng): bấm ≥ 3 góc bao quanh → bấm ✓ Hoàn thành / Enter hoặc bấm lại điểm đầu để khép kín",
    duong_bang: "🪓 Vẽ dải ngăn cháy: bấm từng điểm theo tuyến → bấm ✓ Hoàn thành / Enter / bấm đúp để xong",
    duong_tay: "🛣 Vẽ đường đi: bấm từng điểm theo tim đường → bấm ✓ Hoàn thành / Enter / bấm đúp để xong",
    xp: "🚩 Đặt hướng xe vào: bấm chỗ đường vào (cờ mờ là gợi ý)",
    cong: "🚪 Đặt cổng: bấm lên tường rào",
    chay: "🔥 Đặt đám cháy: bấm chỗ cháy",
    nan_nhan: "🧑 Đặt nạn nhân: bấm chỗ nạn nhân",
    vat_can: "🚧 Đặt vật cản: bấm chỗ vật cản",
    cau_dao: "⚡ Đặt cầu dao / van gas: bấm chỗ đặt",
    tru: "💧 Đặt trụ nước: bấm chỗ trụ (bấm tiếp để đặt thêm)",
    nuoc: "🌊 Đặt điểm lấy nước (Ao / Hồ / Sông / Bể): bấm chỗ mép nước",
  };
  const VE_DA_DIEM_MIN = { duong_bang: 2, chay_vung: 3, rao: 2, duong_tay: 2, mat_nuoc: 3, voi: 2 };
  function veLaiNetTamDangVe() {
    lopTam.clearLayers();
    if (!dangVe || !dangVe.diem || !dangVe.diem.length) return;
    const ds = dangVe.diem;
    if (cheDo === "mat_nuoc") {
      if (ds.length >= 3) L.polygon(ds, { color: "#0284c7", weight: 2.5, dashArray: "6 4", fillColor: "#38bdf8", fillOpacity: .28 }).addTo(lopTam);
      else L.polyline(ds, { color: "#0284c7", weight: 3, dashArray: "6 4" }).addTo(lopTam);
      L.circleMarker(ds[0], { radius: 7, color: "#0284c7", fillOpacity: .45 }).addTo(lopTam);
    } else if (cheDo === "chay_vung") {
      if (ds.length >= 3) L.polygon(ds, { color: "#ea580c", weight: 2.5, dashArray: "6 4", fillColor: "#f97316", fillOpacity: .32 }).addTo(lopTam);
      else L.polyline(ds, { color: "#ea580c", weight: 3, dashArray: "6 4" }).addTo(lopTam);
      L.circleMarker(ds[0], { radius: 7, color: "#ea580c", fillOpacity: .5 }).addTo(lopTam);
    } else if (cheDo === "duong_tay") {
      L.polyline(ds, { color: "#0f172a", weight: 16, opacity: 0.72, lineCap: "round", lineJoin: "round" }).addTo(lopTam);
      L.polyline(ds, { color: "#475569", weight: 12, opacity: 0.90, lineCap: "round", lineJoin: "round" }).addTo(lopTam);
      L.polyline(ds, { color: "#fde047", weight: 2.5, dashArray: "8 6" }).addTo(lopTam);
      L.circleMarker(ds[0], { radius: 6, color: "#2563eb", fillColor: "#ffffff", fillOpacity: 1, weight: 2.5 }).addTo(lopTam);
    } else if (cheDo === "duong_bang") {
      L.polyline(ds, { color: "#d97706", weight: 14, opacity: 0.45 }).addTo(lopTam);
      L.polyline(ds, { color: "#fef3c7", weight: 2, dashArray: "8 6" }).addTo(lopTam);
      L.circleMarker(ds[0], { radius: 6, color: "#b45309", fillOpacity: .6 }).addTo(lopTam);
    } else if (cheDo === "rao") {
      L.polyline(ds, { color: "#c9772b", weight: 4, dashArray: "8 5" }).addTo(lopTam);
      L.circleMarker(ds[0], { radius: 7, color: "#c9772b", fillOpacity: .4 }).addTo(lopTam);
    } else if (cheDo === "voi") {
      L.polyline(ds, { color: "#4aa3ff", dashArray: "6 4" }).addTo(lopTam);
    }
  }
  function capNhatDaiCheDo() {
    let el = document.getElementById("dai-che-do");
    if (!el) {
      el = document.createElement("div"); el.id = "dai-che-do"; ($("#vung-map") || document.body).appendChild(el);
      el.onclick = e => {
        const btn = e.target.closest("button"); if (!btn) return;
        e.stopPropagation();
        if (btn.dataset.dcd === "xong") { ketThucVe(true); return; }
        if (btn.dataset.dcd === "lui") {
          if (dangVe && dangVe.diem && dangVe.diem.length) {
            dangVe.diem.pop();
            if (!dangVe.diem.length) dangVe = null;
            veLaiNetTamDangVe();
            capNhatDaiCheDo();
          }
          return;
        }
        viecDangChon = null; xeDangGiao = null; bomTuXe = null; datCheDo("chon"); ve();
      };
    }
    let chu = "";
    try {
      if (document.body.classList.contains("dang-giao-viec") || document.body.classList.contains("xem")) chu = ""; // đã có dải "Đang giao" / đang xem diễn tập
      else if (viecDangChon) chu = `🎯 Đang chọn việc <b>${esc(viecDangChon.ten || "")}</b> — bấm xe để giao việc này`;
      else if (xeDangGiao) chu = `🚒 Đang giao cho <b>${esc(tenNganXeViec(xeDangGiao.loai_xe, xeDangGiao.xe_id))}</b> — bấm mục tiêu trên bản đồ (lửa, nạn nhân, trụ, xe…)`;
      else if (bomTuXe != null && String(cheDo).startsWith("xe:")) {
        const xeB = S.xe.find(v => v.id === bomTuXe);
        chu = `⛽ Hạ máy bơm từ <b>Xe ${xeB ? S.xe.indexOf(xeB) + 1 : "?"}</b> — bấm chỗ đặt sát nguồn nước trên bản đồ`;
      }
      else if (cheDo && cheDo !== "chon" && cheDo !== "giao_viec") {
        const k0 = String(cheDo).split(":")[0];
        chu = TEN_CHE_DO[cheDo] || TEN_CHE_DO[k0] || (String(cheDo).startsWith("xe:") ? "🚒 Thả xe: bấm chỗ đỗ trên bản đồ" : String(cheDo).startsWith("tb:") ? "🧰 Đặt phương tiện / thiết bị: bấm chỗ đặt" : "✏ Đang đặt món: bấm chỗ trên bản đồ");
      }
    } catch (e) { chu = ""; }
    el.hidden = !chu;
    if (chu) {
      const minPts = VE_DA_DIEM_MIN[cheDo];
      let hangNut = "";
      if (minPts) {
        const nDiem = dangVe && dangVe.diem ? dangVe.diem.length : 0;
        const du = nDiem >= minPts;
        hangNut = `<div class="dcd-nut">`
          + `<span class="dcd-dem">${nDiem} điểm</span>`
          + (nDiem > 0 ? `<button type="button" class="dcd-lui" data-dcd="lui" title="Bỏ điểm vừa bấm">↩ Lùi</button>` : "")
          + `<button type="button" class="dcd-xong${du ? " san" : ""}" data-dcd="xong" ${du ? "" : "disabled"} title="Hoàn thành vẽ (Enter)">✓ Hoàn thành (Enter)</button>`
          + `</div>`;
      }
      el.innerHTML = `<div class="dcd-dau"><span>${chu}</span><button type="button" class="dcd-huy" data-dcd="huy" title="Thoát / Hủy (Esc)">✕</button></div>${hangNut}`;
    }
    veOGiaoChiTiet();
  }
  // 04/12 (ní: "giao được 1 việc hiện lại như cũ… ô chi tiết nhấn giữ"): đang giao cho 1 xe thì giữ chế độ, ô chi tiết góc phải hiện thứ tự việc của xe
  function veOGiaoChiTiet() {
    let el = document.getElementById("o-giao-ct");
    const dg = xeDangGiao || (dangGiao ? { loai_xe: dangGiao.loaiXe, xe_id: dangGiao.xeId } : null);
    if (!document.body.classList.contains("dang-giao-viec") || !dg) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement("div"); el.id = "o-giao-ct"; ($("#vung-map") || document.body).appendChild(el);
      el.onclick = e => {
        if (e.target.closest("[data-ogc-xong]")) { thoatCheDoGiaoViec(); return; }
        const bSX = e.target.closest("[data-tt-sap-xep]");
        if (bSX) {
          const [lo, id_] = bSX.dataset.ttSapXep.split(":");
          sapXepHopLyViec(lo, +id_);
          return;
        }
        const bG = e.target.closest("[data-ogc-xoa-giao]");
        if (bG) { xoaMon("viec_giao", +bG.dataset.ogcXoaGiao); return; }
        const bT = e.target.closest("[data-ogc-xoa-tru]");
        if (bT) {
          const cur = xeDangGiao || (dangGiao ? { loai_xe: dangGiao.loaiXe, xe_id: dangGiao.xeId } : null);
          if (cur) xoaMon("voi_tru", `${cur.loai_xe === "xe" ? "xe" : "tb"}:${cur.xe_id}`);
          return;
        }
        const bCS = e.target.closest("[data-ogc-xoa-cs]");
        if (bCS) { xoaMon("viec_cs", bCS.dataset.ogcXoaCs); return; }
        const bC = e.target.closest("[data-ogc-xoa-cap]");
        if (bC) {
          const cur = xeDangGiao || (dangGiao ? { loai_xe: dangGiao.loaiXe, xe_id: dangGiao.xeId } : null);
          if (cur && cur.loai_xe === "tb") xoaMon("voi_cap", `${cur.xe_id}:${bC.dataset.ogcXoaCap}`);
          return;
        }
        const bBN = e.target.closest("[data-ogc-xoa-bn]");
        if (bBN) {
          const [bid, kieu, dId] = bBN.dataset.ogcXoaBn.split(":");
          const bn = (S.thiet_bi || []).find(v => v.id === +bid && v.ma === "may_bom_noi");
          if (bn) {
            if (kieu === "xu") { bn.cap_xuong_id = null; bn.che_do_bom = "cap_xe"; }
            else if (kieu === "bo") { bn.nguoi_bom_tu = null; bn.che_do_bom = "cap_xe"; }
            else if (kieu === "xe") { const xx = S.xe.find(v => v.id === +dId); if (xx && xx.tru_id === bn.id) { xx.tru_id = null; if (xx.nguon === "tru") xx.nguon = mauXe(xx.mau).khieng_tay ? "" : "tec"; } }
            else if (kieu === "tb") { const bb = (S.thiet_bi || []).find(v => v.id === +dId); if (bb && bb.tru_id === bn.id) { bb.tru_id = null; bb.voi_tru = null; } }
            bayXe(); doi(); ghiLichSu(); veOGiaoChiTiet();
          }
          return;
        }
        const bXK = e.target.closest("[data-ogc-xoa-xu-kip]");
        if (bXK) {
          const xu = (S.thiet_bi || []).find(v => v.id === +bXK.dataset.ogcXoaXuKip && laXuong(v));
          if (xu) { xu.dieu_dong_tu = null; doi(); ghiLichSu(); veOGiaoChiTiet(); }
          return;
        }
        const bXV = e.target.closest("[data-ogc-xoa-xu-voi]");
        if (bXV) {
          const [xid, xuid] = bXV.dataset.ogcXoaXuVoi.split(":").map(Number);
          S.tuyen = (S.tuyen || []).filter(t => !(t.xe === xid && t.ra_xuong === xuid));
          bayXe(); doi(); ghiLichSu(); veOGiaoChiTiet();
          return;
        }
      };
    }
    const { loai_xe, xe_id } = dg, dsV = dsViecCanXuLy();
    const x = loai_xe === "xe" ? S.xe.find(v => v.id === xe_id) : null, tb = loai_xe === "tb" ? (S.thiet_bi || []).find(v => v.id === xe_id) : null;
    const cs = loai_xe === "cs" ? (S.nguoi || []).find(v => v.id === xe_id) : null;
    const nutX = attr => ` <button type="button" ${attr} title="Bỏ việc này" style="margin-left:6px;border:none;background:none;color:#dc2626;cursor:pointer;font-weight:700;padding:0 4px">✕</button>`;
    let dong = [];
    if (cs) {
      const TEN_CS = { binh: "🧯 Lấy bình chữa cháy", hong_vt: "🚒 Rải vòi họng vách tường", tru: "🚰 Rải vòi từ trụ nước", cau_dao: "⚡ Cắt cầu dao / khóa gas", nan_nhan: "🚑 Hỗ trợ nạn nhân", chay: "🔥 Dập đám cháy" };
      dong = (Array.isArray(cs.viec_cs) ? cs.viec_cs : []).map((vc, idx) => `<span>${TEN_CS[vc.loai] || vc.loai}</span>${nutX(`data-ogc-xoa-cs="${cs.id}:${idx}"`)}`);
    } else {
      const ds = x ? thuTuViecXe(x) : viecCuaXe("tb", xe_id);
      const MAU_BUOC_OGC = ["#dc2626", "#2563eb", "#16a34a", "#d97706", "#7c3aed"];
      dong = ds.map((g, idxB) => {
        const v = dsV.find(q => q.loai === g.loai_viec && String(q.id) === String(g.viec_id));
        const tuRaXu = (x && g.loai_viec === "chay" && !S.tuyen.some(t => t.xe === x.id && t.ra_xuong == null))
          ? (S.tuyen || []).find(t => t.xe === x.id && t.ra_xuong != null) : null;
        const ten = g.loai_viec === "chay"
          ? (tuRaXu ? `Lên ${tenNganXeViec("tb", tuRaXu.ra_xuong)} triển khai đội hình · ${v ? v.ten : "đám cháy"}` : `Triển khai đội hình · ${v ? v.ten : "đám cháy"}`)
          : g.loai_viec === "nan_nhan" ? `Cứu ${v ? v.ten.toLowerCase() : "nạn nhân"}` : g.loai_viec === "chieu_sang" ? "Chiếu sáng khu vực" : g.loai_viec === "hut_khoi" ? "Hút khói khu vực" : (v ? v.ten : g.loai_viec);
        const mauB = MAU_BUOC_OGC[Math.min(MAU_BUOC_OGC.length - 1, idxB)];
        return `<span><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${mauB};margin-right:5px;vertical-align:middle" title="Màu mũi tên bước ${idxB + 1}"></i>${tuRaXu ? "🚤" : (v ? v.icon : (g.loai_viec === "chieu_sang" ? "💡" : g.loai_viec === "hut_khoi" ? "💨" : "•"))} ${esc(ten)}</span>${nutX(`data-ogc-xoa-giao="${g.id}"`)}`;
      });
      if ((x && x.nguon === "tru" && x.tru_id != null) || (tb && tb.tru_id != null)) dong.push(`<span>🚰 Lấy nước trụ</span>${nutX('data-ogc-xoa-tru="1"')}`);
      // 0421e: Hiện điều động chiến sĩ lên xuồng & kéo vòi nổi ra xuồng ngay trong hộp Thứ tự việc khi đang giao từ xe chữa cháy / xe hỗ trợ
      (S.thiet_bi || []).filter(q => q.nhom === "xe" && laXuong(q) && q.dieu_dong_tu && q.dieu_dong_tu.loai === loai_xe && String(q.dieu_dong_tu.id) === String(xe_id))
        .forEach(q => dong.push(`<span>👮 Điều ${q.dieu_dong_tu.so} chiến sĩ → ${esc(tenNganXeViec("tb", q.id))}</span>${nutX(`data-ogc-xoa-xu-kip="${q.id}"`)}`));
      if (x) {
        (S.tuyen || []).filter(t => t.xe === x.id && t.ra_xuong != null)
          .forEach(t => dong.push(`<span>💧 Kéo vòi nổi → ${esc(tenNganXeViec("tb", t.ra_xuong))}</span>${nutX(`data-ogc-xoa-xu-voi="${x.id}:${t.ra_xuong}"`)}`));
      }
      if (tb && Array.isArray(tb.cap_cho)) tb.cap_cho.forEach(k => { const [lo, id_] = String(k).split(":"); const xx = lo === "xe" ? S.xe.find(v => v.id === +id_) : null; dong.push(`<span>💧 Cấp nước ${xx ? "Xe " + (S.xe.indexOf(xx) + 1) : "xe thang"}</span>${nutX(`data-ogc-xoa-cap="${esc(k)}"`)}`); });
      // 0420x: Hiện đầy đủ việc đang giao của Máy bơm nổi trong hộp Thứ tự việc
      if (tb && tb.ma === "may_bom_noi") {
        if (tb.che_do_bom === "cap_xuong" && tb.cap_xuong_id != null) {
          dong.push(`<span>🚤 Cấp vòi ra ${esc(tenNganXeViec("tb", tb.cap_xuong_id))}</span>${nutX(`data-ogc-xoa-bn="${tb.id}:xu:${tb.cap_xuong_id}"`)}`);
        }
        if (tb.che_do_bom === "chua_chay_bo") {
          dong.push(`<span>🔥 Kéo vòi lên bờ phun${tb.nguoi_bom_tu ? ` (${esc(tenNganXeViec(tb.nguoi_bom_tu.loai, tb.nguoi_bom_tu.id))})` : " (chưa có người)"}</span>${nutX(`data-ogc-xoa-bn="${tb.id}:bo:0"`)}`);
        }
        S.xe.forEach((xx, xi) => { if (xx.tru_id === tb.id && xx.nguon === "tru") dong.push(`<span>💧 Cấp nước Xe ${xi + 1}</span>${nutX(`data-ogc-xoa-bn="${tb.id}:xe:${xx.id}"`)}`); });
        (S.thiet_bi || []).filter(b => laXeBon(b) && b.tru_id === tb.id).forEach(b => dong.push(`<span>💧 Cấp nước ${esc(tenNganXeViec("tb", b.id))}</span>${nutX(`data-ogc-xoa-bn="${tb.id}:tb:${b.id}"`)}`));
      }
    }
    const dsViecSapXep = !cs ? (x ? thuTuViecXe(x) : viecCuaXe("tb", xe_id)) : [];
    const nutSX = (!cs && dsViecSapXep.length >= 2)
      ? `<button type="button" data-tt-sap-xep="${loai_xe}:${xe_id}" title="Tự sắp xếp theo ưu tiên: Cứu nạn → Cắt nguồn → Chữa cháy → Dọn cản" style="margin-left:auto;padding:2px 7px;font-size:11px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer;font-weight:600">⚡ Sắp xếp hợp lý</button>`
      : `<small>Thứ tự việc</small>`;
    el.innerHTML = `<div class="ogc-dau"><b>${esc(tenNganXeViec(loai_xe, xe_id))}</b>${nutSX}</div>`
      + (dong.length ? `<ol>${dong.map(d => `<li style="display:flex;align-items:center;justify-content:space-between;gap:4px">${d}</li>`).join("")}</ol>` : `<p>Chưa có việc — bấm mục tiêu trên bản đồ</p>`)
      + `<div class="ogc-cuoi"><small>Bấm lại mục tiêu hoặc ✕ để bỏ việc</small><button type="button" data-ogc-xong>✓ Xong</button></div>`;
  }
  let viecDangChon = null; // JOB-SUA-3: { loai_viec, viec_id, ten } khi bấm việc trước ở Bước 3 (mọi tab con 3a/3b/3c)
  function nhayOChonXe() {
    const ben = $("#ben");
    if (!ben) return;
    const nut = ben.querySelectorAll("[data-them-xe], [data-mon='xe'], [data-mo-xe], [data-b3-con='3a']");
    nut.forEach(el => { el.classList.remove("nhay-o-xe"); void el.offsetWidth; el.classList.add("nhay-o-xe"); });
    setTimeout(() => nut.forEach(el => el.classList.remove("nhay-o-xe")), 2400);
  }
  function xuLyBamViec(loai, id, ev) {
    const loV = (loai === "chay" || loai === "chay_them") ? "chay" : (loai === "cuu_nan" ? "nan_nhan" : (loai === "cong" ? "cong_khoa" : loai));
    const idV = loai === "chay" ? 0 : +id;
    const pBam = ev && ev.latlng ? [ev.latlng.lat, ev.latlng.lng] : null;
    const tongXe = S.xe.length + (S.thiet_bi || []).filter(t => t.nhom === "xe" || t.nhom === "nguoi").length;
    if (tongXe === 0 && !xeDangGiao) {
      nhac("⚠ Chưa có xe, kéo xe từ thanh bên vào trước", 4000);
      nhayOChonXe();
      return;
    }
    // 1. Nếu đang chọn sẵn xe (xeDangGiao hoặc S.chon là xe & chưa bật viecDangChon) -> giao thẳng!
    let xeChon = xeDangGiao;
    if (false && !xeChon && !viecDangChon && S.chon) { // 04/12 (ní: "nhấn Xong rồi mà vẫn nhận việc"): chỉ đang ở chế độ giao (xeDangGiao) mới giao thẳng; chỉ mở thẻ xe thì KHÔNG
      if (S.chon.loai === "xe") xeChon = { loai_xe: "xe", xe_id: S.chon.id };
      else if (S.chon.loai === "tb" && (S.thiet_bi || []).some(t => t.id === S.chon.id && t.nhom === "xe")) xeChon = { loai_xe: "tb", xe_id: S.chon.id };
    }
    if (xeChon) {
      if (giaoViecChoXe(xeChon.loai_xe, xeChon.xe_id, loV, idV, true, false, pBam)) { bayXe(); doi(); } // 04/12 (ní): giao xong vẫn giữ chế độ giao — ô chi tiết hiện thứ tự việc, bấm tiếp mục tiêu; ✓ Xong / Esc mới thoát
      return;
    }
    // 04/12 (ní: "xóa cái đó đi, ko cần"): bỏ chế độ "chọn việc trước rồi bấm xe" — không đang giao cho xe thì bấm việc chỉ chọn món, mở thẻ
    viecDangChon = null; chonMon(loai === "nan_nhan" ? "cuu_nan" : loai, loai === "chay" ? 0 : id, false, false); return;
    // 2. (cũ, không dùng) Bấm việc trước -> bật chế độ chọn xe cho việc này
    const vObj = dsViecCanXuLy().find(v => v.loai === loV && String(v.id) === String(idV));
    const tenV = vObj ? vObj.ten : loV;
    viecDangChon = { loai_viec: loV, viec_id: idV, ten: tenV };
    const daNhan = xeNhanCuaViec(loV, idV);
    ve();
    if (daNhan.length) {
      nhac(`${tenV} (${daNhan.map(g => tenNganXeViec(g.loai_xe, g.xe_id)).join(", ")} đang nhận) — bấm thêm xe để giao thêm, hoặc chọn mũi tên + Delete để bỏ.`, 4500);
    } else {
      nhac(`Đã chọn ${tenV} — bấm vào xe đang nhấp nháy để giao (Esc để thoát).`, 4000);
    }
  }
  function tomTatViecBuoc4(loV, idV) {
    const vObj = dsViecCanXuLy().find(v => v.loai === loV && String(v.id) === String(idV));
    const tenV = vObj ? vObj.ten : loV;
    const dsG = xeNhanCuaViec(loV, idV);
    if (loV === "duong_bang") {
      const db = (S.duong_bang || []).find(q => String(q.id) === String(idV));
      const td = db && KQ && KQ.tien_do_bang ? KQ.tien_do_bang[db.id] : null;
      const cb = db && KQ && KQ.mp && Array.isArray(KQ.mp.canh_bao_bang)
        ? KQ.mp.canh_bao_bang.find(q => String(q.bang_id) === String(db.id))
        : null;
      if (db && db.co_san === false) {
        const tuHD = db.kieu === "dot_chan" ? "đốt chặn" : (db.kieu === "bang_uot" ? "phun ẩm" : "mở");
        if (!td || !td.ds_doi || !td.ds_doi.length) {
          return `${tenV}: ⚠️ chưa được ${tuHD} và chưa giao lực lượng — KHÔNG chặn được lửa!${cb ? ` (lửa vượt qua lúc phút ${fmt(cb.t_cham, 1)})` : ""}`;
        }
        const tenDoi = td.ds_doi.map(d => d.ten).join(", ");
        const daMoM = Math.max(0, Math.min(td.chieu_dai_m, td.daMoTai(S.t)));
        const pct = td.chieu_dai_m > 0 ? Math.min(100, Math.round((daMoM / td.chieu_dai_m) * 100)) : 100;
        const cbTxt = cb ? ` · ⚠️ lửa vượt đoạn chưa ${tuHD} lúc phút ${fmt(cb.t_cham, 1)}!` : "";
        return `${tenV}: ${tenDoi} (${td.ds_doi.length} đội · ${fmt(td.tong_toc_do, 1)} m/phút, giả định) · đã ${tuHD} ${fmt(daMoM, 0)}/${fmt(td.chieu_dai_m, 0)} m (${pct}%) · xong phút ${fmt(td.t_xong, 1)}${cbTxt}`;
      }
      return `${tenV}: đã có sẵn từ đầu${dsG.length ? ` (${dsG.map(g => tenNganXeViec(g.loai_xe, g.xe_id)).join(", ")})` : ""}`;
    }
    if (!dsG.length) return `${tenV}: chưa có xe nào nhận (sang bước 3 để giao).`;
    const tenXes = dsG.map(g => tenNganXeViec(g.loai_xe, g.xe_id)).join(", ");
    if (loV === "chay") {
      const k = dsDam().findIndex(d => (d.k === 0 ? 0 : d.id) === idV);
      const tPhuns = (KQ && KQ.tuyen || []).filter(t => t.dam === (k >= 0 ? k : 0)).map(t => t.t_phun).filter(isFinite);
      const tBat = tPhuns.length ? Math.min(...tPhuns) : null;
      const tKC = (KQ && KQ.mp && KQ.mp.tKCK && KQ.mp.tKCK[k >= 0 ? k : 0] != null) ? KQ.mp.tKCK[k >= 0 ? k : 0] : (KQ && KQ.mp ? KQ.mp.tKC : null);
      return `${tenV}: ${tenXes} phun${tBat != null ? ` từ phút ${fmt(tBat, 1)}` : ""}${tKC != null ? `, khống chế phút ${fmt(tKC, 1)}` : ", chưa khống chế"}`;
    }
    if (loV === "nan_nhan") {
      const c = (S.cuu_nan || []).find(q => q.id === idV), l = c ? lichCuuNan(c) : null;
      return `${tenV}: ${tenXes}${l ? ` · bắt đầu phút ${fmt(l.t0, 1)}, đưa ra phút ${fmt(l.t3, 1)}` : ""}`;
    }
    if (loV === "vat_can") {
      const v = (S.vat_can || []).find(q => q.id === idV);
      const o = v ? (VAT_CAN[v.loai] || VAT_CAN.vat_lieu) : null;
      return `${tenV}: ${tenXes}${o ? ` · dọn ~${fmt(o.t || T_DON, 1)} phút` : ""}`;
    }
    if (loV === "cau_dao") {
      const tc = catNguon();
      return `${tenV}: ${tenXes}${tc ? ` · cắt phút ${fmt(tc.t0, 1)} → xong phút ${fmt(tc.t, 1)}` : ""}`;
    }
    if (loV === "chay_vung") {
      const idxV = KQ && KQ.mp && KQ.mp.vung_idx ? KQ.mp.vung_idx[idV] : null;
      const bNow = buocT();
      const dmV = idxV != null && bNow && bNow.dam ? bNow.dam[idxV] : null;
      const tKC = idxV != null && KQ && KQ.mp && KQ.mp.tKCK ? KQ.mp.tKCK[idxV] : null;
      const soVT = bNow && Array.isArray(bNow.dangPhun)
        ? bNow.dangPhun.filter(dp => dp && dp.dam === idxV && dp.so_vi_tri != null).reduce((m, dp) => Math.max(m, dp.so_vi_tri), 1)
        : 1;
      const pctChan = dmV && dmV.P > 0 ? Math.round((dmV.P_chan / dmV.P) * 100) : 0;
      const skNoi = (KQ && KQ.mp && Array.isArray(KQ.mp.su_kien_noi_voi) ? KQ.mp.su_kien_noi_voi : []);
      const noiTxt = skNoi.length
        ? " · " + skNoi.map(sk => `phút ${fmt(sk.t0, 1)}: chỉ huy lệnh dừng → nối thêm +${sk.them_cuon} cuộn vòi`).join("; ")
        : "";
      return `${tenV}: ${tenXes}${dmV ? ` · khép vòng vây ${fmt(dmV.P_chan, 0)}/${fmt(dmV.P, 0)} m (${pctChan}%)` : ""}${soVT > 1 ? ` · cơ động ${soVT} vị trí` : ""}${noiTxt}${tKC != null ? ` · khống chế phút ${fmt(tKC, 1)}` : ""}`;
    }
    return `${tenV}: ${tenXes}`;
  }
  function hienTooltipViecBuoc4(loV, idV, ev) {
    const msg = tomTatViecBuoc4(loV, idV);
    nhac(msg, 5000);
    let el = document.getElementById("tip-viec-b4");
    if (!el) { el = document.createElement("div"); el.id = "tip-viec-b4"; document.body.appendChild(el); }
    el.textContent = msg;
    el.hidden = false;
    if (ev && ev.clientX != null) {
      el.style.left = Math.min(window.innerWidth - 280, Math.max(12, ev.clientX + 12)) + "px";
      el.style.top = Math.min(window.innerHeight - 60, Math.max(12, ev.clientY - 36)) + "px";
    } else {
      el.style.left = "50%"; el.style.top = "68px";
    }
    clearTimeout(el._tm);
    el._tm = setTimeout(() => { el.hidden = true; }, 4500);
  }
  function mauCuaXe(loaiXe, xeId) {
    if (loaiXe === "xe") { const i = S.xe.findIndex(x => x.id === xeId); return MAU_XE_VIEC[Math.max(0, i) % MAU_XE_VIEC.length]; }
    const tb = (S.thiet_bi || []).find(t => t.id === xeId);
    if (tb && tb.ma === "xe_cnch") return "#ea580c";
    if (tb && tb.ma === "xe_cuu_thuong") return "#0284c7";
    if (tb && tb.ma === "xe_thang") return "#d97706";
    return "#475569";
  }
  function tenNganXeViec(loaiXe, xeId) {
    if (loaiXe === "cs") return "PCCC cơ sở";
    if (loaiXe === "xe") {
      const i = S.xe.findIndex(x => x.id === xeId);
      if (i < 0) return "Xe CC";
      const ten = S.xe[i].ten_rieng;
      return ten ? `Xe ${i + 1} · ${ten}` : `Xe ${i + 1}`;
    }
    const tb = (S.thiet_bi || []).find(t => t.id === xeId);
    if (!tb) return "Xe HT";
    if (tb.nhom === "xe" && tb.ten_rieng) return tb.ten_rieng;
    const dm = window.HinhVe && (HinhVe.DM.xe[tb.ma] || HinhVe.DM.nguoi[tb.ma] || HinhVe.DM.thiet_bi[tb.ma]);
    return dm ? dm.ten.replace(/ \(.*\)$/, "") : tb.ma;
  }
  function dsViecCanXuLy(ketHop = true) {
    const ds = [];
    dsDam().forEach((d, idx) => ds.push({
      loai: "chay", id: d.k === 0 ? 0 : d.id, p: [d.lat, d.lng],
      ten: dsDam().length > 1 ? `Đám cháy ${idx + 1}` : "Đám cháy",
      icon: "🔥", uu_tien: 3
    }));
    (S.cuu_nan || []).forEach((c, idx) => ds.push({
      loai: "nan_nhan", id: c.id, p: [c.lat, c.lng],
      ten: `Nạn nhân ${idx + 1}`, icon: "🧑", uu_tien: 1
    }));
    (S.cau_dao || []).forEach((c, idx) => ds.push({
      loai: "cau_dao", id: c.id, p: [c.lat, c.lng],
      ten: (c.loai === "gas" ? "Van khóa gas" : "Cầu dao điện") + (S.cau_dao.length > 1 ? ` ${idx + 1}` : ""),
      icon: c.loai === "gas" ? "🔧" : "⚡", uu_tien: 2
    }));
    (S.vat_can || []).forEach((v, idx) => {
      const ov = VAT_CAN[v.loai] || VAT_CAN.vat_lieu;
      ds.push({ loai: "vat_can", id: v.id, p: [v.lat, v.lng], ten: ov.ten + (S.vat_can.length > 1 ? ` ${idx + 1}` : ""), icon: ov.i || "🚧", uu_tien: 4 });
    });
    (S.cong || []).filter(c => c.bi_khoa).forEach(c => {
      ds.push({ loai: "cong_khoa", id: c.id, p: [c.lat, c.lng], ten: `Phá khóa ${c.ten || "Cổng"}`, icon: "🔒", uu_tien: 2 });
    });
    (S.chay_vung || []).forEach((v, idx) => {
      if (!v.diem || v.diem.length < 3) return;
      const dtV = T.dienTichChuViVung ? T.dienTichChuViVung(v.diem) : null;
      const cfg = (T.CHAY_VUNG_LOAI && T.CHAY_VUNG_LOAI[v.loai]) || { ten: "Cháy vùng" };
      ds.push({ loai: "chay_vung", id: v.id, p: (dtV && dtV.tam) || v.diem[0], ten: `${cfg.ten}${(S.chay_vung || []).length > 1 ? ` ${idx + 1}` : ""}`, icon: "🌲", uu_tien: 3 });
    });
    (S.duong_bang || []).forEach((db, idx) => {
      if (!db.diem || db.diem.length < 2) return;
      const giua = diemDoc(db.diem, dai(db.diem) / 2) || db.diem[0];
      ds.push({ loai: "duong_bang", id: db.id, p: giua, ten: `Đường băng${(S.duong_bang || []).length > 1 ? ` ${idx + 1}` : ""} (${fmt(+db.rong_m || 10, 0)} m)`, icon: "🪓", uu_tien: 3 });
    });
    // 0417j Claude: bỏ bản cảnh báo đệm hơi chèn nhầm vào danh sách việc (bản đúng ở loiTruocDienTap)
    if (ketHop && _tbLe) (S.viec_giao || []).filter(g => g.loai_viec === "van_hanh_tb").forEach(g => {
      const t = S.thiet_bi.find(q => String(q.id) === String(g.viec_id)), cfg = _tbLe.cfgCua(t);
      if (cfg) {
        const l = _tbLe.lich(t);
        const nguoi = l?.n ? " · " + (TEN_VAI[l.n.vai] || ("Số " + l.n.so)) : " · chờ bố trí";
        ds.push({ loai: g.loai_viec, id: t.id, p: [t.lat, t.lng], ten: cfg.ten + nguoi, icon: cfg.kieu === "den" ? "💡" : "🧰", uu_tien: 5 });
      }
    });
    return ds;
  }
  function xeNhanCuaViec(loaiViec, viecId) {
    S.viec_giao = S.viec_giao || [];
    return S.viec_giao.filter(g => g.loai_viec === loaiViec && String(g.viec_id) === String(viecId));
  }
  function viecCuaXe(loaiXe, xeId) {
    S.viec_giao = S.viec_giao || [];
    const ds = S.viec_giao.filter(g => g.loai_xe === loaiXe && g.xe_id === xeId);
    if (loaiXe === "tb") {
      const tb = (S.thiet_bi || []).find(v => v.id === xeId);
      const tt = tb && Array.isArray(tb.thu_tu) ? tb.thu_tu : [];
      if (tt.length) return ds.slice().sort((a, b) => {
        const ia = tt.indexOf(a.id), ib = tt.indexOf(b.id);
        return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || (a.id - b.id);
      });
    }
    return ds;
  }
  function xeLamDuocViec(loaiXe, obj, loaiViec, viecId) {
    if (loaiViec === "van_hanh_tb") return { ok: false, ly: "Giao thiết bị từ thẻ xe" };
    if (!obj) return { ok: false, ly: "không tìm thấy xe" };
    // Bơm khiêng tay chỉ bơm / chữa cháy, không đi cứu nạn hay dọn vật cản
    if (loaiXe === "xe" && mauXe(obj.mau).khieng_tay) {
      return (loaiViec === "chay" || loaiViec === "chay_vung") ? { ok: true } : { ok: false, ly: "Bơm khiêng tay chỉ dùng để bơm/chữa cháy" };
    }
    // 04/12 (ní): vật cản phải kiểm logic phương tiện chuyên dụng tương ứng theo loại vật cản
    if (loaiViec === "vat_can" && viecId != null) {
      const vc = (S.vat_can || []).find(q => String(q.id) === String(viecId));
      const lv = vc ? vc.loai : null;
      const ma = loaiXe === "xe" ? "xe" : obj.ma;
      if (lv === "cot_dien") {
        return (ma === "xe_dien_luc" || ma === "dien_luc" || ma === "xe_cnch") ? { ok: true } : { ok: false, ly: "Cột điện đổ / dây điện cần Điện lực (cắt điện) hoặc Xe CNCH xử lý" };
      }
      if (lv === "xe_lat") {
        return (ma === "xe_cau" || ma === "xe_cnch" || ma === "xe_xuc") ? { ok: true } : { ok: false, ly: "Xe tải lật cần Xe cẩu, Xe CNCH hoặc Máy xúc xử lý (không dọn tay được)" };
      }
      if (lv === "sap_do") {
        return (ma === "xe_xuc" || ma === "xe_cau" || ma === "xe_cnch" || ma === "xe") ? { ok: true } : { ok: false, ly: "Đống đổ sập cần Xe xúc, Xe cẩu, Xe CNCH hoặc Xe chữa cháy (phá dỡ)" };
      }
      if (lv === "o_to" || lv === "xe_tai") {
        return (ma === "xe_csgt" || ma === "mo_to_csgt" || ma === "csgt" || ma === "xe_cau" || ma === "xe_cnch" || ma === "xe") ? { ok: true } : { ok: false, ly: `${tenNganXeViec(loaiXe, obj.id)} không dời ô tô / xe tải đỗ được (cần CSGT, Xe cẩu, Xe CNCH hoặc Xe CC)` };
      }
      if (lv === "dam_dong") {
        return (ma === "xe_csgt" || ma === "mo_to_csgt" || ma === "csgt" || ma === "dan_phong" || ma === "bien_phong" || ma === "kiem_lam" || ma === "canh_gioi" || ma === "xe_cho_quan" || ma === "xe") ? { ok: true } : { ok: false, ly: "Đám đông hiếu kỳ cần CSGT / Dân phòng / Biên phòng / Kiểm lâm / Cảnh giới giải tán" };
      }
      if (loaiXe === "xe") return { ok: true };
      return (ma === "xe_cnch" || ma === "xe_cau" || ma === "xe_xuc" || ma === "xe_cho_quan") ? { ok: true } : { ok: false, ly: `${tenNganXeViec("tb", obj.id)} không có thiết bị phá dỡ vật cản` };
    }
    if (loaiViec === "cong_khoa") {
      if (loaiXe === "xe") return { ok: true };
      return (obj.ma === "xe_cnch" || obj.ma === "xe_cau" || obj.ma === "xe_xuc" || obj.ma === "xe_cho_quan") ? { ok: true } : { ok: false, ly: "Cổng bị bịt/khóa cần Xe CNCH, Xe chữa cháy, Xe cẩu hoặc Máy xúc phá mở" };
    }
    if (loaiXe === "xe") {
      if (loaiViec === "chay" || loaiViec === "chay_vung" || loaiViec === "duong_bang" || loaiViec === "nan_nhan" || loaiViec === "vat_can" || loaiViec === "cau_dao") return { ok: true };
      return { ok: false, ly: "xe không phù hợp việc này" };
    }
    const ma = obj.ma;
    // 0427cl12 (ní): xe bồn có nước + lăng nhưng ít người, thường để cấp nước — báo rõ cách làm thay vì chỉ "không được"
    if ((loaiViec === "chay" || loaiViec === "chay_vung") && (ma === "xe_cho_nuoc" || ma === "xe_tram_bom"))
      return { ok: false, ly: `${tenNganXeViec("tb", obj.id)} ít người nên dùng để CẤP NƯỚC: bấm vào xe chữa cháy hoặc xe thang để nối vòi cấp; thiếu nước thì bấm trụ / Ao-Hồ gần (xa quá thì thả Máy bơm nổi hoặc Bơm khiêng tay)` };
    if (loaiViec === "chay" || loaiViec === "chay_vung") return (ma === "xe_thang" || laXuong(obj) || ma === "may_bom_noi" || (loaiViec === "chay_vung" && (ma === "dan_phong" || ma === "bien_phong" || ma === "kiem_lam" || ma === "xe_cho_quan"))) ? { ok: true } : { ok: false, ly: `${tenNganXeViec("tb", obj.id)} không chữa cháy trực tiếp được` };
    if (loaiViec === "duong_bang") return (ma === "xe_xuc" || ma === "xe_cnch" || ma === "xe_cho_quan" || ma === "dan_phong" || ma === "bien_phong" || ma === "kiem_lam" || ma === "xe_cau") ? { ok: true } : { ok: false, ly: `Mở đường băng cản lửa cần Xe xúc, Xe CNCH, Xe chữa cháy, Xe chở quân, Dân phòng, Biên phòng hoặc Kiểm lâm` };
    if (loaiViec === "nan_nhan") return (ma === "xe_cnch" || ma === "xe_cuu_thuong" || ma === "xe_thang" || ma === "xe_cho_nuoc" || ma === "y_te" || laXuong(obj)) ? { ok: true } : { ok: false, ly: `${tenNganXeViec("tb", obj.id)} không cứu nạn được` };
    if (loaiViec === "vat_can") return (ma === "xe_cnch" || ma === "xe_cau" || ma === "xe_xuc" || ma === "xe_cho_quan" || ma === "xe_dien_luc" || ma === "dien_luc" || ma === "xe_csgt" || ma === "mo_to_csgt" || ma === "csgt" || ma === "dan_phong" || ma === "bien_phong" || ma === "kiem_lam" || ma === "canh_gioi") ? { ok: true } : { ok: false, ly: `${tenNganXeViec("tb", obj.id)} không có thiết bị xử lý vật cản` };
    if (loaiViec === "cau_dao") return (ma === "xe_dien_luc" || ma === "dien_luc" || ma === "xe_cnch") ? { ok: true } : { ok: false, ly: `${tenNganXeViec("tb", obj.id)} không cắt nguồn điện/gas được` };
    return { ok: false, ly: "xe không làm được việc này" };
  }
  function giaoViecChoXe(loaiXe, xeId, loaiViec, viecId, tay, imLang, pMucTieu) {
    if (loaiViec === "van_hanh_tb") {
      const t = S.thiet_bi.find(v => String(v.id) === String(viecId));
      if (!_tbLe.cfgCua(t)) return false;
      const cu = _tbLe.viecCua(t), doiXe = cu && (cu.loai_xe !== loaiXe || String(cu.xe_id) !== String(xeId));
      if (doiXe && (imLang || !confirm(`Thiết bị đang giao cho ${tenNganXeViec(cu.loai_xe, cu.xe_id)}. Chuyển sang ${tenNganXeViec(loaiXe, xeId)}?`))) return false;
      const kq = _tbLe.giao(loaiXe, xeId, t, doiXe);
      if (!kq) return false;
      if (!imLang) {
        const l = kq.lich;
        nhac(kq.loi || (kq.bo ? "Đã bỏ việc thiết bị." : l?.loi
          ? `Đã thêm việc · ${l.loi}` : `${l.n.ten} → ${l.cfg.ten}${l.cho ? " · " + l.cho : ""}`), 4000);
      }
      return !kq.loi;
    }
    const obj = loaiXe === "xe" ? S.xe.find(x => x.id === xeId) : (S.thiet_bi || []).find(t => t.id === xeId);
    const kt = xeLamDuocViec(loaiXe, obj, loaiViec, viecId);
    if (!kt.ok) { if (!imLang) nhac(`⚠ ${kt.ly}!`, 4500); return false; }
    S.viec_giao = S.viec_giao || [];
    const daCo = S.viec_giao.find(g => g.loai_xe === loaiXe && g.xe_id === xeId && g.loai_viec === loaiViec && String(g.viec_id) === String(viecId));
    if (daCo) {
      // 04/12 (ní): kích lại mục tiêu vừa giao khi đang ở chế độ giao -> xóa luôn việc đó!
      if (tay) {
        boViecCuaXe(daCo.id, true);
        if (!imLang) {
          const vObj = dsViecCanXuLy().find(v => v.loai === loaiViec && String(v.id) === String(viecId));
          nhac(`Đã bỏ việc ${vObj ? vObj.ten : loaiViec} của ${tenNganXeViec(loaiXe, xeId)}.`, 3000);
        }
        return true;
      }
      if (!imLang) nhac(`${tenNganXeViec(loaiXe, xeId)} đã nhận việc này rồi.`, 3000);
      return true;
    }
    // 04/12 + 0423l: Giao tay mà việc đơn lẻ (nạn nhân/vật cản/cầu dao) đã có xe khác nhận -> hỏi xác nhận đổi xe;
    // Riêng đám cháy / cháy vùng: cho phép nhiều xe cùng chữa VÀ cho phép 1 xe nhận nhiều mục tiêu cháy nối tiếp theo Bước 1 -> Bước 2 (không xóa đè!)
    const tenViecGV = (lo, id_) => { const v = dsViecCanXuLy().find(q => q.loai === lo && String(q.id) === String(id_)); return v ? v.ten : lo; };
    const xeKhacNhan = (loaiViec === "chay" || loaiViec === "chay_vung" || loaiViec === "duong_bang") ? [] : xeNhanCuaViec(loaiViec, viecId).filter(g => !(g.loai_xe === loaiXe && g.xe_id === xeId));
    if (tay && !imLang) {
      if (xeKhacNhan.length && !confirm(`${tenViecGV(loaiViec, viecId)} đang giao cho ${xeKhacNhan.map(g => tenNganXeViec(g.loai_xe, g.xe_id)).join(", ")}.
Đổi việc này sang ${tenNganXeViec(loaiXe, xeId)}?`)) return false;
    }
    if (tay) xeKhacNhan.forEach(g => boViecCuaXe(g.id, true));
    // 0422q: Nếu giao tay xe chữa cháy trên bờ phun vào thuyền cháy ngoài tầm phun từ bờ (> 21 m) -> hỏi xác nhận & khuyên dùng Xuồng / kéo vòi nổi!
    if (loaiViec === "chay" && loaiXe === "xe" && tay && !imLang) {
      const damKT = dsDam().find(d => (d.k === 0 ? 0 : d.id) === viecId) || dsDam()[0];
      if (damKT && (loaiDam(damKT.k) === "thuyen" || diemTrongNuocApp([damKT.lat, damKT.lng]))) {
        const Fth = [damKT.lat, damKT.lng];
        const pBoGan = (typeof mepBoCungPhia === "function" ? mepBoCungPhia([obj.lat, obj.lng], Fth) : null) || epLenBo(Fth, [obj.lat, obj.lng]).p;
        const dMep = kc(pBoGan, Fth);
        if (dMep > 21) {
          if (!confirm(`⚠️ Thuyền cháy cách mép bờ gần nhất ${fmt(dMep, 0)} m (> tầm phun lăng từ bờ ~21 m).\nKhuyên dùng Xuồng chở máy bơm hoặc kéo vòi nổi từ xe ra xuồng!\n\nBấm OK để vẫn kéo vòi đứng trên bờ, hoặc Cancel để hủy và dùng Xuồng.`)) return false;
        }
      }
    }
    S.viec_giao.push({ id: dem++, loai_xe: loaiXe, xe_id: xeId, loai_viec: loaiViec, viec_id: viecId, tay: !!tay });
    _tbLe?.doiLich();
    // Tự tính cách xe làm việc theo loại việc:
    if (loaiViec === "chay" && loaiXe === "xe") {
      const dam = dsDam().find(d => (d.k === 0 ? 0 : d.id) === viecId) || dsDam()[0];
      if (dam) {
        const daCoTuyen = S.tuyen.some(t => t.xe === obj.id);
        if (!daCoTuyen) {
          // Việc cháy đầu tiên của xe -> mặc định 2 lăng B (ba chạc) trừ xăng dầu/bọt hoặc kíp <= 4 người (0424m)
          obj.khong_tu_bay = false;
          const dhMacDinh = goiYDoiHinh(obj).k || "2b";
          bayDoiHinh(obj, dhMacDinh, true);
          // 04/12 (ní: "bấm vào lửa thì chọn đội hình luôn chứ ko mặc định"): giao tay thì hỏi bài đội hình ngay tại đám cháy
          if (tay && !imLang) setTimeout(() => hoiDoiHinh(obj, evTu([dam.lat, dam.lng])), 120);
          const tuMoi = S.tuyen.find(t => t.xe === obj.id);
          if (tuMoi) tuMoi.viec_chay_id = viecId;
          // Nếu đám cháy chỉ định khác đám gần nhất -> điều chỉnh đầu lăng về đúng đám cháy đó
          if (tuMoi && damGan(tuMoi.diem[tuMoi.diem.length - 1]) !== dam.k) {
            const F = [dam.lat, dam.lng], pLang = diem(F[0], F[1], Math.min(10, Math.max(6, kc(hongBom(obj), F) * 0.3)), huong(F, hongBom(obj)));
            tuMoi.diem = DD ? (duongQuaCong(hongBom(obj), pLang) || [hongBom(obj), pLang]) : [hongBom(obj), pLang];
            tuMoi.tu_dong = false;
          }
        } else {
          // Giao thêm đám cháy thứ 2 cho cùng 1 xe -> mở thêm tuyến lăng thứ 2 tới đám cháy đó & cho chọn đội hình (không xóa tuyến bước 1!)
          const F = [dam.lat, dam.lng], gocV = hongBom(obj);
          const pLang = epLenBo(diem(F[0], F[1], Math.min(10, Math.max(6, kc(gocV, F) * 0.3)), huong(F, gocV)), gocV).p;
          const R = DD ? (duongQuaCong(gocV, pLang) || [gocV, pLang]) : [gocV, pLang];
          S.tuyen.push({ id: dem++, xe: obj.id, diem: R, voi: "B51", lang: 13, dz: 0, t_trien_khai: 2, che_do: "chuan", Hb_tay: 60, nhanh: 1, n_nhanh: 2, voi_nhanh: "B51", tu_dong: false, viec_chay_id: viecId });
          if (tay && !imLang) setTimeout(() => hoiDoiHinh(obj, evTu(F), { viec_chay_id: viecId, F, k: dam.k, rL: banKinhLuaKhi(dam.k, (+obj.t_den || 0) + 2) }), 120);
        }
      }
    } else if (loaiViec === "chay_vung" && loaiXe === "xe") {
      const vObj = (S.chay_vung || []).find(v => String(v.id) === String(viecId));
      if (vObj && vObj.diem && vObj.diem.length >= 3) {
        const daCoTuyen = S.tuyen.some(t => t.xe === obj.id);
        const kvDich = T.kcDenMepVung ? T.kcDenMepVung(pMucTieu || [obj.lat, obj.lng], vObj.diem) : null;
        const F_mep = (kvDich && kvDich.diem_gan) || vObj.diem[0];
        const optVung = { viec_chay_id: "vung:" + vObj.id, F: F_mep, rL: 0, laVung: true };
        if (!daCoTuyen) {
          obj.khong_tu_bay = false;
          bayDoiHinh(obj, goiYDoiHinh(obj).k, true, optVung);
          const tuMoi = S.tuyen.find(t => t.xe === obj.id && String(t.viec_chay_id) === optVung.viec_chay_id) || S.tuyen.find(t => t.xe === obj.id);
          if (tuMoi) {
            tuMoi.viec_chay_id = "vung:" + vObj.id;
            // Nếu người dùng bấm vào cạnh cụ thể (hoặc Tự chia mũi chỉ định điểm F_mep) -> kéo lăng tới đúng cạnh đó (đứng cách mép 7 m)!
            if (pMucTieu && F_mep) {
              const dtV = T.dienTichChuViVung ? T.dienTichChuViVung(vObj.diem) : null;
              const hRa = dtV && dtV.tam ? huong(dtV.tam, F_mep) : huong(F_mep, hongBom(obj));
              const pLang = diem(F_mep[0], F_mep[1], 7, hRa);
              tuMoi.diem = DD ? (duongQuaCong(hongBom(obj), pLang) || [hongBom(obj), pLang]) : [hongBom(obj), pLang];
              tuMoi.tu_dong = false;
            }
          }
          if (tay && !imLang && F_mep) setTimeout(() => hoiDoiHinh(obj, evTu(F_mep), optVung), 120);
        } else if (F_mep) {
          // 0423l + 0423o: Giao thêm cháy vùng (bước tiếp theo) cho xe đã có tuyến -> mở thêm tuyến tới cạnh cháy vùng & cho chọn đội hình (không xóa tuyến bước 1!)
          const dtV = T.dienTichChuViVung ? T.dienTichChuViVung(vObj.diem) : null;
          const hRa = dtV && dtV.tam ? huong(dtV.tam, F_mep) : huong(F_mep, hongBom(obj));
          const pLang = epLenBo(diem(F_mep[0], F_mep[1], 7, hRa), hongBom(obj)).p;
          const R = DD ? (duongQuaCong(hongBom(obj), pLang) || [hongBom(obj), pLang]) : [hongBom(obj), pLang];
          S.tuyen.push({ id: dem++, xe: obj.id, diem: R, voi: "B51", lang: 13, dz: 0, t_trien_khai: 2, che_do: "chuan", Hb_tay: 60, nhanh: 1, n_nhanh: 2, voi_nhanh: "B51", tu_dong: false, viec_chay_id: "vung:" + vObj.id });
          if (tay && !imLang) setTimeout(() => hoiDoiHinh(obj, evTu(F_mep), { viec_chay_id: "vung:" + vObj.id, F: F_mep, rL: 0, laVung: true }), 120);
        }
      }
    } else if ((loaiViec === "chay" || loaiViec === "chay_vung") && loaiXe === "tb" && laXuong(obj)) {
      // 0421e: Giao xuồng chữa cháy mà chưa có nguồn phun (bơm trên xuồng / vòi nổi từ xe / bơm nổi cấp xuồng) -> tự bật bơm chữa cháy trên xuồng để bước 4 phun được ngay
      const coVoiNoi = (S.tuyen || []).some(t => t.ra_xuong === obj.id);
      const coBomNoi = (S.thiet_bi || []).some(t => t.ma === "may_bom_noi" && t.che_do_bom === "cap_xuong" && t.cap_xuong_id === obj.id);
      if (!obj.co_bom_chua_chay && !coVoiNoi && !coBomNoi) {
        obj.co_bom_chua_chay = true;
        if (!imLang) nhac(`🚤 ${tenNganXeViec("tb", obj.id)} đã tự bật máy bơm chữa cháy (7,4 l/s) để phun — có thể đổi sang kéo vòi nổi từ xe trong thẻ.`, 4500);
      }
    } else if (loaiViec === "nan_nhan") {
      const c = (S.cuu_nan || []).find(v => v.id === viecId);
      if (c) {
        if (loaiXe === "xe") {
          const can = (CACH_CUU[c.cach] || CACH_CUU.khieng).can;
          c.xe = obj.id; c.tb_cuu = null; c.nguoi = chonNguoiCuuNan(obj, can); // 04/12: lấy người RẢNH (không cầm/phụ lăng), không lấy chỉ huy/lái xe
        } else if (obj.ma === "xe_cnch" || obj.ma === "xe_thang" || obj.ma === "xe_cho_nuoc" || laXuong(obj)) {
          c.tb_cuu = obj.id; c.xe = null;
          if (laXuong(obj) && c.duoi_nuoc) c.cach_nuoc = "cheo_xuong";
        } else if (obj.ma === "xe_cuu_thuong" || obj.ma === "y_te") {
          if (c.tb_cuu == null && c.xe == null) c.tb_cuu = obj.id;
        }
      }
    } else if (loaiViec === "vat_can") {
      const v = (S.vat_can || []).find(q => q.id === viecId);
      if (v) { v.xu_ly = loaiXe === "xe" ? obj.id : "tb:" + obj.id; v.de_nguyen = false; }
    } else if (loaiViec === "cong_khoa") {
      const cg = (S.cong || []).find(q => q.id === viecId);
      if (cg) cg.xu_ly = loaiXe === "xe" ? obj.id : "tb:" + obj.id;
    } else if (loaiViec === "duong_bang") {
      // 0423s: Đã giao đơn vị mở dải thì tự chuyển sang chế độ mở dần ở Bước 4 (chưa có sẵn từ đầu)
      const db = (S.duong_bang || []).find(q => String(q.id) === String(viecId));
      if (db && db.co_san !== false) db.co_san = false;
    }
    if (!imLang) {
      const vObj = dsViecCanXuLy().find(v => v.loai === loaiViec && String(v.id) === String(viecId));
      nhac(`✅ ${tenNganXeViec(loaiXe, xeId)} → ${vObj ? vObj.ten : loaiViec}`, 3500);
    }
    return true;
  }
  function boViecCuaXe(giaoId, imLang) {
    return xoaMon("viec_giao", giaoId, imLang);
  }
  // Luật 7: Tương thích bản cũ (localStorage, file .json) -> tự dựng S.viec_giao từ tuyến vòi / nạn nhân / vật cản sẵn có
  function dongBoViecTuBanCu() {
    S.viec_giao = S.viec_giao || [];
    const themNeuChua = (loai_xe, xe_id, loai_viec, viec_id) => {
      if (!S.viec_giao.some(g => g.loai_xe === loai_xe && g.xe_id === xe_id && g.loai_viec === loai_viec && String(g.viec_id) === String(viec_id))) {
        S.viec_giao.push({ id: dem++, loai_xe, xe_id, loai_viec, viec_id, tay: false }); // B2: không khóa tay=true cho tuyến cũ
      }
    };
    const dsD = dsDam();
    S.tuyen.forEach(t => {
      if (!t.diem || t.diem.length < 2 || !dsD.length) return;
      const k = damGan(t.diem[t.diem.length - 1]);
      const d = dsD[k]; if (d) themNeuChua("xe", t.xe, "chay", d.k === 0 ? 0 : d.id);
    });
    (S.cuu_nan || []).forEach(c => {
      if (c.tb_cuu != null) themNeuChua("tb", c.tb_cuu, "nan_nhan", c.id);
      else if (c.xe != null) themNeuChua("xe", c.xe, "nan_nhan", c.id);
    });
    (S.vat_can || []).forEach(v => {
      if (v.xu_ly == null || v.xu_ly === "") return;
      const s = String(v.xu_ly);
      if (s.startsWith("tb:")) themNeuChua("tb", +s.slice(3), "vat_can", v.id);
      else themNeuChua("xe", +s, "vat_can", v.id);
    });
  }
  // Việc 4: Auto = tự ghép việc chưa có xe nhận với xe hợp nhất theo thứ tự ưu tiên (giả định): 1 Nạn nhân -> 2 Cầu dao/gas -> 3 Đám cháy -> 4 Vật cản
  function tuGiaoViec(imLang) {
    const dsV = dsViecCanXuLy().sort((a, b) => a.uu_tien - b.uu_tien);
    const dsXeCC = S.xe.filter(x => !mauXe(x.mau).khieng_tay);
    const dsXeHT = (S.thiet_bi || []).filter(t => t.nhom === "xe");
    let soDaGiao = 0;
    dsV.forEach(v => {
      if (xeNhanCuaViec(v.loai, v.id).length > 0) return; // Giữ nguyên việc đã giao tay!
      // Gom ứng viên xe làm được việc này, ưu tiên xe chuyên dụng + xe chưa có việc + tới sớm nhất
      const ungVien = [];
      dsXeHT.forEach(t => {
        if (!xeLamDuocViec("tb", t, v.loai, v.id).ok) return;
        const soV = viecCuaXe("tb", t.id).length;
        const chuyen = (v.loai === "nan_nhan" && t.ma === "xe_cnch") || (v.loai === "vat_can" && (t.ma === "xe_cnch" || t.ma === "xe_cau" || t.ma === "xe_xuc")) || (v.loai === "cau_dao" && t.ma === "xe_dien_luc");
        const diemUu = (chuyen ? 0 : 20) + soV * 5 + (+t.t_den || 1) + kc([t.lat, t.lng], v.p) / 90;
        ungVien.push({ lo: "tb", id: t.id, diem: diemUu });
      });
      dsXeCC.forEach(x => {
        if (!xeLamDuocViec("xe", x, v.loai, v.id).ok) return;
        const kip = x.kip != null ? +x.kip : 6;
        if (v.loai === "nan_nhan" && kip < 5) return; // Xe CC < 5 người không đủ 2 người cứu nạn
        const soV = viecCuaXe("xe", x.id).length;
        const chuyen = v.loai === "chay";
        if (chuyen && viecCuaXe("xe", x.id).some(g => g.loai_viec === "chay")) return; // 04/12: 1 xe 1 đội hình
        const diemUu = (chuyen ? 0 : 12) + soV * 6 + (+x.t_den || 1) + kc([x.lat, x.lng], v.p) / 90;
        ungVien.push({ lo: "xe", id: x.id, diem: diemUu });
      });
      ungVien.sort((a, b) => a.diem - b.diem);
      if (ungVien.length) {
        if (giaoViecChoXe(ungVien[0].lo, ungVien[0].id, v.loai, v.id, false, true)) soDaGiao++;
      }
    });
    // B3: Khi chạy Tự giao việc / AUTO, xe bồn ghép cấp nước cho xe chữa cháy cần nước nhất trước, rồi mới tìm trụ trong 60 m để bổ sung
    (S.thiet_bi || []).filter(laXeBon).forEach(bon => {
      if (!Array.isArray(bon.cap_cho) || !bon.cap_cho.length) {
        // 04/12: chỉ cấp cho xe đã nhận việc chữa cháy (xe chưa có việc thì không cần nước)
        const coChay = x => (S.viec_giao || []).some(g => g.loai_xe === "xe" && g.xe_id === x.id && g.loai_viec === "chay");
        const xCan = dsXeCC.filter(x => coChay(x)).sort((p, q) => (p.nguon === "tec" ? 0 : 1) - (q.nguon === "tec" ? 0 : 1) || kc([bon.lat, bon.lng], [p.lat, p.lng]) - kc([bon.lat, bon.lng], [q.lat, q.lng]))[0];
        if (xCan) noiBon(bon, xCan, true);
      }
      if (bon.tru_id == null) {
        const trGan = (S.thiet_bi || []).filter(q => q.ma === "tru_nuoc" && kc([bon.lat, bon.lng], [q.lat, q.lng]) <= KC_NOI_TRU).sort((a, b) => kc([bon.lat, bon.lng], [a.lat, a.lng]) - kc([bon.lat, bon.lng], [b.lat, b.lng]))[0];
        if (trGan) bon.tru_id = trGan.id;
      }
    });
    // 04/12: AUTO mới tự nối trụ cho xe chữa cháy đã nhận việc chữa cháy (thả xe thì không tự nối)
    S.xe.filter(x => !mauXe(x.mau).khieng_tay && x.nguon === "tec" && (S.viec_giao || []).some(g => g.loai_xe === "xe" && g.xe_id === x.id && g.loai_viec === "chay")).forEach(x => tuNoiTru(x, true));
    bayXe(); doi();
    if (!imLang) nhac(soDaGiao ? `✨ Tự giao việc: đã ghép ${soDaGiao} việc cho các xe hợp nhất.` : "Mọi việc đều đã có xe nhận (hoặc chưa có xe phù hợp).", 4500);
    return soDaGiao;
  }
  function veHuyHieuVaMuiTenViec(canhChay) {
    if (canhChay) return; // Bước 4 xem diễn tập sạch mắt
    const dsV = dsViecCanXuLy();
    const ICON_V = { chay: "💧", nan_nhan: "🚑", vat_can: "🪓", cau_dao: "⚡" };
    // 04/12 (ní): bỏ hẳn dấu chấm thang đỏ "!" — đã có mũi tên chỉ việc nên giữ bản đồ sạch hoàn toàn
    if (false) dsV.forEach(v => {
      const dsG = xeNhanCuaViec(v.loai, v.id);
      if (dsG.length) return; // 04/12 (ní: "có mũi tên chỉ là hiểu rồi"): việc đã có xe nhận thì bỏ chấm số xe, chỉ giữ mũi tên; chấm đỏ "!" vẫn báo việc chưa ai nhận
      const cls = dsG.length ? "nhan" : "chua";
      const soNgan = dsG.length ? dsG.map(g => g.loai_xe === "xe" ? String(S.xe.findIndex(x => x.id === g.xe_id) + 1) : "✓").join(",") : "!";
      const tip = dsG.length ? `${v.ten}: ${dsG.map(g => tenNganXeViec(g.loai_xe, g.xe_id)).join(", ")} nhận` : `${v.ten}: chưa ai nhận`;
      const dangChonV = viecDangChon && viecDangChon.loai_viec === v.loai && String(viecDangChon.viec_id) === String(v.id);
      const hopLe = xeDangGiao ? xeLamDuocViec(xeDangGiao.loai_xe, xeDangGiao.loai_xe === "xe" ? S.xe.find(x => x.id === xeDangGiao.xe_id) : (S.thiet_bi || []).find(t => t.id === xeDangGiao.xe_id), v.loai).ok : null;
      const clsHL = (dangChonV ? " dang-chon-viec" : "") + (hopLe === true ? " muc-tieu-hop" : (hopLe === false ? " muc-tieu-mo" : ""));
      const mkV = L.marker(v.p, { interactive: true, keyboard: false, zIndexOffset: 650, icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="cham-viec ${cls}${clsHL}">${esc(soNgan)}</div>` }) }).bindTooltip(tip);
      mkV.on("click", e => {
        L.DomEvent.stop(e);
        const loMap = v.loai === "chay" ? (v.id === 0 ? "chay" : "chay_them") : (v.loai === "nan_nhan" ? "cuu_nan" : v.loai);
        if (S.buoc === 3 && (xeDangGiao || viecDangChon)) xuLyBamViec(loMap, v.id);
        else if (S.buoc === 3) chonMon(loMap, v.id, false, false); // 04/12: chưa ở chế độ giao thì chỉ chọn món, mở thẻ
        else if (S.buoc === 2) { chonMon(loMap, v.id, false, false); nhac("Sang bước 3 để giao xe.", 3500); }
      });
      mkV.addTo(lopVe);
    });
    // 0421n: Thống nhất quy ước mũi tên:
    // - Màu mũi tên = thứ tự thời gian (Bước 1 Đỏ -> Bước 2 Xanh dương -> Bước 3 Xanh lá -> Bước 4 Cam -> Bước 5+ Tím)
    // - 1 chặng nét liền = đứng tại chỗ triển khai; 2 chặng (nét đứt tới chấm ○ + nét liền mũi tên) = di chuyển tới điểm rồi mới triển khai
    const MAU_BUOC_VIEC = ["#dc2626", "#2563eb", "#16a34a", "#d97706", "#7c3aed"];
    const moB2 = S.buoc <= 2;
    const lichTb = _tbLe.tinhLich();
    (S.viec_giao || []).forEach(g => {
      if (g.loai_viec === "van_hanh_tb") {
        const lb = lichTb.get(+g.viec_id);
        if (!lb || lb.loi) return;
        const p = lb.a.concat(lb.b.slice(1)), len = dai(p);
        if (len < .8) return;
        const thuTu = g.loai_xe === "xe" ? thuTuViecXe(lb.n.x) : viecCuaXe(g.loai_xe, g.xe_id);
        const mau = MAU_BUOC_VIEC[Math.min(4, Math.max(0, thuTu.findIndex(v => v.id === g.id)))];
        const den = lb.den, truoc = diemDoc(p, Math.max(0, len - 2)), h = huong(truoc, den);
        L.polyline(p, { color: mau, weight: 3, dashArray: "6 5", opacity: moB2 ? .4 : .93, className: "mui-ten-viec tb-le-giao" })
          .on("click", e => { L.DomEvent.stop(e); chonMon("tb", lb.t.id); }).bindTooltip(lb.n.ten + " → " + lb.cfg.ten).addTo(lopVe);
        L.polyline([diem(den[0], den[1], 2.2, h + 150), den, diem(den[0], den[1], 2.2, h - 150)], { color: mau, weight: 3, interactive: false }).addTo(lopVe);
        return;
      }
      const xeObj = g.loai_xe === "xe" ? S.xe.find(x => x.id === g.xe_id) : (S.thiet_bi || []).find(t => t.id === g.xe_id);
      const vObj = dsV.find(v => v.loai === g.loai_viec && String(v.id) === String(g.viec_id));
      let pB = vObj ? vObj.p : (Array.isArray(g.p) ? g.p : null);
      // 0423v: Nhiều đội cùng mở 1 Dải ngăn cháy -> mũi tên của mỗi đội trỏ đúng đầu/phân đoạn đội đó phụ trách!
      if (g.loai_viec === "duong_bang" && KQ && KQ.tien_do_bang && KQ.tien_do_bang[g.viec_id]) {
        const pdArr = KQ.tien_do_bang[g.viec_id].phan_doan;
        const pdG = Array.isArray(pdArr) ? pdArr.find(q => q.loai === g.loai_xe && String(q.id) === String(g.xe_id)) : null;
        if (pdG && Array.isArray(pdG.diem_chi)) pB = pdG.diem_chi;
      }
      if (!xeObj || !pB) return;
      const pA = [xeObj.lat, xeObj.lng];
      const distAB = kc(pA, pB);
      if (distAB < 3) return;
      const dsCuaDonVi = g.loai_xe === "xe" ? thuTuViecXe(xeObj) : viecCuaXe("tb", g.xe_id);
      const idxBuoc = Math.max(0, dsCuaDonVi.findIndex(q => q.id === g.id));
      const mau = MAU_BUOC_VIEC[Math.min(MAU_BUOC_VIEC.length - 1, idxBuoc)];
      const goc = huong(pA, pB);
      const thuocViecChon = !!(viecDangChon && viecDangChon.loai_viec === g.loai_viec && String(viecDangChon.viec_id) === String(g.viec_id));
      const dangChonG = !moB2 && (dangChon("viec_giao", g.id) || thuocViecChon);
      let nhanV = vObj ? vObj.ten : (g.loai_viec === "chieu_sang" ? "Chiếu sáng khu vực" : g.loai_viec === "hut_khoi" ? "Hút khói khu vực" : g.loai_viec);
      let pMid = null;
      const lichXeHT = g.loai_xe === "tb" && _tbLe.lichXe(xeObj).find(v => v.g === g);
      if (g.loai_xe === "tb" && _tbLe.tuXuLy(xeObj) && !lichXeHT) return;
      if ((g.loai_viec === "chay" || g.loai_viec === "chay_vung") && g.loai_xe === "xe") {
        const keyViec = g.loai_viec === "chay_vung" ? ("vung:" + g.viec_id) : g.viec_id;
        const tu = S.tuyen.find(t => t.xe === g.xe_id && (t.viec_chay_id === keyViec || (g.loai_viec === "chay" && g.viec_id === 0 && t.viec_chay_id == null)));
        if (tu && tu.tren_xe) {
          nhanV = tu.p_do_noc ? "Xe tiến tới & phun lăng giá nóc" : "Phun lăng giá nóc xe";
          if (tu.p_do_noc && kc(pA, tu.p_do_noc) >= 3) pMid = tu.p_do_noc;
        } else {
          const cuon = tu ? T.soCuon(dai(tu.diem), H.he_so_tuyen.gia_tri) : null;
          nhanV = `Phun${cuon ? " · " + cuon + " cuộn" : ""}`;
          if (tu && Array.isArray(tu.diem) && tu.diem.length >= 2) {
            const dauL = tu.diem[tu.diem.length - 1];
            if (kc(pA, dauL) >= 3 && kc(dauL, pB) >= 2) pMid = dauL;
          }
        }
      } else if (g.loai_viec === "chay" && g.loai_xe === "tb" && laXuong(xeObj)) {
        if (distAB > 21) pMid = diem(pB[0], pB[1], 14, (goc + 180) % 360);
      } else if (["nan_nhan", "vat_can", "cau_dao", "cong_khoa"].includes(g.loai_viec)) {
        if (g.loai_viec === "nan_nhan" && vObj) nhanV = "Cứu " + vObj.ten.toLowerCase();
        else if (g.loai_viec === "vat_can" && vObj) nhanV = "Dọn " + vObj.ten.toLowerCase();
        else if (g.loai_viec === "cau_dao" && vObj) nhanV = "Cắt " + vObj.ten.toLowerCase();
        if (!(g.loai_xe === "tb" && xeObj.ma === "xe_thang") && distAB >= 8) {
          pMid = diem(pB[0], pB[1], Math.min(5, distAB * 0.35), (goc + 180) % 360);
        }
      }
      if (lichXeHT && lichXeHT.len > 1) pMid = lichXeHT.den;
      const gocCuoi = pMid ? huong(pMid, pB) : goc;
      const pEnd = diem(pB[0], pB[1], 3, (gocCuoi + 180) % 360);
      const kieuMoTa = pMid ? "di chuyển tới điểm rồi triển khai" : "đứng triển khai tại chỗ";
      const tip = `Bước ${idxBuoc + 1} · ${tenNganXeViec(g.loai_xe, g.xe_id)} → ${nhanV} (${kieuMoTa} · bấm chọn + Delete để bỏ)`;
      const chonG = e => { L.DomEvent.stop(e); S.chon = { loai: "viec_giao", id: g.id }; ve(); nhac(`Bước ${idxBuoc + 1}: ${tenNganXeViec(g.loai_xe, g.xe_id)} → ${nhanV} (${kieuMoTa}). Nhấn Delete để bỏ việc.`, 4000); };
      const menuG = e => { L.DomEvent.stop(e); hoiNhanh(e.originalEvent, `Bước ${idxBuoc + 1} · ${tenNganXeViec(g.loai_xe, g.xe_id)} → ${nhanV}`, [{ k: "a", o: [{ v: "bo", t: "Bỏ việc này", i: "🗑", do: true }] }], c => { if (c.a === "bo") xoaMon("viec_giao", g.id); }); };
      const opVe = moB2 ? 0.25 : (dangChonG ? 1 : 0.9);
      if (pMid) {
        const changDi = lichXeHT?.path || [pA, pMid];
        if (!moB2) L.polyline(changDi.concat([pEnd]), { color: mau, weight: 14, opacity: 0, interactive: true, className: "vung-bam-mui-ten" }).on("click", chonG).on("contextmenu", menuG).bindTooltip(tip, { sticky: true }).addTo(lopVe);
        // Chặng 1: nét đứt (di chuyển đến điểm dừng)
        L.polyline(changDi, { color: mau, weight: dangChonG ? 4.5 : 2.8, dashArray: "6 5", opacity: opVe * 0.88, interactive: false, className: "mui-ten-viec mui-ten-di-chuyen" }).addTo(lopVe);
        // Điểm dừng trung gian ○
        L.circleMarker(pMid, { radius: dangChonG ? 5.5 : 4.2, color: mau, weight: 2.2, fillColor: "#ffffff", fillOpacity: 1, opacity: opVe, interactive: false, className: "cham-diem-dung-viec" }).addTo(lopVe);
        // Chặng 2: nét liền đậm + đầu mũi tên (triển khai vào mục tiêu)
        L.polyline([pMid, pEnd], { color: mau, weight: dangChonG ? 5.5 : 3.4, opacity: opVe, interactive: false, className: dangChonG ? "mui-ten-viec-chon" : "mui-ten-viec mui-ten-trien-khai" }).addTo(lopVe);
      } else {
        if (!moB2) L.polyline([pA, pEnd], { color: mau, weight: 14, opacity: 0, interactive: true, className: "vung-bam-mui-ten" }).on("click", chonG).on("contextmenu", menuG).bindTooltip(tip, { sticky: true }).addTo(lopVe);
        // Đứng triển khai tại chỗ: 1 mũi tên nét liền thẳng vào mục tiêu
        L.polyline([pA, pEnd], { color: mau, weight: dangChonG ? 5.5 : 3.4, opacity: opVe, interactive: false, className: dangChonG ? "mui-ten-viec-chon" : "mui-ten-viec mui-ten-tai-cho" }).addTo(lopVe);
      }
      L.polyline([diem(pEnd[0], pEnd[1], 2.5, gocCuoi + 150), pEnd, diem(pEnd[0], pEnd[1], 2.5, gocCuoi - 150)], { color: mau, weight: dangChonG ? 4.5 : 3.2, opacity: moB2 ? 0.25 : 0.96, interactive: false }).addTo(lopVe);
    });
    // 0420a: Mũi tên điều động chiến sĩ từ xe chữa cháy / xe hỗ trợ sang xuồng dưới nước (chỉ hình, tooltip khi rê, chuột phải để thu hồi)
    (S.thiet_bi || []).filter(t => t.nhom === "xe" && laXuong(t) && t.dieu_dong_tu).forEach(xu => {
      const lk = typeof lichKipXuong === "function" ? lichKipXuong(xu) : null;
      if (!lk || !lk.pSrc) return;
      const pA = lk.pSrc, pB = [xu.lat, xu.lng];
      if (kc(pA, pB) < 2) return;
      const mau = MAU_HO_TRO, goc = huong(pA, pB);
      const pEnd = diem(pB[0], pB[1], 2.5, (goc + 180) % 360);
      const chonX = dangChon("tb", xu.id) || (lk.loai === "xe" ? cumXe() === lk.id : dangChon("tb", lk.id));
      const tip = `${lk.tenSrc} → Điều động ${lk.so} chiến sĩ lên ${tenNganXeViec("tb", xu.id)} (chuột phải để thu hồi)`;
      const menuDD = e => {
        L.DomEvent.stop(e);
        hoiNhanh(e.originalEvent, `${lk.tenSrc} → ${tenNganXeViec("tb", xu.id)}`, [{ k: "a", o: [{ v: "bo", t: "Thu hồi kíp điều động", i: "🗑", do: true }] }], c => {
          if (c.a === "bo") { xu.dieu_dong_tu = null; doi(); ghiLichSu(); }
        });
      };
      if (!moB2) L.polyline([pA, pEnd], { color: mau, weight: 14, opacity: 0, interactive: true, className: "vung-bam-mui-ten" }).on("click", e => { L.DomEvent.stop(e); chonMon("tb", xu.id); }).on("contextmenu", menuDD).bindTooltip(tip, { sticky: true }).addTo(lopVe);
      L.polyline([pA, pEnd], { color: mau, weight: chonX ? 4.5 : 3, dashArray: "7 5", opacity: moB2 ? 0.25 : (chonX ? 1 : 0.9), interactive: false, className: "mui-ten-dieu-dong-xuong" }).addTo(lopVe);
      L.polyline([diem(pEnd[0], pEnd[1], 2.4, goc + 150), pEnd, diem(pEnd[0], pEnd[1], 2.4, goc - 150)], { color: mau, weight: chonX ? 4 : 3, opacity: moB2 ? 0.25 : 0.95, interactive: false }).addTo(lopVe);
    });
    // 0427s33 (SUA-33): Mũi tên điều động cho Máy bơm nổi (từ xe/xuồng mang nó tới vị trí đặt + từ đơn vị cử người vận hành nếu khác)
    (S.thiet_bi || []).filter(t => t.ma === "may_bom_noi" && t.lat != null).forEach(bn => {
      const pB = [bn.lat, bn.lng];
      const chonBN = dangChon("tb", bn.id);
      const l = typeof lichMangThietBi === "function" ? lichMangThietBi(bn) : null;
      const veMtBN = (pts, mau, tip, cls) => {
        if (!pts || pts.length < 2) return;
        const pPrev = pts[pts.length - 2], pLast = pts[pts.length - 1];
        if (kc(pPrev, pLast) < 1.5) return;
        const goc = huong(pPrev, pLast);
        const pEnd = diem(pLast[0], pLast[1], 2.2, (goc + 180) % 360);
        const dsVe = pts.slice(0, -1).concat([pEnd]);
        if (!moB2) L.polyline(dsVe, { color: mau, weight: 14, opacity: 0, interactive: true, className: "vung-bam-mui-ten" }).on("click", e => { L.DomEvent.stop(e); chonMon("tb", bn.id); }).bindTooltip(tip, { sticky: true }).addTo(lopVe);
        L.polyline(dsVe, { color: mau, weight: chonBN ? 4.2 : 2.8, dashArray: "7 5", opacity: moB2 ? 0.35 : (chonBN ? 1 : 0.9), interactive: false, className: cls || "mui-ten-bom-noi" }).addTo(lopVe);
        L.polyline([diem(pEnd[0], pEnd[1], 2.3, goc + 150), pEnd, diem(pEnd[0], pEnd[1], 2.3, goc - 150)], { color: mau, weight: chonBN ? 3.8 : 2.8, opacity: moB2 ? 0.35 : 0.95, interactive: false }).addTo(lopVe);
      };
      if (l && l.tu) {
        const mau = MAU_HO_TRO;
        const tenSrc = l.nguon === "xuong" && l.xu ? tenNganXeViec("tb", l.xu.id)
          : (l.nguon === "xe" && l.x ? tenNganXeViec("xe", l.x.id)
            : (l.nguon === "xe_ht" && l.x ? tenNganXeViec("tb", l.x.id)
              : (l.nguon === "kho" && l.k ? l.k.ten : "Đơn vị")));
        const pts = (l.duong && l.duong.length >= 2) ? l.duong : [l.tu, pB];
        veMtBN(pts, mau, `${tenSrc} → Mang Máy bơm nổi${l.tu_gan ? " (tự gán gần nhất)" : ""} (${fmt(l.d || kc(l.tu, pB), 0)} m)`);
      }
      if (bn.nguoi_bom_tu && bn.nguoi_bom_tu.id != null && bn.di_kem_xuong == null) {
        const nb = bn.nguoi_bom_tu;
        const trungMang = l && l.x && String(l.x.id) === String(nb.id) && ((l.nguon === "xe" && nb.loai === "xe") || (l.nguon === "xe_ht" && nb.loai === "tb"));
        if (!trungMang) {
          const src = nb.loai === "xe" ? S.xe.find(v => String(v.id) === String(nb.id)) : (S.thiet_bi || []).find(v => String(v.id) === String(nb.id));
          if (src && src.lat != null) {
            const mauN = MAU_HO_TRO;
            veMtBN([[src.lat, src.lng], pB], mauN, `👮 ${tenNganXeViec(nb.loai, src.id)} → Cử người vận hành Máy bơm nổi`, "mui-ten-nguoi-bom-noi");
          }
        }
      }
    });
    // 0427s35 (JOB-SUA-35): Mũi tên Kiểm lâm dẫn đường rừng (đi trước về phía cháy rừng / đám cháy, không chữ trên bản đồ)
    (S.thiet_bi || []).filter(t => t.ma === "kiem_lam" && t.lat != null && (t.dan_duong_xe || /dẫn đường/i.test(t.nhiem_vu || ""))).forEach(kl => {
      const pA = [kl.lat, kl.lng];
      const dsVung = (S.chay_vung || []).filter(v => Array.isArray(v.diem) && v.diem.length >= 3);
      const pMuc = dsVung.length && T.kcDenMepVung ? (T.kcDenMepVung(pA, dsVung[0].diem)?.diem_gan || dsVung[0].diem[0]) : (S.chay ? [S.chay.lat, S.chay.lng] : null);
      if (!pMuc || kc(pA, pMuc) < 4) return;
      const gKL = huong(pA, pMuc);
      const dKL = Math.max(8, Math.min(35, kc(pA, pMuc) - 10));
      const pEnd = diem(pA[0], pA[1], dKL, gKL);
      const chonKL = dangChon("tb", kl.id);
      L.polyline([pA, pEnd], { color: MAU_HO_TRO, weight: chonKL ? 4.2 : 3, dashArray: "7 5", opacity: moB2 ? 0.35 : 0.92, interactive: false, className: "mui-ten-dan-duong-kl" }).addTo(lopVe);
      L.polyline([diem(pEnd[0], pEnd[1], 2.4, gKL + 150), pEnd, diem(pEnd[0], pEnd[1], 2.4, gKL - 150)], { color: MAU_HO_TRO, weight: chonKL ? 4 : 3, opacity: moB2 ? 0.35 : 0.95, interactive: false }).addTo(lopVe);
    });
  }
  function veChiDinh() {
    const veCua = (obj, tenGoc) => {
      if (!obj || !obj.chi_dinh) return;
      Object.entries(obj.chi_dinh).forEach(([so, ds]) => {
        if (!Array.isArray(ds) || !ds.length) return;
        let truoc = [obj.lat, obj.lng];
        ds.forEach((item, idx) => {
          if (!item || !item.p) return;
          L.polyline([truoc, item.p], { color: "#0284c7", weight: 2, dashArray: "5 5", opacity: 0.65, interactive: false }).addTo(lopVe);
          // 04/12: không chữ trên bản đồ — chỉ chấm nhỏ, rê chuột mới hiện việc
          L.marker(item.p, { zIndexOffset: 420, icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="cham-chi-dinh"></div>` }) }).bindTooltip(`${ds.length > 1 ? (idx + 1) + ". " : ""}${esc(item.nhan || item.viec)}`, { direction: "top" }).addTo(lopVe);
          truoc = item.p;
        });
      });
    };
    S.xe.forEach((x, i) => veCua(x, "Xe " + (i + 1)));
    (S.thiet_bi || []).filter(t => t.nhom === "xe").forEach(t => veCua(t, t.ma));
  }
  // Cây trang bị trên xe (sửa 30/11/2026, người dùng: "đọc lại các thiết bị trên xe chữa cháy mà bỏ cho đúng").
  // Loại món: catalogue Hiệp Hòa tr.3 (vòi VP66/VP51 20 m; cuộn vòi Ru-lô 30 m, 150 l/ph ở 10 bar; tháp đèn LED > 6 m; bơm khiêng tay
  // Shibaura FT500-A 1.450 l/ph ở 5 bar; tời điện 5.443 kg cáp 36 m; SCBA 6 L 300 bar 50 phút) + món các bài giáo trình đội hình dùng
  // (lăng A, B, ba chạc, hai chạc, ống hút, giỏ lọc, lăng giá di động, Ezectơ, lăng bọt LPB-600, thang hai/ba, dây). Số lượng là GIẢ ĐỊNH.
  // Món catalogue không ghi (bình bột, cưa, cắt, banh, cáng…) dời sang nhóm "Khác", mặc định 0, thêm tay nếu xe có.
  const TRANG_BI = [
    { t: "Vòi, lăng", i: "〰", con: [["cuon_voi_a", "Cuộn vòi A (VP66, 20 m)", 10], ["cuon_voi", "Cuộn vòi B (VP51, 20 m)", 8], ["lang_a", "Lăng A", 2], ["lang_b", "Lăng B", 4], ["chac_ba", "Ba chạc", 1], ["hai_chac", "Hai chạc", 1], ["lang_gia_dd", "Lăng giá di động", 1]] },
    { t: "Lấy nước", i: "💧", con: [["ong_hut", "Ống hút", 2], ["gio_loc", "Giỏ lọc", 1], ["may_bom_kt", "Bơm khiêng tay FT500-A", 1]] },
    { t: "Bọt", i: "🫧", con: [["ezecto", "Ezectơ hút bọt", 1], ["lang_bot", "Lăng bọt LPB-600", 1]] },
    { t: "Leo cao, dây", i: "🪜", con: [["thang_3", "Thang hai / thang ba", 1], ["day_cuu_nan", "Dây kéo vòi, cứu nạn", 2]] },
    { t: "Bảo hộ", i: "😷", con: [["scba", "Mặt nạ cách ly SCBA 6 L", 4]] },
    { t: "Gắn trên xe", i: "🚒", con: [["rulo", "Cuộn vòi Ru-lô 30 m", 1], ["thap_den", "Tháp đèn LED > 6 m", 1], ["toi_dien", "Tời điện 5.443 kg", 1], ["lang_gia_noc", "Lăng giá nóc xe", 1]] },
  ];
  const ANH_TB = { cuon_voi_a: "hinh/o/cuon_voi.png", lang_gia_dd: "hinh/xe/lang_gia.png", lang_gia_noc: "hinh/xe/lang_gia.png", may_bom_kt: "hinh/o/may_bom.png", hai_chac: "hinh/thiet_bi/hai_chac.png", ezecto: "hinh/thiet_bi/ezecto.png", lang_bot: "hinh/thiet_bi/lang_bot.png", scba: "hinh/thiet_bi/scba.png", toi_dien: "hinh/thiet_bi/toi_dien.png", rulo: "hinh/thiet_bi/rulo.png", thap_den: "hinh/thiet_bi/thap_den.png", nguon_nuoc: "hinh/thiet_bi/nguon_nuoc.png" };
  function nhomTrangBiDayDu() {
    const co = new Set(TRANG_BI.flatMap(g => g.con.map(c => c[0])));
    const them = [];
    if (window.HinhVe && HinhVe.DM.thiet_bi) {
      Object.entries(HinhVe.DM.thiet_bi).forEach(([ma, d]) => { if (!co.has(ma) && ma !== "tru_nuoc") them.push([ma, d.ten, 0]); });
    }
    return them.length ? TRANG_BI.concat([{ t: "Khác (catalogue không ghi)", i: "🧰", con: them }]) : TRANG_BI;
  }
  function trangBiXe(x) {
    if (!x.trang_bi) {
      x.trang_bi = {};
      nhomTrangBiDayDu().forEach(g => g.con.forEach(([ma, , so]) => { x.trang_bi[ma] = so; }));
    }
    return x.trang_bi;
  }
  function conDenTrenXe(x) {
    return (+trangBiXe(x).den_chieu_sang || 1) > S.thiet_bi.filter(t => t.xe === x.id && t.ma === "den_chieu_sang").length;
  }
  function cayTrangBi(x, m) {
    if (m.khieng_tay) return '<p class="goi-y">Máy bơm khiêng tay: không có danh mục trang bị.</p>';
    const tb = trangBiXe(x), ds = nhomTrangBiDayDu();
    const daDat = ma => (S.thiet_bi || []).filter(t => t.xe === x.id && t.ma === ma).length;
    const k = Math.min(S.nhom_tb || 0, ds.length - 1), nh = ds[k];
    let h = `<p class="goi-y">Kéo ô thả ra bản đồ để lấy đồ khỏi xe (ô mờ là món gắn trên xe hoặc chưa có hình). − / + sửa số theo xe thật. ${ab("Loại món: Hiệp Hòa tr.3 + giáo trình đội hình", nguon("hiephoa", 3, "Vòi VP66/VP51 20 m; Ru-lô 30 m 150 l/ph ở 10 bar; tháp đèn LED; bơm khiêng tay Shibaura FT500-A 1.450 l/ph ở 5 bar; tời 5.443 kg; SCBA 6 L 300 bar"))}${GD("Số lượng từng món theo xe là số tự đặt.")}</p>`;
    h += `<div class="chip-tb">${ds.map((g, i) => window.AppModules.nutChon({ attrs: `data-nhom-tb="${i}"`, dang: i === k, icon: g.i, label: g.t })).join("")}</div><div class="luoi-the">`;
    nh.con.forEach(([ma, ten, macDinh]) => {
      const so = tb[ma] != null ? +tb[ma] : macDinh, dd = daDat(ma), coHinh = window.HinhVe && HinhVe.DM.thiet_bi[ma], conLay = coHinh && so > dd;
      h += `<div class="o-the tb${so ? "" : " het"}${conLay ? "" : " khoa"}" ${conLay ? `draggable="true" data-mon="tb:${ma}" data-xe-tb="${x.id}" data-dat-tb="${ma}" title="Kéo ra bản đồ, hoặc bấm rồi bấm chỗ đặt"` : ""}>`
        + `${(coHinh || ANH_TB[ma] || O2D.has(ma)) ? anh(ANH_TB[ma] || `hinh/o/${ma}.png`, `hinh/thiet_bi/${ma}.png`) : `<span class="cong" style="opacity:.35">🧰</span>`}<b>${esc(ten)}</b>`
        + `<span class="sua-sl"><button data-tb-doi="${x.id}:${ma}:-1" title="Giảm">−</button><em>${dd ? dd + "/" : ""}${so}</em><button data-tb-doi="${x.id}:${ma}:1" title="Tăng">＋</button></span></div>`;
    });
    return h + "</div>";
  }

  const TB_KEM_VIEC = ["kim_cat_thuy_luc", "kich_thuy_luc", "may_cua_xich", "may_cat_dia", "cang", "day_cuu_nan", "den_chieu_sang", "binh_bot", "binh_co2", "quat_hut_khoi"];
  function giaoViec(x, so, v, cnId, tbMa) {
    x.giao = x.giao || {}; x.giao_tb = x.giao_tb || {};
    if (v) x.giao[so] = v; else { delete x.giao[so]; delete x.giao_tb[so]; }
    if (tbMa !== undefined) { if (tbMa) x.giao_tb[so] = tbMa; else delete x.giao_tb[so]; }
    S.cuu_nan.forEach(c => { if (c.xe === x.id) c.nguoi = c.nguoi.map(Number).filter(n => n !== so); });
    if (v === "cuu_nan" && cnId != null) { const c = S.cuu_nan.find(n => n.id === cnId); if (c) c.nguoi.push(so); }
    doi();
  }
  function moGiaoViec(xeId, so, ev) {
    const x = S.xe.find(v => v.id === xeId); if (!x) return;
    const gv = (x.giao || {})[so] || "", gtb = (x.giao_tb || {})[so] || "", cnXe = S.cuu_nan.filter(c => c.xe === xeId);
    const conTb = [{ t: "Không kèm thiết bị", i: dauTick(!gtb), hd: () => giaoViec(x, so, gv || "trinh_sat", null, "") }]
      .concat(TB_KEM_VIEC.filter(m => window.HinhVe && HinhVe.DM.thiet_bi[m]).map(m => ({
        t: HinhVe.DM.thiet_bi[m].ten, i: dauTick(gtb === m), hd: () => giaoViec(x, so, gv || "cuu_nan", cnXe[0] ? cnXe[0].id : null, m),
      })));
    const ds = [
      { t: "Theo đội hình (tự động)", i: dauTick(!gv), hd: () => giaoViec(x, so, "") },
      { tach: true },
      { t: "Chữa cháy", i: "💧", con: [["phun", "🔫"], ["rai_voi", "〰"], ["bom", "⛽"]].map(([v, i]) => ({ t: VIEC[v], i: gv === v ? "✓" : i, hd: () => giaoViec(x, so, v) })) },
      { t: "Trinh sát", i: gv === "trinh_sat" ? "✓" : "🔦", hd: () => giaoViec(x, so, "trinh_sat") },
      { t: "Cứu nạn", i: "🚑", con: cnXe.map((c, k) => ({ t: `Nạn nhân ${k + 1} · ${CACH_CUU[c.cach].ten}`, i: gv === "cuu_nan" && c.nguoi.map(Number).includes(so) ? "✓" : "🧍", hd: () => giaoViec(x, so, "cuu_nan", c.id) }))
        .concat([{ t: "Đặt nạn nhân mới…", i: "＋", hd: () => { datCheDo("nan_nhan:" + xeId); nhac("Bấm vào chỗ nạn nhân."); } }]) },
      { t: "Kèm thiết bị", i: "🧰", con: conTb },
      { t: "An toàn, hậu cần", i: "🚧", con: [["canh_gioi", "🚧"], ["so_tan", "🚪"], ["chi_huy", "🎖"]].map(([v, i]) => ({ t: VIEC[v], i: gv === v ? "✓" : i, hd: () => giaoViec(x, so, v) })) },
    ];
    const m = $("#menu"), r = $("#canh").getBoundingClientRect();
    HD = []; m.innerHTML = `<div class="tieu">Xe ${S.xe.indexOf(x) + 1} · người số ${so}</div>` + veMuc(ds); m.hidden = false;
    m.style.left = Math.min(ev.clientX - r.left, r.width - 480) + "px"; m.style.top = Math.min(ev.clientY - r.top, r.height - 300) + "px";
    m.onclick = e => { const li = e.target.closest("li[data-hd]"); if (li) chayMuc(+li.dataset.hd); };
  }

  // 0417k: Tách cứu nạn & nạn nhân sang app_cuu_nan.js
  const _cuuNan = window.AppModules.taoCuuNan({
    get S() { return S; },
    get KQ() { return KQ; },
    get canhCuoi() { return canhCuoi; },
    nextDem: () => dem++,
    T, DD, V_DI, TAC_DUNG_TB, TB_KEM_VIEC, lopVe, map,
    fmt, esc, GD, chon, dauThe: (...a) => dauThe(...a), tenNganXeViec: (...a) => tenNganXeViec(...a),
    hoiNhanh: (...a) => hoiNhanh(...a), giaoViecChoXe: (...a) => giaoViecChoXe(...a),
    bayXe: (...a) => bayXe(...a), datCheDo: (...a) => datCheDo(...a), chonMon: (...a) => chonMon(...a),
    ghiLichSu: (...a) => ghiLichSu(...a), nhac: (...a) => nhac(...a), doi: (...a) => doi(...a),
    thoatCheDoGiaoViec: (...a) => thoatCheDoGiaoViec(...a), datT: (...a) => datT(...a),
    dsDam: (...a) => dsDam(...a), damGan: (...a) => damGan(...a), banKinhVungChay: (...a) => banKinhVungChay(...a),
    kc, huong, diem, dai, diemDoc,
    vongQuanhLua: (...a) => vongQuanhLua(...a), duongQuaCong: (...a) => duongQuaCong(...a),
    tSanSangTB: (...a) => tSanSangTB(...a), apMocVaChongChong: (...a) => apMocVaChongChong(...a),
    vongCanhBao: (...a) => vongCanhBao(...a), gan: (...a) => gan(...a), hinhTinh: (...a) => hinhTinh(...a),
    dangChon: (...a) => dangChon(...a),
    dsNuocHienHanh: (...a) => dsNuocHienHanh(...a), bamMepNuoc: (...a) => bamMepNuoc(...a),
    laXuong, laXuongKeoDen, duongNuoc: (...a) => duongNuoc(...a), viTriXuongTai: (...a) => viTriXuongTai(...a),
    lichKipXuong: (...a) => lichKipXuong(...a),
    thietBiCuuNan: id => _tbLe?.thietBiCuuNan(id) || [],
    lichXeTiepCan: t => _tbLe?.lichXe(t) || [],
    xeTuXuLy: t => _tbLe?.tuXuLy(t),
    quatPhu: (t, p, phut) => {
      if (t.ma === "quat_hut_khoi") {
        const l = _tbLe?.lich(t);
        return l && !l.loi && phut >= l.tSS && phut < _tbLe.gioRoiTB(l) && _tbLe.trongVung(t, p);
      }
      const v = _tbLe?.vungXe(t);
      return v && phut >= v.bat && phut < v.het && _tbLe.trongVungPhu(v, p);
    },
  });
  const {
    CACH_CUU, CN_GD, mepBoCungPhia, nguoiDangPhun, chonNguoiCuuNan, lichCuuNan,
    nguoiCuuThieu, viTriCuuNan, raCuuNan, tXongCuuNan, apCuuNan,
    anNanNhanKhiMang, veNanNhan, hoiNanNhan, bangCuuNan
  } = _cuuNan;
  // 0417m: Đám cháy mục tiêu của 1 việc PCCC cơ sở (ưu tiên vc.dam người dùng chọn, không có thì lấy đám gần bình/họng nhất)
  function damCuaViecCS(vc, pNguon) {
    const dsD = dsDam(); if (!dsD.length) return null;
    if (vc && vc.dam != null) {
      const dChon = dsD.find(q => q.k === +vc.dam);
      if (dChon) return dChon;
    }
    if (pNguon) {
      const kGan = damGan(pNguon);
      const dGan = dsD.find(q => q.k === kGan);
      if (dGan) return dGan;
    }
    return dsD[0];
  }
  function bangNguoi(n) {
    const k = NGUOI[n.loai];
    if (n.loai === "co_so") {
      const dsV = Array.isArray(n.viec_cs) ? n.viec_cs : [], dsD = dsDam();
      const dangGiaoCS = xeDangGiao && xeDangGiao.loai_xe === "cs" && xeDangGiao.xe_id === n.id;
      const choLua = dangGiaoCS && xeDangGiao.cho_lua_idx != null && dsV[xeDangGiao.cho_lua_idx];
      const soN = Math.max(1, +n.so || 1);
      const tenVCS = vc => {
        if (vc.loai === "binh") {
          const tb = (S.thiet_bi || []).find(t => String(t.id) === String(vc.id));
          return tb && tb.ma === "binh_co2" ? "🧯 Bình CO2" : "🧯 Bình bột";
        }
        if (vc.loai === "hong_vt") return "🚒 Họng vách tường";
        if (vc.loai === "tru") return "💧 Trụ nước";
        if (vc.loai === "cau_dao") return "⚡ Cầu dao / van gas";
        if (vc.loai === "nan_nhan") return "🚑 Đưa nạn nhân ra";
        return "🔥 Dập cháy ban đầu";
      };
      const nutDam = (vc, i) => {
        if (!["binh", "hong_vt", "tru"].includes(vc.loai) || dsD.length < 2) return "";
        const tb = (S.thiet_bi || []).find(t => String(t.id) === String(vc.id));
        const dMuc = damCuaViecCS(vc, tb ? [tb.lat, tb.lng] : null);
        const tay = vc.dam != null;
        return `<button type="button" class="cs-dam-pill${tay ? " tay" : ""}" data-doi-dam-cs="${n.id}:${i}" title="${tay ? "Đã chọn tay — bấm để đổi đám cháy" : "Tự nhắm đám gần bình nhất — bấm để đổi"}">🔥 Đám ${dMuc ? dMuc.k + 1 : 1}${tay ? "" : " · gần"}</button>`;
      };
      const trangThaiChia = dsV.length > 1
        ? (soN >= dsV.length ? `tự chia ${soN} người làm song song` : `${soN} người làm lần lượt ${dsV.length} việc`)
        : (dsV.length === 1 ? `${soN} người cùng triển khai` : "chưa giao việc");
      const listHtml = dsV.length
        ? `<div class="tt-viec" style="margin-top:10px"><div class="tt-dau"><h3>Việc đã giao (${dsV.length})</h3><small>${dsD.length >= 2 ? "bấm 🔥 Đám để đổi mục tiêu" : "bấm ✕ để bỏ"}</small></div>`
          + dsV.map((vc, i) => `<div class="tt-dong${choLua && xeDangGiao.cho_lua_idx === i ? " dang-chon-lua" : ""}"><em>${i + 1}</em><span style="flex:1">${tenVCS(vc)}</span>${nutDam(vc, i)}<button type="button" data-xoa-viec-cs="${n.id}:${i}" title="Bỏ việc">✕</button></div>`).join("")
          + `</div>`
        : "";
      return dauThe(`👷 PCCC cơ sở`)
        + `<div class="cs-quan-so">
            <div><b>Quân số tổ cơ sở</b><small>${trangThaiChia}</small></div>
            <span class="sua-sl"><button type="button" data-cs-so="${n.id}:-1">−</button><em>${soN}</em><button type="button" data-cs-so="${n.id}:1">＋</button></span>
          </div>`
        + `<button type="button" class="o-trien-khai${dangGiaoCS ? " dang" : ""}" data-bat-giao-cs="${n.id}" aria-pressed="${!!dangGiaoCS}">
            <b class="otk-tieu-de">${choLua ? "🔥 Bấm Đám cháy muốn phun (hoặc chọn bình tiếp)" : (dangGiaoCS ? "Đang giao việc — bấm mục tiêu trên bản đồ" : "🎯 Giao việc cho tổ cơ sở")}</b>
            <span class="otk-hinh"><img src="hinh/o2d/binh_bot.svg" alt=""><i aria-hidden="true">➜</i><img src="hinh/o2d/dam_chay.svg" alt=""><i aria-hidden="true">➜</i><img src="hinh/o2d/nan_nhan.svg" alt=""></span>
            <span class="otk-chu">${dsD.length >= 2 ? "Bấm Bình / Họng / Trụ (tự nhắm đám gần nhất, bấm tiếp lửa nếu muốn đổi), hoặc Cầu dao / Nạn nhân" : "Bấm lên Bình, Họng vách tường, Trụ nước, Cầu dao hoặc Nạn nhân"}</span>
          </button>`
        + listHtml;
    }
    return dauThe(`${k.hinh} ${k.ten}`) + `
      <div class="dong"><label>Loại</label>${chon(Object.entries(NGUOI).map(([a, v]) => [a, v.ten]), n.loai, `data-nguoi="${n.id}" data-f="loai"`)}</div>
      <div class="dong"><label>Số người</label><span><input type="number" min="1" step="1" value="${n.so}" data-nguoi="${n.id}" data-f="so">${GD("Số mặc định lấy theo cách ghi phổ biến trong phương án (tiểu đội 6, tổ trinh sát 3), chưa đối chiếu văn bản. Sửa theo thực tế.")}</span></div>
      <div class="dong"><label>Thuộc xe</label>${chon([["", "— không —"]].concat(S.xe.map((x, i) => [x.id, "Xe " + (i + 1)])), n.xe == null ? "" : n.xe, `data-nguoi="${n.id}" data-f="xe"`)}</div>`;
  }
  $("#the").addEventListener("input", e => { if (e.target.type === "range") suaO(e.target); });
  $("#the").addEventListener("change", e => { if (e.target.type !== "range") suaO(e.target); });
  $("#the").addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.isComposing && e.target.matches("[data-ten-xe]")) {
      e.preventDefault();
      e.target.blur();
    }
  });
  // Kéo ô thiết bị trong thẻ xe ra bản đồ: ghi nhớ xe nguồn
  $("#the").addEventListener("contextmenu", e => {
    const rXe = e.target.closest && e.target.closest("[data-kip-menu-xe]");
    if (rXe) { e.preventDefault(); const [xId, so] = rXe.dataset.kipMenuXe.split(":"); moGiaoViec(+xId, +so, e); return; }
    const rTb = e.target.closest && e.target.closest("[data-kip-menu-tb]");
    if (rTb) { e.preventDefault(); const [tId, so] = rTb.dataset.kipMenuTb.split(":"); moChonViecBanDo("tb", +tId, +so); return; }
  });
  // JOB-SUA-7 (Mục 6): Rê chuột ô việc sáng cả nhóm + kéo thả đổi thứ tự trong hàng / chuyển việc sang người khác (lọc vai L2)
  let keoViecInfo = null;
  $("#the").addEventListener("mouseover", e => {
    const o = e.target.closest && e.target.closest(".viec-o[data-nhom-viec]");
    $("#the").querySelectorAll(".viec-o.cung-nhom-sang").forEach(el => el.classList.remove("cung-nhom-sang"));
    if (o && o.dataset.nhomViec) {
      const nh = o.dataset.nhomViec;
      const ds = $("#the").querySelectorAll(`.viec-o[data-nhom-viec="${CSS.escape(nh)}"]`);
      if (ds.length >= 2) ds.forEach(el => el.classList.add("cung-nhom-sang"));
    }
  });
  $("#the").addEventListener("mouseleave", () => {
    $("#the").querySelectorAll(".viec-o.cung-nhom-sang").forEach(el => el.classList.remove("cung-nhom-sang"));
  });
  $("#the").addEventListener("dragstart", e => {
    const vo = e.target.closest && e.target.closest(".viec-o[data-viec-o]");
    if (vo) {
      const [ngId, ma, idx] = vo.dataset.viecO.split("|");
      keoViecInfo = { ngId, ma, idx: +idx };
      vo.classList.add("dang-keo-o");
      e.dataTransfer.effectAllowed = "move";
      return;
    }
    const o = e.target.closest && e.target.closest("[data-xe-tb]"); if (o) { tbTheoXe = +o.dataset.xeTb; tbTheoKho = null; }
    const ko = e.target.closest && e.target.closest("[data-kho-tb]"); if (ko) { tbTheoKho = +ko.dataset.khoTb; tbTheoXe = null; }
    const hb = e.target.closest && e.target.closest("[data-ha-bom]"); if (hb) { bomTuXe = +hb.dataset.haBom; }
    const rm = e.target.closest && e.target.closest("[data-ro-mooc-xe]"); if (rm) { roMoocKeoId = +rm.dataset.roMoocXe; }
  });
  $("#the").addEventListener("dragend", () => { if (bomTuXe != null && cheDo === "chon") bomTuXe = null; roMoocKeoId = null; });
  $("#the").addEventListener("dragover", e => {
    if (!keoViecInfo) return;
    const targetO = e.target.closest && e.target.closest(".viec-o[data-viec-o]");
    const targetRow = e.target.closest && e.target.closest(".kip-row[data-kip-ng]");
    if (targetO || targetRow) {
      e.preventDefault();
      $("#the").querySelectorAll(".chen-trai").forEach(el => el.classList.remove("chen-trai"));
      if (targetO) targetO.classList.add("chen-trai");
    }
  });
  $("#the").addEventListener("drop", e => {
    if (!keoViecInfo) return;
    e.preventDefault();
    $("#the").querySelectorAll(".chen-trai,.dang-keo-o").forEach(el => el.classList.remove("chen-trai", "dang-keo-o"));
    const targetO = e.target.closest && e.target.closest(".viec-o[data-viec-o]");
    const targetRow = e.target.closest && e.target.closest(".kip-row[data-kip-ng]");
    const info = keoViecInfo; keoViecInfo = null;
    if (!targetRow) return;
    const dichNg = targetRow.dataset.kipNg, dichVai = targetRow.dataset.kipVai;
    S.thu_tu_viec = S.thu_tu_viec || {};
    if (dichNg === info.ngId) {
      // Kéo trong cùng 1 hàng -> đổi thứ tự việc
      const chips = Array.from(targetRow.querySelectorAll(".viec-o[data-viec-o]")).map(el => el.dataset.viecO.split("|")[1]);
      const fromI = chips.indexOf(info.ma);
      const toI = targetO ? chips.indexOf(targetO.dataset.viecO.split("|")[1]) : chips.length - 1;
      if (fromI >= 0 && toI >= 0 && fromI !== toI) {
        chips.splice(fromI, 1); chips.splice(toI, 0, info.ma);
        S.thu_tu_viec[info.ngId] = chips;
        doi(); nhac("Đã đổi thứ tự việc của chiến sĩ (Ctrl+Z để lùi lại).", 3000);
      }
    } else {
      // Kéo sang hàng người khác -> kiểm tra lọc vai L2
      if (info.ma === "cuu_nan" && (dichVai === "chi_huy" || dichVai === "lai_xe")) {
        nhac("⚠ Không chuyển việc cứu nạn sang Chỉ huy hay Lái xe!", 3500); return;
      }
      const [lo, idStr, soMoi] = dichNg.split(":");
      const obj = lo === "xe" ? S.xe.find(v => v.id === +idStr) : (S.thiet_bi || []).find(v => v.id === +idStr);
      if (obj && lo === "xe") { obj.giao = obj.giao || {}; obj.giao[+soMoi] = info.ma; doi(); nhac(`Đã chuyển việc sang ${dichVai}.`, 3000); }
    }
  });
  $("#the").addEventListener("click", e => {
    const nutDen = e.target.closest("[data-den-xe]");
    if (nutDen) {
      if (nutDen.disabled) return;
      thoatCheDoGiaoViec();
      _tbLe.huyNgam();
      tbTheoXe = null; tbTheoKho = null;
      datCheDo("tb:den_xe:" + nutDen.dataset.denXe);
      nhac("Bấm vị trí đặt đèn trên bản đồ. Muốn chỉnh hướng, bấm vào đèn sau khi đặt.", 5500);
      return;
    }
    if (e.target.closest("[data-tb-doi]") && e.target.closest(".o-the")) e.stopPropagation();
    const o = e.target.closest("[data-bat-chinh-voi],[data-dat-lai-voi],[data-bat-giao-xe],[data-b3-giao],[data-nhay-t],[data-kip-doi],[data-tb-doi],[data-tb-xe-doi],[data-dat-xe],[data-ngat-nuoc],[data-kt-cap],[data-kt-nguon],[data-kt-len],[data-tab-xe],[data-nhom-tb],[data-giao-menu],[data-giao-to],[data-tb-giao-menu],[data-xoa-chi-dinh],[data-hoi-duong],[data-keo-voi],[data-keo-voi-xuong],[data-ha-bom],[data-tu-do-lai],[data-chon-tuyen],[data-cuu-nan],[data-chon-cn],[data-dat-tb],[data-t-tu-dong],[data-dat-tb-kho],[data-kho-doi],[data-loai-chay],[data-cd-loai],[data-tb-xp],[data-mo-xe-goc],[data-xoay-huong],[data-tb-nv-chip],[data-tru-cap],[data-bon-cap],[data-tb-kip-doi],[data-voi-tru-cuon],[data-voi-tru-ngat],[data-xuong-che-do],[data-xuong-nguon],[data-xuong-so],[data-xuong-voi],[data-xuong-neo-auto],[data-bom-noi-che-do],[data-bom-noi-xuong],[data-bom-noi-nguoi],[data-bom-noi-kem],[data-ro-mooc-mau],[data-ro-mooc-bo],[data-ro-mooc-ghep]");
    const a = (o || e.target).dataset;
    if (a.batChinhVoi != null) {
      datCheDo(cheDo === "chinh_voi" ? "chon" : "chinh_voi");
      return;
    }
    if (a.datLaiVoi != null) {
      const tG = S.tuyen.find(v => String(v.id) === String(a.datLaiVoi));
      if (tG && datLaiVoiTuDong(tG)) { doi(); nhac("↺ Đã đặt lại đường vòi tự động (né xe & vùng cháy).", 3000); }
      return;
    }
    if (a.ktNguon || a.ktLen) {
      const laNguon = !!a.ktNguon, [bId, lo, dId] = (a.ktNguon || a.ktLen).split(":");
      const bom = S.xe.find(v => v.id === +bId);
      // mỗi bơm 1 nguồn: chọn nguồn mới thì gỡ bơm khỏi các xe bồn khác đang cấp
      const goBonKhac = giuId => (S.thiet_bi || []).filter(t => laXeBon(t) && t.id !== giuId && Array.isArray(t.cap_cho) && t.cap_cho.includes("xe:" + bId)).forEach(t => { t.cap_cho = t.cap_cho.filter(k => k !== "xe:" + bId); t.cap_cho_tay = true; });
      if (bom && laNguon) goBonKhac(lo === "tb" ? +dId : null);
      if (bom) {
        const d = obj => fmt(kc([bom.lat, bom.lng], [obj.lat, obj.lng]), 0);
        if (lo === "xe") {
          const xeD = S.xe.find(v => v.id === +dId);
          if (xeD && laNguon) {
            if (xeCapBomKT(bom) === xeD) { bom.nguon = ""; nhac(`Đã ngắt vòi A từ Xe ${S.xe.indexOf(xeD) + 1} sang bơm.`, 3000); }
            else { if (String(xeD.nguon) === String(bom.id)) xeD.nguon = "tec"; bom.nguon = String(xeD.id); bom.tru_id = null; nhac(`💧 Xe ${S.xe.indexOf(xeD) + 1} → cấp nước cho Bơm khiêng tay (${d(xeD)} m)`, 3500); }
          } else if (xeD) {
            if (String(xeD.nguon) === String(bom.id)) { xeD.nguon = "tec"; nhac(`Đã ngắt vòi A từ bơm lên Xe ${S.xe.indexOf(xeD) + 1}.`, 3000); }
            else { if (xeCapBomKT(bom) === xeD) bom.nguon = ""; xeD.nguon = String(bom.id); xeD.tru_id = null; nhac(`💧 Bơm khiêng tay → tiếp nước lên Xe ${S.xe.indexOf(xeD) + 1} (${d(xeD)} m)`, 3500); }
          }
        } else if (lo === "tb") {
          const bon = (S.thiet_bi || []).find(v => v.id === +dId);
          if (bon) {
            const keyB = "xe:" + bom.id, maN = (bon.ma === "xe_tram_bom" ? "tram:" : "bon:") + bon.id;
            const bonCap = Array.isArray(bon.cap_cho) && bon.cap_cho.includes(keyB);
            const boCap = () => { if (Array.isArray(bon.cap_cho)) bon.cap_cho = bon.cap_cho.filter(k => k !== keyB); bon.cap_cho_tay = true; if (bom.nguon === maN) bom.nguon = ""; };
            if (laNguon) {
              if (bonCap) { boCap(); nhac(`Đã ngắt cấp nước từ ${tenNganXeViec("tb", bon.id)} sang bơm.`, 3000); }
              else {
                if (bon.bom_kt_id === bom.id) bon.bom_kt_id = null;
                if (!Array.isArray(bon.cap_cho)) bon.cap_cho = dsVoiCapXeBon(bon).map(q => q.key).filter(Boolean);
                bon.cap_cho.push(keyB); bon.cap_cho_tay = true; bom.nguon = maN; bom.tru_id = null;
                nhac(`💧 ${tenNganXeViec("tb", bon.id)} → cấp nước cho Bơm khiêng tay (${d(bon)} m)`, 3500);
              }
            } else {
              if (bon.bom_kt_id === bom.id) { bon.bom_kt_id = null; nhac(`Đã ngắt vòi A từ bơm lên ${tenNganXeViec("tb", bon.id)}.`, 3000); }
              else { boCap(); bon.bom_kt_id = bom.id; nhac(`💧 Bơm khiêng tay → tiếp nước lên ${tenNganXeViec("tb", bon.id)} (${d(bon)} m)`, 3500); }
            }
          }
        }
        bayXe(); doi(); ghiLichSu();
      }
      return;
    }
    if (a.ktCap) {
      const [bId, lo, dId] = a.ktCap.split(":");
      const bom = S.xe.find(v => v.id === +bId);
      if (bom) {
        if (lo === "xe") {
          const xeD = S.xe.find(v => v.id === +dId);
          if (xeD) { hoiChieuKT(bom, xeD, e); return; }
        } else if (lo === "tb") {
          const bonD = (S.thiet_bi || []).find(v => v.id === +dId);
          if (bonD) { hoiChieuKTBon(bom, bonD, e); return; }
        }
        bayXe(); doi();
      }
      return;
    }
    if (a.ngatNuoc) {
      const p_ = a.ngatNuoc.split(":");
      if (p_[0] === "tru") xoaMon("voi_tru", "xe:" + p_[1]);
      else if (p_[0] === "bon") xoaMon("voi_cap", `${p_[1]}:xe:${p_[3]}`);
      else if (p_[0] === "kt") { const x_ = S.xe.find(v => v.id === +p_[1]); if (x_) { x_.nguon = "tec"; bayXe(); doi(); } }
      return;
    }
    if (a.b3Giao) {
      const [lo, id_, so_] = a.b3Giao.split(":");
      moChonViecBanDo(lo, +id_, so_ === "to" ? "to" : +so_, e);
      return;
    }
    if (a.batGiaoXe) {
      const [lo, id_] = a.batGiaoXe.split(":");
      xeDangGiao = { loai_xe: lo, xe_id: +id_ };
      viecDangChon = null; xeVuaTha = null;
      if (S.buoc < 3) S.buoc = 3;
      vaoCheDoGiaoViec(tenNganXeViec(lo, +id_));
      ve();
      _tbLe.huyNgam();
      nhac("Bấm mục tiêu hoặc thiết bị trên bản đồ để thêm việc cho xe.", 5000);
      return;
    }
    { // 04/12 + 0422s: thứ tự việc của xe (↑↓, ⚡ Sắp xếp hợp lý, ✕) và nút máy tự giao trong thẻ
      const tsx = e.target.closest("[data-tt-sap-xep]");
      if (tsx) {
        const [lo, id_] = tsx.dataset.ttSapXep.split(":");
        sapXepHopLyViec(lo, +id_);
        return;
      }
      const ttb = e.target.closest("[data-tt-viec]");
      if (ttb) {
        const [xi, gi, d] = ttb.dataset.ttViec.split(":").map(Number), xx = S.xe.find(v => v.id === xi);
        if (xx) { const ds = thuTuViecXe(xx).map(g => g.id), i = ds.indexOf(gi), j = i + d; if (i >= 0 && j >= 0 && j < ds.length) { [ds[i], ds[j]] = [ds[j], ds[i]]; xx.thu_tu = ds; dongBoMucTieuTuyenXe(xx); bayXe(); doi(); nhac("Đã đổi thứ tự việc — kíp người & hướng vòi tính lại.", 2500); } }
        return;
      }
      const bvg = e.target.closest("[data-bo-viec-giao]");
      if (bvg) { xoaMon("viec_giao", +bvg.dataset.boViecGiao); return; }
      const bcs = e.target.closest("[data-bat-giao-cs]");
      if (bcs) {
        const cid = +bcs.dataset.batGiaoCs;
        if (xeDangGiao && xeDangGiao.loai_xe === "cs" && xeDangGiao.xe_id === cid) { thoatCheDoGiaoViec(); return; }
        xeDangGiao = { loai_xe: "cs", xe_id: cid };
        vaoCheDoGiaoViec("PCCC cơ sở"); ve(); return;
      }
      const xcs = e.target.closest("[data-xoa-viec-cs]");
      if (xcs) { xoaMon("viec_cs", xcs.dataset.xoaViecCs); return; }
      const dcs = e.target.closest("[data-doi-dam-cs]");
      if (dcs) {
        const [nid, idx] = dcs.dataset.doiDamCs.split(":").map(Number);
        const cs = (S.nguoi || []).find(v => v.id === nid), dsD_ = dsDam();
        if (cs && Array.isArray(cs.viec_cs) && cs.viec_cs[idx] && dsD_.length >= 2) {
          const vc = cs.viec_cs[idx];
          const tb = (S.thiet_bi || []).find(t => String(t.id) === String(vc.id));
          const cur = damCuaViecCS(vc, tb ? [tb.lat, tb.lng] : null);
          const nextK = ((cur ? cur.k : 0) + 1) % dsD_.length;
          vc.dam = nextK;
          doi();
        }
        return;
      }
      const scs = e.target.closest("[data-cs-so]");
      if (scs) {
        const [nid, delta] = scs.dataset.csSo.split(":").map(Number);
        const cs = (S.nguoi || []).find(v => v.id === nid);
        if (cs) { cs.so = Math.max(1, Math.min(20, (+cs.so || 1) + delta)); doi(); }
        return;
      }
      if (e.target.closest("[data-tu-giao-viec]")) { tuGiaoViec(); return; }
    }
    if (a.ctViec && !e.target.closest("[data-ct-xem]")) { moChiTietViec(o); return; }
    if (a.nhayT != null) {
      if (a.nhayP) { const [la, lo] = a.nhayP.split(",").map(Number); if (isFinite(la)) map.panTo([la, lo]); }
      if (S.buoc !== 4) { if (document.body.classList.contains("dang-giao-viec")) thoatCheDoGiaoViec(); S.buoc = 4; if (cheDo === "duong_tay") datCheDo("chon"); else { const bnDT4 = document.getElementById("banner-duong-tay"); if (bnDT4) { bnDT4.hidden = true; bnDT4.style.display = "none"; } } }
      datT(+a.nhayT);
      return;
    }
    if (a.moXeGoc) { chonMon("xe", +a.moXeGoc, false, false, S.buoc === 4); return; }
    if (a.xoayHuong) {
      const [lo, id_, g_] = a.xoayHuong.split(":");
      const obj = lo === "xe" ? S.xe.find(v => v.id === +id_) : (S.thiet_bi || []).find(v => v.id === +id_);
      if (obj) { obj.huong = +g_; obj.huong_tay = true; doi(); }
      return;
    }
    if (a.tbNvChip) {
      const [id_, nv] = a.tbNvChip.split("|");
      const tb_ = (S.thiet_bi || []).find(v => v.id === +id_);
      if (tb_) {
        const ds = String(tb_.nhiem_vu || "").split("+").map(s => s.trim()).filter(Boolean);
        const idx = ds.indexOf(nv);
        if (idx >= 0) ds.splice(idx, 1); else ds.push(nv);
        tb_.nhiem_vu = ds.join(" + "); tb_.nv_tay = true; bayXe(); doi();
      }
      return;
    }
    if (a.truCap) {
      const [trId, lo, xId] = a.truCap.split(":");
      const tr = (S.thiet_bi || []).find(v => v.id === +trId);
      if (tr) {
        const obj = lo === "tb" ? (S.thiet_bi || []).find(v => v.id === +xId) : S.xe.find(v => v.id === +xId);
        if (obj) {
          const dangNoi = lo === "tb" ? obj.tru_id === tr.id : (obj.tru_id === tr.id && obj.nguon === "tru");
          if (dangNoi) {
            obj.tru_id = null;
            if (lo === "xe") obj.nguon = mauXe(obj.mau).khieng_tay ? "" : "tec";
          } else {
            const dNc = kc([tr.lat, tr.lng], [obj.lat, obj.lng]);
            if (tr.ma === "nguon_nuoc" && dNc > tamLayNuoc(tr)) {
              nhac(`⚠ Cách Ao/Hồ/Sông ${fmt(dNc, 0)} m (> ${KC_ONG_HUT} m tầm 2 ống hút): đưa xe sát bờ, hoặc dùng Máy bơm nổi / Bơm khiêng tay!`, 5500);
              return;
            }
            if (tr.ma !== "nguon_nuoc") {
              const dsKhac = xeDungTru(tr.id, obj);
              if (dsKhac.length >= SO_HONG_TRU) {
                const nha = dsKhac[dsKhac.length - 1];
                const tenX = v => S.xe.includes(v) ? "Xe " + (S.xe.indexOf(v) + 1) : tenNganXeViec("tb", v.id);
                if (!confirm(`Trụ nước đã đủ ${SO_HONG_TRU} họng (${dsKhac.map(tenX).join(", ")}). Đổi ${tenX(nha)} sang xe này?`)) return;
                if (S.xe.includes(nha)) { if (!mauXe(nha.mau).khieng_tay) nha.nguon = "tec"; nha.tru_id = null; } else nha.tru_id = null;
              }
            }
            if (lo === "tb") { obj.tru_id = tr.id; noiBon(obj, null, true); }
            else { obj.nguon = "tru"; obj.tru_id = tr.id; }
          }
        }
        bayXe(); doi();
      }
      return;
    }
    if (a.bonCap) {
      const [bonId, lo, dstId] = a.bonCap.split(":");
      const bon = (S.thiet_bi || []).find(v => v.id === +bonId);
      if (bon) {
        if (!Array.isArray(bon.cap_cho)) bon.cap_cho = dsVoiCapXeBon(bon).map(q => q.key).filter(Boolean);
        const key = `${lo}:${dstId}`;
        const idx = bon.cap_cho.indexOf(key);
        if (idx >= 0) {
          bon.cap_cho.splice(idx, 1);
          if (lo === "xe") { const x = S.xe.find(v => v.id === +dstId); if (x && (x.nguon === "bon:" + bon.id || x.nguon === "tram:" + bon.id)) x.nguon = "tec"; }
        } else {
          bon.cap_cho.push(key);
          if (lo === "xe") { const x = S.xe.find(v => v.id === +dstId); if (x) x.nguon = (bon.ma === "xe_tram_bom" ? "tram:" : "bon:") + bon.id; }
        }
        bon.cap_cho_tay = true;
        bayXe(); doi();
      }
      return;
    }
    if (a.haBom) {
      const x = S.xe.find(v => v.id === +a.haBom);
      if (x) {
        const bomDaHa = S.xe.find(v => v.thuoc_xe === x.id);
        if (bomDaHa) { chonMon("xe", bomDaHa.id, true); return; }
        const mb = D.xe.find(v => v.khieng_tay); if (!mb) return;
        bomTuXe = x.id; datCheDo("xe:" + mb.ma); veThe();
      }
      return;
    }
    if (a.xuongNeoAuto != null) {
      const xu = (S.thiet_bi || []).find(v => v.id === +a.xuongNeoAuto && laXuong(v));
      if (xu) {
        xu.diem_neo = null;
        bayXe(); doi(); ghiLichSu();
        nhac("⚓ Đã đặt lại điểm neo xuồng về tự động (bám mép bờ gần xe).", 3000);
      }
      return;
    }
    if (a.roMoocMau) {
      const [rid, maX] = a.roMoocMau.split(":");
      const xk = (S.thiet_bi || []).find(v => v.id === +rid && v.ma === "xuong_tren_ro_mooc");
      if (xk && (maX === "xuong_cuu_nan" || maX === "ca_no" || maX === "xuong_hoi")) {
        let xu = xk.cho_xuong_id != null ? (S.thiet_bi || []).find(v => v.id === xk.cho_xuong_id && laXuong(v)) : null;
        if (xu) {
          xu.ma = maX;
          nhac(`🚤 Đã đổi xuồng chở trên rơ-moóc sang ${tenNganXeViec("tb", xu.id)}.`, 3000);
        } else {
          const bmK = bamMepNuoc([xk.lat, xk.lng], 180);
          const pBoK = bmK ? bmK.p : [xk.lat, xk.lng];
          const hRa = kc([xk.lat, xk.lng], pBoK) > 0.5 ? huong([xk.lat, xk.lng], pBoK) : ((+xk.huong || 0) + 180) % 360;
          const pXu = diem(pBoK[0], pBoK[1], 12, hRa);
          xu = { id: dem++, nhom: "xe", ma: maX, lat: pXu[0], lng: pXu[1], huong: Math.round(hRa), che_do_xuong: "keo_den", xe_keo_id: xk.id, nhiem_vu: "" };
          S.thiet_bi.push(xu);
          epXuongVaoNuoc(xu);
          xk.cho_xuong_id = xu.id;
          nhac(`🚤 Đã thả ${tenNganXeViec("tb", xu.id)} xuống mặt nước gắn với xe kéo.`, 3500);
        }
        bayXe(); doi(); ghiLichSu();
      }
      return;
    }
    if (a.roMoocBo) {
      const xk = (S.thiet_bi || []).find(v => v.id === +a.roMoocBo && v.ma === "xuong_tren_ro_mooc");
      if (xk && xk.cho_xuong_id != null) {
        const xu = (S.thiet_bi || []).find(v => v.id === xk.cho_xuong_id && laXuong(v));
        if (xu) { xu.xe_keo_id = null; xu.che_do_xuong = "tai_cho"; }
        xk.cho_xuong_id = null;
        bayXe(); doi(); ghiLichSu();
        nhac("Đã tháo gắn xuồng khỏi rơ-moóc (xuồng chuyển về tại chỗ).", 3000);
      }
      return;
    }
    if (a.roMoocGhep) {
      const [rid, xid] = a.roMoocGhep.split(":");
      const xk = (S.thiet_bi || []).find(v => v.id === +rid && v.ma === "xuong_tren_ro_mooc");
      const xu = (S.thiet_bi || []).find(v => v.id === +xid && laXuong(v));
      if (xk && xu) {
        if (xu.xe_keo_id != null) { const cu = (S.thiet_bi || []).find(v => v.id === xu.xe_keo_id); if (cu) cu.cho_xuong_id = null; }
        xk.cho_xuong_id = xu.id; xu.xe_keo_id = xk.id; xu.che_do_xuong = "keo_den";
        const bmK = bamMepNuoc([xk.lat, xk.lng], 120);
        if (bmK) xu.ben_ha_tay = bmK.p;
        bayXe(); doi(); ghiLichSu();
        nhac(`🚛 Đã ghép ${tenNganXeViec("tb", xu.id)} lên xe kéo rơ-moóc.`, 3000);
      }
      return;
    }
    if (a.klDanDuong != null) {
      const idxC = a.klDanDuong.indexOf(":");
      const tid = +a.klDanDuong.slice(0, idxC), val = a.klDanDuong.slice(idxC + 1);
      const kl = (S.thiet_bi || []).find(v => v.id === tid && v.ma === "kiem_lam");
      if (kl) {
        kl.dan_duong_xe = val || null;
        if (val) kl.nhiem_vu = "Dẫn đường rừng";
        doi(); ghiLichSu();
      }
      return;
    }
    if (a.bomNoiKem != null) {
      const parts = a.bomNoiKem.split(":");
      const bn = (S.thiet_bi || []).find(v => v.id === +parts[0] && v.ma === "may_bom_noi");
      if (bn) {
        bn.di_kem_xuong = null; bn.xe = null;
        if (parts[1] === "xu") bn.di_kem_xuong = +parts[2];
        else if (parts[1] === "xe") bn.xe = +parts[2];
        doi(); ghiLichSu();
      }
      return;
    }
    // 0427s34 (JOB-SUA-34): Chọn đội hình bơm nổi & thêm/xóa mốc đổi đội hình giữa chừng (xe CC / bơm KT / bơm nổi)
    if (a.bnDh != null) {
      const [tid, dh] = a.bnDh.split(":");
      const bn = (S.thiet_bi || []).find(v => v.id === +tid && v.ma === "may_bom_noi");
      if (bn) { bn.doi_hinh = dh || ""; doi(); ghiLichSu(); }
      return;
    }
    if (a.doiDhThem || a.doiDhXoa || a.doiDhCat || a.doiDhLap) {
      const timObj = (lo, id) => lo === "xe" ? S.xe.find(v => String(v.id) === String(id)) : (S.thiet_bi || []).find(v => String(v.id) === String(id));
      if (a.doiDhXoa) {
        const [lo, id, idx] = a.doiDhXoa.split(":");
        const obj = timObj(lo, id);
        if (obj && Array.isArray(obj.doi_dh)) { obj.doi_dh.splice(+idx, 1); doi(); ghiLichSu(); }
        return;
      }
      if (a.doiDhThem) {
        const [lo, id] = a.doiDhThem.split(":");
        const obj = timObj(lo, id);
        const inpT = $("#the").querySelector(`[data-doi-dh-t="${lo}:${id}"]`);
        const selD = $("#the").querySelector(`[data-doi-dh-sel="${lo}:${id}"]`);
        const tVal = inpT ? +inpT.value : 6;
        const dhVal = selD ? selD.value : "1b";
        if (obj && isFinite(tVal) && tVal > 0 && dhVal) {
          obj.doi_dh = Array.isArray(obj.doi_dh) ? obj.doi_dh : [];
          obj.doi_dh.push({ t: +tVal.toFixed(1), dh: dhVal });
          obj.doi_dh.sort((u, v) => (+u.t || 0) - (+v.t || 0));
          doi(); ghiLichSu();
        }
        return;
      }
      if (a.doiDhCat) {
        const [lo, id] = a.doiDhCat.split(":");
        const obj = timObj(lo, id);
        if (obj && _doiDH) {
          const tCat = _doiDH.mocTuCatLuaNho(obj, lo);
          obj.doi_dh = Array.isArray(obj.doi_dh) ? obj.doi_dh.filter(m => m.tu_dong !== "cat_lua_nho") : [];
          obj.doi_dh.push({ t: tCat, dh: "1b", tu_dong: "cat_lua_nho" });
          obj.doi_dh.sort((u, v) => (+u.t || 0) - (+v.t || 0));
          nhac(`✂ Đã đặt mốc tự cắt về 1 lăng B ở phút ${fmt(tCat)} (giả định).`, 3500);
          doi(); ghiLichSu();
        }
        return;
      }
      if (a.doiDhLap) {
        const [lo, id, tStr, dhLap] = a.doiDhLap.split(":");
        const obj = timObj(lo, id);
        const tVal = +tStr;
        if (obj && isFinite(tVal) && tVal > 0) {
          obj.doi_dh = Array.isArray(obj.doi_dh) ? obj.doi_dh : [];
          obj.doi_dh.push({ t: +tVal.toFixed(1), dh: dhLap || "2b", tu_dong: "sau_cuu_nan" });
          obj.doi_dh.sort((u, v) => (+u.t || 0) - (+v.t || 0));
          nhac(`➕ Đã đặt mốc lắp thêm lăng (${_doiDH.tenDoiHinhThemLang(dhLap || "2b")}) ở phút ${fmt(tVal)} sau cứu nạn.`, 3500);
          doi(); ghiLichSu();
        }
        return;
      }
    }
    if (a.bomNoiCheDo) {
      const [tid, cd] = a.bomNoiCheDo.split(":");
      const bn = (S.thiet_bi || []).find(v => v.id === +tid && v.ma === "may_bom_noi");
      if (bn && (cd === "cap_xe" || cd === "cap_xuong" || cd === "chua_chay_bo")) {
        bn.che_do_bom = cd;
        if (cd !== "cap_xe") {
          S.xe.forEach(x => { if (x.tru_id === bn.id) { x.tru_id = null; if (x.nguon === "tru") x.nguon = mauXe(x.mau).khieng_tay ? "" : "tec"; } });
          (S.thiet_bi || []).forEach(b => { if (b.tru_id === bn.id) { b.tru_id = null; b.voi_tru = null; } });
        }
        if (cd !== "cap_xuong") bn.cap_xuong_id = null;
        if (cd === "cap_xuong") bn.nguoi_bom_tu = null;
        doi(); ghiLichSu();
      }
      return;
    }
    if (a.bomNoiXuong != null) {
      const [tid, xid] = a.bomNoiXuong.split(":");
      const bn = (S.thiet_bi || []).find(v => v.id === +tid && v.ma === "may_bom_noi");
      if (bn) { bn.cap_xuong_id = xid ? +xid : null; doi(); ghiLichSu(); }
      return;
    }
    if (a.bomNoiNguoi != null) {
      const parts = a.bomNoiNguoi.split(":");
      const bn = (S.thiet_bi || []).find(v => v.id === +parts[0] && v.ma === "may_bom_noi");
      if (bn) { bn.nguoi_bom_tu = parts[1] ? { loai: parts[1], id: +parts[2] } : null; doi(); ghiLichSu(); }
      return;
    }
    if (a.xuongVoi != null) {
      const [tid, xid] = a.xuongVoi.split(":");
      const xu = (S.thiet_bi || []).find(v => v.id === +tid && laXuong(v));
      if (xu) {
        S.tuyen = (S.tuyen || []).filter(t => t.ra_xuong !== xu.id);
        if (xid) {
          const x = S.xe.find(v => v.id === +xid);
          if (x) noiVoiRaXuong(x, xu);
        } else {
          doi(); ghiLichSu();
          nhac("Đã ngắt tuyến vòi nổi ra xuồng.", 2500);
        }
      }
      return;
    }
    if (a.xuongCheDo) {
      const [tid, cd] = a.xuongCheDo.split(":");
      const xu = (S.thiet_bi || []).find(v => v.id === +tid && laXuong(v));
      if (xu && (cd === "tai_cho" || cd === "keo_den")) {
        xu.che_do_xuong = cd;
        if (cd === "keo_den") {
          damBaoXeKeoChoXuong(xu);
          nhac("🚛 Đã tự động thả Xe kéo xuồng trên bờ sát bến hạ — kéo xe để canh lại chỗ đỗ nếu cần.", 4000);
        } else if (xu.xe_keo_id != null) {
          const xk = (S.thiet_bi || []).find(v => v.id === xu.xe_keo_id);
          xu.xe_keo_id = null;
          if (xk) {
            if (xk.tu_tao_cho_xuong) S.thiet_bi = S.thiet_bi.filter(v => v.id !== xk.id);
            else xk.cho_xuong_id = null;
          }
        }
        bayXe(); doi(); ghiLichSu();
      }
      return;
    }
    if (a.xuongNguon != null) {
      const parts = a.xuongNguon.split(":");
      const xu = (S.thiet_bi || []).find(v => v.id === +parts[0] && laXuong(v));
      if (xu) {
        if (!parts[1]) {
          xu.dieu_dong_tu = null;
        } else {
          const loaiSrc = parts[1], idSrc = +parts[2];
          let maxSrc = 2, macSo = 2;
          if (loaiSrc === "xe") {
            const xs = S.xe.find(v => v.id === idSrc);
            const tongK = xs ? (xs.kip != null ? +xs.kip : 6) : 6;
            maxSrc = Math.max(1, tongK - 1);
            const coLangBo = (S.tuyen || []).some(q => q.xe === idSrc && q.ra_xuong == null);
            macSo = coLangBo ? 2 : Math.max(2, tongK - 2);
          } else if (loaiSrc === "tb") {
            const ts = (S.thiet_bi || []).find(v => v.id === idSrc);
            const tongK = ts ? kipXeKhac(ts).length : 2;
            maxSrc = Math.max(1, tongK - 1);
            macSo = Math.max(2, tongK - 2);
          }
          xu.dieu_dong_tu = { loai: loaiSrc, id: idSrc, so: Math.min(maxSrc, macSo) };
        }
        doi(); ghiLichSu();
      }
      return;
    }
    if (a.xuongSo) {
      const [tid, d] = a.xuongSo.split(":");
      const xu = (S.thiet_bi || []).find(v => v.id === +tid && laXuong(v));
      if (xu && xu.dieu_dong_tu) {
        const dd = xu.dieu_dong_tu;
        let maxSrc = 6;
        if (dd.loai === "xe") {
          const xs = S.xe.find(v => v.id === dd.id);
          maxSrc = xs ? Math.max(1, (xs.kip != null ? +xs.kip : 6) - 1) : 1;
        } else if (dd.loai === "tb") {
          const ts = (S.thiet_bi || []).find(v => v.id === dd.id);
          maxSrc = ts ? Math.max(1, kipXeKhac(ts).length - 1) : 1;
        }
        const xsT = T.XUONG_THONG_SO && T.XUONG_THONG_SO[xu.ma];
        const maxXu = xsT ? xsT.suc_cho : 6;
        dd.so = Math.max(1, Math.min(Math.min(maxSrc, maxXu), (+dd.so || 1) + (+d)));
        doi(); ghiLichSu();
      }
      return;
    }
    if (a.tbKipDoi) {
      const [tid, d] = a.tbKipDoi.split(":");
      const tb_ = (S.thiet_bi || []).find(v => v.id === +tid);
      if (tb_) {
        const mac = kipXeKhacGoc(tb_).length || 2;
        tb_.kip = Math.max(1, Math.min(sucChoXeKhac(tb_), (tb_.kip != null ? +tb_.kip : mac) + (+d)));
        doi();
      }
      return;
    }
    if (a.voiTruCuon) {
      const [lo, id_, d] = a.voiTruCuon.split(":");
      const obj = lo === "xe" ? S.xe.find(v => v.id === +id_) : (S.thiet_bi || []).find(v => v.id === +id_);
      if (obj) {
        const hien = obj.cuon_tru != null ? +obj.cuon_tru : 1;
        obj.cuon_tru = Math.max(1, Math.min(10, hien + (+d)));
        doi();
      }
      return;
    }
    if (a.voiTruNgat) {
      xoaMon("voi_tru", a.voiTruNgat);
      return;
    }
    if (a.kipDoi) {
      const [xid, d] = a.kipDoi.split(":");
      const x = S.xe.find(v => v.id === +xid);
      if (x) { x.kip = Math.max(2, Math.min(10, (x.kip != null ? +x.kip : (mauXe(x.mau).khieng_tay ? 4 : 6)) + (+d))); bayXe(); doi(); }
      return;
    }
    if (a.tbXeDoi) {
      const [tid, ma, d] = a.tbXeDoi.split(":");
      const t_ = (S.thiet_bi || []).find(v => v.id === +tid);
      if (t_) { const tb = trangBiXeHoTro(t_); tb[ma] = Math.max(0, (+tb[ma] || 0) + (+d)); doi(); }
      return;
    }
    if (a.tabXe) { S.tab_xe = a.tabXe; veThe(); return; }
    if (e.target.dataset.hoiVc) { const v = S.vat_can.find(q => q.id === +e.target.dataset.hoiVc); if (v) hoiVatCan(v, e); return; }
    if (e.target.dataset.xoayVc) { const v = S.vat_can.find(q => q.id === +e.target.dataset.xoayVc); if (v) { v.huong = ((+v.huong || 0) + 45) % 360; doi(); } return; }
    const xmBtn = e.target.closest("[data-xoa-mon]");
    if (xmBtn) { const s = xmBtn.dataset.xoaMon, i = s.indexOf(":"); xoaMon(s.slice(0, i), s.slice(i + 1)); return; }
    if (e.target.dataset.xoaVc) { xoaMon("vat_can", +e.target.dataset.xoaVc); return; }
    if (e.target.dataset.xoaCd) { xoaMon("cau_dao", +e.target.dataset.xoaCd); return; }
    if (e.target.dataset.xoaRao) { xoaMon("rao", +e.target.dataset.xoaRao); return; }
    if (e.target.dataset.raoKin) { const r = S.rao.find(v => v.id === +e.target.dataset.raoKin); if (r) { r.kin = !r.kin; bayXe(); doi(); } return; }
    if (e.target.dataset.xoaNuoc) { xoaMon("nuoc_tay", +e.target.dataset.xoaNuoc); return; }
    if (e.target.dataset.xoaChayVung) { xoaMon("chay_vung", +e.target.dataset.xoaChayVung); return; }
    if (e.target.dataset.xoaThuyen) { xoaMon("thuyen", +e.target.dataset.xoaThuyen); return; }
    if (e.target.dataset.thuyenChay) {
      const th = (S.thuyen || []).find(v => String(v.id) === String(e.target.dataset.thuyenChay));
      if (th) {
        th.dang_chay = !th.dang_chay;
        if (th.dang_chay) {
          th.dang_lam_mat = false; th.t_bat_chay = 0;
          if (!S.chay) {
            S.chay = { lat: th.lat, lng: th.lng, co_so: "chay_thuyen", loai_chay: "thuyen", co_thuyen: th.co, huong: th.huong, goc: 360, v_chon: "min", I_chon: "bang", t_truoc: 2, thuyen_id: th.id };
          } else if (String(S.chay.thuyen_id) !== String(th.id) && !(S.chay_them || []).some(q => String(q.thuyen_id) === String(th.id))) {
            S.chay_them.push({ id: dem++, lat: th.lat, lng: th.lng, loai_chay: "thuyen", co_thuyen: th.co, huong: th.huong, goc: 360, t_truoc: 2, thuyen_id: th.id });
          }
          nhac(`🔥 ${th.ten || "Thuyền"} bắt đầu cháy — tính cháy lan sang thuyền neo kế bên!`, 4000);
        } else {
          if (S.chay && String(S.chay.thuyen_id) === String(th.id)) S.chay = null;
          S.chay_them = (S.chay_them || []).filter(q => String(q.thuyen_id) !== String(th.id));
        }
        bayXe(); doi(); ghiLichSu();
      }
      return;
    }
    if (e.target.dataset.thuyenMat) {
      const th = (S.thuyen || []).find(v => String(v.id) === String(e.target.dataset.thuyenMat));
      if (th) { th.dang_lam_mat = !th.dang_lam_mat; doi(); ghiLichSu(); }
      return;
    }
    if (e.target.dataset.nuocOsm) { const n = (S.nuoc_tay || []).find(v => v.id === +e.target.dataset.nuocOsm); if (n) { n.thay_osm = !n.thay_osm; G = null; veNen(); bayXe(); doi(); } return; }
    if (e.target.dataset.xoaChay) { xoaMon("chay_them", +e.target.dataset.xoaChay); return; }
    if (a.nhomTb != null) { S.nhom_tb = +a.nhomTb; veThe(); return; }
    if (a.cdLoai) { const [id, lo] = a.cdLoai.split(":"), cd = S.cau_dao.find(v => v.id === +id); if (cd) { cd.loai = lo; doi(); } return; }
    if (a.tbXp != null) { const [tid, xid] = a.tbXp.split(":"), t_ = S.thiet_bi.find(v => v.id === +tid); if (t_) { t_.xp = xid; bayXe(); doi(); } return; }
    if (a.loaiChay) { const [id, lc] = a.loaiChay.split(":"), g_ = id === "0" ? S.chay : S.chay_them.find(c => String(c.id) === id); if (g_) { g_.loai_chay = lc; bayXe(); doi(); } return; }
    if (e.target.closest("[data-db-rong]")) {
      const [id_, w_] = e.target.closest("[data-db-rong]").dataset.dbRong.split(":");
      const db = (S.duong_bang || []).find(v => String(v.id) === id_);
      if (db) { db.rong_m = Math.max(4, +w_ || 10); doi(); }
      return;
    }
    if (e.target.closest("[data-db-kieu]")) {
      const [id_, k_] = e.target.closest("[data-db-kieu]").dataset.dbKieu.split(":");
      const db = (S.duong_bang || []).find(v => String(v.id) === id_);
      if (db) { db.kieu = k_; doi(); }
      return;
    }
    if (e.target.closest("[data-dt-rong]")) {
      const [id_, w_] = e.target.closest("[data-dt-rong]").dataset.dtRong.split(":");
      const dt = (S.duong_tay || []).find(v => String(v.id) === id_);
      if (dt) { dt.rong_m = Math.max(1.5, Math.min(20, +w_ || 6)); G = null; veNen(); bayXe(); doi(); }
      return;
    }
    if (a.dtNoiXp) {
      const dt = (S.duong_tay || []).find(v => String(v.id) === String(a.dtNoiXp));
      if (dt && Array.isArray(dt.diem) && dt.diem.length >= 2) {
        const lt = kiemLienThongDuongTay(dt);
        if (lt && lt.xp_gan) {
          if (lt.dau_gan === "cuoi") dt.diem.push([lt.xp_gan[0], lt.xp_gan[1]]);
          else dt.diem.unshift([lt.xp_gan[0], lt.xp_gan[1]]);
          G = null; veNen(); bayXe(); doi();
          nhac("✅ Đã nối tuyến đường vào điểm xuất phát 🚩 — xe có thể tự động đi vào tuyến này!", 4000);
        }
      }
      return;
    }
    if (e.target.closest("[data-chon-nhom]")) {
      chonCaNhom(e.target.closest("[data-chon-nhom]").dataset.chonNhom);
      return;
    }
    if (e.target.closest("[data-cn-gom]")) {
      if (chonNhieu.length) {
        S.nhom = S.nhom || [];
        const nh = { id: dem++, ten: "Nhóm " + (S.nhom.length + 1) };
        S.nhom.push(nh);
        chonNhieu.forEach(it => { const o = timDoiTuong(it.loai, it.id); if (o) o.nhom_id = nh.id; });
        doi();
      }
      return;
    }
    if (e.target.closest("[data-cn-tach]")) {
      chonNhieu.forEach(it => { const o = timDoiTuong(it.loai, it.id); if (o) o.nhom_id = null; });
      doi();
      return;
    }
    if (e.target.closest("[data-cn-dich]")) {
      const gocD = +e.target.closest("[data-cn-dich]").dataset.cnDich;
      const tam = chonNhieu.length ? tamCuaDoiTuong(chonNhieu[0].loai, timDoiTuong(chonNhieu[0].loai, chonNhieu[0].id)) : null;
      if (tam) {
        const p2 = diem(tam[0], tam[1], buocDichNhom || 3, gocD);
        dichChonNhieu(p2[0] - tam[0], p2[1] - tam[1]);
      }
      return;
    }
    if (e.target.closest("[data-cn-rong]")) {
      const inp = document.getElementById("o-cn-rong");
      const wMoi = Math.max(1.5, Math.min(20, +(inp && inp.value) || 6));
      let coSua = false;
      chonNhieu.forEach(it => {
        if (it.loai === "duong_tay") {
          const dt = timDoiTuong("duong_tay", it.id);
          if (dt) { dt.rong_m = wMoi; coSua = true; }
        }
      });
      if (coSua) { G = null; veNen(); bayXe(); doi(); }
      return;
    }
    if (e.target.closest("[data-cn-xoa-het]")) {
      if (chonNhieu.length) {
        const dsXoa = chonNhieu.slice();
        chonNhieu = [];
        let doiG = false;
        dsXoa.forEach(it => {
          if (it.loai === "duong_tay" || it.loai === "nuoc_tay") doiG = true;
          xoaMon(it.loai, it.id, true);
        });
        if (doiG) { G = null; veNen(); }
        bayXe(); doi(); veOGiaoChiTiet();
      }
      return;
    }
    if (e.target.closest("[data-cn-bo]")) {
      chonNhieu = []; ve();
      return;
    }
    if (e.target.closest("[data-cv-chia-mui]")) {
      tuChiaMuiChayVung(+e.target.closest("[data-cv-chia-mui]").dataset.cvChiaMui);
      return;
    }
    if (a.datXe) {
      const [xid, f, ...vv] = a.datXe.split(":"), v = vv.join(":"), x = S.xe.find(q => q.id === +xid); if (!x) return;
      if (f === "thuoc_xe") {
        if (!v) { x.thuoc_xe = null; x.co_so = true; x.t_den = 0; x.t_tay = true; }
        else {
          const idChu = +v;
          if (S.xe.some(b => b.id !== x.id && b.thuoc_xe === idChu)) { nhac("Xe đó đã hạ máy bơm rồi (mỗi xe chỉ có 1 bơm).", 4000); return; }
          x.thuoc_xe = idChu; x.co_so = false; x.t_tay = false; bayXe();
        }
        doi(); return;
      }
      x[f] = v; if (f === "nguon" && v !== "tru") x.tru_id = null; if (f === "mau" || f === "xp") { if (f === "mau") veNen(); bayXe(); }
      const coMucTieuChay = dsDam().length > 0 || (S.chay_vung || []).some(q => q.diem && q.diem.length >= 3);
      if (f === "doi_hinh" && v && v !== "truyen" && coMucTieuChay) { bayDoiHinh(x, v); return; } // 30/11 + 0423e: bấm bài là máy bày luôn vòi, ba chạc, lăng, người (cả đám điểm & cháy vùng)
      if (f === "doi_hinh" && !v) x.bay_dh = null;
      if (f === "doi_hinh" && v) { // chọn bài thì chỉnh luôn đường vòi cho khớp bài (vòi A/B, ba chạc, loại lăng)
        const tt = S.tuyen.filter(t => t.xe === x.id), g = tt[0];
        const DAT = { "1b": { voi: "B51", lang: 13, nhanh: 1, rulo: false, tren_xe: false }, "1b_gap": { voi: "B51", lang: 13, nhanh: 1, rulo: false, tren_xe: false }, "1a": { voi: "A66", lang: 19, nhanh: 1, ba_chac: true, rulo: false, tren_xe: false },
          lang_gia: { voi: "A66", lang: 28, nhanh: 1, ba_chac: true, rulo: false, tren_xe: false }, lang_gia_xe: { voi: "A66", lang: 28, nhanh: 1, ba_chac: false, rulo: false, tren_xe: true, t_trien_khai: 0.5 }, bot: { voi: "A66", lang: "bot", nhanh: 1, ba_chac: true, rulo: false, tren_xe: false }, rulo: { voi: "B51", lang: 13, nhanh: 1, rulo: true, tren_xe: false },
          "2b": { voi: "A66", lang: 13, nhanh: 2, voi_nhanh: "B51", n_nhanh: 2, rulo: false, tren_xe: false }, a_2b: { voi: "A66", lang: 19, nhanh: 3, voi_nhanh: "B51", n_nhanh: 2, rulo: false, tren_xe: false }, "2a": { voi: "A66", lang: 19, nhanh: 1, ba_chac: true, rulo: false, tren_xe: false } };
        if (g && DAT[v]) tt.forEach(t => Object.assign(t, DAT[v]));
        if (v === "2a" && tt.length < 2 && g) { const c = JSON.parse(JSON.stringify(g)); c.id = dem++; c.tu_dong = false; c.diem = c.diem.map((p, i) => i === 0 ? p : diem(p[0], p[1], 3, huong(g.diem[0], g.diem[g.diem.length - 1]) + 90)); S.tuyen.push(c); nhac("Bài 2 lăng A cần 2 đường vòi: đã thêm đường thứ 2 cạnh đường 1, kéo đầu lăng để dời.", 5000); }
        if (!g) nhac("⚠ Xe chưa có đường vòi: kéo vòi hoặc bấm ▶ để máy tự kéo.", 4000);
      }
      doi(); return;
    }
    if (e.target.closest(".dong-the")) { S.chon = null; chonNhieu = []; veNen(); ve(); return; }
    if (a.keoVoi) batDauVe(S.xe.find(v => v.id === +a.keoVoi));
    if (a.keoVoiXuong) {
      const x = S.xe.find(v => v.id === +a.keoVoiXuong);
      const dsX = (S.thiet_bi || []).filter(t => (t.nhom || "thiet_bi") === "xe" && laXuong(t));
      if (x && dsX.length) {
        const xGan = dsX.slice().sort((u, v) => kc([x.lat, x.lng], [u.lat, u.lng]) - kc([x.lat, x.lng], [v.lat, v.lng]))[0];
        noiVoiRaXuong(x, xGan);
      }
      return;
    }
    if (a.tuDoLai) { const x = S.xe.find(v => v.id === +a.tuDoLai); x.tu_dong = true; bayXe(); doi(); }
    if (a.tTuDong) { const x = S.xe.find(v => v.id === +a.tTuDong); x.t_tay = false; bayXe(); doi(); }
    if (a.chonTuyen) { e.preventDefault(); chonMon("tuyen", +a.chonTuyen, true); }
    if (a.chonCn) { e.preventDefault(); chonMon("cuu_nan", +a.chonCn, true); }
    if (a.cuuNan) { datCheDo("nan_nhan:" + a.cuuNan); nhac("Bấm vào chỗ nạn nhân."); }
    if (a.hoiDuong) { e.stopPropagation(); const [lo, id_] = a.hoiDuong.split(":"); const obj = lo === "xe" ? S.xe.find(v => v.id === +id_) : (S.thiet_bi || []).find(v => v.id === +id_); if (obj) hoiDuongVaoBiChan(obj, lo); return; }
    if (a.giaoTo) { e.stopPropagation(); const [lo, id_] = a.giaoTo.split(":"); moChonViecBanDo(lo, +id_, "to", e); return; }
    if (a.tbGiaoMenu) { e.stopPropagation(); const [id_, so_] = a.tbGiaoMenu.split(":"); moChonViecBanDo("tb", +id_, +so_, e); return; }
    if (a.xoaChiDinh) {
      const [lo, id_, so_] = a.xoaChiDinh.split(":");
      const obj = lo === "xe" ? S.xe.find(v => v.id === +id_) : (S.thiet_bi || []).find(v => v.id === +id_);
      if (obj && obj.chi_dinh) { delete obj.chi_dinh[so_]; doi(); }
      return;
    }
    if (a.giaoMenu) { e.stopPropagation(); const k = +a.giaoMenu; moChonViecBanDo("xe", Math.floor(k / 100), k % 100, e); return; }
    if (a.datTb) { tbTheoXe = +a.xeTb; tbTheoKho = null; datCheDo("tb:" + a.datTb); nhac("Bấm chỗ đặt thiết bị lấy từ xe."); }
    if (a.datTbKho) { tbTheoKho = +a.khoTb; tbTheoXe = null; datCheDo("tb:" + a.datTbKho); nhac("Bấm chỗ đặt thiết bị lấy từ kho."); }
    if (a.tbDoi) {
      const [xid, ma, d] = a.tbDoi.split(":");
      const x = S.xe.find(v => v.id === +xid);
      if (x) { const tb = trangBiXe(x); tb[ma] = Math.max(0, (+tb[ma] || 0) + (+d)); doi(); }
    }
    if (a.khoDoi) {
      const [kid, ma, d] = a.khoDoi.split(":");
      const k = (S.kho || []).find(v => v.id === +kid);
      if (k) { const tb = trangBiKho(k); tb[ma] = Math.max(0, (+tb[ma] || 0) + (+d)); doi(); }
    }
  });
  function suaO(el) {
    const gt = el.type === "checkbox" ? el.checked : el.value;
    if (el.dataset.tenXe) {
      const [loai, id] = el.dataset.tenXe.split(":");
      const x = (loai === "xe" ? S.xe : S.thiet_bi).find(t => String(t.id) === id);
      if (x) {
        const ten = String(gt).trim().slice(0, 60);
        if (ten) x.ten_rieng = ten;
        else delete x.ten_rieng;
        doi();
      }
      return;
    }
    let bay = false;
    if (el.dataset.k) { const [, k] = el.dataset.k.split("."); S.chay[k] = gt; }
    else if (el.dataset.vung) S.vung[el.dataset.vung] = gt;
    else if (el.dataset.cthem) { const c = S.chay_them.find(v => v.id === +el.dataset.cthem); if (c) c[el.dataset.f] = +gt; }
    else if (el.dataset.cong) { const cg = S.cong.find(c => c.id === +el.dataset.cong); if (cg) { cg[el.dataset.f] = el.dataset.f === "rong" ? Math.max(0.8, +gt || H_CONG) : (el.dataset.f === "bi_khoa" ? !!gt : gt); if (el.dataset.f === "bi_khoa" && !cg.bi_khoa) { cg.xu_ly = null; S.viec_giao = (S.viec_giao || []).filter(g => !(g.loai_viec === "cong_khoa" && String(g.viec_id) === String(cg.id))); } if (el.dataset.f === "rong" || el.dataset.f === "bi_khoa") bay = true; } }
    else if (el.dataset.kho) { const k = (S.kho || []).find(c => c.id === +el.dataset.kho); if (k) k[el.dataset.f] = el.type === "number" ? +gt : gt; }
    else if (el.dataset.tb) { const tb_ = S.thiet_bi.find(c => c.id === +el.dataset.tb); tb_[el.dataset.f] = +gt;
      if (el.dataset.f === "suc_cho" && tb_.ma === "xe_cho_quan") { tb_.suc_cho = sucChoXeKhac(tb_); tb_.kip = kipXeKhac(tb_).length; }
      if (el.dataset.f === "huong") tb_.huong_tay = true; if (el.dataset.f === "goc_can" || el.dataset.f === "vuon_m") tb_.can_tay = true; }
    else if (el.dataset.tbChk) S.thiet_bi.find(c => c.id === +el.dataset.tbChk)[el.dataset.f] = !!el.checked;
    else if (el.dataset.tbTxt) { const tb_ = S.thiet_bi.find(c => c.id === +el.dataset.tbTxt); if (tb_) { tb_[el.dataset.f] = gt; if (el.dataset.f === "nhiem_vu") tb_.nv_tay = !!gt; } }
    else if (el.dataset.tbKipViec) { const [tid, soK] = el.dataset.tbKipViec.split(":"); const tb_ = S.thiet_bi.find(c => c.id === +tid); if (tb_) { tb_.giao_kip = tb_.giao_kip || {}; tb_.giao_kip[+soK] = gt; } }
    else if (el.dataset.giao) {
      const x = S.xe.find(v => v.id === +el.dataset.giao), so = +el.dataset.so;
      x.giao = x.giao || {}; if (gt) x.giao[so] = gt; else delete x.giao[so];
      if (gt === "cuu_nan") { let c = S.cuu_nan.find(v => v.xe === x.id); if (!c) { nhac("Đặt nạn nhân trước: bấm “＋ Cứu nạn”.", 4000); } else if (!c.nguoi.map(Number).includes(so)) c.nguoi.push(so); }
      else S.cuu_nan.forEach(c => { if (c.xe === x.id) c.nguoi = c.nguoi.map(Number).filter(v => v !== so); });
    }
    else if (el.dataset.thuyen) {
      const th = (S.thuyen || []).find(v => String(v.id) === String(el.dataset.thuyen));
      if (th) {
        th[el.dataset.f] = el.dataset.f === "huong" ? (+gt || 0) : gt;
        if (S.chay && String(S.chay.thuyen_id) === String(th.id)) { if (el.dataset.f === "co") S.chay.co_thuyen = gt; if (el.dataset.f === "huong") S.chay.huong = +gt || 0; }
      }
    }
    else if (el.dataset.ntThay) {
      const nt = (S.nuoc_tay || []).find(v => String(v.id) === String(el.dataset.ntThay));
      if (nt) nt.thay_osm = !!el.checked;
    }
    else if (el.dataset.cv) {
      const cv = (S.chay_vung || []).find(v => String(v.id) === String(el.dataset.cv));
      if (cv) cv[el.dataset.f] = el.dataset.f === "loai" ? gt : Math.max(0, +gt || 0);
    }
    else if (el.dataset.db) {
      const db = (S.duong_bang || []).find(v => String(v.id) === String(el.dataset.db));
      if (db) db[el.dataset.f] = Math.max(4, Math.min(30, +gt || 10));
    }
    else if (el.dataset.dbCosan) {
      const db = (S.duong_bang || []).find(v => String(v.id) === String(el.dataset.dbCosan));
      if (db) db.co_san = !!el.checked;
    }
    else if (el.dataset.dt) {
      const dt = (S.duong_tay || []).find(v => String(v.id) === String(el.dataset.dt));
      if (dt) {
        if (el.dataset.f === "rong_m") { dt.rong_m = Math.max(1.5, Math.min(20, +gt || 6)); G = null; veNen(); bay = true; }
        else dt[el.dataset.f] = gt;
      }
    }
    else if (el.dataset.cnBuoc) {
      buocDichNhom = Math.max(1, +gt || 3);
      veThe(); return;
    }
    else if (el.dataset.dc) {
      S.dong_chay = Object.assign({ v_ms: 0, huong: 90, nhiet_do_c: 24, sau_m: 1.5 }, S.dong_chay || {});
      S.dong_chay[el.dataset.dc] = Math.max(el.dataset.dc === "nhiet_do_c" ? -2 : 0, +gt || 0);
    }
    else if (el.dataset.cn) {
      const c = S.cuu_nan.find(v => v.id === +el.dataset.cn);
      if (el.dataset.so) { const so = +el.dataset.so; c.nguoi = c.nguoi.map(Number).filter(v => v !== so); if (el.checked) c.nguoi.push(so); }
      else if (el.dataset.f === "tb_cuu") {
        c.tb_cuu = gt === "" ? null : +gt;
        if (c.tb_cuu != null) { c.xe = null; c.nguoi = []; }
      }
      else if (el.dataset.f === "xe") {
        c.xe = gt === "" ? null : +gt;
        c.tb_cuu = null;
        const xObj = c.xe != null ? S.xe.find(v => v.id === c.xe) : null;
        c.nguoi = xObj ? chonNguoiCuuNan(xObj, (CACH_CUU[c.cach] || CACH_CUU.khieng).can) : [];
      }
      else c[el.dataset.f] = gt;
    }
    else if (el.dataset.xe) {
      const x = S.xe.find(v => v.id === +el.dataset.xe), f = el.dataset.f;
      x[f] = gt;
      if (f === "t_den") x.t_tay = true;
      if (f === "mau") { veNen(); bay = true; }
    }
    else if (el.dataset.tuyen) {
      const t = S.tuyen.find(v => v.id === +el.dataset.tuyen);
      if (t) {
        t[el.dataset.f] = gt;
        if (el.dataset.f === "t_trien_khai") t.t_tk_tay = true;
        if (el.dataset.f === "nhanh") {
          if (+gt > 1) { khoiTaoNhanhTuyen(t); t.tu_dong = false; }
          else { delete t.nhanh_diem; }
        }
      }
    }
    else if (el.dataset.nguoi) { const n = S.nguoi.find(v => v.id === +el.dataset.nguoi); n[el.dataset.f] = el.dataset.f === "xe" ? (gt === "" ? null : +gt) : gt; }
    if (bay) bayXe();
    doi();
  }
  // JOB-SUA-10: Một hàm xóa duy nhất — mọi đường xóa (Delete/Backspace, 🗑, chuột phải, ✕ thẻ, ✕ #o-giao-ct, boViecCuaXe) đều đi qua đây & dùng chung lõi thuần N.xoaMonTrongTrangThai
  function xoaMon(loai, id, imLang) {
    const idStr = String(id);
    if (loai === "xe" && bomTuXe != null && String(bomTuXe) === idStr) bomTuXe = null;
    if (xeDangGiao && ((loai === "xe" && xeDangGiao.loai_xe === "xe" && String(xeDangGiao.xe_id) === idStr)
      || (loai === "tb" && xeDangGiao.loai_xe === "tb" && String(xeDangGiao.xe_id) === idStr)
      || (loai === "nguoi" && xeDangGiao.loai_xe === "cs" && String(xeDangGiao.xe_id) === idStr))) {
      thoatCheDoGiaoViec();
    }
    const kq = (N && typeof N.xoaMonTrongTrangThai === "function") ? N.xoaMonTrongTrangThai(S, loai, id) : { xoaThanhCong: false };
    if (loai === "vung") veVung();
    const popB4 = document.getElementById("the-nguoi-b4"); if (popB4) popB4.hidden = true;
    const popSG = document.getElementById("ct-sau-giao"); if (popSG) popSG.remove();
    if (imLang || (loai === "viec_giao" && !kq.xoaThanhCong)) return;
    if (loai === "nuoc_tay" || loai === "duong_tay") { G = null; veNen(); }
    if (["chay", "chay_them", "chay_vung", "duong_bang", "duong_tay", "xp", "cong", "xe", "tb", "vat_can", "cau_dao", "rao", "nuoc_tay", "cuu_nan", "viec_giao", "voi_tru", "voi_cap", "tuyen"].includes(loai)) bayXe();
    doi();
    veOGiaoChiTiet();
    if (loai === "viec_giao" && kq.thongBao) nhac(`Đã bỏ việc của ${tenNganXeViec(kq.thongBao.loai_xe, kq.thongBao.xe_id)}.`, 2500);
    else if (loai === "viec_cs") nhac("Đã bỏ việc PCCC cơ sở.", 2500);
    else if (loai === "voi_tru") nhac("Đã xóa vòi nối trụ nước.", 2500);
    else if (loai === "voi_cap") nhac("Đã xóa vòi cấp nước.", 2500);
  }
  const DEBUG_MO_COI = new URLSearchParams(location.search).get("debug") === "1";
  const kiemMoCoi = (st = S) => (N && typeof N.kiemMoCoi === "function") ? N.kiemMoCoi(st) : [];
  function nhanDoi(loai, id) {
    if (loai === "xe") { const x = S.xe.find(v => v.id === id); themXe(x.mau, x.id); return; }
    if (loai === "nguoi") { const n = S.nguoi.find(v => v.id === id), p = diem(n.lat, n.lng, 4, 90); const c = Object.assign({}, n, { id: dem++, lat: p[0], lng: p[1] }); S.nguoi.push(c); S.chon = { loai, id: c.id }; }
    if (loai === "tuyen") { const t = S.tuyen.find(v => v.id === id); const c = JSON.parse(JSON.stringify(t)); c.id = dem++; c.tu_dong = false; c.diem = c.diem.map((p, i) => i === 0 ? p : diem(p[0], p[1], 3, 90)); S.tuyen.push(c); S.chon = { loai, id: c.id }; }
    if (loai === "tb") { const t = S.thiet_bi.find(v => v.id === id), p = diem(t.lat, t.lng, 1, 90); const c = Object.assign({}, t, { id: dem++, lat: p[0], lng: p[1] }); S.thiet_bi.push(c); S.chon = { loai, id: c.id }; }
    if (loai === "cong") { const c = S.cong.find(v => v.id === id), p = diem(c.lat, c.lng, 6, 90); const n = { id: dem++, ten: "Cổng " + (S.cong.length + 1), lat: p[0], lng: p[1] }; S.cong.push(n); S.chon = { loai, id: n.id }; }
    doi();
  }

  // ---------------- menu phân cấp kiểu Google Docs (dùng chung cho thanh menu và chuột phải) ----------------
  // Người dùng chốt 28/11/2026: chia thư mục, menu xổ có menu con, không bày phẳng nút.
  // Mục: {t: tên, i: emoji, icon: tên PNG trong hinh/icon (nếu có), mon: chế độ đặt lên bản đồ, hd: hàm, con: [mục con],
  //       mo: true = mờ (chưa dùng được), phu: chú thích bên phải, tach: true = vạch ngăn}
  let HD = [], moMenuCC = null;
  const ic = (icon, emoji) => icon
    ? `<img class="ic" src="hinh/icon/${icon}.png" alt="" data-fb-span="${esc(emoji || "")}" data-fb-cls="ic">`
    : `<span class="ic">${emoji || ""}</span>`;
  function veMuc(ds) {
    return `<ul class="menu-pc">${ds.map(m => {
      if (m.tach) return '<li class="tach"></li>';
      const k = HD.push(m) - 1;
      const sau = m.con ? '<span class="mui">▸</span>' : (m.phu ? `<span class="phu">${esc(m.phu)}</span>` : "");
      return `<li data-hd="${k}" class="${m.mo ? "mo" : ""}${m.mon && cheDo === m.mon ? " dang" : ""}" title="${esc(m.tip || "")}">${ic(m.icon, m.i)}<span>${esc(m.t)}</span>${sau}${m.con ? veMuc(m.con) : ""}</li>`;
    }).join("")}</ul>`;
  }
  function chayMuc(k) {
    const m = HD[k]; if (!m || m.mo || m.con) return false;
    moMenuCC = null; $("#menu").hidden = true;
    if (m.mon) datCheDo(cheDo === m.mon ? "chon" : m.mon);
    if (m.hd) m.hd();
    veMenuCC();
    return true;
  }
  const monXe = x => ({ t: tenNgan(x), i: x.khieng_tay ? "⛽" : "🚒", mon: "xe:" + x.ma, phu: x.rong_mm ? `rộng ${fmt(x.rong_mm / 1000, 2)} m` : "", tip: x.ten + ". Bấm đúng chỗ xe đứng; xe có sẵn kíp người." });
  const monTb = (ma, i, nhom) => { nhom = nhom || "thiet_bi"; const d = window.HinhVe && HinhVe.DM[nhom][ma]; return d ? { t: d.ten, i, mon: "tb:" + (nhom === "thiet_bi" ? "" : nhom + "/") + ma, tip: d.uoc ? "Hình minh họa, chưa có số liệu tính" : "" } : { t: ma, i, mo: true }; };
  const dauTick = ok => ok ? "✓" : "";
  function cayMenu() {
    if (S.buoc === 2) return [
      { t: "Đặt", i: "📍", icon: "dat_chay", con: [
        { t: S.chay ? "Dời điểm cháy" : "Điểm cháy", i: "🔥", icon: "dat_chay", mon: "chay" },
        { t: "Cổng vào khu vực", i: "🚪", icon: "dat_cong", mon: "cong", tip: "Cửa vào nhà làm sau" },
        { t: S.xuat_phat ? "Dời hướng xe vào" : "Hướng xe vào", i: "🚩", icon: "huong_xe_vao", mon: "xp" },
      ] },
      { t: "Đám cháy", i: "🔥", icon: "buoc_dam_chay", con: S.chay ? [
        { t: "Loại cơ sở", i: "🏢", con: D.co_so.map(c => ({ t: c.ten, i: dauTick(S.chay.co_so === c.ma), hd: () => { S.chay.co_so = c.ma; doi(); } })) },
        { t: "Hình dạng", i: "◔", con: [[360, "Tròn (giữa nhà)"], [180, "Nửa tròn (sát tường)"], [90, "Góc 90° (góc nhà)"]].map(([g, t]) => ({ t, i: dauTick(+S.chay.goc === g), hd: () => { S.chay.goc = g; doi(); } })) },
        { tach: true },
        { t: "Thông số đám cháy…", i: "⚙", icon: "thong_so", hd: () => chonMon("chay", 0) },
      ] : [{ t: "Chưa có đám cháy: Đặt ▸ Điểm cháy", i: "", mo: true }] },
      { t: "Tiếp", i: "▶", con: [{ t: "Sang bước 3: lực lượng", i: "▶", icon: "buoc_luc_luong", mo: !S.chay, hd: () => sangBuoc(3) }] },
    ];
    if (S.buoc === 3) return [
      { t: "Xe khác", i: "🚑", icon: "xe", con: [
        { t: "Xe thang, xe cứu nạn (chỉ hình)", i: "🪜", con: [monTb("xe_thang", "🪜", "xe"), monTb("xe_cnch", "🛠", "xe")] },
        { t: "Xe hỗ trợ (chỉ hình, chưa tính)", i: "🚑", con: [["xe_chi_huy", "🚙"], ["xe_cuu_thuong", "🚑"], ["xe_cho_nuoc", "🚛"], ["xe_cho_quan", "🚚"], ["xe_tram_bom", "🚒"], ["xe_chieu_sang", "💡"], ["xe_hut_khoi", "🌀"]].map(([m, i]) => monTb(m, i, "xe")) },
        { t: "Ngoài ngành (chỉ hình)", i: "🚓", con: [["xe_csgt", "🚓"], ["mo_to_csgt", "🏍"], ["xe_dien_luc", "⚡"], ["xe_cau", "🏗"], ["xe_xuc", "🚜"]].map(([m, i]) => monTb(m, i, "xe")) },
      ] },
      { t: "Phối hợp", i: "🤝", icon: "chi_huy", con: [
        { t: "Trong ngành", i: "👥", con: [{ t: "Tổ trinh sát (thêm)", i: "🔦", mon: "nguoi:trinh_sat" }, { t: "Tiểu đội (thêm)", i: "👥", mon: "nguoi:tieu_doi" }, monTb("canh_gioi", "✋", "nguoi")] },
        { t: "Lực lượng khác", i: "🤝", con: [monTb("y_te", "🩺", "nguoi"), monTb("csgt", "👮", "nguoi"), monTb("dien_luc", "⚡", "nguoi"), monTb("dan_phong", "🧑", "nguoi"), monTb("bien_phong", "🪖", "nguoi"), monTb("kiem_lam", "🌲", "nguoi")] },
      ] },
      { t: "Thiết bị", i: "🧰", con: [
        { t: "Chữa cháy", i: "💧", con: [monTb("lang_b", "🔫"), monTb("lang_a", "🔫"), monTb("chac_ba", "Y"), monTb("cuon_voi", "◎"), monTb("tru_nuoc", "🚰"), { tach: true }, monTb("binh_bot", "🧯"), monTb("binh_co2", "🧯"), monTb("may_bom_noi", "⛽"), monTb("gio_loc", "◍"), monTb("ong_hut", "━")] },
        { t: "Khói, chiếu sáng", i: "💡", con: [monTb("quat_hut_khoi", "🌀"), monTb("den_chieu_sang", "💡")] },
        { t: "Cảnh giới", i: "🚧", con: [monTb("coc_canh_gioi", "🔺"), monTb("day_canh_gioi", "▬")] },
        { t: "Cứu nạn", i: "🛟", con: [monTb("dem_hoi", "🟨"), monTb("thang_3", "🪜"), monTb("cang", "🛏"), monTb("day_cuu_nan", "➰"), { tach: true }, monTb("may_cua_xich", "🪚"), monTb("may_cat_dia", "⚙"), monTb("kim_cat_thuy_luc", "✂"), monTb("kich_thuy_luc", "↔")] },
      ] },
      { t: "Cứu nạn", i: "🚑", icon: "cuu_nan", con: S.xe.length
        ? [{ t: "Đặt nạn nhân, chọn người của xe", i: "🚑", con: S.xe.map((x, i) => ({ t: `Xe ${i + 1}: ${tenNgan(mauXe(x.mau))}`, i: "🚒", hd: () => { datCheDo("nan_nhan:" + x.id); nhac("Bấm vào chỗ nạn nhân."); } })) }]
        : [{ t: "Đặt xe trước (Xe ▸)", i: "", mo: true }] },
      { t: "Chạy", i: "▶", icon: "tha_auto", con: [
        { t: "Thả auto", i: "▶", icon: "tha_auto", mo: !S.xe.length, phu: "tự kéo vòi, chạy cảnh", hd: thaAuto },
        { t: "Sang bước 4 (không tự kéo vòi)", i: "⏭", mo: !S.xe.length, hd: () => sangBuoc(4) },
      ] },
    ];
    if (S.buoc === 4) return []; // JOB-SUA-11 (Phần A): Bước 4 đã có thanh dưới + thanh bên đủ điều khiển, bỏ menu trùng
    return [];
  }
  // Thanh trên (JOB-SUA-13 Đợt 3): đổi theo ngữ cảnh từng bước — B1–2: Chọn/Undo/Redo/…; B3: thêm Kéo vòi; B4: ẩn cả thanh (chỉ hiện Undo/Redo khi bật Chỉnh chỗ đứng)
  function veMenuCC() {
    HD = [];
    const el = $("#menu-cc"); if (!el) return;
    const cc = (k, icon, emoji, tip, dang, mo) => `<button class="cc${dang ? " dang" : ""}" data-cong-cu="${k}" title="${tip}"${mo ? " disabled" : ""}>${ic(icon, emoji)}</button>`;
    const uiIc = ten => `<img class="ui-ic" src="hinh/ui/${ten}.svg?v=0422y" alt="">`;
    if (S.buoc === 4) {
      if (!S.lop.keo_nguoi) { el.hidden = true; el.innerHTML = ""; return; }
      el.hidden = false;
      if (S.chon) { S.chon = null; const theEl = $("#the"); if (theEl) theEl.hidden = true; }
      el.innerHTML = cc("undo", null, uiIc("hoan_tac"), "Hoàn tác (Ctrl+Z)", false, !lichSu.truoc.length)
        + cc("redo", null, uiIc("lam_lai"), "Làm lại (Ctrl+Y)", false, !lichSu.sau.length);
      return;
    }
    el.hidden = false;
    el.innerHTML = cc("chon", null, uiIc("chon"), "Chọn, kéo món (Esc)", cheDo === "chon")
      + cc("chon_nhieu", null, uiIc("chon_nhieu"), "Chọn nhiều & gom nhóm (kéo khung hoặc Shift+Click)", cheDo === "chon_nhieu")
      + cc("chinh_voi", null, uiIc("chinh_voi"), "Chỉnh đường vòi & ba chạc (ưu tiên vòi)", cheDo === "chinh_voi")
      + `<span class="vach"></span>`
      + cc("undo", null, uiIc("hoan_tac"), "Hoàn tác (Ctrl+Z)", false, !lichSu.truoc.length)
      + cc("redo", null, uiIc("lam_lai"), "Làm lại (Ctrl+Y)", false, !lichSu.sau.length)
      + `<span class="vach"></span>`
      + cc("xoa", null, uiIc("xoa"), "Xóa món đang chọn (Delete)", false, !S.chon && !chonNhieu.length);
  }
  $("#menu-cc").addEventListener("click", e => {
    const li = e.target.closest("li[data-hd]");
    if (li) { e.stopPropagation(); chayMuc(+li.dataset.hd); return; }
    const b = e.target.closest("[data-cong-cu]");
    if (b) {
      const k = b.dataset.congCu;
      if (k === "chon") { // 0427cl20 (ní: "bấm lại chuột thì về lại trạng thái ban đầu"): bỏ chọn, đóng thẻ, thoát giao việc
        if ((trangThaiBangTruocGiao || document.body.classList.contains("dang-giao-viec"))) thoatCheDoGiaoViec();
        chonNhieu = []; viecDangChon = null; xeDangGiao = null; S.chon = null; $("#hoi").hidden = true; datCheDo("chon"); doi(); }
      else if (k === "chon_nhieu") datCheDo(cheDo === "chon_nhieu" ? "chon" : "chon_nhieu");
      else if (k === "chinh_voi") datCheDo(cheDo === "chinh_voi" ? "chon" : "chinh_voi");
      else if (k === "voi") { // đang chọn xe (hoặc xe bồn) thì kéo luôn từ xe đó
        const c = S.chon, x = c && c.loai === "xe" && S.xe.find(v => v.id === c.id), t = c && c.loai === "tb" && S.thiet_bi.find(v => v.id === c.id);
        if (x) batDauVe(x); else if (laXeBon(t)) batDauVeBon(t);
        else { datCheDo("voi"); nhac("Bấm vào xe chữa cháy (hoặc xe bồn) để kéo vòi từ xe đó. Xe hỗ trợ khác không kéo vòi.", 5000); }
      }
      else if (k === "undo") hoanTac(-1);
      else if (k === "redo") hoanTac(1);
      else if (k === "xoa") {
        if (S.chon) xoaMon(S.chon.loai, S.chon.id);
        else if (chonNhieu.length) {
          const dsXoa = chonNhieu.slice(); chonNhieu = [];
          let doiG = false;
          dsXoa.forEach(it => { if (it.loai === "duong_tay" || it.loai === "nuoc_tay") doiG = true; xoaMon(it.loai, it.id, true); });
          if (doiG) { G = null; veNen(); }
          bayXe(); doi(); veOGiaoChiTiet();
        }
        else nhac("Bấm chọn 1 món trên bản đồ (xe, vòi, vòi trụ, nạn nhân, vật cản…) rồi bấm 🗑 hoặc Delete để xóa.", 3500);
      }
      veMenuCC(); return;
    }
    const muc = e.target.closest(".muc");
    if (muc) { const k = +muc.dataset.muc; moMenuCC = moMenuCC === k ? null : k; veMenuCC(); }
  });
  $("#menu-cc").addEventListener("mouseover", e => { // đang mở một mục thì rê sang mục khác mở luôn, như Google Docs
    const muc = e.target.closest(".muc"); if (!muc || moMenuCC == null) return;
    const k = +muc.dataset.muc; if (k !== moMenuCC) { moMenuCC = k; veMenuCC(); }
  });

  // ---------------- hỏi nhanh ngay chỗ vừa bấm / vừa thả (người dùng chốt 28/11: "bấm xong rồi có chọn option") ----------------
  // nhom: [{k, t, mac, o: [{v, t, i, img, phu, mo}]}]; 1 nhóm thì bấm là xong, nhiều nhóm thì có nút Xong.
  function evTu(p) { const r = map.getContainer().getBoundingClientRect(), q = map.latLngToContainerPoint(p); return { clientX: r.left + q.x, clientY: r.top + q.y }; }
  // 0427cl16 (ní: "bấm là hỏi nhé"): nối vòi A giữa bơm khiêng tay và xe chữa cháy -> hỏi chiều nước chảy
  function hoiChieuKT(bom, xeD, ev, sau) {
    const tenX = "Xe " + (S.xe.indexOf(xeD) + 1);
    const xeCap = xeCapBomKT(bom) === xeD, bomCap = String(xeD.nguon) === String(bom.id);
    const o = [
      { v: "xe_bom", i: "🚒", t: `${tenX} cấp nước cho bơm`, phu: "xe đẩy vòi A từ téc sang bơm khiêng tay" + (xeCap ? " ✓" : "") },
      { v: "bom_xe", i: "⛽", t: `Bơm tiếp nước lên ${tenX}`, phu: "bơm hút nguồn, đẩy vòi A lên xe" + (bomCap ? " ✓" : "") },
    ];
    if (xeCap || bomCap) o.push({ v: "ngat", i: "✕", t: "Ngắt vòi A", do: true });
    hoiNhanh(ev && ev.clientX != null ? ev : { clientX: innerWidth / 2, clientY: innerHeight / 2 }, `Nối vòi A: Bơm khiêng tay ↔ ${tenX}`, [{ k: "c", mac: xeCap ? "xe_bom" : bomCap ? "bom_xe" : null, o }], ch => {
      const c = ch.c, d = fmt(kc([bom.lat, bom.lng], [xeD.lat, xeD.lng]), 0);
      if (c === "xe_bom") {
        if (bomCap) xeD.nguon = "tec";
        bom.nguon = String(xeD.id); bom.tru_id = null;
        nhac(`💧 ${tenX} → đẩy vòi A cấp nước cho Bơm khiêng tay (${d} m)!`, 4000);
      } else if (c === "bom_xe") {
        if (xeCap) bom.nguon = "";
        xeD.nguon = String(bom.id); xeD.tru_id = null;
        nhac(`💧 Bơm khiêng tay → đẩy vòi A tiếp nước cho ${tenX} (${d} m)!`, 4000);
      } else if (c === "ngat") {
        if (xeCap) bom.nguon = "";
        if (bomCap) xeD.nguon = "tec";
        nhac(`Đã ngắt vòi A giữa Bơm khiêng tay và ${tenX}.`, 3500);
      } else return;
      bayXe(); doi(); if (sau) sau();
    });
  }
  // 0427cl25 (ní: "bơm tay cũng 2 chiều… chiều từ dưới lên là nhiều"): bơm khiêng tay ↔ xe bồn chọn được cả 2 chiều
  // - bơm hút nguồn đẩy vòi A lên xe bồn: bon.bom_kt_id = bom.id
  // - xe bồn cấp nước cho bơm: bon.cap_cho có "xe:"+bom.id, bom.nguon = "bon:"+bon.id
  function hoiChieuKTBon(bom, bon, ev) {
    const tenB = tenNganXeViec("tb", bon.id), keyB = "xe:" + bom.id, maN = (bon.ma === "xe_tram_bom" ? "tram:" : "bon:") + bon.id;
    const bomLen = bon.bom_kt_id === bom.id, bonCap = Array.isArray(bon.cap_cho) && bon.cap_cho.includes(keyB);
    const o = [
      { v: "bom_bon", i: "⛽", t: `Bơm tiếp nước lên ${tenB}`, phu: "bơm hút ao/hồ, đẩy vòi A lên xe bồn" + (bomLen ? " ✓" : "") },
      { v: "bon_bom", i: "💧", t: `${tenB} cấp nước cho bơm`, phu: "xe bồn đẩy vòi A từ téc sang bơm khiêng tay" + (bonCap ? " ✓" : "") },
    ];
    if (bomLen || bonCap) o.push({ v: "ngat", i: "✕", t: "Ngắt vòi A", do: true });
    const boCap = () => { if (Array.isArray(bon.cap_cho)) bon.cap_cho = bon.cap_cho.filter(k => k !== keyB); bon.cap_cho_tay = true; if (bom.nguon === maN) bom.nguon = ""; };
    hoiNhanh(ev && ev.clientX != null ? ev : { clientX: innerWidth / 2, clientY: innerHeight / 2 }, `Nối vòi A: Bơm khiêng tay ↔ ${tenB}`, [{ k: "c", mac: bonCap ? "bon_bom" : "bom_bon", o }], ch => {
      const c = ch.c, d = fmt(kc([bom.lat, bom.lng], [bon.lat, bon.lng]), 0);
      if (c === "bom_bon") {
        boCap(); bon.bom_kt_id = bom.id;
        nhac(`💧 Bơm khiêng tay → đẩy vòi A tiếp nước lên ${tenB} (${d} m)!`, 4000);
      } else if (c === "bon_bom") {
        if (bon.bom_kt_id === bom.id) bon.bom_kt_id = null;
        if (!Array.isArray(bon.cap_cho)) bon.cap_cho = dsVoiCapXeBon(bon).map(q => q.key).filter(Boolean);
        if (!bon.cap_cho.includes(keyB)) bon.cap_cho.push(keyB);
        bon.cap_cho_tay = true; bom.nguon = maN; bom.tru_id = null;
        nhac(`💧 ${tenB} → đẩy vòi A cấp nước cho Bơm khiêng tay (${d} m)!`, 4000);
      } else if (c === "ngat") {
        boCap(); if (bon.bom_kt_id === bom.id) bon.bom_kt_id = null;
        nhac(`Đã ngắt vòi A giữa Bơm khiêng tay và ${tenB}.`, 3500);
      } else return;
      bayXe(); doi();
    });
  }
  function hoiNhanh(ev, tieuDe, nhom, xong) {
    const el = $("#hoi"), r = (el.parentElement || $("#canh")).getBoundingClientRect(), chon_ = {}; // 04/12 Claude: #hoi nằm trong #vung-map
    nhom.forEach(g => { if (g.mac != null) chon_[g.k] = String(g.mac); });
    const ve_ = () => {
      el.innerHTML = `<div class="hoi-dau"><b>${tieuDe}</b><button data-hoi-dong title="Đóng (Esc)">✕</button></div>` + nhom.map(g => `<div class="hoi-nhom">${g.t ? `<small>${g.t}</small>` : ""}<div class="hoi-o">${g.o.map(o =>
        `<button class="${chon_[g.k] === String(o.v) ? "dang" : ""}${o.do ? " do" : ""}" data-hoi-k="${g.k}" data-hoi-v="${esc(String(o.v))}" ${o.mo ? "disabled" : ""} title="${esc(o.tip || o.phu || o.t)}">${o.img ? `<img src="${o.img}" alt="" data-fb-span="${esc(o.i || "•")}" data-fb-cls="hoi-i">` : `<span class="hoi-i">${o.i || ""}</span>`}<b>${esc(o.t)}</b>${o.phu ? `<em>${esc(o.phu)}</em>` : ""}</button>`).join("")}</div></div>`).join("")
        + (nhom.length > 1 ? `<div class="hoi-cuoi"><button class="chinh" data-hoi-ok>Xong</button></div>` : "");
    };
    ve_(); el.hidden = false; $("#the").hidden = true; // bong bóng mở thì thẻ đóng, không chồng nhau
    const dat = () => { el.style.maxHeight = (r.height - 90) + "px"; el.style.left = Math.max(8, Math.min(ev.clientX - r.left + 14, r.width - el.offsetWidth - 64)) + "px"; el.style.top = Math.max(8, Math.min(ev.clientY - r.top - 20, r.height - el.offsetHeight - 80)) + "px"; };
    dat();
    el.onclick = e => {
      e.stopPropagation();
      const b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-hoi-dong")) { el.hidden = true; return; }
      if (b.hasAttribute("data-hoi-ok")) { el.hidden = true; xong(chon_); return; }
      chon_[b.dataset.hoiK] = b.dataset.hoiV;
      if (nhom.length === 1) { el.hidden = true; xong(chon_); return; }
      ve_();
    };
  }
  document.addEventListener("mousedown", e => { if (!$("#hoi").hidden && !e.target.closest("#hoi")) $("#hoi").hidden = true; }, true);
  document.addEventListener("keydown", e => { if (e.key === "Escape") $("#hoi").hidden = true; });
  // xe kéo được vòi: xe chữa cháy, máy bơm (S.xe) và xe bồn chở nước (cấp nước cho xe chữa cháy)
  const laXeBon = t => t && (t.nhom || "thiet_bi") === "xe" && (t.ma === "xe_cho_nuoc" || t.ma === "xe_tram_bom");
  const V_BON = 10000; // lít, dung tích xe bồn mặc định — giả định, sửa ở thẻ xe bồn
  const KC_NOI_BON = 80; // m: xe bồn tự nối xe chữa cháy gần nhất trong 80 m (≈ 4 cuộn A) — giả định
  function noiBon(t, xChon, imLang) { // nối vòi cấp nước từ xe bồn tới xe chữa cháy (chỉ định đích danh qua t.cap_cho, không cấp tràn lan)
    if (t.cap_cho_tay && !xChon) return Array.isArray(t.cap_cho) && t.cap_cho.length > 0;
    const p = [t.lat, t.lng];
    const x = xChon || S.xe.filter(v => !String(v.nguon).startsWith("bon:") || v.nguon === "bon:" + t.id).sort((a, b) => kc(p, [a.lat, a.lng]) - kc(p, [b.lat, b.lng]))[0];
    if (!x || (!xChon && kc(p, [x.lat, x.lng]) > KC_NOI_BON)) { if (!imLang) nhac(`Kéo xe bồn tới gần xe chữa cháy (≤ ${KC_NOI_BON} m) hoặc bấm chọn xe cần cấp trong thẻ xe bồn.`, 4000); return false; }
    if (!Array.isArray(t.cap_cho)) t.cap_cho = [];
    const key = "xe:" + x.id;
    if (!t.cap_cho.includes(key)) {
      if (!t.cap_cho_tay) {
        S.xe.forEach(v => { if (v !== x && v.nguon === "bon:" + t.id) v.nguon = "tec"; });
        t.cap_cho = [key];
      } else t.cap_cho.push(key);
    }
    x.nguon = (t.ma === "xe_tram_bom" ? "tram:" : "bon:") + t.id;
    const R = DD ? duongBo(p, [x.lat, x.lng]) : null; t.voi_cap = R && R.length >= 2 ? R : [p, [x.lat, x.lng]];
    if (!imLang) nhac(`Xe bồn nối vòi cấp nước cho xe ${S.xe.indexOf(x) + 1} (${fmt(dai(t.voi_cap), 0)} m).`, 4000);
    return true;
  }
  function hanhDongXe(loai, id, ev) { // bong bóng thao tác khi bấm vào xe trên bản đồ
    if (cheDo !== "chon") return;
    if (loai === "xe") {
      const x = S.xe.find(v => v.id === id); if (!x) return; const m = mauXe(x.mau), so = S.xe.indexOf(x) + 1;
      hoiNhanh(ev, `${m.khieng_tay ? "⛽" : "🚒"} Xe ${so}: ${esc(tenNgan(m))}`, [{ k: "lam", o: [
        { v: "doihinh", t: "Đội hình", img: "hinh/o/chien_si.png", i: "👥", phu: "máy tự bày ba chạc, vòi, lăng, người" },
        ...(!m.khieng_tay ? [{ v: "maybom", t: "Hạ máy bơm", img: "hinh/o/may_bom.png", i: "⛽", phu: "bơm khiêng tay trên xe, đặt ở nguồn nước" }] : []),
        { v: "voi", t: "Kéo vòi", img: "hinh/icon/keo_voi.png", phu: "bấm từng điểm tới chỗ lăng" },
        { v: "cuu", t: "Cứu nạn", img: "hinh/o/cuu_nan.png", i: "🚑", phu: "thả nạn nhân, người xe này đi cứu" },
        { v: "chitiet", t: "Chi tiết", img: "hinh/icon/thong_so.png", phu: "nước, đội hình, người, thiết bị" },
        ...(!x.tu_dong && !m.khieng_tay ? [{ v: "tudo", t: "Tự đỗ", img: "hinh/icon/tu_do.png", phu: "máy gợi ý chỗ đỗ" }] : []),
        { v: "xoa", t: "Xóa", img: "hinh/icon/xoa.png", do: true },
      ] }], c => {
        if (c.lam === "doihinh") hoiDoiHinh(x, ev);
        else if (c.lam === "maybom") {
          if (S.xe.some(v => v.thuoc_xe === x.id)) return nhac(`Xe ${so} đã hạ máy bơm rồi (mỗi xe 1 máy, giả định).`, 4000);
          const mb = D.xe.find(v => v.khieng_tay); if (!mb) return; bomTuXe = x.id; datCheDo("xe:" + mb.ma); nhac("Bấm chỗ đặt máy bơm (sát nguồn nước: ao, hồ, bể, trụ).", 5000);
        }
        else if (c.lam === "voi") batDauVe(x);
        else if (c.lam === "cuu") { datCheDo("nan_nhan:" + x.id); nhac("Bấm vào chỗ nạn nhân."); }
        else if (c.lam === "chitiet") chonMon("xe", x.id);
        else if (c.lam === "tudo") { x.tu_dong = true; bayXe(); doi(); }
        else if (c.lam === "xoa") xoaMon("xe", x.id);
      });
    } else if (loai === "tb") {
      const t = S.thiet_bi.find(v => v.id === id); if (!t || (t.nhom || "thiet_bi") !== "xe") return;
      const d = window.HinhVe && HinhVe.DM.xe[t.ma];
      hoiNhanh(ev, esc(d ? d.ten : "Xe"), [{ k: "lam", o: [
        ...(laXeBon(t) ? [{ v: "cap", t: "Cấp nước cho xe…", img: "hinh/icon/keo_voi.png", phu: "chọn xe, máy tự nối vòi" }] : []),
        { v: "chitiet", t: "Chi tiết", img: "hinh/icon/thong_so.png" }, { v: "xoay", t: "Xoay 90°", i: "⟳" }, { v: "xoa", t: "Xóa", img: "hinh/icon/xoa.png", do: true },
      ] }], c => {
        if (c.lam === "cap") hoiNhanh(ev, "💧 Xe bồn cấp nước cho xe nào?", [{ k: "x", o: S.xe.map((v, i) => ({ v: v.id, t: "Xe " + (i + 1), img: `hinh/o/${v.mau}.png`, phu: `cách ${fmt(kc([t.lat, t.lng], [v.lat, v.lng]), 0)} m` })) }], cc => { noiBon(t, S.xe.find(v => v.id === +cc.x)); doi(); });
        else if (c.lam === "chitiet") chonMon("tb", t.id);
        else if (c.lam === "xoay") { t.huong = ((+t.huong || 0) + 90) % 360; t.huong_tay = true; doi(); }
        else if (c.lam === "xoa") xoaMon("tb", t.id);
      });
    } else if (loai === "vat_can") {
      const v = S.vat_can.find(q => q.id === id); if (v) hoiVatCan(v, ev);
    }
  }
  function hinhDH(k) { // 0416j: ảnh minh họa 2D hướng B đồng nhất cho cả thẻ xe & hộp chọn đội hình
    return `hinh/o2d/dh_${k || "tu_chon"}.svg?v=0421m`;
  }
  const ICON_DH = { "1b": "🅱", "1b_gap": "〰", "1a": "🅰", "2b": "⑂", "a_2b": "⋔", "2a": "⫴", lang_gia: "⛲", lang_gia_xe: "🚒", rulo: "🌀", bot: "🫧" };
  function hoiDoiHinh(x, ev, opt) {
    const gy = goiYDoiHinh(x), laKT = !!mauXe(x.mau).khieng_tay;
    const ks = ["1b", "1b_gap", "1a", "2b", "a_2b", "2a", "lang_gia", ...(laKT ? [] : ["lang_gia_xe"]), "rulo", "bot"];
    ks.sort((a, b) => (b === gy.k) - (a === gy.k));
    // 0427cl11 (ní: "phun bọt ở đây là phun bọt ở xe, LPB-600 là can bọt, 2 cái khác nhau"):
    // hàng Chất chữa cháy = nước / bọt trộn sẵn ở xe (x.chat_bot), giữ đội hình; đội hình "bot" = LPB-600 + Ezectơ + can bọt.
    const dangBot = !!x.chat_bot;
    hoiNhanh(ev, `Đội hình xe ${S.xe.indexOf(x) + 1} — gợi ý: ${esc(DOI_HINH[gy.k])}`, [
      { k: "chat", ten: "Chất chữa cháy (Nước / Bọt)", mac: dangBot ? "bot" : "nuoc", o: [
        { v: "nuoc", t: "Phun nước", i: "💧", phu: "Dùng cho cháy chất rắn, nhà dân, cháy rừng, làm mát" },
        { v: "bot", t: "Phun bọt (từ xe)", i: "🫧", phu: "Bọt trộn sẵn từ két bọt của xe, giữ đội hình đang chọn · cháy xăng dầu / chất lỏng" }
      ] },
      { k: "dh", ten: "Chọn đội hình chữa cháy", mac: x.bay_dh || gy.k, o: ks.map(k => ({ v: k, t: DOI_HINH[k], i: ICON_DH[k], img: hinhDH(k), phu: k === gy.k ? "Gợi ý: " + gy.ly : MO_TA_DH[k] })) },
      { k: "scba", ten: "Mặt nạ cách ly (SCBA) cho chiến sĩ vào lửa", mac: x.dung_scba ? "co" : "khong", o: [
        { v: "khong", t: "Không đeo (mặc định)", img: "hinh/nguoi/chien_si.png", phu: "Tác chiến nơi thoáng khí, triển khai nhanh" },
        { v: "co", t: "Đeo mặt nạ cách ly SCBA", img: "hinh/nguoi/binh_tho.png", phu: "Riêng lực lượng chiến đấu vào gần lửa / vùng khói độc đeo bình thở (4 bộ trên xe)" }
      ] }
    ], c => {
      x.dung_scba = (c.scba === "co");
      x.chat_bot = c.chat === "bot";
      const dhChon = c.dh;
      if (dhChon !== "bot") x._dh_nuoc = dhChon;
      bayDoiHinh(x, dhChon, false, opt);
    });
  }
  function hoiLoaiChay(goc_, ev) { // thả đám cháy xong hỏi luôn cháy gì
    hoiNhanh(ev, "🔥 Cháy gì?", [{ k: "lc", mac: goc_.loai_chay || "ran", o: Object.entries(LOAI_CHAY).map(([k, o]) => ({ v: k, t: o.ten, i: o.i, phu: o.phu })) }],
      c => { goc_.loai_chay = c.lc; bayXe(); doi(); });
  }
  // 0423t: Hỏi người dùng ngay khi đặt/vẽ xong Dải ngăn cháy: Đã có sẵn hay Mở mới (Băng trắng / Phun ẩm / Đốt chặn)
  function hoiDuongBang(db, ev) {
    if (!db) return;
    hoiNhanh(ev, "🪓 Dải ngăn cháy này đã có sẵn hay mở mới?", [{
      k: "lo",
      mac: db.co_san !== false ? "co_san" : (db.kieu || "bang_trang"),
      o: [
        { v: "co_san", t: "Đã có sẵn từ đầu", i: "✅", phu: "đường băng cố định / trống sẵn · chặn lửa từ phút 0" },
        { v: "bang_trang", t: "Mở mới: Băng trắng", i: "🪓", img: "hinh/o2d/db_bang_trang.svg?v=0423j", phu: "chưa có sẵn · cày / phát dọn ở Bước 4" },
        { v: "bang_uot", t: "Mở mới: Dải phun ẩm", i: "💧", img: "hinh/o2d/db_bang_uot.svg?v=0423j", phu: "chưa có sẵn · phun nước / bọt ở Bước 4" },
        { v: "dot_chan", t: "Mở mới: Đốt chặn (đốt ngược)", i: "🔥", img: "hinh/o2d/db_dot_chan.svg?v=0423j", phu: "chưa có sẵn · đốt ngược đón gió ở Bước 4" },
      ],
    }], c => {
      if (c.lo === "co_san") {
        db.co_san = true;
        nhac("✅ Dải ngăn cháy đã có sẵn từ đầu — chặn lửa ngay từ phút 0.", 3500);
      } else {
        db.co_san = false;
        db.kieu = c.lo || "bang_trang";
        const tenK = c.lo === "dot_chan" ? "Đốt chặn (đốt ngược)" : (c.lo === "bang_uot" ? "Dải phun ẩm" : "Băng trắng");
        nhac(`🪓 ${tenK} (chưa có sẵn) — giao lực lượng ở Bước 3; mở/đốt tới đâu chặn lửa tới đó.`, 4500);
      }
      S.chon = { loai: "duong_bang", id: db.id };
      doi();
    });
  }
  function datMonLoai(k0, lo, p) {
    if (k0 === "chay") { const coSan = !!S.chay; datMon("chay", p); const g_ = coSan ? S.chay_them[S.chay_them.length - 1] : S.chay; if (g_) g_.loai_chay = lo; $("#hoi").hidden = true; bayXe(); doi(); return; }
    datCheDo("chon");
    if (k0 === "vat_can") { const v = { id: dem++, loai: lo, lat: p[0], lng: p[1], huong: 0, xu_ly: null }; bamVatCan(v); S.vat_can.push(v); doi(); hoiVatCan(v, evTu(p), true); return; }
    if (k0 === "cau_dao") { const c = { id: dem++, loai: lo, lat: p[0], lng: p[1] }; S.cau_dao.push(c); doi(); chonMon("cau_dao", c.id); return; }
  }
  function hoiVatCan(v, ev, chiXuLy) {
    // 04/12 (ní): bỏ hẳn lựa chọn "Tự giao (máy chọn)" toàn bộ app — người dùng chủ động chọn đơn vị xử lý hoặc Để nguyên
    const chonXuLy = [
      { v: "", t: "Để nguyên", i: "↪", phu: "chặn đường — người, vòi đi vòng" },
    ].concat(
      (S.thiet_bi || []).filter(t => ["xe_cnch", "xe_cau", "xe_xuc", "xe_csgt", "xe_dien_luc", "csgt", "dien_luc", "dan_phong", "bien_phong", "kiem_lam"].includes(t.ma))
        .map(t => ({ v: "tb:" + t.id, t: (HinhVe.DM[t.nhom || "xe"][t.ma] || { ten: t.ma }).ten, img: `hinh/o/${t.ma}.png`, phu: "đơn vị chuyên dụng xử lý" })),
      S.xe.map((x, i) => ({ v: String(x.id), t: "Xe " + (i + 1), img: `hinh/o/${x.mau}.png`, phu: "người xe này tới xử lý" }))
    );
    const apXuLy = (val) => {
      if (val === "" || val == null) { v.de_nguyen = true; v.xu_ly_tay = true; v.xu_ly = null; }
      else {
        v.de_nguyen = false; v.xu_ly_tay = true;
        const laTb = String(val).startsWith("tb:");
        v.xu_ly = laTb ? val : +val;
        giaoViecChoXe(laTb ? "tb" : "xe", laTb ? +String(val).slice(3) : +val, "vat_can", v.id, false, true);
      }
    };
    if (chiXuLy) return hoiNhanh(ev, `${(VAT_CAN[v.loai] || VAT_CAN.vat_lieu).i} ${(VAT_CAN[v.loai] || VAT_CAN.vat_lieu).ten} — ai xử lý?`, [
      { k: "xu_ly", mac: v.xu_ly != null ? String(v.xu_ly) : "", o: chonXuLy }],
      c => { apXuLy(c.xu_ly); doi(); });
    hoiNhanh(ev, "🚧 Vật cản", [
      { k: "xu_ly", t: "Ai xử lý", mac: v.de_nguyen || v.xu_ly == null ? "" : String(v.xu_ly), o: chonXuLy },
      { k: "loai", t: "Loại", mac: v.loai, o: Object.entries(VAT_CAN).map(([k, o]) => ({ v: k, t: o.ten, img: `hinh/o2d/vc_${k}.svg`, phu: `${o.d}×${o.r} m · ${o.t || T_DON}'`, tip: `${o.ten}: ${o.d} × ${o.r} m, xử lý ${o.t || T_DON} phút${o.can ? ", cần " + o.can : ""} (giả định)` })) },
    ], c => { v.loai = c.loai || v.loai; if (v.tren) bamVatCan(v); apXuLy(c.xu_ly); S.chon = { loai: "vat_can", id: v.id }; doi(); });
  }
  // ---------------- menu chuột phải (JOB-SUA-11 Phần A: chỉ giữ việc không có trong thẻ; không có việc riêng thì mở thẳng thẻ) ----------------
  function moMenu(loai, id, ev, re) {
    const m = $("#menu"), r = $("#canh").getBoundingClientRect();
    if (loai === "nguoi_xe") return moGiaoViec(Math.floor(id / 100), id % 100, ev);
    const ds = [];
    if (loai === "xe") {
      const x = S.xe.find(v => v.id === id), mx = x && mauXe(x.mau);
      if (x) {
        // 04/12 (ní): Kéo vòi tay chỉ còn ở thẻ xe (＋ Kéo thêm vòi), bỏ khỏi thanh công cụ và menu chuột phải
        if (!mx.khieng_tay) {
          ds.push({ t: "Tự đỗ (máy gợi ý chỗ)", i: "🅿", icon: "tu_do", mo: x.tu_dong, hd: () => { x.tu_dong = true; bayXe(); doi(); } });
        }
      }
    }
    if (["xe", "nguoi", "tuyen", "cong", "tb"].includes(loai)) ds.push({ t: "Nhân đôi", i: "⧉", icon: "nhan_doi", hd: () => nhanDoi(loai, id) });
    if (!ds.length) { m.hidden = true; chonMon(loai, id); return; }
    HD = []; m.innerHTML = veMuc(ds); m.hidden = false; m.dataset.re = re ? "1" : "";
    const mw = m.offsetWidth || 180, mh = m.offsetHeight || 100;
    m.style.left = Math.max(8, Math.min(ev.clientX - r.left, r.width - mw - 64)) + "px";
    m.style.top = Math.max(8, Math.min(ev.clientY - r.top, r.height - mh - 16)) + "px";
    m.onclick = e => { const li = e.target.closest("li[data-hd]"); if (li) chayMuc(+li.dataset.hd); };
  }
  $("#menu").addEventListener("mouseleave", () => { if ($("#menu").dataset.re) $("#menu").hidden = true; });
  function doiThuTu(id, d) { const i = S.xe.findIndex(x => x.id === id), j = i + d; if (j >= 0 && j < S.xe.length) { [S.xe[i], S.xe[j]] = [S.xe[j], S.xe[i]]; bayXe(); doi(); } }
  document.addEventListener("click", e => {
    if (!e.target.closest("#menu")) $("#menu").hidden = true;
    if (!e.target.closest(".tep")) $("#menu-tep").hidden = true;
    if (moMenuCC != null && !e.composedPath().some(el => el.id === "menu-cc")) { moMenuCC = null; veMenuCC(); } // composedPath: nút bị vẽ lại vẫn nhận ra
  });
  map.on("contextmenu", () => { $("#menu").hidden = true; });

  // 30/11/2026 (người dùng: "nhấn vào đơn vị trên bản đồ bước sang bước đó luôn, như app PC; càng ít thao tác tay càng tốt"):
  // bấm món nào thì tự sang bước của món đó. khongThe: món có bong bóng thao tác (xe, xe hỗ trợ, vật cản) thì chưa mở thẻ, tránh chồng nhau.
  function muc2Cua(loai, id) {
    if (loai === "duong_tay" || loai === "rao" || loai === "cong" || loai === "nuoc_tay" || loai === "duong_bang" || loai === "xp") return "ha_tang";
    if (loai === "kho") return "cs";
    if (loai === "nguoi") { const n = (S.nguoi || []).find(v => v.id === id); if (n && n.loai === "co_so") return "cs"; }
    if (loai === "xe") { const x = (S.xe || []).find(v => v.id === id); if (x && x.co_so) return "cs"; }
    if (loai === "tb") {
      const t = (S.thiet_bi || []).find(v => v.id === id);
      if (t && (t.ma === "tru_nuoc" || t.ma === "nguon_nuoc")) return "ha_tang";
      if (t && t.nhom === "thiet_bi" && (t.ma === "hong_vach_tuong" || (t.xe == null && t.kho == null))) return "cs";
    }
    return "ht";
  }
  function buocCua(loai, id) {
    if (loai === "vung") return 1;
    if (MON_B2.has(loai)) return 2;
    if (loai === "xe") { const x = (S.xe || []).find(v => v.id === id); if (x && x.co_so) return 2; }
    if (loai === "tb") { const t = (S.thiet_bi || []).find(v => v.id === id); if (t && t.nhom === "thiet_bi" && (t.ma === "tru_nuoc" || t.ma === "nguon_nuoc" || t.ma === "hong_vach_tuong" || (t.xe == null && t.kho == null))) return 2; }
    if (loai === "nguoi") { const n = (S.nguoi || []).find(v => v.id === id); if (n && n.loai === "co_so") return 2; }
    return 3;
  }
  let anThe = false;
  function chonMon(loai, id, bay, khongThe, giuBuoc) {
    if (!giuBuoc && document.body.classList.contains("xem")) return; // đang xem diễn biến: không chọn, không đổi bước
    // 03/12 + 05/12 SUA-21 (Mục 2.1): mở đúng mục Hiện trường (ht) / LL cơ sở (cs) của món đang chọn khi ở bước 1–2
    const bMon = buocCua(loai, id);
    if (!giuBuoc && bMon === 2 && (S.buoc === 1 || S.buoc === 2)) {
      S.muc2 = muc2Cua(loai, id);
      if (S.buoc === 1) sangBuoc(2);
    } else if (!giuBuoc && S.buoc === 1 && bMon !== S.buoc) {
      sangBuoc(bMon);
    }
    anThe = !!khongThe;
    S.chon = { loai, id };
    if (bay) {
      const tbP = loai === "tb" ? (S.thiet_bi || []).find(t => t.id === id) : null;
      const cnP = loai === "cuu_nan" ? (S.cuu_nan || []).find(c => c.id === id) : null;
      const p = loai === "xe" ? S.xe.find(x => x.id === id) : loai === "nguoi" ? S.nguoi.find(n => n.id === id) : loai === "cong" ? S.cong.find(n => n.id === id) : loai === "chay" ? S.chay : loai === "chay_them" ? S.chay_them.find(c => c.id === id) : loai === "vat_can" ? S.vat_can.find(v => v.id === id) : (tbP || cnP);
      if (p) map.panTo([p.lat, p.lng]);
    }
    veNen(); ve();
  }

  // ---------------- thanh dưới: thời gian, biểu đồ, dải CapCut (mục H) ----------------
  // 0417k: Tách dải thời gian CapCut, mốc vị trí, biểu đồ & phát Bước 4 sang app_timeline.js
  let hen = null;
  let tocDo = $("#chon-toc-do") ? +$("#chon-toc-do").value : 10;
  let kieuDung = $("#chon-dung") ? $("#chon-dung").value : "het";
  const _tl = window.AppModules.taoTimeline({
    get S() { return S; },
    get KQ() { return KQ; },
    get H() { return H; },
    get hen() { return hen; }, set hen(v) { hen = v; },
    get tocDo() { return tocDo; }, set tocDo(v) { tocDo = v; },
    get kieuDung() { return kieuDung; }, set kieuDung(v) { kieuDung = v; },
    get MOC_DAU_KB() { return MOC_DAU_KB; },
    get CN_GD() { return CN_GD; },
    $, fmt, esc, mauXe, tenNgan, NGUOI, dsDam, VAT_CAN, T_DON, TAC_DUNG_TB, ketQuaChayLanThuyen,
    kc, dai,
    dichXeThang: (...a) => dichXeThang(...a), catNguon: (...a) => catNguon(...a),
    tDapTat: (...a) => tDapTat(...a), tDapTatXe: (...a) => tDapTatXe(...a),
    lichCuuNan: (...a) => lichCuuNan(...a), lichMangThietBi: (...a) => lichMangThietBi(...a),
    laBinhCC: (...a) => laBinhCC(...a), chuoiViecCS: (...a) => chuoiViecCS(...a),
    lichThietBiLe: () => _tbLe.tinhLich(), gioRoiThietBi: l => _tbLe.gioRoiTB(l), vungXeHoTro: t => _tbLe.vungXe(t),
    lichXeTiepCan: t => _tbLe.lichXe(t), xeTuXuLy: t => _tbLe.tuXuLy(t),
    xuLyVatCan: id => _tbLe.xuLyVatCan(id),
    lichBinh: (...a) => lichBinh(...a), lichXeBon: (...a) => lichXeBon(...a),
    lichKipXuong: (...a) => lichKipXuong(...a), laXuongKeoDen,
    luuTam: (...a) => luuTam(...a), ve: (...a) => ve(...a), chonMon: (...a) => chonMon(...a),
    capNhatTomTatDau: (...a) => capNhatTomTatDau(...a), nhac: (...a) => nhac(...a),
    doi: (...a) => doi(...a), chayDung: (...a) => chayDung(...a),
  });
  const { xayDuLieuCapCut, veCapCut, capNhatKimCapCut, veMocViTri, veDuoi, veBieuDo, oT, fmtGiay, tDung, datT, datBoHen } = _tl;
  function moMenuTronViec(loaiXe, xeId, p, ev, soChon) {
    let el = $("#menu-tron-viec"); if (el) el.remove();
    el = document.createElement("div"); el.id = "menu-tron-viec";
    const r = map.getContainer().getBoundingClientRect(), pt = map.latLngToContainerPoint(p);
    el.style.left = ((ev && ev.clientX) || (r.left + pt.x)) + "px";
    el.style.top = ((ev && ev.clientY) || (r.top + pt.y)) + "px";
    const ds4 = [["canh_gioi", "🚧", "Cảnh giới tại đây"], ["trinh_sat", "🔦", "Trinh sát tại đây"], ["so_tan", "🏃", "Hướng dẫn sơ tán"], ["mang_tb", "🧰", "Đặt thiết bị tại đây"]];
    el.innerHTML = ds4.map(([k, ic, tip]) => `<button type="button" data-mtv="${k}" title="${tip}">${ic}</button>`).join("");
    document.body.appendChild(el);
    el.onclick = e => {
      const b = e.target.closest("[data-mtv]"); if (!b) return;
      el.remove();
      const obj = loaiXe === "xe" ? S.xe.find(x => x.id === xeId) : (S.thiet_bi || []).find(t => t.id === xeId);
      if (obj) { obj.chi_dinh = obj.chi_dinh || {}; const so = soChon != null ? soChon : (loaiXe === "xe" ? 3 : 2); obj.chi_dinh[so] = [{ viec: b.dataset.mtv, p, nhan: VIEC[b.dataset.mtv] || b.dataset.mtv }]; doi(); if (trangThaiBangTruocGiao) thoatCheDoGiaoViec(); }
    };
    setTimeout(() => document.addEventListener("click", () => { const m = $("#menu-tron-viec"); if (m) m.remove(); }, { once: true }), 10);
  }
  // B1 + JOB-SUA-4 (Mục 3 & 6): Kéo từ mọi loại xe thả lên mục tiêu -> mục tiêu tự quyết định việc (xe chữa cháy, xe chở nước, xe thang, máy bơm khiêng tay, xe chiếu sáng/hút khói)
  function giaoVungXeHoTro(t, p) {
    if (t?.ma !== "xe_chieu_sang" && t?.ma !== "xe_hut_khoi") return false;
    const loai = t.ma === "xe_chieu_sang" ? "chieu_sang" : "hut_khoi";
    const cu = S.viec_giao.find(g => g.loai_xe === "tb" && g.xe_id === t.id && g.loai_viec === loai);
    if (cu) cu.p = p;
    else S.viec_giao.push({ id: dem++, loai_xe: "tb", xe_id: t.id, loai_viec: loai, viec_id: loai + "_" + t.id, p, tay: true });
    doi(); veOGiaoChiTiet();
    nhac(`Đã giao ${tenNganXeViec("tb", t.id)} tại vị trí vừa chọn.`, 3000);
    return true;
  }
  function keoThaGiaoViec(loaiXe, xeId, p, ev) {
    const obj = loaiXe === "xe" ? S.xe.find(x => x.id === xeId) : (S.thiet_bi || []).find(t => t.id === xeId);
    if (!obj) return false;
    const tbLe = S.thiet_bi.filter(t => _tbLe.cfgCua(t) && kc([t.lat, t.lng], p) <= 4)
      .sort((a, b) => kc([a.lat, a.lng], p) - kc([b.lat, b.lng], p))[0];
    if (tbLe) return giaoViecChoXe(loaiXe, xeId, "van_hanh_tb", tbLe.id, true);
    if (loaiXe === "tb" && giaoVungXeHoTro(obj, p)) return true;
    // Xe chở nước / trạm bơm: ưu tiên kéo lên xe chữa cháy hoặc trụ nước
    if (loaiXe === "tb" && laXeBon(obj)) {
      if (bonCapCho(obj, p)) return true;
      const trBon = (S.thiet_bi || []).find(t => laNguonNuoc(t) && kc([t.lat, t.lng], p) <= 18);
      if (trBon) {
        const dNc = kc([trBon.lat, trBon.lng], [obj.lat, obj.lng]);
        if (trBon.ma === "nguon_nuoc" && dNc > tamLayNuoc(trBon)) { nhac(`⚠ Xe bồn cách Ao/Hồ ${fmt(dNc, 0)} m (> ${KC_ONG_HUT} m tầm 2 ống hút): đưa xe sát bờ hoặc dùng Máy bơm nổi!`, 5500); return true; }
        obj.tru_id = trBon.id; bayXe(); doi(); nhac(`✅ ${tenNganXeViec("tb", xeId)} → ${trBon.ma === "nguon_nuoc" ? "hút nước Ao/Hồ (2 ống hút)" : "lấy nước trụ"}`, 3500); return true;
      }
    }
    // Xe thang: kéo lên đám cháy -> phun nước trên cao & xoay cần về lửa; kéo lên nạn nhân -> cứu người trên cao & xoay cần về nạn nhân
    if (loaiXe === "tb" && obj.ma === "xe_thang") {
      const damTh = dsDam().find(d => kc([d.lat, d.lng], p) <= 18);
      if (damTh) {
        obj.nhiem_vu = "Phun nước trên cao";
        obj.can_tay = false; // 04/12: để bayXe quay cần theo việc vừa giao
        return giaoViecChoXe("tb", xeId, "chay", damTh.k === 0 ? 0 : damTh.id, true);
      }
      const nnTh = (S.cuu_nan || []).find(c => kc([c.lat, c.lng], p) <= 16);
      if (nnTh) {
        obj.nhiem_vu = "Cứu người trên cao";
        obj.can_tay = false;
        return giaoViecChoXe("tb", xeId, "nan_nhan", nnTh.id, true);
      }
    }
    if (loaiXe === "xe") {
      const xuongKeo = (S.thiet_bi || []).find(t => (t.nhom || "thiet_bi") === "xe" && laXuong(t) && kc([t.lat, t.lng], p) <= 18);
      if (xuongKeo) { noiVoiRaXuong(obj, xuongKeo); return true; }
    }
    const dam = dsDam().find(d => kc([d.lat, d.lng], p) <= 18);
    if (dam) return giaoViecChoXe(loaiXe, xeId, "chay", dam.k === 0 ? 0 : dam.id, true);
    const nn = (S.cuu_nan || []).find(c => kc([c.lat, c.lng], p) <= 16);
    if (nn) return giaoViecChoXe(loaiXe, xeId, "nan_nhan", nn.id, true);
    const vc = (S.vat_can || []).find(v => kc([v.lat, v.lng], p) <= 16);
    if (vc) return giaoViecChoXe(loaiXe, xeId, "vat_can", vc.id, true);
    const cd = (S.cau_dao || []).find(c => kc([c.lat, c.lng], p) <= 16);
    if (cd) return giaoViecChoXe(loaiXe, xeId, "cau_dao", cd.id, true);
    const tr = (S.thiet_bi || []).find(t => laNguonNuoc(t) && kc([t.lat, t.lng], p) <= 18);
    if (tr) {
      const dNc = kc([tr.lat, tr.lng], [obj.lat, obj.lng]);
      if (tr.ma === "nguon_nuoc" && dNc > tamLayNuoc(tr)) { nhac(`⚠ Cách Ao/Hồ/Sông ${fmt(dNc, 0)} m (> ${KC_ONG_HUT} m tầm 2 ống hút): đưa xe sát bờ, hoặc dùng Máy bơm nổi / Bơm khiêng tay!`, 5500); return true; }
      if (loaiXe === "xe") { obj.nguon = "tru"; obj.tru_id = tr.id; } else obj.tru_id = tr.id;
      bayXe(); doi(); nhac(`✅ ${tenNganXeViec(loaiXe, xeId)} → ${tr.ma === "nguon_nuoc" ? "thả 2 ống hút (Ao/Hồ/Sông)" : "lấy nước trụ"}`, 3500); return true;
    }
    // JOB-SUA-4 (Mục 6): Xe chiếu sáng / xe hút khói kéo vào 1 chỗ trên bản đồ -> tạo khu vực mục tiêu riêng
    // Thả vào chỗ trống -> bật menu tròn 4 icon không chữ
    moMenuTronViec(loaiXe, xeId, p, ev);
    return true;
  }
  $("#nut-an-nguoi").onclick = () => { S.lop.an_nguoi = !S.lop.an_nguoi; document.body.classList.toggle("an-nguoi", !!S.lop.an_nguoi); $("#nut-an-nguoi").classList.toggle("tat", !!S.lop.an_nguoi); if (moBangLop) veBangLop(); luuTam(); };
  document.body.classList.toggle("an-nguoi", !!S.lop.an_nguoi);
  function loiTruocDienTap() {
    KQ = tinhTatCa(); const ds = [];
    _tbLe.tinhLich().forEach(l => {
      if (l.loi) ds.push({ s: `${l.cfg.ten}: ${l.loi}`, loai: "tb", id: l.t.id });
    });
    dsViecCanXuLy().forEach(v => {
      if (v.loai === "duong_bang") return; // 0423s: kiểm riêng bên dưới theo trạng thái co_san & tiến độ mở dải
      if (xeNhanCuaViec(v.loai, v.id).length === 0) ds.push({ s: `${v.icon} ${v.ten}: chưa xe nào nhận`, loai: v.loai === "chay" ? (v.id === 0 ? "chay" : "chay_them") : (v.loai === "nan_nhan" ? "cuu_nan" : v.loai), id: v.id });
    });
    // 0423s: Cảnh báo Dải ngăn cháy chưa mở (chưa giao lực lượng hoặc lửa tới trước khi mở xong)
    (S.duong_bang || []).forEach((db, idx) => {
      if (!db || !Array.isArray(db.diem) || db.diem.length < 2 || db.co_san !== false) return;
      const tenDB = `Dải ngăn cháy${(S.duong_bang || []).length > 1 ? ` ${idx + 1}` : ""} (${fmt(+db.rong_m || 10, 0)} m)`;
      const td = KQ && KQ.tien_do_bang ? KQ.tien_do_bang[db.id] : null;
      const cb = KQ && KQ.mp && Array.isArray(KQ.mp.canh_bao_bang)
        ? KQ.mp.canh_bao_bang.find(q => String(q.bang_id) === String(db.id))
        : null;
      const tuHD = db.kieu === "dot_chan" ? "đốt chặn" : (db.kieu === "bang_uot" ? "phun ẩm" : "mở");
      if (!td || !td.ds_doi || !td.ds_doi.length) {
        ds.push({ s: `⚠️ ${tenDB} chưa được ${tuHD} và chưa giao lực lượng — sẽ KHÔNG chặn được lửa!`, loai: "duong_bang", id: db.id });
      } else if (cb) {
        ds.push({ s: `⚠️ ${tenDB}: ${cb.thong_bao || `lửa lan tới ở phút ${fmt(cb.t_cham, 1)} trước khi ${tuHD} xong (phút ${fmt(cb.t_xong != null ? cb.t_xong : td.t_xong, 1)}) — chưa kịp chặn lửa!`}`, loai: "duong_bang", id: db.id });
      }
    });
    // JOB-SUA-7 (Mục 3): Bỏ dòng báo lỗi "Nạn nhân do xe chữa cháy kiêm" — xe CC kiêm cứu nạn là chuyện thường, không phải lỗi!
    (S.cuu_nan || []).forEach((c, i) => { const l = nguoiCuuThieu(c); if (l) ds.push({ s: `🚑 Nạn nhân ${i + 1}: ${l}`, loai: "cuu_nan", id: c.id }); });
    S.xe.forEach((x, i) => { if (x.loi) ds.push({ s: `🚒 Xe ${i + 1}: ${x.loi}`, loai: "xe", id: x.id }); });
    (S.thiet_bi || []).filter(t => t.nhom === "xe" && t.loi).forEach(t => { const dm = window.HinhVe && HinhVe.DM.xe[t.ma]; ds.push({ s: `🚐 ${dm ? dm.ten : t.ma}: ${t.loi}`, loai: "tb", id: t.id }); });
    xeQuaGanLua().forEach(o => ds.push({ s: `🔥 ${o.ten} đỗ cách lửa ${fmt(o.d, 0)} m, trong vòng an toàn ${fmt(o.r, 0)} m` }));
    // 04/12 (ní): cháy điện / cháy gas mà chưa đặt Cầu dao hoặc Van khóa gas -> báo rõ thiếu cầu dao/van gas!
    const coChayDien = dsDam().some(d => loaiDam(d.k) === "dien");
    const coChayGas = dsDam().some(d => loaiDam(d.k) === "khi");
    if (coChayDien && !(S.cau_dao || []).some(c => c.loai !== "gas")) {
      ds.push({ s: "⚡ Cháy điện nhưng chưa đặt Cầu dao / tủ điện trên hiện trường (Bước 2)", loai: "chay", id: 0 });
    }
    if (coChayGas && !(S.cau_dao || []).some(c => c.loai === "gas")) {
      ds.push({ s: "🔧 Cháy khí gas nhưng chưa đặt Van khóa gas trên hiện trường (Bước 2)", loai: "chay", id: 0 });
    }
    // 04/12 (ní): Lăng bị tường/rào kín chặn tia nước (không thấy lửa) -> báo rõ trước khi diễn tập
    (KQ && KQ.tuyen ? KQ.tuyen : []).forEach(tu => {
      if (Array.isArray(tu.thay_lua) && tu.thay_lua.length && tu.thay_lua.every(v => !v)) {
        const soXe = S.xe.findIndex(x => x.id === tu.goc.xe) + 1;
        ds.push({ s: `🧱 Lăng Xe ${soXe || "?"} bị tường/rào kín chặn tia nước — cần đặt cổng hoặc phá dỡ mở lối`, loai: "tuyen", id: tu.goc.id });
      }
    });
    // JOB-SUA-20: Báo khi đặt đệm hơi nhưng chưa có nạn nhân, hoặc chọn Nhảy đệm hơi mà chưa đặt đệm
    const dsDem = (S.thiet_bi || []).filter(t => t.ma === "dem_hoi");
    if (dsDem.length && !(S.cuu_nan || []).length) {
      ds.push({ s: "🟦 Đã đặt Đệm hơi cứu người nhưng chưa có nạn nhân trên hiện trường", loai: "tb", id: dsDem[0].id });
    }
    (S.cuu_nan || []).forEach((c, i) => {
      if (c.cach === "nhay_dem" && !dsDem.length) ds.push({ s: `🚑 Nạn nhân ${i + 1} chọn Nhảy đệm hơi nhưng chưa đặt Đệm hơi trên bản đồ`, loai: "cuu_nan", id: c.id });
    });
    // 0420i: Cảnh báo xuồng đã nhận nhiệm vụ (cứu đuối / chở bơm / nhận vòi nổi / chữa cháy) nhưng chưa điều động chiến sĩ lên xuồng
    (S.thiet_bi || []).filter(t => t.nhom === "xe" && laXuong(t)).forEach(t => {
      const coViecXu = t.co_bom_chua_chay
        || (S.cuu_nan || []).some(c => c.tb_cuu === t.id)
        || (S.tuyen || []).some(q => q.ra_xuong === t.id)
        || (S.viec_giao || []).some(g => g.loai_xe === "tb" && g.xe_id === t.id);
      if (coViecXu && !(typeof lichKipXuong === "function" && lichKipXuong(t))) {
        ds.push({ s: `🚤 ${tenNganXeViec("tb", t.id)} đã có nhiệm vụ nhưng chưa điều động chiến sĩ lên xuồng`, loai: "tb", id: t.id });
      }
    });
    // 0427cl14 + 0427s33: máy bơm nổi trên cạn / chưa có người vận hành / bơm khiêng tay không có nước -> báo trước, không phun
    (S.thiet_bi || []).filter(t => t.ma === "may_bom_noi" && t.lat != null && !bomNoiTrenNuoc(t)).forEach(t => {
      ds.push({ s: `🛟 ${tenNganXeViec("tb", t.id)} đang nằm trên cạn: kéo xuống ao/hồ/sông (hoặc sát biểu tượng Ao-Hồ) mới hút được nước`, loai: "tb", id: t.id });
    });
    (S.thiet_bi || []).filter(t => t.ma === "may_bom_noi" && t.lat != null).forEach(t => {
      const lb = typeof lichNguoiBomNoi === "function" ? lichNguoiBomNoi(t) : null;
      if (!lb || !lb.coNguoi) {
        ds.push({ s: "🛟 Máy bơm nổi chưa có người vận hành", loai: "tb", id: t.id });
      } else if (typeof _doiDH !== "undefined" && _doiDH) {
        const th = _doiDH.kiemNguoiBomNoi(t);
        if (th) ds.push({ s: `🛟 Máy bơm nổi (${th.tenDH}): đơn vị cử chỉ có ${th.co}/${th.can} người (thiếu ${th.thieu} người)`, loai: "tb", id: t.id });
      }
    });
    S.xe.filter(x => mauXe(x.mau).khieng_tay && ((S.tuyen || []).some(q => q.xe === x.id) || (S.viec_giao || []).some(g => g.loai_xe === "xe" && g.xe_id === x.id && (g.loai_viec === "chay" || g.loai_viec === "chay_vung")))).forEach(x => {
      const coNuoc = bomKTCoNuoc(x);
      if (!coNuoc) ds.push({ s: `🚒 ${tenNganXeViec("xe", x.id)} chưa lấy nước: bơm khiêng tay không có téc — đặt sát Ao/Hồ (≤ 8 m), bấm vào trụ / máy bơm nổi trên nước, hoặc cho xe chữa cháy cấp nước`, loai: "xe", id: x.id });
    });
    return ds;
  }
  let boQuaLoi = false, buocTruocXem = 3, muc2TruocXem = "ht";
  // JOB-SUA-21 (giả định): mốc mở đầu kịch bản & mốc dập tắt hoàn toàn
  const MOC_DAU_KB = { t_lua_s: 2.5, t_phat_hien_s: 5, t_dap_tat_sau_kc_phut: 2.0 }; // giả định
  function tDapTat() { return (KQ && KQ.mp && KQ.mp.tKC != null) ? (KQ.mp.tKC + MOC_DAU_KB.t_dap_tat_sau_kc_phut) : null; }
  // 0417j: xe chữa cháy có lăng (tuyến) không
  function xeCoChay(xid) { return !!(KQ && Array.isArray(KQ.tuyen) && KQ.tuyen.some(t => t.goc && t.goc.xe === xid)); }
  // 0417j: phút xe thôi phun hẳn = mọi lăng của xe đã tắt theo đám nó nhắm (moPhong.tTatTuyen); nhiều đám thì xe ở đám tắt sớm xong sớm.
  // Thiếu số liệu thì dùng mốc dập tắt chung.
  function tDapTatXe(xid) {
    const tDT = tDapTat(), mp = KQ && KQ.mp;
    if (!mp || !mp.pa || !Array.isArray(mp.tTatTuyen)) return tDT;
    let m = null;
    for (let i = 0; i < mp.pa.tuyen.length; i++) {
      if (mp.pa.tuyen[i].xe !== xid) continue;
      const v = mp.tTatTuyen[i]; if (v == null) return tDT;
      m = m == null ? v : Math.max(m, v);
    }
    if (m == null) return tDT;
    return tDT != null ? Math.min(m, tDT) : m;
  }
  // 0417j: xe hỗ trợ có việc chữa cháy (xe thang được giao đám) hoặc đang cấp nước (xe bồn / trạm bơm)
  function tbCoChay(tbId) {
    const t = (S.thiet_bi || []).find(q => q.id === tbId); if (!t) return false;
    if ((S.viec_giao || []).some(g => g.loai_xe === "tb" && g.xe_id === t.id && g.loai_viec === "chay")) return true;
    return (t.ma === "xe_cho_nuoc" || t.ma === "xe_tram_bom") && ((Array.isArray(t.cap_cho) && t.cap_cho.length > 0) || t.tru_id != null);
  }
  // 0417j: người đang cứu nạn / sơ cứu / xử lý vật cản / cắt nguồn… giữ nguyên việc sau dập tắt
  const GIU_VIEC_SAU_DT = /^cứu nạn|sơ cứu|nạn nhân|khiêng|cõng|dìu|cáng|chuyển viện|xử lý|vật cản|dọn |phá |cắt |cầu dao|khóa van|van gas|chống đỡ|trên xe/i;
  // 0417j: phút người này chuyển việc sau dập tắt (null = không áp)
  function tDapTatNguoi(n) {
    if (!n || n.vai === "nan_nhan") return null;
    if ((n.id < 100000 || n.id >= 280000) && n.xe > 0 && xeCoChay(n.xe)) return tDapTatXe(n.xe);
    return tDapTat();
  }
  // 0417j: việc sau dập tắt — người thuộc xe có việc chữa cháy đổi theo vai; người khác chỉ đổi khi đang phun/cấp nước (như cũ). null = giữ.
  function viecSauDapTat(n) {
    const v = n.dang_lam || "";
    if (GIU_VIEC_SAU_DT.test(v)) return null;
    const xeChay = ((n.id < 100000 || n.id >= 280000) && n.xe > 0 && xeCoChay(n.xe))
      || (N.xeHoTroCuaNguoi(n.id) != null && tbCoChay(N.xeHoTroCuaNguoi(n.id)))
      || (n.vai === "chi_huy" && n.id >= 100000 && n.id < 200000); // chỉ huy độc lập (S.nguoi)
    if (xeChay) {
      if (n.vai === "lai_xe") return "tắt bơm, thu vòi";
      if (n.vai === "chi_huy") return "kiểm tra, báo cáo dập tắt";
      return "thu dọn vòi, lăng";
    }
    return /phun|cầm lăng|vận hành bơm|cấp nước|làm mát/i.test(v) ? "thu dọn, chờ lệnh" : null;
  }
  // 04/12 Claude: 1 cách đếm quân số cho mọi chỗ (thanh trên + bảng Tổng lực lượng): kíp xe CC (theo kế hoạch kíp, chưa tính thì x.kip) + kíp xe hỗ trợ + người đặt tay; kho trang bị không phải người
  function tongCBCS() {
    const kh = (typeof KQ !== "undefined" && KQ && KQ.keHoach) || {};
    return S.xe.reduce((s, x) => s + (kh[x.id] ? kh[x.id].nguoi.length : (x.kip != null ? +x.kip : 6)), 0)
      + (S.thiet_bi || []).filter(t => t.nhom === "xe").reduce((s, t) => s + kipXeKhac(t).length, 0)
      + (S.nguoi || []).reduce((s, n) => s + (+n.so || 1), 0);
  }
  function capNhatTomTatDau() {
    const el = $("#dau-tom-tat"); if (!el) return;
    const xem = document.body.classList.contains("xem") || S.buoc === 4;
    el.hidden = !xem;
    // 0417i (SUA-21 Mục 2.3): tách ✋ vào trực tiếp #vung-map (không nhét trong #ban-do-con) để tắt bản đồ con hay mở thẻ vẫn luôn bấm được ✋
    let nutKeo = $("#b-keo-nguoi");
    const vMap = $("#vung-map");
    if (!nutKeo && vMap) {
      nutKeo = document.createElement("button"); nutKeo.type = "button"; nutKeo.id = "b-keo-nguoi"; nutKeo.innerHTML = '<img class="ui-ic" src="hinh/ui/ban_tay.svg" alt="">';
      nutKeo.addEventListener("click", e => { e.stopPropagation(); batTatKeoNguoi(); });
      vMap.appendChild(nutKeo);
    }
    if (nutKeo) { nutKeo.hidden = !xem; nutKeo.style.bottom = ""; }
    if (!xem) return;
    const soXeCC = S.xe.length;
    const soXeHT = (S.thiet_bi || []).filter(t => t.nhom === "xe").length;
    const soCBCS = tongCBCS();
    const soNN = (S.cuu_nan || []).length;
    const b = KQ && KQ.mp ? buocT() : null;
    const o = (ic, so, ten, cls) => `<div class="tt-o" title="${ten}"><i>${ic}</i><b class="${cls || ""}">${so}</b></div>`;
    let soBox = el.querySelector(".tt-so-wrap");
    if (!soBox) { el.innerHTML = `<div class="tt-so-wrap"></div>`; soBox = el.querySelector(".tt-so-wrap"); }
    const soLangPhun = b && Array.isArray(b.dangPhun) ? b.dangPhun.filter(dp => dp && dp.phun).length : 0;
    soBox.innerHTML = (b ? o("🔥", fmt(b.L) + "m", "Bán kính cháy") + o("💧", fmt(b.Qcan), "Nước cần (l/s)") + o("🚿", fmt(b.Qphun), "Nước phun vào lửa (l/s)", b.Qphun >= b.Qcan && b.Qcan > 0 ? "on" : "canh") + o("🔫", soLangPhun, "Số lăng đang phun (gồm cả lăng xe thang)") + '<span class="tt-vach"></span>' : "")
      + o("🚒", soXeCC + (soXeHT ? "+" + soXeHT : ""), soXeHT ? `${soXeCC} xe chữa cháy + ${soXeHT} xe hỗ trợ` : "Xe chữa cháy")
      + o("👷", soCBCS, "Tổng quân số (CBCS)") + (soNN ? o("🧍", soNN, "Nạn nhân") : "");
    if (!nutKeo) return;
    nutKeo.classList.toggle("chinh", !!S.lop.keo_nguoi);
    nutKeo.title = S.lop.keo_nguoi ? "Xong chỉnh chỗ đứng (đang bật kéo người)" : "Chỉnh chỗ đứng người (kéo từng chiến sĩ trên bản đồ)";
  }
  function batTatKeoNguoi() {
    S.lop.keo_nguoi = !S.lop.keo_nguoi;
    if (S.lop.keo_nguoi && hen) chayDung();
    ve(); veLop(); capNhatTomTatDau(); luuTam();
  }
  // 0416i: nút ✋ Chỉnh chỗ đứng ở cột trái (không bị phá DOM khi chạy, tự tạm dừng để kéo mượt, đồng bộ 🔓)
  if ($("#dau-tom-tat")) $("#dau-tom-tat").addEventListener("click", e => { if (!e.target.closest("#b-keo-nguoi")) return; e.stopPropagation(); batTatKeoNguoi(); });
  function hoiLoiTruoc(tiep) {
    const ds = boQuaLoi ? [] : loiTruocDienTap(); if (!ds.length) return tiep();
    const coViecTrong = dsViecCanXuLy().some(v => xeNhanCuaViec(v.loai, v.id).length === 0) && (S.xe.length > 0 || (S.thiet_bi || []).some(t => t.nhom === "xe"));
    let el = $("#canh-bao-truoc"); if (!el) { el = document.createElement("div"); el.id = "canh-bao-truoc"; $("#canh").appendChild(el); L.DomEvent.disableClickPropagation(el); }
    el.innerHTML = `<h3>⚠ Còn ${ds.length} lỗi trước khi diễn tập</h3><ul>${ds.map((o, i) => `<li data-i="${i}">${esc(o.s)}</li>`).join("")}</ul>`
      + `<p style="display:flex;gap:6px;flex-wrap:wrap">`
      + (coViecTrong ? `<button class="chinh" data-cb="tu_giao">✨ Tự giao việc còn trống rồi chạy</button>` : "")
      + `<button ${coViecTrong ? "" : 'class="chinh" '}data-cb="chay">▶ Vẫn chạy</button>`
      + `<button data-cb="sua">Để tui sửa trước</button></p>`;
    el.hidden = false;
    el.onclick = e => { const b = e.target.closest("[data-cb]"), li = e.target.closest("li[data-i]");
      if (li) { const o = ds[+li.dataset.i]; if (o.loai) { el.hidden = true; chonMon(o.loai, o.id, true); } return; }
      if (!b) return; el.hidden = true;
      if (b.dataset.cb === "tu_giao") { tuGiaoViec(true); bayXe(); doi(); boQuaLoi = true; try { tiep(); } finally { boQuaLoi = false; } }
      else if (b.dataset.cb === "chay") { boQuaLoi = true; try { tiep(); } finally { boQuaLoi = false; } }
      else { const o = ds.find(q => q.loai); if (o) { if (S.buoc === 4) sangBuoc(3); chonMon(o.loai, o.id, true); } } };
  }
  function vaoCheDoXem(boQua) {
    if (document.body.classList.contains("dang-giao-viec")) thoatCheDoGiaoViec();
    if (S.buoc === 2 || S.buoc === 3) { buocTruocXem = S.buoc; if (S.buoc === 2) muc2TruocXem = S.muc2 || "ht"; }
    if (!boQua && !boQuaLoi && loiTruocDienTap().length) return hoiLoiTruoc(() => vaoCheDoXem(true));
    if (S.buoc !== 4) sangBuoc(4);
    S.chon = null; $("#hoi").hidden = true; $("#menu").hidden = true; datCheDo("chon");
    if (S.lop) S.lop.keo_nguoi = false; // 04/12 Claude: vào xem luôn ở chế độ xem, không giữ "Chỉnh chỗ đứng" đã lưu trong file
    document.body.classList.add("xem");
    capNhatTomTatDau();
    if (S.t >= tDung() - 1e-4) datT(0);
    if (!hen) chayDung();
    ve();
  }
  function batDauXem() { vaoCheDoXem(false); }
  function thoatXem() {
    if (hen) chayDung();
    document.body.classList.remove("xem");
    if (S.buoc === 4) {
      if (buocTruocXem === 2) S.muc2 = muc2TruocXem || "ht";
      sangBuoc(buocTruocXem === 2 ? 2 : 3);
    } else ve();
    capNhatTomTatDau(); // 04/12 Claude: gọi SAU khi rời bước 4, trước đó S.buoc còn 4 nên số liệu kẹt lại cột trái lúc soạn
  }
  if ($("#nut-bat-dau")) $("#nut-bat-dau").onclick = () => vaoCheDoXem(false);
  function chayDung() {
    if (hen) { clearInterval(hen); hen = null; $("#nut-chay").innerHTML = '<img class="ui-ic" src="hinh/ui/phat.svg" alt="">'; return; }
    // Người không chuyên bấm ▶ ngay ở bước 1–3: tự động gọi thaAuto để chạy diễn tập luôn
    if (S.buoc !== 4 && (S.xe.length || S.chay || S.thiet_bi.length || S.nguoi.length)) { thaAuto(); return; }
    const lim = tDung();
    if (S.t >= lim - 1e-4) S.t = 0;
    $("#nut-chay").innerHTML = '<img class="ui-ic" src="hinh/ui/tam_dung.svg" alt="">';
    hen = 1;
    datBoHen();
  }
  if ($("#nut-ve-0")) $("#nut-ve-0").onclick = () => { if (hen) chayDung(); datT(0); };
  $("#nut-chay").onclick = () => { if (S.buoc === 4 && !document.body.classList.contains("xem") && !hen) batDauXem(); else chayDung(); }; // ▶ = bắt đầu xem
  $("#nut-thoat-xem").onclick = thoatXem; L.DomEvent.disableClickPropagation($("#nut-thoat-xem"));
  if ($("#chon-toc-do")) $("#chon-toc-do").onchange = e => { tocDo = +e.target.value || 1; };
  if ($("#chon-dung")) $("#chon-dung").onchange = e => { kieuDung = e.target.value; oT.max = String(tDung()); };
  // 0417v: Nút icon chế độ chạy (#nut-che-do-chay) + popover bật lên trên thay dropdown chữ dài
  (function () {
    const nut = $("#nut-che-do-chay"), pop = $("#menu-che-do-chay"), sel = $("#chon-dung");
    if (!nut || !pop || !sel) return;
    const ICON_HET = '<img class="ui-ic" src="hinh/ui/che_do_het.svg" alt="">';
    const ICON_60 = '<img class="ui-ic" src="hinh/ui/che_do_60.svg" alt="">';
    const capNhat = () => {
      const v = sel.value || "het";
      nut.innerHTML = v === "60" ? ICON_60 : ICON_HET;
      nut.title = v === "60" ? "Chế độ chạy: Tới 60:00 (bấm để đổi)" : "Chế độ chạy: Chạy hết diễn biến (bấm để đổi)";
      pop.querySelectorAll("[data-dung]").forEach(b => b.classList.toggle("dang", b.dataset.dung === v));
    };
    const dong = () => { pop.hidden = true; nut.setAttribute("aria-expanded", "false"); };
    nut.onclick = e => { e.stopPropagation(); const mo = pop.hidden; pop.hidden = !mo; nut.setAttribute("aria-expanded", String(mo)); };
    pop.onclick = e => {
      const b = e.target.closest("[data-dung]"); if (!b) return;
      sel.value = b.dataset.dung;
      if (sel.onchange) sel.onchange({ target: sel });
      capNhat(); dong();
    };
    document.addEventListener("click", e => { if (!pop.hidden && !e.target.closest("#menu-che-do-chay") && !e.target.closest("#nut-che-do-chay")) dong(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !pop.hidden) dong(); });
    capNhat();
  })();
  window.addEventListener("resize", () => { map.invalidateSize({ pan: false }); if (S.lop.bd) veBieuDo(); });
  // JOB-SUA-17: Panel dính mép mở/đóng làm #ban-do co giãn -> tự cập nhật khung bản đồ mà giữ nguyên tâm (không giật)
  if (typeof ResizeObserver !== "undefined" && $("#ban-do")) {
    let rafResize = 0;
    new ResizeObserver(() => {
      if (rafResize) cancelAnimationFrame(rafResize);
      rafResize = requestAnimationFrame(() => { rafResize = 0; map.invalidateSize({ pan: false }); if (S.lop.bd) veBieuDo(); });
    }).observe($("#ban-do"));
  }
  ["#ben", "#duoi", "#the", "#lop", "#menu", "#menu-cc", "#bay", "#hoi", "#dau-pc"].forEach(s => { const el = $(s); if (el) { L.DomEvent.disableClickPropagation(el); L.DomEvent.disableScrollPropagation(el); } });

  // ---------------- công cụ trên bản đồ ----------------
  let cheDo = "chon", dangVe = null, tbTheoXe = null, tbTheoKho = null, bomTuXe = null, roMoocKeoId = null;
  function datCheDo(m) {
    const cuChinhVoi = cheDo === "chinh_voi";
    cheDo = m;
    document.body.classList.toggle("che-do-chinh-voi", m === "chinh_voi");
    const hopCN = document.getElementById("khung-chon-nhieu"); if (hopCN) hopCN.remove();
    try { veVungAnToan(kieuGoiY()); } catch (e) { }
    try { capNhatDaiCheDo(); } catch (e) { }
    if (m !== "voi" && m !== "rao" && m !== "mat_nuoc" && m !== "chay_vung" && m !== "duong_bang" && m !== "duong_tay") dangVe = null;
    if (m === "chon_nhieu") { if (map.dragging) map.dragging.disable(); }
    else if (m !== "cat") { if (map.dragging) map.dragging.enable(); }
    lopTam.clearLayers();
    map.getContainer().style.cursor = (m === "chon" || m === "chinh_voi") ? "" : "crosshair";
    veMenuCC();
    nhac({ chinh_voi: "Chế độ Chỉnh vòi & ba chạc: kéo ba chạc (Y/E), đầu lăng, chấm bẻ góc; bấm + để chèn đỉnh; bấm đúp/chuột phải đỉnh để xóa. Nhấn Esc để thoát.", chay: "Bấm vào chỗ phát sinh cháy.", chay_vung: "Bấm từng điểm khoanh vùng cháy / cháy rừng. Bấm lại điểm đầu, bấm đúp hoặc Enter để khép kín.", duong_bang: "Bấm từng điểm dọc tuyến đường băng cản lửa. Bấm đúp hoặc Enter để xong.", duong_tay: "Bấm từng điểm vẽ đường đi từ điểm xuất phát 🚩 hoặc nối vào mạng đường (tự bắt dính 🚩/nút đường; Enter hoặc bấm đúp để xong).", chon_nhieu: "Kéo khung chữ nhật trên bản đồ để chọn nhiều đối tượng, hoặc Shift+Click để thêm/bớt.", cong: "Bấm vào cổng của cơ sở.", xp: "Bấm vào chỗ xe xuất phát.", voi: "Bấm từng điểm dọc đường kéo vòi tới chỗ đặt lăng. Bấm đúp hoặc Enter để xong.", rao: "Bấm từng góc tường rào. Bấm lại điểm đầu để khép kín, bấm đúp hoặc Enter để xong (rào hở).", mat_nuoc: "Bấm từng điểm theo mép sông/hồ. Bấm lại điểm đầu, bấm đúp hoặc Enter để khép kín vùng nước." }[m] ||
      (m.startsWith("xe:") || m.startsWith("nguoi:") ? "Bấm lên bản đồ để đặt." : ""));
    // 0423y + 0424a: Banner gợi ý bắt đầu vẽ đường đi từ điểm xuất phát 🚩 (ẩn triệt để khi rời duong_tay hoặc ở Bước 4)
    let bnDT = document.getElementById("banner-duong-tay");
    const hienBnDT = (m === "duong_tay" && S.buoc !== 4 && dsDiemXuatPhat().length > 0);
    if (hienBnDT) {
      if (!bnDT) {
        bnDT = document.createElement("div");
        bnDT.id = "banner-duong-tay";
        bnDT.style.cssText = "position:absolute;top:12px;left:50%;transform:translateX(-50%);z-index:920;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:6px 10px;box-shadow:0 4px 14px rgba(15,23,42,.14);align-items:center;gap:8px;font-size:13px";
        $("#vung-map").appendChild(bnDT);
        L.DomEvent.disableClickPropagation(bnDT);
      }
      bnDT.innerHTML = `<span>🛣 Vẽ đường đi</span><button type="button" data-dt-tu-xp class="chinh" style="padding:4px 10px;border-radius:7px;cursor:pointer">🚩 Bắt đầu từ điểm xuất phát</button>`;
      bnDT.hidden = false;
      bnDT.style.display = "flex";
      bnDT.onclick = ev => {
        const b = ev.target.closest("[data-dt-tu-xp]"); if (!b) return;
        const xps = dsDiemXuatPhat(); if (!xps.length) return;
        const xp0 = xps[0];
        dangVe = { duong_tay: true, diem: [xp0.slice()] };
        lopTam.clearLayers();
        L.circleMarker(xp0, { radius: 7, color: "#2563eb", fillColor: "#ffffff", fillOpacity: 1, weight: 2.5 }).addTo(lopTam);
        nhac("🚩 Đã bắt đầu từ điểm xuất phát — bấm tiếp các điểm dọc đường vào hiện trường (Enter/bấm đúp để xong).", 4500);
      };
    } else if (bnDT) {
      bnDT.hidden = true;
      bnDT.style.display = "none";
    }
    veBen();
    if (cuChinhVoi !== (m === "chinh_voi")) ve();
  }
  function batDauVe(x, nhanh) { if (!x) return; datCheDo("voi"); dangVe = { xe: x.id, diem: [hongBom(x)], nhanh: nhanh || 1 }; nhac(`Kéo vòi tay từ xe ${S.xe.indexOf(x) + 1}: bấm vào VỊ TRÍ ĐÍCH (chỗ đặt lăng), máy tự đi vòng rào, qua cổng. Giữ Shift nếu muốn bấm từng điểm.`); }
  function batDauVeBon(t) { datCheDo("voi"); dangVe = { bon: t.id, diem: [[t.lat, t.lng]] }; nhac("Kéo vòi từ xe bồn: bấm từng điểm, điểm cuối bấm vào xe chữa cháy cần cấp nước.", 6000); }
  function xeGan(latlng, px) {
    const p = map.latLngToContainerPoint(latlng);
    let best = null, bd = px || 30;
    S.xe.forEach(x => { const d = p.distanceTo(map.latLngToContainerPoint([x.lat, x.lng])); if (d < bd) { bd = d; best = x; } });
    return best;
  }
  function ketThucVe(luu) {
    if (cheDo === "chinh_voi") return;
    if (cheDo === "mat_nuoc") {
      if (dangVe && luu && dangVe.diem.length >= 3) {
        S.nuoc_tay = S.nuoc_tay || [];
        const n = { id: dem++, diem: dangVe.diem, thay_osm: false };
        S.nuoc_tay.push(n); S.chon = { loai: "nuoc_tay", id: n.id };
        G = null; veNen();
      }
      datCheDo("chon"); bayXe(); doi(); return;
    }
    if (cheDo === "chay_vung") {
      if (dangVe && luu && dangVe.diem.length >= 3) {
        S.chay_vung = S.chay_vung || [];
        const v = { id: dem++, diem: dangVe.diem, loai: "rung_duoi_tan_nhanh", huong_gio: Number.isFinite(+S.huong_gio) ? +S.huong_gio : 90, v_gio_ms: 3 };
        S.chay_vung.push(v); S.chon = { loai: "chay_vung", id: v.id };
      }
      datCheDo("chon"); bayXe(); doi(); return;
    }
    if (cheDo === "duong_bang") {
      if (dangVe && luu && dangVe.diem.length >= 2) {
        S.duong_bang = S.duong_bang || [];
        const db = { id: dem++, diem: dangVe.diem, rong_m: 10, co_san: false, kieu: "bang_trang" };
        S.duong_bang.push(db); S.chon = { loai: "duong_bang", id: db.id };
        const pHoi = diemDoc(db.diem, dai(db.diem) / 2) || db.diem[db.diem.length - 1];
        datCheDo("chon"); doi();
        setTimeout(() => hoiDuongBang(db, evTu(pHoi)), 60);
        return;
      }
      datCheDo("chon"); doi(); return;
    }
    if (cheDo === "duong_tay") {
      if (dangVe && luu && dangVe.diem.length >= 2) {
        S.duong_tay = S.duong_tay || [];
        const dt = { id: dem++, ten: "Đường vẽ tay " + (S.duong_tay.length + 1), rong_m: 6, diem: dangVe.diem, nhom_id: null };
        S.duong_tay.push(dt); S.chon = { loai: "duong_tay", id: dt.id };
        G = null; veNen();
        const lt = kiemLienThongDuongTay(dt);
        if (lt.co_xp && !lt.ok) {
          nhac("⚠️ Tuyến đường chưa nối tới điểm xuất phát 🚩 hoặc mạng đường — bấm '🔗 Nối đầu tuyến vào 🚩 gần nhất' trong thẻ!", 6000);
        } else if (lt.co_xp) {
          nhac("✅ Đường vẽ tay đã nối thông từ điểm xuất phát 🚩 (xe sẽ ưu tiên đi theo tuyến này).", 4000);
        }
      }
      datCheDo("chon"); bayXe(); doi(); return;
    }
    if (cheDo === "rao") {
      if (dangVe && luu && dangVe.diem.length >= 2) { const r = { id: dem++, diem: dangVe.diem, kin: !!dangVe.kin }; S.rao.push(r); S.chon = { loai: "rao", id: r.id }; nhac(`Đã vẽ tường rào ${r.kin ? "kín" : "hở"} ${fmt(dai(r.kin ? r.diem.concat([r.diem[0]]) : r.diem), 0)} m. Vòi, người, xe chỉ qua được ở cổng.`, 5000); }
      datCheDo("chon"); bayXe(); doi(); return;
    }
    if (cheDo === "voi" && dangVe && dangVe.bon != null) { // xe bồn cấp nước cho xe chữa cháy ở cuối đường vòi
      const cuoi_ = dangVe.diem[dangVe.diem.length - 1], x = luu && dangVe.diem.length >= 2 ? xeGan(L.latLng(cuoi_[0], cuoi_[1]), 45) : null;
      if (x) { const t = S.thiet_bi.find(v => v.id === dangVe.bon); x.nguon = "bon:" + dangVe.bon; if (t) t.voi_cap = dangVe.diem.concat([[x.lat, x.lng]]); nhac(`Xe bồn cấp nước cho xe ${S.xe.indexOf(x) + 1}.`, 4000); }
      else if (luu) nhac("Điểm cuối phải bấm vào một xe chữa cháy.", 4000);
      datCheDo("chon"); doi(); return;
    }
    if (cheDo === "voi" && dangVe && luu && dangVe.diem.length >= 2) {
      const cuoiV = dangVe.diem[dangVe.diem.length - 1];
      const xuongV = (S.thiet_bi || []).find(t => (t.nhom || "thiet_bi") === "xe" && laXuong(t) && kc([t.lat, t.lng], cuoiV) <= 18);
      const xx = S.xe.find(v => v.id === dangVe.xe);
      if (xuongV && xx) {
        datCheDo("chon");
        const tuMoi = noiVoiRaXuong(xx, xuongV);
        if (tuMoi) S.chon = { loai: "tuyen", id: tuMoi.id };
        return;
      }
      const id = dem++;
      if (xx) xx.bay_dh = null; // vẽ tay: thôi tự bày lại
      S.tuyen.push({ id, xe: dangVe.xe, diem: dangVe.diem, voi: dangVe.nhanh > 1 ? "A66" : "B51", lang: 13, dz: 0, t_trien_khai: 3, che_do: "chuan", Hb_tay: 60, nhanh: dangVe.nhanh || 1, n_nhanh: 2, voi_nhanh: "B51" });
      S.chon = { loai: "tuyen", id };
    }
    datCheDo("chon"); doi();
  }
  // Thả auto (cho người không chuyên): chỉ cần thả xe/người là chạy diễn tập đầy đủ!
  // Tự đặt đám cháy nếu quên, tự tạo đường xe chạy vào 60 m nếu chưa quét OSM, tự kéo vòi, tự quay cần xe thang về lửa.
  // 0422j: Tự chia mũi bao vây Cháy vùng — ưu tiên mũi chặn đầu gió, sau đó dàn đều 2 sườn; Xe xúc / Dân phòng nhận Dải ngăn cháy
  function tuChiaMuiChayVung(vId, imLang) {
    const v = (S.chay_vung || []).find(q => String(q.id) === String(vId));
    if (!v || !v.diem || v.diem.length < 3) return 0;
    const dtV = T.dienTichChuViVung ? T.dienTichChuViVung(v.diem) : null;
    const tam = (dtV && dtV.tam) || v.diem[0];
    const ring = v.diem.concat([v.diem[0]]), Lr = dai(ring);
    const hGio = +v.huong_gio || 0;
    let sDauGio = 0, bestLech = Infinity;
    for (let i = 0; i < 24; i++) {
      const s = (i / 24) * Lr, pt = diemDoc(ring, s);
      const lech = Math.abs(((huong(tam, pt) - hGio + 540) % 360) - 180);
      if (lech < bestLech) { bestLech = lech; sDauGio = s; }
    }
    const xeRanh = S.xe.filter(x => !(S.viec_giao || []).some(g => g.loai_xe === "xe" && g.xe_id === x.id && (g.loai_viec === "chay" || g.loai_viec === "chay_vung")));
    let demGiao = 0;
    const nXe = xeRanh.length;
    xeRanh.forEach((x, idx) => {
      const buoc = nXe > 1 ? ((idx === 0 ? 0 : (idx % 2 === 1 ? Math.ceil(idx / 2) : -Math.ceil(idx / 2))) / Math.max(2, nXe)) * Lr : 0;
      const sMui = ((sDauGio + buoc) % Lr + Lr) % Lr;
      const pMui = diemDoc(ring, sMui);
      if (giaoViecChoXe("xe", x.id, "chay_vung", v.id, false, true, pMui)) demGiao++;
    });
    const db0 = (S.duong_bang || []).find(b => b.diem && b.diem.length >= 2);
    (S.thiet_bi || []).filter(t => ["xe_xuc", "xe_cnch", "xe_cho_quan", "dan_phong", "bien_phong", "kiem_lam"].includes(t.ma)
      && !(S.viec_giao || []).some(g => g.loai_xe === "tb" && g.xe_id === t.id)).forEach(t => {
      if (db0 && giaoViecChoXe("tb", t.id, "duong_bang", db0.id, false, true)) demGiao++;
      else if (giaoViecChoXe("tb", t.id, "chay_vung", v.id, false, true)) demGiao++;
    });
    (S.nguoi || []).filter(n => n.loai === "co_so" && (!Array.isArray(n.viec_cs) || !n.viec_cs.length)).forEach(n => {
      n.viec_cs = [{ loai: "chay_vung", id: v.id }];
      demGiao++;
    });
    if (!imLang) {
      bayXe(); doi();
      nhac(demGiao ? `⚡ Đã chia ${demGiao} mũi bao vây (ưu tiên chặn đầu gió + 2 sườn${db0 ? " + mở dải ngăn cháy" : ""}).` : "Chưa có xe/lực lượng rảnh — thả xe ở Bước 3 trước rồi bấm Tự chia mũi.", 4500);
    }
    return demGiao;
  }
  function thaAuto() {
    if (document.body.classList.contains("dang-giao-viec")) thoatCheDoGiaoViec(); // 04/12: chạy AUTO thì thoát chế độ giao
    if (!S.chay && !(S.chay_vung && S.chay_vung.length)) {
      const c = S.xe.length
        ? diem(S.xe[0].lat, S.xe[0].lng, 22, (+S.xe[0].huong || 45))
        : [map.getCenter().lat, map.getCenter().lng];
      S.chay = { co_so: "nha_o_4", v_chon: "max", v_tay: 1, I_chon: "bang", I_tay: 0.1, goc: 360, huong: 0, lat: c[0], lng: c[1] };
      nhac("Chưa đặt lửa — máy tự đặt đám cháy để diễn tập (kéo 🔥 nếu muốn dời).", 5000);
    }
    if (S.quet && S.quet.ways && S.quet.ways.length) bayXe();
    if (S.chay_vung && S.chay_vung.length) S.chay_vung.forEach(v => tuChiaMuiChayVung(v.id, true));
    // Việc 4: Auto ghép toàn bộ việc còn trống với xe hợp nhất (giữ nguyên việc đã giao tay)
    tuGiaoViec(true);
    const g = doThi(), dsD = dsDam(), daCo = dsD.map(() => 0);
    S.tuyen.forEach(t => { if (t.diem && t.diem.length > 1) daCo[damGan(t.diem[t.diem.length - 1])]++; });
    S.xe.forEach((x, idx) => {
      // nhiều điểm cháy: xe chưa có vòi nhận điểm cháy gần nhất trong các điểm đang ít lăng nhất
      const coVoi = S.tuyen.some(t => t.xe === x.id), it = Math.min(...daCo);
      const chonK = coVoi ? damGan([x.lat, x.lng]) : dsD.filter(d => daCo[d.k] === it).reduce((a, d) => kc([x.lat, x.lng], [d.lat, d.lng]) < kc([x.lat, x.lng], [a.lat, a.lng]) ? d : a).k;
      if (!coVoi) daCo[chonK]++;
      let lua = [dsD[chonK].lat, dsD[chonK].lng];
      const m = mauXe(x.mau);
      // Nếu chưa có đường xe chạy vào (chưa quét OSM / chưa đặt điểm xuất phát): tự tạo đường chạy vào 60 m từ phía ngoài
      if (!m.khieng_tay && (!x.duong_xe || x.duong_xe.length < 2)) {
        const hVao = huong([x.lat, x.lng], lua);
        const xp = diem(x.lat, x.lng, 60, (hVao + 180) % 360);
        x.duong_xe = [xp, [x.lat, x.lng]];
        x.L_den = 60;
        if (!x.huong_tay) x.huong = Math.round(hVao);
        if (!x.t_tay) x.t_den = Math.round(2 * (2.0 + idx * H.gian_cach_xe.gia_tri)) / 2;
      }
      if (S.tuyen.some(t => t.xe === x.id)) return;
      // 04/12 (ní: "bấm vào mà tự động rải vòi"): chỉ xe ĐÃ NHẬN việc chữa cháy mới được rải vòi, và rải tới đúng đám đã giao.
      // Xe chỉ cứu nạn / dọn vật cản / chưa có việc thì KHÔNG tự kéo vòi tới đám gần nhất.
      const gChay = (S.viec_giao || []).find(g => g.loai_xe === "xe" && g.xe_id === x.id && g.loai_viec === "chay");
      if (!gChay) return;
      const damGiao = dsD.find(d => (d.k === 0 ? 0 : d.id) === gChay.viec_id);
      if (damGiao) lua = [damGiao.lat, damGiao.lng];
      let ds = [[x.lat, x.lng], lua];
      if (DD) {
        // vòi ra từ họng đẩy sau xe, né nhà, qua cổng nếu xe ở ngoài; lửa trong nhà thì lăng đứng sát tường 1 m, ngoài trời cách 8 m
        ds = duongQuaCong(hongBom(x), lua);
      } else if (g) {
        const a = T.nutGanNhat(g, [x.lat, x.lng]), bN = T.nutGanNhat(g, lua), r = T.dijkstra(g, a.id, () => true);
        if (r.d[bN.id] != null) { const p = [bN.id]; while (r.truoc[p[0]] != null) p.unshift(r.truoc[p[0]]); ds = [[x.lat, x.lng]].concat(p.map(id => g.nut[id]), [lua]); }
      }
      const c = catDuong(ds, Math.min(kc(ds[ds.length - 1], lua) > 2 ? 1 : 8, dai(ds) / 2));
      if (dai(c) > 1) S.tuyen.push({ id: dem++, xe: x.id, diem: c, voi: "B51", lang: 13, dz: 0, t_trien_khai: 3, che_do: "chuan", Hb_tay: 60, nhanh: 1, n_nhanh: 2, voi_nhanh: "B51", tu_dong: true });
    });
    // Xe thang: tự quay cần hướng về đám cháy và tự chỉnh độ vươn
    (S.thiet_bi || []).forEach(t => {
      if ((t.nhom || "thiet_bi") === "xe" && t.ma === "xe_thang") {
        const dThan = window.HinhVe && HinhVe.DM.xe.xe_thang_than;
        const lech = dThan ? (dThan.dai_m / 2 - (dThan.tam_mam_tu_duoi_m || 1.4)) : 3.85;
        // 04/12: chỉ quay cần khi xe thang đã nhận việc — chữa cháy thì về đám đã giao, cứu nạn thì về nạn nhân
        const vg = (S.viec_giao || []).filter(g => g.loai_xe === "tb" && g.xe_id === t.id);
        const gC = vg.find(g => g.loai_viec === "chay"), gN = vg.find(g => g.loai_viec === "nan_nhan");
        let dg = null;
        if (gC) dg = dsD.find(d => (d.k === 0 ? 0 : d.id) === gC.viec_id) || dsD[damGan([t.lat, t.lng])];
        else if (gN) dg = (S.cuu_nan || []).find(c => String(c.id) === String(gN.viec_id));
        if (!dg) return;
        const tamMam = diem(t.lat, t.lng, -lech, +t.huong || 0), lua = [dg.lat, dg.lng];
        t.goc_can = Math.round(huong(tamMam, lua));
        t.vuon_m = Math.max(4, Math.min(23, Math.round(kc(tamMam, lua))));
        if (!t.nhiem_vu) t.nhiem_vu = gC ? "Phun nước trên cao" : "Cứu nạn trên cao";
      }
    });
    S.chon = null; KQ = tinhTatCa(); sangBuoc(4); datT(0); batDauXem();
  }

  // Dựng mẫu diễn tập dựa trên dữ liệu đã quét của vùng (nhà, khuôn viên, đường thật OSM)
  function bayMauNhanh() {
    if (!S.quet || (!(S.quet.nha || []).length && !(S.quet.ways || []).length)) {
      nhac("Cần cắt vùng và quét bản đồ ở Bước 1 trước để dựng mẫu theo đúng nhà, đường thật.", 5000);
      sangBuoc(1);
      return;
    }
    const vTam = S.vung && S.vung.b ? [(S.vung.b[0] + S.vung.b[2]) / 2, (S.vung.b[1] + S.vung.b[3]) / 2] : [map.getCenter().lat, map.getCenter().lng];
    const trongVung = p => !S.vung || !S.vung.b || (p[0] >= S.vung.b[0] && p[0] <= S.vung.b[2] && p[1] >= S.vung.b[1] && p[1] <= S.vung.b[3]);
    const tamDaGiac = poly => { const s = poly.reduce((a, q) => [a[0] + q[0], a[1] + q[1]], [0, 0]); return [s[0] / poly.length, s[1] / poly.length]; };
    const dsNha = (S.quet.nha || []).filter(g => g.length >= 3).map(g => ({ g, c: tamDaGiac(g) }));
    const nhaTrong = dsNha.filter(n => trongVung(n.c));
    const nhaChon = (nhaTrong.length ? nhaTrong : dsNha).sort((a, b) => kc(a.c, vTam) - kc(b.c, vTam))[0];
    const tam = nhaChon ? nhaChon.c : vTam;

    S.chay = { co_so: "nha_o_4", v_chon: "max", v_tay: 1, I_chon: "bang", I_tay: 0.1, goc: 360, huong: 0, lat: tam[0], lng: tam[1] };
    S.chay_them = [];
    S.xe = []; S.tuyen = []; S.nguoi = []; S.cuu_nan = []; S.thiet_bi = []; S.kho = [];

    // Cửa vào từ đường ô tô thật cắt mép vùng
    const cua = goiYCuaVao();
    if (!S.xuat_phat && cua.length) S.xuat_phat = cua.slice().sort((a, b) => kc(a, tam) - kc(b, tam))[0];

    // Gợi ý tường rào khuôn viên & đặt cổng tại đường gần đám cháy nhất nếu chưa có rào
    if (!(S.rao || []).length && DD) {
      const dsKV = [].concat(S.quet.khuon_vien || [], S.quet.rao_osm || []).filter(poly => poly.length >= 3 && DD.trongDaGiac(tam, poly));
      if (dsKV.length) {
        const kv = dsKV[0];
        S.rao.push({ id: dem++, diem: kv.slice(), kin: true });
        if (!S.cong.length && S.xuat_phat) {
          const pGan = kv.slice().sort((a, b) => kc(a, S.xuat_phat) - kc(b, S.xuat_phat))[0];
          const cObj = { id: dem++, ten: "Cổng chính", lat: pGan[0], lng: pGan[1], rong: H_CONG };
          snapCongLenRao(cObj);
          S.cong.push(cObj);
        }
      }
    }

    // Lấy các điểm nút trên đường xe ô tô chạy được quanh đám cháy (từ S.quet.ways)
    const g = doThi();
    const nutDuong = [];
    if (g && S.quet.ways) {
      S.quet.ways.forEach(w => {
        const br = T.beRongDuong(w.tags, D.duong, S.tay_rong[w.id]);
        if (!br.xe_oto) return;
        w.geometry.forEach(pt => { const p = [pt.lat, pt.lon]; if (kc(p, tam) >= 12 && kc(p, tam) <= 95 && !nutDuong.some(q => kc(q, p) < 8)) nutDuong.push(p); });
      });
    }
    nutDuong.sort((a, b) => kc(a, tam) - kc(b, tam));
    const layDiemDuong = (minD, fallbackDeg, fallbackDist) => {
      const idx = nutDuong.findIndex(p => kc(p, tam) >= minD);
      if (idx >= 0) return nutDuong.splice(idx, 1)[0];
      return diem(tam[0], tam[1], fallbackDist, fallbackDeg);
    };

    const p1 = layDiemDuong(16, 230, 22);
    const p2 = layDiemDuong(24, 215, 34);
    const pThang = layDiemDuong(14, 120, 18);
    const pCt = layDiemDuong(32, 155, 34);
    const x1 = { id: dem++, mau: "hh_isuzu_nqr", lat: p1[0], lng: p1[1], huong: Math.round(huong(p1, tam)), t_den: 2.0, nguon: "tec", tu_dong: !!(g && (S.xuat_phat || cua.length)), t_tay: false, cong: null };
    const x2 = { id: dem++, mau: "hh_isuzu_fvr_5", lat: p2[0], lng: p2[1], huong: Math.round(huong(p2, tam)), t_den: 2.5, nguon: "tec", tu_dong: !!(g && (S.xuat_phat || cua.length)), t_tay: false, cong: null };
    S.xe.push(x1, x2);
    bayXe();

    const p1Thuc = [x1.lat, x1.lng];
    const pCh = diem(p1Thuc[0], p1Thuc[1], 5, Math.round(huong(p1Thuc, tam)));
    const pCs = diem(tam[0], tam[1], 10, Math.round(huong(tam, p1Thuc)) + 35);
    const pNn = diem(tam[0], tam[1], 5, Math.round(huong(tam, p1Thuc)) - 25);
    const pKho = diem(p1Thuc[0], p1Thuc[1], 7, Math.round(huong(p1Thuc, tam)) - 90);
    const pDen = tranhChongXe(diem(pKho[0], pKho[1], 6, Math.round(huong(pKho, tam))), 4.2);

    S.thiet_bi.push({ id: dem++, nhom: "xe", ma: "xe_thang", lat: pThang[0], lng: pThang[1], huong: Math.round(huong(pThang, tam)), goc_can: Math.round(huong(pThang, tam)), vuon_m: Math.max(8, Math.min(22, Math.round(kc(pThang, tam)))), hien_vung: true, nhiem_vu: "Phun nước trên cao" });
    S.nguoi.push({ id: dem++, loai: "chi_huy", so: 1, lat: pCh[0], lng: pCh[1], xe: x1.id }, { id: dem++, loai: "co_so", so: 4, lat: pCs[0], lng: pCs[1], xe: null });
    S.cuu_nan.push({ id: dem++, xe: x1.id, lat: pNn[0], lng: pNn[1], nguoi: [5, 6], cach: "khieng", thiet_bi: "kim_cat_thuy_luc" });
    S.thiet_bi.push({ id: dem++, nhom: "xe", ma: "xe_cuu_thuong", lat: pCt[0], lng: pCt[1], huong: Math.round(huong(pCt, tam)), nhiem_vu: "Sơ cứu, chuyển viện 115" });
    S.kho = S.kho || [];
    const kId = dem++;
    S.kho.push({ id: kId, ten: "Kho trang bị hiện trường", lat: pKho[0], lng: pKho[1], dai_m: 8, rong_m: 6, trang_bi: khoMacDinh() });
    S.thiet_bi.push({ id: dem++, nhom: "thiet_bi", ma: "den_chieu_sang", lat: pDen[0], lng: pDen[1], huong: Math.round(huong(pDen, tam)), kho: kId });
    if (S.vung && S.vung.b) map.fitBounds(L.latLngBounds([S.vung.b[0], S.vung.b[1]], [S.vung.b[2], S.vung.b[3]]), { animate: false, paddingTopLeft: [S.ben_gon ? 90 : 450, 70], paddingBottomRight: [70, 30] });
    else map.setView(tam, Math.max(map.getZoom(), 19));
    thaAuto();
    nhac("Đã dựng kịch bản mẫu bám sát nhà, đường thật của vùng đã quét!", 6000);
  }

  // Cứu nạn: người của xe đi tới nạn nhân, sơ cứu, đưa ra chỗ xe. Tốc độ, thời gian là GIẢ ĐỊNH (chưa có nguồn).
  // 0412zt (ní: "khiêng là nặng, cõng dìu là khác"): mỗi cách có hình riêng (hinh/o2d/cn_<cach>.svg) + khi nào dùng (gợi ý, giả định)
  function viTriMocDoan(ds, pGoc, t) {
    for (const m of ds) {
      if (!m.doan || !m.p) continue;
      const tr = Math.max(0.02, m.tr || 0.2), t1 = m.t_het == null ? Infinity : m.t_het;
      const tron = f => [pGoc[0] + (m.p[0] - pGoc[0]) * f, pGoc[1] + (m.p[1] - pGoc[1]) * f];
      if (t >= m.t - 1e-6 && t <= t1 + 1e-6) return m.p;
      if (t < m.t && t > m.t - tr) return tron((t - (m.t - tr)) / tr);
      if (t > t1 && t < t1 + tr) return tron(1 - (t - t1) / tr);
    }
    return null;
  }
  // Vị trí "gốc" (không tính mốc kéo tay của chính người đó) và việc đang làm của 1 người ở phút t.
  function viTriGocNguoi(idStr, t) {
    if (!N || !KQ) return null;
    const tCu = S.t, mocCu = S.moc_vi_tri;
    try {
      S.t = t; S.moc_vi_tri = Object.assign({}, mocCu || {}); delete S.moc_vi_tri[idStr];
      const canh = apNhieuLua(_tbLe.apNguoi(apNguoiXeKhacVaKho(apMangThietBi(apGiaoViec(apCuuNan(N.goiCanh({ t, S, KQ, D, keHoach: KQ.keHoach, cumXe: cumXe() })))))));
      const ng = canh && (canh.nguoi || []).find(n => String(n.id) === idStr);
      return ng && ng.vi_tri ? { p: ng.vi_tri, viec: ng.dang_lam || "" } : null;
    } catch (e) { return null; }
    finally { S.t = tCu; S.moc_vi_tri = mocCu; }
  }
  // Tìm đoạn đứng yên làm cùng 1 việc quanh phút t (lệch < 0,6 m, cùng dang_lam). Dò thô 0,6' rồi dò mịn 0,1' để < 100 ms trên cảnh đông >=20 CBCS.
  function doanViecNguoi(idStr, t) {
    const g = viTriGocNguoi(idStr, t); if (!g) return null;
    const giong = q => q && q.viec === g.viec && kc(q.p, g.p) < 0.6;
    const dtMin = 0.1, dtTho = 0.25, tMax = Math.max(1, tDung());
    let t0 = t, t1 = t;
    // Dò lùi thô -> mịn
    let buocLui = false;
    while (t0 - dtTho >= 0 && giong(viTriGocNguoi(idStr, t0 - dtTho))) { t0 -= dtTho; buocLui = true; }
    for (let k = 0; k < 6 && t0 - dtMin >= 0; k++) { if (!giong(viTriGocNguoi(idStr, t0 - dtMin))) break; t0 -= dtMin; }
    // Dò tới thô -> mịn
    while (t1 + dtTho <= tMax && giong(viTriGocNguoi(idStr, t1 + dtTho))) { t1 += dtTho; }
    for (let k = 0; k < 6 && t1 + dtMin <= tMax; k++) { if (!giong(viTriGocNguoi(idStr, t1 + dtMin))) break; t1 += dtMin; }
    if (!buocLui && t1 - t0 < 0.15) return null; // đang di chuyển: giữ kiểu mốc cũ
    return { t0: Math.round(t0 * 100) / 100, t1: t1 + dtMin > tMax ? null : Math.round(t1 * 100) / 100, p: g.p, viec: g.viec };
  }
  function apMocVaChongChong(canh) {
    if (!canh) return canh;
    // S1: Áp dụng mốc vị trí theo thời gian (đi bộ 1,5 m/s từ vị trí cũ tới mốc mới, không nhảy!) + B4: chống chồng người (>= 1,1 m giả định)
    const keoN = !!S.lop.keo_nguoi, vtN = S.vi_tri_nguoi || {}, mocs = S.moc_vi_tri || {};
    const viTriTheoMoc = (idStr, pGoc, tPhut) => {
      const ds0 = mocs[idStr];
      if (!Array.isArray(ds0) || !ds0.length) return pGoc;
      const pDoan = viTriMocDoan(ds0, pGoc, tPhut); if (pDoan) return pDoan; // 0417g: mốc cả đoạn việc
      const ds = ds0.filter(m => !m.doan); if (!ds.length) return pGoc;
      let pCur = pGoc;
      for (let i = 0; i < ds.length; i++) {
        const m = ds[i];
        if (tPhut < m.t - 1e-6) break;
        const duong = DD ? (duongQuaCong(pCur, m.p) || [pCur, m.p]) : [pCur, m.p];
        const L_ = dai(duong), tDi = L_ / 1.1 / 60; // 0418n: đi bộ chiến thuật ~1,1 m/s (4 km/h) để xem ở 3× mượt mắt, không phi như tên lửa
        if (tDi > 1e-4 && tPhut < m.t + tDi) {
          const f = Math.max(0, Math.min(1, (tPhut - m.t) / tDi));
          return diemDoc(duong, f * L_);
        }
        pCur = m.p;
      }
      return pCur;
    };
    (canh.nguoi || []).forEach(ng => {
      ng.keo = keoN;
      const idStr = String(ng.id);
      if (mocs[idStr] && mocs[idStr].length) {
        ng.vi_tri = viTriTheoMoc(idStr, ng.vi_tri, S.t);
      } else {
        const pTay = vtN[idStr];
        if (Array.isArray(pTay) && pTay.length === 2 && isFinite(pTay[0])) ng.vi_tri = pTay;
      }
    });
    // JOB-SUA-4 (Mục 2): Không ai (chiến sĩ, chỉ huy, cơ sở, dân phòng, y tế, CSGT, điện lực…) được đứng/đi trong vùng cháy (trừ nạn nhân chờ cứu)
    (canh.nguoi || []).forEach(ng => {
      if (ng && ng.vi_tri && ng.vai !== "nan_nhan" && !ng.tren_gio) ng.vi_tri = dayRaKhoiLua(ng.vi_tri, S.t);
    });
    // T1: Chống chồng người đứng yên (>= 1,18 m >= 1,1 m giả định) — 16 lượt lặp, giữ cố định lái xe ở bơm & số 1 phun lăng
    if (N && N.chongChongNguoi) N.chongChongNguoi(canh.nguoi, 1.18);
    return canh;
  }
  function apGiaoViec(canh) {
    S.xe.forEach(x => Object.entries(x.giao || {}).forEach(([so, v]) => {
      if (v === "cuu_nan") return;
      const n = canh.nguoi.find(m => m.id === x.id * 100 + +so); if (!n || S.t < +x.t_den) return;
      const gtb = (x.giao_tb || {})[so];
      const tenTb = gtb && window.HinhVe && HinhVe.DM.thiet_bi[gtb] ? ` (${HinhVe.DM.thiet_bi[gtb].ten})` : "";
      n.dang_lam = VIEC[v] + tenTb + " (giao)";
      if (v === "canh_gioi") n.vi_tri = diem(x.lat, x.lng, 10, (+x.huong || 0) + 180);
      if (v === "bom") n.vi_tri = diem(x.lat, x.lng, 1.6, (+x.huong || 0) + 90);
      if (v === "trinh_sat" && S.chay) { const l = [S.chay.lat, S.chay.lng], f = Math.min(1, (S.t - x.t_den) / 1.5); n.vi_tri = [x.lat + (l[0] - x.lat) * f * .9, x.lng + (l[1] - x.lng) * f * .9]; }
    }));
    return apMocVaChongChong(canh);
  }
  // Nhiều điểm cháy: gói cảnh thêm lua_ds (mỗi điểm bán kính, khống chế riêng) và tuyến nào phun điểm nào (lua_tam).
  const _cacheVoiCoDong = new Map();
  function apNhieuLua(canh) {
    const ds = dsDam(), b = buocT(), mp = KQ && KQ.mp;
    if (canh && canh.nguoi) canh.nguoi.forEach(n => {
      if (n.vai === "chi_huy" && n.vi_tri && n.huong == null && /chữa cháy|trinh sát đám cháy|dẫn tổ|lăng/i.test(n.dang_lam || "")) {
        const hL = huongLua(n.vi_tri); if (hL != null) n.huong = hL;
      }
    });
    // vòi vẽ theo hình nằm tự nhiên: thay polyline, giãn quãng đã rải theo tỉ lệ chiều dài
    const themN = [];
    if (canh && DD) (canh.tuyen || []).forEach(t => {
      const g = S.tuyen.find(v => v.id === t.id); if (!g) return;
      if (g.tren_xe) {
        const xeCanh = (canh.xe || []).find(v => v.id === g.xe);
        const xObj = S.xe.find(v => v.id === g.xe), mxObj = xObj && mauXe(xObj.mau);
        let posXe = (xeCanh && xeCanh.vi_tri) ? xeCanh.vi_tri : (xObj ? [xObj.lat, xObj.lng] : g.diem[0]);
        let hXe = xeCanh && xeCanh.huong != null ? xeCanh.huong : (xObj ? (+xObj.huong || 0) : 0);
        const kq = KQ.tuyen.find(v => v.goc.id === g.id);
        // 0423p: Nếu lăng giá nóc xe cần chạy xe tới vị trí trong tầm phun -> cho xe chạy thật dọc duong_chay_xe!
        if (Array.isArray(g.duong_chay_xe) && g.duong_chay_xe.length >= 2 && g.p_do_noc && xeCanh && xObj) {
          const tStart = +xObj.t_den || 0, tCh = Math.max(0.15, +g.t_chay_noc || 0.35), tToi = tStart + tCh;
          if (S.t >= tStart && S.t < tToi) {
            const Lc = dai(g.duong_chay_xe), f = Math.max(0, Math.min(1, (S.t - tStart) / tCh));
            posXe = diemDoc(g.duong_chay_xe, f * Lc);
            const pSau = diemDoc(g.duong_chay_xe, Math.min(Lc, f * Lc + 1));
            if (kc(posXe, pSau) > 0.05) hXe = huong(posXe, pSau);
            xeCanh.vi_tri = posXe; xeCanh.huong = hXe;
            (canh.nguoi || []).forEach(n => { if (n.xe === g.xe) n.hien = false; });
          } else if (S.t >= tToi) {
            posXe = g.p_do_noc;
            hXe = huong(g.duong_chay_xe[g.duong_chay_xe.length - 2], g.p_do_noc);
            xeCanh.vi_tri = posXe; xeCanh.huong = hXe;
            const pNocMoi = diem(posXe[0], posXe[1], ((mxObj && mxObj.dai_m) || 7) * 0.14, hXe);
            (canh.nguoi || []).forEach(n => {
              if (n.xe !== g.xe) return;
              if (n.vai === "so_1") n.vi_tri = pNocMoi;
              else if (n.vai === "lai_xe") n.vi_tri = diem(posXe[0], posXe[1], 1.6, hXe + 90);
            });
          }
        }
        const coDong = mp?.su_kien_chuyen_dam?.findLast(cd => cd.tuyen_id === g.id && cd.kieu_chuyen === "xe_co_dong" && S.t >= cd.t0);
        if (coDong && xeCanh) {
          const d = dai(coDong.duong_xe), dangChay = S.t < coDong.t1;
          const s = d * Math.max(0, Math.min(1, (S.t - coDong.t0) / (coDong.t1 - coDong.t0)));
          const pNocDi = diemDoc(coDong.duong_xe, s);
          hXe = huong(diemDoc(coDong.duong_xe, Math.max(0, s - 1)), diemDoc(coDong.duong_xe, Math.min(d, s + 1)));
          const lechNoc = (xeCanh.dai_m || 7) * 0.14;
          posXe = diem(pNocDi[0], pNocDi[1], lechNoc, hXe + 180);
          xeCanh.vi_tri = posXe; xeCanh.huong = hXe; xeCanh.dang_chay = dangChay;
          if (dangChay) t.phun = false;
          (canh.nguoi || []).forEach(n => {
            if (n.xe !== g.xe) return;
            if (dangChay) n.hien = false;
            else if (n.vai === "so_1") n.vi_tri = pNocDi;
            else if (n.vai === "lai_xe") n.vi_tri = diem(posXe[0], posXe[1], 1.6, hXe + 90);
          });
        }
        const pNoc = diem(posXe[0], posXe[1], (xeCanh?.dai_m || 7) * 0.14, hXe);
        t.diem = []; t.dai_m = 0; t.da_rai_m = 0; t.tren_xe = true; t.dau = pNoc;
        if (kq && S.t < kq.t_phun) t.phun = false;
        if (kq && kq.tia_chan && kq.tia_chan[0]) t.tia_den = kq.tia_chan[0];
        if (xeCanh) xeCanh.lang_gia_phun = Boolean(t.phun);
        return;
      }
      // S1 + 04/12 (ní): CHỈ kéo đầu vòi theo Số 1 cầm lăng (vai === "so_1", so = 3), KHÔNG BAO GIỜ kéo theo Chỉ huy (so = 1)!
      let diemGoc = g.diem;
      const ng1 = canh.nguoi ? canh.nguoi.find(n => n.xe === g.xe && n.vai === "so_1") : null;
      const m1 = ng1 && S.moc_vi_tri && S.moc_vi_tri[String(ng1.id)];
      if (Array.isArray(m1) && m1.length && ng1 && ng1.vi_tri && m1.some(m => m.doan ? (S.t >= m.t - (m.tr || 0) && (m.t_het == null || S.t <= m.t_het + (m.tr || 0))) : S.t >= m.t - 1e-6)) {
        const x = S.xe.find(v => v.id === g.xe);
        diemGoc = (DD && x) ? (duongQuaCong(hongBom(x), ng1.vi_tri) || [hongBom(x), ng1.vi_tri]) : [g.diem[0], ng1.vi_tri];
        t.dau = ng1.vi_tri;
      }
      const h = diemGoc === g.diem ? hinhTuyen(g) : diemGoc, tl = dai(h) / (dai(diemGoc) || 1); t.diem = h; t.da_rai_m = Math.max(t.da_rai_m * tl, dai(h)); t.dai_m = dai(h);
      // rải theo giáo trình: nhiều cuộn rải cùng lúc ở nhiều chỗ -> gửi các đoạn đã rải (m, theo hình vòi) cho module vẽ
      const kh = KQ.keHoach && KQ.keHoach[g.xe], r = kh && kh.rai && kh.rai[g.id];
      if (r) {
        t.doan_rai = r.filter(c => S.t > c.t0).map(c => { const f = Math.min(1, (S.t - c.t0) / Math.max(1e-9, c.t1 - c.t0)), l = (c.b - c.a) * f; return (c.ve ? [c.b - l, c.b] : [c.a, c.a + l]).map(v => v * tl); });
        t.dau_rai = r.filter(c => S.t > c.t0 && S.t < c.t1).map(c => { const f = (S.t - c.t0) / (c.t1 - c.t0); return diemDoc(h, (c.ve ? c.b - (c.b - c.a) * f : c.a + (c.b - c.a) * f) * tl); });
        t.rai_xong = r.every(c => S.t >= c.t1);
      }
      const kq = KQ.tuyen.find(v => v.goc.id === g.id);
      if (kq && S.t < kq.t_phun) t.phun = false; // chờ cắt điện / khóa van
      { const xG = S.xe.find(v => v.id === g.xe); if (xG && mauXe(xG.mau).khieng_tay && (!bomKTCoNuoc(xG) || (() => { // 0427cl16: nước nguồn (bơm nổi/trụ/xe cấp) chưa tới bơm theo moPhong -> vòi còn khô
        const mpB = KQ.mp && KQ.mp.buoc, bB = mpB && mpB.length ? mpB[Math.min(mpB.length - 1, Math.max(0, Math.round(S.t / 0.5)))] : null;
        const idT = xeCapBomKT(xG) ? xeCapBomKT(xG).id : xG.id, nB = bB && bB.nuoc ? bB.nuoc[idT] : null;
        return nB != null && isFinite(nB) && nB <= 0;
      })())) { t.phun = false; t.co_nuoc_chay = false; } } // 0427cl14: bơm khiêng tay chưa có nguồn nước -> vòi khô, không phun
      if (kq && kq.tia_chan && kq.tia_chan[0]) t.tia_den = kq.tia_chan[0]; // G1: tia dừng ở tường/rào nếu bị che
      if (g.ba_chac && !(+g.nhanh > 1) && kq) {
        if (Array.isArray(g.bc_tay) && g.bc_tay.length === 2) {
          t.ba_chac = g.bc_tay.slice();
          const idxBC = g.diem.findIndex((pt, idx_) => idx_ > 0 && idx_ < g.diem.length - 1 && kc(pt, g.bc_tay) < 1.8);
          t.ba_chac_truc = idxBC > 0 ? huong(g.diem[idxBC - 1], g.bc_tay) : huong(g.diem[0], g.bc_tay);
        } else {
          const sB = Math.max(0, kq.L - kq.L / kq.n) * tl;
          t.ba_chac = diemDoc(h, sB);
          t.ba_chac_truc = huong(diemDoc(h, Math.max(0, sB - 1)), diemDoc(h, sB + 1));
        }
      }
      if ((g.nhanh_diem || kq?.phaCatA) && +g.nhanh > 1) { // nhánh sau ba chạc: mỗi nhánh thành một đoạn vòi riêng có tia riêng
        t.nhanh_hien = false; const phun = t.phun;
        const moCatA = kq?.phaCatA, sk = moCatA && mp?.su_kien_doi_dh.find(q => q.kieu === "cat_a_2b" && q.tuyen_id === g.id);
        for (let j = 0; j < +g.nhanh; j++) {
          const nd = duongNhanh(g, j);
          if (moCatA && (j === 1 ? sk && S.t >= sk.tThuXong : !sk || S.t < sk.tThuXong)) continue;
          const hb = hinhNhanh(g, j), id = g.id + "_b" + j, rb = kh && kh.rai && kh.rai[id], Lb = dai(hb);
          const o = Object.assign({}, t, { id, diem: hb, dai_m: Lb, nhanh: 0, nhanh_hien: false, loai_voi: moCatA && j === 1 ? g.voi : g.voi_nhanh || "B51", R: kq?.Rn?.[j] ?? t.R, dau: hb[hb.length - 1], doan_rai: null, dau_rai: null, ba_chac: null, _cha: g.id, tia_den: kq && kq.tia_chan ? kq.tia_chan[j] : null });
          if (rb) {
            o.doan_rai = rb.filter(c => S.t > c.t0).map(c => [0, Lb * Math.min(1, (S.t - c.t0) / Math.max(1e-9, c.t1 - c.t0))]);
            o.rai_xong = rb.every(c => S.t >= c.t1);
            o.da_rai_m = Math.max(0, ...o.doan_rai.map(c => c[1]));
          }
          else o.da_rai_m = t.da_rai_m >= t.dai_m - 0.1 ? Lb : 0;
          o.phun = phun && (o.rai_xong !== false);
          if (moCatA && j === 1 && sk && S.t >= sk.t0) {
            const f = Math.max(0, (sk.tThuXong - S.t) / (sk.tThuXong - sk.t0)), daRai = Lb * f;
            o.da_rai_m = daRai; o.doan_rai = [[0, daRai]]; o.dau = diemDoc(hb, daRai);
            o.rai_xong = false; o.phun = false;
          }
          themN.push(o);
        }
        t.dau = null; t.phun = false; t.co_nuoc_chay = moCatA ? false : phun; t.R = 0; // chỉ vẽ tia ở đầu lăng
      }
    });
    if (canh && themN.length) canh.tuyen = canh.tuyen.concat(themN);
    const tDT = tDapTat();
    const daDapTat = tDT != null && S.t >= tDT - 1e-9;
    const chuaChay = S.buoc === 4 && S.t < MOC_DAU_KB.t_lua_s / 60 - 1e-9;
    if (canh && daDapTat) (canh.tuyen || []).forEach(t => { t.phun = false; });
    // 0417j: sau dập tắt (của xe mình — nhiều đám thì theo đám xe đó phun) mọi người xe chữa cháy đổi việc theo vai (lái xe tắt bơm thu vòi,
    // Số 1–4 thu dọn vòi lăng, chỉ huy kiểm tra báo cáo), trừ người đang cứu nạn / sơ cứu / xử lý vật cản / cắt nguồn.
    // "Hô xong": chỉ huy có vầng sáng xanh (ho_xong, không chữ) trong 0,5' đầu sau mốc dập tắt chung (giả định).
    if (canh) (canh.nguoi || []).forEach(n => {
      const tN = tDapTatNguoi(n);
      if (tN == null || S.t < tN - 1e-9) return;
      if (n.phun_binh) n.phun_binh = false;
      const moi = viecSauDapTat(n); if (moi) n.dang_lam = moi;
      if (n.vai === "chi_huy" && moi && daDapTat && S.t < tDT + 0.5) n.ho_xong = true;
    });
    if (canh && chuaChay) {
      canh.lua = null; canh.lua_ds = [];
      return canh;
    }
    if (canh && canh.lua) {
      canh.lua.loai = loaiDam(0);
      // 03/12: Lửa cháy to sẵn ngay từ đầu (bán kính hiển thị tối thiểu 3,2 m) để người xem hình dung nhanh tình huống cháy
      canh.lua.L = Math.max(3.2, canh.lua.L || 0);
      if (daDapTat) { canh.lua.khong_che = true; canh.lua.dap_tat = true; }
    }
    // 0422h + 0422s: Bước 4 — hiệu ứng lửa & khói dọc viền mặt lửa Cháy vùng; không để Cháy vùng ghi đè mục tiêu của lăng đang phun đám điểm / thuyền cháy!
    const vungB4 = (S.chay_vung || []).filter(v => v.diem && v.diem.length >= 3);
    const luaVung = [];
    const polyVungHien = [];
    const polyVungTheoId = {};
    const dtVungTheoId = {};
    if (canh && vungB4.length) {
      vungB4.forEach(v => {
        const idxV = mp && mp.vung_idx ? mp.vung_idx[v.id] : null;
        const dmV = (idxV != null && b && b.dam) ? b.dam[idxV] : null;
        const poly = (dmV && dmV.diem_vung && dmV.diem_vung.length >= 3) ? dmV.diem_vung : v.diem;
        polyVungHien.push(poly);
        polyVungTheoId[String(v.id)] = poly;
        const tKCv = (idxV != null && mp && mp.tKCK && mp.tKCK[idxV] != null) ? mp.tKCK[idxV] : null;
        const dtV = daDapTat || (tKCv != null && S.t >= tKCv + MOC_DAU_KB.t_dap_tat_sau_kc_phut - 1e-9);
        dtVungTheoId[String(v.id)] = dtV;
        const biChanArr = dmV && Array.isArray(dmV.bi_chan) ? dmV.bi_chan : null;
        const rBase = v.loai === "rung_tan" ? 3.8 : (v.loai === "rung_duoi_tan_cham" ? 2.4 : 3.0);
        // 0422t: Bỏ hoàn toàn sprite hình tròn lửa/tro rời dọc viền (dải lửa cong đa tầng vẽ ở lopVe); chỉ giữ vài cụm khói mềm trôi theo gió ở đoạn CHƯA bị chặn
        if (!dtV) {
          const chuVi = poly.reduce((s_, pt_, idx_) => s_ + kc(pt_, poly[(idx_ + 1) % poly.length]), 0);
          const buocM = Math.max(12, chuVi / 8);
          let demCum = 0;
          for (let i = 0; i < poly.length; i++) {
            const j = (i + 1) % poly.length;
            const chanDoan = !!(biChanArr && biChanArr[i] && biChanArr[j]);
            if (chanDoan) continue;
            const pA = poly[i], pB = poly[j], dAB = kc(pA, pB);
            const nCum = Math.max(1, Math.round(dAB / buocM));
            for (let s = 0; s < nCum; s++) {
              const f = (s + 0.5) / nCum;
              const pt = [pA[0] + (pB[0] - pA[0]) * f, pA[1] + (pB[1] - pA[1]) * f];
              luaVung.push({
                tam: pt,
                L: +(rBase * (0.9 + 0.3 * Math.abs(Math.sin(demCum * 2.17 + v.id)))).toFixed(2),
                goc: 360,
                huong: 0,
                huong_gio: +v.huong_gio || 0,
                an_vong: true,
                chi_khoi: true,
                loai: "ran",
                khong_che: !!(tKCv != null && S.t >= tKCv - 1e-9),
                dap_tat: false,
              });
              demCum++;
            }
          }
        }
      });
    }
    if (!canh) return canh;
    if (ds.length >= 2) {
      canh.lua_ds = ds.map(d => {
        const tKCd = mp && mp.tKCK && mp.tKCK[d.k] != null ? mp.tKCK[d.k] : null;
        const dtD = daDapTat || (tKCd != null && S.t >= tKCd + MOC_DAU_KB.t_dap_tat_sau_kc_phut - 1e-9);
        return { tam: [d.lat, d.lng], L: b && b.dam && b.dam[d.k] ? b.dam[d.k].L : 0, goc: +d.goc || 360, huong: +d.huong || 0, loai: loaiDam(d.k),
          khong_che: !!(dtD || (tKCd != null && S.t >= tKCd - 1e-9)), dap_tat: dtD };
      }).concat(luaVung);
      canh.lua = canh.lua_ds[0];
    } else if (luaVung.length) {
      canh.lua_ds = (Array.isArray(canh.lua_ds) && canh.lua_ds.length ? canh.lua_ds : (canh.lua ? [canh.lua] : [])).concat(luaVung);
      if (!canh.lua) canh.lua = luaVung[0];
    }
    const timVungTheoIdx = idx => {
      if (idx == null || !mp || !mp.vung_idx) return null;
      return vungB4.find(v => mp.vung_idx[v.id] === idx) || null;
    };
    const mepVungGan = (pDau, polyList) => {
      if (!pDau || !T.kcDenMepVung || !polyList || !polyList.length) return null;
      let bestP = null, bestD = Infinity;
      polyList.forEach(poly => {
        const kv = T.kcDenMepVung(pDau, poly);
        if (kv && kv.diem_gan && kv.d < bestD) { bestD = kv.d; bestP = kv.diem_gan; }
      });
      return bestP;
    };
    (canh.tuyen || []).forEach(t => {
      const gocId = t._cha != null ? t._cha : t.id;
      const nhanhIdx = t._cha != null ? +(String(t.id).split("_b")[1] || 0) : 0;
      const g = S.tuyen.find(v => v.id === gocId);
      const vcStr = String(g && g.viec_chay_id != null ? g.viec_chay_id : "");
      // Lấy đám cháy thực tế & trạng thái cơ động cuốn chiếu tại thời điểm S.t
      let damMuc = null, dpNow = null;
      if (b && Array.isArray(b.dangPhun) && KQ && Array.isArray(KQ.tuyen)) {
        let pIdx = 0;
        for (let i = 0; i < KQ.tuyen.length; i++) {
          const qt = KQ.tuyen[i], qn = qt.Qn ? qt.Qn.length : 1;
          if (qt.goc.id === gocId) {
            dpNow = b.dangPhun[pIdx + Math.min(nhanhIdx, qn - 1)] || null;
            if (dpNow && dpNow.dam != null) damMuc = dpNow.dam;
            break;
          }
          pIdx += qn;
        }
      }
      const vungTheoDam = timVungTheoIdx(damMuc);
      const kqPha = t._cha != null && KQ.tuyen.find(v => v.goc.id === gocId && v.phaCatA);
      if (kqPha) {
        const sk = mp?.su_kien_doi_dh.find(q => q.kieu === "cat_a_2b" && q.tuyen_id === gocId);
        const dpPha = mp?.buoc[Math.min(mp.buoc.length - 1, Math.floor((S.t + 1e-8) / 0.5))]?.dangPhun;
        const iPha = mp?.pa?.tuyen.findIndex(q => q.tuyen_id === gocId && q.nhanh_idx === nhanhIdx);
        const dangDoi = sk && S.t >= sk.t0 && S.t < sk.t1;
        t.phun = !daDapTat && !dangDoi && !!dpPha?.[iPha]?.phun && t.rai_xong !== false;
        if (t.phun) {
          const chinh = canh.tuyen.find(q => q.id === gocId);
          if (chinh) chinh.co_nuoc_chay = true;
        }
        if (dangDoi) return;
      }
      if (g?.tren_xe) {
        const kq = KQ.tuyen.find(v => v.goc.id === gocId);
        const d = ds[damMuc ?? kq?.dam] || null;
        const dich = dpNow?.muc_tieu_t || (d ? [d.lat, d.lng] : null);
        if (dich) t.lua_tam = dich;
        if (damMuc != null && damMuc !== kq?.dam) t.tia_den = null;
        const xe = (canh.xe || []).find(v => v.id === g.xe);
        if (xe) xe.lang_gia_muc_tieu = dich;
        return;
      }
      const epDiemBoAnToan = (p, refBo, tamDich) => {
        if (!p || !diemTrongNuocApp(p)) return p;
        const ref = (refBo && !diemTrongNuocApp(refBo)) ? refBo : null;
        let pBo = (ref && tamDich && typeof mepBoCungPhia === "function") ? mepBoCungPhia(ref, tamDich) : null;
        if (!pBo || diemTrongNuocApp(pBo)) pBo = epLenBo(p, ref || tamDich).p;
        return pBo ? pBo.slice() : p.slice();
      };
      const _duongVoiCoDong = (pA, pB, boQua) => {
        if (!pA || !pB) return null;
        const kCD = `${(boQua || []).join(",")}|${Math.round(pA[0] * 2e5)},${Math.round(pA[1] * 2e5)}|${Math.round(pB[0] * 2e5)},${Math.round(pB[1] * 2e5)}`;
        let dMoi = _cacheVoiCoDong.get(kCD);
        if (!dMoi) {
          if (_cacheVoiCoDong.size > 400) _cacheVoiCoDong.clear();
          const raw = duongVoiNeXe(pA, pB, boQua || [], false);
          dMoi = (Array.isArray(raw) && raw.length >= 2) ? gonDuongVoi(raw) : [pA.slice(), pB.slice()];
          _cacheVoiCoDong.set(kCD, dMoi);
        }
        const dCopy = dMoi.map(q => q.slice());
        dCopy[0] = pA.slice();
        dCopy[dCopy.length - 1] = pB.slice();
        return dCopy;
      };
      const apCoDongTuyen = (polyOpt, damIdxOpt) => {
        const skCDList = (mp && Array.isArray(mp.su_kien_chuyen_dam))
          ? mp.su_kien_chuyen_dam.filter(cd => cd && cd.tuyen_id === gocId && (cd.nhanh_idx || 0) === nhanhIdx && cd.p_tu && cd.p_den)
          : [];
        const skCD = skCDList.find(cd => !cd.chi_quay_lang && S.t >= cd.t0 - 1e-6 && S.t < cd.t1 - 1e-6) || null;
        const skCDXong = !skCD ? skCDList.slice().reverse().find(cd => S.t >= cd.t1 - 1e-6) : null;
        const dangChuyen = !!(skCD || (!skCDXong && dpNow && dpNow.dang_chuyen_dam));
        const dangNoi = !!(dpNow && dpNow.dang_noi_voi);
        const xGoc = g && S.xe.find(x => x.id === g.xe);
        const gocVoi = t._cha != null ? (t.diem && t.diem[0]) : (xGoc ? hongBom(xGoc) : (t.diem && t.diem[0]));
        const boQua = g ? ["xe:" + g.xe] : [];
        let pMoi = null, duongCD = null, phaCD = null, nhanTrangThaiCD = null, pDenAn = null, khopDuongCD = null, khopNCD = null, nCuonCD = null;
        if (skCD) {
          const frac = Math.max(0, Math.min(1, (S.t - skCD.t0) / Math.max(1e-9, skCD.t1 - skCD.t0)));
          const tamDichCD = (damIdxOpt != null && ds[damIdxOpt])
            ? [ds[damIdxOpt].lat, ds[damIdxOpt].lng]
            : (skCD.den_dam != null && ds[skCD.den_dam] ? [ds[skCD.den_dam].lat, ds[skCD.den_dam].lng] : skCD.p_den);
          const pTuAn = epDiemBoAnToan(skCD.p_tu, gocVoi, skCD.p_tu);
          pDenAn = epDiemBoAnToan(skCD.p_den, gocVoi, tamDichCD);
          const kieuCD = skCD.kieu_chuyen || "mo_rong";
          if (kieuCD === "thu_hoi_trien_khai" && gocVoi) {
            if (frac < 0.45) {
              // 0423f: Thu hồi TỪNG CUỘN VÒI từ đầu lăng ngược về xe/ba chạc — khớp nối các cuộn trong ĐỨNG YÊN cố định, không co dãn như dây thun!
              const Rcu = _duongVoiCoDong(gocVoi, pTuAn, boQua);
              const Lcu = dai(Rcu);
              const nCu = Math.max(1, (skCD.n_moi != null && skCD.them_cuon != null) ? Math.max(1, skCD.n_moi - skCD.them_cuon) : (t.n || T.soCuon(Lcu, H.he_so_tuyen.gia_tri)));
              const buocCu = Lcu / nCu;
              const u = frac / 0.45;
              const daThu = Math.min(nCu - 1, Math.floor(u * nCu));
              const cuonDangThu = nCu - daThu;
              const pCuon = (u * nCu) - daThu;
              const lCon = Math.max(0.4, (nCu - daThu - pCuon) * buocCu);
              duongCD = catDuongTheoDai(Rcu, lCon);
              khopDuongCD = Rcu;
              khopNCD = nCu;
              nCuonCD = Math.max(1, nCu - daThu);
              pMoi = duongCD[duongCD.length - 1].slice();
              phaCD = "thu_hoi";
              nhanTrangThaiCD = `đang thu hồi cuộn vòi ${cuonDangThu}/${nCu}`;
            } else {
              // 0423f: Rải TỪNG CUỘN VÒI mới từ xe/ba chạc tiến ra — khớp nối khóa cố định tại đúng mốc cuộn khi rải qua
              const Rmoi = _duongVoiCoDong(gocVoi, pDenAn, boQua);
              const Lmoi = dai(Rmoi);
              const nMoi = Math.max(1, skCD.n_moi || T.soCuon(Lmoi, H.he_so_tuyen.gia_tri));
              const v = (frac - 0.45) / 0.55;
              const cuonDangRai = Math.min(nMoi, Math.floor(v * nMoi) + 1);
              const lRai = Math.max(0.4, v * Lmoi);
              duongCD = catDuongTheoDai(Rmoi, lRai);
              khopDuongCD = Rmoi;
              khopNCD = nMoi;
              nCuonCD = cuonDangRai;
              pMoi = duongCD[duongCD.length - 1].slice();
              phaCD = "trien_khai";
              nhanTrangThaiCD = `đang rải cuộn vòi ${cuonDangRai}/${nMoi}`;
            }
          } else if (gocVoi) {
            const Rcu = _duongVoiCoDong(gocVoi, pTuAn, boQua);
            const Rthem = _duongVoiCoDong(pTuAn, pDenAn, boQua);
            const Rtong = (Rthem && dai(Rthem) > 0.2) ? Rcu.concat(Rthem.slice(1)) : Rcu;
            const nMoi = Math.max(1, skCD.n_moi || T.soCuon(dai(Rtong), H.he_so_tuyen.gia_tri));
            if (Rthem && dai(Rthem) > 0.2 && frac > 0.01) {
              const RthemCat = catDuongTheoDai(Rthem, dai(Rthem) * frac);
              duongCD = Rcu.concat(RthemCat.slice(1));
            } else {
              duongCD = Rcu;
            }
            khopDuongCD = Rtong;
            khopNCD = nMoi;
            nCuonCD = nMoi;
            pMoi = duongCD[duongCD.length - 1].slice();
            phaCD = "mo_rong";
            nhanTrangThaiCD = "đang nối mở rộng đường vòi";
          } else {
            pMoi = [
              pTuAn[0] + (pDenAn[0] - pTuAn[0]) * frac,
              pTuAn[1] + (pDenAn[1] - pTuAn[1]) * frac,
            ];
            phaCD = kieuCD;
            nhanTrangThaiCD = "đang nối mở rộng đường vòi";
          }
        } else if (skCDXong && dpNow && dpNow.dang_chuyen_dam && skCDXong.p_den) {
          pMoi = skCDXong.p_den.slice();
        } else if (dpNow && Array.isArray(dpNow.dau_t)) {
          pMoi = dpNow.dau_t.slice();
        }
        if (!pMoi) return false;
        const dauGoc = (Array.isArray(t.diem) && t.diem.length >= 2) ? t.diem[t.diem.length - 1] : t.dau;
        const daDichChuyen = !!(dauGoc && kc(dauGoc, pMoi) > 0.5);
        if (!daDichChuyen && !dangChuyen && !dangNoi) {
          if (dpNow && dpNow.n_cuon_t != null) t.n = dpNow.n_cuon_t;
          return false;
        }
        // 0423c: An toàn bờ nước — nếu pMoi rơi xuống mặt nước thì giữ trên bờ sát mép nước
        if (!duongCD && diemTrongNuocApp(pMoi)) {
          const tamDich = (damIdxOpt != null && ds[damIdxOpt]) ? [ds[damIdxOpt].lat, ds[damIdxOpt].lng] : pMoi;
          pMoi = epDiemBoAnToan(pMoi, gocVoi, tamDich);
        }
        if (nCuonCD != null) t.n = nCuonCD;
        else if (skCD && skCD.n_moi != null) t.n = skCD.n_moi;
        else if (skCDXong && skCDXong.n_moi != null && dpNow && dpNow.n_cuon_t == null) t.n = skCDXong.n_moi;
        else if (dpNow && dpNow.n_cuon_t != null) t.n = dpNow.n_cuon_t;
        if (khopDuongCD) { t.khop_duong = khopDuongCD; t.khop_n = khopNCD; }
        else { delete t.khop_duong; delete t.khop_n; }
        if (duongCD && duongCD.length >= 2) {
          t.diem = duongCD;
          t.dai_m = dai(t.diem);
          t.da_rai_m = t.dai_m;
          if (Array.isArray(t.doan_rai)) t.doan_rai = [[0, t.dai_m]];
        } else if (Array.isArray(t.diem) && t.diem.length >= 2 && gocVoi && dauGoc && kc(dauGoc, pMoi) > 0.5) {
          const dCopy = _duongVoiCoDong(gocVoi, pMoi, boQua);
          if (dCopy) {
            t.diem = dCopy;
            t.dai_m = dai(t.diem);
            t.da_rai_m = t.dai_m;
            if (Array.isArray(t.doan_rai)) t.doan_rai = [[0, t.dai_m]];
          }
        }
        t.dau = pMoi.slice();
        if (polyOpt) {
          const pMep = (dpNow && Array.isArray(dpNow.muc_tieu_t) ? dpNow.muc_tieu_t : null) || mepVungGan(pMoi, [polyOpt]) || mepVungGan(pMoi, polyVungHien);
          if (pMep) t.lua_tam = pMep;
        } else if (damIdxOpt != null && ds[damIdxOpt]) {
          t.lua_tam = [ds[damIdxOpt].lat, ds[damIdxOpt].lng];
        }
        if (dangChuyen) {
          t.phun = false;
          t.dang_chuyen_dam = true;
          if (phaCD) t.pha_chuyen_dam = phaCD;
        } else if (dangNoi) {
          t.phun = false;
          t.dang_noi_voi = true;
        } else if (skCDXong && dpNow && dpNow.dang_chuyen_dam && !daDapTat) {
          // Vừa xong pha chuyển mũi theo S.t thực nhưng bước 0,5' làm tròn xuống vẫn còn cờ dang_chuyen_dam
          t.phun = true;
        }
        // 0423e: Di chuyển đúng chiến sĩ cầm lăng & phụ lăng theo từng đội hình (1 lăng, 2b/bot 2 nhánh, a_2b 3 nhánh, 2a 2 đường)
        if (g && canh.nguoi) {
          const kNhanh = t._cha != null ? (+g.nhanh || 2) : 1;
          const dsTuyenXe = S.tuyen.filter(v => v.xe === g.xe && v.diem && v.diem.length >= 2);
          const idxTuyenXe = dsTuyenXe.findIndex(v => v.id === g.id);
          let vaiChinh = "so_1", vaiPhu = "so_2";
          if (t._cha != null && kNhanh === 2) {
            vaiChinh = nhanhIdx === 0 ? "so_1" : "so_2";
            vaiPhu = null;
          } else if (t._cha != null && kNhanh >= 3) {
            if (nhanhIdx === 0) {
              const kip = KQ.keHoach?.[g.xe]?.nguoi;
              vaiChinh = kqPha && !kip?.some(n => n.vai === "so_3") ? "so_1" : "so_3";
              vaiPhu = null;
            }
            else if (nhanhIdx === 1) { vaiChinh = "so_1"; vaiPhu = "so_4"; }
            else { vaiChinh = "so_2"; vaiPhu = null; }
          } else if (dsTuyenXe.length >= 2) {
            if (idxTuyenXe === 0) { vaiChinh = "so_1"; vaiPhu = "so_3"; }
            else { vaiChinh = "so_2"; vaiPhu = "so_4"; }
          }
          let hTia = t.lua_tam ? huong(pMoi, t.lua_tam) : 0;
          if (dangChuyen && phaCD === "thu_hoi" && gocVoi && kc(pMoi, gocVoi) > 0.5) {
            hTia = huong(pMoi, gocVoi);
          } else if (dangChuyen && (pDenAn || (skCD && skCD.p_den))) {
            const pDichHuong = pDenAn || skCD.p_den;
            if (kc(pMoi, pDichHuong) > 0.5) hTia = huong(pMoi, pDichHuong);
          }
          const ng1 = vaiChinh ? canh.nguoi.find(n => n.xe === g.xe && n.vai === vaiChinh) : null;
          if (ng1) {
            let pNg1 = diem(pMoi[0], pMoi[1], 0.9, (hTia + 180) % 360);
            if (diemTrongNuocApp(pNg1)) pNg1 = epLenBo(pNg1, gocVoi || pMoi).p;
            ng1.vi_tri = pNg1;
            ng1.huong = hTia;
            if (dangChuyen) ng1.dang_lam = nhanTrangThaiCD || "đang di chuyển & nối vòi sang đám cháy mới";
            else if (dangNoi) ng1.dang_lam = "tạm dừng khóa lăng chờ nối thêm vòi";
          }
          const ng2 = vaiPhu ? canh.nguoi.find(n => n.xe === g.xe && n.vai === vaiPhu) : null;
          if (ng2) {
            if (dangChuyen) {
              let pNg2 = (Array.isArray(t.diem) && t.diem.length >= 2 && t.dai_m > 3)
                ? diemDoc(t.diem, Math.max(0, t.dai_m - Math.min(4.5, t.dai_m * 0.2)))
                : diem(pMoi[0], pMoi[1], 2.5, (hTia + 180) % 360);
              if (diemTrongNuocApp(pNg2)) pNg2 = epLenBo(pNg2, gocVoi || pMoi).p;
              ng2.vi_tri = pNg2;
              ng2.huong = huong(pNg2, pMoi);
              ng2.dang_lam = nhanTrangThaiCD || "đang di chuyển & nối vòi sang đám cháy mới";
            } else if (dangNoi) {
              let pKhop = (Array.isArray(t.diem) && t.diem.length >= 2 && t.dai_m > 4)
                ? diemDoc(t.diem, Math.max(0, t.dai_m - Math.min(8, t.dai_m * 0.25)))
                : diem(pMoi[0], pMoi[1], 4.5, (hTia + 180) % 360);
              if (diemTrongNuocApp(pKhop)) pKhop = epLenBo(pKhop, gocVoi || pMoi).p;
              ng2.vi_tri = pKhop;
              ng2.huong = huong(pKhop, pMoi);
              ng2.dang_lam = "đang nối thêm cuộn vòi";
            } else if (/phụ lăng|hỗ trợ|giữ vòi|cầm lăng|phun|nối|di chuyển/i.test(ng2.dang_lam || "")) {
              let pNg2 = diem(pMoi[0], pMoi[1], 2.1, (hTia + 165) % 360);
              if (diemTrongNuocApp(pNg2)) pNg2 = epLenBo(pNg2, gocVoi || pMoi).p;
              ng2.vi_tri = pNg2;
              ng2.huong = hTia;
            }
          }
        }
        return true;
      };
      if (vungTheoDam && t.dau && T.kcDenMepVung) {
        const poly = polyVungTheoId[String(vungTheoDam.id)];
        if (!apCoDongTuyen(poly, null)) {
          const pMep = poly ? mepVungGan(t.dau, [poly]) : mepVungGan(t.dau, polyVungHien);
          if (pMep) t.lua_tam = pMep;
        }
        if (dtVungTheoId[String(vungTheoDam.id)]) t.phun = false;
      } else if (vcStr.startsWith("vung:") && (damMuc == null || damMuc >= ds.length) && t.dau && T.kcDenMepVung) {
        const vid = vcStr.slice(5);
        const poly = polyVungTheoId[vid];
        if (!apCoDongTuyen(poly, null)) {
          const pMep = poly ? mepVungGan(t.dau, [poly]) : mepVungGan(t.dau, polyVungHien);
          if (pMep) t.lua_tam = pMep;
        }
        if (dtVungTheoId[vid]) t.phun = false;
      } else if (ds.length > 0 && t.dau) {
        if (damMuc == null || !ds[damMuc]) {
          const k = KQ && KQ.tuyen ? KQ.tuyen.find(v => v.goc.id === gocId) : null;
          damMuc = (k && k.dam != null && ds[k.dam]) ? k.dam : 0;
        }
        if (ds[damMuc]) t.lua_tam = [ds[damMuc].lat, ds[damMuc].lng];
        apCoDongTuyen(null, damMuc);
        // 0417j: đám lăng này nhắm đã tắt riêng (tKCK + 2,0', giả định) -> lăng thôi phun ngay, không chờ tắt chung
        const tKCd = mp && mp.tKCK && mp.tKCK[damMuc] != null ? mp.tKCK[damMuc] : null;
        if ((canh.lua_ds && canh.lua_ds[damMuc] && canh.lua_ds[damMuc].dap_tat) || (tKCd != null && S.t >= tKCd + MOC_DAU_KB.t_dap_tat_sau_kc_phut - 1e-9)) t.phun = false;
      } else if (polyVungHien.length && t.dau && T.kcDenMepVung) {
        const pMep = mepVungGan(t.dau, polyVungHien);
        if (pMep) t.lua_tam = pMep;
      }
    });
    return apMocVaChongChong(canh);
  }
  // 0417k: Tách xe hỗ trợ, xe bồn, bình chữa cháy, kho & thiết bị sang app_thiet_bi.js
  _tbLe = window.AppModules.taoThietBiLe({
    N, T, L, lopVe, map, esc, fmt, diem, dai, kc, huong, diemDoc, mauXe, laXuong, vDi: V_DI,
    tDapTat, tXuong: (+H.trien_khai?.tham_so?.t_xuong_xe_s?.gia_tri || 3) / 60,
    tLay: (+H.trien_khai?.tham_so?.t_lay_voi_s?.gia_tri || 4) / 60,
    vXe: Math.max(1, (+H.toc_do_xe.gia_tri || 30) / 3.6), tCat: T_THAO_CAT,
    getS: () => S, nextId: () => dem++, doi: () => doi(), boViec: (id, im) => boViecCuaXe(id, im),
    thoatGiao: () => { if (xeDangGiao) thoatCheDoGiaoViec(); },
    giuThe: id => { S.chon = { loai: "tb", id }; anThe = false; },
    tenVai: (vai, so) => TEN_VAI[vai] || ("Số " + so),
    tenNguon: tenNganXeViec, tenTB: t => HinhVe.DM.thiet_bi[t.ma]?.ten || t.ma,
    dangChon: id => dangChon("tb", id),
    kipCC: x => N.danhSachKip(x.kip || +H.trien_khai?.tham_so?.kip_mac_dinh?.gia_tri || 6),
    soCoSo: n => Math.max(1, Math.min(8, +n.so || 4)),
    kipHoTro: t => kipXeKhac(t),
    dsMucTieu: () => dsViecCanXuLy(false).map(q => {
      if (q.loai !== "vat_can") return q;
      const v = S.vat_can.find(v => v.id === q.id), c = v && coVatCan(v);
      return { ...q, r: c ? Math.max(c.d, c.r) / 2 : 2 };
    }),
    diemDoXe: (x, tu, den) => {
      const dm = HinhVe.DM.xe[x.ma], r = Math.max(4, (dm?.dai_m || 6) / 2 + 1.5);
      if (kc(tu, den) <= r + 1) return tu;
      const h = huong(den, tu);
      return [0, 35, -35, 65, -65].map(g => diem(den[0], den[1], r, h + g))
        .find(p => !diemTrongNuocApp(p) && !nhaChuaDiem(p));
    },
    duongXe: (x, tu, den, v) => {
      if (kc(tu, den) < .3) return [tu, den];
      const g = doThi();
      const dm = HinhVe.DM.xe[x.ma];
      const can = (S.vat_can || []).filter(o => !(v.loai_viec === "vat_can" && String(v.viec_id) === String(o.id)))
        .map(o => ({ p: [o.lat, o.lng], r: Math.max(coVatCan(o).d, coVatCan(o).r) / 2 }));
      const r = g?.canh?.length ? T.duongXe({ g, tu, den, rong_xe_m: dm?.rong_m || 2.1, w_chuan: H.duong_xe_cc_toi_thieu.gia_tri,
        le: H.le_hai_ben.gia_tri, w_tranh: H.w_tranh.gia_tri, chan_vc: can, cho_chat: true }) : { duong: duongQuaCong(tu, den) };
      if (r.khong_toi || !r.duong?.length) return null;
      for (let i = 1; i < r.duong.length; i++) {
        const a = r.duong[i-1], b = r.duong[i], n = Math.max(1, Math.ceil(kc(a,b)/3));
        for (let j = 0; j <= n; j++) {
          const f = j/n, p = [a[0]*(1-f)+b[0]*f, a[1]*(1-f)+b[1]*f];
          if (diemTrongNuocApp(p) || nhaChuaDiem(p) || can.some(o => kc(o.p, p) < o.r)) return null;
        }
      }
      return r.duong;
    },
    trongTamHut: (x, nguon) => kc([x.lat, x.lng], [nguon.lat, nguon.lng]) <= tamLayNuoc(nguon),
    khopTuyen: q => q.bc_tay || (q.nhanh > 1 ? q.diem[q.diem.length - 1] : diemDoc(q.diem, dai(q.diem) * .7)),
    tDon: v => VAT_CAN[v.loai]?.t || T_DON,
    trenCan: p => !diemTrongNuocApp(p),
    mepBo: (p, ref) => diemTrongNuocApp(p) ? epLenBo(p, ref).p : null,
    duong: (tu, den) => {
      if (diemTrongNuocApp(tu) || diemTrongNuocApp(den)) return null;
      const pts = duongQuaCong(tu, den, true);
      if (!pts) return null;
      for (let i = 1; i < pts.length; i++) {
        const n = Math.ceil(kc(pts[i-1], pts[i])/3);
        for (let j = 1; j < n; j++) {
          const f = j/n, p = [pts[i-1][0] * (1-f) + pts[i][0] * f, pts[i-1][1] * (1-f) + pts[i][1] * f];
          if (diemTrongNuocApp(p)) return null;
        }
      }
      return pts;
    },
    banViec: (n, g, t) => {
      if (n.loai === "cs") return (n.x.viec_cs || []).some(v => !((t.ma === "binh_bot" || t.ma === "binh_co2") && v.loai === "binh" && String(v.id) === String(t.id)));
      if (n.loai === "tb") return (S.viec_giao || []).some(v => v.loai_xe === "tb" && v.xe_id === n.x.id && v.loai_viec !== "van_hanh_tb");
      if (n.loai !== "xe") return false;
      const coTuyen = S.tuyen.some(q => q.xe === n.x.id);
      return (S.cuu_nan || []).some(c => c.xe === n.x.id && (c.nguoi || []).map(Number).includes(n.so))
        || (!!n.x.giao?.[n.so] && t.ma !== "scba")
        || (!!n.x.chi_dinh?.[n.so]?.length && t.ma !== "scba")
        || (coTuyen && t.ma !== "scba" && (g?.tu_chon_nguoi
          ? nguoiDangPhun(n.x).has(n.so) : n.vai !== "chi_huy" && n.vai !== "trinh_sat"));
    },
  });
  const _thietBi = window.AppModules.taoThietBi({
    get S() { return S; },
    get KQ() { return KQ; },
    get canhCuoi() { return canhCuoi; },
    get H() { return H; },
    get D() { return D; },
    get viecDangChon() { return viecDangChon; },
    get xeVuaTha() { return xeVuaTha; },
    get xeDangGiao() { return xeDangGiao; },
    get MOC_DAU_KB() { return MOC_DAU_KB; },
    get CN_GD() { return CN_GD; },
    T, N, DD, V_DI, TAC_DUNG_TB, VAT_CAN, T_DON, T_THAO_CAT, VIEC, KC_NOI_TRU, lopVe, svgRieng,
    fmt, esc, GD, anh, dauThe: (...a) => dauThe(...a), oTenXe, oGiaoViecXe, icon, gan: (...a) => gan(...a),
    dangChon: (...a) => dangChon(...a), hinhTinh: (...a) => hinhTinh(...a),
    vongCanhBao: (...a) => vongCanhBao(...a), khopNoi: (...a) => khopNoi(...a), veVoiChay: (...a) => veVoiChay(...a),
    diem, kc, dai, huong, diemDoc, doanCon,
    duongBo: (...a) => duongBo(...a), duongQuaCong: (...a) => duongQuaCong(...a),
    duongVoiNeXe: (...a) => duongVoiNeXe(...a), luoiDi: (...a) => luoiDi(...a),
    nhaChuaDiem: (...a) => nhaChuaDiem(...a), hongBom: (...a) => hongBom(...a),
    dsDam: (...a) => dsDam(...a), damGan: (...a) => damGan(...a), damCuaViecCS: (...a) => damCuaViecCS(...a), huongLua: (...a) => huongLua(...a),
    banKinhVungChay: (...a) => banKinhVungChay(...a), mauXe,
    tDapTat: (...a) => tDapTat(...a), tSanSangTB: (...a) => tSanSangTB(...a), bomNoiTrenNuoc: (...a) => bomNoiTrenNuoc(...a), langBomNoi: (...a) => langBomNoi(...a),
    catNguon: (...a) => catNguon(...a), viTriTheoDuong: (...a) => viTriTheoDuong(...a),
    tuNoiTru: (...a) => tuNoiTru(...a), kiemVaDayChoDoXe: (...a) => kiemVaDayChoDoXe(...a),
    bayXe: (...a) => bayXe(...a), doi: (...a) => doi(...a),
    dsViecCanXuLy: (...a) => dsViecCanXuLy(...a), tenNganXeViec: (...a) => tenNganXeViec(...a), bamMepNuoc: (...a) => bamMepNuoc(...a), mepBoCungPhia: (...a) => mepBoCungPhia(...a), epLenBo: (...a) => epLenBo(...a), laThietBiDuoiNuoc, laXuong, laXuongKeoDen, epXuongVaoNuoc, viTriXuongTai, giaoViecChoXe: (...a) => giaoViecChoXe(...a), nhac: (...a) => nhac(...a), ghiLichSu: (...a) => ghiLichSu(...a),
    xeLamDuocViec: (...a) => xeLamDuocViec(...a), nhomTrangBiDayDu: (...a) => nhomTrangBiDayDu(...a),
    laXeBon: (...a) => laXeBon(...a), dichXeThang: (...a) => dichXeThang(...a),
    lichCuuNan: (...a) => lichCuuNan(...a), viTriCuuNan: (...a) => viTriCuuNan(...a),
    raCuuNan: (...a) => raCuuNan(...a), tXongCuuNan: (...a) => tXongCuuNan(...a),
    apMocVaChongChong: (...a) => apMocVaChongChong(...a),
    daiGioKipMini: (...a) => daiGioKipMini(...a),
    dsXP: (...a) => dsXP(...a), chon, thietBiLe: _tbLe,
    veBomNoiBo: (...a) => { const r = _doiDH && _doiDH.veBomNoiBo(...a); veTayBomNoiBo(a[0], a[1], a[2]); return r; },
    soCuonBomNoiBo: (...a) => (_doiDH && _doiDH.soCuonBomNoiBo ? _doiDH.soCuonBomNoiBo(...a) : null),
    // 0427cl16b (Claude soát SUA-34): vị trí các đầu lăng bơm nổi đang dùng ở phút tPhut -> người đứng cầm từng lăng
    dauLangBomNoi: (t, tPhut) => {
      const tSS = tSanSangTB(t), lg = isFinite(tSS) ? langBomNoi(t, tSS) : null;
      if (!lg) return [];
      if (!_doiDH) return [lg.pLang];
      const st = _doiDH.trangThaiDoiTai(t, "tb", tPhut);
      return _doiDH.viTriCacLangBomNoi(t, lg, Math.max(st.soLangGoc, st.soLang)).slice(0, Math.max(1, st.soLang)).map(n => n.dau);
    },
    htmlLuoiDHBomNoi: (...a) => _doiDH ? _doiDH.htmlLuoiDHBomNoi(...a) : "",
    htmlDoiDoiHinh: (...a) => _doiDH ? _doiDH.htmlDoiDoiHinh(...a) : "",
  });
  const _doiDH = window.AppModules && window.AppModules.taoDoiDoiHinh ? window.AppModules.taoDoiDoiHinh({
    get S() { return S; },
    get KQ() { return KQ; },
    get D() { return D; },
    T, DOI_HINH, MO_TA_DH, SO_NGUOI_CAN_DH, hinhDH,
    fmt, esc, GD, kc, diem, huong, lopVe,
    veVoiChay: (...a) => veVoiChay(...a),
    kipXeKhac: (...a) => kipXeKhac(...a),
    lichCuuNan: (...a) => lichCuuNan(...a),
    tenNganXeViec: (...a) => tenNganXeViec(...a),
    mauXe, tDapTat: (...a) => tDapTat(...a),
    dsDam: (...a) => dsDam(...a),
    doanCon: (...a) => doanCon(...a), dai: (...a) => dai(...a),
  }) : null;
  const {
    xeTuGanChoBomNoi, lichMangThietBi, lichNguoiBomNoi, tXeDauCS, laBinhCC, voiPhut, lichViecCS, chuoiViecCS, lichBinh, binhAnTren4,
    apMangThietBi, kipXeKhacGoc, kipXeKhac, sucChoXeKhac, lichKipXuong, viTriXuongQuaBom, viTriGioThang, viecCuaXeHoTro, viTriNguoiXeKhac, nuocThang,
    dsVoiCapXeBon, voiCapCuaXeBon, lichXeBon, viTriCoSo, apNguoiXeKhacVaKho,
    khoMacDinh, trangBiKho, veKho, bangKho, TRANG_BI_XE_HT, trangBiXeHoTro, cayTrangBiXeHoTro,
    veXeThang, veThietBi, NHIEM_VU_GOI_Y, soDoXeThang, vongXoayHuong, viecHopLoaiXeHtml, bangThietBi
  } = _thietBi;
  // 0417k: Tách ảnh vệ tinh/cắt vùng, bảng lớp & bản đồ con sang app_ban_do_phu.js
  let moBangLop = false;
  const _banDoPhu = window.AppModules.taoBanDoPhu({
    get S() { return S; },
    get anhNetHienTai() { return anhNetHienTai; }, set anhNetHienTai(v) { anhNetHienTai = v; },
    get tenNenDangChon() { return tenNenDangChon; },
    get cheDo() { return cheDo; },
    get moBangLop() { return moBangLop; }, set moBangLop(v) { moBangLop = v; },
    get TK() { return TK; },
    $, map, lopNet, lopTam, kc, diem, nhac: (...a) => nhac(...a),
    datCheDo: (...a) => datCheDo(...a), capNhatNenBanDo: (...a) => capNhatNenBanDo(...a),
    capNhatNenPC08: (...a) => capNhatNenPC08(...a), capNhatPhuSang: (...a) => capNhatPhuSang(...a), vuaManHinh: (...a) => vuaManHinh(...a),
    veVung: (...a) => veVung(...a), veBen: (...a) => veBen(...a), veNen: (...a) => veNen(...a),
    ve: (...a) => ve(...a), luuTam: (...a) => luuTam(...a), quet: (...a) => quet(...a),
    sangBuoc: (...a) => sangBuoc(...a), batTatKeoNguoi: (...a) => batTatKeoNguoi(...a),
    dsDam: (...a) => dsDam(...a), kipXeKhac: (...a) => kipXeKhac(...a),
    batTat25D: () => _map25D && _map25D.batTat(), dang25D: () => !!(_map25D && _map25D.dangHoatDong()),
    chonMon: (...a) => chonMon(...a),
  });
  const { veLopNet, catAnhVung, lamNetVung, batDauCat, khoaVung, xacNhanCatVung, veBangLop, veLop, veBanDoCon } = _banDoPhu;
  // 0427s37 (JOB-SUA-37): Ô tìm kiếm nhanh ở giữa trên (tách module app_tim_kiem.js)
  const _timKiem = window.AppModules && window.AppModules.taoTimKiem ? window.AppModules.taoTimKiem({
    get S() { return S; },
    map,
    chonMon: (...a) => chonMon(...a),
    datCheDo: (...a) => datCheDo(...a),
    nhac: (...a) => nhac(...a),
    taiGoiYDiaChi: (...a) => taiGoiYDiaChi(...a),
    toaDoDiaChi: it => toaDoEsri(it),
    daChonDiaChi: () => _hdChuot?.daChonDiaChi(),
  }) : null;
  // 0424n–w: Dual-map MapLibre GL 2.5D (chỉ bật ở Chế độ xem / Bước 4; tách hoàn toàn sang app_maplibre_25d.js)
  const _map25D = window.AppModules && window.AppModules.taoMapLibre25D ? window.AppModules.taoMapLibre25D({
    get S() { return S; },
    map, kc, diem, huong, dsDam: (...a) => dsDam(...a),
    viTriTheoDuong: (...a) => viTriTheoDuong(...a),
    viTriGioThang: (...a) => viTriGioThang(...a),
    layCanh: () => canhCuoi,
    veLop: () => { veLop(); const b = $("#nut-25d-xem"); if (b) b.classList.toggle("dang", !!(_map25D && _map25D.dangHoatDong())); },
    nhac: (...a) => nhac(...a),
  }) : null;
  if ($("#nut-25d-xem")) $("#nut-25d-xem").onclick = () => { if (_map25D) _map25D.batTat(); };
  // 0424y: Module Xuất Video diễn tập (tách hoàn toàn sang app_xuat_video.js)
  const _xuatVideo = window.AppModules && window.AppModules.taoXuatVideo ? window.AppModules.taoXuatVideo({
    get S() { return S; }, get KQ() { return KQ; },
    get tocDo() { return tocDo; }, set tocDo(v) { tocDo = v; },
    MOC_DAU_KB,
    dangChay: () => !!hen,
    layCanh: () => canhCuoi,
    mauXe: (...a) => mauXe(...a),
    map, dsDam: (...a) => dsDam(...a), datT: (...a) => datT(...a),
    chayDung: () => chayDung(), tDung: () => tDung(), fmtGiay: (...a) => fmtGiay(...a),
    vuaManHinh: () => vuaManHinh(), nhac: (...a) => nhac(...a),
  }) : null;
  if ($("#nut-xuat-video")) $("#nut-xuat-video").onclick = () => {
    const mx = $("#menu-xuat-chung"); if (mx) mx.hidden = true;
    const nx = $("#nut-xuat-chung"); if (nx) nx.classList.remove("dang");
    if (!_xuatVideo) return;
    if (S.buoc !== 4) {
      vaoCheDoXem(false);
      setTimeout(() => { if (S.buoc === 4 && _xuatVideo) _xuatVideo.moHop(); }, 160);
    } else {
      _xuatVideo.moHop();
    }
  };
  if ($("#nut-xuat-chung")) {
    $("#nut-xuat-chung").onclick = e => {
      e.stopPropagation();
      const mx = $("#menu-xuat-chung");
      if (!mx) return;
      mx.hidden = !mx.hidden;
      $("#nut-xuat-chung").classList.toggle("dang", !mx.hidden);
    };
    document.addEventListener("click", e => {
      const mx = $("#menu-xuat-chung"), nx = $("#nut-xuat-chung");
      if (mx && !mx.hidden && !mx.contains(e.target) && nx && !nx.contains(e.target)) {
        mx.hidden = true; nx.classList.remove("dang");
      }
    });
  }
  // 0424z–0425a: Bong bóng thoại ngắn 2–3 chữ tông trắng trên đầu nhân vật (tách hoàn toàn sang app_thoai.js)
  const _thoai = window.AppModules && window.AppModules.taoThoai ? window.AppModules.taoThoai({
    get S() { return S; }, get KQ() { return KQ; },
    MOC_DAU_KB,
    map, layCanh: () => canhCuoi,
    xeKhongNuoc: id => { const x = S.xe.find(v => String(v.id) === String(id)); return !!(x && mauXe(x.mau).khieng_tay && !bomKTCoNuoc(x)); },
  }) : null;
  if ($("#nut-thoai")) $("#nut-thoai").onclick = () => {
    if (!_thoai) return;
    const on = _thoai.batTat();
    $("#nut-thoai").classList.toggle("dang", on);
  };
  // 0425d: Module Cài đặt thông số chi tiết (tách hoàn toàn sang app_cai_dat.js)
  const _caiDat = window.AppModules && window.AppModules.taoCaiDat ? window.AppModules.taoCaiDat({
    MOC_DAU_KB,
    datTocDo: v => {
      tocDo = +v || 3;
      const sel = $("#chon-toc-do"); if (sel) sel.value = String(tocDo);
      if (hen) datBoHen();
    },
    datThoai: on => {
      if (!_thoai) return;
      if (_thoai.dangBat() !== !!on) _thoai.batTat();
      const b = $("#nut-thoai"); if (b) b.classList.toggle("dang", _thoai.dangBat());
    },
    apDungLai: () => { doi(); },
    nhac: (...a) => nhac(...a),
  }) : null;
  if ($("#nut-cai-dat")) $("#nut-cai-dat").onclick = () => { if (_caiDat) _caiDat.mo(); };
  // 0425j: Module Hướng dẫn sử dụng kiểu game (tách hoàn toàn sang app_huong_dan.js)
  const _hdChuot = window.AppModules?.taoHdChuot?.({
    map, getS: () => S, cheDo: () => cheDo,
    chuanBi: () => {
      _huongDan?.tamDungChuot();
      capNhatManMoDau(false);
    },
  });
  const _huongDan = window.AppModules && window.AppModules.taoHuongDan ? window.AppModules.taoHuongDan({
    get S() { return S; },
    moHdChuot: _hdChuot?.mo,
    tamAnVideo: () => _hdChuot?.dangHoc() || _hdChuot?.dangMoi(),
    boTuBatVideo: () => _hdChuot?.daBatDau(),
    napDemo: o => {
      napTrangThai(o); datDem(); G = null;
      if (S.ban_do && S.ban_do.tam) map.setView(S.ban_do.tam, S.ban_do.zoom || 18);
      capNhatManMoDau(false);
      khoiDong();
      setTimeout(() => { vaoCheDoXem(false); }, 180);
    },
    nhac: (...a) => nhac(...a),
  }) : null;
  if ($("#nut-huong-dan")) $("#nut-huong-dan").onclick = () => { if (_huongDan) _huongDan.mo(); };
  // 0425v–0426c: Module Trợ lý AI & Cổng AI sửa hộ trực tiếp (tách hoàn toàn sang app_tro_ly_ai.js)
  const _troLyAI = window.AppModules && window.AppModules.taoTroLyAI ? window.AppModules.taoTroLyAI({
    get S() { return S; }, get KQ() { return KQ; },
    apDungLenhAI: obj => {
      if (!obj || typeof obj !== "object") return { ok: false, thong_bao: "Dữ liệu không hợp lệ." };
      // Trường hợp AI trả về cả file phương án đầy đủ
      if (!Array.isArray(obj.lenh) && (obj.vung || obj.chay || Array.isArray(obj.xe))) {
        ghiLichSu(); // 0426i (Claude soát): chốt bản trước khi AI thay trọn phương án -> Ctrl+Z quay lại được
        const banCu = JSON.stringify(S);
        try { napTrangThai(obj); datDem(); G = null; khoiDong(); }
        catch (e) { // 0426cl12 (bot test): JSON hỏng -> trả lại bản cũ y nguyên, báo lỗi
          napTrangThai(JSON.parse(banCu)); datDem(); G = null; khoiDong();
          return { ok: false, thong_bao: "JSON phương án không hợp lệ (" + (e && e.message || e) + "). Đã giữ nguyên phương án cũ." };
        }
        if (S.ban_do && S.ban_do.tam) map.setView(S.ban_do.tam, S.ban_do.zoom || 18);
        capNhatManMoDau(false); ghiLichSu();
        return { ok: true, thong_bao: "Đã nạp trọn bộ phương án từ AI lên bản đồ! (Ctrl+Z để quay lại bản cũ)" };
      }
      if (!Array.isArray(obj.lenh) || !obj.lenh.length) {
        return { ok: false, thong_bao: "Không thấy mảng \"lenh\" hoặc dữ liệu phương án trong JSON." };
      }
      ghiLichSu(); // 0426v (SUA-29 Việc C): chốt trạng thái trước lệnh AI để Ctrl+Z hoàn tác được ngay
      const daLam = [];
      obj.lenh.forEach(cmd => {
        if (!cmd || !cmd.loai) return;
        if (cmd.loai === "doi_ten" && cmd.ten) {
          S.ten_pa = String(cmd.ten).trim();
          const oT = $("#o-ten-pa"); if (oT) oT.value = S.ten_pa;
          capNhatAvatar(); daLam.push("đổi tên phương án");
        } else if (cmd.loai === "sua_xe") {
          const x = S.xe[Math.max(0, (+cmd.so || 1) - 1)];
          if (x) {
            if (cmd.t_den != null) { x.t_den = Math.max(0, +cmd.t_den); x.t_tay = true; }
            if (cmd.dung_scba != null) x.dung_scba = !!cmd.dung_scba;
            if (cmd.nguon && ["tec", "tru", "ao_ho"].includes(cmd.nguon)) x.nguon = cmd.nguon; // 0426i: chỉ nhận nguồn app hiểu
            if (cmd.kip != null) x.kip = Math.max(2, Math.min(8, Math.round(+cmd.kip)));
            if (cmd.doi_hinh && DOI_HINH[cmd.doi_hinh]) bayDoiHinh(x, cmd.doi_hinh, true);
            daLam.push(`cập nhật Xe ${S.xe.indexOf(x) + 1}`);
          }
        } else if (cmd.loai === "them_xe" && isFinite(+cmd.lat) && isFinite(+cmd.lng)) {
          const xMoi = { id: dem++, mau: (cmd.mau && D.xe.some(v => v.ma === cmd.mau)) ? cmd.mau : "hh_isuzu_fvr_5" /* 0426i: mẫu lạ -> mặc định */, lat: +cmd.lat, lng: +cmd.lng, huong: +cmd.huong || 0, t_den: cmd.t_den != null ? +cmd.t_den : 1, nguon: cmd.nguon || "tec", kip: +cmd.kip || 6, dung_scba: !!cmd.dung_scba };
          if (!["tec", "tru", "ao_ho"].includes(xMoi.nguon)) xMoi.nguon = "tec";
          S.xe.push(xMoi);
          if (S.chay) giaoViecChoXe("xe", xMoi.id, "chay", 0, false, true);
          if (cmd.doi_hinh && DOI_HINH[cmd.doi_hinh]) bayDoiHinh(xMoi, cmd.doi_hinh, true);
          daLam.push(`thêm Xe ${S.xe.length}`);
        } else if (cmd.loai === "them_tru" && isFinite(+cmd.lat) && isFinite(+cmd.lng)) {
          S.thiet_bi = S.thiet_bi || [];
          S.thiet_bi.push({ id: dem++, nhom: "thiet_bi", ma: "tru_nuoc", lat: +cmd.lat, lng: +cmd.lng, huong: 0 });
          daLam.push("thêm trụ nước");
        } else if (cmd.loai === "them_nan_nhan" && isFinite(+cmd.lat) && isFinite(+cmd.lng)) {
          S.cuu_nan.push({ id: dem++, lat: +cmd.lat, lng: +cmd.lng, duoi_nuoc: !!cmd.duoi_nuoc, trang_thai: "tinh", cach: cmd.cach || "diu" });
          daLam.push("thêm nạn nhân");
        } else if (cmd.loai === "sua_tuyen") {
          const x = S.xe[Math.max(0, (+cmd.so_xe || 1) - 1)];
          const tu = x ? S.tuyen.find(t => t.xe === x.id) : S.tuyen[0];
          if (tu) {
            if (cmd.t_trien_khai != null) { tu.t_trien_khai = Math.max(0.2, +cmd.t_trien_khai); tu.t_tk_tay = true; }
            if (cmd.nhanh != null) tu.nhanh = Math.max(1, Math.min(3, Math.round(+cmd.nhanh)));
            if (cmd.lang != null) tu.lang = +cmd.lang;
            daLam.push("chỉnh tuyến vòi");
          }
        }
      });
      if (!daLam.length) return { ok: false, thong_bao: "Không có lệnh nào phù hợp để áp dụng." };
      veNen(); bayXe(); doi();
      return { ok: true, thong_bao: `Đã áp dụng ${daLam.length} thao tác từ AI: ${daLam.join(", ")}!` };
    },
    nhac: (...a) => nhac(...a),
  }) : null;
  if ($("#nut-tro-ly-ai")) $("#nut-tro-ly-ai").onclick = () => { if (_troLyAI) _troLyAI.mo(); };
  // JOB-SUA-31: Một nguồn hình học duy nhất cho cả veSoDo() (Leaflet) và app_xuat_pc08.js (SVG)
  const _hinhSoDo = window.AppModules && window.AppModules.taoHinhSoDo ? window.AppModules.taoHinhSoDo({
    get S() { return S; },
    get KQ() { return KQ; },
    H, MOC_DAU_KB, LOAI_CHAY, VAT_CAN, KC_NOI_TRU, T_HUT,
    kc, diem, huong, dai, diemDoc, doanCon,
    buocT: tVal => (KQ && KQ.mp ? KQ.mp.buoc[Math.min(KQ.mp.buoc.length - 1, Math.round((tVal != null ? tVal : S.t) / 0.5))] : null),
    dsDam: (...a) => dsDam(...a),
    tDapTat: (...a) => tDapTat(...a),
    loaiDam: (...a) => loaiDam(...a),
    dsXP: (...a) => dsXP(...a),
    laXuongKeoDen: (...a) => laXuongKeoDen(...a),
    hinhVatCan: (...a) => hinhVatCan(...a),
    duongVoiNeXe: (...a) => duongVoiNeXe(...a), duongVoiTruUon: (...a) => duongVoiTruUon(...a),
    truCuaXe: (...a) => truCuaXe(...a),
    tamLayNuoc: (...a) => tamLayNuoc(...a),
    tSanSangTB: (...a) => tSanSangTB(...a),
    mauXe: (...a) => mauXe(...a),
    tenNgan: (...a) => tenNgan(...a),
    hongBom: (...a) => hongBom(...a),
    laXeBon: (...a) => laXeBon(...a),
    lichXeBon: (...a) => lichXeBon(...a),
    dsVoiCapXeBon: (...a) => dsVoiCapXeBon(...a),
    nuocThang: (...a) => nuocThang(...a),
    tenNganXeViec: (...a) => tenNganXeViec(...a),
    lichThietBiLe: t => _tbLe.lich(t), xeHoTroTai: (t, phut) => _tbLe.xeTai(t, phut),
    hinhTuyen: (...a) => hinhTuyen(...a),
    hinhNhanh: (...a) => hinhNhanh(...a),
    viTriTheoDuong: (...a) => viTriTheoDuong(...a),
    lichMangThietBi: (...a) => lichMangThietBi(...a),
    laBinhCC: (...a) => laBinhCC(...a),
    binhAnTren4: (...a) => binhAnTren4(...a),
    viTriGioThang: (...a) => viTriGioThang(...a),
    viecCuaXeHoTro: (...a) => viecCuaXeHoTro(...a),
    viTriCuuNan: (...a) => viTriCuuNan(...a),
    damCuaViecCS: (...a) => damCuaViecCS(...a),
    xeNhanCuaViec: (...a) => xeNhanCuaViec(...a),
  }) : null;
  // 0424e–g: Module Xuất ảnh Sơ đồ PC08 (viền xuất trên bản đồ + map nền + cần xe thang chỉ thẳng vào lửa)
  const _xuatPC08 = window.AppModules && window.AppModules.taoXuatPC08 ? window.AppModules.taoXuatPC08({
    get S() { return S; },
    get KQ() { return KQ; },
    map, kc, diem, huong, mauXe: (...a) => mauXe(...a), dsDam: (...a) => dsDam(...a),
    dsHinhSoDo: (...a) => (_hinhSoDo ? _hinhSoDo.dsHinhSoDo(...a) : []),
    kipXeKhac: (...a) => kipXeKhac(...a), thuTuViecXe: (...a) => thuTuViecXe(...a),
    viTriGioThang: (...a) => viTriGioThang(...a), viecCuaXeHoTro: (...a) => viecCuaXeHoTro(...a),
    DOI_HINH, LOAI_CHAY, coSo: (...a) => coSo(...a),
    luuTam: (...a) => luuTam(...a), nhac: (...a) => nhac(...a),
  }) : null;
  function datVung(p) {
    const r = S.co_vung / 2, a = diem(p[0], p[1], r, 0), b = diem(p[0], p[1], r, 90), c = diem(p[0], p[1], r, 180), d = diem(p[0], p[1], r, 270);
    S.vung = { b: [c[0], d[1], a[0], b[1]], loai: S.vung ? S.vung.loai : ($("#b-loai-vung") ? $("#b-loai-vung").value : "khu_dan_cu") };
    veVung();
  }
  function datMon(k, p) {
    const [k0, kLoai, thamSoDat] = k.split(":"); // "chay:dien", "vat_can:xe_lat", "cau_dao:gas" — loại chọn sẵn ở ô bung
    if (kLoai && ["chay", "vat_can", "cau_dao"].includes(k0)) return datMonLoai(k0, kLoai, p);
    if (k === "chay" && S.chay) { // đã có đám chính: thả thêm = thêm điểm cháy
      const c = { id: dem++, lat: p[0], lng: p[1], goc: 360, huong: 0 };
      c.loai_chay = loaiDam(0);
      S.chay_them.push(c); datCheDo("chon"); chonMon("chay_them", c.id); nhac(`Đã thêm điểm cháy ${S.chay_them.length + 1}. Lăng phun vào điểm cháy gần đầu lăng nhất.`, 4000); hoiLoaiChay(c, evTu(p)); return;
    }
    if (k === "chay") {
      S.chay = Object.assign({ co_so: "nha_o_4", v_chon: "max", v_tay: 1, I_chon: "bang", I_tay: 0.1, goc: 360, huong: 0 }, S.chay || {}, { lat: p[0], lng: p[1] });
      datCheDo("chon"); bayXe(); chonMon("chay", 0); hoiLoaiChay(S.chay, evTu(p)); nhacGanLua(); return;
    }
    if (k === "cong") { const c = { id: dem++, ten: "Cổng " + (S.cong.length + 1), lat: p[0], lng: p[1] }; snapCongLenRao(c); S.cong.push(c); datCheDo("chon"); bayXe(); doi(); return; }
    if (k === "rao") {
      // G3: nhắc bắt đầu từ cổng và hút vào cổng nếu bấm gần <= 12 px
      let p0 = p;
      const cg = S.cong.find(c => map.latLngToContainerPoint([c.lat, c.lng]).distanceTo(map.latLngToContainerPoint(p)) <= 12);
      if (cg) p0 = [cg.lat, cg.lng];
      datCheDo("rao"); dangVe = { rao: true, diem: [p0] }; L.polyline(dangVe.diem).addTo(lopTam);
      nhac("Tường rào: nên bắt đầu từ cổng (điểm bấm tự hút vào cổng ≤ 12 px). Bấm lại điểm đầu để khép kín."); return;
    }
    if (k === "xp") { if (S.xuat_phat) { S.xp_them.push({ id: dem++, lat: p[0], lng: p[1] }); nhac(`Đã thêm điểm xuất phát ${dsXP().length}. Mỗi xe tự chạy từ điểm gần chỗ đỗ nhất (chọn tay ở thẻ xe).`, 5000); } else S.xuat_phat = p; datCheDo("chon"); bayXe(); doi(); return; }
    if (k === "kho") {
      S.kho = S.kho || [];
      const kk = { id: dem++, ten: "Kho trang bị " + (S.kho.length + 1), lat: p[0], lng: p[1], dai_m: 8, rong_m: 6, trang_bi: khoMacDinh() };
      S.kho.push(kk); datCheDo("chon"); chonMon("kho", kk.id); ghiLichSu(); return;
    }
    // 0427s35 (JOB-SUA-35): Ô "Máy bơm khiêng tay" trong nhóm "Đơn vị chiến đấu di động" — chọn "của cơ sở / nhà dân" hoặc "hạ từ xe…"
    if (k === "di_dong:bom_kt") {
      const maBom = (D.xe.find(v => v.khieng_tay) || { ma: "tohatsu_vc72as" }).ma;
      const xeCCDs = S.xe.filter(v => !mauXe(v.mau).khieng_tay);
      const datBomKT = (xeGoc) => {
        const truKe = truGan(p), ganTru = truKe && truKe.d <= 8;
        const b_ = {
          id: dem++, mau: maBom, lat: p[0], lng: p[1], huong: 0,
          t_den: xeGoc ? (+xeGoc.t_den || 0) + 2 : 0, t_tay: !xeGoc,
          nguon: ganTru ? "tru" : "", tru_id: ganTru ? truKe.t.id : null,
          tu_dong: false, co_so: !xeGoc, cong: null,
          thuoc_xe: xeGoc ? xeGoc.id : null, kip: 4
        };
        S.xe.push(b_); bayXe(); datCheDo("chon"); chonMon("xe", b_.id); ghiLichSu();
        nhac(xeGoc
          ? `⛽ Đã hạ máy bơm khiêng tay từ Xe ${S.xe.indexOf(xeGoc) + 1}${ganTru ? " (tự nối nguồn nước sát bên)." : " — chọn nguồn hút ở thẻ bên phải."}`
          : `⛽ Đã đặt máy bơm khiêng tay của cơ sở / nhà dân${ganTru ? " (tự nối nguồn nước sát bên)." : " — chọn nguồn hút ở thẻ bên phải."}`, 5000);
      };
      if (!xeCCDs.length) { datBomKT(null); return; }
      const opts = [{ v: "cs", t: "Của cơ sở / nhà dân", i: "🏠", phu: "Tại chỗ từ phút 0" }]
        .concat(xeCCDs.map(v => ({ v: "xe:" + v.id, t: `Hạ từ Xe ${S.xe.indexOf(v) + 1}`, i: "🚒", phu: tenNgan(mauXe(v.mau)) })));
      datCheDo("chon");
      hoiNhanh(evTu(p), "⛽ Máy bơm khiêng tay lấy từ đâu?", [{ k: "ng", mac: "cs", o: opts }], c => {
        if (c.ng && c.ng.startsWith("xe:")) {
          const xg = S.xe.find(v => String(v.id) === c.ng.slice(3));
          datBomKT(xg || null);
        } else {
          datBomKT(null);
        }
      });
      return;
    }
    if (k.startsWith("xe:") && bomTuXe != null) { // máy bơm khiêng tay hạ từ xe: mỗi xe tối đa 1 máy (kéo lại thì dời chỗ)
      const xe0 = S.xe.find(v => v.id === bomTuXe); bomTuXe = null; datCheDo("chon");
      const bCu = xe0 ? S.xe.find(v => v.thuoc_xe === xe0.id) : null;
      if (bCu) {
        bCu.lat = p[0]; bCu.lng = p[1]; bCu.t_tay = false;
        if (bCu.tru_id != null) { const tr = (S.thiet_bi || []).find(t => t.id === bCu.tru_id); if (!tr || kc([tr.lat, tr.lng], [bCu.lat, bCu.lng]) > tamLayNuoc(tr)) { bCu.tru_id = null; if (bCu.nguon === "tru") bCu.nguon = ""; } }
        S.tuyen.filter(t => t.xe === bCu.id).forEach(t => { t.diem[0] = [bCu.lat, bCu.lng]; });
        if (bCu.bay_dh) bayDoiHinh(bCu, bCu.bay_dh, true);
        bayXe(); chonMon("xe", bCu.id); ghiLichSu(); return;
      }
      const truKeHa = truGan(p), ganTruHa = truKeHa && truKeHa.d <= 8;
      const b_ = { id: dem++, mau: k.slice(3), lat: p[0], lng: p[1], huong: 0, t_den: (xe0 ? +xe0.t_den || 0 : 0) + 2, t_tay: false, nguon: ganTruHa ? "tru" : "", tru_id: ganTruHa ? truKeHa.t.id : null, tu_dong: false, cong: null, thuoc_xe: xe0 ? xe0.id : null, kip: 4 };
      S.xe.push(b_); bayXe(); chonMon("xe", b_.id); ghiLichSu(); nhac(`Đã hạ máy bơm từ Xe ${xe0 ? S.xe.indexOf(xe0) + 1 : "?"}${ganTruHa ? ": tự nối nguồn nước sát bên." : ": chọn nguồn hút (ao/hồ/bể hoặc trụ nước) ở thẻ bên phải để bơm."}`, 5500); return;
    }
    if (k.startsWith("xe:")) {
      // người dùng đặt xe ĐÚNG CHỖ; máy chỉ tính đường chạy vào (hướng xe vào → cổng → chỗ này) và phút tới
      const maXe = k.slice(3), laBomCS = S.buoc === 2 || maXe === "tohatsu_vc72as", laKT = !!mauXe(maXe).khieng_tay;
      const truKe = laKT ? truGan(p) : null;
      const ganTruSat = truKe && truKe.d <= 8;
      const x = { id: dem++, mau: maXe, lat: p[0], lng: p[1], huong: 0, t_den: laBomCS ? 0 : 5, nguon: laKT ? (ganTruSat ? "tru" : "") : "tec", tru_id: ganTruSat ? truKe.t.id : null, tu_dong: false, t_tay: laBomCS, co_so: laBomCS, cong: null };
      S.xe.push(x); const coTru = false; bayXe(); // 04/12 (ní: "vòi tự động nối khi bỏ xe vào"): thả xe KHÔNG tự nối trụ — chỉ nối khi giao việc lấy nước trụ hoặc AUTO
      datCheDo("chon"); // 03/12: thả xong trả về chế độ chọn, bấm chỗ khác là thoát
      const tr = coTru ? S.thiet_bi.find(t => t.id === x.tru_id) : null;
      if (x.loi) nhac(`Xe ${S.xe.length}: ${x.loi}.`, 5000);
      else if (laKT && !ganTruSat) nhac("Đã đặt bơm khiêng tay (không có téc). Chọn nguồn hút (ao/hồ/bể, trụ nước hoặc bơm nổi) ở thẻ bên phải để bơm.", 5500);
      else if (nhacGanLua()) { }
      else if (x.duong_xe) nhac(`Xe ${S.xe.length} chạy ${fmt(x.L_den, 0)} m, tới phút ${fmt(x.t_den)}${tr ? ` · tự nối trụ nước cách ${fmt(kc([x.lat, x.lng], [tr.lat, tr.lng]), 0)} m` : ""}.`, 5000);
      const nh_ = $("#nhac").textContent; chonMon("xe", x.id); ghiLichSu(); if (nh_ && !$("#nhac").textContent) nhac(nh_, 5000);
      const dc_ = phanTichDuongChan(x); if (dc_) { x._duong_chan = dc_; if (!x.chon_duong_vao) hoiDuongVaoBiChan(x, "xe"); }
      return;
    }
    if (k.startsWith("tb:")) {
      const datDenXe = kLoai === "den_xe";
      const xeDen = datDenXe ? S.xe.find(x => x.id === +thamSoDat && !mauXe(x.mau).khieng_tay) : null;
      if (datDenXe && (!xeDen || !conDenTrenXe(xeDen))) {
        datCheDo("chon");
        nhac("Xe không còn đèn để triển khai.", 3500);
        return;
      }
      const nm = (datDenXe ? "den_chieu_sang" : k.slice(3)).split("/"), nh = nm.length > 1 ? nm[0] : "thiet_bi", ma = nm[nm.length - 1];
      const nvMacDinh = (NHIEM_VU_GOI_Y[ma] && NHIEM_VU_GOI_Y[ma][0]) || "";
      let xeNguon = xeDen?.id ?? tbTheoXe;
      // E: kéo từ ô "Thiết bị" (không phải từ thẻ xe/kho) -> tự gán xe gần nhất có món đó, TRỪ trang bị tại chỗ (trụ nước, họng vách tường, và mọi món đặt ở Bước 2 Lực lượng cơ sở)
      const laTaiChoB2 = ma === "tru_nuoc" || ma === "nguon_nuoc" || ma === "hong_vach_tuong" || S.buoc === 2;
      if (nh === "thiet_bi" && !laTaiChoB2 && xeNguon == null && tbTheoKho == null) {
        const xeCo = S.xe.filter(x => !mauXe(x.mau).khieng_tay && (+trangBiXe(x)[ma] || 0) > (S.thiet_bi || []).filter(q => q.xe === x.id && q.ma === ma).length)
          .sort((a, b) => kc(p, [a.lat, a.lng]) - kc(p, [b.lat, b.lng]))[0];
        const htCo = !xeCo ? (S.thiet_bi || []).filter(x => x.nhom === "xe" && (+trangBiXeHoTro(x)[ma] || 0) > (S.thiet_bi || []).filter(q => q.xe === x.id && q.ma === ma).length)
          .sort((a, b) => kc(p, [a.lat, a.lng]) - kc(p, [b.lat, b.lng]))[0] : null;
        if (xeCo) xeNguon = xeCo.id;
        else if (htCo) xeNguon = htCo.id;
      }
      let pDat = nh === "thiet_bi" ? tranhChongXe(p, 4.2) : p;
      // 0420p: Thiết bị / xe / người trên bờ không được đặt dưới nước -> tự ép lên mép bờ
      if (!laThietBiDuoiNuoc(nh, ma)) {
        const ep = epLenBo(pDat);
        if (ep.daEp) { pDat = ep.p; nhac("⚠️ Thiết bị / lực lượng trên bờ không đặt dưới nước — đã tự đưa lên mép bờ.", 3500); }
      }
      const hDat = xeDen ? huongLua(pDat) ?? (+xeDen.huong || 0) : (nh === "xe" && XE_CHIEN_THUAT.has(ma) && huongLua(pDat)) || 0;
      const t = { id: dem++, nhom: nh, ma, lat: pDat[0], lng: pDat[1], huong: hDat, xe: xeNguon, kho: xeDen ? null : tbTheoKho, nhiem_vu: nvMacDinh };
      if (nh === "xe" && ma === "xe_thang") { t.goc_can = t.huong; t.vuon_m = 4; t.nhiem_vu = "Chờ giao việc"; } // 04/12: thả xuống cần thu gọn, chờ giao việc
      if (xeDen || tbTheoXe != null) {
        tbTheoXe = null; S.thiet_bi.push(t);
        const loaiNguon = S.xe.some(v => v.id === t.xe) ? "xe" : "tb";
        const daGiao = _tbLe.cfgCua(t) && giaoViecChoXe(loaiNguon, t.xe, "van_hanh_tb", t.id, true, true);
        if (xeDen && !daGiao) {
          S.thiet_bi.pop(); datCheDo("chon");
          nhac("Kíp xe chưa có người phù hợp để triển khai đèn.", 4000);
          return;
        }
        if (xeDen) {
          const trangBi = trangBiXe(xeDen);
          trangBi.den_chieu_sang = Math.max(1, +trangBi.den_chieu_sang || 0);
        }
        datCheDo("chon"); chonMon(loaiNguon, t.xe); ghiLichSu(); return;
      }
      if (tbTheoKho != null) { tbTheoKho = null; S.thiet_bi.push(t); datCheDo("chon"); chonMon("kho", t.kho); ghiLichSu(); return; }
      S.thiet_bi.push(t); datCheDo("chon");
      if (nh === "thiet_bi" && ma === "may_bom_noi") {
        if (t.di_kem_xuong == null) {
          // 0420x: Máy bơm nổi thường đi kèm theo Xuồng (nếu đã có xuồng trên bản đồ -> tự gắn đi kèm xuồng gần nhất)
          const xuGanBN = (S.thiet_bi || []).filter(q => q.nhom === "xe" && laXuong(q))
            .sort((a, b) => kc(pDat, [a.lat, a.lng]) - kc(pDat, [b.lat, b.lng]))[0];
          if (xuGanBN) { t.di_kem_xuong = xuGanBN.id; t.xe = null; }
        }
        // 0427s35: Thả trên nước thành nguồn nước; thả trên cạn thì nhắc kéo xuống nước
        if (bomNoiTrenNuoc(t)) nhac("🌊 Đã đặt Máy bơm nổi trên mặt nước (nguồn hút nước sẵn sàng).", 4000);
        else nhac("⚠️ Máy bơm nổi đang nằm trên cạn — kéo xuống mặt nước hoặc sát Ao/Hồ (≤ 15 m) mới thành nguồn nước!", 5500);
      }
      if (nh === "xe" && laXuong(t)) {
        epXuongVaoNuoc(t);
        if (roMoocKeoId != null) {
          const xk = (S.thiet_bi || []).find(q => q.id === roMoocKeoId && q.ma === "xuong_tren_ro_mooc");
          roMoocKeoId = null;
          if (xk) {
            if (xk.cho_xuong_id != null) {
              const xuCu = (S.thiet_bi || []).find(q => q.id === xk.cho_xuong_id && laXuong(q));
              if (xuCu) { xuCu.xe_keo_id = null; xuCu.che_do_xuong = "tai_cho"; }
            }
            t.che_do_xuong = "keo_den"; t.xe_keo_id = xk.id; xk.cho_xuong_id = t.id;
            const bmK = bamMepNuoc([xk.lat, xk.lng], 120);
            if (bmK) t.ben_ha_tay = bmK.p;
            doi();
            nhac(`🚤 Đã kéo thả ${tenNganXeViec("tb", t.id)} xuống mặt nước gắn với xe kéo rơ-moóc!`, 4000);
          }
        } else {
          nhac("🚤 Đã đặt xuồng (trống 0 người) — chọn xe điều động chiến sĩ lên xuồng ở thẻ bên phải hoặc bấm 🎯 Giao việc.", 4500);
        }
      }
      if (nh === "xe" && ma === "xuong_tren_ro_mooc") {
        // 0420k: Thả trực tiếp Xe kéo xuồng -> tự canh lên bờ sát mặt nước & ghép với xuồng gần nhất (hoặc tự thả kèm xuồng ST-450)
        const xuGan = (S.thiet_bi || []).filter(q => q.nhom === "xe" && laXuong(q) && q.xe_keo_id == null)
          .sort((a, b) => kc(pDat, [a.lat, a.lng]) - kc(pDat, [b.lat, b.lng]))[0];
        if (xuGan && kc(pDat, [xuGan.lat, xuGan.lng]) <= 60) {
          xuGan.che_do_xuong = "keo_den"; xuGan.xe_keo_id = t.id; t.cho_xuong_id = xuGan.id;
          canhXeKeoXuong(t, xuGan);
          nhac("🚛 Đã đặt Xe kéo xuồng trên bờ và ghép với xuồng gần nhất.", 3500);
        } else {
          const bmK = bamMepNuoc(pDat, 180);
          const pBoK = bmK ? bmK.p : pDat;
          const hRa = kc(pDat, pBoK) > 0.5 ? huong(pDat, pBoK) : (+t.huong || 0);
          const pXuMoi = diem(pBoK[0], pBoK[1], 12, hRa);
          const xuMoi = { id: dem++, nhom: "xe", ma: "xuong_cuu_nan", lat: pXuMoi[0], lng: pXuMoi[1], huong: Math.round(hRa), che_do_xuong: "keo_den", xe_keo_id: t.id, nhiem_vu: "" };
          S.thiet_bi.push(xuMoi);
          epXuongVaoNuoc(xuMoi);
          t.cho_xuong_id = xuMoi.id;
          canhXeKeoXuong(t, xuMoi);
          nhac("🚛 Đã đặt Xe kéo xuồng tự canh bờ kèm Xuồng cứu nạn ST-450 trên mặt nước.", 4000);
        }
      }
      // 04/12 (ní: "auto nối vòi vào xe gần nhất"): đặt lăng KHÔNG tự kéo vòi từ xe gần nhất — muốn nối thì bấm xe › Kéo vòi
      if (nh === "thiet_bi" && (ma === "lang_a" || ma === "lang_b")) nhac("Đã đặt lăng. Muốn nối vòi: bấm xe › Kéo vòi tới lăng.", 3500);
      if (nh === "xe" || nh === "nguoi") bayXe();
      if (laXeBon(t)) { nhac("Đã đặt xe bồn (kéo xe bồn thả lên xe chữa cháy để cấp nước, hoặc bấm Giao việc).", 4500); }
      chonMon("tb", t.id); ghiLichSu(); veMenuCC(); return;
    }
    if (k === "nan_nhan") { datCheDo("chon"); hoiNanNhan(p, evTu(p)); return; }
    if (k === "nan_nhan_nuoc") { datCheDo("chon"); hoiNanNhan(p, evTu(p), null, true); return; }
    if (k === "cau_dao") { const lo = loaiCatCan() === "gas" ? "gas" : "dien"; const c = { id: dem++, loai: lo, lat: p[0], lng: p[1] }; S.cau_dao.push(c); datCheDo("chon"); doi(); chonMon("cau_dao", c.id);
      const tc = catNguon(); nhac(tc ? `${lo === "gas" ? "Van gas" : "Cầu dao"}: xe ${S.xe.indexOf(tc.x) + 1} cử người tới cắt, xong phút ${fmt(tc.t)}.` : `Đã đặt ${lo === "gas" ? "van gas" : "cầu dao"}.`, 4500); return; }
    if (k === "tru") { const tr_ = { id: dem++, nhom: "thiet_bi", ma: "tru_nuoc", lat: p[0], lng: p[1], huong: 0 }; S.thiet_bi.push(tr_); nhac("Đã đặt trụ nước. Bấm tiếp để đặt thêm, Esc để thôi.", 3000); bayXe(); doi(); return; }
    if (k === "nuoc") {
      const bm = bamMepNuoc(p, 35);
      const pDat = bm ? bm.p : p;
      const nc_ = { id: dem++, nhom: "thiet_bi", ma: "nguon_nuoc", lat: pDat[0], lng: pDat[1], huong: 0 };
      S.thiet_bi.push(nc_); datCheDo("chon"); bayXe(); doi(); chonMon("tb", nc_.id); ghiLichSu();
      nhac(bm ? "🌊 Đã đặt điểm Ao/Hồ/Sông bám mép mặt nước (tầm hút 8 m)." : "🌊 Đã đặt điểm Ao/Hồ/Sông (tầm hút 8 m).", 3500);
      return;
    }
    if (k === "thuyen") {
      const nuocDs = dsNuocHienHanh();
      const trongN = nuocDs.some(poly => poly && poly.length >= 3 && DD && DD.trongDaGiac(p, poly));
      const bm = trongN ? null : bamMepNuoc(p, 45);
      const pDat = trongN ? p : (bm ? bm.p : p);
      if (!nuocDs.length) nhac("⚠ Chưa có mặt nước ở đây — hãy quét sông OSM hoặc vẽ mép nước.", 4000);
      datCheDo("chon");
      hoiNhanh(evTu(pDat), "🚤 Thả thuyền / ghe neo đậu — chọn cỡ thuyền", [
        { k: "co", t: "Cỡ thuyền (giả định)", mac: "thuyen_khach", o: Object.entries(T.CHAY_THUYEN_CO).map(([ma, o]) => ({ v: ma, t: o.ten, img: `hinh/xe/${o.img}.png`, phu: `${o.dai_m} × ${o.rong_m} m` })) },
      ], ch => {
        const co = ch.co || "thuyen_khach", idx = (S.thuyen || []).length + 1;
        const th = { id: dem++, co, ten: `Thuyền ${idx}`, lat: pDat[0], lng: pDat[1], huong: 85, dang_chay: false, t_bat_chay: null, dang_lam_mat: false };
        S.thuyen = S.thuyen || []; S.thuyen.push(th);
        bayXe(); doi(); chonMon("thuyen", th.id); ghiLichSu();
      });
      return;
    }
    if (k === "day_thuyen") {
      if (!window._dayThuyenP1) {
        window._dayThuyenP1 = p;
        nhac("⚓ Đã chọn điểm đầu dãy thuyền — bấm điểm cuối dọc bờ để đặt 5–20 chiếc (Esc để hủy).", 4500);
        return;
      }
      const p1 = window._dayThuyenP1, p2 = p;
      window._dayThuyenP1 = null;
      datCheDo("chon");
      const Lday = kc(p1, p2), hDoc = Math.round(huong(p1, p2));
      const macN = Math.max(5, Math.min(20, Math.round(Lday / 5.5) || 6));
      hoiNhanh(evTu(p2), `⚓ Đặt nhanh cả dãy thuyền neo (${fmt(Lday, 0)} m)`, [
        { k: "co", t: "Loại thuyền", mac: "thuyen_khach", o: Object.entries(T.CHAY_THUYEN_CO).map(([ma, o]) => ({ v: ma, t: o.ten, img: `hinh/xe/${o.img}.png`, phu: `${o.dai_m} × ${o.rong_m} m` })) },
        { k: "so", t: "Số chiếc trong dãy", mac: String(macN), o: [5, 6, 8, 10, 15, 20].map(n => ({ v: String(n), t: `${n} chiếc`, phu: `cách ~${fmt(Lday / Math.max(1, n - 1), 1)} m` })) },
      ], ch => {
        const co = ch.co || "thuyen_khach", nChon = Math.max(2, Math.min(20, +ch.so || 6));
        // 0419h (Claude): thuyền neo áp mạn, mỗi chiếc chiếm bề rộng thân + 1 m khe (giả định) — không cho chồng hình lên nhau
        const rongTh = ((T.CHAY_THUYEN_CO[co] || {}).rong_m || 3) + 1, nToiDa = Math.max(2, Math.floor(Lday / rongTh) + 1), n = Math.min(nChon, nToiDa);
        if (n < nChon) nhac(`⚓ Dãy dài ${fmt(Lday, 0)} m chỉ đủ chỗ ${n} chiếc (mỗi chiếc ~${fmt(rongTh, 1)} m) — kéo dãy dài hơn nếu cần thêm.`, 5000);
        S.thuyen = S.thuyen || [];
        let cuoiId = null;
        for (let i = 0; i < n; i++) {
          const f = n > 1 ? i / (n - 1) : 0;
          const q = [p1[0] + (p2[0] - p1[0]) * f, p1[1] + (p2[1] - p1[1]) * f];
          const idx = S.thuyen.length + 1;
          const th = { id: dem++, co, ten: `Thuyền ${idx}`, lat: q[0], lng: q[1], huong: (hDoc + 90) % 360, dang_chay: false, t_bat_chay: null, dang_lam_mat: false };
          S.thuyen.push(th); cuoiId = th.id;
        }
        bayXe(); doi(); if (cuoiId != null) chonMon("thuyen", cuoiId); ghiLichSu();
        nhac(`⚓ Đã đặt nhanh ${n} chiếc thuyền neo dọc bờ! Bấm chọn 1 chiếc → "🔥 Cháy chiếc này".`, 4500);
      });
      return;
    }
    if (k === "vat_can") { const v = { id: dem++, loai: "o_to", lat: p[0], lng: p[1], huong: 0, xu_ly: null }; bamVatCan(v); S.vat_can.push(v); datCheDo("chon"); doi(); hoiVatCan(v, evTu(p)); return; }
    if (k.startsWith("nan_nhan:")) {
      const xeId = +k.slice(9), kh = KQ.keHoach && KQ.keHoach[xeId];
      const ds = kh ? kh.nguoi.filter(n => /^so_/.test(n.vai)).map(n => n.so).slice(-2) : [5, 6];
      datCheDo("chon"); hoiNanNhan(p, evTu(p), xeId); return;
    }
    if (k.startsWith("nguoi:")) {
      const loai = k.slice(6);
      const n = loai === "co_so"
        ? { id: dem++, loai, so: 1, lat: p[0], lng: p[1], xe: null, viec_cs: [] }
        : { id: dem++, loai, so: NGUOI[loai].so, lat: p[0], lng: p[1], xe: null };
      S.nguoi.push(n); datCheDo("chon");
      // D: chi_huy, trinh_sat, tieu_doi hỏi "đi theo xe nào" (có "chưa có xe"); co_so không hỏi
      if (loai !== "co_so") {
        const opts = [{ v: "", t: "Chưa có xe", i: "⏳", phu: "tự gắn khi có xe gần nhất" }]
          .concat(S.xe.filter(x => !mauXe(x.mau).khieng_tay).map((x, i) => ({ v: String(x.id), t: "Xe " + (i + 1), img: `hinh/o/${x.mau}.png`, phu: tenNgan(mauXe(x.mau)) })));
        hoiNhanh(evTu(p), `${NGUOI[loai].hinh} ${NGUOI[loai].ten} — đi theo xe nào?`, [{ k: "xe", mac: opts.length > 1 ? opts[1].v : "", o: opts }], c => {
          n.xe = c.xe ? +c.xe : null; bayXe(); chonMon("nguoi", n.id); ghiLichSu();
        });
        return;
      }
      bayXe(); chonMon("nguoi", n.id); ghiLichSu(); veMenuCC();
    }
  }
  // 0412zp (ní: "mấy cái này kéo thả đi được hông"): kéo thả dòng "Thứ tự việc" trong thẻ xe để đổi thứ tự (cùng logic nút ↑↓)
  let ttKeo = null;
  const ttXoaDau = () => document.querySelectorAll(".tt-dong.tt-dich-tren, .tt-dong.tt-dich-duoi, .tt-dong.tt-dang-keo").forEach(el => el.classList.remove("tt-dich-tren", "tt-dich-duoi", "tt-dang-keo"));
  document.addEventListener("dragstart", e => {
    const d = e.target.closest && e.target.closest("[data-tt-keo]");
    if (!d) return;
    const [xi, gi] = d.dataset.ttKeo.split(":").map(Number);
    ttKeo = { xi, gi }; d.classList.add("tt-dang-keo");
    e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", d.dataset.ttKeo);
  });
  document.addEventListener("dragover", e => {
    if (!ttKeo) return;
    const d = e.target.closest && e.target.closest("[data-tt-keo]");
    if (!d || +d.dataset.ttKeo.split(":")[0] !== ttKeo.xi) return;
    e.preventDefault(); e.dataTransfer.dropEffect = "move";
    const r = d.getBoundingClientRect(), tren = e.clientY < r.top + r.height / 2;
    document.querySelectorAll(".tt-dong.tt-dich-tren, .tt-dong.tt-dich-duoi").forEach(el => el.classList.remove("tt-dich-tren", "tt-dich-duoi"));
    d.classList.add(tren ? "tt-dich-tren" : "tt-dich-duoi");
  });
  document.addEventListener("drop", e => {
    if (!ttKeo) return;
    const d = e.target.closest && e.target.closest("[data-tt-keo]");
    const keo = ttKeo; ttKeo = null;
    if (!d) { ttXoaDau(); return; }
    e.preventDefault();
    const [xi, giDich] = d.dataset.ttKeo.split(":").map(Number), xx = S.xe.find(v => v.id === xi);
    const r = d.getBoundingClientRect(), tren = e.clientY < r.top + r.height / 2;
    ttXoaDau();
    if (!xx || xi !== keo.xi || giDich === keo.gi) return;
    const ds = thuTuViecXe(xx).map(g => g.id).filter(id => id !== keo.gi);
    let j = ds.indexOf(giDich); if (j < 0) return; if (!tren) j++;
    ds.splice(j, 0, keo.gi);
    xx.thu_tu = ds; dongBoMucTieuTuyenXe(xx); bayXe(); doi(); nhac("Đã đổi thứ tự việc — kíp người & hướng vòi tính lại.", 2500);
  });
  document.addEventListener("dragend", () => { ttKeo = null; ttXoaDau(); });
  document.addEventListener("keydown", e => {
    if (e.target.matches("input, select, textarea")) return;
    if (e.key === "Escape") {
      $("#menu").hidden = true; moBangLop = false; veBangLop();
      const mmd = $("#man-mo-dau"); if (mmd && !mmd.hidden) { mmd.hidden = true; if (S.buoc === 1) sangBuoc(2); return; }
      const theB4 = document.getElementById("the-nguoi-b4"); if (theB4 && !theB4.hidden) { theB4.hidden = true; return; }
      if (trangThaiBangTruocGiao || document.body.classList.contains("dang-giao-viec")) { thoatCheDoGiaoViec(); doi(); return; }
      if (document.body.classList.contains("xem")) { thoatXem(); return; }
      viecDangChon = null; xeDangGiao = null; chonNhieu = []; datCheDo("chon"); doi();
    }
    if (e.key === "Enter") ketThucVe(true);
    if (e.key === " " && S.buoc === 4) { e.preventDefault(); chayDung(); }
    if (e.key === "Escape" && cheDo === "cat") { _banDoPhu.huyCatTam(); lopTam.clearLayers(); map.dragging.enable(); datCheDo("chon"); }
    if (e.key === "Escape" && document.body.classList.contains("xem")) thoatXem();
    if ((e.key === "Delete" || e.key === "Backspace") && (S.chon || chonNhieu.length)) {
      e.preventDefault();
      if (S.chon) xoaMon(S.chon.loai, S.chon.id);
      else if (chonNhieu.length) {
        const dsXoa = chonNhieu.slice(); chonNhieu = [];
        let doiG = false;
        dsXoa.forEach(it => { if (it.loai === "duong_tay" || it.loai === "nuoc_tay") doiG = true; xoaMon(it.loai, it.id, true); });
        if (doiG) { G = null; veNen(); }
        bayXe(); doi(); veOGiaoChiTiet();
      }
    }
    if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); hoanTac(e.shiftKey ? 1 : -1); }
    if ((e.ctrlKey || e.metaKey) && (e.key === "y" || e.key === "Y")) { e.preventDefault(); hoanTac(1); }
  });
  map.on("click", e => {
    const p = [e.latlng.lat, e.latlng.lng];
    const coMenu = !$("#menu").hidden;
    $("#menu").hidden = true;
    if (coMenu) return;
    if (cheDo === "giao_viec") {
      thucHienGiaoViec(p, !!e.originalEvent.shiftKey, e.originalEvent);
      return;
    }
    if (cheDo === "chon") {
      // 04/12: đang giao việc cho xe chiếu sáng / xe hút khói mà bấm chỗ trên bản đồ -> giao khu vực đó!
      if (xeDangGiao && xeDangGiao.loai_xe === "tb") {
        const tbG = (S.thiet_bi || []).find(t => t.id === xeDangGiao.xe_id);
        if (giaoVungXeHoTro(tbG, p)) return;
      }
      if (xeDangGiao) { thoatCheDoGiaoViec(); return; }
      const theB4 = document.getElementById("the-nguoi-b4"); if (theB4) theB4.hidden = true;
      if (S.chon || viecDangChon || chonNhieu.length) { S.chon = null; viecDangChon = null; chonNhieu = []; veNen(); ve(); }
      // 04/12 Claude (ní: "kích map để về lại, mở rộng không gian hết mức"): bấm chỗ trống bản đồ thì thu gọn panel trái
      if (!S.ben_gon && (S.buoc === 2 || S.buoc === 3) && !document.body.classList.contains("xem")) { S.ben_gon = true; $("#bay").hidden = true; veBen(); veBuoc(); luuTam(); }
      return;
    }
    if (cheDo === "chinh_voi") return;
    if (cheDo === "mat_nuoc") {
      if (!dangVe) dangVe = { mat_nuoc: true, diem: [] };
      const d0 = dangVe.diem[0];
      if (d0 && dangVe.diem.length >= 3 && map.latLngToContainerPoint(d0).distanceTo(map.latLngToContainerPoint(e.latlng)) <= 12) { ketThucVe(true); return; }
      dangVe.diem.push(p);
      veLaiNetTamDangVe();
      capNhatDaiCheDo();
      return;
    }
    if (cheDo === "chay_vung") {
      if (!dangVe) dangVe = { chay_vung: true, diem: [] };
      const d0 = dangVe.diem[0];
      if (d0 && dangVe.diem.length >= 3 && map.latLngToContainerPoint(d0).distanceTo(map.latLngToContainerPoint(e.latlng)) <= 12) { ketThucVe(true); return; }
      dangVe.diem.push(p);
      veLaiNetTamDangVe();
      capNhatDaiCheDo();
      return;
    }
    if (cheDo === "chon_nhieu") {
      return;
    }
    if (cheDo === "duong_tay") {
      if (!dangVe) dangVe = { duong_tay: true, diem: [] };
      const pSnap = snapDiemDuongTay(p);
      dangVe.diem.push(pSnap);
      veLaiNetTamDangVe();
      capNhatDaiCheDo();
      return;
    }
    if (cheDo === "duong_bang") {
      if (!dangVe) dangVe = { duong_bang: true, diem: [] };
      dangVe.diem.push(p);
      veLaiNetTamDangVe();
      capNhatDaiCheDo();
      return;
    }
    if (cheDo === "rao") {
      if (!dangVe) dangVe = { rao: true, diem: [] };
      const d0 = dangVe.diem[0];
      if (d0 && dangVe.diem.length >= 3 && map.latLngToContainerPoint(d0).distanceTo(map.latLngToContainerPoint(e.latlng)) <= 12) { dangVe.kin = true; ketThucVe(true); return; }
      // G3: hút điểm bấm vào cổng (<= 12 px)
      const cg = S.cong.find(c => map.latLngToContainerPoint([c.lat, c.lng]).distanceTo(map.latLngToContainerPoint(e.latlng)) <= 12);
      dangVe.diem.push(cg ? [cg.lat, cg.lng] : p);
      veLaiNetTamDangVe();
      capNhatDaiCheDo();
      nhac(`Tường rào: ${dangVe.diem.length} điểm, ${fmt(dai(dangVe.diem), 0)} m. Bấm lại điểm đầu để khép kín, bấm ✓ Hoàn thành hoặc Enter để xong.`);
      return;
    }
    if (cheDo === "voi") {
      if (!dangVe) {
        const x = xeGan(e.latlng), t = (S.thiet_bi || []).filter(laXeBon).find(v => map.latLngToContainerPoint([v.lat, v.lng]).distanceTo(map.latLngToContainerPoint(e.latlng)) < 30);
        if (t && !x) { batDauVeBon(t); return; }
        if (!x) return nhac("Bấm vào xe chữa cháy (hoặc xe bồn) để bắt đầu. Xe hỗ trợ khác không kéo vòi.");
        batDauVe(x); return;
      }
      // 03/12/2026 (người dùng: "kéo tay ít gặp; nếu kéo tay thì cho chọn vị trí đích"): bấm 1 điểm đích, máy tự tìm đường vòi né rào, nhà, qua cổng
      if (dangVe.xe != null && !e.originalEvent.shiftKey) {
        const R = DD ? (duongQuaCong(dangVe.diem[0], p) || [dangVe.diem[0], p]) : [dangVe.diem[0], p];
        dangVe.diem = R.slice(); ketThucVe(true);
        const tu = S.tuyen[S.tuyen.length - 1]; if (tu) nhac(`Đã kéo vòi tới điểm đích: ${fmt(dai(tu.diem), 0)} m ≈ ${T.soCuon(dai(tu.diem), H.he_so_tuyen.gia_tri)} cuộn (giữ Shift để bấm từng điểm như cũ).`, 5000);
        return;
      }
      else dangVe.diem.push(p);
      veLaiNetTamDangVe();
      capNhatDaiCheDo();
      nhac(`Tuyến đang kéo: ${fmt(dai(dangVe.diem), 0)} m ≈ ${T.soCuon(dai(dangVe.diem), H.he_so_tuyen.gia_tri)} cuộn. Bấm ✓ Hoàn thành hoặc Enter để xong.`);
      return;
    }
    datMon(cheDo, p);
  });
  map.on("dblclick", () => { if (cheDo === "voi" || cheDo === "rao" || cheDo === "mat_nuoc" || cheDo === "chay_vung" || cheDo === "duong_bang" || cheDo === "duong_tay") ketThucVe(true); });
  // 0422u: Kéo khung chữ nhật nét đứt (marquee / box-select) khi cheDo === "chon_nhieu"
  (() => {
    const mapEl = map.getContainer();
    let keoCN = null, hopCN = null;
    const xoaHop = () => { if (hopCN) { hopCN.remove(); hopCN = null; } };
    mapEl.addEventListener("mousedown", e => {
      if (cheDo !== "chon_nhieu" || e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest("#ben, #the, #lop, #menu, #menu-cc, #bay, #hoi, #cum-map-nav, #cot-phai, #ban-do-con, .chon-nhieu-tay-keo")) return;
      const r = mapEl.getBoundingClientRect();
      keoCN = { x0: e.clientX - r.left, y0: e.clientY - r.top, x1: e.clientX - r.left, y1: e.clientY - r.top, shift: !!e.shiftKey };
      xoaHop();
      hopCN = document.createElement("div");
      hopCN.id = "khung-chon-nhieu";
      hopCN.style.left = keoCN.x0 + "px"; hopCN.style.top = keoCN.y0 + "px";
      hopCN.style.width = "0px"; hopCN.style.height = "0px";
      mapEl.appendChild(hopCN);
    });
    window.addEventListener("mousemove", e => {
      if (!keoCN || !hopCN) return;
      const r = mapEl.getBoundingClientRect();
      keoCN.x1 = Math.max(0, Math.min(r.width, e.clientX - r.left));
      keoCN.y1 = Math.max(0, Math.min(r.height, e.clientY - r.top));
      const lx = Math.min(keoCN.x0, keoCN.x1), ty = Math.min(keoCN.y0, keoCN.y1);
      hopCN.style.left = lx + "px"; hopCN.style.top = ty + "px";
      hopCN.style.width = Math.abs(keoCN.x1 - keoCN.x0) + "px";
      hopCN.style.height = Math.abs(keoCN.y1 - keoCN.y0) + "px";
    });
    window.addEventListener("mouseup", () => {
      if (!keoCN) return;
      const k = keoCN; keoCN = null; xoaHop();
      if (Math.hypot(k.x1 - k.x0, k.y1 - k.y0) < 6) return;
      const lx = Math.min(k.x0, k.x1), rx = Math.max(k.x0, k.x1);
      const ty = Math.min(k.y0, k.y1), by = Math.max(k.y0, k.y1);
      const pNW = map.containerPointToLatLng(L.point(lx, ty));
      const pSE = map.containerPointToLatLng(L.point(rx, by));
      const bb = L.latLngBounds(pNW, pSE);
      const moi = [];
      tatCaDoiTuongChonDuoc().forEach(it => {
        const pts = diemCuaDoiTuong(it.loai, it.obj);
        const trung = pts.some(pt => bb.contains(L.latLng(pt[0], pt[1]))) || (() => {
          const tm = tamCuaDoiTuong(it.loai, it.obj);
          return !!(tm && bb.contains(L.latLng(tm[0], tm[1])));
        })();
        if (trung) moi.push({ loai: it.loai, id: it.id });
      });
      if (k.shift) {
        moi.forEach(it => { if (!laTrongChonNhieu(it.loai, it.id)) chonNhieu.push(it); });
      } else {
        chonNhieu = moi;
      }
      S.chon = null; anThe = false;
      ve();
    });
  })();

  let henNhac = null;
  // 04/12 (ní): tắt hẳn popup thông báo nổi #nhac cho sạch bản đồ
  // 0427cl12 (ní 10/12: "bấm không được thì phải có cảnh báo"): vẫn tắt thông báo thường, CHỈ hiện câu cảnh báo (mở đầu ⚠ / ❌) — lý do vì sao không làm được
  function nhac(s, ms) {
    const el = $("#nhac"); clearTimeout(henNhac);
    if (!el) return;
    const chu = String(s == null ? "" : s).trim();
    if (!/^(⚠|❌)/.test(chu)) { el.textContent = ""; el.classList.remove("canh-bao"); return; }
    el.textContent = chu; el.classList.add("canh-bao");
    henNhac = setTimeout(() => { el.textContent = ""; el.classList.remove("canh-bao"); }, Math.max(3500, +ms || 0) + 1500);
  }

  // ---------------- nút lớp (cạnh phải bản đồ — JOB-SUA-13 Đợt 4: thu gọn 13 → 4 nút + popover 2 cột có chữ) ----------------
  // ---------------- tìm, quét, tệp ----------------
  function chuanHoaKetQuaDiaChi(items, nguon) {
    if (nguon === "photon") {
      return (items || []).map(f => {
        const p = f.properties || {};
        const ten = p.name || p.street || "";
        const phu = [p.street !== ten ? p.street : "", p.district || p.county || "", p.city || p.state || "", p.country || ""].filter(Boolean).join(", ");
        return { ten: ten || phu || "Vị trí", phu, label: [ten, phu].filter(Boolean).join(", "), lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] };
      });
    }
    return (items || []).map(x => {
      const parts = String(x.display_name || "").split(",").map(s => s.trim());
      return { ten: parts[0] || "Vị trí", phu: parts.slice(1, 4).join(", "), label: parts.slice(0, 4).join(", "), lat: +x.lat, lng: +x.lon };
    });
  }
  let timAbort = null, henTimGoiY = null, lanTim = 0;
  const dsGoiYLuu = new WeakMap();
  // 0427cl6: Esri trước (có số nhà, nhanh; Photon hay quá giờ, Nominatim bị chặn) — gợi ý dùng suggest, bấm chọn mới hỏi toạ độ
  const ESRI_GEO = "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/";
  const layVoiHan = (url, sig, ms) => { const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), ms); const huy = () => ac.abort(); if (sig) sig.addEventListener("abort", huy); return fetch(url, { signal: ac.signal }).finally(() => { clearTimeout(tm); if (sig) sig.removeEventListener("abort", huy); }); };
  async function toaDoEsri(it, sig) {
    if (isFinite(it.lat) && isFinite(it.lng)) return it;
    const c = map.getCenter();
    const r = await layVoiHan(`${ESRI_GEO}findAddressCandidates?f=json&countryCode=VNM&maxLocations=1&location=${c.lng.toFixed(4)},${c.lat.toFixed(4)}&SingleLine=${encodeURIComponent(it.label)}${it.magicKey ? "&magicKey=" + encodeURIComponent(it.magicKey) : ""}`, sig, 8000);
    const k = r.ok ? ((await r.json()).candidates || [])[0] : null;
    if (!k || !k.location) return null;
    return Object.assign({}, it, { lat: k.location.y, lng: k.location.x });
  }
  async function taiGoiYDiaChi(q) {
    if (timAbort) timAbort.abort();
    timAbort = new AbortController();
    const sig = timAbort.signal, c = map.getCenter();
    try {
      const r = await layVoiHan(`${ESRI_GEO}suggest?f=json&countryCode=VNM&maxSuggestions=6&location=${c.lng.toFixed(4)},${c.lat.toFixed(4)}&text=${encodeURIComponent(q)}`, sig, 7000);
      if (r.ok) {
        const ds = ((await r.json()).suggestions || []).filter(s => !s.isCollection).map(s => {
          const parts = String(s.text || "").replace(/,\s*VNM$/, "").split(",").map(x => x.trim()).filter(Boolean);
          return { ten: parts[0] || "Vị trí", phu: parts.slice(1).join(", "), label: String(s.text || "").replace(/,\s*VNM$/, ""), magicKey: s.magicKey, lat: NaN, lng: NaN };
        });
        if (ds.length) return ds;
      }
    } catch (err) { if (sig.aborted) throw err; }
    try { // dự phòng: Photon rồi Nominatim
      const r = await layVoiHan(`https://photon.komoot.io/api/?limit=6&lat=${c.lat.toFixed(4)}&lon=${c.lng.toFixed(4)}&q=${encodeURIComponent(q)}`, sig, 6000);
      if (r.ok) { const ds = chuanHoaKetQuaDiaChi((await r.json()).features, "photon"); if (ds.length) return ds; }
    } catch (err) { if (sig.aborted) throw err; }
    const r2 = await layVoiHan(`https://nominatim.openstreetmap.org/search?format=json&limit=6&countrycodes=vn&q=${encodeURIComponent(q)}`, sig, 6000);
    return r2.ok ? chuanHoaKetQuaDiaChi(await r2.json(), "nominatim") : [];
  }
  // 0427cl6: báo trạng thái ngay trong ô gợi ý (nhac() đã tắt) — đang tìm / không thấy / mất mạng
  function baoGoiY(boxEl, loai, chu) {
    if (!boxEl) return;
    dsGoiYLuu.set(boxEl, []);
    boxEl.innerHTML = `<div class="goi-y-bao ${loai}">${loai === "dang" ? '<span class="vong-quay"></span>' : ""}${esc(chu)}</div>`;
    boxEl.hidden = false;
  }
  function hienGoiY(boxEl, ds) {
    if (!boxEl) return;
    dsGoiYLuu.set(boxEl, ds || []);
    if (!ds || !ds.length) { boxEl.innerHTML = ""; boxEl.hidden = true; return; }
    boxEl.innerHTML = ds.map((it, i) => `<button type="button" class="muc-goi-y" data-idx="${i}"><b>${esc(it.ten)}</b>${it.phu ? `<small>${esc(it.phu)}</small>` : ""}</button>`).join("");
    boxEl.hidden = false;
  }
  async function chonKetQuaDiaChi(it, inputEl, boxEl, tuBuoc1) {
    if (!it) return false;
    if (!isFinite(it.lat) || !isFinite(it.lng)) { // gợi ý Esri: hỏi toạ độ khi bấm
      if (inputEl) inputEl.value = it.label || it.ten;
      baoGoiY(boxEl, "dang", "Đang tìm vị trí…");
      try { it = await toaDoEsri(it); } catch (err) { it = null; }
      if (!it) { baoGoiY(boxEl, "loi", "Không lấy được vị trí (mất mạng?). Thử lại."); return false; }
    }
    datKetQuaDiaChi(it, inputEl, boxEl, tuBuoc1);
    return true;
  }
  function datKetQuaDiaChi(it, inputEl, boxEl, tuBuoc1) {
    if (!it || !isFinite(it.lat) || !isFinite(it.lng)) return;
    diaChiTim = it.ten || it.label || "";
    if (inputEl) inputEl.value = diaChiTim;
    if (boxEl) { boxEl.innerHTML = ""; boxEl.hidden = true; }
    S.anh_vung = null; anhNetHienTai = null;
    if (S.vung && S.vung.cat) { S.vung.cat = false; S.lop.nen_map = true; khoaVung(); capNhatNenBanDo(); veLopNet(); veLop(); veVung(); }
    else if (S.lop.nen_map === false) { S.lop.nen_map = true; capNhatNenBanDo(); veLopNet(); veLop(); }
    map.setView([it.lat, it.lng], 19);
    nhac((it.label || it.ten) + (tuBuoc1 ? " · Kéo khung để chọn vùng cắt." : ""), 5000);
    if (tuBuoc1 && !(S.vung && S.vung.cat)) batDauCat();
  }
  function ganTimGoiY(inputEl, boxEl, tuBuoc1, truocKhiChon) {
    if (!inputEl || !boxEl || inputEl.dataset.ganGoiY) return;
    // 0427cl8: ô ở màn mở đầu cần đóng màn + sang bước 1 trước khi bay tới chỗ chọn (truocKhiChon); ô khác thì giữ nguyên
    const chonKetQuaDiaChi_ = (it, i, bx, t1) => { if (truocKhiChon) { truocKhiChon(); bx = $("#b-tim-goi-y") || bx; i = $("#b-tim") || i; } return chonKetQuaDiaChi(it, i, bx, t1); };
    inputEl.dataset.ganGoiY = "1";
    let chonIdx = -1;
    inputEl.addEventListener("input", () => {
      const q = inputEl.value.trim(); chonIdx = -1;
      if (inputEl.id === "b-tim") diaChiTim = inputEl.value;
      clearTimeout(henTimGoiY);
      if (q.length < 2) { ++lanTim; hienGoiY(boxEl, []); return; }
      baoGoiY(boxEl, "dang", "Đang tìm…");
      const lan = ++lanTim;
      henTimGoiY = setTimeout(async () => {
        try {
          const ds = await taiGoiYDiaChi(q);
          if (lan !== lanTim || inputEl.value.trim() !== q) return;
          if (ds.length) hienGoiY(boxEl, ds);
          else baoGoiY(boxEl, "loi", "Không thấy địa chỉ này. Gõ thêm tên phường/thành phố.");
        } catch (err) {
          if (lan === lanTim && inputEl.value.trim() === q) baoGoiY(boxEl, "loi", "Chưa tìm được (mất mạng?). Gõ lại hoặc thử sau.");
        }
      }, 280);
    });
    inputEl.addEventListener("keydown", e => {
      const mucs = Array.from(boxEl.querySelectorAll(".muc-goi-y"));
      if (e.key === "ArrowDown" && mucs.length) { e.preventDefault(); chonIdx = (chonIdx + 1) % mucs.length; mucs.forEach((m, i) => m.classList.toggle("dang", i === chonIdx)); return; }
      if (e.key === "ArrowUp" && mucs.length) { e.preventDefault(); chonIdx = (chonIdx - 1 + mucs.length) % mucs.length; mucs.forEach((m, i) => m.classList.toggle("dang", i === chonIdx)); return; }
      if (e.key === "Escape") { boxEl.hidden = true; return; }
      if (e.key === "Enter") {
        e.preventDefault();
        const ds = dsGoiYLuu.get(boxEl) || [];
        if (chonIdx >= 0 && ds[chonIdx]) return chonKetQuaDiaChi_(ds[chonIdx], inputEl, boxEl, tuBuoc1);
        if (ds.length && !boxEl.hidden) return chonKetQuaDiaChi_(ds[0], inputEl, boxEl, tuBuoc1);
        clearTimeout(henTimGoiY); ++lanTim;
        const qEnter = inputEl.value.trim(); if (!qEnter) return;
        if (truocKhiChon) { truocKhiChon(); if ($("#b-tim")) $("#b-tim").value = qEnter; boxEl.hidden = true; }
        timDiaChi(qEnter, truocKhiChon ? $("#b-tim-goi-y") : boxEl).then(ok => { if (ok && tuBuoc1 && !(S.vung && S.vung.cat)) batDauCat(); });
      }
    });
    boxEl.addEventListener("mousedown", e => {
      const b = e.target.closest(".muc-goi-y"); if (!b) return;
      e.preventDefault();
      const ds = dsGoiYLuu.get(boxEl) || [];
      chonKetQuaDiaChi_(ds[+b.dataset.idx], inputEl, boxEl, tuBuoc1);
    });
  }
  document.addEventListener("click", e => {
    if (!e.target.closest(".hop-tim")) { const b = $("#b-tim-goi-y"); if (b) b.hidden = true; }
    if (!e.target.closest("#menu-tep")) { const b = $("#o-tim-goi-y"); if (b) b.hidden = true; }
    if (!e.target.closest(".mmd-tim-hang")) { const b = $("#mmd-goi-y"); if (b) b.hidden = true; }
  });
  async function timDiaChi(q, boxEl) {
    q = (q || "").trim(); if (!q) return false;
    if (!boxEl) boxEl = $("#b-tim-goi-y") || $("#o-tim-goi-y");
    baoGoiY(boxEl, "dang", "Đang tìm…");
    try {
      const ds = await taiGoiYDiaChi(q);
      if (!ds.length) { baoGoiY(boxEl, "loi", "Không thấy địa chỉ này. Gõ thêm tên phường/thành phố."); return false; }
      return await chonKetQuaDiaChi(ds[0], null, boxEl, false);
    } catch (err) { baoGoiY(boxEl, "loi", "Chưa tìm được (mất mạng?). Gõ lại hoặc thử sau."); return false; }
  }
  ganTimGoiY($("#o-tim"), $("#o-tim-goi-y"), false);
  async function quet() {
    if (!S.vung) { nhac("Bấm vào bản đồ để chọn vùng trước.", 3000); return false; }
    // quét rộng hơn vùng để có đường cho xe chạy vào (tối thiểu 380 m quanh tâm vùng)
    const tam = [(S.vung.b[0] + S.vung.b[2]) / 2, (S.vung.b[1] + S.vung.b[3]) / 2], r = Math.max(380, Math.min(600, S.co_vung));
    const n = diem(tam[0], tam[1], r, 0)[0], s = diem(tam[0], tam[1], r, 180)[0], e = diem(tam[0], tam[1], r, 90)[1], w = diem(tam[0], tam[1], r, 270)[1];
    const bb = [s, w, n, e].map(v => v.toFixed(6)).join(",");
    const vb = S.vung.b.map(v => v.toFixed(6)).join(",");
    // 0418d: Tách quét ĐƯỜNG (Overpass nhẹ, bỏ way["building"] nặng -> giảm 70% tải, đua song song 3 mirror ai nhanh hơn lấy luôn)
    // chạy ĐỒNG THỜI với quét NHÀ Google+Microsoft (VIDA PMTiles < 1 giây) -> luôn có đủ cả Màu đường lẫn Viền nhà!
    // 0419a (JOB-SUA-22 Đợt 1): Quét đủ mặt nước (natural=water way+relation, riverbank, reservoir/basin, waterway dạng đường river/canal/stream/ditch, coastline) và đường (kèm cầu bridge=yes)
    const q = `[out:json][timeout:18][maxsize:8388608][bbox:${bb}];(way["highway"];way["barrier"~"wall|fence"];way["natural"="water"];relation["natural"="water"];way["waterway"~"riverbank|river|canal|stream|ditch"];way["landuse"~"reservoir|basin"];way["natural"="coastline"];);out geom qt;`;
    nhac("Đang quét đường (OSM) & nhà (Google+Microsoft)…");
    const mirs = ["https://overpass.private.coffee/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass-api.de/api/interpreter"];
    const tai1Mirror = u => new Promise((res, rej) => {
      const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
      const tm = ac ? setTimeout(() => ac.abort(), 18000) : null;
      fetch(u, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(q), signal: ac ? ac.signal : undefined })
        .then(rr => {
          if (!rr.ok) throw new Error("HTTP " + rr.status);
          const ct = (rr.headers.get("content-type") || "").toLowerCase();
          if (ct.includes("html")) throw new Error("HTML error");
          return rr.json();
        })
        .then(parsed => {
          if (tm) clearTimeout(tm);
          if (parsed && Array.isArray(parsed.elements) && parsed.elements.some(e => e.tags && e.tags.highway)) res(parsed);
          else rej(new Error("Empty ways"));
        })
        .catch(err => { if (tm) clearTimeout(tm); rej(err); });
    });
    const duaOverpass = () => new Promise(res => {
      let xong = false, loi = 0;
      mirs.forEach(u => tai1Mirror(u).then(d => { if (!xong) { xong = true; res(d); } }).catch(() => { if (++loi >= mirs.length && !xong) res(null); }));
    });
    const [j, nhaAI] = await Promise.all([
      duaOverpass(),
      (window.AppModules && window.AppModules.layNhaOpenBuildings) ? window.AppModules.layNhaOpenBuildings([s, w, n, e]) : Promise.resolve([])
    ]);
    if (!j) {
      if (nhaAI.length) {
        S.quet = { nha: nhaAI, duong: [], nuoc: [], rao_osm: [], khuon_vien: [], tru: [], ways: [], nguon_nha: "Google+Microsoft" };
        G = null; veNen(); capNhatNenPC08(); bayXe(); doi();
        nhac(`Overpass bận nên chưa lấy được đường, đã lấy ${nhaAI.length} khối nhà (Google+Microsoft). Bấm 🔄 Quét lại sau vài giây.`, 5500);
        return true;
      }
      nhac("⚠ Quét OSM không được (máy chủ bận hoặc mất mạng). Sơ đồ vẫn có nền đường phố & bóng nhà vệ tinh tự động.", 5500);
      capNhatNenPC08(); return false;
    }
    const g = el => el.geometry.map(p => [p.lat, p.lon]);
    const way = j.elements.filter(x => x.type === "way" && x.tags && Array.isArray(x.geometry) && x.geometry.length >= 2);
    const rel = j.elements.filter(x => x.type === "relation" && x.tags);
    const nhaOSM = nhaAI.length ? nhaAI : way.filter(x => x.tags.building).map(g);
    const nguonNha = nhaAI.length ? "Google+Microsoft" : "OSM";
    // 0423b: Tách đa giác mặt nước thật với đường tim sông (waterway); chỉ tạo dải nước từ đường tim khi CHƯA có đa giác mặt nước phủ sẵn (hết lỗi 2 đường sông chồng nhau!)
    const nuocDaGiac = [], nuocDuongLine = [];
    way.forEach(x => {
      const t = x.tags, pts = g(x);
      const laDaGiac = pts.length >= 3 && Math.abs(pts[0][0] - pts[pts.length - 1][0]) < 1e-6 && Math.abs(pts[0][1] - pts[pts.length - 1][1]) < 1e-6;
      if (t.natural === "water" || t.waterway === "riverbank" || t.landuse === "reservoir" || t.landuse === "basin") {
        if (pts.length >= 3) nuocDaGiac.push(pts);
      } else if (t.natural === "coastline") {
        // 0419c (Claude soát Đợt 1): Khép đường bờ biển với khung vùng làm việc (vungBienTuBoBien) để cả mặt biển đều là nước, xuồng chạy ra biển được
        const bienPoly = (DD && DD.vungBienTuBoBien) ? DD.vungBienTuBoBien(pts, b) : daiNuocTuDuong(pts, RONG_NUOC_MAC_DINH.coastline, true);
        if (bienPoly && bienPoly.length >= 3) nuocDaGiac.push(bienPoly);
      } else if (t.waterway && /^(river|canal|stream|ditch)$/.test(t.waterway)) {
        if (laDaGiac) nuocDaGiac.push(pts);
        else nuocDuongLine.push({ pts, wTag: parseFloat(t.width), loai: t.waterway });
      }
    });
    rel.filter(x => x.tags.natural === "water").forEach(r => { ghepVongRelation(r.members).forEach(poly => nuocDaGiac.push(poly)); });
    const nuocOSM = nuocDaGiac.slice();
    nuocDuongLine.forEach(item => {
      const daCoPoly = DD && DD.trongDaGiac && nuocDaGiac.length && item.pts.filter(pt => nuocDaGiac.some(poly => DD.trongDaGiac(pt, poly))).length / item.pts.length >= 0.5;
      if (daCoPoly) return;
      const wM = (isFinite(item.wTag) && item.wTag >= 0.5 && item.wTag <= 500) ? item.wTag : (RONG_NUOC_MAC_DINH[item.loai] || 6);
      const daiW = daiNuocTuDuong(item.pts, wM, false);
      if (daiW && daiW.length >= 3) nuocOSM.push(daiW);
    });
    const waysOSM = way.filter(x => x.tags.highway).map(x => ({ id: x.id, tags: x.tags, nodes: x.nodes, geometry: x.geometry.map(p => ({ lat: p.lat, lon: p.lon })) }));
    const cauOSM = waysOSM.filter(w => w.tags.bridge && w.tags.bridge !== "no").map(w => ({
      diem: w.geometry.map(p => [p.lat, p.lon]),
      rong_m: parseFloat(w.tags.width) || ((w.tags.highway === "footway" || w.tags.highway === "path") ? 3 : 8),
    }));
    S.quet = {
      nha: nhaOSM, duong: [], nuoc: nuocOSM, cau: cauOSM,
      rao_osm: way.filter(x => x.tags.barrier && /wall|fence/.test(x.tags.barrier)).map(g),
      khuon_vien: way.filter(x => !x.tags.building && (x.tags.amenity || x.tags.landuse || x.tags.leisure) && x.tags.landuse !== "reservoir" && x.tags.landuse !== "basin").map(g),
      tru: [], nguon_nha: nguonNha,
      ways: waysOSM,
    };
    if (S.vung && S.vung.cat) { S.lop.nen_map = false; capNhatNenBanDo(); veLop(); veLopNet(); veVung(); }
    // 01/12: Tự động dựng rào khuôn viên & mở cổng theo OSM nếu chưa có rào (giảm thao tác chuột)
    if (false && !(S.rao || []).length && S.quet) { // 04/12 (ní: "tự vẽ rào luôn mới đau"): cắt vùng KHÔNG tự dựng rào (OSM hay ra cả khu dân cư) — rào ní tự vẽ
      const dsKV = [].concat(S.quet.rao_osm || [], S.quet.khuon_vien || []).filter(poly => poly.length >= 3);
      if (dsKV.length) {
        const kv = dsKV[0];
        S.rao.push({ id: dem++, diem: kv.slice(), kin: true });
        if (false) { // 04/12 (ní: "cắt vùng mà tự nhiên để cổng vào"): cắt vùng chỉ là chọn vùng — không tự đặt cổng
          const cua = goiYCuaVao(), pRef = cua[0] || [(S.vung.b[0] + S.vung.b[2]) / 2, (S.vung.b[1] + S.vung.b[3]) / 2];
          const pGan = kv.slice().sort((a, b) => kc(a, pRef) - kc(b, pRef))[0];
          const cObj = { id: dem++, ten: "Cổng chính", lat: pGan[0], lng: pGan[1], rong: H_CONG };
          snapCongLenRao(cObj); S.cong.push(cObj);
        }
      }
    }
    G = null; veNen(); bayXe(); doi();
    nhac(`Đã lấy ${S.quet.nha.length} nhà (${nguonNha}) và ${S.quet.ways.length} đường.`, 5500);
    return true;
  }
  $("#nut-tep").onclick = () => { const m = $("#menu-tep"); m.hidden = !m.hidden; if (!m.hidden && $("#o-ten-pa")) $("#o-ten-pa").value = S.ten_pa || ""; };
  if ($("#nut-sua-vung")) $("#nut-sua-vung").onclick = () => { $("#menu-tep").hidden = true; S.ben_gon = false; sangBuoc(1); };
  // 0417e (ní): bỏ nút "Xem chỗ này trên GTEL". Đầu menu Tệp: tên phương án (S.ten_pa) + giờ tự lưu.
  const oTenPa = $("#o-ten-pa");
  // 0419j (ní): nút Tệp là vòng tròn kiểu tài khoản — chữ tắt tên phương án (chưa đặt tên thì "PA")
  const capNhatAvatar = () => {
    const ten = (S.ten_pa || "").trim(), tu = ten.split(/\s+/).filter(Boolean);
    const tat = tu.length ? (tu.length > 1 ? tu[0][0] + tu[tu.length - 1][0] : tu[0].slice(0, 2)).toUpperCase() : "PA";
    ["#tep-avatar", "#tep-avatar-lon"].forEach(k => { const e = $(k); if (e && e.tagName !== "IMG") e.textContent = tat; });
    const nt = $("#nut-tep"); if (nt) nt.title = (ten ? ten + " — " : "") + "Phương án: tên, tìm địa chỉ, sửa vùng, lưu, mở, làm mới";
  };
  capNhatAvatar();
  if (oTenPa) oTenPa.oninput = () => { S.ten_pa = oTenPa.value.trim(); capNhatAvatar(); luuTam(); };
  if ($("#nut-xuat-pc08")) $("#nut-xuat-pc08").onclick = () => {
    const mt = $("#menu-tep"); if (mt) mt.hidden = true;
    const mx = $("#menu-xuat-chung"); if (mx) mx.hidden = true;
    const nx = $("#nut-xuat-chung"); if (nx) nx.classList.remove("dang");
    if (_xuatPC08) _xuatPC08.batDauChonVienXuat();
  };
  $("#nut-luu").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }));
    a.download = "phuong_an_" + new Date().toISOString().slice(0, 10) + ".json"; a.click();
  };
  $("#o-mo").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { napTrangThai(JSON.parse(await f.text())); datDem(); G = null; map.setView(S.ban_do.tam, S.ban_do.zoom); capNhatManMoDau(false); khoiDong(); }
    catch (err) { nhac("⚠ File không đọc được.", 4000); }
  };
  $("#nut-moi").onclick = () => { if (confirm("Xóa hết phương án đang vẽ?")) { const bd = S.ban_do; S = MAC_DINH(); S.ban_do = bd; G = null; $("#menu-tep").hidden = true; khoiDong(); capNhatManMoDau(true); } };

  // JOB-SUA-17 (Phương án A SUA-15): Màn mở đầu cắt vùng 1 lần (chỉ hiện khi phương án trống chưa cắt vùng)
  function capNhatManMoDau(ep) {
    const el = $("#man-mo-dau"); if (!el) return;
    const daCoDuLieu = !!(S.vung || S.chay || S.xe.length || (S.thiet_bi && S.thiet_bi.length) || (S.cong && S.cong.length));
    const hien = ep === true ? true : (ep === false ? false : !daCoDuLieu);
    el.hidden = !hien;
    if (!hien && daCoDuLieu && S.buoc === 1) S.buoc = 2;
    capNhatTrangThaiCatVung();
  }
  if ($("#mmd-dong")) $("#mmd-dong").onclick = () => { capNhatManMoDau(false); sangBuoc(2); };
  if ($("#mmd-bo-qua")) $("#mmd-bo-qua").onclick = () => { capNhatManMoDau(false); sangBuoc(2); };
  if ($("#mmd-mo")) $("#mmd-mo").onclick = () => { $("#o-mo").click(); };
  if ($("#mmd-cat")) $("#mmd-cat").onclick = () => { capNhatManMoDau(false); S.ben_gon = false; sangBuoc(1); const bCat = $("#b-cat-vung"); if (bCat) bCat.click(); };
  // 0427cl8: ô tìm màn mở đầu có gợi ý như ô bước 1 (Anti SUA-30 vấp: gõ xong không thấy danh sách)
  ganTimGoiY($("#mmd-tim"), $("#mmd-goi-y"), true, () => { const bx = $("#mmd-goi-y"); if (bx) bx.hidden = true; capNhatManMoDau(false); if (S.buoc !== 1) sangBuoc(1); });
  // Hoàn tác / làm lại: chụp trạng thái mỗi lần đổi (bỏ phần chỉ để xem: phút, món chọn, thẻ đang mở, bản đồ)
  function ghiLichSu() {
    const c = chup(); if (c === lichSu.hien) return;
    if (lichSu.hien != null) { lichSu.truoc.push(lichSu.hien); if (lichSu.truoc.length > 60) lichSu.truoc.shift(); lichSu.sau = []; }
    lichSu.hien = c;
  }
  function hoanTac(d) {
    if (document.body.classList.contains("dang-giao-viec")) thoatCheDoGiaoViec();
    const tu = d < 0 ? lichSu.truoc : lichSu.sau, ve_ = d < 0 ? lichSu.sau : lichSu.truoc;
    if (!tu.length) return nhac(d < 0 ? "Không còn gì để hoàn tác." : "Không còn gì để làm lại.", 2000);
    ve_.push(lichSu.hien); lichSu.hien = tu.pop();
    const giu = {}; BO_QUA.forEach(k => { giu[k] = S[k]; });
    napTrangThai(Object.assign(JSON.parse(lichSu.hien), giu));
    datDem(); KQ = tinhTatCa(); veNen(); veVung(); ve(); luuTam();
    nhac(d < 0 ? "Đã hoàn tác." : "Đã làm lại.", 1500);
  }
  function doi() { ve(); ghiLichSu(); veMenuCC(); if (DEBUG_MO_COI) { const mc = kiemMoCoi(); if (mc.length) console.warn("[kiemMoCoi]", mc); } }

  // ---- 03/12/2026 (người dùng: "bản đồ con… tỉ lệ 1/5 thì hợp lý; mất dòng chuột trái để di chuyển bản đồ, trả lại") ----
  // Bản đồ con góc dưới phải, rộng 1/5 khung bản đồ: ảnh vùng đã cắt, khung vàng = vùng chiến đấu, khung trắng = chỗ đang xem; bấm / kéo để tới.
  function khoiDong() {
    if (S.anh_vung && laUrlAnhAnToan(S.anh_vung.url) && S.anh_vung.b) {
      anhNetHienTai = { key: S.anh_vung.key, url: S.anh_vung.url, bounds: [[S.anh_vung.b[0], S.anh_vung.b[1]], [S.anh_vung.b[2], S.anh_vung.b[3]]], cheDo: "Ảnh cắt vùng" };
      S.lop.net = true;
    } else anhNetHienTai = null;
    // 04/12 Claude: PA A không còn bước 4 soạn — file lưu đang ở bước 4 (đóng app lúc đang xem) thì mở lại ở Lực lượng, nếu không app kẹt: không mục nào sáng, bấm xe không mở thẻ, số liệu xem còn ở cột trái
    if (S.buoc === 4 && !document.body.classList.contains("xem")) S.buoc = 3;
    dongBoViecTuBanCu();
    khoaVung(); // 04/12 (ní: "làm mới thì zoom ra lại lock chỗ cũ"): phương án mới chưa cắt vùng thì gỡ khóa vùng cũ
    KQ = tinhTatCa(); capNhatNenBanDo(); veLop(); veLopNet(); veNen(); veVung(); capNhatManMoDau(); capNhatTomTatDau(); datCheDo("chon"); datT(S.t);
  }
  khoiDong(); ghiLichSu(); veMenuCC();
  const goiCanh = t => N ? N.goiCanh({ t: t == null ? S.t : t, S, KQ, D, keHoach: KQ && KQ.keHoach, cumXe: cumXe() }) : null;
  // Việc 3 (Bước 4): Kiểm tra vị trí đứng của người khi kéo chỉnh ở Bước 4 — báo Đúng / Sai theo 4 luật (giả định)
  function kiemViTriNguoi(id, p) {
    const sai = [];
    const ds = dsDam();
    const laLang = id < 100000 && (id % 100 === 3 || id % 100 === 4);
    const laChiHuy = id < 100000 && (id % 100 === 1);
    // Luật 1 (giả định): không đứng trong vòng an toàn lửa (< 6 m với lăng cầm tay, < S.cach_lua với chỉ huy/khác)
    if (ds.length) {
      const k0 = damGan(p), d0 = ds[k0], F = [d0.lat, d0.lng], dF = kc(p, F);
      const rMin = laLang ? 6 : Math.min(12, +S.cach_lua || 15);
      if (dF < rMin) sai.push(`đứng quá gần lửa (${fmt(dF, 1)} m < ${rMin} m, giả định)`);
      // Luật 3 (giả định): với người cầm lăng, không xa quá tầm phun lăng
      if (laLang && KQ && KQ.tuyen) {
        const xeId = Math.floor(id / 100), tu = KQ.tuyen.find(t => t.goc.xe === xeId);
        const Lchay = (buocT() && buocT().L) || 3;
        if (tu && dF - Lchay > tu.R) sai.push(`xa quá tầm lăng (${fmt(dF, 0)} m > tầm ${fmt(tu.R, 0)} m)`);
      }
      // Luật 4: đứng sau tường rào / nhà không nhìn thấy lửa
      const L_ = DD ? luoiDi() : null;
      if (L_ && DD.nhinThayLua && !DD.nhinThayLua(L_, p, F, nhaChuaDiem(F))) sai.push("đứng sau vật cản/tường rào, không thấy lửa");
    }
    // Luật 2 (giả định): không đứng chắn đường xe vào (cách đường xe < 2,5 m)
    const kcDoanP = (a, b, q) => {
      const ab = kc(a, b); if (ab < 0.1) return kc(a, q);
      const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1e-18)));
      return kc([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], q);
    };
    const chanXe = S.xe.some(x => Array.isArray(x.duong_xe) && x.duong_xe.some((pt, i, arr) => i > 0 && kcDoanP(arr[i - 1], pt, p) < 2.5));
    if (chanXe) sai.push("đứng chắn đường xe chạy vào (< 2,5 m, giả định)");
    void laChiHuy;
    return { hop_ly: sai.length === 0, ly_do: sai };
  }
  function hienBaoViTriDung(kq) {
    let el = $("#bao-vi-tri-dung");
    if (!el) { el = document.createElement("div"); el.id = "bao-vi-tri-dung"; $("#canh").appendChild(el); }
    el.className = kq.hop_ly ? "dung" : "sai";
    el.innerHTML = kq.hop_ly
      ? "✅ Vị trí đứng hợp lý (ngoài vòng an toàn, không chắn xe, trong tầm lăng, nhìn thấy lửa)."
      : "⚠ Vị trí đứng chưa hợp lý: " + kq.ly_do.join(" · ") + ".";
    el.hidden = false;
    clearTimeout(el._hen); el._hen = setTimeout(() => { el.hidden = true; }, 5500);
  }
  // Việc 4: Đường vào khi có sơ tán / vật cản chắn -> tính 2 phương án (Đợi xong vs Đi vòng) và hỏi người dùng chọn
  function phanTichDuongChan(x) {
    const XP = xpCua(x); if (!XP) return null;
    const vcChan = (S.vat_can || []).filter(v => v.loai === "dam_dong" || v.de_nguyen || v.xu_ly == null || v.xu_ly === "");
    if (!vcChan.length) return null;
    const pDich = [x.lat, x.lng];
    const g = doThi(), m = x.mau ? mauXe(x.mau) : null;
    const rXe = m ? m.rong_mm / 1000 : 2.5;
    // Đường thẳng/gốc không tính vật cản
    const dGoc = g ? T.duongXe({ g, tu: XP, den: pDich, rong_xe_m: rXe, w_chuan: H.duong_xe_cc_toi_thieu.gia_tri, le: H.le_hai_ben.gia_tri, cho_chat: true, w_tranh: H.w_tranh.gia_tri }) : { L: kc(XP, pDich), duong: [XP, pDich], khong_toi: false };
    const duongGoc = (!dGoc.khong_toi && dGoc.duong && dGoc.duong.length >= 2) ? dGoc.duong : [XP, pDich];
    const vcTrung = vcChan.find(v => duongGoc.some((pt, i, arr) => i > 0 && kc([(arr[i - 1][0] + pt[0]) / 2, (arr[i - 1][1] + pt[1]) / 2], [v.lat, v.lng]) <= 18 || kc(pt, [v.lat, v.lng]) <= 14));
    if (!vcTrung) return null;
    const ov = VAT_CAN[vcTrung.loai] || VAT_CAN.vat_lieu;
    const tDoi = +(ov.t || 2.0); // phút sơ tán / dọn xong — giả định
    const chanVC = vcChan.map(v => { const o_ = VAT_CAN[v.loai] || VAT_CAN.vat_lieu; return { p: [v.lat, v.lng], r: Math.max(4, Math.max(o_.d, o_.r) / 2 + 2) }; });
    const dVong = g ? T.duongXe({ g, tu: XP, den: pDich, rong_xe_m: rXe, w_chuan: H.duong_xe_cc_toi_thieu.gia_tri, le: H.le_hai_ben.gia_tri, cho_chat: true, chan_vc: chanVC, w_tranh: H.w_tranh.gia_tri }) : { khong_toi: true };
    const Lgoc = dGoc.L || dai(duongGoc);
    const coVong = !dVong.khong_toi && dVong.duong && dVong.duong.length >= 2;
    const themM = coVong ? Math.max(0, dVong.L - Lgoc) : Math.round(Lgoc * 0.45 + 40); // ước lượng đường vòng khi chưa quét lưới OSM — giả định
    const themPhut = Math.round(10 * (themM / 1000 / (H.toc_do_xe.gia_tri || 30) * 60)) / 10;
    const duongVong = coVong ? dVong.duong : [XP, diem(vcTrung.lat, vcTrung.lng, 18, huong(XP, pDich) + 90), pDich];
    return { ten: ov.ten, vc: vcTrung, t_doi: tDoi, them_m: themM, them_phut: themPhut, duong_goc: duongGoc, duong_vong: duongVong, co_vong_that: coVong };
  }
  function hoiDuongVaoBiChan(obj, loaiXe) {
    const dc = phanTichDuongChan(obj);
    if (!dc) return;
    obj._duong_chan = dc;
    let el = $("#canh-bao-truoc");
    if (!el) { el = document.createElement("div"); el.id = "canh-bao-truoc"; $("#canh").appendChild(el); L.DomEvent.disableClickPropagation(el); }
    const tenXe = loaiXe === "xe" ? `Xe ${S.xe.indexOf(obj) + 1}` : ((window.HinhVe && HinhVe.DM.xe[obj.ma] && HinhVe.DM.xe[obj.ma].ten) || obj.ma);
    el.innerHTML = `<h3>🚧 Đường vào của ${esc(tenXe)} bị ${esc(dc.ten.toLowerCase())} chặn</h3>`
      + `<p style="margin:0 0 8px;font-size:13px;color:#475569">Chọn cách xử lý cho ${esc(tenXe)} (lựa chọn sẽ được nhớ trên xe này):</p>`
      + `<button type="button" class="hoi-duong-opt" data-dv="doi"><b>⏳ Đợi sơ tán / dọn xong rồi vào</b><small>Dự kiến dọn/sơ tán xong sau <b>+${fmt(dc.t_doi, 1)} phút</b> (giả định) · đi đường ngắn nhất (${fmt(dai(dc.duong_goc), 0)} m)</small></button>`
      + `<button type="button" class="hoi-duong-opt" data-dv="vong"><b>↪ Đi đường vòng tránh chỗ chặn</b><small>Dài thêm <b>+${fmt(dc.them_m, 0)} m</b> · chậm thêm khoảng <b>+${fmt(dc.them_phut, 1)} phút</b>${dc.co_vong_that ? "" : " (ước lượng giả định)"}</small></button>`
      + `<p style="margin:8px 0 0;text-align:right"><button type="button" data-dv="dong">Để sau</button></p>`;
    el.hidden = false;
    el.onclick = ev => {
      const b = ev.target.closest("[data-dv]"); if (!b) return;
      el.hidden = true;
      if (b.dataset.dv === "dong") return;
      obj.chon_duong_vao = b.dataset.dv;
      if (b.dataset.dv === "doi") {
        // L3: Lưu riêng vào t_doi_duong, ghi đè không cộng dồn, KHÔNG khóa t_tay!
        obj.t_doi_duong = dc.t_doi; obj.loi = null;
        bayXe();
        nhac(`${tenXe}: chọn đợi sơ tán/dọn xong (+${fmt(dc.t_doi, 1)} phút, vào lúc phút ${fmt(obj.t_den)}).`, 5000);
      } else {
        obj.t_doi_duong = 0; obj.duong_xe = dc.duong_vong; obj.L_den = dai(dc.duong_vong); obj.loi = null;
        nhac(`${tenXe}: chọn đi đường vòng (+${fmt(dc.them_m, 0)} m, chậm +${fmt(dc.them_phut, 1)} phút).`, 5000);
      }
      doi();
    };
  }
  if (TK) {
    // 04/12 (ní): Bước 4 bấm vào bất kỳ người (NPC) nào -> hiện bảng xem người đó thuộc xe nào, đang làm gì và lịch từng phút
    function hienThongTinNguoiBuoc4(id) {
      const ng = canhCuoi && Array.isArray(canhCuoi.nguoi) ? canhCuoi.nguoi.find(m => m.id === id) : null;
      if (!ng) return false;
      const VAI_TEN = { chi_huy: "Chỉ huy", lai_xe: "Lái xe", so_1: "Số 1", so_2: "Số 2", so_3: "Số 3", so_4: "Số 4", trinh_sat: "Trinh sát", co_so: "PCCC cơ sở", y_te: "Y tế 115", csgt: "CSGT", dien_luc: "Điện lực", dan_phong: "Dân phòng", bien_phong: "Bộ đội Biên phòng", kiem_lam: "Kiểm lâm", canh_gioi: "Cảnh giới" };
      const tenVai = VAI_TEN[ng.vai] || ng.vai || ("Số " + (ng.so || ""));
      const tenXe = ng.ten_xe || (ng.xe > 0 ? "Xe " + (S.xe.findIndex(x => x.id === ng.xe) + 1 || ng.xe) : "Lực lượng tại chỗ");
      let lichHtml = "";
      if (id < 100000 && ng.xe > 0 && KQ && KQ.keHoach && KQ.keHoach[ng.xe]) {
        let dsL = (KQ.keHoach[ng.xe].lich || []).filter(e => e.nguoi === ng.so).sort((a, b) => a.tu_phut - b.tu_phut);
        // 0417j: lịch khớp với cảnh sau dập tắt — việc thường cắt tại mốc, việc cứu nạn / vật cản / cắt nguồn giữ nguyên, thêm việc thu dọn theo vai
        const tN = tDapTatNguoi(ng), moiDT = tN != null ? viecSauDapTat(Object.assign({}, ng, { dang_lam: "" })) : null;
        if (tN != null && moiDT && dsL.length) {
          let tBatDau = tN;
          dsL = dsL.map(e => {
            if (e.den_phut <= tN) return e;
            if (GIU_VIEC_SAU_DT.test(e.viec || "")) { tBatDau = Math.max(tBatDau, e.den_phut); return e; }
            return e.tu_phut < tN ? Object.assign({}, e, { den_phut: tN }) : null;
          }).filter(Boolean);
          dsL.push({ viec: moiDT, tu_phut: tBatDau, den_phut: 60, nguoi: ng.so });
        }
        if (dsL.length) {
          lichHtml = `<div style="margin-top:8px;max-height:170px;overflow:auto;border-top:1px solid #e2e8f0;padding-top:6px;font-size:12px">`
            + dsL.map(e => {
              const dang = S.t >= e.tu_phut - 1e-4 && S.t <= e.den_phut + 1e-4;
              const denStr = e.den_phut >= 59.5 ? "hết" : fmt(e.den_phut) + "'";
              return `<div data-nhay-t-ng="${e.tu_phut}" style="padding:3px 6px;border-radius:6px;cursor:pointer;display:flex;justify-content:space-between;gap:8px;${dang ? "background:#eff6ff;color:#1d4ed8;font-weight:600" : "color:#475569"}"><span>${esc(e.viec)}</span><span style="white-space:nowrap;opacity:.8">${fmt(e.tu_phut)}'–${denStr}</span></div>`;
            }).join("") + `</div>`;
        }
      }
      let el = document.getElementById("the-nguoi-b4");
      if (!el) {
        el = document.createElement("div"); el.id = "the-nguoi-b4";
        el.style.cssText = "position:absolute;right:12px;top:12px;z-index:1055;width:300px;background:#fff;color:#0f172a;border:1px solid #cfd6df;border-radius:8px;box-shadow:0 4px 12px rgba(15,23,42,.16);padding:12px 14px;font-size:13px;";
        ($("#vung-map") || document.body).appendChild(el);
      }
      const coXe = (id < 100000 && ng.xe > 0) || N.xeHoTroCuaNguoi(id) != null;
      const tbId = N.xeHoTroCuaNguoi(id);
      el.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px">`
        + `<b style="font-size:14px">🧑‍🚒 ${esc(tenXe)} · ${esc(tenVai)}</b>`
        + `<button type="button" data-dong-ng-b4 style="border:none;background:none;font-size:16px;cursor:pointer;color:#64748b">✕</button></div>`
        + `<div style="background:#f1f5f9;border:1px solid #e2e8f0;padding:6px 8px;border-radius:4px">`
        + `<div style="font-size:11px;color:#64748b">Phút ${fmt(S.t)} đang làm:</div>`
        + `<div style="font-weight:600;color:#0f172a">${esc(ng.dang_lam || "trực chiến")}</div></div>`
        + lichHtml
        + `<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">`
        + (coXe ? `<button type="button" data-mo-xe-ng style="flex:1;padding:5px 8px;border-radius:7px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;font-size:12px">🚒 Mở thẻ xe</button>` : "")
        + `<button type="button" data-bat-keo-ng style="flex:1;padding:5px 8px;border-radius:7px;border:1px solid #2563eb;background:${S.lop.keo_nguoi ? "#2563eb;color:#fff" : "#eff6ff;color:#1d4ed8"};cursor:pointer;font-size:12px">${S.lop.keo_nguoi ? "✓ Đang chỉnh chỗ" : "✋ Chỉnh chỗ đứng"}</button>`
        + `</div>`;
      el.hidden = false;
      if (S.chon) { S.chon = null; const theEl = $("#the"); if (theEl) theEl.hidden = true; }
      el.onclick = e => {
        if (e.target.closest("[data-dong-ng-b4]")) { el.hidden = true; return; }
        const jEl = e.target.closest("[data-nhay-t-ng]");
        if (jEl) { datT(+jEl.dataset.nhayTNg); hienThongTinNguoiBuoc4(id); return; }
        if (e.target.closest("[data-mo-xe-ng]")) {
          el.hidden = true;
          if (tbId != null) chonMon("tb", tbId, false, false, true);
          else { S.so_chon = ng.so; chonMon("xe", ng.xe, false, false, true); }
          return;
        }
        if (e.target.closest("[data-bat-keo-ng]")) {
          S.lop.keo_nguoi = !S.lop.keo_nguoi; ve();
          hienThongTinNguoiBuoc4(id);
          nhac(S.lop.keo_nguoi ? "✋ Kéo từng chiến sĩ trên bản đồ để chỉnh vị trí tại phút đang xem." : "Đã tắt chỉnh chỗ đứng người.", 3000);
        }
      };
      return true;
    }
    TK.on("chon", ({ loai, id }) => {
      if (S.buoc === 4 && (loai === "chay" || loai === "chay_them" || loai === "lua")) {
        hienTooltipViecBuoc4("chay", loai === "chay_them" ? id : 0, window.event);
        return;
      }
      if (S.buoc === 4 && loai === "nguoi") {
        if (hienThongTinNguoiBuoc4(id)) return;
      }
      const popNg = document.getElementById("the-nguoi-b4"); if (popNg) popNg.hidden = true;
      if (loai === "nguoi") { if (id >= 100000) chonMon("nguoi", id - 100000, false, false, S.buoc === 4); else { S.so_chon = id % 100; chonMon("xe", Math.floor(id / 100), false, false, S.buoc === 4); } }
      else chonMon(loai, id, false, false, S.buoc === 4); // 04/12 (ní: "1 cái thống nhất"): bấm xe ở Kết quả mở cùng thẻ chi tiết như bước 2–3, không bật bảng nút hành động riêng
    });
    TK.on("menu", ({ loai, id, x, y }) => {
      if (loai === "nguoi" && id < 100000) { moGiaoViec(Math.floor(id / 100), id % 100, { clientX: x, clientY: y }); return; }
      const l = loai === "nguoi" ? (id >= 100000 ? "nguoi" : "xe") : loai, i = loai === "nguoi" ? (id >= 100000 ? id - 100000 : Math.floor(id / 100)) : id;
      moMenu(l, i, { clientX: x, clientY: y });
    });
    TK.on("keo_nguoi", ({ id, lat, lng }) => {
      // S1: Lưu mốc vị trí theo thời gian S.t (mốc chỉ có hiệu lực từ phút S.t trở đi, trước phút S.t vẫn giữ chỗ cũ!)
      S.moc_vi_tri = S.moc_vi_tri || {};
      const key = String(id), tMoc = Math.round(S.t * 100) / 100;
      const ds = (S.moc_vi_tri[key] = S.moc_vi_tri[key] || []);
      // 0417g: đang đứng làm 1 việc -> dời chỗ đứng cho cả đoạn việc đó
      const doan = doanViecNguoi(key, S.t);
      if (doan) {
        const tr = Math.max(0.12, kc(doan.p, [lat, lng]) / 1.1 / 60); // 0418n: đi bộ tự nhiên ~1,1 m/s (bỏ trần 1 phút làm bay siêu tốc khi kéo xa)
        const cuD = ds.find(m => m.doan && S.t >= m.t - 1e-6 && (m.t_het == null || S.t <= m.t_het + 1e-6));
        if (cuD) { cuD.p = [lat, lng]; cuD.tr = tr; }
        else { ds.push({ t: doan.t0, t_het: doan.t1, p: [lat, lng], doan: true, tr }); ds.sort((a, b) => a.t - b.t); }
        doi();
        const kqD = kiemViTriNguoi(id, [lat, lng]); hienBaoViTriDung(kqD);
        nhac(kqD.hop_ly ? `✅ Dời chỗ đứng cả đoạn "${doan.viec || "việc"}" (phút ${fmt(doan.t0)}–${doan.t1 == null ? "hết" : fmt(doan.t1)}).` : "⚠ " + kqD.ly_do.join(" · "), 4500);
        return;
      }
      const cu = ds.find(m => Math.abs(m.t - tMoc) < 0.08);
      if (cu) cu.p = [lat, lng];
      else { ds.push({ t: tMoc, p: [lat, lng] }); ds.sort((a, b) => a.t - b.t); }
      doi();
      const kqDung = kiemViTriNguoi(id, [lat, lng]);
      hienBaoViTriDung(kqDung);
      nhac((kqDung.hop_ly ? `✅ Đã đặt mốc vị trí tại phút ${fmt(tMoc)} (chuột phải chấm cam trên dải giờ để xóa).` : "⚠ " + kqDung.ly_do.join(" · ")), 4500);
    });
  }
  window.__app = { thietBiLe: _tbLe, kiemLK: { datMon: (k, p) => datMon(k, p), xeLamDuocViec: (...a) => xeLamDuocViec(...a), xoaMon: (...a) => xoaMon(...a), NHIEM_VU_GOI_Y }, doiDH: _doiDH, thangPa, langBomNoi, nuocThangDo: t => nuocThang(t), bomNoiTrenNuoc, lichNguoiBomNoi, xeTuGanChoBomNoi, duongVoiNeXe, viTriBaChacHopLe, datLaiVoiTuDong, RONG_NUOC_MAC_DINH, daiNuocTuDuong, dsNuocHienHanh, dsCauHienHanh, bamMepNuoc, laXuong, duongNuoc, viTriXuongTai, noiVoiRaXuong, ketQuaChayLanThuyen, MOC_DAU_KB, tDapTat, doanViecNguoi, lichBinh, binhDaCam: () => (S.thiet_bi || []).filter(t => laBinhCC(t) && binhAnTren4(t)).map(t => t.id), TAC_DUNG_TB, tSanSangTB, vaoCheDoXem, thoatXem, capNhatManMoDau, capNhatTomTatDau, canh: () => canhCuoi, kiemMoCoi, vaoCheDoGiaoViec, thoatCheDoGiaoViec, banKinhCamVoiA, kiemVaDayChoDoXe, khungHinhXe, thongSoKhungXe, dsKhungTatCaXe, viecDangChon: () => viecDangChon, xuLyBamViec, tomTatViecBuoc4, hienTooltipViecBuoc4, tuNoiTru, loiTruocDienTap, viTriCoSo, nguoiCuuThieu, xeQuaGanLua, bamVatCan, kiemViTriNguoi, hienBaoViTriDung, hoiDuongVaoBiChan, phanTichDuongChan, thucHienGiaoViec, moChonViecBanDo, keoThaGiaoViec, moMenuTronViec, veMocViTri, dsViecCanXuLy, dsViecTheoXe, giaoViecChoXe, boViecCuaXe, tuGiaoViec, dongBoViecTuBanCu, xoaMon, hoanTac, S: () => S, KQ: () => KQ, duongBo, duongQuaCong, luoiDi, hongBom, map, viTriCuuNan, lichCuuNan, datMon, quet, themXe, sangBuoc, datVung, chonMon, moMenu, goiCanh, datT, chayDung, lamNetVung, catAnhVung, xacNhanCatVung, bayDoiHinh, goiYDoiHinh, hoiDoiHinh, hoiDuongBang, hoiBeRong, doThi, kiemLienThongDuongTay, doi, bayXe, hanhDongXe, datCheDo, xayDuLieuCapCut, tuGiaoVatCan, snapCongLenRao, nhaChuaDiem, catNguon, lichMangThietBi, capNhatNenBanDo, bayMauNhanh, khoaVung, veVung, veLopNet };
})();
