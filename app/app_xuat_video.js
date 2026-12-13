// Module Xuất Video diễn tập Phương án 1 — Chụp trực tiếp #ban-do thật (DOM/SVG ForeignObject Compositor, 0425p)
// Giống 100% từng pixel màn hình diễn tập Bước 4: đầy đủ xe CC, xe thang, xe bồn, xuồng, nạn nhân, cứu nạn, cháy vùng,
// dải ngăn cháy, lực lượng cơ sở, khớp nối, tia nước, lửa 4 khung, khói 3 khung, tro tàn và bong bóng thoại.
// Hỗ trợ 3 chế độ (khung vàng là gốc):
//   1. Toàn cảnh khung vàng (khít 100% mép khung vàng)
//   2. Cắt cận 16:9 kéo thả trong khung vàng
//   3. Bám theo 1 xe cụ thể
// Xuất 1-click không hỏi chia sẻ màn hình (canvas.captureStream + MediaRecorder -> .mp4 / .webm).
(function (global) {
  global.AppModules = global.AppModules || {};

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  function lngToX(lng, z) { return ((lng + 180) / 360) * 256 * Math.pow(2, z); }
  function latToY(lat, z) {
    const r = lat * Math.PI / 180;
    return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 256 * Math.pow(2, z);
  }
  function xToLng(x, z) { return (x / (256 * Math.pow(2, z))) * 360 - 180; }
  function yToLat(y, z) {
    const n = Math.PI - 2 * Math.PI * y / (256 * Math.pow(2, z));
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  }

  // Chuyển URL ảnh (cục bộ hoặc CORS) sang dataURL để nhúng sạch vào SVG foreignObject (tránh taint canvas)
  const dataUrlCache = new Map();
  async function anhSangDataUrl(src) {
    if (!src) return "";
    if (src.startsWith("data:")) return src;
    if (dataUrlCache.has(src)) return dataUrlCache.get(src);
    const p = new Promise(resolve => {
      const im = new Image();
      if (/^https?:\/\//i.test(src) && !src.startsWith(location.origin)) im.crossOrigin = "anonymous";
      im.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = im.naturalWidth || im.width || 64;
          c.height = im.naturalHeight || im.height || 64;
          c.getContext("2d").drawImage(im, 0, 0);
          resolve(c.toDataURL("image/png"));
        } catch { resolve(""); }
      };
      im.onerror = () => resolve("");
      im.src = src;
    });
    const out = await p;
    if (out) dataUrlCache.set(src, out);
    return out;
  }

  // Gom các rule CSS cần thiết cho Leaflet + hiệu ứng Bước 4 + bong bóng thoại
  let cssInlineCache = null;
  function layCssInline() {
    if (cssInlineCache != null) return cssInlineCache;
    let css = `
      .leaflet-pane, .leaflet-tile, .leaflet-marker-icon, .leaflet-marker-shadow, .leaflet-tile-container,
      .leaflet-pane > svg, .leaflet-pane > canvas, .leaflet-zoom-box, .leaflet-image-layer, .leaflet-layer {
        position: absolute; left: 0; top: 0;
      }
      .leaflet-container { overflow: hidden; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
      .leaflet-tile, .leaflet-marker-icon, .leaflet-marker-shadow { user-select: none; -webkit-user-drag: none; }
      .leaflet-overlay-pane svg { user-select: none; }
      .thoai-bb-wrap { pointer-events: none; }
      .thoai-bb {
        position: absolute; left: 0; bottom: 16px; transform: translateX(-50%);
        background: rgba(255,255,255,0.96); color: #0f172a;
        border: 1px solid rgba(15,23,42,0.16); border-radius: 7px;
        padding: 3px 8px; font: 700 11.5px/1.2 system-ui, Segoe UI, sans-serif;
        white-space: nowrap; box-shadow: 0 3px 10px rgba(15,23,42,0.16);
      }
      .nhan-hd-npc { display: none; }
    `;
    try {
      for (const sheet of Array.from(document.styleSheets || [])) {
        let rules = null;
        try { rules = sheet.cssRules; } catch { continue; }
        if (!rules) continue;
        for (const r of Array.from(rules)) {
          const t = r.cssText || "";
          if (/leaflet|thoai-bb|khop-noi|xe-so|tia-|trien-khai|vung-/.test(t) && !/@import/.test(t)) {
            css += "\n" + t;
          }
        }
      }
    } catch {}
    cssInlineCache = css;
    return css;
  }

  // 0426l (Claude, ní: "xuất video đợi 5 phút chắc chớt"): vẽ THẲNG từng ảnh / canvas / svg của #ban-do lên canvas xuất,
  // thay cho cách cũ (nhân bản cả cây DOM + nhúng mọi ảnh thành dataURL vào SVG foreignObject ~4 MB/khung, chỉ ~3,5 khung/giây).
  const anhCors = new Map(); // src ảnh ngoài (mảnh vệ tinh) -> Image tải kèm crossOrigin (không làm bẩn canvas)
  const svgNho = new Map();  // chuỗi svg -> Image đã giải mã
  function cungNguon(src) { return /^(data:|blob:)/.test(src) || src.startsWith(location.origin + "/"); }
  function napAnhCors(src) {
    if (anhCors.has(src)) return anhCors.get(src);
    const im = new Image(); im.crossOrigin = "anonymous";
    const o = { im, xong: false, loi: false };
    o.p = new Promise(r => { im.onload = () => { o.xong = true; r(); }; im.onerror = () => { o.loi = true; r(); }; });
    im.src = src; anhCors.set(src, o); return o;
  }
  function napSvg(el) {
    // 0426cl5 (Claude): bỏ transform/translate3d của chính thẻ svg trước khi chép. Vị trí đã lấy từ getBoundingClientRect;
    // để nguyên thì ảnh svg tự dịch thêm lần nữa -> vòng cháy, đường, nhà lệch khỏi icon (ní báo 09/12, rõ nhất ở Cắt cận).
    const ban = el.cloneNode(true);
    ban.style.removeProperty("transform"); ban.style.removeProperty("left"); ban.style.removeProperty("top"); ban.style.removeProperty("position");
    const s = new XMLSerializer().serializeToString(ban);
    let o = svgNho.get(s);
    if (!o) {
      if (svgNho.size > 400) svgNho.clear();
      const im = new Image(); o = { im, xong: false };
      o.p = new Promise(r => { im.onload = () => { o.xong = true; r(); }; im.onerror = () => r(); });
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
      svgNho.set(s, o);
    }
    return o;
  }
  const zSo = el => { const z = parseInt(getComputedStyle(el).zIndex, 10); return isFinite(z) ? z : 0; };
  // Ma trận tuyến tính cộng dồn (xoay / lật / co giãn) từ phần tử lên tới gốc
  function maTran(el, goc) {
    let a = 1, b = 0, c = 0, d = 1, op = 1; const loc = [];
    for (let n = el; n && n !== goc; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.transform && cs.transform !== "none") {
        const m = new DOMMatrix(cs.transform);
        const na = m.a * a + m.c * b, nb = m.b * a + m.d * b, nc = m.a * c + m.c * d, nd = m.b * c + m.d * d;
        a = na; b = nb; c = nc; d = nd;
      }
      op *= +cs.opacity;
      // bỏ drop-shadow (đo 09/12: bóng đổ làm mỗi khung chậm ~5 lần), giữ grayscale / brightness / blur
      if (cs.filter && cs.filter !== "none" && loc.length < 2) { const f = cs.filter.replace(/drop-shadow\((?:[^()]|\([^()]*\))*\)/g, "").trim(); if (f) loc.push(f); }
      if (cs.visibility === "hidden" || cs.display === "none") return null;
    }
    return { a, b, c, d, op, loc: loc.join(" ") };
  }
  async function veTrucTiep(mapEl, crop, W, H, g) {
    const R = mapEl.getBoundingClientRect();
    const k = W / crop.w, kY = H / crop.h;
    const mapPane = mapEl.querySelector(".leaflet-map-pane");
    // 1. gom món cần vẽ + khóa thứ tự lớp
    const ds = [];
    const tatCa = mapEl.querySelectorAll("img, canvas, svg");
    let i = 0;
    for (const el of tatCa) {
      i++;
      if (el.tagName.toLowerCase() === "svg" && el.parentElement && el.parentElement.closest("svg")) continue;
      if (el.closest(".xv-cat-handle, .leaflet-popup-pane, .leaflet-control-container")) continue;
      if (!el.getClientRects().length) continue;
      const r = el.getBoundingClientRect();
      if (r.right < R.left + crop.x - 50 || r.left > R.left + crop.x + crop.w + 50 || r.bottom < R.top + crop.y - 50 || r.top > R.top + crop.y + crop.h + 50) continue;
      let top = el; while (top.parentElement && top.parentElement !== mapEl) top = top.parentElement;
      let pane = null;
      if (mapPane && mapPane.contains(el) && el !== mapPane) { pane = el; while (pane.parentElement && pane.parentElement !== mapPane) pane = pane.parentElement; }
      let mon = el; if (pane) while (mon.parentElement && mon.parentElement !== pane) mon = mon.parentElement;
      ds.push({ el, r, khoa: [zSo(top), pane ? zSo(pane) : 0, pane ? zSo(mon) : 0, i] });
    }
    // chữ trong icon (số xe, bong bóng thoại, emoji)
    mapEl.querySelectorAll(".leaflet-marker-icon *, .leaflet-marker-icon").forEach(el => {
      if (!Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim())) return;
      if (!el.getClientRects().length) return;
      let pane = el; while (pane.parentElement && pane.parentElement !== mapPane) pane = pane.parentElement;
      const mon = el.closest(".leaflet-marker-icon");
      ds.push({ el, r: el.getBoundingClientRect(), chu: true, khoa: [zSo(mapPane), zSo(pane), zSo(mon) + 0.5, 1e9] });
    });
    ds.sort((p, q) => { for (let j = 0; j < 4; j++) if (p.khoa[j] !== q.khoa[j]) return p.khoa[j] - q.khoa[j]; return 0; });
    // 2. nạp trước ảnh ngoài + svg (lần đầu chờ, sau dùng lại)
    const cho = [];
    ds.forEach(o => {
      const tag = o.el.tagName.toLowerCase();
      if (tag === "img") { const s = o.el.currentSrc || o.el.src; if (s && !cungNguon(s)) { o.cors = napAnhCors(s); if (!o.cors.xong && !o.cors.loi) cho.push(o.cors.p); } }
      else if (tag === "svg") { o.svg = napSvg(o.el); if (!o.svg.xong) cho.push(o.svg.p); }
    });
    if (cho.length) await Promise.race([Promise.all(cho), new Promise(r => setTimeout(r, 4000))]);
    // 3. vẽ
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = "#1e293b"; g.fillRect(0, 0, W, H);
    for (const o of ds) {
      const el = o.el, tag = el.tagName.toLowerCase();
      const m = maTran(el, mapEl); if (!m || m.op <= 0.01) continue;
      const cx = (o.r.left + o.r.width / 2 - R.left - crop.x), cy = (o.r.top + o.r.height / 2 - R.top - crop.y);
      g.save();
      g.globalAlpha = Math.min(1, m.op);
      if (o.chu) {
        const cs = getComputedStyle(el);
        g.setTransform(k, 0, 0, kY, 0, 0);
        const x = o.r.left - R.left - crop.x, y = o.r.top - R.top - crop.y, w = o.r.width, h = o.r.height;
        const nen = cs.backgroundColor, rad = parseFloat(cs.borderTopLeftRadius) || 0, bw = parseFloat(cs.borderTopWidth) || 0;
        if (nen && !/rgba\(.*,\s*0\)$|transparent/.test(nen)) { g.fillStyle = nen; g.beginPath(); g.roundRect(x, y, w, h, Math.min(rad, h / 2)); g.fill(); }
        if (bw > 0) { g.strokeStyle = cs.borderTopColor; g.lineWidth = bw; g.beginPath(); g.roundRect(x + bw / 2, y + bw / 2, w - bw, h - bw, Math.min(rad, h / 2)); g.stroke(); }
        g.fillStyle = cs.color; g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(Array.from(el.childNodes).filter(n => n.nodeType === 3).map(n => n.textContent).join("").trim(), x + w / 2, y + h / 2 + 0.5);
        g.restore(); continue;
      }
      g.setTransform(k * m.a, kY * m.b, k * m.c, kY * m.d, cx * k, cy * kY);
      if (m.loc) g.filter = m.loc;
      const ow = el.offsetWidth || (el.width && el.width.baseVal ? el.width.baseVal.value : el.width) || o.r.width;
      const oh = el.offsetHeight || (el.height && el.height.baseVal ? el.height.baseVal.value : el.height) || o.r.height;
      try {
        if (tag === "canvas") g.drawImage(el, -ow / 2, -oh / 2, ow, oh);
        else if (tag === "svg") { if (o.svg && o.svg.xong) g.drawImage(o.svg.im, -ow / 2, -oh / 2, ow, oh); }
        else {
          const src = o.cors ? (o.cors.xong ? o.cors.im : null) : (el.complete && el.naturalWidth ? el : null);
          if (src) {
            const nw = src.naturalWidth || ow, nh = src.naturalHeight || oh, fit = getComputedStyle(el).objectFit;
            let dw = ow, dh = oh;
            if (fit === "contain") { const s = Math.min(ow / nw, oh / nh); dw = nw * s; dh = nh * s; }
            g.drawImage(src, -dw / 2, -dh / 2, dw, dh);
          }
        }
      } catch {}
      g.restore();
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "none"; g.globalAlpha = 1;
  }

  // 0426l (Claude): ghi MP4 (H.264) bằng WebCodecs — mã hóa theo nhịp máy chạy được, KHÔNG phải chờ thời gian thực như MediaRecorder.
  // Tự đóng gói MP4 tối giản (ftyp + moov + mdat, 1 track video, không cần thư viện ngoài).
  // 0426cl3 (Claude): chờ 1 nhịp vẽ nhưng có hạn. Cửa sổ thu nhỏ / tab nền thì requestAnimationFrame và setTimeout
  // bị trình duyệt hãm còn ~1 lần/giây (đo: xuất bò 1 khung/giây) -> dùng MessageChannel (không bị hãm) làm đồng hồ, chờ rAF tối đa 40 ms.
  function tick() { return new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); }); }
  async function nhuongKhung(hanMs = 40) {
    let xong = false; requestAnimationFrame(() => { xong = true; });
    const t0 = performance.now();
    while (!xong && performance.now() - t0 < hanMs) await tick();
  }
  function taoGhiMp4(W, H, fps) {
    // Đo trên máy ní (09/12): mã hóa phần mềm ~7 ms/khung, phần cứng ~33 ms/khung -> ưu tiên phần mềm
    const cfgs = [];
    ["prefer-software", "no-preference"].forEach(hw => [W * H > 1280 * 720 ? "avc1.640028" : "avc1.42E01F", "avc1.4D0028", "avc1.640028"].forEach(codec =>
      cfgs.push({ codec, width: W, height: H, bitrate: W * H > 1280 * 720 ? 6000000 : 3500000, framerate: fps, hardwareAcceleration: hw, avc: { format: "avc" } })));
    const mau = [], co = []; let moTa = null, loi = null, enc = null;
    return {
      async moi() {
        if (typeof VideoEncoder === "undefined") return false;
        for (const c of cfgs) {
          try { const r = await VideoEncoder.isConfigSupported(c); if (!r.supported) continue;
            enc = new VideoEncoder({
              output: (ch, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description && !moTa) moTa = new Uint8Array(meta.decoderConfig.description.buffer ? meta.decoderConfig.description.buffer.slice(meta.decoderConfig.description.byteOffset || 0, (meta.decoderConfig.description.byteOffset || 0) + meta.decoderConfig.description.byteLength) : meta.decoderConfig.description);
                const b = new Uint8Array(ch.byteLength); ch.copyTo(b); mau.push(b); co.push(ch.type === "key"); },
              error: e => { loi = e; }
            });
            enc.configure(c); return true;
          } catch {}
        }
        return false;
      },
      async them(canvas, i) {
        if (loi) throw loi;
        while (enc.encodeQueueSize > 6) await tick(); // không dùng setTimeout: bị hãm khi tab ở nền
        const f = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
        enc.encode(f, { keyFrame: i % (fps * 2) === 0 }); f.close();
      },
      async xong() {
        await enc.flush(); enc.close(); if (loi) throw loi;
        return dongGoiMp4(mau, co, moTa, W, H, fps);
      },
      huy() { try { enc && enc.close(); } catch {} }
    };
  }
  function dongGoiMp4(mau, co, avcC, W, H, fps) {
    const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
    const u16 = n => [(n >> 8) & 255, n & 255];
    const str = s => Array.from(s).map(c => c.charCodeAt(0));
    const hop = (ten, ...ph) => { const d = []; ph.forEach(p => { for (const x of p) d.push(x); }); return [...u32(d.length + 8), ...str(ten), ...d]; };
    const full = (ten, v, f, ...ph) => hop(ten, [v, (f >> 16) & 255, (f >> 8) & 255, f & 255], ...ph);
    const TS = fps * 1000, delta = 1000, N = mau.length, dur = N * delta, durMs = Math.round(N * 1000 / fps);
    const maTran = [...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x40000000)];
    const ftyp = hop("ftyp", str("isom"), u32(512), str("isomiso2avc1mp41"));
    const avc1 = hop("avc1", new Array(6).fill(0), u16(1), new Array(16).fill(0), u16(W), u16(H), u32(0x480000), u32(0x480000), u32(0), u16(1), new Array(32).fill(0), u16(0x18), u16(0xffff), hop("avcC", avcC || []));
    const stss = co.map((k, i) => k ? i + 1 : 0).filter(Boolean);
    const taoMoov = off => hop("moov",
      full("mvhd", 0, 0, u32(0), u32(0), u32(1000), u32(durMs), u32(0x10000), u16(0x100), new Array(10).fill(0), maTran, new Array(24).fill(0), u32(2)),
      hop("trak",
        full("tkhd", 0, 3, u32(0), u32(0), u32(1), u32(0), u32(durMs), new Array(8).fill(0), u16(0), u16(0), u16(0), u16(0), maTran, u32(W * 65536), u32(H * 65536)),
        hop("mdia",
          full("mdhd", 0, 0, u32(0), u32(0), u32(TS), u32(dur), u16(0x55c4), u16(0)),
          full("hdlr", 0, 0, u32(0), str("vide"), new Array(12).fill(0), str("VideoHandler"), [0]),
          hop("minf",
            full("vmhd", 0, 1, new Array(8).fill(0)),
            hop("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))),
            hop("stbl",
              full("stsd", 0, 0, u32(1), avc1),
              full("stts", 0, 0, u32(1), u32(N), u32(delta)),
              full("stss", 0, 0, u32(stss.length), ...stss.map(u32)),
              full("stsc", 0, 0, u32(1), u32(1), u32(N), u32(1)),
              full("stsz", 0, 0, u32(0), u32(N), ...mau.map(m => u32(m.length))),
              full("stco", 0, 0, u32(1), u32(off)))))));
    const moov0 = taoMoov(0);
    const moov = taoMoov(ftyp.length + moov0.length + 8);
    const tong = mau.reduce((s, m) => s + m.length, 0);
    return new Blob([new Uint8Array(ftyp), new Uint8Array(moov), new Uint8Array(u32(tong + 8)), new Uint8Array(str("mdat")), ...mau], { type: "video/mp4" });
  }

  global.AppModules.taoXuatVideo = function taoXuatVideo(ctx) {
    const { map, dsDam, datT, chayDung, tDung, fmtGiay, nhac, layCanh, mauXe } = ctx;
    const L = global.L;
    let panel = null;
    let hopTienTrinh = null;
    let cheDoQuay = "khung_vang"; // "khung_vang" | "cat_can" | "bam_xe"
    let xeBamId = null;
    let tocDoQuay = 5;
    let doPhanGiai = "720p"; // "720p" | "1080p"
    let kemChuThich = false; // 0426cl8 (ní): tùy chọn kèm bảng chú thích trong video
    let cgVideo = new Map(); // khóa -> { ten, img, loai } tích lũy dần: món nào hiện ra trong khung thì thêm vào bảng

    // 0426cl8: gom món đang hiện trong khung quay -> bảng chú thích hình + tên.
    // Lúc chạy diễn tập các marker được vẽ lại không mang _loai, nên đặt tên theo FILE HÌNH (xe tra danh mục THONG_SO.xe, người theo vai).
    const TEN_HINH = {
      chi_huy: "Chỉ huy", chien_si: "Chiến sĩ", binh_tho: "Chiến sĩ mang bình thở", cam_lang: "Chiến sĩ cầm lăng", lai_xe: "Lái xe",
      canh_gioi: "Cảnh giới", trinh_sat: "Trinh sát", so_cuu: "Sơ cứu", y_te: "Nhân viên y tế", csgt: "Cảnh sát giao thông", dien_luc: "Điện lực",
      dan_phong: "Lực lượng dân phòng", bien_phong: "Bộ đội Biên phòng", kiem_lam: "Lực lượng Kiểm lâm", nan_nhan: "Người bị nạn", diu: "Dìu người bị nạn", khieng_cang: "Khiêng cáng",
      lang_gia: "Lăng giá", lua: "Đám cháy", khoi: "Khói", cong: "Cổng vào", tru_nuoc: "Trụ nước chữa cháy"
    };
    function tenTheoHinh(src) {
      const tep = (src.split("?")[0].split("/").pop() || "").replace(/\.(png|svg|webp|jpg)$/i, "");
      const xe = window.THONG_SO && (window.THONG_SO.xe || []).find(v => v.ma === tep);
      if (xe) return { khoa: "xe:" + tep, ten: String(xe.ten).replace(/\s*\(.*\)\s*$/, "") };
      if (TEN_HINH[tep]) return { khoa: tep, ten: TEN_HINH[tep] };
      // ảnh động: chien_si_chay_3, lua_2, binh_tho_chay_1 -> vai gốc dài nhất khớp tiền tố
      const goc = Object.keys(TEN_HINH).filter(k => tep.startsWith(k + "_")).sort((x, y) => y.length - x.length)[0];
      return goc ? { khoa: goc, ten: TEN_HINH[goc] } : null;
    }
    function gomChuThich(mapEl, crop) {
      map.eachLayer(l => {
        if (l instanceof L.Polyline && !(l instanceof L.Polygon)) {
          const c = String((l.options && l.options.color) || "").toLowerCase();
          if (!cgVideo.has("voi") && /^#(1d7cf2|4aa3ff|1f4f8a|0284c7|2563eb|3b82f6|1d4ed8|60a5fa|38bdf8|0ea5e9)/.test(c) && (l.getLatLngs() || []).length > 1) {
            cgVideo.set("voi", { ten: "Đường vòi chữa cháy", loai: "voi", mau: c });
          }
          return;
        }
        if (!l.getLatLng) return;
        const el = l.getElement && l.getElement();
        const img = el && el.querySelector && el.querySelector("img");
        if (!img || !img.complete || !img.naturalWidth) return;
        const p = map.latLngToContainerPoint(l.getLatLng());
        if (p.x < crop.x || p.y < crop.y || p.x > crop.x + crop.w || p.y > crop.y + crop.h) return;
        const tt = tenTheoHinh(img.getAttribute("src") || "");
        if (!tt || cgVideo.has(tt.khoa)) return;
        cgVideo.set(tt.khoa, { ten: tt.ten.length > 40 ? tt.ten.slice(0, 39) + "…" : tt.ten, img, loai: "anh" });
      });
    }
    function veChuThichVideo(g, W, H) {
      const ds = [...cgVideo.values()];
      if (!ds.length) return;
      const k = W / 1280, rowH = 26 * k, pad = 10 * k, icon = 22 * k;
      g.save();
      g.font = `600 ${Math.round(12.5 * k)}px system-ui, Segoe UI, sans-serif`;
      const wChu = Math.max(...ds.map(o => g.measureText(o.ten).width), g.measureText("CHÚ THÍCH").width);
      const w = pad * 2 + icon + 8 * k + wChu, h = pad * 2 + 18 * k + ds.length * rowH;
      const x = W - w - 14 * k, y = H - h - 14 * k;
      g.fillStyle = "rgba(255,255,255,0.94)"; g.strokeStyle = "rgba(15,23,42,0.18)"; g.lineWidth = 1;
      g.beginPath(); g.roundRect(x, y, w, h, 8 * k); g.fill(); g.stroke();
      g.fillStyle = "#0f172a"; g.textBaseline = "middle";
      g.font = `800 ${Math.round(12 * k)}px system-ui, Segoe UI, sans-serif`;
      g.fillText("CHÚ THÍCH", x + pad, y + pad + 7 * k);
      g.font = `600 ${Math.round(12.5 * k)}px system-ui, Segoe UI, sans-serif`;
      ds.forEach((o, i) => {
        const cy = y + pad + 18 * k + i * rowH + rowH / 2;
        if (o.loai === "voi") {
          g.strokeStyle = o.mau || "#2563eb"; g.lineWidth = 3 * k;
          g.beginPath(); g.moveTo(x + pad, cy); g.lineTo(x + pad + icon, cy); g.stroke();
        } else if (o.img && o.img.complete && o.img.naturalWidth) {
          const r = o.img.naturalWidth / o.img.naturalHeight || 1;
          const iw = r >= 1 ? icon : icon * r, ih = r >= 1 ? icon / r : icon;
          try { g.drawImage(o.img, x + pad + (icon - iw) / 2, cy - ih / 2, iw, ih); } catch (e) { }
        }
        g.fillStyle = "#0f172a";
        g.fillText(o.ten, x + pad + icon + 8 * k, cy);
      });
      g.restore();
    }

    let lopCat = null;
    let khungCat = null; // [s, w, n, e]
    // 0426cl6 (Claude, ní chọn "Máy quay theo mốc" 09/12): nhiều mốc máy quay {t: phút, b: [s,w,n,e]} lưu trong phương án.
    // Lúc xuất: bản đồ PHÓNG THẬT tới khung của mốc (ảnh nét, không phóng ảnh chụp), giữ yên rồi lia mượt sang mốc kế.
    const dsMoc = () => { const S = ctx.S; if (!Array.isArray(S.moc_quay)) S.moc_quay = []; return S.moc_quay; };
    const mocXep = () => dsMoc().filter(m => m && isFinite(m.t) && Array.isArray(m.b) && m.b.length === 4).slice().sort((a, b) => a.t - b.t);
    let henGioMoc = null;
    const em = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
    // khung máy quay ở phút t (nội suy theo mốc); chuyenPhut = thời gian lia (phút mô phỏng)
    function khungTheoMoc(t, chuyenPhut) {
      const ds = mocXep(); if (!ds.length) return { b: khungCat, lia: null }; // chưa có mốc: 1 khung xanh, vẫn phóng thật cho nét
      if (t <= ds[0].t || ds.length === 1) return { b: ds[0].b, lia: null };
      for (let i = 0; i < ds.length - 1; i++) {
        const a = ds[i], b = ds[i + 1];
        if (t > b.t) continue;
        const lia = Math.min(chuyenPhut, (b.t - a.t) * 0.6), t0 = b.t - lia;
        if (t <= t0) return { b: a.b, lia: null };
        const f = em((t - t0) / Math.max(1e-6, lia)), z = 18;
        const cA = [lngToX((a.b[1] + a.b[3]) / 2, z), latToY((a.b[0] + a.b[2]) / 2, z)], cB = [lngToX((b.b[1] + b.b[3]) / 2, z), latToY((b.b[0] + b.b[2]) / 2, z)];
        const wA = Math.abs(lngToX(a.b[3], z) - lngToX(a.b[1], z)), wB = Math.abs(lngToX(b.b[3], z) - lngToX(b.b[1], z));
        const cx = cA[0] + (cB[0] - cA[0]) * f, cy = cA[1] + (cB[1] - cA[1]) * f;
        const w = Math.exp(Math.log(wA) + (Math.log(wB) - Math.log(wA)) * f), h = w * 9 / 16; // co giãn theo log cho cảm giác zoom đều
        return { b: [yToLat(cy + h / 2, z), xToLng(cx - w / 2, z), yToLat(cy - h / 2, z), xToLng(cx + w / 2, z)], lia: [a.b, b.b] };
      }
      return { b: ds[ds.length - 1].b, lia: null };
    }
    // nấc zoom ôm vừa khung; trần ZOOM_NET vì ảnh vệ tinh thật chỉ tới ~nấc 18-19, phóng hơn chỉ mờ thêm và tải nặng
    const ZOOM_NET = 20;
    const zKhung = b => Math.min(ZOOM_NET, map.getMaxZoom(), map.getBoundsZoom([[b[0], b[1]], [b[2], b[3]]], false, L.point(8, 8)));
    // chờ mảnh ảnh vệ tinh trong khung tải xong (tối đa hanMs) - không dùng setTimeout vì bị hãm khi tab ở nền
    async function choManhAnh(mapEl, hanMs) {
      const t0 = performance.now();
      while (performance.now() - t0 < hanMs) {
        if (!mapEl.querySelector("img.leaflet-tile:not(.leaflet-tile-loaded)")) return;
        await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
      }
    }

    let dangQuay = false;
    let huyQuay = false;
    let dungSom = false;

    function layKhungVangGoc() {
      const S = ctx.S;
      if (S && S.vung && Array.isArray(S.vung.b) && S.vung.b.length === 4) {
        return [[S.vung.b[0], S.vung.b[1]], [S.vung.b[2], S.vung.b[3]]];
      }
      const pts = [];
      dsDam().forEach(d => pts.push([d.lat, d.lng]));
      (S.xe || []).forEach(x => pts.push([x.lat, x.lng]));
      (S.thiet_bi || []).filter(t => t.nhom === "xe").forEach(t => pts.push([t.lat, t.lng]));
      (S.chay_vung || []).forEach(v => (v.diem || []).forEach(p => pts.push(p)));
      if (!pts.length) {
        const c = map ? map.getCenter() : { lat: 16.4637, lng: 107.5909 };
        return [[c.lat - 0.0008, c.lng - 0.0012], [c.lat + 0.0008, c.lng + 0.0012]];
      }
      let s = Infinity, w = Infinity, n = -Infinity, e = -Infinity;
      pts.forEach(p => { if (p[0] < s) s = p[0]; if (p[0] > n) n = p[0]; if (p[1] < w) w = p[1]; if (p[1] > e) e = p[1]; });
      const padLat = Math.max(0.00028, (n - s) * 0.25);
      const padLng = Math.max(0.00042, (e - w) * 0.25);
      return [[s - padLat, w - padLng], [n + padLat, e + padLng]];
    }

    function khoiTaoKhungCat() {
      const kv = layKhungVangGoc();
      const sV = kv[0][0], wV = kv[0][1], nV = kv[1][0], eV = kv[1][1];
      const dam0 = dsDam()[0];
      const latC = dam0 ? Math.max(sV, Math.min(nV, dam0.lat)) : (sV + nV) / 2;
      const lngC = dam0 ? Math.max(wV, Math.min(eV, dam0.lng)) : (wV + eV) / 2;
      const z = 18;
      const dxV = Math.abs(lngToX(eV, z) - lngToX(wV, z));
      const dyV = Math.abs(latToY(sV, z) - latToY(nV, z));
      const wPx = Math.max(80, Math.min(dxV * 0.55, dyV * 0.55 * 16 / 9));
      const hPx = wPx * 9 / 16;
      const cx = lngToX(lngC, z), cy = latToY(latC, z);
      khungCat = [
        yToLat(cy + hPx / 2, z),
        xToLng(cx - wPx / 2, z),
        yToLat(cy - hPx / 2, z),
        xToLng(cx + wPx / 2, z)
      ];
    }

    function xoaKhungCatTrenMap() {
      if (lopCat && map) { map.removeLayer(lopCat); lopCat = null; }
    }

    function veKhungCatTrenMap() {
      xoaKhungCatTrenMap();
      if (!map || !L || cheDoQuay !== "cat_can") return;
      if (!khungCat) khoiTaoKhungCat();
      lopCat = L.layerGroup().addTo(map);
      const b = [[khungCat[0], khungCat[1]], [khungCat[2], khungCat[3]]];
      const rect = L.rectangle(b, {
        color: "#047857", weight: 2.5, dashArray: "6 5",
        fillColor: "#10b981", fillOpacity: 0.10, interactive: false
      }).addTo(lopCat);

      const mkHandle = (ll, cursor, html) => L.marker(ll, {
        draggable: true,
        zIndexOffset: 980,
        icon: L.divIcon({
          className: "xv-cat-handle",
          iconSize: [18, 18], iconAnchor: [9, 9],
          html: html || `<div style="width:14px;height:14px;border-radius:4px;background:#fff;border:2.5px solid #047857;box-shadow:0 2px 6px rgba(15,23,42,.25);cursor:${cursor};"></div>`
        })
      }).addTo(lopCat);

      const tam = [(khungCat[0] + khungCat[2]) / 2, (khungCat[1] + khungCat[3]) / 2];
      const mGiua = mkHandle(tam, "move", `<div style="width:22px;height:22px;border-radius:50%;background:#047857;color:#fff;border:2px solid #fff;box-shadow:0 2px 8px rgba(15,23,42,.3);display:grid;place-items:center;font:700 11px/1 system-ui;cursor:move;">✥</div>`);
      const mGoc = mkHandle([khungCat[0], khungCat[3]], "nwse-resize");

      const capNhatHinh = () => {
        rect.setBounds([[khungCat[0], khungCat[1]], [khungCat[2], khungCat[3]]]);
        mGiua.setLatLng([(khungCat[0] + khungCat[2]) / 2, (khungCat[1] + khungCat[3]) / 2]);
        mGoc.setLatLng([khungCat[0], khungCat[3]]);
      };

      mGiua.on("drag", e => {
        const p = e.target.getLatLng();
        const dLat = (khungCat[2] - khungCat[0]) / 2;
        const dLng = (khungCat[3] - khungCat[1]) / 2;
        khungCat = [p.lat - dLat, p.lng - dLng, p.lat + dLat, p.lng + dLng];
        capNhatHinh();
      });

      mGoc.on("drag", e => {
        const p = e.target.getLatLng();
        const z = 18;
        const latC = (khungCat[0] + khungCat[2]) / 2;
        const lngC = (khungCat[1] + khungCat[3]) / 2;
        const cx = lngToX(lngC, z), cy = latToY(latC, z);
        const halfW = Math.max(36, Math.abs(lngToX(p.lng, z) - cx));
        const halfH = halfW * 9 / 16;
        khungCat = [
          yToLat(cy + halfH, z),
          xToLng(cx - halfW, z),
          yToLat(cy - halfH, z),
          xToLng(cx + halfW, z)
        ];
        capNhatHinh();
      });
    }

    function dsXeCoTheBam() {
      const S = ctx.S;
      const ra = [];
      (S.xe || []).forEach((x, i) => {
        const m = typeof mauXe === "function" ? mauXe(x.mau) : null;
        ra.push({ id: String(x.id), loai: "xe", ten: `Xe ${i + 1}${m && m.ten ? " (" + m.ten + ")" : ""}` });
      });
      (S.thiet_bi || []).filter(t => t.nhom === "xe").forEach((t, i) => {
        ra.push({ id: "tb_" + t.id, loai: "tb", rawId: t.id, ten: t.ten || ("Xe chuyên dụng " + (i + 1)) });
      });
      return ra;
    }

    function layViTriXeBam(canh) {
      if (!xeBamId) return null;
      if (canh && Array.isArray(canh.xe)) {
        const f = canh.xe.find(x => String(x.id) === String(xeBamId) && x.vi_tri);
        if (f) return f.vi_tri;
      }
      const x0 = (ctx.S.xe || []).find(x => String(x.id) === String(xeBamId));
      if (x0) return [x0.lat, x0.lng];
      if (String(xeBamId).startsWith("tb_")) {
        const rid = String(xeBamId).slice(3);
        const tb = (ctx.S.thiet_bi || []).find(t => String(t.id) === rid);
        if (tb) return [tb.lat, tb.lng];
      }
      return null;
    }

    function chonMime() {
      if (typeof MediaRecorder === "undefined") return null;
      const ds = [
        { mime: "video/mp4;codecs=avc1.42E01E", ext: "mp4" },
        { mime: "video/mp4", ext: "mp4" },
        { mime: "video/webm;codecs=vp9", ext: "webm" },
        { mime: "video/webm;codecs=vp8", ext: "webm" },
        { mime: "video/webm", ext: "webm" },
      ];
      for (const m of ds) {
        try { if (MediaRecorder.isTypeSupported(m.mime)) return m; } catch {}
      }
      return { mime: "", ext: "webm" };
    }

    // Chụp trực tiếp toàn bộ cây DOM/SVG/Canvas của #ban-do (Phương án 1 — đủ 100% đối tượng & hiệu ứng Bước 4)
    async function chupBanDoLive(mapEl, cropRect, W, H, gOut, tenCheDo, tPhut, tEnd) {
      const mw = mapEl.clientWidth || 960;
      const mh = mapEl.clientHeight || 540;
      const pane = mapEl.querySelector(".leaflet-map-pane");
      if (!pane) return;

      const sx = Math.max(0, Math.min(mw - 2, cropRect.x)), sy = Math.max(0, Math.min(mh - 2, cropRect.y));
      await veTrucTiep(mapEl, { x: sx, y: sy, w: Math.max(2, Math.min(mw - sx, cropRect.w)), h: Math.max(2, Math.min(mh - sy, cropRect.h)) }, W, H, gOut);

      // Vẽ HUD tông trắng gọn (tên phương án + đồng hồ diễn biến)
      const S = ctx.S;
      const tenPa = (S.ten_pa && S.ten_pa.trim()) ? S.ten_pa.trim() : "Diễn tập phương án PCCC & CNCH";
      gOut.save();
      gOut.font = "700 14px system-ui, Segoe UI, sans-serif";
      const wTen = gOut.measureText(tenPa).width + 24;
      gOut.fillStyle = "rgba(255,255,255,0.94)"; gOut.strokeStyle = "rgba(15,23,42,0.14)"; gOut.lineWidth = 1;
      gOut.beginPath(); gOut.roundRect(14, 14, wTen, 30, 8); gOut.fill(); gOut.stroke();
      gOut.fillStyle = "#0f172a"; gOut.textBaseline = "middle";
      gOut.fillText(tenPa, 26, 29);

      const nhanT = `${fmtGiay(tPhut)} / ${fmtGiay(tEnd)}${tenCheDo ? "  ·  " + tenCheDo : ""}`;
      gOut.font = "600 13px system-ui, Segoe UI, sans-serif";
      const wHud = gOut.measureText(nhanT).width + 26;
      gOut.fillStyle = "rgba(255,255,255,0.94)";
      gOut.beginPath(); gOut.roundRect(14, H - 44, wHud, 30, 8); gOut.fill(); gOut.stroke();
      gOut.fillStyle = "#0f172a";
      gOut.fillText(nhanT, 27, H - 29);
      gOut.restore();
      if (kemChuThich) { gomChuThich(mapEl, cropRect); veChuThichVideo(gOut, W, H); }
    }

    function hienHopTienTrinh() {
      if (hopTienTrinh) hopTienTrinh.remove();
      hopTienTrinh = document.createElement("div");
      hopTienTrinh.id = "xv-bar";
      hopTienTrinh.style.cssText = "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2500;min-width:340px;max-width:92vw;padding:12px 16px;background:rgba(255,255,255,.98);border:1px solid rgba(15,23,42,.15);border-radius:10px;box-shadow:0 12px 32px rgba(15,23,42,.18);display:flex;flex-direction:column;gap:8px;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a;";
      hopTienTrinh.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <b id="xv-tt-chu" style="font-size:13px;">Đang chuẩn bị khung hình diễn tập...</b>
          <span id="xv-tt-pct" style="font-size:12px;font-weight:700;color:#047857;">0%</span>
        </div>
        <div style="width:100%;height:7px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
          <div id="xv-tt-fill" style="width:0%;height:100%;background:#047857;transition:width .1s;"></div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" id="xv-dung-som" style="height:28px;padding:0 10px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:12px;font-weight:600;cursor:pointer;">Dừng &amp; lưu ngay</button>
          <button type="button" id="xv-huy-quay" style="height:28px;padding:0 10px;border-radius:6px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;font-size:12px;font-weight:600;cursor:pointer;">Hủy</button>
        </div>
      `;
      document.body.appendChild(hopTienTrinh);
      hopTienTrinh.querySelector("#xv-dung-som").onclick = () => { dungSom = true; };
      hopTienTrinh.querySelector("#xv-huy-quay").onclick = () => { huyQuay = true; };
    }

    function capNhatTienTrinh(chu, pct) {
      if (!hopTienTrinh) return;
      const c = hopTienTrinh.querySelector("#xv-tt-chu");
      const p = hopTienTrinh.querySelector("#xv-tt-pct");
      const f = hopTienTrinh.querySelector("#xv-tt-fill");
      if (c) c.textContent = chu;
      const v = Math.max(0, Math.min(100, Math.round(pct)));
      if (p) p.textContent = v + "%";
      if (f) f.style.width = v + "%";
    }

    function dongHopTienTrinh() {
      if (hopTienTrinh) { hopTienTrinh.remove(); hopTienTrinh = null; }
    }

    async function batDauQuay() {
      if (dangQuay || !map) return;
      const mimeInfo = chonMime();
      if (!mimeInfo) {
        if (nhac) nhac("⚠ Trình duyệt chưa hỗ trợ xuất video (MediaRecorder).", 4500);
        return;
      }
      if (ctx.dangChay && ctx.dangChay()) chayDung();

      const mapEl = map.getContainer();
      cgVideo = new Map();
      // Đám cháy lúc chạy vẽ bằng lớp hiệu ứng (không có <img> trong marker) -> có điểm cháy thì đưa sẵn vào bảng.
      if (ctx.S.chay && ctx.S.chay.lat != null) {
        const anhLua = new Image(); anhLua.src = "hinh/hieu_ung/lua_1.png";
        cgVideo.set("lua", { ten: "Đám cháy", img: anhLua, loai: "anh" });
      }
      const kv = layKhungVangGoc();
      let khungChinh = (cheDoQuay === "cat_can" && khungCat) ? [[khungCat[0], khungCat[1]], [khungCat[2], khungCat[3]]] : kv;
      if (cheDoQuay === "cat_can" && !khungCat) khoiTaoKhungCat();
      const coMoc = cheDoQuay === "cat_can";
      const tenCheDo = cheDoQuay === "khung_vang" ? "Toàn cảnh khung vàng"
        : (cheDoQuay === "cat_can" ? (mocXep().length > 1 ? "Máy quay theo mốc" : "Cận cảnh khu vực") : ("Bám theo " + ((dsXeCoTheBam().find(v => v.id === String(xeBamId)) || {}).ten || "xe")));

      let W = doPhanGiai === "1080p" ? 1920 : 1280;
      let H = doPhanGiai === "1080p" ? 1080 : 720;
      if (cheDoQuay === "khung_vang") {
        const dxV = Math.abs(lngToX(kv[1][1], 18) - lngToX(kv[0][1], 18));
        const dyV = Math.abs(latToY(kv[0][0], 18) - latToY(kv[1][0], 18));
        const ty = dxV / Math.max(1, dyV);
        const canhMax = doPhanGiai === "1080p" ? 1920 : 1280; // 0426cl12: cạnh dài đúng nhãn HD/Full HD
        if (ty >= 1) { W = canhMax; H = Math.max(360, Math.round((canhMax / ty) / 2) * 2); }
        else { H = canhMax; W = Math.max(360, Math.round((canhMax * ty) / 2) * 2); }
      }

      const tamCu = map.getCenter(), zoomCu = map.getZoom(), tGocTruoc = ctx.S.t || 0;
      dongHop();
      dangQuay = true;
      huyQuay = false;
      dungSom = false;
      hienHopTienTrinh();

      const tEnd = Math.max(1, tDung());
      try {
        // Căn bản đồ ôm gọn vùng cần quay để chụp trực tiếp #ban-do thật
        if (cheDoQuay !== "bam_xe" && !coMoc) {
          map.fitBounds(khungChinh, { animate: false, padding: [12, 12], maxZoom: 20 });
          await new Promise(r => setTimeout(r, 260));
        }

        const tinhCrop = () => {
          const mw = mapEl.clientWidth || 960, mh = mapEl.clientHeight || 540;
          if (cheDoQuay === "bam_xe") {
            let cw = mw, ch = cw * H / W;
            if (ch > mh) { ch = mh; cw = ch * W / H; }
            return { x: (mw - cw) / 2, y: (mh - ch) / 2, w: cw, h: ch };
          }
          const pTL = map.latLngToContainerPoint([khungChinh[1][0], khungChinh[0][1]]);
          const pBR = map.latLngToContainerPoint([khungChinh[0][0], khungChinh[1][1]]);
          return { x: pTL.x, y: pTL.y, w: Math.max(40, pBR.x - pTL.x), h: Math.max(40, pBR.y - pTL.y) };
        };

        if (coMoc) { // nạp sẵn ảnh vệ tinh ở từng mốc để lúc quay khỏi chờ
          capNhatTienTrinh("Đang nạp ảnh vệ tinh các mốc máy quay...", 2);
          const ds = mocXep().length ? mocXep() : [{ b: khungCat }];
          for (let i = 0; i < ds.length && !huyQuay; i++) {
            const b = ds[i].b, c = L.latLng((b[0] + b[2]) / 2, (b[1] + b[3]) / 2);
            map.setView(c, zKhung(b), { animate: false }); await choManhAnh(mapEl, 5000);
            if (i + 1 < ds.length) { map.setView(c, Math.min(zKhung(b), zKhung(ds[i + 1].b)), { animate: false }); await choManhAnh(mapEl, 5000); }
          }
        }
        const cv = document.createElement("canvas");
        cv.width = W; cv.height = H;
        const g = cv.getContext("2d");
        const fps = 15;
        const dtPhutPerFrame = (tocDoQuay / 60) / fps;
        const tBatDau = performance.now();
        const capNhatTT = t => {
          // 0426cl3: báo thời gian còn lại để người xuất biết chờ bao lâu
          const daMs = performance.now() - tBatDau, f = Math.max(0.01, Math.min(1, t / tEnd));
          const con = f > 0.03 ? Math.max(1, Math.round(daMs * (1 - f) / f / 1000)) : null;
          capNhatTienTrinh(`Đang dựng video (${fmtGiay(Math.min(tEnd, t))} / ${fmtGiay(tEnd)})${con ? ` · còn ~${con} giây` : ""}...`, 5 + f * 93);
        };
        const veKhung = async t => {
          datT(Math.min(tEnd, t));
          if (coMoc) {
            // phóng bản đồ THẬT vào khung máy quay (zoomSnap 0 -> zoom lẻ), ảnh vệ tinh tải theo nấc mới nên nét
            const km = khungTheoMoc(t, 1.6 * tocDoQuay / 60), b = km.b;
            khungChinh = [[b[0], b[1]], [b[2], b[3]]];
            // Lúc lia: giữ 1 nấc zoom (nấc của khung rộng hơn) cho ảnh vệ tinh khỏi tải lại liên tục (bị trống nền xanh); khung nhỏ hơn thì phóng phần cắt.
            const z = km.lia ? Math.min(zKhung(km.lia[0]), zKhung(km.lia[1])) : zKhung(b);
            const c = L.latLng((b[0] + b[2]) / 2, (b[1] + b[3]) / 2), c0 = map.getCenter(), z0 = map.getZoom();
            if (Math.abs(z - z0) > 1e-3 || c.distanceTo(c0) > 0.01) {
              map.setView(c, z, { animate: false });
              await choManhAnh(mapEl, Math.abs(z - z0) > 0.25 || c.distanceTo(c0) > 15 ? 4000 : 400);
            }
          }
          if (cheDoQuay === "bam_xe") {
            const canh = typeof layCanh === "function" ? layCanh() : null;
            const pXe = layViTriXeBam(canh);
            if (pXe) map.setView(pXe, Math.max(18.5, Math.min(19.5, zoomCu)), { animate: false });
          }
          await nhuongKhung();
          await chupBanDoLive(mapEl, tinhCrop(), W, H, g, tenCheDo, Math.min(tEnd, t), tEnd);
        };
        let blob = null, duoi = mimeInfo.ext;
        // Cách nhanh: WebCodecs H.264 -> MP4, chạy hết sức máy (không chờ thời gian thực)
        const mp4 = taoGhiMp4(W, H, fps);
        if (await mp4.moi()) {
          let i = 0;
          for (let t = 0; t <= tEnd + 1e-6 && !huyQuay && !dungSom; t += dtPhutPerFrame, i++) {
            await veKhung(t); await mp4.them(cv, i); capNhatTT(t);
          }
          if (!huyQuay) { await veKhung(tEnd); for (let k = 0; k < fps; k++) await mp4.them(cv, i++); capNhatTienTrinh("Đang đóng gói MP4...", 99); blob = await mp4.xong(); duoi = "mp4"; }
          else mp4.huy();
        } else {
          // Dự phòng (trình duyệt cũ): MediaRecorder — phải chạy theo thời gian thực
          const stream = cv.captureStream(fps);
          const chunks = [];
          const opt = mimeInfo.mime ? { mimeType: mimeInfo.mime, videoBitsPerSecond: doPhanGiai === "1080p" ? 6500000 : 4000000 } : { videoBitsPerSecond: 4000000 };
          const rec = new MediaRecorder(stream, opt);
          rec.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
          const xongRec = new Promise(resolve => { rec.onstop = resolve; });
          rec.start(250);
          for (let t = 0; t <= tEnd + 1e-6 && !huyQuay && !dungSom; t += dtPhutPerFrame) {
            const t0 = performance.now();
            await veKhung(t); capNhatTT(t);
            await new Promise(r => setTimeout(r, Math.max(8, Math.round(1000 / fps) - (performance.now() - t0))));
          }
          if (!huyQuay) { await veKhung(tEnd); await new Promise(r => setTimeout(r, 400)); }
          rec.stop(); await xongRec; stream.getTracks().forEach(tr => tr.stop());
          if (chunks.length) blob = new Blob(chunks, { type: mimeInfo.mime || "video/webm" });
        }

        if (!huyQuay && blob) {
          capNhatTienTrinh("Đang lưu tệp video...", 100);
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          const hauTo = cheDoQuay === "khung_vang" ? "toan_canh" : (cheDoQuay === "cat_can" ? "can_canh" : "bam_xe");
          const ten = (ctx.S.ten_pa || "dien_tap_pccc").replace(/[^a-zA-Z0-9_\-\u00C0-\u1EF9]+/g, "_").slice(0, 36);
          a.download = `${ten}_${hauTo}_${new Date().toISOString().slice(0, 10)}.${duoi}`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 15000);
          if (nhac) nhac(`Đã xuất xong video diễn tập (.${duoi})!`, 4500);
        } else if (huyQuay && nhac) {
          nhac("Đã hủy xuất video.", 2500);
        }
      } catch (err) {
        if (nhac) nhac("⚠ Không thể xuất video: " + (err && err.message ? err.message : err), 5000);
      } finally {
        map.setView(tamCu, zoomCu, { animate: false });
        datT(tGocTruoc);
        dongHopTienTrinh();
        dangQuay = false;
      }
    }

    function vePanel() {
      if (!panel) {
        panel = document.createElement("div");
        panel.id = "xv-panel";
        document.body.appendChild(panel);
      }
      const tEnd = Math.max(1, tDung());
      const uocGiay = Math.max(4, Math.round((tEnd * 60) / tocDoQuay));
      const dsXe = dsXeCoTheBam();
      if (!xeBamId && dsXe.length) xeBamId = dsXe[0].id;

      panel.innerHTML = `
        <div class="xv-dau">
          <b class="co-icon-xuat"><img class="xuat-ic-nut" src="hinh/ui/video_xuat.svg" alt="">Xuất video diễn tập</b>
          <button type="button" class="xv-dong" title="Đóng">✕</button>
        </div>
        <div class="xv-than">
          <p class="xv-mota">Ghi trực tiếp toàn bộ hình ảnh &amp; hiệu ứng diễn tập thật (~<b>${uocGiay} giây</b>).</p>
          <div class="xv-nhom">
            <label class="xv-opt ${cheDoQuay === "khung_vang" ? "chon" : ""}">
              <input type="radio" name="xv-cd" value="khung_vang" ${cheDoQuay === "khung_vang" ? "checked" : ""}>
              <div><b>Toàn cảnh khung vàng (mặc định)</b><small>Xuất khít 100% mép khung vàng gốc, đầy đủ mọi lực lượng &amp; hiệu ứng.</small></div>
            </label>
            <label class="xv-opt ${cheDoQuay === "cat_can" ? "chon" : ""}">
              <input type="radio" name="xv-cd" value="cat_can" ${cheDoQuay === "cat_can" ? "checked" : ""}>
              <div><b>Máy quay theo mốc (cận cảnh nhiều chỗ)</b><small>Kéo thanh thời gian tới lúc cần, kéo khung xanh tới chỗ cần, bấm Thêm mốc. Video phóng thật vào từng chỗ, lia mượt giữa các mốc.</small></div>
            </label>
            <label class="xv-opt ${cheDoQuay === "bam_xe" ? "chon" : ""}">
              <input type="radio" name="xv-cd" value="bam_xe" ${cheDoQuay === "bam_xe" ? "checked" : ""}>
              <div><b>Bám theo 1 xe cụ thể</b><small>Camera tự chạy theo xe được chọn từ lúc vào đến khi phun nước.</small></div>
            </label>
          </div>
          ${cheDoQuay === "bam_xe" ? `
            <div class="xv-sub-box">
              <label for="xv-xe-bam">Chọn xe bám theo</label>
              <select id="xv-xe-bam">
                ${dsXe.length ? dsXe.map(v => `<option value="${esc(v.id)}" ${String(xeBamId) === String(v.id) ? "selected" : ""}>${esc(v.ten)}</option>`).join("") : `<option value="">Chưa có xe trên bản đồ</option>`}
              </select>
            </div>` : ""}
          ${cheDoQuay === "cat_can" ? `
            <div class="xv-sub-box xv-moc">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <span>Lúc này: <b id="xv-moc-t">${fmtGiay(ctx.S.t || 0)}</b></span>
                <button type="button" id="xv-moc-them" style="height:28px;padding:0 10px;border-radius:6px;border:1px solid #047857;background:#ecfdf5;color:#047857;font-weight:700;cursor:pointer;">+ Thêm mốc</button>
              </div>
              <div id="xv-moc-ds" style="display:flex;flex-direction:column;gap:4px;margin-top:6px;max-height:150px;overflow:auto;">
                ${mocXep().length ? mocXep().map((m, i) => `
                  <div style="display:flex;align-items:center;gap:6px;font-size:12px;padding:3px 6px;border:1px solid #e2e8f0;border-radius:6px;">
                    <b style="min-width:18px;color:#047857;">${i + 1}</b><span style="flex:1;">⏱ ${fmtGiay(m.t)}</span>
                    <button type="button" data-moc-xem="${i}" title="Xem lại mốc này" style="border:none;background:none;cursor:pointer;color:#0f172a;">Xem</button>
                    <button type="button" data-moc-xoa="${i}" title="Xóa mốc" style="border:none;background:none;cursor:pointer;color:#b91c1c;">✕</button>
                  </div>`).join("") : `<small style="color:#64748b;">Chưa có mốc: video giữ đúng khung xanh suốt bài.</small>`}
              </div>
            </div>` : ""}
          <div class="xv-hang-2">
            <div>
              <label for="xv-toc-do">Tốc độ video</label>
              <select id="xv-toc-do">
                <option value="3" ${tocDoQuay === 3 ? "selected" : ""}>3× (chi tiết)</option>
                <option value="5" ${tocDoQuay === 5 ? "selected" : ""}>5× (cân bằng)</option>
                <option value="10" ${tocDoQuay === 10 ? "selected" : ""}>10× (nhanh gọn)</option>
              </select>
            </div>
            <div>
              <label for="xv-res">Độ phân giải</label>
              <select id="xv-res">
                <option value="720p" ${doPhanGiai === "720p" ? "selected" : ""}>HD 1280×720</option>
                <option value="1080p" ${doPhanGiai === "1080p" ? "selected" : ""}>Full HD 1920×1080</option>
              </select>
            </div>
          </div>
          <label style="display:flex;align-items:center;gap:6px;margin:8px 0 2px;font-size:13px;cursor:pointer">
            <input type="checkbox" id="xv-kem-ct" ${kemChuThich ? "checked" : ""}> Kèm bảng chú thích (hình + tên, góc dưới phải)
          </label>
          <div class="xv-nut-hang">
            <button type="button" class="xv-btn-quay co-icon-xuat" id="xv-btn-quay"><img class="xuat-ic-nut" src="hinh/ui/video_xuat.svg" alt="">Xuất video ngay</button>
          </div>
        </div>
      `;

      panel.querySelector(".xv-dong").onclick = dongHop;
      panel.querySelectorAll('input[name="xv-cd"]').forEach(r => {
        r.onchange = () => { cheDoQuay = r.value; vePanel(); veKhungCatTrenMap(); };
      });
      const selXe = panel.querySelector("#xv-xe-bam");
      if (selXe) selXe.onchange = () => { xeBamId = selXe.value; };
      const selTD = panel.querySelector("#xv-toc-do");
      if (selTD) selTD.onchange = () => { tocDoQuay = +selTD.value || 5; vePanel(); };
      const selRes = panel.querySelector("#xv-res");
      if (selRes) selRes.onchange = () => { doPhanGiai = selRes.value || "720p"; };
      const oCT = panel.querySelector("#xv-kem-ct");
      if (oCT) oCT.onchange = () => { kemChuThich = oCT.checked; };
      panel.querySelector("#xv-btn-quay").onclick = batDauQuay;
      const nutThem = panel.querySelector("#xv-moc-them");
      if (nutThem) nutThem.onclick = () => {
        if (!khungCat) khoiTaoKhungCat();
        const t = +(ctx.S.t || 0), ds = dsMoc();
        const cu = ds.findIndex(m => Math.abs(m.t - t) < 0.05);
        const moi = { t: Math.round(t * 100) / 100, b: khungCat.slice() };
        if (cu >= 0) ds[cu] = moi; else ds.push(moi);
        vePanel();
      };
      panel.querySelectorAll("[data-moc-xem]").forEach(b => b.onclick = () => {
        const m = mocXep()[+b.dataset.mocXem]; if (!m) return;
        datT(m.t); khungCat = m.b.slice(); veKhungCatTrenMap();
        if (map) map.fitBounds([[m.b[0], m.b[1]], [m.b[2], m.b[3]]], { animate: true, padding: [40, 40] });
        vePanel();
      });
      panel.querySelectorAll("[data-moc-xoa]").forEach(b => b.onclick = () => {
        const m = mocXep()[+b.dataset.mocXoa]; const ds = dsMoc(); const i = ds.indexOf(m); if (i >= 0) ds.splice(i, 1); vePanel();
      });
      clearInterval(henGioMoc);
      if (cheDoQuay === "cat_can") henGioMoc = setInterval(() => { const el = panel && !panel.hidden && panel.querySelector("#xv-moc-t"); if (el) el.textContent = fmtGiay(ctx.S.t || 0); else clearInterval(henGioMoc); }, 400);
    }

    function moHop() {
      if (dangQuay) return;
      vePanel();
      panel.hidden = false;
      veKhungCatTrenMap();
    }

    function dongHop() {
      if (panel) panel.hidden = true;
      xoaKhungCatTrenMap();
    }

    function dangHoatDong() { return dangQuay; }

    return { moHop, dongHop, dong: dongHop, batDauQuay, dungQuay: () => { dungSom = true; }, dangHoatDong };
  };
})(window);
