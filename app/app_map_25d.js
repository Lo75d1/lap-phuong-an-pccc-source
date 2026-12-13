// Module Chế độ xem Bản đồ 2.5D hiện đại (0424h) — tách hoàn toàn khỏi app.js, không cần thư viện ngoài
// Dựng khối nhà 3D nổi (extruded buildings + bóng đổ + shading tường/mái), xoay 360°, nghiêng 15°–65°,
// 3 kiểu nền lựa chọn (Đô thị tối / Vệ tinh 2.5D / Đô thị sáng), đồng bộ hiện trường & diễn tập Bước 4.
(function (global) {
  global.AppModules = global.AppModules || {};

  const MAU_BUOC = ["#dc2626", "#2563eb", "#16a34a", "#d97706", "#7c3aed"];
  const M_PER_LAT = 111320;

  const THEME = {
    toi: {
      nen: "#0b1220", luoi: "rgba(56,189,248,.07)",
      nuoc: "rgba(14,165,233,.32)", nuocVien: "#38bdf8",
      duongVien: "#1e293b", duongLoi: "#334155", duongTay: "#0ea5e9",
      bong: "rgba(2,6,23,.52)",
      tuongSang: "#334155", tuongToi: "#1e293b", mai: "#475569", maiVien: "rgba(148,163,184,.55)",
      rao: "#94a3b8", chu: "#f8fafc", chuVien: "#0f172a"
    },
    ve_tinh: {
      nen: "#15202b", luoi: "rgba(255,255,255,.06)",
      nuoc: "rgba(14,165,233,.28)", nuocVien: "#7dd3fc",
      duongVien: "rgba(15,23,42,.35)", duongLoi: "rgba(241,245,249,.35)", duongTay: "#38bdf8",
      bong: "rgba(0,0,0,.42)",
      tuongSang: "rgba(226,232,240,.82)", tuongToi: "rgba(148,163,184,.82)", mai: "rgba(248,250,252,.86)", maiVien: "rgba(51,65,85,.65)",
      rao: "#f8fafc", chu: "#ffffff", chuVien: "#0f172a"
    },
    sang: {
      nen: "#e9eef5", luoi: "rgba(15,23,42,.05)",
      nuoc: "#bae6fd", nuocVien: "#38bdf8",
      duongVien: "#cbd5e1", duongLoi: "#ffffff", duongTay: "#2563eb",
      bong: "rgba(15,23,42,.18)",
      tuongSang: "#e2e8f0", tuongToi: "#cbd5e1", mai: "#f8fafc", maiVien: "#94a3b8",
      rao: "#334155", chu: "#0f172a", chuVien: "#ffffff"
    }
  };

  global.AppModules.taoMap25D = function taoMap25D(ctx) {
    const { map, dsDam, thuTuViecXe, viTriTheoDuong, nhac } = ctx;
    let dangBat = false;
    let wrap = null, cv = null, g = null, bar = null;
    let kieuNen = "toi"; // "toi" | "ve_tinh" | "sang"
    let cam = { lat: 16.4637, lng: 107.5909, zoom: 17.6, pitch: 48, bearing: -20 };
    let rafId = 0;
    let anhNenImg = null, anhNenUrl = null;
    let keoTrangThai = null; // { mode: "pan"|"orbit", x0, y0, cam0 }

    function layDanhSachNha() {
      const S = ctx.S;
      const a = Array.isArray(S.nha) && S.nha.length ? S.nha : [];
      const b = S.quet && Array.isArray(S.quet.nha) ? S.quet.nha : [];
      return a.length ? a : b;
    }
    function layDanhSachDuong() {
      const S = ctx.S;
      const a = Array.isArray(S.duong) && S.duong.length ? S.duong : [];
      const b = S.quet && Array.isArray(S.quet.duong) ? S.quet.duong : [];
      return a.length ? a : b;
    }
    function layDanhSachNuoc() {
      const S = ctx.S;
      const qn = S.quet && Array.isArray(S.quet.nuoc) ? S.quet.nuoc : [];
      return [].concat(qn, S.nuoc || [], S.nuoc_tay || []);
    }

    function uocChieuCaoNha(n) {
      if (n.cao && isFinite(+n.cao)) return Math.max(3.5, Math.min(45, +n.cao));
      if (n.tang && isFinite(+n.tang)) return Math.max(3.5, Math.min(45, +n.tang * 3.2));
      const pts = Array.isArray(n) ? n : (n.diem || []);
      if (!pts.length) return 8;
      // Ước lượng chiều cao tự nhiên 6,5–14,5 m (giả định) ổn định theo tọa độ nhà
      const seed = Math.abs(Math.sin(pts[0][0] * 12345.6 + pts[0][1] * 54321.1));
      return +(6.5 + seed * 8.0).toFixed(1);
    }

    function taoDom() {
      if (wrap) return;
      wrap = document.createElement("div");
      wrap.id = "map-25d-wrap";
      wrap.hidden = true;
      wrap.innerHTML = `
        <canvas id="map-25d-cv"></canvas>
        <div id="map-25d-bar">
          <span class="m25-td">🧊 <b>Bản đồ 2.5D</b></span>
          <select id="m25-nen" title="Chọn nền bản đồ 2.5D">
            <option value="toi">🏙 Đô thị hiện đại (Tối)</option>
            <option value="ve_tinh">🛰 Vệ tinh 2.5D</option>
            <option value="sang">🗺 Đô thị sáng</option>
          </select>
          <label class="m25-sl" title="Góc nghiêng 2.5D">Nghiêng <input type="range" id="m25-pitch" min="15" max="64" value="48"></label>
          <button type="button" id="m25-xoay-trai" title="Xoay trái 30°">⟲</button>
          <button type="button" id="m25-bac" title="Về hướng Bắc">🧭 Bắc</button>
          <button type="button" id="m25-xoay-phai" title="Xoay phải 30°">⟳</button>
          <button type="button" id="m25-ve-2d" class="pri">✕ Về 2D</button>
        </div>
        <div class="m25-goi-y">Kéo trái: di chuyển · Kéo phải (hoặc Shift + kéo): xoay &amp; nghiêng 360° · Lăn chuột: phóng to/thu nhỏ</div>`;
      (document.getElementById("vung-map") || document.body).appendChild(wrap);
      cv = wrap.querySelector("#map-25d-cv");
      g = cv.getContext("2d");
      bar = wrap.querySelector("#map-25d-bar");

      const sNen = wrap.querySelector("#m25-nen");
      const slPitch = wrap.querySelector("#m25-pitch");
      sNen.value = kieuNen;
      sNen.onchange = () => { kieuNen = sNen.value; };
      slPitch.oninput = () => { cam.pitch = +slPitch.value; };
      wrap.querySelector("#m25-xoay-trai").onclick = () => { cam.bearing = (cam.bearing - 30) % 360; };
      wrap.querySelector("#m25-xoay-phai").onclick = () => { cam.bearing = (cam.bearing + 30) % 360; };
      wrap.querySelector("#m25-bac").onclick = () => { cam.bearing = 0; cam.pitch = 48; slPitch.value = "48"; };
      wrap.querySelector("#m25-ve-2d").onclick = () => tat();

      cv.addEventListener("contextmenu", e => e.preventDefault());
      cv.addEventListener("mousedown", e => {
        const orbit = e.button === 2 || e.shiftKey;
        keoTrangThai = { mode: orbit ? "orbit" : "pan", x0: e.clientX, y0: e.clientY, cam0: { ...cam } };
      });
      window.addEventListener("mousemove", e => {
        if (!keoTrangThai || !dangBat) return;
        const dx = e.clientX - keoTrangThai.x0, dy = e.clientY - keoTrangThai.y0;
        if (keoTrangThai.mode === "orbit") {
          cam.bearing = keoTrangThai.cam0.bearing + dx * 0.35;
          cam.pitch = Math.max(15, Math.min(64, keoTrangThai.cam0.pitch - dy * 0.28));
          slPitch.value = String(Math.round(cam.pitch));
        } else {
          const pxPerM = tinhPxPerM(cam.zoom);
          const cosP = Math.max(0.28, Math.cos(cam.pitch * Math.PI / 180));
          const rad = cam.bearing * Math.PI / 180;
          const vx = -dx / pxPerM, vy = dy / (pxPerM * cosP);
          const dEast = vx * Math.cos(rad) - vy * Math.sin(rad);
          const dNorth = vx * Math.sin(rad) + vy * Math.cos(rad);
          const mPerLng = M_PER_LAT * Math.max(0.2, Math.cos(cam.lat * Math.PI / 180));
          cam.lat = keoTrangThai.cam0.lat + dNorth / M_PER_LAT;
          cam.lng = keoTrangThai.cam0.lng + dEast / mPerLng;
        }
      });
      window.addEventListener("mouseup", () => { keoTrangThai = null; });
      cv.addEventListener("wheel", e => {
        e.preventDefault();
        cam.zoom = Math.max(14.5, Math.min(20.5, cam.zoom + (e.deltaY < 0 ? 0.32 : -0.32)));
      }, { passive: false });
      window.addEventListener("keydown", e => {
        if (e.key === "Escape" && dangBat) tat();
      });
    }

    function tinhPxPerM(z) {
      const mPerPx = 156543.03392 * Math.cos(cam.lat * Math.PI / 180) / Math.pow(2, z);
      return 1 / Math.max(0.02, mPerPx);
    }

    function veKhung(nowMs) {
      if (!dangBat || !cv || !g) return;
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.max(300, Math.round(rect.width)), H = Math.max(200, Math.round(rect.height));
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);

      const S = ctx.S;
      const th = THEME[kieuNen] || THEME.toi;
      const pxPerM = tinhPxPerM(cam.zoom);
      const rad = cam.bearing * Math.PI / 180;
      const cosB = Math.cos(rad), sinB = Math.sin(rad);
      const pRad = cam.pitch * Math.PI / 180;
      const cosP = Math.cos(pRad), sinP = Math.sin(pRad);
      const mPerLng = M_PER_LAT * Math.max(0.2, Math.cos(cam.lat * Math.PI / 180));
      const cx = W / 2, cy = H * 0.54;

      const toLocal = p => [(p[1] - cam.lng) * mPerLng, (p[0] - cam.lat) * M_PER_LAT];
      const proj = (p, zM = 0) => {
        const [ex, ny] = toLocal(p);
        const rx = ex * cosB + ny * sinB;
        const ry = -ex * sinB + ny * cosB;
        const persp = 1 / Math.max(0.45, Math.min(2.1, 1 + ry * 0.00055 * sinP));
        return [
          cx + rx * pxPerM * persp,
          cy - ry * pxPerM * cosP * persp - zM * pxPerM * sinP * persp,
          ry,
          persp
        ];
      };

      // 1. Nền bầu trời / mặt đất
      g.fillStyle = th.nen;
      g.fillRect(0, 0, W, H);

      // Lưới tọa độ mặt đất tạo chiều sâu hiện đại
      g.strokeStyle = th.luoi;
      g.lineWidth = 1;
      const buoc = 40;
      for (let i = -10; i <= 10; i++) {
        const a1 = [cam.lat + (i * buoc) / M_PER_LAT, cam.lng - (10 * buoc) / mPerLng];
        const a2 = [cam.lat + (i * buoc) / M_PER_LAT, cam.lng + (10 * buoc) / mPerLng];
        const p1 = proj(a1), p2 = proj(a2);
        g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke();
        const b1 = [cam.lat - (10 * buoc) / M_PER_LAT, cam.lng + (i * buoc) / mPerLng];
        const b2 = [cam.lat + (10 * buoc) / M_PER_LAT, cam.lng + (i * buoc) / mPerLng];
        const q1 = proj(b1), q2 = proj(b2);
        g.beginPath(); g.moveTo(q1[0], q1[1]); g.lineTo(q2[0], q2[1]); g.stroke();
      }

      // Nếu chọn nền vệ tinh và đã có ảnh cắt cục bộ S.anh_vung.url -> vẽ phủ mặt đất theo biến đổi affine 2.5D
      if (kieuNen === "ve_tinh" && S.anh_vung && S.anh_vung.url && S.anh_vung.b && S.anh_vung.b.length === 4) {
        if (anhNenUrl !== S.anh_vung.url) {
          anhNenUrl = S.anh_vung.url;
          anhNenImg = new Image();
          anhNenImg.src = anhNenUrl;
        }
        if (anhNenImg && anhNenImg.complete && anhNenImg.naturalWidth > 0) {
          const ab = S.anh_vung.b;
          const pNW = proj([ab[2], ab[1]]), pNE = proj([ab[2], ab[3]]), pSW = proj([ab[0], ab[1]]);
          const ux = (pNE[0] - pNW[0]) / anhNenImg.naturalWidth;
          const uy = (pNE[1] - pNW[1]) / anhNenImg.naturalWidth;
          const vx = (pSW[0] - pNW[0]) / anhNenImg.naturalHeight;
          const vy = (pSW[1] - pNW[1]) / anhNenImg.naturalHeight;
          g.save();
          g.transform(ux, uy, vx, vy, pNW[0], pNW[1]);
          g.globalAlpha = 0.88;
          g.drawImage(anhNenImg, 0, 0);
          g.restore();
        }
      }

      // 2. Mặt nước
      layDanhSachNuoc().forEach(n => {
        const pts = Array.isArray(n) ? n : (n && n.diem);
        if (!pts || pts.length < 2) return;
        const ps = pts.map(p => proj(p, 0));
        g.beginPath();
        ps.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
        if (pts.length >= 3) {
          g.closePath();
          g.fillStyle = th.nuoc;
          g.fill();
          g.strokeStyle = th.nuocVien;
          g.lineWidth = 1.2;
          g.stroke();
        } else {
          g.strokeStyle = th.nuocVien;
          g.lineWidth = Math.max(3, 6 * pxPerM / 6);
          g.lineCap = "round";
          g.stroke();
        }
      });

      // 3. Đường OSM + đường vẽ tay
      const boObj = (!Array.isArray(S.duong_bo) && S.duong_bo && typeof S.duong_bo === "object") ? S.duong_bo : null;
      const boSet = Array.isArray(S.duong_bo) ? new Set(S.duong_bo) : null;
      layDanhSachDuong().forEach(d => {
        const pts = Array.isArray(d) ? d : (d && d.diem);
        if (!pts || pts.length < 2) return;
        if (d.id != null && ((boSet && boSet.has(d.id)) || (boObj && boObj[d.id]))) return;
        const ps = pts.map(p => proj(p, 0));
        const wD = Math.max(3.5, Math.min(18, (+d.rong || 5.5) * pxPerM * 0.55));
        g.beginPath();
        ps.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
        g.lineCap = "round"; g.lineJoin = "round";
        g.strokeStyle = th.duongVien; g.lineWidth = wD + 2; g.stroke();
        g.strokeStyle = th.duongLoi; g.lineWidth = wD; g.stroke();
      });
      (S.duong_tay || []).forEach(d => {
        if (!d || !d.diem || d.diem.length < 2) return;
        const ps = d.diem.map(p => proj(p, 0));
        g.beginPath();
        ps.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
        g.strokeStyle = th.duongTay; g.lineWidth = Math.max(2.5, 4 * pxPerM / 6); g.lineCap = "round"; g.stroke();
      });

      // 4. Dải ngăn cháy & Vùng cháy trên mặt đất
      (S.duong_bang || []).forEach(db => {
        if (!db || !db.diem || db.diem.length < 2) return;
        const ps = db.diem.map(p => proj(p, 0.2));
        g.beginPath();
        ps.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
        g.strokeStyle = "#f59e0b";
        g.lineWidth = Math.max(3, 5 * pxPerM / 6);
        g.setLineDash(db.co_san ? [] : [8, 5]);
        g.stroke();
        g.setLineDash([]);
      });
      (S.chay_vung || []).forEach(v => {
        if (!v || !v.diem || v.diem.length < 3) return;
        const ps = v.diem.map(p => proj(p, 0.3));
        g.beginPath();
        ps.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
        g.closePath();
        g.fillStyle = "rgba(239,68,68,.38)";
        g.fill();
        g.strokeStyle = "#fb923c";
        g.lineWidth = 2.2;
        g.stroke();
      });

      // 5. Đường vòi chữa cháy
      (S.tuyen || []).forEach(t => {
        if (!t || t.tren_xe) return;
        const veDay = (arr, w) => {
          if (!arr || arr.length < 2) return;
          const ps = arr.map(p => proj(p, 0.25));
          g.beginPath();
          ps.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
          g.strokeStyle = "#38bdf8"; g.lineWidth = w; g.lineCap = "round"; g.stroke();
        };
        veDay(t.diem, 3);
        (t.nhanh_diem || []).forEach(nh => veDay(nh, 2.2));
      });

      // 6. Khối nhà 3D nổi (Painter's Algorithm: sắp từ xa -> gần theo depth)
      const nhaItems = layDanhSachNha().map(n => {
        const pts = Array.isArray(n) ? n : (n && n.diem);
        if (!pts || pts.length < 3) return null;
        const hM = uocChieuCaoNha(n);
        const day = pts.map(p => proj(p, 0));
        const depth = day.reduce((s, q) => s + q[2], 0) / day.length;
        // Bỏ qua nhà quá xa ngoài khung hình để giữ 60fps
        if (day.every(q => q[0] < -120 || q[0] > W + 120 || q[1] < -120 || q[1] > H + 120)) return null;
        return { pts, hM, day, depth };
      }).filter(Boolean).sort((a, b) => b.depth - a.depth);

      // Bóng đổ mặt đất (lệch nhẹ theo hướng nắng Đông Nam)
      g.fillStyle = th.bong;
      nhaItems.forEach(item => {
        const offLat = -item.hM * 0.28 / M_PER_LAT, offLng = item.hM * 0.34 / mPerLng;
        const sh = item.pts.map(p => proj([p[0] + offLat, p[1] + offLng], 0));
        g.beginPath();
        sh.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
        g.closePath();
        g.fill();
      });

      // Vẽ tường + mái từng khối nhà 3D
      nhaItems.forEach(item => {
        const { pts, hM, day } = item;
        const mai = pts.map(p => proj(p, hM));
        const n = pts.length;
        const canh = [];
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          const dEdge = (day[i][2] + day[j][2]) / 2;
          canh.push({ i, j, dEdge });
        }
        canh.sort((a, b) => b.dEdge - a.dEdge);
        canh.forEach(({ i, j }) => {
          const sang = (day[j][0] - day[i][0]) > (day[j][1] - day[i][1]);
          g.beginPath();
          g.moveTo(day[i][0], day[i][1]);
          g.lineTo(day[j][0], day[j][1]);
          g.lineTo(mai[j][0], mai[j][1]);
          g.lineTo(mai[i][0], mai[i][1]);
          g.closePath();
          g.fillStyle = sang ? th.tuongSang : th.tuongToi;
          g.fill();
          g.strokeStyle = th.maiVien;
          g.lineWidth = 0.6;
          g.stroke();
        });
        g.beginPath();
        mai.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
        g.closePath();
        g.fillStyle = th.mai;
        g.fill();
        g.strokeStyle = th.maiVien;
        g.lineWidth = 1;
        g.stroke();
      });

      // 7. Tường rào nổi 3D (cao 2,2 m)
      (S.rao || []).forEach(r => {
        if (!r || !r.diem || r.diem.length < 2) return;
        const pts = r.kin ? r.diem.concat([r.diem[0]]) : r.diem;
        for (let i = 0; i < pts.length - 1; i++) {
          const a0 = proj(pts[i], 0), b0 = proj(pts[i + 1], 0);
          const a1 = proj(pts[i], 2.2), b1 = proj(pts[i + 1], 2.2);
          g.beginPath();
          g.moveTo(a0[0], a0[1]); g.lineTo(b0[0], b0[1]); g.lineTo(b1[0], b1[1]); g.lineTo(a1[0], a1[1]);
          g.closePath();
          g.fillStyle = "rgba(148,163,184,.42)"; g.fill();
          g.strokeStyle = th.rao; g.lineWidth = 1.1; g.stroke();
        }
      });

      // 8. Đám cháy điểm (hiệu ứng lửa + cột khói 3D sống động)
      const pulse = 0.88 + 0.16 * Math.sin((nowMs || 0) / 180);
      dsDam().forEach((d, idx) => {
        const p0 = proj([d.lat, d.lng], 0);
        const pDinh = proj([d.lat, d.lng], 12 * pulse);
        const rPx = Math.max(10, Math.min(44, (d.r_hien || 6) * pxPerM * p0[3]));
        const grd = g.createRadialGradient(p0[0], p0[1], 2, p0[0], p0[1], rPx * 1.4);
        grd.addColorStop(0, "rgba(254,240,138,.95)");
        grd.addColorStop(0.45, "rgba(249,115,22,.78)");
        grd.addColorStop(1, "rgba(220,38,38,0)");
        g.fillStyle = grd;
        g.beginPath(); g.arc(p0[0], p0[1], rPx * 1.4, 0, Math.PI * 2); g.fill();
        // Cột khói nhẹ bay lên
        const kh = g.createLinearGradient(p0[0], p0[1], pDinh[0], pDinh[1] - 24);
        kh.addColorStop(0, "rgba(251,146,60,.85)");
        kh.addColorStop(0.55, "rgba(100,116,139,.45)");
        kh.addColorStop(1, "rgba(100,116,139,0)");
        g.strokeStyle = kh;
        g.lineWidth = Math.max(8, rPx * 0.65);
        g.lineCap = "round";
        g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(pDinh[0], pDinh[1] - 20); g.stroke();
      });

      // 9. Xe chữa cháy & xe hỗ trợ dạng khối hộp 3D có nhãn nổi
      const canhB4 = S.buoc === 4;
      const veKhoiXe = (p, hDeg, daiM, rongM, caoM, mauThan, mauMai, nhan) => {
        const rH = (hDeg || 0) * Math.PI / 180;
        const dE = Math.sin(rH), dN = Math.cos(rH);
        const rE = Math.cos(rH), rN = -Math.sin(rH);
        const hl = daiM / 2, hw = rongM / 2;
        const goc = [
          [p[0] + (dN * hl + rN * hw) / M_PER_LAT, p[1] + (dE * hl + rE * hw) / mPerLng],
          [p[0] + (dN * hl - rN * hw) / M_PER_LAT, p[1] + (dE * hl - rE * hw) / mPerLng],
          [p[0] + (-dN * hl - rN * hw) / M_PER_LAT, p[1] + (-dE * hl - rE * hw) / mPerLng],
          [p[0] + (-dN * hl + rN * hw) / M_PER_LAT, p[1] + (-dE * hl + rE * hw) / mPerLng],
        ];
        const d0 = goc.map(q => proj(q, 0)), d1 = goc.map(q => proj(q, caoM));
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          g.beginPath();
          g.moveTo(d0[i][0], d0[i][1]); g.lineTo(d0[j][0], d0[j][1]); g.lineTo(d1[j][0], d1[j][1]); g.lineTo(d1[i][0], d1[i][1]);
          g.closePath();
          g.fillStyle = mauThan; g.fill();
          g.strokeStyle = "rgba(15,23,42,.5)"; g.lineWidth = 0.8; g.stroke();
        }
        g.beginPath();
        d1.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
        g.closePath();
        g.fillStyle = mauMai; g.fill();
        g.strokeStyle = "#ffffff"; g.lineWidth = 1; g.stroke();
        // Nhãn nổi trên nóc xe
        const pTop = proj(p, caoM + 2.2);
        g.font = "700 11px system-ui";
        g.textAlign = "center";
        g.lineWidth = 3;
        g.strokeStyle = th.chuVien;
        g.strokeText(nhan, pTop[0], pTop[1]);
        g.fillStyle = th.chu;
        g.fillText(nhan, pTop[0], pTop[1]);
      };

      (S.xe || []).forEach((x, idx) => {
        let p = [x.lat, x.lng], h = +x.huong || 0;
        if (canhB4 && typeof viTriTheoDuong === "function") {
          const vt = viTriTheoDuong(x, S.t);
          if (!vt.hien) return;
          if (vt.chay && vt.p) { p = vt.p; h = vt.huong; }
        }
        veKhoiXe(p, h, 8.2, 2.5, 3.1, "#b91c1c", "#ef4444", `X${idx + 1}`);
      });

      (S.thiet_bi || []).filter(t => t.nhom === "xe").forEach((t, idx) => {
        let p = [t.lat, t.lng], h = +t.huong || 0;
        if (canhB4 && typeof viTriTheoDuong === "function") {
          const vt = viTriTheoDuong(t, S.t);
          if (!vt.hien) return;
          if (vt.chay && vt.p) { p = vt.p; h = vt.huong; }
        }
        const laThang = t.ma === "xe_thang";
        veKhoiXe(p, h, laThang ? 10.5 : 7.2, 2.5, 3.0, laThang ? "#991b1b" : "#1d4ed8", laThang ? "#f87171" : "#3b82f6", laThang ? "THANG" : `HT${idx + 1}`);
      });

      // 10. Chấm trụ nước & nạn nhân
      (S.thiet_bi || []).filter(t => t.ma === "tru_nuoc" || t.ma === "nguon_nuoc").forEach(t => {
        const q = proj([t.lat, t.lng], 1.2);
        g.beginPath(); g.arc(q[0], q[1], 5, 0, Math.PI * 2);
        g.fillStyle = "#0ea5e9"; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.stroke();
      });
      (S.cuu_nan || []).forEach((c, idx) => {
        const q = proj([c.lat, c.lng], 1.6);
        g.beginPath(); g.arc(q[0], q[1], 5.5, 0, Math.PI * 2);
        g.fillStyle = "#facc15"; g.fill(); g.strokeStyle = "#0f172a"; g.lineWidth = 1.5; g.stroke();
      });

      rafId = requestAnimationFrame(veKhung);
    }

    function bat() {
      taoDom();
      if (map) {
        const c = map.getCenter();
        cam.lat = c.lat; cam.lng = c.lng;
        cam.zoom = Math.max(15.5, Math.min(19.5, map.getZoom()));
      }
      dangBat = true;
      wrap.hidden = false;
      document.body.classList.add("che-do-25d");
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(veKhung);
      if (ctx.veLop) ctx.veLop();
    }

    function tat() {
      if (!dangBat) return;
      dangBat = false;
      cancelAnimationFrame(rafId);
      if (wrap) wrap.hidden = true;
      document.body.classList.remove("che-do-25d");
      if (map) {
        try { map.setView([cam.lat, cam.lng], cam.zoom, { animate: false }); } catch {}
      }
      if (ctx.veLop) ctx.veLop();
    }

    function batTat() { if (dangBat) tat(); else bat(); }
    function dangHoatDong() { return dangBat; }

    return { bat, tat, batTat, dangHoatDong };
  };
})(window);
