// Module tách từ app.js: Ảnh vệ tinh / cắt vùng / làm nét, bảng lớp hiển thị, và bản đồ con.
(function (g) {
  "use strict";
  g.AppModules = g.AppModules || {};
  g.AppModules.taoBanDoPhu = function (ctx) {
    const {
      $, map, lopNet, lopTam, kc, diem, nhac, datCheDo, capNhatNenBanDo,
      veVung, veBen, veNen, ve, luuTam, quet, sangBuoc, batTatKeoNguoi,
      dsDam, kipXeKhac
    } = ctx;

  const NEN_TILE = {
    "Vệ tinh (Esri)": { z: 18, url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}` },
    "Bản đồ OSM": { z: 19, url: (z, x, y) => `https://${"abc"[(x + y) % 3]}.tile.openstreetmap.fr/osmfr/${z}/${x}/${y}.png` },
    "Đường phố (Esri)": { z: 19, url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}` },
  };
  function veLopNet() {
    lopNet.clearLayers();
    const anh = ctx.anhNetHienTai || (ctx.S.anh_vung && ctx.S.anh_vung.url && ctx.S.anh_vung.b ? { url: ctx.S.anh_vung.url, bounds: [[ctx.S.anh_vung.b[0], ctx.S.anh_vung.b[1]], [ctx.S.anh_vung.b[2], ctx.S.anh_vung.b[3]]] } : null);
    if (!anh) return;
    if (ctx.S.lop.so_do && ctx.S.lop.bong_nha_pc08 !== false) {
      L.imageOverlay(anh.url, anh.bounds, { interactive: false, opacity: 0.28, pane: "pc08SatPane" }).addTo(lopNet);
    }
    if (ctx.S.lop.nen_map !== false && !ctx.S.lop.net) return;
    L.imageOverlay(anh.url, anh.bounds, { interactive: false, opacity: 1, pane: "tilePane", zIndex: 5 }).addTo(lopNet);
  }
  function latlngPx(lat, lng, z) {
    const n = 2 ** z, r = lat * Math.PI / 180;
    return [(lng + 180) / 360 * n * 256, (1 - Math.asinh(Math.tan(r)) / Math.PI) / 2 * n * 256];
  }
  async function catAnhVung(b, opts) {
    opts = opts || {};
    const [s, w, n, e] = b;
    const cfg = NEN_TILE[opts.tenNen || ctx.tenNenDangChon] || NEN_TILE["Vệ tinh (Esri)"];
    let z = cfg.z, x0, y0, x1, y1, tx0, tx1, ty0, ty1;
    while (z >= 13) {
      [x0, y0] = latlngPx(n, w, z); [x1, y1] = latlngPx(s, e, z);
      tx0 = Math.floor(x0 / 256); tx1 = Math.floor(x1 / 256); ty0 = Math.floor(y0 / 256); ty1 = Math.floor(y1 / 256);
      if ((tx1 - tx0 + 1) * (ty1 - ty0 + 1) <= 36) break;
      z--;
    }
    const ghep = document.createElement("canvas");
    ghep.width = (tx1 - tx0 + 1) * 256; ghep.height = (ty1 - ty0 + 1) * 256;
    const g2d = ghep.getContext("2d");
    let okCount = 0, doneCount = 0;
    const tong = (tx1 - tx0 + 1) * (ty1 - ty0 + 1);
    const tai = (tx, ty) => new Promise(res => {
      const im = new Image(); im.crossOrigin = "anonymous";
      im.onload = () => { g2d.drawImage(im, (tx - tx0) * 256, (ty - ty0) * 256); okCount++; doneCount++; if (opts.onProgress) opts.onProgress(doneCount, tong); res(true); };
      im.onerror = () => { doneCount++; if (opts.onProgress) opts.onProgress(doneCount, tong); res(false); };
      im.src = cfg.url(z, tx, ty);
    });
    const ds = []; for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) ds.push(tai(tx, ty));
    await Promise.all(ds);
    if (!okCount) return null;
    const cx = Math.max(0, Math.round(x0 - tx0 * 256)), cy = Math.max(0, Math.round(y0 - ty0 * 256));
    const cw = Math.max(16, Math.round(x1 - x0)), ch = Math.max(16, Math.round(y1 - y0));
    const scaleReq = opts.scale || 1.5;
    const maxScale = Math.min(scaleReq, 1600 / Math.max(cw, ch, 1));
    const scale = Math.max(1, maxScale);
    const out = document.createElement("canvas");
    out.width = Math.round(cw * scale); out.height = Math.round(ch * scale);
    const octx = out.getContext("2d");
    octx.imageSmoothingEnabled = true; octx.imageSmoothingQuality = "high";
    if (opts.sharpen) octx.filter = "contrast(1.12) saturate(1.1)";
    octx.drawImage(ghep, cx, cy, cw, ch, 0, 0, out.width, out.height);
    octx.filter = "none";
    if (opts.sharpen) {
      const imgD = octx.getImageData(0, 0, out.width, out.height), src = new Uint8ClampedArray(imgD.data), dst = imgD.data;
      const W = out.width, Hh = out.height, amt = 0.75;
      for (let y = 1; y < Hh - 1; y++) {
        for (let x = 1; x < W - 1; x++) {
          const i = (y * W + x) * 4;
          for (let c = 0; c < 3; c++) {
            const blur = (src[i - 4 + c] + src[i + 4 + c] + src[i - W * 4 + c] + src[i + W * 4 + c] + src[i + c] * 2) / 6;
            dst[i + c] = Math.max(0, Math.min(255, src[i + c] + (src[i + c] - blur) * amt));
          }
        }
      }
      octx.putImageData(imgD, 0, 0);
    }
    try { return out.toDataURL(opts.mime || "image/jpeg", opts.quality || 0.9); } catch (err) { return null; }
  }
  // 0417l: Lớp khóa thao tác tập trung khi đang cắt vùng / làm nét ảnh (tránh bấm đè gây lỗi)
  let dangXuLyVung = false;
  function hienXuLy(tieuDe, chiTiet, catVung = false) {
    let el = document.getElementById("lop-xu-ly");
    if (!el) {
      el = document.createElement("div"); el.id = "lop-xu-ly";
      el.innerHTML = `<div class="xl-hop"><div class="xl-vong" aria-hidden="true"></div><div class="xl-chibi" aria-hidden="true"></div><b class="xl-td"></b><div class="xl-ct"></div></div>`;
      ($("#canh") || document.body).appendChild(el);
      L.DomEvent.disableClickPropagation(el); L.DomEvent.disableScrollPropagation(el);
    }
    el.classList.toggle("xl-cat-vung", catVung);
    el.querySelector(".xl-td").textContent = tieuDe || "Đang xử lý…";
    el.querySelector(".xl-ct").textContent = chiTiet || "Vui lòng đợi xong để tránh thao tác đè lỗi.";
    el.hidden = false;
  }
  function anXuLy() {
    const el = document.getElementById("lop-xu-ly");
    if (el) el.hidden = true;
  }
  async function lamNetTrinhDuyet(b, onProgress) { return catAnhVung(b, { scale: 2, sharpen: true, mime: "image/jpeg", quality: 0.92, onProgress }); }
  async function lamNetVung(imLang) {
    if (!ctx.S.vung || !ctx.S.vung.b) { if (!imLang) nhac("Bấm chọn vùng tập trên bản đồ trước.", 3000); return false; }
    if (dangXuLyVung) return false;
    // 04/12 (ní): làm nét CẢ ảnh đã cắt (khung ảnh có viền đệm), không chỉ khung vùng chọn — khung chọn chỉ là vùng làm việc để trình chiếu
    const bNet = (ctx.S.anh_vung && ctx.S.anh_vung.b) ? ctx.S.anh_vung.b.slice() : moRongBoundsAnh(ctx.S.vung.b);
    const [s, w, n, e] = bNet, key = bNet.map(v => v.toFixed(6)).join(",");
    if (ctx.anhNetHienTai && ctx.anhNetHienTai.key === key && ctx.anhNetHienTai.cheDo.startsWith("AI")) { veLopNet(); return true; }
    dangXuLyVung = true;
    if (!imLang) hienXuLy("Đang làm nét ảnh vùng tập…", "Thử máy chủ AI cục bộ, vui lòng đợi…");
    try {
      // 1. Thử máy chủ AI Real-ESRGAN 4x cục bộ (LAM-NET-AI.bat, cổng 8768)
      try {
        const ctrl = new AbortController();
        const tmo = setTimeout(() => ctrl.abort(), 15000);
        const r = await fetch(`http://127.0.0.1:8768/lam-net?s=${s}&w=${w}&n=${n}&e=${e}&z=18`, { signal: ctrl.signal });
        clearTimeout(tmo);
        if (r.ok) {
          const url = URL.createObjectURL(await r.blob());
          ctx.anhNetHienTai = { key, url, bounds: [[s, w], [n, e]], cheDo: "AI Real-ESRGAN 4×" };
          ctx.S.lop.net = true; veLop(); veLopNet(); veBanDoCon(); veBen();
          nhac("Đã làm nét vùng tập bằng AI Real-ESRGAN 4×!", 5000);
          return true;
        }
      } catch (err) { }
      // 2. Dự phòng: lọc nét + tăng tương phản 2× ngay trên trình duyệt (không cần chạy server)
      try {
        const url = await lamNetTrinhDuyet(bNet, (da, tong) => { if (!imLang) hienXuLy("Đang làm nét ảnh 2×…", `Tải mảnh vệ tinh ${da}/${tong}…`); });
        if (url) {
          ctx.anhNetHienTai = { key, url, bounds: [[s, w], [n, e]], cheDo: "Lọc nét nhanh 2× (mở LAM-NET-AI.bat để dùng AI 4×)" };
          ctx.S.anh_vung = { key, b: bNet.slice(), url, ten: ctx.tenNenDangChon };
          ctx.S.lop.net = true; veLop(); veLopNet(); veBanDoCon(); veBen(); luuTam();
          if (!imLang) nhac("Đã làm nét ảnh vùng cắt 2× trực tiếp.", 5000);
          return true;
        }
      } catch (err) { }
      return false;
    } finally {
      anXuLy(); dangXuLyVung = false;
    }
  }

  // ---- Cắt vùng (01/12/2026: tự chọn tỉ lệ, kéo chọn khung trước rồi mới bấm Xác nhận để cắt ảnh + quét OSM) ----
  let catTam = null;
  function tiLeSo(k) {
    if (k === "16:9") return 16 / 9;
    if (k === "4:3") return 4 / 3;
    if (k === "1:1") return 1;
    if (k === "3:4") return 3 / 4;
    if (k === "9:16") return 9 / 16;
    if (k === "man_hinh") { const r = map.getSize(); return r.x / Math.max(1, r.y); }
    return null; // tự do
  }
  function batDauCat() {
    if (ctx.S.lop.nen_map === false || (ctx.S.vung && ctx.S.vung.cat)) {
      if (ctx.S.vung) ctx.S.vung.cat = false;
      ctx.S.anh_vung = null; ctx.anhNetHienTai = null; ctx.S.lop.nen_map = true;
      khoaVung(); capNhatNenBanDo(); veLopNet(); veLop(); veVung(); veBen();
    }
    datCheDo("cat"); map.dragging.disable(); map.getContainer().style.cursor = "crosshair";
    const tl = ctx.S.ti_le_cat && ctx.S.ti_le_cat !== "tu_do" ? `tỉ lệ ${ctx.S.ti_le_cat}` : "tỉ lệ tự do";
    nhac(`Kéo khung trên bản đồ (${tl}). Thả chuột để chỉnh góc, rồi bấm ✓ Xác nhận cắt.`, 6000);
  }
  function moRongBoundsAnh(b) {
    // 03/12: Vùng cắt là tỉ lệ 1, mở rộng ảnh vệ tinh bao quanh lên 5× (mỗi phía +2× kích thước vùng, tối thiểu 120 m) để bao quát toàn bộ đường xung quanh
    const [s, w, n, e] = b;
    const hM = kc([s, w], [n, w]), wM = kc([s, w], [s, e]);
    const padY = Math.max(120, hM * 2), padX = Math.max(120, wM * 2);
    const s2 = diem(s, (w + e) / 2, padY, 180)[0], n2 = diem(n, (w + e) / 2, padY, 0)[0];
    const w2 = diem((s + n) / 2, w, padX, 270)[1], e2 = diem((s + n) / 2, e, padX, 90)[1];
    return [s2, w2, n2, e2];
  }
  function khoaVung() {
    if (ctx.S.vung && ctx.S.vung.cat && ctx.S.vung.b) {
      // 0418b + 0420b + 0424c: Khi đã cố định vùng, giữ zoom vô cấp (zoomSnap = 0) mượt như canvas, bám chặt khung
      const bV = L.latLngBounds([ctx.S.vung.b[0], ctx.S.vung.b[1]], [ctx.S.vung.b[2], ctx.S.vung.b[3]]);
      const bKhoa = bV.pad(0.8); // 0427cl12 (ní: vùng mở rộng hơi bé, sát quá): 0,25 -> 0,8 mỗi phía; ảnh cắt đã phủ >= 2× mỗi phía
      map.options.zoomSnap = 0;
      map.options.zoomDelta = 0.25;
      map.options.wheelPxPerZoomLevel = 120;
      map.options.maxBoundsViscosity = 1.0;
      const zMin = Math.max(14, Math.floor(map.getBoundsZoom(bKhoa, false) * 4) / 4);
      const zMax = 23; // 0420i: 25 làm hình xe/xuồng to cả nghìn px kèm bóng đổ -> zoom giật; ảnh vệ tinh cũng chỉ thật tới 18
      map.setMaxBounds(bKhoa);
      map.setMinZoom(zMin);
      map.setMaxZoom(zMax);
      if (map.getZoom() < zMin) map.setZoom(zMin, { animate: false });
      else if (map.getZoom() > zMax) map.setZoom(zMax, { animate: false });
    } else {
      map.options.zoomSnap = 0;
      map.options.zoomDelta = 0.5;
      map.options.wheelPxPerZoomLevel = 90;
      map.options.maxBoundsViscosity = 0;
      map.setMaxBounds(null);
      map.setMinZoom(0);
      map.setMaxZoom(23);
    }
  }
  async function xacNhanCatVung() {
    if (!ctx.S.vung || !ctx.S.vung.b) return nhac("⚠ Chưa có khung vùng để cắt.", 3000);
    if (dangXuLyVung) return;
    dangXuLyVung = true;
    const btn = $("#b-xac-nhan-cat"); if (btn) { btn.disabled = true; btn.textContent = "Đang xử lý…"; }
    hienXuLy("Đang cắt vùng làm việc…", "Bước 1/2: Ghép ảnh vệ tinh độ nét cao…", true);
    try {
      const bb = L.latLngBounds([ctx.S.vung.b[0], ctx.S.vung.b[1]], [ctx.S.vung.b[2], ctx.S.vung.b[3]]);
      const bAnh = moRongBoundsAnh(ctx.S.vung.b);
      ctx.S.vung.cat = true;
      ctx.S.co_vung = Math.round(Math.max(kc([ctx.S.vung.b[0], ctx.S.vung.b[1]], [ctx.S.vung.b[2], ctx.S.vung.b[1]]), kc([ctx.S.vung.b[0], ctx.S.vung.b[1]], [ctx.S.vung.b[0], ctx.S.vung.b[3]])));
      map.fitBounds(bb, { animate: false, paddingTopLeft: [ctx.S.ben_gon ? 55 : 320, 35], paddingBottomRight: [45, 35] });
      const urlAnh = await catAnhVung(bAnh, {
        scale: 1.5, sharpen: false, tenNen: ctx.tenNenDangChon,
        onProgress: (da, tong) => hienXuLy("Đang cắt vùng làm việc…", `Bước 1/2: Đang tải ảnh vệ tinh (${da}/${tong} mảnh)…`, true),
      });
      const key = bAnh.map(v => v.toFixed(6)).join(",");
      if (urlAnh) {
        ctx.S.anh_vung = { key, b: bAnh.slice(), url: urlAnh, ten: ctx.tenNenDangChon };
        ctx.anhNetHienTai = { key, url: urlAnh, bounds: [[bAnh[0], bAnh[1]], [bAnh[2], bAnh[3]]], cheDo: "Ảnh cắt vùng (" + ctx.tenNenDangChon + ")" };
        ctx.S.lop.net = true;
      } else {
        ctx.S.anh_vung = null; ctx.anhNetHienTai = null;
      }
      ctx.S.lop.nen_map = false;
      khoaVung(); capNhatNenBanDo(); veLopNet(); veBanDoCon(); veLop(); veVung(); veBen(); luuTam();
      hienXuLy("Đang cắt vùng làm việc…", "Bước 2/2: Đang quét dữ liệu nhà & đường giao thông (OSM)…", true);
      const ok = await quet();
      veBanDoCon();
      if (ok) sangBuoc(2); else veBen();
    } finally {
      anXuLy(); dangXuLyVung = false;
      if (btn) btn.disabled = false;
    }
  }
  map.on("mousedown", e => {
    if (ctx.cheDo !== "cat") return;
    const ti = tiLeSo(ctx.S.ti_le_cat || "tu_do");
    catTam = { a: e.containerPoint, ti, khung: L.rectangle([e.latlng, e.latlng], { color: "#2563eb", weight: 2.5, dashArray: "6 4", fillOpacity: .1, interactive: false }).addTo(lopTam) };
  });
  map.on("mousemove", e => {
    if (ctx.cheDo !== "cat" || !catTam) return;
    const a = catTam.a, q = e.containerPoint, dx = q.x - a.x, dy = q.y - a.y;
    let w = Math.abs(dx), h = Math.abs(dy);
    if (catTam.ti != null) { w = Math.max(Math.abs(dx), Math.abs(dy) * catTam.ti); h = w / catTam.ti; }
    catTam.b = [map.containerPointToLatLng([a.x, a.y]), map.containerPointToLatLng([a.x + Math.sign(dx || 1) * w, a.y + Math.sign(dy || 1) * h])];
    catTam.khung.setBounds(catTam.b);
  });
  map.on("mouseup", () => {
    if (ctx.cheDo !== "cat" || !catTam) return;
    const b = catTam.b; lopTam.clearLayers(); catTam = null; map.dragging.enable(); datCheDo("chon");
    if (!b) return nhac("Kéo rộng hơn một chút để chọn khung.", 3000);
    const bb = L.latLngBounds(b);
    if (kc([bb.getSouth(), bb.getWest()], [bb.getNorth(), bb.getEast()]) < 15) return nhac("Vùng nhỏ quá, kéo rộng hơn.", 3000);
    ctx.S.vung = { b: [bb.getSouth(), bb.getWest(), bb.getNorth(), bb.getEast()], loai: ctx.S.vung ? ctx.S.vung.loai : "khu_dan_cu", cat: false };
    ctx.S.co_vung = Math.round(Math.max(kc([ctx.S.vung.b[0], ctx.S.vung.b[1]], [ctx.S.vung.b[2], ctx.S.vung.b[1]]), kc([ctx.S.vung.b[0], ctx.S.vung.b[1]], [ctx.S.vung.b[0], ctx.S.vung.b[3]])));
    ctx.S.anh_vung = null; ctx.anhNetHienTai = null;
    khoaVung(); veLopNet(); veVung(); veBen(); luuTam();
    nhac("Đã chọn khung (kéo 4 góc nếu muốn chỉnh), bấm ✓ Xác nhận cắt vùng bên trái.", 5500);
  });
  setTimeout(khoaVung, 0);

  const LOP_PHU = [
    ["nguoi", "👥", "Hiện người", "Ẩn / hiện chiến sĩ PCCC trên bản đồ"],
    ["hieu_ung", "🎆", "Hiệu ứng", "Vòng cảnh báo, mở thẻ mượt"],
    ["ban_do_con", "🗺", "Bản đồ con", "Bản đồ con góc dưới phải"],
    ["duong", "🛣️", "Màu đường", "Màu đường theo xe vào được"],
    ["duong_xe", "↝", "Đường xe vào", "Đường xe chạy từ điểm xuất phát"],
    ["tam", "🎯", "Tầm phun", "Vòng tầm phun mọi lăng"],
    ["nuoc", "💧", "Nước téc", "Nước còn trong téc khi rê xe"],
    ["nha", "🏠", "Viền nhà", "Viền nhà quét từ OSM"],
    ["vung", "⬚", "Khung vùng", "Khung vùng làm việc"],
    ["net", "✨", "Ảnh nét", "Ảnh vùng cắt / làm nét"],
    ["nen_map", "🗺️", "Nền bản đồ", "Hiện / cất bản đồ nền vệ tinh"],
    ["phu_sang", "☀️", "Lớp phủ sáng", "Phủ lớp trắng mờ nhẹ lên bản đồ giúp đường đi nổi bật"],
    ["mo_nen", "🌗", "Làm mờ lớp khác tab", "Làm mờ các lớp không thuộc tab đang làm việc (Bước 2–3)"],
    ["nen_pc08", "🛣", "Nền đường PC08", "Hiện nền đường phố đen-trắng dưới sơ đồ PC08"],
    ["bong_nha_pc08", "🏘", "Bóng nhà PC08", "Hiện bóng nhà mờ từ ảnh vệ tinh đã cắt dưới sơ đồ PC08"],
  ];
    function veBangLop() {
    let pop = document.getElementById("bang-lop");
    if (!ctx.moBangLop) { if (pop) pop.hidden = true; return; }
    if (!pop) {
      pop = document.createElement("div"); pop.id = "bang-lop";
      ($("#vung-map") || $("#canh")).appendChild(pop);
      L.DomEvent.disableClickPropagation(pop);
      pop.addEventListener("click", e => {
        e.stopPropagation();
        if (e.target.closest("[data-dong-lop]")) { ctx.moBangLop = false; veBangLop(); veLop(); return; }
        const b = e.target.closest("[data-lop]"); if (!b) return;
        const k = b.dataset.lop;
        if (k === "nguoi") {
          ctx.S.lop.an_nguoi = !ctx.S.lop.an_nguoi;
          document.body.classList.toggle("an-nguoi", !!ctx.S.lop.an_nguoi);
          if ($("#nut-an-nguoi")) $("#nut-an-nguoi").classList.toggle("tat", !!ctx.S.lop.an_nguoi);
          veBangLop(); luuTam(); return;
        }
        if (k === "nen_pc08") {
          ctx.S.lop.nen_pc08 = ctx.S.lop.nen_pc08 === false;
          if (ctx.capNhatNenPC08) ctx.capNhatNenPC08();
          veBangLop(); luuTam(); return;
        }
        if (k === "bong_nha_pc08") {
          ctx.S.lop.bong_nha_pc08 = ctx.S.lop.bong_nha_pc08 === false;
          veLopNet(); veBangLop(); luuTam(); return;
        }
        if (k === "phu_sang") {
          ctx.S.lop.phu_sang = ctx.S.lop.phu_sang === false;
          if (ctx.capNhatPhuSang) ctx.capNhatPhuSang();
          veBangLop(); luuTam(); return;
        }
        if (k === "mo_nen") {
          ctx.S.lop.mo_nen = ctx.S.lop.mo_nen === false;
          veBangLop(); ve(); luuTam(); return;
        }
        ctx.S.lop[k] = !ctx.S.lop[k];
        if (k === "nen_map") capNhatNenBanDo();
        veBangLop(); veLop(); veLopNet(); veNen(); veVung(); ve(); luuTam();
      });
    }
    const LOP_PC08 = new Set(["nen_pc08", "bong_nha_pc08", "nha", "duong_xe"]);
    const dsLop = LOP_PHU.filter(([k]) => ctx.S.lop.so_do ? LOP_PC08.has(k) : (k !== "nen_pc08" && k !== "bong_nha_pc08"));
    pop.innerHTML = `<div class="bl-dau"><b>🗂 ${ctx.S.lop.so_do ? "Lớp sơ đồ PC08" : "Lớp hiển thị"}</b><button type="button" data-dong-lop title="Đóng (Esc)">✕</button></div>`
      + `<div class="bl-luoi">` + dsLop.map(([k, ic_, ten, tip]) => {
        const on = k === "nguoi" ? !ctx.S.lop.an_nguoi : ((k === "nen_pc08" || k === "bong_nha_pc08" || k === "phu_sang" || k === "mo_nen") ? ctx.S.lop[k] !== false : !!ctx.S.lop[k]);
        return `<button type="button" data-lop="${k}" class="bl-muc${on ? " bat" : ""}" title="${tip}"><span class="bl-i">${ic_}</span><span class="bl-t">${ten}</span><i class="bl-gt"></i></button>`;
      }).join("") + `</div>`;
    pop.hidden = false;
  }
  function veLop() {
    if (ctx.S.lop && ctx.S.lop.hieu_ung === undefined) ctx.S.lop.hieu_ung = true;
    // 04/12 ní: "trên map ảnh thực tế như trước ok hơn, 2D minh họa chỉ ở bên trái" — mặc định ảnh thật; file cũ đã lưu bật 2D thì chuyển về ảnh thật 1 lần (hinh_2d_v)
    if (ctx.S.lop && ctx.S.lop.hinh_2d_v !== 2) { ctx.S.lop.hinh_2d = false; ctx.S.lop.hinh_2d_v = 2; }
    if (window.HinhVe) HinhVe.bat2D = !!ctx.S.lop.hinh_2d;
    const nutChinh = [
      `<button data-mo-lop="1" class="${ctx.moBangLop ? "dang" : ""}" title="Lớp hiển thị (11 lớp phụ)"><img class="ui-ic" src="hinh/ui/lop.svg" alt=""></button>`,
      `<button data-lop="hinh_2d" class="${ctx.S.lop.hinh_2d ? "" : "tat"}" title="Bật/tắt hình 2D bản đồ (tắt để so với ảnh thật cũ)"><img class="ui-ic" src="hinh/ui/che_do_2d.svg" alt=""></button>`,
      `<button data-lop="so_do" class="${ctx.S.lop.so_do ? "" : "tat"}" title="Đổi ảnh thật ↔ sơ đồ ký hiệu PC08 (NĐ 105/2025)"><img class="ui-ic" src="hinh/ui/pc08.svg" alt=""></button>`,
    ];
    // 0417g (ní: "đã có bàn tay rồi có khóa gì nữa"): bỏ nút 🔓 trùng ✋
    $("#lop").innerHTML = nutChinh.join("");
    document.body.classList.toggle("so-do", !!ctx.S.lop.so_do);
    if (ctx.capNhatNenPC08) ctx.capNhatNenPC08();
    if (ctx.capNhatPhuSang) ctx.capNhatPhuSang();
    if (ctx.moBangLop) veBangLop();
  }
  $("#lop").addEventListener("click", e => {
    if (e.target.closest("[data-mo-lop]")) { e.stopPropagation(); ctx.moBangLop = !ctx.moBangLop; veBangLop(); veLop(); return; }
    if (e.target.closest("[data-vua-man]")) { if (ctx.vuaManHinh) ctx.vuaManHinh(); return; }
    const b = e.target.closest("[data-lop]"); if (!b) return;
    if (b.dataset.lop === "keo_nguoi") { batTatKeoNguoi(); return; }
    ctx.S.lop[b.dataset.lop] = !ctx.S.lop[b.dataset.lop];
    if (b.dataset.lop === "nen_map") capNhatNenBanDo();
    if (b.dataset.lop === "hinh_2d" && ctx.TK) ctx.TK.xoa();
    veLop(); veLopNet(); veNen(); veVung(); ve(); luuTam();
    if (b.dataset.lop === "so_do" && ctx.S.lop.so_do) {
      if (ctx.vuaManHinh) setTimeout(() => ctx.vuaManHinh(), 50);
      // 0417u: Nếu phương án cũ chưa có khối nhà, tự nạp ngầm dấu chân nhà Google+Microsoft để PC08 hiện nhà ngay
      if (ctx.S.vung && ctx.S.vung.b && (!ctx.S.quet || !(ctx.S.quet.nha || []).length) && window.AppModules && window.AppModules.layNhaOpenBuildings) {
        const b_ = ctx.S.vung.b, tam = [(b_[0] + b_[2]) / 2, (b_[1] + b_[3]) / 2], r = Math.max(380, Math.min(600, ctx.S.co_vung || 380));
        const bb = [diem(tam[0], tam[1], r, 180)[0], diem(tam[0], tam[1], r, 270)[1], diem(tam[0], tam[1], r, 0)[0], diem(tam[0], tam[1], r, 90)[1]];
        window.AppModules.layNhaOpenBuildings(bb).then(nhaAI => {
          if (!nhaAI || !nhaAI.length) return;
          if (!ctx.S.quet) ctx.S.quet = { nha: nhaAI, duong: [], nuoc: [], rao_osm: [], khuon_vien: [], tru: [], ways: [], nguon_nha: "Google+Microsoft" };
          else { ctx.S.quet.nha = nhaAI; ctx.S.quet.nguon_nha = "Google+Microsoft"; }
          veNen(); ve(); luuTam();
        });
      }
    }
  });
  document.addEventListener("click", e => {
    const path = e.composedPath ? e.composedPath() : [];
    const trong = path.some(el => el && (el.id === "bang-lop" || el.id === "lop"));
    if (ctx.moBangLop && !trong) { ctx.moBangLop = false; veBangLop(); veLop(); }
  });


  // 0427s37 (JOB-SUA-37): Bảng Chú thích 3 nhóm (Mũi tên / Trên bản đồ này / Tất cả ký hiệu)
  const HTML_CHU_THICH_MUI_TEN_NOI_DUNG = `
    <div class="bdc-ct-nhom">
      <div class="bdc-ct-hang">
        <svg class="bdc-ct-svg" viewBox="0 0 58 14" width="58" height="14" aria-hidden="true">
          <line x1="2" y1="7" x2="48" y2="7" stroke="#334155" stroke-width="2.4" stroke-linecap="round"/>
          <polygon points="46,3 56,7 46,11" fill="#334155"/>
        </svg>
        <span><b>Triển khai tại chỗ</b> (phun / vươn từ vị trí đứng)</span>
      </div>
      <div class="bdc-ct-hang">
        <svg class="bdc-ct-svg" viewBox="0 0 58 14" width="58" height="14" aria-hidden="true">
          <line x1="2" y1="7" x2="23" y2="7" stroke="#334155" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round"/>
          <circle cx="27" cy="7" r="3.2" fill="#fff" stroke="#334155" stroke-width="2"/>
          <line x1="31" y1="7" x2="48" y2="7" stroke="#334155" stroke-width="2.4" stroke-linecap="round"/>
          <polygon points="46,3 56,7 46,11" fill="#334155"/>
        </svg>
        <span><b>Cơ động → điểm dừng ○</b> rồi triển khai vào mục tiêu</span>
      </div>
    </div>
    <div class="bdc-ct-muc">Màu mũi tên = thứ tự bước của từng xe / đội</div>
    <div class="bdc-ct-buoc">
      <span><i style="background:#dc2626"></i>B1</span>
      <span><i style="background:#2563eb"></i>B2</span>
      <span><i style="background:#16a34a"></i>B3</span>
      <span><i style="background:#d97706"></i>B4</span>
      <span><i style="background:#7c3aed"></i>B5+</span>
    </div>
    <div class="bdc-ct-phu">
      <span><b class="bdc-ct-cham">!</b> Việc chưa giao</span>
      <span><i class="bdc-ct-voi"></i> Đường vòi / cấp nước</span>
      <span><i style="display:inline-block;width:16px;border-top:2.6px dashed #db2777;vertical-align:middle"></i> Hỗ trợ: mang bơm, cử người, điều động, dẫn đường, PCCC cơ sở</span>
    </div>`;

  const CT_BO_QUA_DM = new Set([
    "xe_thang_than", "xe_thang_can", "xe_thang_gio", "xuong_bom_phun", "xuong_tren_ro_mooc",
    "ghe_nho", "ghe_nho_chay", "thuyen_may", "thuyen_may_chay", "thuyen_khach", "thuyen_khach_chay",
    "khieng_cang", "so_cuu", "chien_si", "chi_huy", "cam_lang", "binh_tho", "lai_xe", "trinh_sat"
  ]);
  const escCt = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  function hinhCt(ma, fbUrl, emoji) {
    if (!ma) return `<span class="bdc-ct-em" aria-hidden="true">${emoji || "•"}</span>`;
    const m = escCt(ma);
    const fb = fbUrl ? ` data-fb-src="${escCt(fbUrl)}"` : "";
    return `<img class="bdc-ct-ic" src="hinh/o2d/${m}.svg" alt="" draggable="false" data-fb-png="hinh/o/${m}.png"${fb} data-fb-an="1">`;
  }
  function tamDaGiac(pts) {
    if (!Array.isArray(pts) || !pts.length) return null;
    let la = 0, ln = 0, n = 0;
    pts.forEach(p => { if (Array.isArray(p) && p.length >= 2) { la += +p[0]; ln += +p[1]; n++; } });
    return n ? [la / n, ln / n] : null;
  }
  function gomMonTrenBanDo() {
    const S = ctx.S || {};
    const DM = (window.HinhVe && window.HinhVe.DM) || { xe: {}, thiet_bi: {}, nguoi: {} };
    const dsXeTS = (window.THONG_SO && window.THONG_SO.xe) || [];
    const mapNhom = new Map();
    const them = (key, ten, ma, fb, emoji, item) => {
      if (!mapNhom.has(key)) mapNhom.set(key, { key, ten, ma, fb, emoji, items: [] });
      mapNhom.get(key).items.push(item);
    };
    if (S.chay) them("chay", "Đám cháy", "dam_chay", "hinh/o/dam_chay.png", "🔥", { loai: "chay", id: 1, lat: S.chay.lat, lng: S.chay.lng });
    (S.chay_them || []).forEach(c => them("chay", "Đám cháy", "dam_chay", "hinh/o/dam_chay.png", "🔥", { loai: "chay_them", id: c.id, lat: c.lat, lng: c.lng }));
    (S.chay_vung || []).forEach(v => { const p = tamDaGiac(v.pts || v.d); if (p) them("chay_vung", "Cháy vùng / rừng", "chay_vung", "", "🔥", { loai: "chay_vung", id: v.id, lat: p[0], lng: p[1] }); });
    (S.cuu_nan || []).forEach(n => {
      const nc = !!n.duoi_nuoc;
      them(nc ? "nn_nuoc" : "nn", nc ? "Nạn nhân đuối nước" : "Nạn nhân", nc ? "nan_nhan_duoi_nuoc" : "nan_nhan", "hinh/o/nan_nhan.png", "🧍", { loai: "cuu_nan", id: n.id, lat: n.lat, lng: n.lng });
    });
    (S.cau_dao || []).forEach(cd => {
      const gas = cd.loai === "gas";
      them(gas ? "cd_gas" : "cd_dien", gas ? "Van khóa gas" : "Cầu dao / tủ điện", gas ? "van_gas" : "tu_dien", "", gas ? "🔧" : "⚡", { loai: "cau_dao", id: cd.id, lat: cd.lat, lng: cd.lng });
    });
    (S.vat_can || []).forEach(vc => them("vc:" + (vc.loai || "vat_can"), vc.ten || "Vật cản", "vat_can", "hinh/o/vat_can.png", "🚧", { loai: "vat_can", id: vc.id, lat: vc.lat, lng: vc.lng }));
    (S.xe || []).forEach(x => {
      const m = dsXeTS.find(q => q.ma === x.mau);
      const ten = m ? (m.khieng_tay ? "Bơm khiêng tay" : (m.ten_ngan || m.ten || x.mau)) : x.mau;
      them("xe:" + x.mau, ten, x.mau, `hinh/xe/${x.mau}.png`, "🚒", { loai: "xe", id: x.id, lat: x.lat, lng: x.lng });
    });
    (S.thiet_bi || []).forEach(t => {
      const nh = t.nhom || "thiet_bi";
      const d = DM[nh] && DM[nh][t.ma];
      const ten = (d && d.ten) || t.ma;
      const fb = nh === "xe" ? `hinh/xe/${t.ma}.png` : (nh === "nguoi" ? `hinh/nguoi/${t.ma}.png` : `hinh/thiet_bi/${t.ma}.png`);
      them(`tb:${nh}:${t.ma}`, ten, t.ma, fb, nh === "xe" ? "🚐" : nh === "nguoi" ? "🤝" : "🧰", { loai: "tb", id: t.id, lat: t.lat, lng: t.lng });
    });
    (S.nguoi || []).forEach(g => them("co_so", "PCCC cơ sở", "co_so", "hinh/o/co_so.png", "👷", { loai: "nguoi", id: g.id, lat: g.lat, lng: g.lng }));
    (S.kho || []).forEach(k => them("kho", "Kho trang bị", "thiet_bi", "hinh/o/thiet_bi.png", "🧰", { loai: "kho", id: k.id, lat: k.lat, lng: k.lng }));
    (S.cong || []).forEach(g => them("cong", "Cổng / lối vào", "cong", "hinh/o/cong.png", "🚪", { loai: "cong", id: g.id, lat: g.lat, lng: g.lng }));
    (S.rao || []).forEach(r => { const p = tamDaGiac(r.d || r.pts); if (p) them("rao", "Tường rào", "tuong_rao", "hinh/o/tuong_rao.png", "🧱", { loai: "rao", id: r.id, lat: p[0], lng: p[1] }); });
    (S.duong_bang || []).forEach(db => { const p = tamDaGiac(db.pts || db.d); if (p) them("duong_bang", "Đường băng cản lửa", "duong_bang", "", "🪓", { loai: "duong_bang", id: db.id, lat: p[0], lng: p[1] }); });
    (S.duong_tay || []).forEach(dt => { const p = tamDaGiac(dt.pts || dt.d); if (p) them("duong_tay", "Đường vẽ tay", "duong_tay", "", "🛣", { loai: "duong_tay", id: dt.id, lat: p[0], lng: p[1] }); });
    (S.thuyen || []).forEach(th => them("thuyen", "Thuyền neo", "thuyen", "", "⛵", { loai: "thuyen", id: th.id, lat: th.lat, lng: th.lng }));
    if (Array.isArray(S.xuat_phat) && S.xuat_phat.length >= 2) {
      them("xp", "Điểm xuất phát", "huong_xe_vao", "hinh/o/huong_xe_vao.png", "🚩", { loai: "xp", id: 1, lat: S.xuat_phat[0], lng: S.xuat_phat[1] });
    }
    return Array.from(mapNhom.values());
  }
  function htmlTatCaKyHieu() {
    const DM = (window.HinhVe && window.HinhVe.DM) || { xe: {}, thiet_bi: {}, nguoi: {} };
    const dsXeTS = (window.THONG_SO && window.THONG_SO.xe) || [];
    const ccSet = new Set(dsXeTS.map(x => x.ma));
    const nhoms = [
      {
        tieuDe: "Xe chữa cháy & Bơm",
        muc: dsXeTS.map(x => ({ ma: x.ma, ten: x.khieng_tay ? "Bơm khiêng tay" : (x.ten_ngan || x.ten || x.ma), fb: `hinh/xe/${x.ma}.png`, em: "🚒" }))
      },
      {
        tieuDe: "Xe hỗ trợ & Xuồng",
        muc: Object.entries(DM.xe || {}).filter(([k]) => !ccSet.has(k) && !CT_BO_QUA_DM.has(k))
          .map(([k, v]) => ({ ma: k, ten: v.ten || k, fb: `hinh/xe/${k}.png`, em: "🚐" }))
      },
      {
        tieuDe: "Lực lượng phối hợp",
        muc: Object.entries(DM.nguoi || {}).filter(([k]) => !CT_BO_QUA_DM.has(k))
          .map(([k, v]) => ({ ma: k, ten: v.ten || k, fb: `hinh/nguoi/${k}.png`, em: "🤝" }))
      },
      {
        tieuDe: "Thiết bị PCCC & CNCH",
        muc: Object.entries(DM.thiet_bi || {}).filter(([k]) => !CT_BO_QUA_DM.has(k))
          .map(([k, v]) => ({ ma: k, ten: v.ten || k, fb: `hinh/thiet_bi/${k}.png`, em: "🧰" }))
      },
      {
        tieuDe: "Hiện trường & Hạ tầng",
        muc: [
          { ma: "dam_chay", ten: "Đám cháy", fb: "hinh/o/dam_chay.png", em: "🔥" },
          { ma: "chay_vung", ten: "Cháy vùng / rừng", fb: "", em: "🔥" },
          { ma: "nan_nhan", ten: "Nạn nhân", fb: "hinh/o/nan_nhan.png", em: "🧍" },
          { ma: "nan_nhan_duoi_nuoc", ten: "Nạn nhân đuối nước", fb: "", em: "🌊" },
          { ma: "tu_dien", ten: "Cầu dao / tủ điện", fb: "", em: "⚡" },
          { ma: "van_gas", ten: "Van khóa gas", fb: "", em: "🔧" },
          { ma: "vat_can", ten: "Vật cản", fb: "hinh/o/vat_can.png", em: "🚧" },
          { ma: "cong", ten: "Cổng / lối vào", fb: "hinh/o/cong.png", em: "🚪" },
          { ma: "tuong_rao", ten: "Tường rào", fb: "hinh/o/tuong_rao.png", em: "🧱" },
          { ma: "duong_bang", ten: "Đường băng cản lửa", fb: "", em: "🪓" },
          { ma: "duong_tay", ten: "Đường vẽ tay", fb: "", em: "🛣" },
          { ma: "huong_xe_vao", ten: "Điểm xuất phát", fb: "hinh/o/huong_xe_vao.png", em: "🚩" },
        ]
      }
    ];
    return nhoms.filter(g => g.muc.length).map(g =>
      `<div class="bdc-ct-sub">${escCt(g.tieuDe)} (${g.muc.length})</div><div class="bdc-ct-luoi">`
      + g.muc.map(m => `<div class="bdc-ct-dong-kh" title="${escCt(m.ten)}">${hinhCt(m.ma, m.fb, m.em)}<span>${escCt(m.ten)}</span></div>`).join("")
      + `</div>`
    ).join("");
  }

  let lopNhayCT = null, ctSigCu = "", ctNhomHien = [], ctLanBam = {};
  function tatNhayCT() { if (lopNhayCT) lopNhayCT.clearLayers(); }
  function batNhayCT(items) {
    if (!lopNhayCT) lopNhayCT = L.layerGroup().addTo(map);
    lopNhayCT.clearLayers();
    (items || []).forEach(it => {
      if (it.lat == null || it.lng == null) return;
      L.marker([it.lat, it.lng], {
        interactive: false,
        keyboard: false,
        zIndexOffset: 900,
        icon: L.divIcon({ className: "ct-nhay-vong", iconSize: [44, 44], iconAnchor: [22, 22], html: "" })
      }).addTo(lopNhayCT);
    });
  }

  function capNhatChuThichBanDo(hopCt, ep) {
    if (!hopCt || hopCt.hidden) return;
    const ds = gomMonTrenBanDo();
    const sig = ds.map(g => `${g.key}:${g.items.length}`).join("|");
    if (!ep && sig === ctSigCu) return;
    ctSigCu = sig;
    ctNhomHien = ds;
    const vungBd = hopCt.querySelector("[data-ct-ban-do]");
    const demBd = hopCt.querySelector("[data-ct-dem-bd]");
    if (demBd) demBd.textContent = String(ds.reduce((s, g) => s + g.items.length, 0));
    if (vungBd) {
      if (!ds.length) {
        vungBd.innerHTML = `<div class="bdc-ct-trong">Chưa đặt món nào trên bản đồ.</div>`;
      } else {
        vungBd.innerHTML = ds.map((g, i) =>
          `<button type="button" class="bdc-ct-item" data-ct-idx="${i}" title="Rê chuột để nháy vị trí · Bấm để bay tới và chọn">${hinhCt(g.ma, g.fb, g.emoji)}<span class="bdc-ct-ten">${escCt(g.ten)}</span><b class="bdc-ct-sl">×${g.items.length}</b></button>`
        ).join("");
      }
    }
    const vungDM = hopCt.querySelector("[data-ct-tat-ca]");
    if (vungDM && !vungDM.dataset.daVe) {
      vungDM.innerHTML = htmlTatCaKyHieu();
      vungDM.dataset.daVe = "1";
    }
  }

  function veBanDoCon() {
    let el = $("#ban-do-con");
    if (!el) {
      el = document.createElement("div"); el.id = "ban-do-con";
      el.innerHTML = `<div class="bdc-ct-boc">
        <div class="bdc-chu-thich" hidden>
          <div class="bdc-ct-dau">
            <b>Chú thích</b>
            <button type="button" class="bdc-ct-dong" title="Thu gọn" aria-label="Thu gọn">✕</button>
          </div>
          <div class="bdc-ct-than">
            <details class="bdc-ct-sec" open>
              <summary>Mũi tên</summary>
              <div class="bdc-ct-sec-body">${HTML_CHU_THICH_MUI_TEN_NOI_DUNG}</div>
            </details>
            <details class="bdc-ct-sec" open>
              <summary>Trên bản đồ này <em data-ct-dem-bd>0</em></summary>
              <div class="bdc-ct-sec-body" data-ct-ban-do></div>
            </details>
            <details class="bdc-ct-sec">
              <summary>Tất cả ký hiệu</summary>
              <div class="bdc-ct-sec-body" data-ct-tat-ca></div>
            </details>
          </div>
        </div>
        <button type="button" class="bdc-nut-ct" aria-expanded="false" title="Xem chú thích ký hiệu & mũi tên"><span>Chú thích</span><i class="bdc-ct-mten">▴</i></button>
      </div><div class="bdc-khung"><img alt=""><i class="bdc-vung"></i><i class="bdc-xem"></i><canvas class="bdc-mon"></canvas></div><div class="bdc-goi-y">🖱 Giữ chuột trái kéo để di chuyển bản đồ · lăn chuột để phóng to, thu nhỏ</div>`;
      ($("#vung-map") || $("#canh")).appendChild(el); L.DomEvent.disableClickPropagation(el); L.DomEvent.disableScrollPropagation(el);
      const hopCt = el.querySelector(".bdc-chu-thich"), nutCt = el.querySelector(".bdc-nut-ct"), dongCt = el.querySelector(".bdc-ct-dong");
      const datMoCt = mo => {
        if (!hopCt || !nutCt) return;
        hopCt.hidden = !mo;
        nutCt.setAttribute("aria-expanded", mo ? "true" : "false");
        nutCt.classList.toggle("mo", !!mo);
        const mt = nutCt.querySelector(".bdc-ct-mten");
        if (mt) mt.textContent = mo ? "▾" : "▴";
        if (mo) capNhatChuThichBanDo(hopCt, true); else tatNhayCT();
        try { localStorage.setItem("lpa_mo_ct_mui_ten", mo ? "1" : "0"); } catch {}
      };
      datMoCt(false); // 0427cl26: luôn đóng khi mở app (bảng tự đóng khi bấm ngoài nên không nhớ trạng thái mở)
      if (nutCt) nutCt.addEventListener("click", e => { e.stopPropagation(); datMoCt(hopCt.hidden); });
      if (dongCt) dongCt.addEventListener("click", e => { e.stopPropagation(); datMoCt(false); });
      // 0427cl26 (ní: "chú thích bấm ngoài tự thoát như các thư mục cạnh bên"): bấm ra ngoài bảng / nút thì đóng, Esc cũng đóng
      document.addEventListener("pointerdown", e => {
        if (!hopCt || hopCt.hidden) return;
        if (hopCt.contains(e.target) || (nutCt && nutCt.contains(e.target))) return;
        datMoCt(false);
      }, true);
      document.addEventListener("keydown", e => { if (e.key === "Escape" && hopCt && !hopCt.hidden) datMoCt(false); });
      if (hopCt) {
        hopCt.addEventListener("mouseover", e => {
          const btn = e.target.closest(".bdc-ct-item");
          if (!btn) return;
          const g = ctNhomHien[+btn.dataset.ctIdx];
          if (g) batNhayCT(g.items);
        });
        hopCt.addEventListener("mouseleave", tatNhayCT);
        hopCt.addEventListener("click", e => {
          const btn = e.target.closest(".bdc-ct-item");
          if (!btn) return;
          const g = ctNhomHien[+btn.dataset.ctIdx];
          if (!g || !g.items.length) return;
          const stt = (ctLanBam[g.key] || 0) % g.items.length;
          ctLanBam[g.key] = stt + 1;
          const it = g.items[stt];
          if (it.lat != null && it.lng != null) map.setView([it.lat, it.lng], Math.max(map.getZoom(), 19), { animate: true });
          if (ctx.chonMon) ctx.chonMon(it.loai, it.id);
          batNhayCT([it]);
          setTimeout(tatNhayCT, 1600);
        });
      }
      const khung = el.querySelector(".bdc-khung"); let keo = false;
      const toi = e => { const b = el._b; if (!b) return; const r = khung.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
        map.panTo([b[2] - fy * (b[2] - b[0]), b[1] + fx * (b[3] - b[1])], { animate: !keo }); };
      khung.addEventListener("mousedown", e => { keo = true; toi(e); e.preventDefault(); });
      window.addEventListener("mousemove", e => { if (keo) toi(e); });
      window.addEventListener("mouseup", () => { keo = false; });
      map.on("move zoom resize", () => veBanDoCon());
    }
    const hopCtCur = el.querySelector(".bdc-chu-thich");
    if (hopCtCur && !hopCtCur.hidden) capNhatChuThichBanDo(hopCtCur, false);
    const bAnh = ctx.S.anh_vung && ctx.S.anh_vung.b ? ctx.S.anh_vung.b : null;
    const bVung = ctx.S.vung && ctx.S.vung.cat && ctx.S.vung.b ? ctx.S.vung.b : null;
    // 03/12 (Việc 1): Bản đồ con chỉ hiện vùng làm việc nới thêm 30% mỗi phía (giả định) thay vì cả ảnh 5x; ảnh nền lớn vẫn giữ 5x
    let b = bAnh;
    if (bVung) {
      const pLat = (bVung[2] - bVung[0]) * 0.30, pLng = (bVung[3] - bVung[1]) * 0.30;
      b = [bVung[0] - pLat, bVung[1] - pLng, bVung[2] + pLat, bVung[3] + pLng];
      if (bAnh) {
        b = [Math.max(bAnh[0], b[0]), Math.max(bAnh[1], b[1]), Math.min(bAnh[2], b[2]), Math.min(bAnh[3], b[3])];
      }
    }
    const khung = el.querySelector(".bdc-khung");
    khung.hidden = !b || !ctx.S.lop.ban_do_con;
    if (b && ctx.S.lop.ban_do_con) {
      el._b = b;
      // 0424d: Thu gọn bản đồ con (~136–196 px) cho thoáng góc bản đồ
      const sz = map.getSize(), wM = kc([b[0], b[1]], [b[0], b[3]]), hM = kc([b[0], b[1]], [b[2], b[1]]), W = Math.max(136, Math.min(196, Math.round(sz.x / 7.5))), Hh = Math.max(82, Math.min(148, Math.round(W * hM / Math.max(1, wM))));
      khung.style.width = W + "px"; khung.style.height = Hh + "px";
      const img = khung.querySelector("img");
      if (ctx.S.anh_vung && ctx.S.anh_vung.url && bAnh) {
        if (img.getAttribute("src") !== ctx.S.anh_vung.url) img.src = ctx.S.anh_vung.url;
        // Cắt đúng phần b (vùng + 30%) từ ảnh nền lớn bAnh (5x) bằng tọa độ % trong khung overflow:hidden
        const dLng = Math.max(1e-9, b[3] - b[1]), dLat = Math.max(1e-9, b[2] - b[0]);
        img.style.left = ((bAnh[1] - b[1]) / dLng * 100) + "%";
        img.style.top = ((b[2] - bAnh[2]) / dLat * 100) + "%";
        img.style.width = ((bAnh[3] - bAnh[1]) / dLng * 100) + "%";
        img.style.height = ((bAnh[2] - bAnh[0]) / dLat * 100) + "%";
        img.hidden = false;
      } else img.hidden = true;
      const dat = (q, bb) => { const x0 = (bb[1] - b[1]) / (b[3] - b[1]), x1 = (bb[3] - b[1]) / (b[3] - b[1]), y0 = (b[2] - bb[2]) / (b[2] - b[0]), y1 = (b[2] - bb[0]) / (b[2] - b[0]);
        q.style.left = Math.max(0, x0) * 100 + "%"; q.style.width = Math.max(0, Math.min(1, x1) - Math.max(0, x0)) * 100 + "%"; q.style.top = Math.max(0, y0) * 100 + "%"; q.style.height = Math.max(0, Math.min(1, y1) - Math.max(0, y0)) * 100 + "%"; };
      if (ctx.S.vung && ctx.S.vung.b) dat(khung.querySelector(".bdc-vung"), ctx.S.vung.b);
      const vb = map.getBounds(); dat(khung.querySelector(".bdc-xem"), [vb.getSouth(), vb.getWest(), vb.getNorth(), vb.getEast()]);
      // chấm lửa, xe trên bản đồ con
      const cv = khung.querySelector(".bdc-mon");
      // 0423i: Chỉ gán lại width/height khi kích thước đổi (tránh cấp phát lại backing buffer mỗi 260 ms ở Bước 4)
      if (cv.width !== W) cv.width = W;
      if (cv.height !== Hh) cv.height = Hh;
      const g = cv.getContext("2d"); g.clearRect(0, 0, W, Hh);
      const xy = p => [(p[1] - b[1]) / (b[3] - b[1]) * W, (b[2] - p[0]) / (b[2] - b[0]) * Hh];
      const cham = (p, mau, r) => { const [x, y] = xy(p); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = mau; g.fill(); g.lineWidth = 1; g.strokeStyle = "#fff"; g.stroke(); };
      dsDam().forEach(d => cham([d.lat, d.lng], "#ff4d2e", 4));
      ctx.S.xe.forEach(x => cham([x.lat, x.lng], "#d42a2a", 3));
      (ctx.S.thiet_bi || []).filter(t => t.nhom === "xe").forEach(t => cham([t.lat, t.lng], "#2b7bd4", 3));
    }
    // 03/12: Ở Bước 4 thay dòng hướng dẫn chuột bằng thống kê nhanh số lượng lực lượng & phương tiện
    const gy = el.querySelector(".bdc-goi-y");
    if (gy) {
      if (ctx.S.buoc === 4) {
        const nXeHT = (ctx.S.thiet_bi || []).filter(t => t.nhom === "xe").length;
        const nNg = ctx.S.xe.reduce((s, x) => s + (x.kip != null ? +x.kip : 6), 0) + (ctx.S.thiet_bi || []).filter(t => t.nhom === "xe").reduce((s, t) => s + kipXeKhac(t).length, 0) + (ctx.S.nguoi || []).reduce((s, n) => s + (+n.so || 1), 0);
        gy.textContent = `🚒 ${ctx.S.xe.length} xe CC · 🚐 ${nXeHT} xe HT · 👥 ${nNg} CBCS${(ctx.S.cuu_nan || []).length ? ` · 🧍 ${ctx.S.cuu_nan.length} nạn nhân` : ""}`;
      } else {
        gy.textContent = "🖱 Giữ chuột trái kéo bản đồ · lăn chuột phóng to, thu nhỏ";
      }
    }
  }

    function huyCatTam() { catTam = null; }
    return {
      veLopNet, catAnhVung, lamNetVung, batDauCat, khoaVung, xacNhanCatVung,
      veBangLop, veLop, veBanDoCon, huyCatTam
    };
  };
})(window);
