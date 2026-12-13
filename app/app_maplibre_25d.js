// Module Bản đồ 2.5D bằng MapLibre GL JS (0424o) — tách hoàn toàn khỏi app.js
// Dual-map đàng hoàng: nền vệ tinh không bao giờ bị "Map data not yet available" (maxzoom: 17 + phủ S.anh_vung.url),
// đẩy nổi khối nhà 3D (fill-extrusion), vẽ đúng ảnh thật HinhVe (xe, xe thang vươn cần, ba chạc, khớp nối, tia nước,
// đám cháy, trụ nước, nạn nhân, chiến sĩ Bước 4) đúng tỷ lệ mét & đồng bộ theo thời gian thực S.t!
(function (global) {
  global.AppModules = global.AppModules || {};

  function taoStyle(kieu, anhVung) {
    const isToi = kieu === "toi";
    const isDuong = kieu === "duong_pho";
    const sources = {};
    const layers = [{ id: "nen-bg", type: "background", paint: { "background-color": isToi ? "#0f172a" : "#e2e8f0" } }];

    if (kieu === "ve_tinh") {
      // Quan trọng: Esri World Imagery ở VN chỉ phủ đủ tới zoom 17 — đặt maxzoom: 17 để zoom 18..21 tự overzoom mượt,
      // không bao giờ trả về ô ảnh chữ "Map data not yet available"!
      sources["raster-base"] = {
        type: "raster",
        tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
        tileSize: 256, maxzoom: 17, attribution: "© Esri World Imagery"
      };
      layers.push({ id: "raster-layer", type: "raster", source: "raster-base", paint: { "raster-opacity": 1 } });
      // Nếu người dùng đã cắt vùng (có S.anh_vung.url nét cao) -> phủ lên đúng tọa độ 4 góc vùng làm việc
      if (anhVung && anhVung.url && anhVung.b && anhVung.b.length === 4) {
        const b = anhVung.b; // [s, w, n, e]
        sources["anh-vung-cat"] = {
          type: "image",
          url: anhVung.url,
          coordinates: [
            [b[1], b[2]], // NW
            [b[3], b[2]], // NE
            [b[3], b[0]], // SE
            [b[1], b[0]], // SW
          ]
        };
        layers.push({ id: "anh-vung-layer", type: "raster", source: "anh-vung-cat", paint: { "raster-opacity": 1 } });
      }
    } else if (isDuong) {
      sources["raster-base"] = {
        type: "raster",
        tiles: [
          "https://a.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
          "https://b.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
          "https://c.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
        ],
        tileSize: 256, maxzoom: 18, attribution: "© OpenStreetMap (HOT)"
      };
      layers.push({ id: "raster-layer", type: "raster", source: "raster-base", paint: { "raster-opacity": 0.96 } });
    } else {
      sources["raster-base"] = {
        type: "raster",
        tiles: [
          "https://a.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
          "https://b.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
        ],
        tileSize: 256, maxzoom: 18
      };
      layers.push({
        id: "raster-layer", type: "raster", source: "raster-base",
        paint: { "raster-opacity": 0.30, "raster-saturation": -0.9, "raster-brightness-max": 0.44 }
      });
    }

    return {
      version: 8,
      sources,
      layers,
      light: { anchor: "viewport", color: "#ffffff", intensity: isToi ? 0.5 : 0.42, position: [1.2, 210, 35] }
    };
  }

  const ll2lnglat = p => [p[1], p[0]];
  const dongVong = arr => {
    const out = arr.map(ll2lnglat);
    if (out.length >= 3) {
      const a = out[0], b = out[out.length - 1];
      if (a[0] !== b[0] || a[1] !== b[1]) out.push([a[0], a[1]]);
    }
    return out;
  };
  const emptyFC = () => ({ type: "FeatureCollection", features: [] });

  // Ánh xạ mã xe trong app sang đúng tên file ảnh trong hinh/xe/ (trùng x.mau: hh_isuzu_fvr_5, hh_isuzu_nqr...)
  function maHinhXe(mau) {
    const HV = global.HinhVe;
    if (HV && HV.DM && HV.DM.xe && HV.DM.xe[mau]) return mau;
    return mau || "hh_isuzu_fvr_5";
  }

  function maHinhNguoi(viec, vai) {
    const v = String(viec || "");
    if (vai === "chi_huy") return "chi_huy";
    if (/cầm lăng|phun|lăng giá|băng ướt/i.test(v)) return "cam_lang";
    if (/rải vòi|kéo vòi|lấy vòi/i.test(v)) return "rai_voi";
    if (/cứu|khiêng|cõng|dìu|nạn nhân/i.test(v)) return "cuu_nan";
    if (/đường băng|phát dọn|củng cố/i.test(v)) return "chien_si_mo_bang_1";
    return "chien_si";
  }

  global.AppModules.taoMapLibre25D = function taoMapLibre25D(ctx) {
    const { map, kc, diem, huong, dsDam, viTriTheoDuong, viTriGioThang, layCanh, nhac } = ctx;
    let dangBat = false;
    let wrap = null, mlMap = null, daSanSang = false;
    let kieuNen = "ve_tinh"; // "ve_tinh" | "duong_pho" | "toi"
    let dsMarker = []; // { mk, fnCoGian }
    let timerDongBo = 0;

    function layNha() {
      const S = ctx.S;
      const a = Array.isArray(S.nha) && S.nha.length ? S.nha : [];
      const b = S.quet && Array.isArray(S.quet.nha) ? S.quet.nha : [];
      return a.length ? a : b;
    }

    function uocCaoNha(n) {
      if (n && n.cao && isFinite(+n.cao)) return Math.max(3.5, Math.min(45, +n.cao));
      if (n && n.tang && isFinite(+n.tang)) return Math.max(3.5, Math.min(45, +n.tang * 3.2));
      const pts = Array.isArray(n) ? n : (n && n.diem) || [];
      if (!pts.length) return 8;
      // Chiều cao giả định 6,5–14,5 m ổn định theo vị trí khi OSM không ghi số tầng
      const seed = Math.abs(Math.sin(pts[0][0] * 12345.6 + pts[0][1] * 54321.1));
      return +(6.5 + seed * 8.0).toFixed(1);
    }

    function tinhPxPerM(lat) {
      if (!mlMap) return 4;
      const z = mlMap.getZoom();
      // MapLibre 512px world scale: mPerPx = 78271.51696 * cos(lat) / 2^z
      const mPerPx = 78271.51696 * Math.max(0.2, Math.cos((lat || 16.46) * Math.PI / 180)) / Math.pow(2, z);
      return 1 / Math.max(0.015, mPerPx);
    }

    function taoDom() {
      if (wrap) return;
      wrap = document.createElement("div");
      wrap.id = "ml25-wrap";
      wrap.hidden = true;
      wrap.innerHTML = `
        <div id="ml25-canvas"></div>
        <div id="ml25-bar" aria-label="Điều khiển góc nhìn 2.5D">
          <select id="ml25-nen" title="Chọn nền bản đồ 2.5D">
            <option value="ve_tinh">Vệ tinh 2.5D</option>
            <option value="duong_pho">Đường phố 2.5D</option>
            <option value="toi">Đô thị tối</option>
          </select>
          <label class="ml25-sl" title="Góc nghiêng 2.5D">Nghiêng <input type="range" id="ml25-pitch" min="0" max="48" value="28"></label>
          <button type="button" id="ml25-trai" title="Xoay trái 30°">⟲</button>
          <button type="button" id="ml25-bac" title="Về hướng Bắc">Bắc</button>
          <button type="button" id="ml25-phai" title="Xoay phải 30°">⟳</button>
          <button type="button" id="ml25-ve-2d" class="pri" title="Quay về bản đồ 2D (Esc)">2D</button>
        </div>`;
      (document.getElementById("vung-map") || document.body).appendChild(wrap);

      const sNen = wrap.querySelector("#ml25-nen");
      const slPitch = wrap.querySelector("#ml25-pitch");
      sNen.value = kieuNen;
      sNen.onchange = () => {
        kieuNen = sNen.value;
        if (mlMap) {
          daSanSang = false;
          mlMap.setStyle(taoStyle(kieuNen, ctx.S.anh_vung));
          mlMap.once("style.load", () => { ganCacLop(); capNhatDuLieu(); });
        }
      };
      slPitch.oninput = () => { if (mlMap) mlMap.setPitch(+slPitch.value); };
      wrap.querySelector("#ml25-trai").onclick = () => { if (mlMap) mlMap.easeTo({ bearing: mlMap.getBearing() - 30, duration: 240 }); };
      wrap.querySelector("#ml25-phai").onclick = () => { if (mlMap) mlMap.easeTo({ bearing: mlMap.getBearing() + 30, duration: 240 }); };
      wrap.querySelector("#ml25-bac").onclick = () => { if (mlMap) { mlMap.easeTo({ bearing: 0, pitch: 28, duration: 280 }); slPitch.value = "28"; } };
      wrap.querySelector("#ml25-ve-2d").onclick = () => tat();

      window.addEventListener("keydown", e => {
        if (e.key === "Escape" && dangBat) tat();
      });
    }

    function ganCacLop() {
      if (!mlMap) return;
      const isToi = kieuNen === "toi";
      const isSat = kieuNen === "ve_tinh";

      const addSrc = id => {
        if (!mlMap.getSource(id)) mlMap.addSource(id, { type: "geojson", data: emptyFC() });
      };
      ["ml-nuoc", "ml-duong", "ml-chay-vung", "ml-bang", "ml-voi", "ml-khop", "ml-rao", "ml-nha"].forEach(addSrc);

      mlMap.addLayer({
        id: "ml-nuoc-fill", type: "fill", source: "ml-nuoc",
        paint: { "fill-color": "#38bdf8", "fill-opacity": isSat ? 0.25 : 0.42 }
      });
      mlMap.addLayer({
        id: "ml-duong-line", type: "line", source: "ml-duong",
        paint: { "line-color": "#0ea5e9", "line-width": 4, "line-opacity": 0.72 },
        layout: { "line-cap": "round", "line-join": "round" }
      });
      mlMap.addLayer({
        id: "ml-chay-vung-fill", type: "fill-extrusion", source: "ml-chay-vung",
        paint: { "fill-extrusion-color": "#ef4444", "fill-extrusion-height": 1.6, "fill-extrusion-opacity": 0.50 }
      });
      mlMap.addLayer({
        id: "ml-bang-line", type: "line", source: "ml-bang",
        paint: { "line-color": "#f59e0b", "line-width": 6, "line-opacity": 0.88 },
        layout: { "line-cap": "round", "line-join": "round" }
      });
      mlMap.addLayer({
        id: "ml-rao-3d", type: "line", source: "ml-rao",
        paint: { "line-color": isToi ? "#94a3b8" : "#f8fafc", "line-width": 3, "line-dasharray": [3, 2] }
      });
      mlMap.addLayer({
        id: "ml-nha-3d", type: "fill-extrusion", source: "ml-nha",
        paint: {
          "fill-extrusion-color": isToi ? "#334155" : (isSat ? "#cbd5e1" : "#f1f5f9"),
          "fill-extrusion-height": ["get", "cao"],
          "fill-extrusion-base": 0,
          "fill-extrusion-opacity": isSat ? 0.42 : 0.85
        }
      });
      // Đường vòi nằm trên mặt đất rõ nét + viền trắng nhẹ
      mlMap.addLayer({
        id: "ml-voi-vien", type: "line", source: "ml-voi",
        paint: { "line-color": "#ffffff", "line-width": 6.2, "line-opacity": 0.72 },
        layout: { "line-cap": "round", "line-join": "round" }
      });
      mlMap.addLayer({
        id: "ml-voi-line", type: "line", source: "ml-voi",
        paint: { "line-color": "#2563eb", "line-width": 3.8, "line-opacity": 0.98 },
        layout: { "line-cap": "round", "line-join": "round" }
      });
      mlMap.addLayer({
        id: "ml-khop-pts", type: "circle", source: "ml-khop",
        paint: { "circle-radius": 4, "circle-color": "#facc15", "circle-stroke-color": "#1e293b", "circle-stroke-width": 1.2 }
      });
      daSanSang = true;
    }

    function xoaMarkers() {
      dsMarker.forEach(o => o.mk.remove());
      dsMarker = [];
    }

    function coGianTatCa() {
      dsMarker.forEach(o => { if (o.fnCoGian) o.fnCoGian(); });
    }

    // Đặt ảnh thật từ HinhVe lên mặt đất MapLibre (bám sát mặt đất 2.5D & tự xoay/co giãn đúng tỷ lệ mét; tự fallback SVG nếu thiếu PNG)
    function datAnhMatDat(ll, src, rongM, daiM, huongDeg, badgeSo, zIdx, fbNhom, fbMa) {
      const ml = global.maplibregl; if (!ml || !mlMap) return;
      const el = document.createElement("div");
      el.className = "ml25-mat-dat";
      if (zIdx) el.style.zIndex = String(zIdx);
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.style.cssText = "width:100%;height:100%;display:block;object-fit:fill;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45));";
      img.onerror = () => {
        const HV = global.HinhVe;
        const sv = HV && fbNhom && fbMa && HV.DM && HV.DM[fbNhom] && HV.DM[fbNhom][fbMa] ? HV.lay(fbNhom, fbMa) : null;
        if (sv) { img.remove(); el.insertAdjacentHTML("afterbegin", sv); }
        else img.style.display = "none";
      };
      el.appendChild(img);
      if (badgeSo != null) {
        const b = document.createElement("span");
        b.className = "ml25-so";
        b.textContent = String(badgeSo);
        el.appendChild(b);
      }
      const mk = new ml.Marker({
        element: el,
        anchor: "center",
        pitchAlignment: "map",
        rotationAlignment: "map",
        rotation: huongDeg || 0
      }).setLngLat(ll2lnglat(ll)).addTo(mlMap);

      const fnCoGian = () => {
        const pxm = tinhPxPerM(ll[0]);
        const w = Math.max(12, rongM * pxm);
        const h = Math.max(16, daiM * pxm);
        el.style.width = w.toFixed(1) + "px";
        el.style.height = h.toFixed(1) + "px";
      };
      fnCoGian();
      dsMarker.push({ mk, fnCoGian });
    }

    // Đặt ảnh tia nước thật (hinh/hieu_ung/tia_nuoc.png) bám mặt đất từ đầu lăng tới lửa
    function datTiaNuoc(pGoc, pDich, maxM) {
      const ml = global.maplibregl; if (!ml || !mlMap || !pGoc || !pDich) return;
      const dM = Math.min(maxM || 22, kc(pGoc, pDich));
      if (dM < 1) return;
      const hDeg = huong(pGoc, pDich);
      const pGiua = diem(pGoc[0], pGoc[1], dM / 2, hDeg);
      const el = document.createElement("div");
      el.className = "ml25-mat-dat";
      el.style.zIndex = "30";
      const img = document.createElement("img");
      img.src = "hinh/hieu_ung/tia_nuoc.png";
      img.alt = "";
      img.style.cssText = "width:100%;height:100%;display:block;object-fit:fill;opacity:.9;";
      el.appendChild(img);
      const mk = new ml.Marker({
        element: el,
        anchor: "center",
        pitchAlignment: "map",
        rotationAlignment: "map",
        rotation: hDeg
      }).setLngLat(ll2lnglat(pGiua)).addTo(mlMap);

      const fnCoGian = () => {
        const pxm = tinhPxPerM(pGiua[0]);
        const h = Math.max(18, dM * pxm);
        const w = Math.max(10, h * 0.42);
        el.style.width = w.toFixed(1) + "px";
        el.style.height = h.toFixed(1) + "px";
      };
      fnCoGian();
      dsMarker.push({ mk, fnCoGian });
    }

    // Đặt ảnh 2D đứng nổi trên bản đồ 2.5D (chiến sĩ, đám cháy, trụ nước, nạn nhân; có fallback SVG sạch)
    function datDungNoi(ll, src, wPx, hPx, extraCls, fbNhom, fbMa) {
      const ml = global.maplibregl; if (!ml || !mlMap) return;
      const el = document.createElement("div");
      el.className = "ml25-dung " + (extraCls || "");
      el.style.width = wPx + "px";
      el.style.height = hPx + "px";
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.style.cssText = "width:100%;height:100%;display:block;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5));";
      img.onerror = () => {
        const HV = global.HinhVe;
        const sv = HV && fbNhom && fbMa && HV.DM && HV.DM[fbNhom] && HV.DM[fbNhom][fbMa] ? HV.lay(fbNhom, fbMa) : null;
        if (sv) { img.remove(); el.insertAdjacentHTML("afterbegin", sv); }
        else img.style.display = "none";
      };
      el.appendChild(img);
      const mk = new ml.Marker({
        element: el,
        anchor: "bottom",
        pitchAlignment: "viewport",
        rotationAlignment: "viewport"
      }).setLngLat(ll2lnglat(ll)).addTo(mlMap);
      dsMarker.push({ mk, fnCoGian: null });
    }

    function capNhatDuLieu() {
      if (!mlMap || !daSanSang) return;
      const S = ctx.S;
      const HV = global.HinhVe;
      const canh = (S.buoc === 4 && typeof layCanh === "function") ? layCanh() : null;
      const setData = (id, features) => {
        const src = mlMap.getSource(id);
        if (src) src.setData({ type: "FeatureCollection", features });
      };

      // 1. Khối nhà 3D
      const fNha = layNha().map(n => {
        const pts = Array.isArray(n) ? n : (n && n.diem);
        if (!pts || pts.length < 3) return null;
        return { type: "Feature", properties: { cao: uocCaoNha(n) }, geometry: { type: "Polygon", coordinates: [dongVong(pts)] } };
      }).filter(Boolean);
      setData("ml-nha", fNha);

      // 2. Mặt nước, Đường vẽ tay, Cháy vùng, Dải ngăn cháy, Tường rào
      setData("ml-nuoc", [].concat(S.nuoc || [], S.nuoc_tay || []).filter(n => n && n.diem && n.diem.length >= 3)
        .map(n => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [dongVong(n.diem)] } })));
      setData("ml-duong", (S.duong_tay || []).filter(d => d && d.diem && d.diem.length >= 2)
        .map(d => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: d.diem.map(ll2lnglat) } })));
      setData("ml-chay-vung", (S.chay_vung || []).filter(v => v && v.diem && v.diem.length >= 3)
        .map(v => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [dongVong(v.diem)] } })));
      setData("ml-bang", (S.duong_bang || []).filter(b => b && b.diem && b.diem.length >= 2)
        .map(b => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: b.diem.map(ll2lnglat) } })));
      setData("ml-rao", (S.rao || []).filter(r => r && r.diem && r.diem.length >= 2)
        .map(r => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: (r.kin ? r.diem.concat([r.diem[0]]) : r.diem).map(ll2lnglat) } })));

      // 3. Đường vòi chữa cháy & khớp nối vàng
      const fVoi = [], fKhop = [];
      const themLineVoi = pts => {
        if (!pts || pts.length < 2) return;
        fVoi.push({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: pts.map(ll2lnglat) } });
        if (pts.length >= 2) {
          const mid = pts[Math.floor(pts.length / 2)];
          fKhop.push({ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: ll2lnglat(mid) } });
        }
      };

      xoaMarkers();

      if (canh && Array.isArray(canh.tuyen) && canh.tuyen.length) {
        const luaTamChung = canh.lua && canh.lua.tam ? canh.lua.tam : null;
        canh.tuyen.forEach(tu => {
          if (tu.diem && tu.diem.length >= 2 && (tu.da_rai_m == null || tu.da_rai_m > 0.5)) themLineVoi(tu.diem);
          const pDichTia = tu.tia_den || tu.lua_tam || luaTamChung;
          if (tu.phun && tu.dau && pDichTia) datTiaNuoc(tu.dau, pDichTia, tu.R || 24);
        });
      } else {
        (S.tuyen || []).forEach(t => {
          if (!t || t.tren_xe) return;
          themLineVoi(t.diem);
          (t.nhanh_diem || []).forEach(nh => themLineVoi(nh));
        });
      }
      setData("ml-voi", fVoi);
      setData("ml-khop", fKhop);

      // 4. Đám cháy điểm (1 ngọn lửa đứng nổi sắc nét, không vẽ đè 2 ảnh tạo số 8)
      const damList = dsDam();
      damList.forEach(d => {
        datDungNoi([d.lat, d.lng], "hinh/hieu_ung/lua_1.png", 38, 42, "ml25-lua-noi");
      });

      // 5. Xe chữa cháy (đúng ảnh thật HinhVe + kích thước mét × 1.5 + hướng + số xe)
      (S.xe || []).forEach((x, idx) => {
        let p = [x.lat, x.lng], h = +x.huong || 0;
        if (S.buoc === 4 && typeof viTriTheoDuong === "function") {
          const vt = viTriTheoDuong(x, S.t);
          if (!vt.hien) return;
          if (vt.chay && vt.p) { p = vt.p; h = vt.huong; }
        }
        const ma = maHinhXe(x.mau);
        const dm = (HV && HV.DM && HV.DM.xe && HV.DM.xe[ma]) || { rong_m: 2.5, dai_m: 8.2 };
        const src = dm.src || `hinh/xe/${ma}.png?v=dot5`;
        datAnhMatDat(p, src, dm.rong_m * 1.45, dm.dai_m * 1.45, h, idx + 1, 25, "xe", ma);
      });

      // 6. Xe hỗ trợ / Xe thang (vẽ cả thân + cần thang vươn!) & Thiết bị (trụ nước, cổng...)
      (S.thiet_bi || []).forEach(t => {
        if (t.nhom === "xe") {
          let p = [t.lat, t.lng], h = +t.huong || 0;
          if (S.buoc === 4 && typeof viTriTheoDuong === "function") {
            const vt = viTriTheoDuong(t, S.t);
            if (!vt.hien) return;
            if (vt.chay && vt.p) { p = vt.p; h = vt.huong; }
          }
          if (t.ma === "xe_thang" && typeof viTriGioThang === "function") {
            const gt = viTriGioThang(t, S.t || 0, S.buoc === 4);
            const dmT = (HV && HV.DM && HV.DM.xe && HV.DM.xe.xe_thang_than) || { rong_m: 2.5, dai_m: 10.5 };
            datAnhMatDat(p, "hinh/xe/xe_thang_than.png?v=dot5", dmT.rong_m * 1.45, dmT.dai_m * 1.45, h, null, 24);
            if (gt && gt.vuon > 4) {
              const pGiua = diem(gt.tamMam[0], gt.tamMam[1], gt.vuon / 2, gt.gocCan);
              datAnhMatDat(pGiua, "hinh/xe/xe_thang_can.png?v=dot5", 1.35, gt.vuon, gt.gocCan, null, 26);
              datAnhMatDat(gt.pGio, "hinh/xe/xe_thang_gio.png?v=dot5", 2.2, 2.2, gt.gocCan, null, 27);
            }
          } else {
            const dm = (HV && HV.DM && HV.DM.xe && HV.DM.xe[t.ma]) || { rong_m: 2.4, dai_m: 7.4 };
            const src = dm.src || `hinh/xe/${t.ma}.png?v=dot5`;
            datAnhMatDat(p, src, dm.rong_m * 1.45, dm.dai_m * 1.45, h, null, 24, "xe", t.ma);
          }
        } else if (t.ma === "tru_nuoc" || t.ma === "nguon_nuoc") {
          datDungNoi([t.lat, t.lng], `hinh/thiet_bi/${t.ma}.png?v=dot5`, 22, 26, "ml25-tb", "thiet_bi", t.ma);
        }
      });

      // 7. Nạn nhân & Chiến sĩ Bước 4 (đọc đúng ng.vi_tri từ canh.nguoi, đứng nổi trên nền 2.5D!)
      (S.cuu_nan || []).forEach(c => {
        datDungNoi([c.lat, c.lng], "hinh/nguoi/nan_nhan.png?v=dot5", 22, 24, "ml25-nn", "nguoi", "nan_nhan");
      });
      if (canh && Array.isArray(canh.nguoi)) {
        canh.nguoi.forEach(ng => {
          const pos = ng && (ng.vi_tri || ng.p);
          if (!pos || ng.an) return;
          const maNg = maHinhNguoi(ng.dang_lam || ng.viec, ng.vai);
          datDungNoi(pos, `hinh/nguoi/${maNg}.png?v=dot5`, 22, 24, "ml25-cs", "nguoi", maNg);
        });
      }
    }

    function bat() {
      if (!global.maplibregl) {
        if (nhac) nhac("⚠ Chưa nạp được thư viện MapLibre GL JS (app/lib/maplibre-gl.js).", 4000);
        return;
      }
      taoDom();
      const c = map ? map.getCenter() : { lat: 16.4637, lng: 107.5909 };
      const z = map ? Math.max(12, Math.min(19.5, map.getZoom() - 1)) : 16.5;

      dangBat = true;
      wrap.hidden = false;
      document.body.classList.add("che-do-25d");

      if (!mlMap) {
        mlMap = new global.maplibregl.Map({
          container: wrap.querySelector("#ml25-canvas"),
          style: taoStyle(kieuNen, ctx.S.anh_vung),
          center: [c.lng, c.lat],
          zoom: z,
          pitch: 28,
          bearing: 0,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          antialias: true
        });
        mlMap.on("pitch", () => {
          const sl = wrap.querySelector("#ml25-pitch");
          if (sl) sl.value = String(Math.round(mlMap.getPitch()));
        });
        mlMap.on("zoom", coGianTatCa);
        mlMap.on("load", () => {
          ganCacLop();
          capNhatDuLieu();
        });
      } else {
        mlMap.resize();
        mlMap.jumpTo({ center: [c.lng, c.lat], zoom: z, pitch: 28, bearing: 0 });
        capNhatDuLieu();
      }

      clearInterval(timerDongBo);
      timerDongBo = setInterval(() => {
        if (dangBat && ctx.S.buoc === 4) capNhatDuLieu();
      }, 400);

      if (ctx.veLop) ctx.veLop();
    }

    function tat() {
      if (!dangBat) return;
      dangBat = false;
      clearInterval(timerDongBo);
      if (mlMap && map) {
        const c = mlMap.getCenter();
        const z = Math.max(13, Math.min(22, mlMap.getZoom() + 1));
        try { map.setView([c.lat, c.lng], z, { animate: false }); } catch {}
      }
      if (wrap) wrap.hidden = true;
      document.body.classList.remove("che-do-25d");
      if (ctx.veLop) ctx.veLop();
    }

    function batTat() { if (dangBat) tat(); else bat(); }
    function dangHoatDong() { return dangBat; }

    return { bat, tat, batTat, dangHoatDong, capNhatDuLieu };
  };
})(window);
