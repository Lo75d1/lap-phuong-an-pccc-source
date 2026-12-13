// Module Xuất Sơ đồ PC08 (NĐ 105/2025/NĐ-CP Phụ lục VIII) — tách riêng khỏi app.js (0426n, JOB-SUA-27)
// - Nền đường phố 100% vector nét CAD (nhà, đường theo cấp OSM, sông hồ, tên đường cỡ cố định 1 nhãn/đường không đè ký hiệu)
// - Nền vệ tinh ưu tiên S.anh_vung hoặc Esri z19→17 (không phóng >2x; nếu vượt thì làm mờ nhẹ 55% để nổi ký hiệu)
// - Chú giải nằm TRONG khung bản đồ, tự chọn góc trống nhất (0 che ký hiệu; không góc nào trống thì nới dải phải trong viền),
//   chỉ hiện ký hiệu & bước mũi tên thực có kèm số lượng (×N), phân nhóm chuẩn + khung tên góc dưới phải
// - Xuất PDF vector sắc nét (khổ A4/A3 ngang/dọc, không cần thư viện ngoài) + Tải PNG + In
(function (global) {
  global.AppModules = global.AppModules || {};

  const MAU_BUOC = ["#dc2626", "#2563eb", "#16a34a", "#d97706", "#7c3aed"];
  const TILE_SAT = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
  const TILE_OSM_FALLBACK = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  const TILE_HOT_FALLBACK = "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png";
  const SUBS = ["a", "b", "c"];
  const OVERPASS_MIRS = [
    "https://overpass.private.coffee/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass-api.de/api/interpreter"
  ];

  // Đua song song 3 máy chủ Overpass chỉ lấy đường (highway) cho đúng khung xuất, tối đa 8 giây
  function taiLaiDuongOverpass(b, timeoutMs = 8000) {
    const bb = [b[0], b[1], b[2], b[3]].map(v => (+v).toFixed(6)).join(",");
    const q = `[out:json][timeout:8][maxsize:4194304][bbox:${bb}];way["highway"];out geom qt;`;
    return new Promise(resolve => {
      let xong = false, loi = 0;
      const acs = [];
      const ketThuc = val => {
        if (xong) return;
        xong = true;
        clearTimeout(tmTong);
        acs.forEach(ac => { try { ac.abort(); } catch {} });
        resolve(val);
      };
      const tmTong = setTimeout(() => ketThuc(null), timeoutMs);
      OVERPASS_MIRS.forEach(u => {
        const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
        if (ac) acs.push(ac);
        fetch(u, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "data=" + encodeURIComponent(q),
          signal: ac ? ac.signal : undefined
        })
          .then(r => (r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))))
          .then(j => {
            const ways = (j && Array.isArray(j.elements) ? j.elements : [])
              .filter(el => el.type === "way" && Array.isArray(el.geometry) && el.geometry.length >= 2);
            if (ways.length) ketThuc(ways);
            else if (++loi >= OVERPASS_MIRS.length) ketThuc(null);
          })
          .catch(() => { if (++loi >= OVERPASS_MIRS.length) ketThuc(null); });
      });
    });
  }

  // Dự phòng khi Overpass hỏng/bận: ghép mảnh bản đồ đường phố mờ (35%, phóng không quá 2x) để không trống trơn
  async function ghepNenDuongPhoMo(b, W, H) {
    const cw = W, ch = H;
    const cv = document.createElement("canvas");
    cv.width = cw; cv.height = ch;
    const g = cv.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, cw, ch);

    let z = 18;
    for (let zz = 18; zz >= 13; zz--) {
      const dx = Math.abs(lng2wx(b[3], zz) - lng2wx(b[1], zz));
      const dy = Math.abs(lat2wy(b[0], zz) - lat2wy(b[2], zz));
      if (dx <= W * 1.5 && dy <= H * 1.5) { z = zz; break; }
    }
    const xMin = lng2wx(b[1], z), xMax = lng2wx(b[3], z);
    const yMin = lat2wy(b[2], z), yMax = lat2wy(b[0], z);
    const spanX = Math.max(1e-6, xMax - xMin), spanY = Math.max(1e-6, yMax - yMin);
    const tx0 = Math.floor(xMin / 256), tx1 = Math.floor(xMax / 256);
    const ty0 = Math.floor(yMin / 256), ty1 = Math.floor(yMax / 256);
    const jobs = [];
    for (let tx = tx0; tx <= tx1; tx++) {
      for (let ty = ty0; ty <= ty1; ty++) {
        if (jobs.length >= 30) break;
        const sub = SUBS[Math.abs(tx + ty) % SUBS.length];
        jobs.push({
          tx, ty,
          url1: TILE_OSM_FALLBACK.replace("{s}", sub).replace("{z}", z).replace("{x}", tx).replace("{y}", ty),
          url2: TILE_HOT_FALLBACK.replace("{s}", sub).replace("{z}", z).replace("{x}", tx).replace("{y}", ty)
        });
      }
    }
    const imgs = await Promise.all(jobs.map(async j => (await taiAnhCORS(j.url1, 3500)) || (await taiAnhCORS(j.url2, 3500))));
    const tileScale = (256 / spanX) * W / 256;
    let ok = 0;
    g.save();
    g.filter = tileScale > 2 ? "grayscale(100%) blur(1.2px)" : "grayscale(100%)";
    g.globalAlpha = 0.35;
    jobs.forEach((j, idx) => {
      const img = imgs[idx];
      if (!img) return;
      g.drawImage(img, (j.tx * 256 - xMin) / spanX * cw, (j.ty * 256 - yMin) / spanY * ch, (256 / spanX) * cw + 0.8, (256 / spanY) * ch + 0.8);
      ok++;
    });
    g.restore();
    if (!ok) return null;
    try { return cv.toDataURL("image/png"); } catch { return null; }
  }

  function dienTichGiao(a, b) {
    const x0 = Math.max(a.x, b.x), y0 = Math.max(a.y, b.y);
    const x1 = Math.min(a.x + a.w, b.x + b.w), y1 = Math.min(a.y + a.h, b.y + b.h);
    return (x1 > x0 && y1 > y0) ? (x1 - x0) * (y1 - y0) : 0;
  }

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  // Phép chiếu Web Mercator chuẩn khớp 100% giữa ảnh vệ tinh và tọa độ vector SVG
  const lng2wx = (lng, z) => ((lng + 180) / 360) * 256 * Math.pow(2, z);
  const lat2wy = (lat, z) => {
    const r = Math.max(-85.05, Math.min(85.05, lat)) * Math.PI / 180;
    return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 256 * Math.pow(2, z);
  };

  function taiAnhCORS(url, timeoutMs = 5500) {
    return new Promise(resolve => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      let xong = false;
      const done = val => { if (!xong) { xong = true; clearTimeout(tm); resolve(val); } };
      const tm = setTimeout(() => done(null), timeoutMs);
      img.onload = () => done(img);
      img.onerror = () => done(null);
      img.src = url;
    });
  }

  // 0426v (SUA-29 Việc D): Phát hiện ô xám "Map data not yet available" mà Esri vẫn trả HTTP 200 ở mức zoom quá lớn
  let _cvCheckXam = null;
  function laOAnhXamEsri(img) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return true;
    try {
      if (!_cvCheckXam) {
        _cvCheckXam = document.createElement("canvas");
        _cvCheckXam.width = 32;
        _cvCheckXam.height = 32;
      }
      const g2 = _cvCheckXam.getContext("2d", { willReadFrequently: true });
      g2.clearRect(0, 0, 32, 32);
      g2.drawImage(img, 0, 0, 32, 32);
      const data = g2.getImageData(0, 0, 32, 32).data;
      let tong = 0, xamNhat = 0, coMau = 0;
      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a < 20) continue;
        tong++;
        const r = data[i], gr = data[i + 1], b = data[i + 2];
        const maxC = Math.max(r, gr, b), minC = Math.min(r, gr, b);
        const sat = maxC - minC;
        if (sat > 14) coMau++;
        if (sat <= 8 && r >= 180 && r <= 238) xamNhat++;
      }
      if (!tong) return true;
      return (xamNhat / tong) >= 0.78 && (coMau / tong) <= 0.02;
    } catch {
      return false;
    }
  }

  const laUrlAnhAnToan = u => typeof u === "string" && /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(u.trim());

  // Chỉ dùng cho Nền vệ tinh (Nền đường phố vẽ 100% vector từ dữ liệu đã quét!)
  async function ghepNenVeTinh(b, W, H, anhVung, dpiScale = 2) {
    const cw = Math.round(W * dpiScale), ch = Math.round(H * dpiScale);
    const cv = document.createElement("canvas");
    cv.width = cw; cv.height = ch;
    const g = cv.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, cw, ch);

    // 1. Ưu tiên S.anh_vung (ảnh vệ tinh đã cắt lúc cố định vùng), chỉ nhận data:image/* hợp lệ & bỏ qua nếu là ảnh xám lỗi
    if (anhVung && laUrlAnhAnToan(anhVung.url) && anhVung.b && anhVung.b.length === 4) {
      const img = await taiAnhCORS(anhVung.url, 3500);
      if (img && img.naturalWidth > 0 && !laOAnhXamEsri(img)) {
        const zRef = 18;
        const xMin = lng2wx(b[1], zRef), xMax = lng2wx(b[3], zRef);
        const yMin = lat2wy(b[2], zRef), yMax = lat2wy(b[0], zRef);
        const spanX = Math.max(1e-6, xMax - xMin), spanY = Math.max(1e-6, yMax - yMin);
        const ab = anhVung.b;
        const ax0 = lng2wx(ab[1], zRef), ax1 = lng2wx(ab[3], zRef);
        const ay0 = lat2wy(ab[2], zRef), ay1 = lat2wy(ab[0], zRef);
        const dw = (ax1 - ax0) / spanX * cw;
        const dh = (ay1 - ay0) / spanY * ch;
        const tileScale = Math.max(dw / Math.max(1, img.naturalWidth), dh / Math.max(1, img.naturalHeight));
        g.save();
        if (tileScale > 2) {
          g.filter = "blur(1.5px)";
          g.globalAlpha = 0.55;
        } else {
          g.globalAlpha = 0.78;
        }
        g.drawImage(img, (ax0 - xMin) / spanX * cw, (ay0 - yMin) / spanY * ch, dw, dh);
        g.restore();
        try { return { url: cv.toDataURL("image/jpeg", 0.9), tileScale }; } catch {}
      }
    }

    // 2. Tải mảnh Esri World Imagery: trần zoom ảnh thật maxNativeZoom = 18 (khớp bản đồ chính), gặp ô xám thì lùi zoom
    const SAT_MAX_NATIVE_ZOOM = 18;
    let zChon = SAT_MAX_NATIVE_ZOOM;
    for (let zz = SAT_MAX_NATIVE_ZOOM; zz >= 13; zz--) {
      const dx = Math.abs(lng2wx(b[3], zz) - lng2wx(b[1], zz));
      const dy = Math.abs(lat2wy(b[0], zz) - lat2wy(b[2], zz));
      if (dx <= W * 1.6 && dy <= H * 1.6) { zChon = zz; break; }
    }

    for (let z = zChon; z >= 14; z--) {
      const xMin = lng2wx(b[1], z), xMax = lng2wx(b[3], z);
      const yMin = lat2wy(b[2], z), yMax = lat2wy(b[0], z);
      const spanX = Math.max(1e-6, xMax - xMin), spanY = Math.max(1e-6, yMax - yMin);
      const tx0 = Math.floor(xMin / 256), tx1 = Math.floor(xMax / 256);
      const ty0 = Math.floor(yMin / 256), ty1 = Math.floor(yMax / 256);
      const jobs = [];
      for (let tx = tx0; tx <= tx1; tx++) {
        for (let ty = ty0; ty <= ty1; ty++) {
          if (jobs.length >= 42) break;
          jobs.push({ tx, ty, url: TILE_SAT.replace("{z}", z).replace("{y}", ty).replace("{x}", tx) });
        }
      }
      const imgsRaw = await Promise.all(jobs.map(j => taiAnhCORS(j.url, 4200)));
      let coOXam = false;
      const imgs = imgsRaw.map(img => {
        if (!img) return null;
        if (laOAnhXamEsri(img)) { coOXam = true; return null; }
        return img;
      });
      const okCount = imgs.filter(Boolean).length;
      if (okCount === 0) continue; // lùi zoom nếu nấc này không có ảnh thật
      if (coOXam && z > 14) continue; // có ô xám "Map data not yet available" -> lùi xuống nấc có đủ ảnh thật

      const tileScale = (256 / spanX) * W / 256; // tỉ lệ phóng của 1 tile 256px trên khổ W logic
      g.save();
      if (tileScale > 2) {
        g.filter = "blur(1.6px)";
        g.globalAlpha = 0.55;
      } else {
        g.globalAlpha = 0.80;
      }
      jobs.forEach((j, idx) => {
        const img = imgs[idx];
        if (!img) return;
        const dx = (j.tx * 256 - xMin) / spanX * cw;
        const dy = (j.ty * 256 - yMin) / spanY * ch;
        const dw = (256 / spanX) * cw + 1;
        const dh = (256 / spanY) * ch + 1;
        g.drawImage(img, dx, dy, dw, dh);
      });
      g.restore();
      try { return { url: cv.toDataURL("image/jpeg", 0.9), tileScale, z }; } catch { return null; }
    }
    return null;
  }

  // Bề rộng nét đường vector theo đúng bề rộng thật (m × px/m) của cấp đường OSM (giả định khi thiếu width)
  function beRongDuongPx(d, pxPerM) {
    const tags = (d && d.tags) || {};
    const hw = (d && (d.loai || d.highway || tags.highway)) || "";
    const laBo = /footway|path|pedestrian|cycleway|steps/.test(hw);
    let rongM = d && (d.rong_m || d.rong);
    if (!(rongM && isFinite(+rongM))) {
      const wTag = parseFloat(tags.width);
      const lanes = parseFloat(tags.lanes);
      if (isFinite(wTag) && wTag > 0.5) rongM = wTag;
      else if (isFinite(lanes) && lanes > 0) rongM = lanes * 3.2;
      else if (/motorway|trunk|primary/.test(hw)) rongM = 10;
      else if (/secondary/.test(hw)) rongM = 8.5;
      else if (/tertiary/.test(hw)) rongM = 7.5;
      else if (/residential|unclassified/.test(hw)) rongM = 6;
      else if (/living_street/.test(hw)) rongM = 4.5;
      else if (/service|track/.test(hw)) rongM = 4;
      else if (laBo) rongM = 2.2;
      else rongM = 6;
    }
    const px = +rongM * (pxPerM || 6);
    return laBo ? Math.max(2.8, Math.min(48, px)) : Math.max(5.5, Math.min(130, px));
  }

  // Phân nhóm sắp xếp chú giải đúng thứ tự: đám cháy -> nạn nhân -> xe -> vòi/lăng/chạc -> nguồn nước -> khác -> ngoài mẫu (*)
  function thuTuNhomKH(k) {
    if (k.startsWith("ngoai:")) return 7;
    if (["co_chay", "khu_chay", "huong_lan", "nha_moi_ben", "su_co"].includes(k)) return 1;
    if (k.startsWith("xe_") || ["xuong_cn", "may_bom", "may_bom_noi"].includes(k)) return 3;
    if (["voi_a", "voi_b", "ba_chac", "lang_a", "lang_b", "lang_bot", "lang_gia", "ong_hut", "rulo", "ezecto"].includes(k)) return 4;
    if (["tru_noi", "ho_nuoc", "hong_vach_tuong"].includes(k)) return 5;
    return 6;
  }

  function hinhChuNhatCatNhau(a, b) {
    return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
  }

  global.AppModules.taoXuatPC08 = function taoXuatPC08(ctx) {
    const { map, kc, diem, huong, dsDam, dsHinhSoDo, thuTuViecXe, viTriGioThang, viecCuaXeHoTro, luuTam, nhac } = ctx;
    const KH = global.KyHieu;
    const L = global.L;

    let vienLop = null;
    let vienBar = null;
    let kieuNenChon = "duong_pho"; // "duong_pho" | "ve_tinh" | "trang"
    let kemChuGiai = true;
    // 0426cl9 (ní): sơ đồ theo mẫu NĐ 105 là bản vẽ ĐEN TRẮNG -> đổi mọi màu có sắc độ sang xám/đen (ảnh nền base64 không có '#', không bị đụng)
    function denTrang(str) {
      return str.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g, (m, h) => {
        if (h.length === 3) h = h.split("").map(c => c + c).join("");
        const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), bl = parseInt(h.slice(4, 6), 16);
        if (Math.max(r, g, bl) - Math.min(r, g, bl) < 24) return m; // đã là xám
        const y = 0.299 * r + 0.587 * g + 0.114 * bl;
        if (y < 150) return "#111111";
        const v = Math.round(y).toString(16).padStart(2, "0");
        return "#" + v + v + v;
      });
    }
    let kemMuiTen = false; // 0426cl9 (ní): mũi tên triển khai không có trong mẫu NĐ 105 -> tùy chọn, mặc định tắt
    let kemBoSung = false; // 0427cl10 (ní): ký hiệu ngoài NĐ 105 (NN, CS… có dấu *) -> tùy chọn, mặc định tắt
    let kemTyLe = false;   // 0426cl9 (ní): thước tỷ lệ + dòng Tỷ lệ không có trong mẫu -> tùy chọn, mặc định tắt
    let khoGiayChon = "A4 landscape"; // "A4 landscape" | "A4 portrait" | "A3 landscape" | "A3 portrait"

    function tinhKhungMacDinh() {
      const S = ctx.S;
      let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
      const them = p => {
        if (!p || !isFinite(p[0]) || !isFinite(p[1])) return;
        if (p[0] < minLat) minLat = p[0];
        if (p[0] > maxLat) maxLat = p[0];
        if (p[1] < minLng) minLng = p[1];
        if (p[1] > maxLng) maxLng = p[1];
      };
      dsDam().forEach(d => them([d.lat, d.lng]));
      (S.chay_vung || []).forEach(v => (v.diem || []).forEach(them));
      (S.xe || []).forEach(x => them([x.lat, x.lng]));
      (S.thiet_bi || []).forEach(t => them([t.lat, t.lng]));
      (S.tuyen || []).forEach(t => {
        (t.diem || []).forEach(them);
        (t.nhanh_diem || []).forEach(nh => (nh || []).forEach(them));
      });
      (S.rao || []).forEach(r => (r.diem || []).forEach(them));
      (S.duong_bang || []).forEach(b => (b.diem || []).forEach(them));
      (S.cuu_nan || []).forEach(c => them([c.lat, c.lng]));
      if (!isFinite(minLat) && S.vung && S.vung.b && S.vung.b.length === 4) {
        them([S.vung.b[0], S.vung.b[1]]);
        them([S.vung.b[2], S.vung.b[3]]);
      }
      if (!isFinite(minLat)) {
        if (map) {
          const vb = map.getBounds();
          const pLat = (vb.getNorth() - vb.getSouth()) * 0.14;
          const pLng = (vb.getEast() - vb.getWest()) * 0.14;
          return [vb.getSouth() + pLat, vb.getWest() + pLng, vb.getNorth() - pLat, vb.getEast() - pLng];
        }
        const tam = (S.ban_do && S.ban_do.tam) || [16.4637, 107.5909];
        return [tam[0] - 0.0008, tam[1] - 0.0012, tam[0] + 0.0008, tam[1] + 0.0012];
      }
      const dLat = Math.max(0.00035, (maxLat - minLat) * 0.28);
      const dLng = Math.max(0.00055, (maxLng - minLng) * 0.28);
      return [minLat - dLat, minLng - dLng, maxLat + dLat, maxLng + dLng];
    }

    function layKhungXuat() {
      const S = ctx.S;
      if (S.pc08_vung && S.pc08_vung.length === 4 && S.pc08_vung.every(isFinite)) return S.pc08_vung.slice();
      return tinhKhungMacDinh();
    }

    // ---- Khung viền xuất kéo chỉnh trực tiếp trên bản đồ ----
    function dongChonVienXuat() {
      if (vienLop && map) { map.removeLayer(vienLop); vienLop = null; }
      if (vienBar) { vienBar.remove(); vienBar = null; }
      document.body.classList.remove("pc08-chon-vien");
    }

    function kepKhungTrongManHinh(b) {
      if (!map) return b;
      const sz = map.getSize();
      if (!sz || sz.x < 240 || sz.y < 200) return b;
      const pNW = map.containerPointToLatLng([72, 86]);
      const pSE = map.containerPointToLatLng([sz.x - 86, sz.y - 68]);
      const minS = Math.min(pNW.lat, pSE.lat), maxN = Math.max(pNW.lat, pSE.lat);
      const minW = Math.min(pNW.lng, pSE.lng), maxE = Math.max(pNW.lng, pSE.lng);
      let s = Math.max(minS, Math.min(maxN, b[0]));
      let n = Math.max(minS, Math.min(maxN, b[2]));
      let w = Math.max(minW, Math.min(maxE, b[1]));
      let e = Math.max(minW, Math.min(maxE, b[3]));
      if ((n - s) < (maxN - minS) * 0.18 || (e - w) < (maxE - minW) * 0.18) {
        const dLat = (maxN - minS) * 0.16, dLng = (maxE - minW) * 0.16;
        return [minS + dLat, minW + dLng, maxN - dLat, maxE - dLng];
      }
      return [s, w, n, e];
    }

    function batDauChonVienXuat() {
      if (!map || !L) return moXemTruoc();
      dongChonVienXuat();
      const modal = document.getElementById("pc08-modal");
      if (modal) modal.hidden = true;
      document.body.classList.add("pc08-chon-vien");

      let b = layKhungXuat();
      try { map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { paddingTopLeft: [76, 92], paddingBottomRight: [90, 74], maxZoom: 19, animate: false }); } catch {}
      b = kepKhungTrongManHinh(b);
      ctx.S.pc08_vung = b.slice();

      vienLop = L.layerGroup().addTo(map);
      const ngoai = [[-85, -180], [-85, 180], [85, 180], [85, -180]];
      const lopMo = L.polygon([ngoai, [[b[0], b[1]], [b[0], b[3]], [b[2], b[3]], [b[2], b[1]]]], {
        stroke: false, fillColor: "#0f172a", fillOpacity: 0.34, interactive: false
      }).addTo(vienLop);
      const khungRect = L.rectangle([[b[0], b[1]], [b[2], b[3]]], {
        color: "#dc2626", weight: 2.5, dashArray: "8 5", fillColor: "#ffffff", fillOpacity: 0.04, interactive: false
      }).addTo(vienLop);

      const mkTay = (ll, cls, ttl) => L.marker(ll, {
        draggable: true,
        icon: L.divIcon({ className: "pc08-tay-nam " + cls, iconSize: [14, 14], iconAnchor: [7, 7] }),
        title: ttl,
        zIndexOffset: 2000
      }).addTo(vienLop);

      const mSW = mkTay([b[0], b[1]], "goc-sw", "Kéo góc Tây Nam");
      const mNW = mkTay([b[2], b[1]], "goc-nw", "Kéo góc Tây Bắc");
      const mNE = mkTay([b[2], b[3]], "goc-ne", "Kéo góc Đông Bắc");
      const mSE = mkTay([b[0], b[3]], "goc-se", "Kéo góc Đông Nam");
      const mTam = mkTay([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], "tam", "Kéo di chuyển cả khung xuất");

      const capNhatHinh = () => {
        const s = Math.min(b[0], b[2]), n = Math.max(b[0], b[2]);
        const w = Math.min(b[1], b[3]), e = Math.max(b[1], b[3]);
        b = [s, w, n, e];
        ctx.S.pc08_vung = b.slice();
        khungRect.setBounds([[s, w], [n, e]]);
        lopMo.setLatLngs([ngoai, [[s, w], [s, e], [n, e], [n, w]]]);
        mSW.setLatLng([s, w]);
        mNW.setLatLng([n, w]);
        mNE.setLatLng([n, e]);
        mSE.setLatLng([s, e]);
        mTam.setLatLng([(s + n) / 2, (w + e) / 2]);
        const wM = Math.round(kc([s, w], [s, e])), hM = Math.round(kc([s, w], [n, w]));
        const szEl = vienBar && vienBar.querySelector(".pc08-vien-sz");
        if (szEl) szEl.textContent = `${wM} × ${hM} m`;
      };

      mSW.on("drag", ev => { const p = ev.target.getLatLng(); b[0] = p.lat; b[1] = p.lng; capNhatHinh(); });
      mNW.on("drag", ev => { const p = ev.target.getLatLng(); b[2] = p.lat; b[1] = p.lng; capNhatHinh(); });
      mNE.on("drag", ev => { const p = ev.target.getLatLng(); b[2] = p.lat; b[3] = p.lng; capNhatHinh(); });
      mSE.on("drag", ev => { const p = ev.target.getLatLng(); b[0] = p.lat; b[3] = p.lng; capNhatHinh(); });
      mTam.on("drag", ev => {
        const p = ev.target.getLatLng();
        const dLat = (b[2] - b[0]) / 2, dLng = (b[3] - b[1]) / 2;
        b = [p.lat - dLat, p.lng - dLng, p.lat + dLat, p.lng + dLng];
        capNhatHinh();
      });

      vienBar = document.createElement("div");
      vienBar.id = "pc08-vien-bar";
      vienBar.innerHTML = `
        <span class="pc08-vien-td"><b>Viền xuất Sơ đồ bố trí lực lượng, phương tiện chữa cháy, CNCH</b> <small class="pc08-vien-sz"></small></span>
        <button type="button" class="pri co-icon-xuat" id="pc08-vien-ok"><img class="xuat-ic-nut" src="hinh/ui/so_do_xuat.svg" alt="">Xem trước &amp; Xuất PDF / PNG</button>
        <button type="button" id="pc08-vien-auto" title="Tự ôm trọn hiện trường">↺ Khớp hiện trường</button>
        <button type="button" id="pc08-vien-huy">✕ Hủy</button>`;
      (document.getElementById("vung-map") || document.body).appendChild(vienBar);
      L.DomEvent.disableClickPropagation(vienBar);
      capNhatHinh();

      vienBar.querySelector("#pc08-vien-ok").onclick = () => {
        if (luuTam) luuTam();
        dongChonVienXuat();
        moXemTruoc();
      };
      vienBar.querySelector("#pc08-vien-auto").onclick = () => {
        b = tinhKhungMacDinh();
        try { map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { paddingTopLeft: [76, 92], paddingBottomRight: [90, 74], maxZoom: 19, animate: false }); } catch {}
        b = kepKhungTrongManHinh(b);
        capNhatHinh();
      };
      vienBar.querySelector("#pc08-vien-huy").onclick = () => dongChonVienXuat();
    }

    function timDiemMucTieu(loai, id) {
      const S = ctx.S;
      if (loai === "chay") {
        const d = dsDam().find(q => String(q.k) === String(id));
        return d ? [d.lat, d.lng] : null;
      }
      if (loai === "chay_vung") {
        const v = (S.chay_vung || []).find(q => String(q.id) === String(id));
        if (!v || !v.diem || !v.diem.length) return null;
        const n = v.diem.length;
        return [v.diem.reduce((s, p) => s + p[0], 0) / n, v.diem.reduce((s, p) => s + p[1], 0) / n];
      }
      if (loai === "cuu_nan") {
        const c = (S.cuu_nan || []).find(q => String(q.id) === String(id));
        return c ? [c.lat, c.lng] : null;
      }
      if (loai === "vat_can") {
        const v = (S.vat_can || []).find(q => String(q.id) === String(id));
        return v ? [v.lat, v.lng] : null;
      }
      if (loai === "cau_dao") {
        const c = (S.cau_dao || []).find(q => String(q.id) === String(id));
        return c ? [c.lat, c.lng] : null;
      }
      if (loai === "duong_bang") {
        const b = (S.duong_bang || []).find(q => String(q.id) === String(id));
        if (!b || !b.diem || !b.diem.length) return null;
        return b.diem[0];
      }
      return null;
    }

    // Dựng trọn bộ 1 tấm SVG vector Sơ đồ PC08 (SUA-28: tự tải lại đường Overpass khi rỗng + mật độ chú giải + logic bước/mũi tên)
    async function veSoDoSVG(kieuNenOpt, coChuGiaiOpt, onStatus) {
      const S = ctx.S;
      const kieuNen = kieuNenOpt || kieuNenChon;
      const coCG = coChuGiaiOpt != null ? coChuGiaiOpt : kemChuGiai;
      const b = layKhungXuat();

      const zRef = 19;
      const xMin = lng2wx(b[1], zRef), xMax = lng2wx(b[3], zRef);
      const yMin = lat2wy(b[2], zRef), yMax = lat2wy(b[0], zRef);
      const spanX = Math.max(1e-6, xMax - xMin), spanY = Math.max(1e-6, yMax - yMin);
      const Wmap = 960;
      const Hmap = Math.max(460, Math.min(680, Math.round(Wmap * (spanY / spanX))));

      const xy = p => [
        +(((lng2wx(p[1], zRef) - xMin) / spanX) * Wmap).toFixed(1),
        +(((lat2wy(p[0], zRef) - yMin) / spanY) * Hmap).toFixed(1),
      ];
      const wM = Math.max(1, kc([b[0], b[1]], [b[0], b[3]]));
      const pxPerM = Wmap / wM;
      const ptsAttr = arr => (arr || []).map(p => xy(p).join(",")).join(" ");

      // 0a. Việc 1 SUA-28: Nếu chưa có đường OSM trong S.quet.ways / S.duong -> tự gọi Overpass (3 mirror, tối đa 8s)
      const coDuongHienTai = !!(
        (S.quet && Array.isArray(S.quet.ways) && S.quet.ways.length > 0) ||
        (S.duong && S.duong.length > 0) ||
        (S.quet && Array.isArray(S.quet.duong) && S.quet.duong.length > 0)
      );
      let dungAnhNenDuPhong = false;
      let nenDuongPhoMoUrl = null;
      if (!coDuongHienTai && (kieuNen === "duong_pho" || kieuNen === "ban_do_mo")) {
        if (typeof onStatus === "function") onStatus("Đang lấy đường…");
        const waysMoi = await taiLaiDuongOverpass(b, 8000);
        if (waysMoi && waysMoi.length) {
          // Lưu vào S.quet.ways, KHÔNG xóa nhà đã có!
          if (!S.quet || typeof S.quet !== "object") {
            S.quet = { nha: [], duong: [], nuoc: [], rao_osm: [], khuon_vien: [], tru: [], ways: waysMoi };
          } else {
            S.quet.ways = waysMoi;
          }
          if (luuTam) try { luuTam(); } catch {}
        } else {
          // Vẫn không lấy được -> vẽ lớp mảnh bản đồ đường phố mờ 35% + dòng ghi chú nhỏ dưới khung
          dungAnhNenDuPhong = true;
          nenDuongPhoMoUrl = await ghepNenDuongPhoMo(b, Wmap, Hmap);
        }
      }

      // Nền: tải ảnh vệ tinh khi chọn ve_tinh hoặc ban_do_mo; Nền đường phố & Nền trắng vẽ 100% vector không vỡ!
      let nenVT = null;
      if (kieuNen === "ve_tinh" || kieuNen === "ban_do_mo") {
        nenVT = await ghepNenVeTinh(b, Wmap, Hmap, S.anh_vung, 2);
      }

      const demKH = new Map();
      const tangKH = k => { if (k) demKH.set(k, (demKH.get(k) || 0) + 1); };
      const lop = [];
      const occupied = []; // [{ x, y, w, h }] mọi ký hiệu, đám cháy, vòi, mũi tên (BẮT BUỘC 0 bị che!)
      const occupiedNha = []; // [{ x, y, w, h }] các khối nhà trong khung (để tính độ đông & đếm nhà bị che)
      const occupiedDuong = []; // [{ x, y, w, h }] các đoạn đường trong khung (để tính độ đông)
      const themChiem = (x, y, w, h) => occupied.push({ x, y, w, h });

      // 0. Nền bản đồ
      if (nenVT && nenVT.url) {
        const opNen = kieuNen === "ban_do_mo" ? ' opacity="0.34" style="filter:grayscale(100%)"' : "";
        lop.push(`<image href="${nenVT.url}" x="0" y="0" width="${Wmap}" height="${Hmap}" preserveAspectRatio="none"${opNen}/>`);
      } else if (nenDuongPhoMoUrl) {
        lop.push(`<image href="${nenDuongPhoMoUrl}" x="0" y="0" width="${Wmap}" height="${Hmap}" preserveAspectRatio="none"/>`);
      } else if (kieuNen === "duong_pho" || kieuNen === "ban_do_mo") {
        lop.push(`<rect x="0" y="0" width="${Wmap}" height="${Hmap}" fill="#fafafa"/>`);
      }

      // 1. Mặt nước (sông, hồ — chỉ đếm vào chú giải nếu có đỉnh thực sự nằm rõ bên trong khung xuất!)
      const coDiemTrongKhung = pts => pts.some(p => {
        const [x, y] = xy(p);
        return x >= 8 && x <= Wmap - 8 && y >= 8 && y <= Hmap - 8;
      });
      const qNuoc = S.quet && Array.isArray(S.quet.nuoc) ? S.quet.nuoc : [];
      [].concat(qNuoc, S.nuoc || [], S.nuoc_tay || []).forEach(n => {
        const pts = Array.isArray(n) ? n : (n && n.diem);
        if (!pts || pts.length < 2 || !coDiemTrongKhung(pts)) return;
        tangKH("ho_nuoc");
        if (pts.length >= 3) {
          lop.push(`<polygon points="${ptsAttr(pts)}" fill="${kieuNen === "duong_pho" || kieuNen === "ban_do_mo" ? "#dbeafe" : "url(#pc08-nuoc)"}" fill-opacity="${nenVT && kieuNen === "ve_tinh" ? "0.35" : "0.92"}" stroke="#60a5fa" stroke-width="1"/>`);
        } else {
          lop.push(`<polyline points="${ptsAttr(pts)}" fill="none" stroke="#93c5fd" stroke-width="5" stroke-opacity="${nenVT && kieuNen === "ve_tinh" ? "0.5" : "0.92"}" stroke-linecap="round"/>`);
        }
      });

      // 2. Đường OSM (vẽ 100% vector theo cấp đường) + đường vẽ tay
      const boLaArr = Array.isArray(S.duong_bo);
      const boSet = boLaArr ? new Set(S.duong_bo) : null;
      const boObj = (!boLaArr && S.duong_bo && typeof S.duong_bo === "object") ? S.duong_bo : null;
      const dsDuongOSM = [].concat(
        (S.quet && Array.isArray(S.quet.ways) && S.quet.ways.length) ? S.quet.ways : [],
        (S.duong && S.duong.length) ? S.duong : ((S.quet && S.quet.duong) || [])
      );
      const daVeDuong = new Set();
      const duongCoTen = []; // [{ ten, pts }] để vẽ đúng 1 nhãn tên đường ở đoạn dài nhất trong khung
      const duongVien = [], duongRuot = [], duongTim = []; // Vẽ 3 lớp (tất cả viền -> tất cả ruột -> tim đường) để ngã tư nối liền không bị viền đè!

      dsDuongOSM.forEach(d => {
        const pts = Array.isArray(d)
          ? d
          : (d && Array.isArray(d.geometry) && d.geometry.length >= 2
              ? d.geometry.map(p => (Array.isArray(p) ? p : [p.lat, p.lon != null ? p.lon : p.lng]))
              : (d && (d.diem || d.pts || d.coords)));
        const biBo = d && d.id != null && (boSet ? boSet.has(d.id) : (boObj ? !!boObj[d.id] : false));
        if (!pts || pts.length < 2 || biBo) return;
        const keyD = d && d.id != null ? String(d.id) : ptsAttr(pts.slice(0, 2));
        if (daVeDuong.has(keyD)) return;
        daVeDuong.add(keyD);

        const rw = beRongDuongPx(d, pxPerM);
        const pa = ptsAttr(pts);
        for (let i = 0; i < pts.length - 1; i++) {
          const pA = xy(pts[i]), pB = xy(pts[i + 1]);
          occupiedDuong.push({
            x: Math.min(pA[0], pB[0]) - rw / 2,
            y: Math.min(pA[1], pB[1]) - rw / 2,
            w: Math.abs(pB[0] - pA[0]) + rw,
            h: Math.abs(pB[1] - pA[1]) + rw
          });
        }
        if (kieuNen === "duong_pho" || kieuNen === "ban_do_mo") {
          duongVien.push(`<polyline points="${pa}" fill="none" stroke="#64748b" stroke-width="${(rw + 2.2).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
          duongRuot.push(`<polyline points="${pa}" fill="none" stroke="#ffffff" stroke-width="${rw.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
          if (rw >= 14) duongTim.push(`<polyline points="${pa}" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="6 6" stroke-opacity=".8"/>`);
        } else if (kieuNen === "trang") {
          duongVien.push(`<polyline points="${pa}" fill="none" stroke="#cbd5e1" stroke-width="${(rw + 1.2).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
          duongRuot.push(`<polyline points="${pa}" fill="none" stroke="#ffffff" stroke-width="${Math.max(2, rw - 0.6).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
        } else {
          duongVien.push(`<polyline points="${pa}" fill="none" stroke="#64748b" stroke-width="1.1" stroke-opacity=".35" stroke-linecap="round" stroke-linejoin="round"/>`);
        }

        const tenD = d && ((d.tags && d.tags.name) || d.ten || d.name);
        if (tenD && String(tenD).trim()) duongCoTen.push({ ten: String(tenD).trim(), pts });
      });

      (S.duong_tay || []).forEach(d => {
        if (!d || !d.diem || d.diem.length < 2) return;
        const rw = beRongDuongPx(d, pxPerM);
        const pa = ptsAttr(d.diem);
        duongVien.push(`<polyline points="${pa}" fill="none" stroke="#64748b" stroke-width="${(rw + 1.8).toFixed(1)}" stroke-opacity=".85" stroke-linecap="round" stroke-linejoin="round"/>`);
        duongRuot.push(`<polyline points="${pa}" fill="none" stroke="#ffffff" stroke-width="${Math.max(2.2, rw - 0.4).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`);
        if (d.ten && String(d.ten).trim()) duongCoTen.push({ ten: String(d.ten).trim(), pts: d.diem });
      });
      lop.push(...duongVien, ...duongRuot, ...duongTim);

      // 3. Nhà OSM + nhà OpenBuildings PMTiles (khớp 100% các công trình hiển thị trên bản đồ app!)
      let dsNhaOSM = [].concat((S.nha && S.nha.length) ? S.nha : ((S.quet && S.quet.nha) || []));
      if (global.AppModules && typeof global.AppModules.layNhaOpenBuildings === "function") {
        try {
          const pmNha = await Promise.race([
            global.AppModules.layNhaOpenBuildings(b),
            new Promise(res => setTimeout(() => res([]), 2200))
          ]);
          if (Array.isArray(pmNha) && pmNha.length) dsNhaOSM = dsNhaOSM.concat(pmNha);
        } catch {}
      }
      dsNhaOSM.forEach(n => {
        const pts = Array.isArray(n) ? n : (n && n.diem);
        if (!pts || pts.length < 3) return;
        const pxy = pts.map(xy);
        const xs = pxy.map(p => p[0]), ys = pxy.map(p => p[1]);
        const bx = Math.min(...xs), by = Math.min(...ys), bw = Math.max(...xs) - bx, bh = Math.max(...ys) - by;
        if (bx + bw >= 0 && bx <= Wmap && by + bh >= 0 && by <= Hmap) {
          occupiedNha.push({ x: bx, y: by, w: bw, h: bh });
        }
        lop.push(`<polygon points="${ptsAttr(pts)}" fill="#e2e8f0" fill-opacity="${nenVT && kieuNen === "ve_tinh" ? "0.42" : "0.78"}" stroke="#334155" stroke-width="0.9"/>`);
      });

      // 4–8. Một nguồn hình học duy nhất từ dsHinhSoDo({ t: 0, canhChay: false }) (trạng thái kế hoạch Bước 3, khớp 100% veSoDo)
      const hinhList = typeof dsHinhSoDo === "function" ? dsHinhSoDo({ t: 0, canhChay: false }) : [];
      const tamKyHieu = [];
      const themDay = arr => {
        for (let i = 0; i < arr.length - 1; i++) {
          const a = xy(arr[i]), c = xy(arr[i + 1]);
          themChiem(Math.min(a[0], c[0]) - 4, Math.min(a[1], c[1]) - 4, Math.abs(c[0] - a[0]) + 8, Math.abs(c[1] - a[1]) + 8);
        }
      };
      const coTrongKhung = p => {
        const [cx, cy] = xy(p);
        return cx >= -24 && cx <= Wmap + 24 && cy >= -24 && cy <= Hmap + 24;
      };
      const chenKH = (p, ma, huongDeg, nhan, ngoaiKey, tenXe) => {
        if (!KH || !p) return;
        const [cx, cy] = xy(p);
        if (cx < -24 || cx > Wmap + 24 || cy < -24 || cy > Hmap + 24) return;
        let rawSvg = null;
        let maTag = ma || "";
        if (ma && KH.KH[ma]) {
          tangKH(tenXe ? `${ma}|${tenXe}` : ma);
          rawSvg = KH.lay(ma);
        } else if (ngoaiKey && kemBoSung) {
          tangKH("ngoai:" + ngoaiKey);
          rawSvg = KH.ngoai(ngoaiKey.split("|")[0]);
          maTag = "ngoai:" + ngoaiKey.split("|")[0];
        }
        if (!rawSvg) return;
        const mW = rawSvg.match(/width="([\d.]+)"/), mH = rawSvg.match(/height="([\d.]+)"/);
        const sw = mW ? +mW[1] : 30, sh = mH ? +mH[1] : 20;
        const inner = rawSvg.replace(/^<svg[^>]*>/i, "").replace(/<\/svg>$/i, "")
          .replace(/url\(#kh-luoi\)/g, "url(#pc08-kh-luoi)").replace(/url\(#kh-cham\)/g, "url(#pc08-kh-cham)");
        const chan = ma && KH.KH[ma] && KH.KH[ma].neo === "chan";
        const rot = (!chan && huongDeg != null) ? ` rotate(${((+huongDeg || 0) - 90).toFixed(1)})` : "";
        const scale = 0.88;
        const ox = chan ? (-sw * 0.15) : (-sw / 2);
        const oy = chan ? (-sh) : (-sh / 2);
        lop.push(`<g data-pc08-kieu="ky_hieu" data-pc08-ma="${esc(maTag)}" transform="translate(${cx},${cy})${rot} scale(${scale}) translate(${ox.toFixed(1)},${oy.toFixed(1)})">${inner}</g>`);
        if (nhan) {
          const ny = chan ? (cy + 10) : (cy + sh * scale / 2 + 10);
          lop.push(`<text x="${cx}" y="${ny.toFixed(1)}" font-family="Arial,sans-serif" font-size="9.5" font-weight="700" text-anchor="middle" fill="#0f172a" stroke="#fff" stroke-width="2.5" paint-order="stroke">${esc(nhan)}</text>`);
        }
        const padW = Math.max(sw, sh) * scale * 0.68 + 6;
        themChiem(cx - padW, cy - padW, padW * 2, padW * 2 + (nhan ? 11 : 0));
        tamKyHieu.push([cx, cy]);
      };

      // Lớp 1: Vùng (khu cháy, nhà cháy, cháy vùng, vật cản đa giác)
      hinhList.filter(it => it.kieu === "vung").forEach(it => {
        if (it.loai === "khu_chay") {
          if (it.hinh === "circle" && it.tam) {
            const [cx, cy] = xy(it.tam);
            const rPx = Math.max(6, Math.min(180, (it.r_m || 6) * pxPerM));
            if (it.kh) tangKH(it.kh);
            lop.push(`<circle data-pc08-kieu="vung" data-pc08-ma="khu_chay" cx="${cx}" cy="${cy}" r="${rPx.toFixed(1)}" fill="url(#pc08-kh-luoi)" stroke="#111111" stroke-width="1.5"/>`);
            themChiem(cx - rPx, cy - rPx, rPx * 2, rPx * 2);
          } else if (Array.isArray(it.diem) && it.diem.length >= 3) {
            if (it.kh) tangKH(it.kh);
            lop.push(`<polygon data-pc08-kieu="vung" data-pc08-ma="khu_chay" points="${ptsAttr(it.diem)}" fill="url(#pc08-kh-luoi)" stroke="#111111" stroke-width="1.6"/>`);
            const pxy = it.diem.map(xy);
            const xs = pxy.map(p => p[0]), ys = pxy.map(p => p[1]);
            themChiem(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
          }
        } else if (it.loai === "vat_can" && Array.isArray(it.diem) && it.diem.length >= 3) {
          lop.push(`<polygon data-pc08-kieu="vung" data-pc08-ma="vat_can" points="${ptsAttr(it.diem)}" fill="#f8fafc" fill-opacity="0.88" stroke="#444444" stroke-width="1.2" stroke-dasharray="3 3"/>`);
          const pxy = it.diem.map(xy);
          const xs = pxy.map(p => p[0]), ys = pxy.map(p => p[1]);
          themChiem(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
        }
      });

      // Lớp 2: Mọi đường nét (vòi chữa cháy, vòi xe bồn, vòi trụ/ống hút, phao nổi, đường xe, dải ngăn cháy, rào, việc CS, trôi nước)
      hinhList.filter(it => it.kieu === "duong").forEach(it => {
        if (!Array.isArray(it.diem) || it.diem.length < 2) return;
        if (it.bo_sung && !kemBoSung) return; // nét người CS -> thiết bị ẩn khi bỏ tick Ký hiệu bổ sung
        if (it.kh) tangKH(it.kh);
        const pa = ptsAttr(it.diem);
        const sw = it.net != null ? it.net : 2;
        const dash = it.dut ? ` stroke-dasharray="${it.dut}"` : "";
        const op = it.mo != null && it.mo < 1 ? ` stroke-opacity="${it.mo}"` : "";
        const mui = it.nhom === "giao_duong_bang" ? ' marker-end="url(#pc08-ar-dai)"' : "";
        lop.push(`<polyline data-pc08-kieu="duong" data-pc08-ma="${esc(it.nhom || "")}" points="${pa}" fill="none" stroke="${it.mau || "#111111"}" stroke-width="${sw}"${dash}${op}${mui} stroke-linecap="round" stroke-linejoin="round"/>`);
        if (it.nhom === "duong_bang") {
          lop.push(`<polyline points="${pa}" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="10 5" stroke-linecap="round" stroke-linejoin="round"/>`);
        } else if (it.nhom === "ong_hut" && it.extra && it.extra.gio_loc) {
          const [gx, gy] = xy(it.extra.gio_loc);
          lop.push(`<circle cx="${gx}" cy="${gy}" r="4.8" fill="#ffffff" stroke="#111111" stroke-width="1.5"/>`);
        } else if (it.nhom === "phao_nuoc" && it.extra && Array.isArray(it.extra.phaoPts)) {
          it.extra.phaoPts.forEach(pp => {
            const [px, py] = xy(pp);
            lop.push(`<circle cx="${px}" cy="${py}" r="3.2" fill="#ffffff" stroke="#111111" stroke-width="1.2"/>`);
          });
        }
        themDay(it.diem);
      });

      // Lớp 2b: Mũi tên chỉ dẫn bước thời gian (tùy chọn kemMuiTen, mặc định tắt)
      let coMT1 = false, coMT2 = false;
      const buocThucCo = new Set();
      const veMuiTenBuoc = (pTu, pDen, pDung, buocIdx) => {
        if (!kemMuiTen || !pTu || !pDen) return;
        const [x1, y1] = xy(pTu), [x2, y2] = xy(pDen);
        if (Math.hypot(x2 - x1, y2 - y1) < 8) return;
        const bClamped = Math.min(MAU_BUOC.length - 1, buocIdx);
        buocThucCo.add(bClamped);
        const mau = MAU_BUOC[bClamped];
        const mkId = `pc08-ar-${bClamped}`;
        if (pDung) {
          coMT2 = true;
          const [xm, ym] = xy(pDung);
          lop.push(`<line x1="${x1}" y1="${y1}" x2="${xm}" y2="${ym}" stroke="${mau}" stroke-width="1.9" stroke-dasharray="5 3"/>`);
          lop.push(`<circle cx="${xm}" cy="${ym}" r="3.8" fill="#fff" stroke="${mau}" stroke-width="1.9"/>`);
          lop.push(`<line x1="${xm}" y1="${ym}" x2="${x2}" y2="${y2}" stroke="${mau}" stroke-width="2.1" marker-end="url(#${mkId})"/>`);
        } else {
          coMT1 = true;
          lop.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${mau}" stroke-width="2.1" marker-end="url(#${mkId})"/>`);
        }
        themChiem(Math.min(x1, x2) - 4, Math.min(y1, y2) - 4, Math.abs(x2 - x1) + 8, Math.abs(y2 - y1) + 8);
      };
      (S.xe || []).forEach(x => {
        const dsV = typeof thuTuViecXe === "function" ? thuTuViecXe(x) : [];
        dsV.forEach((v, idx) => {
          if (v.loai_viec === "duong_bang") {
            const noi = hinhList.find(it => it.nhom === "giao_duong_bang" && it.extra.loai === "xe"
              && it.extra.xe === x.id && String(it.extra.dai) === String(v.viec_id));
            if (noi) veMuiTenBuoc(noi.diem[0], noi.diem[1], null, idx);
            return;
          }
          const pDen = timDiemMucTieu(v.loai_viec, v.viec_id);
          if (!pDen) return;
          const tuyenXe = (S.tuyen || []).find(t => t.xe === x.id && (v.loai_viec === "chay" || v.loai_viec === "chay_vung"));
          let pDung = null;
          if (tuyenXe && tuyenXe.tren_xe && tuyenXe.p_do_noc && kc([x.lat, x.lng], tuyenXe.p_do_noc) > 3) {
            pDung = tuyenXe.p_do_noc;
          } else if (v.loai_viec !== "chay" && v.loai_viec !== "chay_vung" && kc([x.lat, x.lng], pDen) > 12) {
            pDung = [(x.lat + pDen[0]) / 2, (x.lng + pDen[1]) / 2];
          }
          veMuiTenBuoc([x.lat, x.lng], pDen, pDung, idx);
        });
      });

      // Lớp 3: Cần xe thang (2 thanh ray + bậc thang + giỏ nếu không phun)
      hinhList.filter(it => it.kieu === "can_thang").forEach(it => {
        if (typeof diem !== "function") return;
        const vuong = it.gocCan + 90, nuaR = 0.42;
        const pA1 = xy(diem(it.tamMam[0], it.tamMam[1], nuaR, vuong)), pB1 = xy(diem(it.pGio[0], it.pGio[1], nuaR, vuong));
        const pA2 = xy(diem(it.tamMam[0], it.tamMam[1], -nuaR, vuong)), pB2 = xy(diem(it.pGio[0], it.pGio[1], -nuaR, vuong));
        lop.push(`<line x1="${pA1[0]}" y1="${pA1[1]}" x2="${pB1[0]}" y2="${pB1[1]}" stroke="#111111" stroke-width="1.5"/>`);
        lop.push(`<line x1="${pA2[0]}" y1="${pA2[1]}" x2="${pB2[0]}" y2="${pB2[1]}" stroke="#111111" stroke-width="1.5"/>`);
        const soBac = Math.max(3, Math.floor(it.vuon / 1.5));
        for (let bi = 1; bi <= soBac; bi++) {
          const pG = diem(it.tamMam[0], it.tamMam[1], (it.vuon * bi) / (soBac + 0.4), it.gocCan);
          const q1 = xy(diem(pG[0], pG[1], nuaR, vuong)), q2 = xy(diem(pG[0], pG[1], -nuaR, vuong));
          lop.push(`<line x1="${q1[0]}" y1="${q1[1]}" x2="${q2[0]}" y2="${q2[1]}" stroke="#111111" stroke-width="1"/>`);
        }
        if (!it.coChay) {
          const [gx, gy] = xy(it.pGio);
          lop.push(`<circle cx="${gx}" cy="${gy}" r="3.6" fill="#ffffff" stroke="#111111" stroke-width="1.5"/>`);
        }
      });

      // Lớp 4: Nhãn vòi (A)/(B)/(R)
      hinhList.filter(it => it.kieu === "nhan_voi").forEach(it => {
        if (!it.diem || !coTrongKhung(it.diem)) return;
        const [mx, my] = xy(it.diem);
        lop.push(`<g data-pc08-kieu="nhan_voi" data-pc08-ma="${esc(it.chu)}"><circle cx="${mx}" cy="${my}" r="6" fill="#ffffff" stroke="#111111" stroke-width="1.2"/><text x="${mx}" y="${(my + 3).toFixed(1)}" font-family="Times New Roman,serif" font-size="8.5" font-weight="700" text-anchor="middle" fill="#111111">${esc(it.chu)}</text></g>`);
        themChiem(mx - 8, my - 8, 16, 16);
      });

      // Lớp 5: Ký hiệu PC08 chính thức & bổ sung (*)
      hinhList.filter(it => it.kieu === "ky_hieu").forEach(it => {
        chenKH(it.diem, it.ma, it.huong, it.nhan, it.ngoai, it.ten_xe);
      });

      // Lớp 6: Nhãn chữ đặc thù (XP, Cổng có khóa, Dải ngăn cháy, Bến hạ xuồng)
      hinhList.filter(it => it.kieu === "nhan_chu").forEach(it => {
        if (!it.diem || !coTrongKhung(it.diem)) return;
        const [cx, cy] = xy(it.diem);
        if (it.loai === "xp") {
          lop.push(`<g data-pc08-kieu="nhan_chu" data-pc08-ma="xp"><rect x="${(cx - 16).toFixed(1)}" y="${(cy - 8).toFixed(1)}" width="32" height="16" rx="2" fill="#ffffff" stroke="#111111" stroke-width="1.2"/><text x="${cx}" y="${(cy + 3.2).toFixed(1)}" font-family="Arial,sans-serif" font-size="8.5" font-weight="700" text-anchor="middle" fill="#111111">${esc(it.chu)}</text></g>`);
          themChiem(cx - 18, cy - 10, 36, 20);
        } else if (it.loai === "cong") {
          const txt = (it.bi_khoa ? "[Khóa] " : "") + (it.chu || "Cổng");
          lop.push(`<rect x="${(cx - 8).toFixed(1)}" y="${(cy - 4).toFixed(1)}" width="16" height="8" fill="#ffffff" stroke="#111111" stroke-width="1.2"/>`);
          lop.push(`<text x="${cx}" y="${(cy - 7).toFixed(1)}" font-family="Arial,sans-serif" font-size="8.5" font-weight="700" text-anchor="middle" fill="#111111" stroke="#ffffff" stroke-width="2" paint-order="stroke">${esc(txt)}</text>`);
          themChiem(cx - 16, cy - 16, 32, 24);
        } else if (["duong_bang", "giao_duong_bang", "vat_can"].includes(it.loai)) {
          const wNhan = Math.max(40, it.chu.length * 4.5);
          const yNhan = cy - 6;
          lop.push(`<text data-pc08-kieu="nhan_chu" data-pc08-ma="${it.loai}" x="${cx}" y="${yNhan.toFixed(1)}" font-family="Arial,sans-serif" font-size="8.5" font-weight="700" text-anchor="middle" fill="#111111" stroke="#ffffff" stroke-width="2.4" paint-order="stroke">${esc(it.chu)}</text>`);
          themChiem(cx - wNhan / 2, yNhan - 8, wNhan, 16);
        } else if (it.loai === "ben_ha") {
          lop.push(`<circle cx="${cx}" cy="${cy}" r="4.5" fill="#ffffff" stroke="#111111" stroke-width="1.5"/>`);
          themChiem(cx - 6, cy - 6, 12, 12);
        }
      });

      // 8b. Giữ trống chỗ cho nhãn đường — sẽ vẽ SAU khi chốt vị trí hộp Chú giải & Khung tên để không bao giờ bị che!

      // 9. Chuẩn bị danh sách chú giải có logic (chỉ hiện cái có, kèm ×N, phân nhóm, ngoài mẫu có dấu *)
      const dsChuGiai = [...demKH.entries()].map(([k, so]) => {
        if (k.startsWith("ngoai:")) {
          const [tat, ...chu] = k.slice(6).split("|"), ten = chu.join("|");
          return {
            nhom: 7, muc: 999, ngoai: true, so,
            svg: KH ? KH.ngoai(tat) : "",
            ten: `${ten || tat} ×${so} *`
          };
        }
        const [ma, ...chu] = k.split("|"), tenXe = chu.join("|");
        const obj = KH && KH.KH[ma];
        if (!obj) return null;
        return {
          nhom: thuTuNhomKH(ma), muc: obj.muc || 999, ngoai: false, so,
          svg: KH.lay(ma),
          ten: `${tenXe || obj.ten}${so > 1 ? ` ×${so}` : ""}`
        };
      }).filter(Boolean).sort((a, b) => (a.nhom - b.nhom) || (a.muc - b.muc));

      const coNgoaiMau = dsChuGiai.some(x => x.ngoai);
      const hienMauBuoc = false; // 0426cl9: mẫu NĐ 105 đen trắng, không phân giai đoạn bằng màu // SUA-28: chỉ hiện dòng màu bước khi có >= 2 bước!
      const coMuiTen = coMT1 || coMT2 || hienMauBuoc;

      // 10. Tính kích thước Khung tên góc dưới phải (mẫu bản vẽ PC08 — để ô trống cho người dùng điền tay)
      const wKT = 258, hKT = 86;
      // Tỷ lệ ước tính theo khổ in A4 ngang (~260 mm chiều rộng vùng vẽ)
      const tyLeRaw = Math.max(50, Math.round(wM / 0.26));
      const tyLeChuan = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000].reduce((best, v) => Math.abs(v - tyLeRaw) < Math.abs(best - tyLeRaw) ? v : best, 500);

      // 11. Chọn chỗ đặt chú giải theo mật độ (diện tích nhà + đường + ký hiệu); nếu mọi góc đều > 15% hoặc che ký hiệu -> dải lề phải
      let Wtong = Wmap;
      let cgBoxSvg = "";
      let cgRect = null;
      let soMonBiChe = 0;
      let soNhaBiChe = 0;
      let tyLeCheNhaDuong = 0;
      let viTriCG = "khong";

      if (coCG && (dsChuGiai.length || coMuiTen)) {
        const cols = dsChuGiai.length <= 6 ? 1 : 2;
        const rows = Math.ceil(dsChuGiai.length / cols);
        let rowH = 22, fontSz = 9.5;
        const hTieu = 22;
        const hMT = coMuiTen ? ((coMT1 && coMT2 ? 32 : (coMT1 || coMT2 ? 18 : 0)) + (hienMauBuoc ? 18 : 0) + 6) : 0;
        const hGhiChuNgoai = coNgoaiMau ? 15 : 0;

        // Không bao giờ cắt chữ bằng "…": tự giãn bề rộng cột hoặc xuống 2 dòng theo từ
        const maxLen = dsChuGiai.reduce((m, o) => Math.max(m, (o.ten || "").length), 14);
        const colWMax = cols === 1 ? 265 : 220;
        const colW = Math.min(colWMax, Math.max(cols === 1 ? 215 : 192, Math.ceil(36 + maxLen * fontSz * 0.56)));
        const maxCharsPerLine = Math.max(20, Math.floor((colW - 38) / (fontSz * 0.54)));
        const chiaDong = txt => {
          if (!txt || txt.length <= maxCharsPerLine) return [txt || ""];
          const words = txt.split(/\s+/);
          const lines = [];
          let cur = "";
          words.forEach(w => {
            if (!cur) cur = w;
            else if ((cur + " " + w).length <= maxCharsPerLine) cur += " " + w;
            else { lines.push(cur); cur = w; }
          });
          if (cur) lines.push(cur);
          return lines;
        };
        const linesPerItem = dsChuGiai.map(o => chiaDong(o.ten));
        const rowHeights = Array.from({ length: rows }, (_, r) => {
          let maxL = 1;
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            if (idx < linesPerItem.length) maxL = Math.max(maxL, linesPerItem[idx].length);
          }
          return maxL > 1 ? (10 + maxL * (fontSz + 2.2)) : rowH;
        });
        let tongRowsH = rowHeights.reduce((a, b) => a + b, 0);
        let hCG = hTieu + hMT + tongRowsH + hGhiChuNgoai + 8;
        const maxH = Math.min(Math.round(Hmap * 0.46), Hmap - hKT - 28);
        if (hCG > maxH && rows > 0) {
          const tiLe = Math.max(0.76, (maxH - hTieu - hMT - hGhiChuNgoai - 8) / Math.max(1, tongRowsH));
          fontSz = Math.max(8.0, fontSz * tiLe);
          for (let r = 0; r < rows; r++) rowHeights[r] = Math.max(15, Math.floor(rowHeights[r] * tiLe));
          tongRowsH = rowHeights.reduce((a, b) => a + b, 0);
          hCG = hTieu + hMT + tongRowsH + hGhiChuNgoai + 8;
        }
        const wCG = cols * colW + 16;

        // 4 góc ứng viên trong khung bản đồ (né la bàn trên-phải & khung tên dưới-phải, KHÔNG chồng nhau!)
        const ungVien = [
          { ten: "tren_trai", x: 10, y: 10 },
          { ten: "duoi_trai", x: 10, y: Math.max(10, Hmap - hCG - 42) },
          { ten: "tren_phai", x: Math.max(10, Wmap - wCG - 62), y: 10 },
          { ten: "duoi_phai", x: Math.max(10, Wmap - wCG - 10), y: Math.max(10, Hmap - hCG - hKT - 18) }
        ];
        const ktPreviewRect = { x: Wmap - wKT - 10, y: Hmap - hKT - 10, w: wKT + 4, h: hKT + 4 };
        let best = null;
        ungVien.forEach(c => {
          const rect = { x: c.x, y: c.y, w: wCG, h: hCG };
          if (hinhChuNhatCatNhau(rect, ktPreviewRect)) return; // tuyệt đối không chồng lên Khung tên!
          const symCnt = occupied.reduce((acc, ob) => acc + (hinhChuNhatCatNhau(rect, ob) ? 1 : 0), 0);
          const nhaCnt = occupiedNha.reduce((acc, ob) => acc + (hinhChuNhatCatNhau(rect, ob) ? 1 : 0), 0);
          const areaBox = Math.max(1, wCG * hCG);
          const dtSym = occupied.reduce((acc, ob) => acc + dienTichGiao(rect, ob), 0);
          const dtNha = occupiedNha.reduce((acc, ob) => acc + dienTichGiao(rect, ob), 0);
          const dtDuong = occupiedDuong.reduce((acc, ob) => acc + dienTichGiao(rect, ob), 0);
          const ratio = Math.min(1, (dtSym + dtNha + dtDuong * 0.65) / areaBox);
          if (!best || symCnt < best.symCnt || (symCnt === best.symCnt && ratio < best.ratio)) {
            best = { ...c, symCnt, nhaCnt, ratio };
          }
        });

        // 0426cl8 (Claude): 4 góc đều đụng ký hiệu -> dò lưới cả khung bản đồ tìm chỗ trống ký hiệu (ưu tiên sát mép, ít nhà/đường),
        // để chú giải vẫn NẰM TRONG bản đồ thay vì đẩy ra cột trắng bên phải.
        // Chú giải to quá không lọt khe trống thì thu nhỏ dần (100% → 60%) rồi dò lại.
        let cgScale = 1;
        if (!best || best.symCnt > 0) {
          const laBanRect = { x: Wmap - 60, y: 0, w: 60, h: 64 };
          const buoc = 12;
          for (const k of [1, 0.88, 0.76, 0.66, 0.58]) {
            const w = wCG * k, h = hCG * k;
            let tot = null;
            for (let y = 10; y + h <= Hmap - 10; y += buoc) {
              for (let x = 10; x + w <= Wmap - 10; x += buoc) {
                const rect = { x, y, w, h };
                if (hinhChuNhatCatNhau(rect, ktPreviewRect) || hinhChuNhatCatNhau(rect, laBanRect)) continue;
                if (occupied.some(ob => hinhChuNhatCatNhau(rect, ob))) continue;
                const areaBox = Math.max(1, w * h);
                const dtNha = occupiedNha.reduce((acc, ob) => acc + dienTichGiao(rect, ob), 0);
                const dtDuong = occupiedDuong.reduce((acc, ob) => acc + dienTichGiao(rect, ob), 0);
                const ratio = Math.min(1, (dtNha + dtDuong * 0.65) / areaBox);
                const cachMep = Math.min(x - 10, Wmap - 10 - x - w, y - 10, Hmap - 10 - y - h);
                const diem = ratio + cachMep / 400; // sát mép được ưu tiên
                if (!tot || diem < tot.diem) {
                  tot = { ten: "luoi", x, y, symCnt: 0, nhaCnt: occupiedNha.reduce((acc, ob) => acc + (hinhChuNhatCatNhau(rect, ob) ? 1 : 0), 0), ratio, diem };
                }
              }
            }
            if (tot) { best = tot; cgScale = k; break; }
          }
        }

        let cgX, cgY;
        // 0426cl8 (Claude): ní chốt chú giải NẰM TRONG bản đồ. Chọn góc thưa nhất (ít nhà/đường nhất) miễn không che ký hiệu;
        // chỉ khi cả 4 góc đều che ký hiệu mới đẩy ra dải lề phải (Anti 0426u đẩy ra lề cả khi góc chỉ có nhà -> cột trắng to, bản đồ co lại).
        if (best && best.symCnt === 0) {
          cgX = best.x; cgY = best.y;
          soMonBiChe = 0;
          soNhaBiChe = best.nhaCnt;
          tyLeCheNhaDuong = Math.round(best.ratio * 100);
          viTriCG = best.ten;
        } else {
          // Góc nào cũng đông > 15% hoặc che ký hiệu -> đặt ngoài khung bản đồ ở dải lề phải (vẫn trong viền bản vẽ!)
          const wLe = Math.max(wCG + 18, wKT + 18);
          Wtong = Wmap + wLe;
          cgX = Wmap + 9;
          cgY = 10;
          soMonBiChe = 0;
          soNhaBiChe = 0;
          tyLeCheNhaDuong = 0;
          viTriCG = "dai_phai";
        }

        cgRect = { x: cgX - 6, y: cgY - 6, w: wCG * cgScale + 12, h: hCG * cgScale + 12 };
        // Vẽ hộp Chú giải
        const gParts = [];
        gParts.push(`<rect x="${cgX}" y="${cgY}" width="${wCG}" height="${hCG}" rx="2" fill="#ffffff" fill-opacity="0.92" stroke="#0f172a" stroke-width="1"/>`);
        gParts.push(`<rect x="${cgX}" y="${cgY}" width="${wCG}" height="${hTieu}" fill="#f1f5f9" stroke="#0f172a" stroke-width="0.8"/>`);
        gParts.push(`<text x="${cgX + 8}" y="${cgY + 14.5}" font-family="Arial,sans-serif" font-size="10" font-weight="700" fill="#0f172a">BẢNG CHÚ THÍCH</text>`);

        let curY = cgY + hTieu + 4;
        if (coMuiTen) {
          if (coMT1) {
            gParts.push(`<line x1="${cgX + 8}" y1="${curY + 7}" x2="${cgX + 34}" y2="${curY + 7}" stroke="#dc2626" stroke-width="2" marker-end="url(#pc08-ar-0)"/>`);
            gParts.push(`<text x="${cgX + 42}" y="${curY + 10.5}" font-family="Arial,sans-serif" font-size="${fontSz.toFixed(1)}" fill="#1e293b">Triển khai đội hình tại chỗ</text>`);
            curY += 16;
          }
          if (coMT2) {
            gParts.push(`<line x1="${cgX + 8}" y1="${curY + 7}" x2="${cgX + 20}" y2="${curY + 7}" stroke="#2563eb" stroke-width="1.8" stroke-dasharray="3 2"/>`);
            gParts.push(`<circle cx="${cgX + 23}" cy="${curY + 7}" r="2.6" fill="#fff" stroke="#2563eb" stroke-width="1.5"/>`);
            gParts.push(`<line x1="${cgX + 26}" y1="${curY + 7}" x2="${cgX + 38}" y2="${curY + 7}" stroke="#2563eb" stroke-width="2" marker-end="url(#pc08-ar-1)"/>`);
            gParts.push(`<text x="${cgX + 44}" y="${curY + 10.5}" font-family="Arial,sans-serif" font-size="${fontSz.toFixed(1)}" fill="#1e293b">Cơ động → vị trí đỗ → triển khai</text>`);
            curY += 16;
          }
          if (hienMauBuoc) {
            const buocArr = [...buocThucCo].sort((a, b) => a - b);
            buocArr.forEach((bi, idx) => {
              // 0426cl8: NĐ 105 ghi "theo từng giai đoạn" -> "Giai đoạn: ● 1 ● 2"
              if (idx === 0) gParts.push(`<text x="${cgX + 8}" y="${curY + 10.5}" font-family="Arial,sans-serif" font-size="${Math.max(8.2, fontSz - 0.5).toFixed(1)}" font-weight="700" fill="#0f172a">Giai đoạn:</text>`);
              const bx = cgX + 66 + idx * 30;
              const nhanB = bi >= 4 ? "5+" : `${bi + 1}`;
              gParts.push(`<circle cx="${bx}" cy="${curY + 7}" r="4" fill="${MAU_BUOC[bi]}"/>`);
              gParts.push(`<text x="${bx + 7}" y="${curY + 10.5}" font-family="Arial,sans-serif" font-size="${Math.max(8.2, fontSz - 0.5).toFixed(1)}" font-weight="700" fill="#0f172a">${nhanB}</text>`);
            });
            curY += 18;
          }
          gParts.push(`<line x1="${cgX + 6}" y1="${curY}" x2="${cgX + wCG - 6}" y2="${curY}" stroke="#cbd5e1" stroke-width="0.8"/>`);
          curY += 4;
        }

        const rowOffsets = [];
        let accY = curY;
        for (let r = 0; r < rows; r++) { rowOffsets.push(accY); accY += rowHeights[r]; }

        dsChuGiai.forEach((o, idx) => {
          const c = idx % cols, r = Math.floor(idx / cols);
          const gx = cgX + 8 + c * colW;
          const gy = rowOffsets[r];
          const rh = rowHeights[r];
          const mW = o.svg.match(/width="([\d.]+)"/), mH = o.svg.match(/height="([\d.]+)"/);
          const sw = mW ? +mW[1] : 30, sh = mH ? +mH[1] : 20;
          const sc = Math.min(26 / sw, (Math.min(rh, 22) - 4) / sh, 0.78);
          const inner = o.svg.replace(/^<svg[^>]*>/i, "").replace(/<\/svg>$/i, "")
            .replace(/url\(#kh-luoi\)/g, "url(#pc08-kh-luoi)").replace(/url\(#kh-cham\)/g, "url(#pc08-kh-cham)");
          gParts.push(`<g transform="translate(${(gx + 14 - sw * sc / 2).toFixed(1)},${(gy + rh / 2 - sh * sc / 2).toFixed(1)}) scale(${sc.toFixed(2)})">${inner}</g>`);
          const lines = linesPerItem[idx] || [o.ten];
          const lineStep = fontSz + 2.0;
          const startY = gy + rh / 2 - ((lines.length - 1) * lineStep) / 2 + fontSz * 0.34;
          if (lines.length === 1) {
            gParts.push(`<text x="${(gx + 32).toFixed(1)}" y="${startY.toFixed(1)}" font-family="Arial,sans-serif" font-size="${fontSz.toFixed(1)}" fill="#1e293b">${esc(lines[0])}</text>`);
          } else {
            const tspans = lines.map((ln, li) => `<tspan x="${(gx + 32).toFixed(1)}" dy="${li === 0 ? 0 : lineStep.toFixed(1)}">${esc(ln)}</tspan>`).join("");
            gParts.push(`<text x="${(gx + 32).toFixed(1)}" y="${startY.toFixed(1)}" font-family="Arial,sans-serif" font-size="${fontSz.toFixed(1)}" fill="#1e293b">${tspans}</text>`);
          }
        });

        if (coNgoaiMau) {
          const yNote = accY + 10;
          gParts.push(`<text x="${cgX + 8}" y="${yNote.toFixed(1)}" font-family="Arial,sans-serif" font-size="8.2" font-style="italic" fill="#475569">* ký hiệu bổ sung, ngoài bảng ký hiệu NĐ 105/2025</text>`);
        }
        cgBoxSvg = cgScale < 1
          ? `<g class="pc08-chu-giai-box" transform="translate(${cgX} ${cgY}) scale(${cgScale}) translate(${-cgX} ${-cgY})">${gParts.join("")}</g>`
          : `<g class="pc08-chu-giai-box">${gParts.join("")}</g>`;
      }

      // 12. La bàn Bắc + Thước tỷ lệ + Khung tên góc dưới phải
      const chonThuoc = [5, 10, 20, 50, 100, 200, 500].find(m => m * pxPerM >= 55) || 50;
      const wThuoc = Math.min(180, Math.round(chonThuoc * pxPerM));
      const laBan = `<g transform="translate(${Wmap - 32}, 32)">
        <circle cx="0" cy="0" r="16" fill="#fff" fill-opacity=".94" stroke="#1e293b" stroke-width="1.2"/>
        <polygon points="0,-11 4.5,3.5 0,0 -4.5,3.5" fill="#dc2626"/>
        <polygon points="0,11 4.5,3.5 0,0 -4.5,3.5" fill="#cbd5e1" stroke="#334155" stroke-width=".6"/>
        <text x="0" y="-14" font-family="Times New Roman,serif" font-size="10" font-weight="700" text-anchor="middle" fill="#0f172a">B</text>
      </g>`;
      const thuoc = `<g transform="translate(16, ${Hmap - 16})">
        <rect x="-5" y="-13" width="${wThuoc + 22}" height="21" rx="2" fill="#fff" fill-opacity=".92" stroke="#64748b" stroke-width=".8"/>
        <line x1="0" y1="0" x2="${wThuoc}" y2="0" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="0" y1="-3.5" x2="0" y2="3.5" stroke="#0f172a" stroke-width="1.4"/>
        <line x1="${wThuoc}" y1="-3.5" x2="${wThuoc}" y2="3.5" stroke="#0f172a" stroke-width="1.4"/>
        <text x="${wThuoc / 2}" y="-3.5" font-family="Arial,sans-serif" font-size="9.5" font-weight="700" text-anchor="middle" fill="#0f172a">${chonThuoc} m</text>
      </g>`;

      // Khung tên góc dưới phải (nằm trong viền bản vẽ)
      const ktX = Wtong - wKT - 8, ktY = Hmap - hKT - 8;
      const ktRect = { x: ktX - 6, y: ktY - 6, w: wKT + 12, h: hKT + 12 };

      // Vẽ nhãn tên đường vector SAU khi đã chốt hộp Chú giải & Khung tên (không bao giờ bị che cắt chữ!)
      const nhanDuongSvg = [];
      if ((kieuNen === "duong_pho" || kieuNen === "ban_do_mo") && duongCoTen.length) {
        const theoTen = new Map();
        const biCheBox = (mx, my, tenStr) => {
          const lbW = Math.max(78, String(tenStr || "").length * 6.8 + 18);
          const lbBox = { x: mx - lbW / 2 - 4, y: my - 11, w: lbW + 8, h: 22 };
          if (cgRect && hinhChuNhatCatNhau(lbBox, cgRect)) return true;
          if (hinhChuNhatCatNhau(lbBox, ktRect)) return true;
          const minR = Math.max(48, lbW / 2 + 16);
          if (tamKyHieu.some(([kx, ky]) => Math.hypot(kx - mx, ky - my) < minR)) return true;
          return occupied.some(ob => hinhChuNhatCatNhau(lbBox, ob));
        };
        duongCoTen.forEach(item => {
          const pts = item.pts;
          for (let i = 0; i < pts.length - 1; i++) {
            const a = xy(pts[i]), c = xy(pts[i + 1]);
            const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
            if (len < 34) continue;
            for (const f of [0.5, 0.25, 0.75, 0.15, 0.85]) {
              const mx = a[0] + (c[0] - a[0]) * f, my = a[1] + (c[1] - a[1]) * f;
              if (mx < 42 || mx > Wmap - 42 || my < 24 || my > Hmap - 24) continue;
              if (biCheBox(mx, my, item.ten)) continue;
              const cu = theoTen.get(item.ten);
              const score = len * (f === 0.5 ? 1.05 : 1);
              if (!cu || score > cu.score) {
                let ang = Math.atan2(c[1] - a[1], c[0] - a[0]) * 180 / Math.PI;
                if (ang > 90) ang -= 180;
                if (ang < -90) ang += 180;
                theoTen.set(item.ten, { mx, my, ang, len, score, ten: item.ten });
              }
            }
          }
        });
        const daDatNhan = [];
        theoTen.forEach(lb => {
          if (daDatNhan.some(p => Math.hypot(p.mx - lb.mx, p.my - lb.my) < 44)) return;
          daDatNhan.push(lb);
          nhanDuongSvg.push(`<text x="${lb.mx.toFixed(1)}" y="${(lb.my + 3).toFixed(1)}" transform="rotate(${lb.ang.toFixed(1)} ${lb.mx.toFixed(1)} ${lb.my.toFixed(1)})" font-family="Arial,sans-serif" font-size="10.5" font-weight="600" text-anchor="middle" fill="#334155" stroke="#ffffff" stroke-width="2.6" paint-order="stroke">${esc(lb.ten)}</text>`);
        });
      }
      const veKhungTen = () => {
      const KT = S.khung_ten || {};
      const tenGoc = (KT.ten && String(KT.ten).trim()) || (S.ten_pa && String(S.ten_pa).trim()) || "";
      const tenPA = tenGoc ? (t => t.length > 46 ? t.slice(0, 45) + "…" : t)(tenGoc) : "……………………………………";
      const ngayKT = KT.ngay ? String(KT.ngay).split("-").reverse().join("/") : "…/…/202…";
      const cat = (t, n) => (t = String(t || "").trim()) ? esc(t.length > n ? t.slice(0, n - 1) + "…" : t) : "";
      return `<g class="pc08-khung-ten">
        <rect x="${ktX}" y="${ktY}" width="${wKT}" height="${hKT}" fill="#ffffff" fill-opacity="0.95" stroke="#0f172a" stroke-width="1"/>
        <rect x="${ktX}" y="${ktY}" width="${wKT}" height="28" fill="#f1f5f9" stroke="#0f172a" stroke-width="0.8"/>
        <text x="${ktX + wKT / 2}" y="${ktY + 12.5}" font-family="Arial,sans-serif" font-size="8.4" font-weight="700" text-anchor="middle" fill="#0f172a">SƠ ĐỒ BỐ TRÍ LỰC LƯỢNG, PHƯƠNG TIỆN</text>
        <text x="${ktX + wKT / 2}" y="${ktY + 23}" font-family="Arial,sans-serif" font-size="8.4" font-weight="700" text-anchor="middle" fill="#0f172a">CHỮA CHÁY, CỨU NẠN, CỨU HỘ</text>
        <text x="${ktX + 6}" y="${ktY + 40}" font-family="Arial,sans-serif" font-size="${tenPA.length > 36 ? 7.4 : 8.5}" fill="#0f172a"><tspan font-weight="700">Phương án:</tspan> ${esc(tenPA)}</text>
        <text x="${ktX + 6}" y="${ktY + 53}" font-family="Arial,sans-serif" font-size="8.5" fill="#0f172a"><tspan font-weight="700">Cơ sở / Địa chỉ:</tspan> ${cat(KT.co_so, 40) || "………………………………"}</text>
        <text x="${ktX + 6}" y="${ktY + 66}" font-family="Arial,sans-serif" font-size="8.5" fill="#0f172a">${kemTyLe ? `<tspan font-weight="700">Tỷ lệ:</tspan> 1:${tyLeChuan}   ` : ""}<tspan font-weight="700">Ngày lập:</tspan> ${esc(ngayKT)}</text>
        <text x="${ktX + 6}" y="${ktY + 79}" font-family="Arial,sans-serif" font-size="8.5" fill="#0f172a"><tspan font-weight="700">Đơn vị lập:</tspan> ${cat(KT.don_vi, 40) || "……………………………………"}</text>
      </g>`;
      };
      const khungTen = veKhungTen();

      const defsMarkers = MAU_BUOC.map((m, i) =>
        `<marker id="pc08-ar-${i}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="${m}"/></marker>`
      ).join("") + '<marker id="pc08-ar-dai" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 1 L 10 5 L 0 9 Z" fill="#475569"/></marker>';
      const khDefs = (KH && KH.DEFS ? KH.DEFS.replace(/^<defs>|<\/defs>$/gi, "") : "")
        .replace(/id="kh-luoi"/g, 'id="pc08-kh-luoi"').replace(/id="kh-cham"/g, 'id="pc08-kh-cham"');
      const nuocPat = `<pattern id="pc08-nuoc" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#e0f2fe"/><circle cx="3" cy="4" r="1" fill="#38bdf8"/><circle cx="9" cy="10" r="1" fill="#38bdf8"/></pattern>`;

      const vachNganLe = Wtong > Wmap
        ? `<rect x="${Wmap}" y="0" width="${Wtong - Wmap}" height="${Hmap}" fill="#f8fafc"/><line x1="${Wmap}" y1="0" x2="${Wmap}" y2="${Hmap}" stroke="#0f172a" stroke-width="1"/>`
        : "";

      const ghiChuDuPhong = dungAnhNenDuPhong
        ? `<g transform="translate(${Wmap / 2}, ${Hmap - 8})"><rect x="-148" y="-12" width="296" height="16" rx="2" fill="#fff" fill-opacity=".9" stroke="#cbd5e1" stroke-width=".7"/><text x="0" y="-1" font-family="Arial,sans-serif" font-size="9" font-style="italic" text-anchor="middle" fill="#475569">Chưa lấy được đường OSM, đang dùng ảnh nền</text></g>`
        : "";

      // 0427cl7 (ní): chú thích, khung tên, la bàn, thước, ghi chú nền đều kéo tay được ở xem trước -> độ lệch lưu ở S.pc08_lech (đơn vị SVG)
      const LECH = (S.pc08_lech && typeof S.pc08_lech === "object") ? S.pc08_lech : {};
      const boc = (k, s) => {
        if (!s) return "";
        const l = Array.isArray(LECH[k]) ? LECH[k] : [0, 0];
        const dx = isFinite(+l[0]) ? +l[0] : 0, dy = isFinite(+l[1]) ? +l[1] : 0;
        return `<g data-keo="${k}" transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${s}</g>`;
      };
      let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wtong} ${Hmap}" width="${Wtong}" height="${Hmap}" class="pc08-sodo-svg">
        <defs>${khDefs}${nuocPat}${defsMarkers}<clipPath id="pc08-clip"><rect x="0" y="0" width="${Wmap}" height="${Hmap}"/></clipPath></defs>
        <rect x="0" y="0" width="${Wtong}" height="${Hmap}" fill="#ffffff"/>
        <g clip-path="url(#pc08-clip)">${lop.join("\n")}${nhanDuongSvg.join("\n")}</g>
        ${vachNganLe}
        <rect x="0.75" y="0.75" width="${Wtong - 1.5}" height="${Hmap - 1.5}" fill="none" stroke="#0f172a" stroke-width="1.5"/>
        ${boc("lb", laBan)}
        ${boc("tl", kemTyLe ? thuoc : "")}
        ${boc("gc", ghiChuDuPhong)}
        ${boc("cg", cgBoxSvg)}
        ${boc("kt", khungTen)}
      </svg>`;

      // 0426cl9 (ní): sơ đồ theo mẫu NĐ 105 là bản vẽ ĐEN TRẮNG -> đổi mọi màu có sắc độ sang xám (ảnh nền base64 không có '#', không bị đụng)
      const svgDenTrang = denTrang(svg);

      return {
        svg: svgDenTrang, ktCu: denTrang(khungTen), taoKhungTen: () => denTrang(veKhungTen()), W: Wtong, H: Hmap, Wmap, Hmap, b,
        coNen: !!(nenVT && nenVT.url) || !!nenDuongPhoMoUrl,
        dungAnhNenDuPhong,
        soDuongOSM: daVeDuong.size,
        soKH: dsChuGiai.length,
        soMonBiChe, soNhaBiChe, tyLeCheNhaDuong, viTriCG
      };
    }

    function svgSangPngDataUrl(svgStr, w, h, scale = 2) {
      return new Promise((resolve, reject) => {
        const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          try {
            const cv = document.createElement("canvas");
            cv.width = Math.round(w * scale);
            cv.height = Math.round(h * scale);
            const g = cv.getContext("2d");
            g.fillStyle = "#ffffff";
            g.fillRect(0, 0, cv.width, cv.height);
            g.drawImage(img, 0, 0, cv.width, cv.height);
            URL.revokeObjectURL(url);
            resolve(cv.toDataURL("image/png"));
          } catch (err) { URL.revokeObjectURL(url); reject(err); }
        };
        img.onerror = err => { URL.revokeObjectURL(url); reject(err); };
        img.src = url;
      });
    }

    // Dựng trang HTML in vector cho cả In và Xuất PDF (giữ 100% vector SVG, không đổi sang PNG)
    function taoHtmlInPdf(sodo, khoStr) {
      const sizeCss = khoStr || khoGiayChon || "A4 landscape";
      return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Sơ đồ bố trí lực lượng, phương tiện chữa cháy, cứu nạn, cứu hộ</title>
        <style>
          @page { size: ${sizeCss}; margin: 8mm; }
          * { box-sizing: border-box; }
          html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: #fff; overflow: hidden; }
          body { display: flex; justify-content: center; align-items: center; }
          /* 0427cl10 (ní: "chỉ A4 dọc được"): height:auto làm sơ đồ ngang cao hơn khổ ngang/A3 -> tràn sang trang 2.
             Cho SVG chiếm trọn vùng in, viewBox tự co giữ tỷ lệ (meet) -> luôn 1 trang, mọi khổ. */
          svg.pc08-sodo-svg { width: 100%; height: 100%; display: block; break-inside: avoid; }
        </style>
        </head><body>${sodo.svg}</body></html>`;
    }

    function inHoacXuatPdf(sodo, laPdf) {
      const docHtml = taoHtmlInPdf(sodo, khoGiayChon);
      // 0427cl10 (ní: "xuất pdf lại thành in", "cũng ko hiện hộp máy in"): bản exe — iframe ẩn trong WebView2 không mở được hộp in.
      // Nhờ lệnh Rust in_so_do: PDF lưu thẳng vào Tải về (vector, đúng khổ); In mở cửa sổ sơ đồ riêng + hộp In.
      const invoke = global.__TAURI__ && global.__TAURI__.core && global.__TAURI__.core.invoke;
      if (invoke) {
        const tenPA = (ctx.S.ten_pa || "phuong_an").replace(/[^\p{L}\p{N}_-]+/gu, "_").slice(0, 40);
        const ten = `SoDo_BoTri_LucLuong_${tenPA}_${new Date().toISOString().slice(0, 10)}`;
        if (laPdf && nhac) nhac(`Đang xuất PDF (${khoGiayChon})…`, 2500);
        invoke("in_so_do", { html: docHtml, ten, kho: khoGiayChon, cheDo: laPdf ? "pdf" : "in" })
          .then(duong => { if (laPdf && duong && global.baoDaLuu) global.baoDaLuu(String(duong).split(/[\\/]/).pop()); })
          .catch(e => { if (nhac) nhac("⚠ Không xuất được: " + e, 6000); try { console.error("in_so_do", e); } catch (_) {} });
        return;
      }
      const iframe = document.createElement("iframe");
      iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
      document.body.appendChild(iframe);
      const doc = iframe.contentDocument || iframe.contentWindow.document;
      doc.open(); doc.write(docHtml); doc.close();
      if (laPdf && nhac) nhac(`Đang mở hộp xuất PDF (${khoGiayChon}) — chọn "Lưu dưới dạng PDF" để tải file vector sắc nét.`, 4500);
      setTimeout(() => {
        try { iframe.contentWindow.focus(); iframe.contentWindow.print(); }
        finally { setTimeout(() => iframe.remove(), 1500); }
      }, 280);
    }

    async function taiAnhSoDo(sodo) {
      const pngUrl = await svgSangPngDataUrl(sodo.svg, sodo.W, sodo.H, 2);
      const tenPA = (ctx.S.ten_pa || "phuong_an").replace(/[^\p{L}\p{N}_-]+/gu, "_").slice(0, 40);
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `SoDo_BoTri_LucLuong_${tenPA}_${new Date().toISOString().slice(0, 10)}.png`;
      a.click();
      if (nhac) nhac("Đã tải ảnh Sơ đồ bố trí lực lượng, phương tiện chữa cháy, CNCH (.png).", 2600);
    }

    async function moXemTruoc() {
      dongChonVienXuat();
      let modal = document.getElementById("pc08-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "pc08-modal";
        modal.innerHTML = `
          <div class="pc08-hop" role="dialog" aria-label="Xem trước Sơ đồ bố trí lực lượng, phương tiện chữa cháy, cứu nạn, cứu hộ">
            <div class="pc08-bar">
              <b>Sơ đồ bố trí lực lượng, phương tiện chữa cháy, cứu nạn, cứu hộ</b>
              <div class="pc08-bar-nut"><button type="button" id="pc08-dong" title="Đóng (Esc)">✕</button></div>
            </div>
            <div class="pc08-cuon" style="display:flex;gap:14px;align-items:flex-start">
              <!-- 0426cl10 (ní): dồn hết nút sang cột trái cho gọn -->
              <div class="pc08-cot-trai">
                <div class="pc08-nhom">
                  <b>Xuất</b>
                  <button type="button" id="pc08-pdf" class="pri co-icon-xuat"><img class="xuat-ic-nut" src="hinh/ui/pdf_xuat.svg" alt="">Xuất PDF</button>
                  <div class="pc08-hang">
                    <button type="button" id="pc08-png" class="co-icon-xuat"><img class="xuat-ic-nut" src="hinh/ui/png_xuat.svg" alt="">Tải PNG</button>
                    <button type="button" id="pc08-in" class="co-icon-xuat"><img class="xuat-ic-nut" src="hinh/ui/in_xuat.svg" alt="">In</button>
                  </div>
                  <button type="button" id="pc08-sua-vien">✂ Sửa viền vùng vẽ</button>
                </div>
                <div class="pc08-nhom">
                  <b>Nền &amp; khổ giấy</b>
                  <select id="pc08-nen" title="Chọn nền bản đồ">
                    <option value="duong_pho">🗺 Nền đường phố (nét vector)</option>
                    <option value="ban_do_mo">🗺 Nền bản đồ mờ + nét vector</option>
                    <option value="ve_tinh">🛰 Nền ảnh vệ tinh</option>
                    <option value="trang">⬜ Nền trắng CAD</option>
                  </select>
                  <select id="pc08-kho" title="Chọn khổ giấy xuất PDF / In">
                    <option value="A4 landscape">A4 ngang</option>
                    <option value="A4 portrait">A4 dọc</option>
                    <option value="A3 landscape">A3 ngang</option>
                    <option value="A3 portrait">A3 dọc</option>
                  </select>
                </div>
                <div class="pc08-nhom">
                  <b>Hiện trên sơ đồ</b>
                  <label class="pc08-chk"><input type="checkbox" id="pc08-kem-cg" checked> Bảng chú thích</label>
                  <label class="pc08-chk" title="Không có trong mẫu NĐ 105, thêm nếu cần"><input type="checkbox" id="pc08-kem-mt"> Mũi tên triển khai <small>(ngoài mẫu)</small></label>
                  <label class="pc08-chk" title="Không có trong mẫu NĐ 105, thêm nếu cần"><input type="checkbox" id="pc08-kem-tl"> Tỷ lệ <small>(ngoài mẫu)</small></label>
                  <label class="pc08-chk" title="Người bị nạn (NN), lực lượng PCCC cơ sở (CS)… không có trong bảng ký hiệu NĐ 105; tick thì vẽ kèm, chú thích ghi dấu *"><input type="checkbox" id="pc08-kem-bs"> Ký hiệu bổ sung * <small>(ngoài mẫu)</small></label>
                  <small class="pc08-goi-keo">✋ Kéo bảng chú thích, khung tên, la bàn trên sơ đồ để dời chỗ.</small>
                  <button type="button" id="pc08-dat-lai-cho">↺ Đặt lại chỗ tự động</button>
                </div>
                <div class="pc08-nhom">
                  <b>Khung tên (góc dưới phải)</b>
                  <label>Phương án<input id="pc08-kt-ten" type="text"></label>
                  <label>Cơ sở / Địa chỉ<input id="pc08-kt-coso" type="text"></label>
                  <label>Ngày lập<input id="pc08-kt-ngay" type="date"></label>
                  <label>Đơn vị lập<input id="pc08-kt-donvi" type="text"></label>
                  <small>Để trống thì in dòng chấm để điền tay. Lưu cùng phương án.</small>
                </div>
              </div>
              <div class="pc08-anh-khung" id="pc08-trang" style="flex:1;min-width:0"></div>
            </div>
          </div>`;
        document.body.appendChild(modal);
        const dongModal = () => { modal.hidden = true; const tr = modal.querySelector("#pc08-trang"); if (tr) tr.innerHTML = ""; };
        modal.addEventListener("click", e => { if (e.target === modal) dongModal(); });
        modal.querySelector("#pc08-dong").onclick = dongModal;
        window.addEventListener("keydown", e => {
          if (e.key === "Escape") {
            if (vienBar) dongChonVienXuat();
            else if (!modal.hidden) dongModal();
          }
        });
      }

      const sNen = modal.querySelector("#pc08-nen");
      const sKho = modal.querySelector("#pc08-kho");
      const chkCg = modal.querySelector("#pc08-kem-cg");
      sNen.value = kieuNenChon;
      sKho.value = khoGiayChon;
      chkCg.checked = kemChuGiai;

      let sodoHienTai = null;
      let renderSeq = 0;
      // 0427cl7 (ní): kéo tay chú thích / khung tên / la bàn / thước / ghi chú nền trên bản xem trước; PNG, PDF, In dùng đúng chỗ đã kéo
      const ganKeoTay = trangEl => {
        const svgEl = trangEl.querySelector("svg.pc08-sodo-svg"); if (!svgEl) return;
        svgEl.querySelectorAll("[data-keo]").forEach(g => { g.style.cursor = "move"; });
        svgEl.addEventListener("pointerdown", e => {
          const g = e.target.closest && e.target.closest("[data-keo]"); if (!g || e.button !== 0) return;
          e.preventDefault();
          const k = g.dataset.keo;
          const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(g.getAttribute("transform") || "");
          const dx0 = m ? +m[1] : 0, dy0 = m ? +m[2] : 0;
          const ctmNgich = svgEl.getScreenCTM().inverse();
          const veSvg = ev => { const p = svgEl.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(ctmNgich); };
          const p0 = veSvg(e), bb = g.getBBox(), vb = svgEl.viewBox.baseVal;
          let dx = dx0, dy = dy0;
          g.classList.add("dang-keo");
          try { svgEl.setPointerCapture(e.pointerId); } catch (_) {}
          const di = ev => {
            const p = veSvg(ev);
            dx = Math.max(-bb.x, Math.min(vb.width - bb.x - bb.width, dx0 + p.x - p0.x));
            dy = Math.max(-bb.y, Math.min(vb.height - bb.y - bb.height, dy0 + p.y - p0.y));
            g.setAttribute("transform", `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
          };
          const tha = () => {
            svgEl.removeEventListener("pointermove", di); svgEl.removeEventListener("pointerup", tha); svgEl.removeEventListener("pointercancel", tha);
            g.classList.remove("dang-keo");
            const tf = `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`;
            ctx.S.pc08_lech = Object.assign({}, ctx.S.pc08_lech, { [k]: [+dx.toFixed(1), +dy.toFixed(1)] });
            if (sodoHienTai) sodoHienTai.svg = sodoHienTai.svg.replace(new RegExp(`data-keo="${k}" transform="[^"]*"`), () => `data-keo="${k}" transform="${tf}"`);
            if (typeof luuTam === "function") { try { luuTam(); } catch (_) {} }
          };
          svgEl.addEventListener("pointermove", di); svgEl.addEventListener("pointerup", tha); svgEl.addEventListener("pointercancel", tha);
        });
      };
      const veLai = async () => {
        const mySeq = ++renderSeq;
        const trangEl = modal.querySelector("#pc08-trang");
        const baoTrangThai = msg => {
          if (mySeq === renderSeq) {
            trangEl.innerHTML = `<p style="text-align:center;padding:48px;font-family:system-ui;color:#475569">${esc(msg)}</p>`;
          }
        };
        baoTrangThai("Đang dựng sơ đồ…");
        const kq = await veSoDoSVG(kieuNenChon, kemChuGiai, baoTrangThai);
        if (mySeq !== renderSeq) return;
        sodoHienTai = kq;
        trangEl.innerHTML = kq.svg;
        ganKeoTay(trangEl);
        // Lưu thống kê cho công cụ kiểm thử tự động
        trangEl.dataset.pc08Meta = JSON.stringify({
          soMonBiChe: kq.soMonBiChe, soNhaBiChe: kq.soNhaBiChe,
          tyLeCheNhaDuong: kq.tyLeCheNhaDuong, viTriCG: kq.viTriCG,
          soDuongOSM: kq.soDuongOSM, dungAnhNenDuPhong: kq.dungAnhNenDuPhong
        });
      };

      sNen.onchange = () => { kieuNenChon = sNen.value; veLai(); };
      sKho.onchange = () => { khoGiayChon = sKho.value; };
      chkCg.onchange = () => { kemChuGiai = chkCg.checked; veLai(); };
      // 0426cl9 (ní): nhập khung tên ở cột trái -> thay ngay nhóm khung tên trong SVG, không dựng lại cả sơ đồ
      const oKT = { ten: "#pc08-kt-ten", co_so: "#pc08-kt-coso", ngay: "#pc08-kt-ngay", don_vi: "#pc08-kt-donvi" };
      Object.entries(oKT).forEach(([k, sel]) => {
        const o = modal.querySelector(sel); if (!o) return;
        const KT = ctx.S.khung_ten || {};
        o.value = KT[k] != null ? KT[k] : (k === "ten" ? (ctx.S.ten_pa || "") : "");
        o.oninput = () => {
          ctx.S.khung_ten = Object.assign({}, ctx.S.khung_ten, { [k]: o.value });
          if (!sodoHienTai || !sodoHienTai.taoKhungTen) return;
          const moi = sodoHienTai.taoKhungTen();
          sodoHienTai.svg = sodoHienTai.svg.replace(sodoHienTai.ktCu, () => moi); // hàm thay: chữ có $& không bị hiểu là mẫu
          sodoHienTai.ktCu = moi;
          const tr = modal.querySelector("#pc08-trang"); if (tr) { tr.innerHTML = sodoHienTai.svg; ganKeoTay(tr); }
        };
      });
      const chkMt = modal.querySelector("#pc08-kem-mt"), chkTl = modal.querySelector("#pc08-kem-tl");
      if (chkMt) { chkMt.checked = kemMuiTen; chkMt.onchange = () => { kemMuiTen = chkMt.checked; veLai(); }; }
      const chkBs = modal.querySelector("#pc08-kem-bs");
      if (chkBs) { chkBs.checked = kemBoSung; chkBs.onchange = () => { kemBoSung = chkBs.checked; veLai(); }; }
      if (chkTl) { chkTl.checked = kemTyLe; chkTl.onchange = () => { kemTyLe = chkTl.checked; veLai(); }; }
      modal.querySelector("#pc08-sua-vien").onclick = () => batDauChonVienXuat();
      modal.querySelector("#pc08-dat-lai-cho").onclick = () => { delete ctx.S.pc08_lech; if (typeof luuTam === "function") { try { luuTam(); } catch (_) {} } veLai(); };
      modal.querySelector("#pc08-pdf").onclick = () => sodoHienTai && inHoacXuatPdf(sodoHienTai, true);
      modal.querySelector("#pc08-png").onclick = () => sodoHienTai && taiAnhSoDo(sodoHienTai);
      modal.querySelector("#pc08-in").onclick = () => sodoHienTai && inHoacXuatPdf(sodoHienTai, false);

      modal.hidden = false;
      await veLai();
    }

    return { batDauChonVienXuat, dongChonVienXuat, moXemTruoc, veSoDoSVG, taoHtmlInPdf };
  };
})(window);
