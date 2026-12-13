// Tìm đường đi bộ / rải vòi / xe vào sân và tạo hình vòi nằm tự nhiên — Claude viết 28/11/2026.
// Không có số liệu nghiệp vụ trong file này: cỡ ô lưới, lề tránh nhà, độ cong vòi, khúc dự trữ là số dựng hình (giả định),
// không ảnh hưởng thủy lực (số cuộn vẫn tính theo chiều dài tuyến × hệ số tuyến có nguồn trong tinh_toan.js).
(function (g) {
  "use strict";
  const R = 6371000, rad = Math.PI / 180;

  // Hệ tọa độ phẳng cục bộ (mét) quanh một điểm gốc
  function heToaDo(goc) {
    const c = Math.cos(goc[0] * rad);
    return {
      xy: p => [(p[1] - goc[1]) * rad * R * c, (p[0] - goc[0]) * rad * R],
      ll: q => [goc[0] + q[1] / (R * rad), goc[1] + q[0] / (R * rad * c)],
    };
  }
  const dai = ds => { let s = 0; for (let i = 1; i < ds.length; i++) s += Math.hypot(ds[i][0] - ds[i - 1][0], ds[i][1] - ds[i - 1][1]); return s; };
  function trong(p, poly) { // điểm trong đa giác (tọa độ phẳng)
    let co = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) co = !co;
    }
    return co;
  }
  function kcDoan(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  }

  // 0420r (ní: "kéo 1 cái mà load 3 s"): tô đa giác LỚN (sông, hồ, biển) lên lưới bằng quét hàng thay vì thử từng ô.
  // Trước: mỗi ô trong khung sông thử trong()+kcDoan với ~480 cạnh -> ~2,5 s. Giờ: mỗi hàng tìm giao điểm 1 lần + tô lề dọc từng cạnh.
  // Kết quả như cũ: ô có tâm nằm trong đa giác (chẵn-lẻ) HOẶC cách cạnh < le thì gán val.
  function toDaGiac(mask, val, P, nx, ny, x0, y0, om, le) {
    let b = Infinity, d = -Infinity;
    for (const q of P) { if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1]; }
    const j0 = Math.max(0, Math.floor((b - y0) / om)), j1 = Math.min(ny - 1, Math.ceil((d - y0) / om));
    const xs = [];
    for (let j = j0; j <= j1; j++) {
      const y = y0 + j * om; xs.length = 0;
      for (let i = 0, m = P.length - 1; i < P.length; m = i++) {
        const A = P[i], B = P[m];
        if ((A[1] > y) !== (B[1] > y)) xs.push((B[0] - A[0]) * (y - A[1]) / (B[1] - A[1]) + A[0]);
      }
      if (xs.length < 2) continue;
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const iA = Math.max(0, Math.ceil((xs[k] - x0) / om)), iB = Math.min(nx - 1, Math.ceil((xs[k + 1] - x0) / om) - 1);
        for (let i = iA; i <= iB; i++) mask[j * nx + i] = val;
      }
    }
    if (le > 0) for (let k = 0, m = P.length - 1; k < P.length; m = k++) {
      const A = P[k], B = P[m];
      const i0 = Math.max(0, Math.floor((Math.min(A[0], B[0]) - le - x0) / om)), i1 = Math.min(nx - 1, Math.ceil((Math.max(A[0], B[0]) + le - x0) / om));
      const jj0 = Math.max(0, Math.floor((Math.min(A[1], B[1]) - le - y0) / om)), jj1 = Math.min(ny - 1, Math.ceil((Math.max(A[1], B[1]) + le - y0) / om));
      for (let j = jj0; j <= jj1; j++) for (let i = i0; i <= i1; i++) if (kcDoan([x0 + i * om, y0 + j * om], A, B) < le) mask[j * nx + i] = val;
    }
  }

  // o: { diem: [[lat,lng]...] (các điểm cần phủ), nha: [đa giác lat/lng], duong: [polyline lat/lng] (ưu tiên đi),
  //      o_m: cỡ ô (0,75), le_m: lề tránh nhà (0,4), bien_m: lề quanh vùng (30) }
  function taoLuoi(o) {
    const diem = o.diem.filter(Boolean);
    const goc = [diem.reduce((s, p) => s + p[0], 0) / diem.length, diem.reduce((s, p) => s + p[1], 0) / diem.length];
    const H = heToaDo(goc), om = o.o_m || 0.75, le = o.le_m != null ? o.le_m : 0.4, bien = o.bien_m || 30;
    const ps = diem.map(H.xy);
    const x0 = Math.min(...ps.map(p => p[0])) - bien, y0 = Math.min(...ps.map(p => p[1])) - bien;
    const nx = Math.ceil((Math.max(...ps.map(p => p[0])) + bien - x0) / om) + 1, ny = Math.ceil((Math.max(...ps.map(p => p[1])) + bien - y0) / om) + 1;
    const chan = new Uint8Array(nx * ny), gia = new Float32Array(nx * ny).fill(1);
    const tam = (i, j) => [x0 + i * om, y0 + j * om];
    (o.nha || []).forEach(poly => {
      const P = poly.map(H.xy);
      const bx0 = Math.max(0, Math.floor((Math.min(...P.map(p => p[0])) - le - x0) / om)), bx1 = Math.min(nx - 1, Math.ceil((Math.max(...P.map(p => p[0])) + le - x0) / om));
      const by0 = Math.max(0, Math.floor((Math.min(...P.map(p => p[1])) - le - y0) / om)), by1 = Math.min(ny - 1, Math.ceil((Math.max(...P.map(p => p[1])) + le - y0) / om));
      for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) {
        const c = tam(i, j);
        if (trong(c, P)) { chan[j * nx + i] = 1; continue; }
        if (le > 0) for (let k = 0, m = P.length - 1; k < P.length; m = k++) if (kcDoan(c, P[k], P[m]) < le) { chan[j * nx + i] = 1; break; }
      }
    });
    // Tường rào: o.rao = [[lat,lng]...] (rào kín thì lặp lại điểm đầu ở cuối); o.mo = [{p:[lat,lng], r_m}] chỗ cổng mở.
    // Rào vẽ thành vệt dày (lề le_m mỗi bên), rồi khoét ô quanh cổng — chỉ khoét ô của rào, không khoét nhà.
    if (o.rao && o.rao.length) {
      const raoO = new Uint8Array(nx * ny), day_ = Math.max(om * 0.75, le + 0.15);
      o.rao.forEach(line => {
        const P = line.map(H.xy);
        for (let k = 1; k < P.length; k++) {
          const a = P[k - 1], b = P[k];
          const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - day_ - x0) / om)), i1 = Math.min(nx - 1, Math.ceil((Math.max(a[0], b[0]) + day_ - x0) / om));
          const j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - day_ - y0) / om)), j1 = Math.min(ny - 1, Math.ceil((Math.max(a[1], b[1]) + day_ - y0) / om));
          for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (kcDoan(tam(i, j), a, b) <= day_) raoO[j * nx + i] = 1;
        }
      });
      (o.mo || []).forEach(m => {
        const c = H.xy(m.p), r = m.r_m || 2, ci = Math.round((c[0] - x0) / om), cj = Math.round((c[1] - y0) / om), n = Math.ceil(r / om) + 1;
        for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) if (i >= 0 && j >= 0 && i < nx && j < ny && Math.hypot(tam(i, j)[0] - c[0], tam(i, j)[1] - c[1]) <= r) raoO[j * nx + i] = 0;
      });
      for (let k = 0; k < nx * ny; k++) if (raoO[k]) chan[k] = 1;
    }
    // 0419a (JOB-SUA-22 Đợt 1): Mặt nước là vật cản cho người, vòi, xe — chỉ đi qua được ở cầu (o.cau: [{diem, rong_m}] hoặc [[lat,lng]...])
    let nuocO = null;
    if (o.nuoc && o.nuoc.length) {
      nuocO = new Uint8Array(nx * ny);
      o.nuoc.forEach(poly => {
        if (!poly || poly.length < 3) return;
        toDaGiac(nuocO, 1, poly.map(H.xy), nx, ny, x0, y0, om, le);
      });
      // Khoét hành lang cầu (bridge=yes) chỉ trên mặt nạ nước nuocO — không khoét nhà hay rào
      (o.cau || []).forEach(cItem => {
        const pts = Array.isArray(cItem) ? cItem : (cItem && cItem.diem);
        if (!pts || pts.length < 2) return;
        const halfW = Math.max(om * 1.1, ((cItem && +cItem.rong_m) || 6) / 2 + 0.5);
        const P = pts.map(H.xy);
        for (let k = 1; k < P.length; k++) {
          const a = P[k - 1], b = P[k];
          const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - halfW - x0) / om)), i1 = Math.min(nx - 1, Math.ceil((Math.max(a[0], b[0]) + halfW - x0) / om));
          const j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - halfW - y0) / om)), j1 = Math.min(ny - 1, Math.ceil((Math.max(a[1], b[1]) + halfW - y0) / om));
          for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
            if (kcDoan(tam(i, j), a, b) <= halfW) nuocO[j * nx + i] = 0;
          }
        }
      });
      for (let k = 0; k < nx * ny; k++) if (nuocO[k]) chan[k] = 1;
    }
    (o.duong || []).forEach(line => { // ô trên đường đi được rẻ hơn: vòi, người bám theo đường, lối đi
      const P = line.map(H.xy);
      for (let k = 1; k < P.length; k++) {
        const n = Math.ceil(Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]) / (om / 2));
        for (let s = 0; s <= n; s++) {
          const x = P[k - 1][0] + (P[k][0] - P[k - 1][0]) * s / n, y = P[k - 1][1] + (P[k][1] - P[k - 1][1]) * s / n;
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
            const i = Math.round((x - x0) / om) + di, j = Math.round((y - y0) / om) + dj;
            if (i >= 0 && j >= 0 && i < nx && j < ny) gia[j * nx + i] = Math.min(gia[j * nx + i], 0.75);
          }
        }
      }
    });
    return { H, om, x0, y0, nx, ny, chan, gia, nuoc: nuocO };
  }
  // 0419b (JOB-SUA-22 Đợt 2): Lưới đường đi RIÊNG trên mặt nước cho xuồng / ca nô (chỉ các ô bên trong đa giác o.nuoc đi được; đất liền bị chặn!)
  function taoLuoiNuoc(o) {
    const diem = o.diem || [], nuocDs = (o.nuoc || []).filter(p => p && p.length >= 3);
    const all = diem.slice();
    nuocDs.forEach(p => p.forEach(q => all.push(q)));
    if (!all.length) return null;
    const H = heToaDo(all[0]), xy = all.map(H.xy);
    const bien = o.bien_m != null ? o.bien_m : 15;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    xy.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    x0 -= bien; y0 -= bien; x1 += bien; y1 += bien;
    const om = o.o_m || Math.max(1.5, Math.ceil(Math.max(x1 - x0, y1 - y0) / 160 * 2) / 2);
    const nx = Math.ceil((x1 - x0) / om) + 1, ny = Math.ceil((y1 - y0) / om) + 1;
    const chan = new Uint8Array(nx * ny).fill(1), gia = new Float32Array(nx * ny).fill(1);
    const tam = (i, j) => [x0 + i * om, y0 + j * om];
    nuocDs.forEach(poly => toDaGiac(chan, 0, poly.map(H.xy), nx, ny, x0, y0, om, 0));
    // 0419f (JOB-SUA-23): Thuyền neo là vật cản trên mặt nước -> xuồng cứu nạn phải đi vòng quanh thân thuyền!
    const thuyenCan = (o.thuyen_can || []).filter(p => p && p.length >= 3);
    thuyenCan.forEach(poly => {
      const P = poly.map(H.xy), demT = 0.6;
      let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
      P.forEach(p => { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); });
      const i0 = Math.max(0, Math.floor((a - demT - x0) / om)), i1 = Math.min(nx - 1, Math.ceil((c + demT - x0) / om));
      const j0 = Math.max(0, Math.floor((b - demT - y0) / om)), j1 = Math.min(ny - 1, Math.ceil((d + demT - y0) / om));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const pt = tam(i, j);
        if (trong(pt, P)) { chan[j * nx + i] = 1; continue; }
        for (let k = 0, m = P.length - 1; k < P.length; m = k++) {
          if (kcDoan(pt, P[k], P[m]) <= demT) { chan[j * nx + i] = 1; break; }
        }
      }
    });
    return { H, om, x0, y0, nx, ny, chan, gia, la_nuoc: true };
  }
  const oCua = (L, q) => [Math.max(0, Math.min(L.nx - 1, Math.round((q[0] - L.x0) / L.om))), Math.max(0, Math.min(L.ny - 1, Math.round((q[1] - L.y0) / L.om)))];
  function oTrongGanNhat(L, i, j) { // ô bị chặn (trong nhà) -> ô trống gần nhất theo vòng tròn nở dần
    if (!L.chan[j * L.nx + i]) return [i, j];
    for (let r = 1; r < 80; r++) {
      let best = null, bd = Infinity;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        const a = i + di, b = j + dj;
        if (a < 0 || b < 0 || a >= L.nx || b >= L.ny || L.chan[b * L.nx + a]) continue;
        const d = di * di + dj * dj; if (d < bd) { bd = d; best = [a, b]; }
      }
      if (best) return best;
    }
    return [i, j];
  }
  function nhinThay(L, a, b) { // đoạn thẳng a-b (phẳng) không cắt ô bị chặn
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (L.om / 2));
    for (let s = 1; s < n; s++) {
      const [i, j] = oCua(L, [a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n]);
      if (L.chan[j * L.nx + i]) return false;
    }
    return true;
  }
  // A* 8 hướng trên lưới; trả polyline phẳng đã kéo thẳng các đoạn nhìn thấy nhau
  function aSao(L, A, B) {
    let [ai, aj] = oTrongGanNhat(L, ...oCua(L, A)), [bi, bj] = oTrongGanNhat(L, ...oCua(L, B));
    const N = L.nx * L.ny, gS = new Float32Array(N).fill(Infinity), tr = new Int32Array(N).fill(-1), dong = new Uint8Array(N);
    const s = aj * L.nx + ai; let e = bj * L.nx + bi;
    const h = k => Math.hypot(k % L.nx - bi, Math.floor(k / L.nx) - bj) * 0.9;
    const heap = [[h(s), s]]; gS[s] = 0;
    const day = (it) => { heap.push(it); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
    const lay = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
    const tamO = k => [L.x0 + (k % L.nx) * L.om, L.y0 + Math.floor(k / L.nx) * L.om];
    const nhinO = (k1, k2) => nhinThay(L, tamO(k1), tamO(k2));
    const DI = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
    // Lazy Theta*: nối thẳng về "ông" (cha của ô hiện tại); chỉ kiểm tầm nhìn khi lấy ô ra khỏi hàng đợi → đường mọi hướng, nhanh.
    let hGan = Infinity, kGan = s; // ô tới được gần đích nhất (khi đích bị bao kín: đi tới sát nhất có thể)
    const kcO = (k1, k2) => Math.hypot(k1 % L.nx - k2 % L.nx, Math.floor(k1 / L.nx) - Math.floor(k2 / L.nx));
    while (heap.length) {
      const [, k] = lay(); if (dong[k]) continue;
      const i = k % L.nx, j = Math.floor(k / L.nx);
      if (tr[k] !== -1 && !nhinO(tr[k], k)) { // cha không nhìn thấy: chọn lại cha trong các ô kề đã đóng
        let bg = Infinity, bp = -1;
        for (const [di, dj, w] of DI) {
          const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= L.nx || b >= L.ny) continue;
          const n = b * L.nx + a; if (!dong[n]) continue;
          const gm = gS[n] + w * (L.gia[n] + L.gia[k]) / 2; if (gm < bg) { bg = gm; bp = n; }
        }
        if (bp !== -1) { gS[k] = bg; tr[k] = bp; }
      }
      dong[k] = 1; if (k === e) break;
      const hk = h(k); if (hk < hGan) { hGan = hk; kGan = k; }
      for (const [di, dj] of DI) {
        const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= L.nx || b >= L.ny) continue;
        const kk = b * L.nx + a; if (L.chan[kk] || dong[kk]) continue;
        if (di && dj && (L.chan[j * L.nx + a] || L.chan[b * L.nx + i])) continue; // không lách chéo qua góc nhà
        const pk = tr[k] !== -1 ? tr[k] : k;
        const gm = gS[pk] + kcO(pk, kk) * (L.gia[pk] + L.gia[kk]) / 2;
        if (gm < gS[kk]) { gS[kk] = gm; tr[kk] = pk; day([gm + h(kk), kk]); }
      }
    }
    let toiDich = true;
    if (!dong[e]) { if (kGan === s) return null; e = kGan; toiDich = false; }
    const o = []; for (let k = e; k !== -1; k = tr[k]) o.push([L.x0 + (k % L.nx) * L.om, L.y0 + Math.floor(k / L.nx) * L.om]);
    o.reverse();
    const ds = [L.chan[oCua(L, A)[1] * L.nx + oCua(L, A)[0]] ? o[0] : A].concat(o.slice(1, -1), [!toiDich || L.chan[oCua(L, B)[1] * L.nx + oCua(L, B)[0]] ? o[o.length - 1] : B]);
    // kéo thẳng (string pulling): chỉ giữ điểm ngoặt cần thiết
    const gon = [ds[0]]; let i = 0;
    while (i < ds.length - 1) { let j = ds.length - 1; while (j > i + 1 && !nhinThay(L, ds[i], ds[j])) j--; gon.push(ds[j]); i = j; }
    return gon;
  }
  // Đường đi qua lần lượt các điểm (vd xe -> cổng -> lửa). Trả [lat,lng][]; null nếu bị kẹt.
  function timDuong(L, cacDiem) {
    let ra = [];
    for (let k = 1; k < cacDiem.length; k++) {
      const d = aSao(L, L.H.xy(cacDiem[k - 1]), L.H.xy(cacDiem[k]));
      if (!d) return null;
      ra = ra.concat(k > 1 ? d.slice(1) : d);
    }
    return ra.map(L.H.ll);
  }

  // Hình vòi nằm tự nhiên (chỉ để vẽ): bo góc (vòi không gấp khúc), lượn nhẹ hai bên, khúc dự trữ gần lăng.
  // o: { ban_kinh: 1.2 m, lech: 0.3 m, chu_ky: 9 m, du_tru: 3 m } — số dựng hình, giả định.
  function hinhVoi(dsLL, o) {
    o = o || {};
    if (!dsLL || dsLL.length < 2) return dsLL;
    const H = heToaDo(dsLL[0]);
    let P = dsLL.map(H.xy);
    const L0 = dai(P); if (L0 < 0.5) return dsLL;
    const rk = o.ban_kinh != null ? o.ban_kinh : 1.2;
    // 1. bo góc bằng cung tròn nội tiếp bán kính rk (rút ngắn ở mỗi góc theo đoạn kề)
    if (P.length > 2) {
      const Q = [P[0]];
      for (let i = 1; i < P.length - 1; i++) {
        const a = P[i - 1], b = P[i], c = P[i + 1];
        const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
        const goc = Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (lu * lv || 1))));
        const cat = Math.min(rk / Math.tan(goc / 2 || 1e-6), lu * 0.45, lv * 0.45);
        const p1 = [b[0] + u[0] / lu * cat, b[1] + u[1] / lu * cat], p2 = [b[0] + v[0] / lv * cat, b[1] + v[1] / lv * cat];
        for (let s = 0; s <= 6; s++) { const t = s / 6, m = 1 - t; Q.push([m * m * p1[0] + 2 * m * t * b[0] + t * t * p2[0], m * m * p1[1] + 2 * m * t * b[1] + t * t * p2[1]]); }
      }
      Q.push(P[P.length - 1]); P = Q;
    }
    // 2. chia đều 0,5 m rồi lượn nhẹ vuông góc (biên độ tắt dần ở hai đầu: đầu nối bơm và lăng thẳng)
    const deu = [P[0]]; let du = 0;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = 0.5 - du;
      while (s <= l) { deu.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]); s += 0.5; }
      du = l - (s - 0.5);
    }
    deu.push(P[P.length - 1]);
    const lech = o.lech != null ? o.lech : 0.3, ck = o.chu_ky || 9, Lt = (deu.length - 1) * 0.5;
    const pha = o.pha != null ? o.pha : 1.3;
    let out = deu.map((p, i) => {
      const a = deu[Math.max(0, i - 1)], b = deu[Math.min(deu.length - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1]], lt = Math.hypot(...t) || 1;
      const s = i * 0.5, tat = Math.min(1, s / 3, (Lt - s) / 3);
      const d = lech * tat * (Math.sin(2 * Math.PI * s / ck + pha) * 0.7 + Math.sin(2 * Math.PI * s / (ck * 0.37) + pha * 2) * 0.3);
      return [p[0] - t[1] / lt * d, p[1] + t[0] / lt * d];
    });
    // 3. khúc dự trữ trước lăng: vòng chữ S nằm cạnh đường vòi, dài ~du_tru m
    const dt = o.du_tru != null ? o.du_tru : 3;
    if (dt > 0 && out.length > 8) {
      const n = out.length, cuoi = out[n - 1], truoc = out[n - 7], hx = cuoi[0] - truoc[0], hy = cuoi[1] - truoc[1], lh = Math.hypot(hx, hy) || 1;
      const ux = hx / lh, uy = hy / lh, nx_ = -uy, ny_ = ux, goc = out[n - 7];
      const vong = []; const m = 14;
      for (let s = 1; s <= m; s++) { const t = s / m; const x = Math.sin(t * Math.PI * 2) * dt / 4.5, tien = t * 3; vong.push([goc[0] + ux * tien + nx_ * x, goc[1] + uy * tien + ny_ * x]); }
      out = out.slice(0, n - 6).concat(vong, [cuoi]);
    }
    return out.map(H.ll);
  }

  // Điểm có nằm trong vòng rào kín nào không (rào kín: điểm cuối trùng điểm đầu)
  function trongRao(p, raoKin) { return raoKin.some(line => { const H = heToaDo(line[0]); return trong(H.xy(p), line.map(H.xy)); }); }
  function trongDaGiac(p, poly) { if (!poly || poly.length < 3) return false; const H = heToaDo(poly[0]); return trong(H.xy(p), poly.map(H.xy)); }

  // Kiểm tra tầm nhìn từ đầu lăng tới lửa (mục G1): đoạn thẳng không cắt ô chặn của lưới,
  // trừ các ô thuộc chính căn nhà đang cháy (boQuaNha: đa giác lat/lng của nhà chứa lửa, nếu có).
  function _coChan(L, pXY, boQuaXY) {
    const [i, j] = oCua(L, pXY);
    const idx = j * L.nx + i;
    if (!L.chan[idx]) return false;
    if (L.nuoc && L.nuoc[idx]) return false; // mặt nước mở không cản tầm nhìn tia nước phun qua sông/hồ
    if (boQuaXY && boQuaXY.length >= 3) {
      if (trong(pXY, boQuaXY)) return false;
      for (let k = 0, m = boQuaXY.length - 1; k < boQuaXY.length; m = k++) {
        if (kcDoan(pXY, boQuaXY[k], boQuaXY[m]) <= Math.max(0.6, L.om)) return false;
      }
    }
    return true;
  }
  function nhinThayLua(L, aLL, bLL, boQuaNha) {
    if (!L || !aLL || !bLL) return true;
    const a = L.H.xy(aLL), b = L.H.xy(bLL);
    const boQuaXY = boQuaNha && boQuaNha.length >= 3 ? boQuaNha.map(L.H.xy) : null;
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (dist < L.om * 0.5) return true;
    const n = Math.ceil(dist / (L.om / 2));
    for (let s = 1; s < n; s++) {
      const p = [a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n];
      if (_coChan(L, p, boQuaXY)) return false;
    }
    return true;
  }
  // Điểm tia nước chạm vật cản đầu tiên (mục G1): trả null nếu thông suốt, ngược lại trả [lat, lng] tại tường/rào.
  function tiaChanTai(L, aLL, bLL, boQuaNha) {
    if (!L || !aLL || !bLL) return null;
    const a = L.H.xy(aLL), b = L.H.xy(bLL);
    const boQuaXY = boQuaNha && boQuaNha.length >= 3 ? boQuaNha.map(L.H.xy) : null;
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (dist < L.om * 0.5) return null;
    const n = Math.ceil(dist / (L.om / 2));
    for (let s = 1; s < n; s++) {
      const p = [a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n];
      if (_coChan(L, p, boQuaXY)) return L.H.ll(p);
    }
    return null;
  }
  // Điểm gần nhất trên đoạn tường rào (mục G3: cổng đặt gần rào <= 3 m tự dời lên rào)
  function ganTrenRao(pLL, raoDs) {
    if (!raoDs || !raoDs.length) return null;
    const H = heToaDo(pLL), p = [0, 0];
    let best = null, bd = Infinity, bh = 0;
    raoDs.forEach(line => {
      const P = line.map(H.xy);
      for (let k = 1; k < P.length; k++) {
        const a = P[k - 1], b = P[k], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
        const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
        const q = [a[0] + t * dx, a[1] + t * dy], d = Math.hypot(q[0], q[1]);
        if (d < bd) { bd = d; best = H.ll(q); bh = (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360; }
      }
    });
    return best ? { p: best, d: bd, h: bh } : null; // h: hướng đoạn rào (độ la bàn) — 03/12 để vật cản nằm dọc theo rào
  }

  // JOB-SUA-4 (Mục 2): Tạo đa giác vùng cháy (bán kính r_m + đệm) và kiểm tra đường polyline có cắt qua vùng cháy nào không
  function hinhTronLua(tam, rM, nCanh) {
    const H = heToaDo(tam), n = nCanh || 12, ra = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ra.push(H.ll([Math.cos(a) * rM, Math.sin(a) * rM]));
    }
    return ra;
  }
  function catVungChay(ds, dsLua) {
    if (!ds || ds.length < 2 || !dsLua || !dsLua.length) return 0;
    const H = heToaDo(ds[0]);
    const P = ds.map(H.xy);
    let dem = 0;
    for (let li = 0; li < dsLua.length; li++) {
      const l = dsLua[li], c = H.xy(l.tam), r = +l.r || 0;
      if (r <= 0.1) continue;
      let biCat = false;
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
        const t = l2 ? Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / l2)) : 0;
        const qx = a[0] + t * dx, qy = a[1] + t * dy;
        if (Math.hypot(qx - c[0], qy - c[1]) < r - 0.15) { biCat = true; break; }
      }
      if (biCat) dem++;
    }
    return dem;
  }

  // U3: Kiểm tra khung thân xe (dài × rộng theo mẫu xe) không giao với tường rào, nhà hay thân xe khác, và đẩy ra chỗ hợp lệ gần nhất
  function doanCatNhauXY(a, b, c, d) {
    const ccw = (p, q, r) => (r[1] - p[1]) * (q[0] - p[0]) - (q[1] - p[1]) * (r[0] - p[0]);
    const d1 = ccw(a, b, c), d2 = ccw(a, b, d), d3 = ccw(c, d, a), d4 = ccw(c, d, b);
    if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
    const on = (p, q, r) => Math.abs(ccw(p, q, r)) < 1e-6 && Math.min(p[0], q[0]) - 1e-6 <= r[0] && r[0] <= Math.max(p[0], q[0]) + 1e-6 && Math.min(p[1], q[1]) - 1e-6 <= r[1] && r[1] <= Math.max(p[1], q[1]) + 1e-6;
    return on(a, b, c) || on(a, b, d) || on(c, d, a) || on(c, d, b);
  }
  function trongPolyXY(p, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > p[1]) !== (yj > p[1])) && (p[0] < (xj - xi) * (p[1] - yi) / ((yj - yi) || 1e-12) + xi)) inside = !inside;
    }
    return inside;
  }
  function khungXeXY(H, tam, huongDo, daiM, rongM, dem, lechTruoc) {
    const c0 = H.xy(tam), a = (+huongDo || 0) * Math.PI / 180;
    const fx = Math.sin(a), fy = Math.cos(a), rx = Math.cos(a), ry = -Math.sin(a);
    const lt = +lechTruoc || 0;
    const c = [c0[0] + lt * fx, c0[1] + lt * fy];
    const hl = (daiM || 7.5) / 2 + (dem || 0.2), hw = (rongM || 2.4) / 2 + (dem || 0.2);
    return [
      [c[0] + hl * fx + hw * rx, c[1] + hl * fy + hw * ry],
      [c[0] + hl * fx - hw * rx, c[1] + hl * fy - hw * ry],
      [c[0] - hl * fx - hw * rx, c[1] - hl * fy - hw * ry],
      [c[0] - hl * fx + hw * rx, c[1] - hl * fy + hw * ry],
    ];
  }
  function khungXeLL(tam, huongDo, daiM, rongM, dem, lechTruoc) {
    const H = heToaDo(tam);
    return khungXeXY(H, tam, huongDo, daiM, rongM, dem, lechTruoc).map(H.ll);
  }
  function polyGiaoPolyXY(A, B) {
    if (!A || A.length < 3 || !B || B.length < 3) return false;
    for (let i = 0; i < A.length; i++) {
      const a1 = A[i], a2 = A[(i + 1) % A.length];
      for (let j = 0; j < B.length; j++) {
        if (doanCatNhauXY(a1, a2, B[j], B[(j + 1) % B.length])) return true;
      }
    }
    return trongPolyXY(A[0], B) || trongPolyXY(B[0], A);
  }
  function diemTrenCauXY(pXY, cauXY) {
    for (let ci = 0; ci < cauXY.length; ci++) {
      const { P, halfW } = cauXY[ci];
      for (let k = 1; k < P.length; k++) {
        if (kcDoan(pXY, P[k - 1], P[k]) <= halfW) return true;
      }
    }
    return false;
  }
  function khungXeHopLe(tam, huongDo, daiM, rongM, o) {
    const H = heToaDo(tam), kh = khungXeXY(H, tam, huongDo, daiM, rongM, o && o.dem != null ? o.dem : 0.2, o && o.lech_truoc);
    const raoDs = (o && o.rao) || [], nhaDs = (o && o.nha) || [], xeKhac = (o && o.xe_khac) || [];
    const nuocDs = (o && o.nuoc) || [], cauDs = (o && o.cau) || [];
    for (let ri = 0; ri < raoDs.length; ri++) {
      const line = raoDs[ri].map(H.xy);
      for (let k = 1; k < line.length; k++) {
        for (let i = 0; i < 4; i++) {
          if (doanCatNhauXY(kh[i], kh[(i + 1) % 4], line[k - 1], line[k])) return false;
        }
      }
    }
    for (let ni = 0; ni < nhaDs.length; ni++) {
      if (polyGiaoPolyXY(kh, nhaDs[ni].map(H.xy))) return false;
    }
    if (nuocDs.length) {
      const cauXY = cauDs.map(cItem => {
        const pts = Array.isArray(cItem) ? cItem : (cItem && cItem.diem);
        return pts && pts.length >= 2 ? { P: pts.map(H.xy), halfW: ((cItem && +cItem.rong_m) || 6) / 2 + 0.5 } : null;
      }).filter(Boolean);
      const trenCau = cauXY.length > 0 && kh.every(g => diemTrenCauXY(g, cauXY));
      if (!trenCau) {
        for (let wi = 0; wi < nuocDs.length; wi++) {
          if (nuocDs[wi] && nuocDs[wi].length >= 3 && polyGiaoPolyXY(kh, nuocDs[wi].map(H.xy))) return false;
        }
      }
    }
    for (let xi = 0; xi < xeKhac.length; xi++) {
      if (polyGiaoPolyXY(kh, xeKhac[xi].map(H.xy))) return false;
    }
    return true;
  }
  // 0419a (JOB-SUA-22 Đợt 1): Tìm điểm gần nhất trên mép mọi đa giác mặt nước (dùng bám mép cho ô Ao/Hồ/Sông)
  function mepNuocGanNhat(pLL, dsNuoc, maxM) {
    if (!pLL || !Array.isArray(dsNuoc) || !dsNuoc.length) return null;
    const H = heToaDo(pLL), lim = maxM != null ? maxM : Infinity;
    let best = null, bd = Infinity;
    for (let ni = 0; ni < dsNuoc.length; ni++) {
      const poly = dsNuoc[ni];
      if (!poly || poly.length < 3) continue;
      const P = poly.map(H.xy);
      for (let k = 0, m = P.length - 1; k < P.length; m = k++) {
        const a = P[m], b = P[k], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
        const t = l2 ? Math.max(0, Math.min(1, (-a[0] * dx - a[1] * dy) / l2)) : 0;
        const qx = a[0] + t * dx, qy = a[1] + t * dy, d = Math.hypot(qx, qy);
        if (d < bd) { bd = d; best = H.ll([qx, qy]); }
      }
    }
    return best && bd <= lim ? { p: best, d: bd } : null;
  }
  // 0419c (JOB-SUA-22 Đợt 2 mục 4 / Đợt 3): Dựng đa giác mặt biển đầy đủ trong vùng làm việc từ đường bờ biển OSM (natural=coastline).
  // Quy ước OSM: đất liền bên trái, mặt biển bên phải chiều đường. Kéo 2 đầu đường bờ tới biên khung bbox rồi khép theo chiều kim đồng hồ (phía bên phải).
  function vungBienTuBoBien(pts, bbox) {
    if (!Array.isArray(pts) || pts.length < 2) return null;
    const H = heToaDo(pts[0]);
    const P = pts.map(H.xy);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    if (Array.isArray(bbox) && bbox.length === 4) {
      const a = H.xy([bbox[0], bbox[1]]), b = H.xy([bbox[2], bbox[3]]);
      x0 = Math.min(a[0], b[0]); x1 = Math.max(a[0], b[0]);
      y0 = Math.min(a[1], b[1]); y1 = Math.max(a[1], b[1]);
    }
    P.forEach(p => { if (p[0] < x0) x0 = p[0] - 20; if (p[0] > x1) x1 = p[0] + 20; if (p[1] < y0) y0 = p[1] - 20; if (p[1] > y1) y1 = p[1] + 20; });
    if (!(x1 > x0 + 5 && y1 > y0 + 5)) return null;
    const W = x1 - x0, Ht = y1 - y0, Per = 2 * (W + Ht);
    // Tham số u dọc chu vi hình chữ nhật theo CHIỀU KIM ĐỒNG HỒ: trên (0..W), phải (W..W+Ht), dưới (W+Ht..2W+Ht), trái (2W+Ht..Per)
    const uBien = p => {
      const eps = 1e-4;
      if (Math.abs(p[1] - y1) <= eps) return Math.max(0, Math.min(W, p[0] - x0));
      if (Math.abs(p[0] - x1) <= eps) return W + Math.max(0, Math.min(Ht, y1 - p[1]));
      if (Math.abs(p[1] - y0) <= eps) return W + Ht + Math.max(0, Math.min(W, x1 - p[0]));
      return 2 * W + Ht + Math.max(0, Math.min(Ht, p[1] - y0));
    };
    const catBien = (goc, dx, dy) => {
      const len = Math.hypot(dx, dy);
      if (len < 1e-6) return [x1, goc[1]];
      const ux = dx / len, uy = dy / len;
      let tMin = Infinity, hit = null;
      const thu = (t, px, py) => { if (t >= -1e-6 && t < tMin && px >= x0 - 1e-3 && px <= x1 + 1e-3 && py >= y0 - 1e-3 && py <= y1 + 1e-3) { tMin = t; hit = [Math.max(x0, Math.min(x1, px)), Math.max(y0, Math.min(y1, py))]; } };
      if (Math.abs(ux) > 1e-9) { thu((x0 - goc[0]) / ux, x0, goc[1] + ((x0 - goc[0]) / ux) * uy); thu((x1 - goc[0]) / ux, x1, goc[1] + ((x1 - goc[0]) / ux) * uy); }
      if (Math.abs(uy) > 1e-9) { thu((y0 - goc[1]) / uy, goc[0] + ((y0 - goc[1]) / uy) * ux, y0); thu((y1 - goc[1]) / uy, goc[0] + ((y1 - goc[1]) / uy) * ux, y1); }
      return hit || [x1, goc[1]];
    };
    const n = P.length;
    const pOut = catBien(P[n - 1], P[n - 1][0] - P[n - 2][0], P[n - 1][1] - P[n - 2][1]);
    const pIn = catBien(P[0], P[0][0] - P[1][0], P[0][1] - P[1][1]);
    const uOut = uBien(pOut), uIn = uBien(pIn);
    const gocCW = [
      { u: W, p: [x1, y1] },
      { u: W + Ht, p: [x1, y0] },
      { u: 2 * W + Ht, p: [x0, y0] },
      { u: Per, p: [x0, y1] },
    ];
    const distCW = (a, b) => (b - a + Per) % Per;
    const dTong = distCW(uOut, uIn);
    const them = gocCW.filter(g => { const d = distCW(uOut, g.u); return d > 1e-3 && d < dTong - 1e-3; })
      .sort((a, b) => distCW(uOut, a.u) - distCW(uOut, b.u)).map(g => g.p);
    const polyXY = P.concat([pOut], them, [pIn]);
    return polyXY.map(H.ll);
  }
  function dayXeRaKhoiVatCan(tam, huongDo, daiM, rongM, o) {
    if (khungXeHopLe(tam, huongDo, daiM, rongM, o)) return { p: tam, da_day: false };
    const H = heToaDo(tam);
    for (let r = 1; r <= 28; r += 1) {
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        const cand = H.ll([Math.cos(a) * r, Math.sin(a) * r]);
        if (khungXeHopLe(cand, huongDo, daiM, rongM, o)) return { p: cand, da_day: true };
      }
    }
    return { p: tam, da_day: false };
  }

  const API = { heToaDo, taoLuoi, taoLuoiNuoc, timDuong, hinhVoi, trongRao, trongDaGiac, nhinThay, nhinThayLua, tiaChanTai, ganTrenRao, mepNuocGanNhat, vungBienTuBoBien, hinhTronLua, catVungChay, khungXeLL, khungXeHopLe, dayXeRaKhoiVatCan, daiPhang: dai };
  if (typeof module !== "undefined") module.exports = API; else g.DuongDi = API;
})(typeof window !== "undefined" ? window : globalThis);
