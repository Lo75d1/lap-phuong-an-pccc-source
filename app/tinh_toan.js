// Bộ tính của app lập phương án. Hàm thuần, không đụng bản đồ: dễ kiểm bằng node (kiem_tinh_toan.js).
// Công thức và nguồn: window.THONG_SO.cong_thuc (tạo bởi tao_du_lieu.py).
(function (g) {
  "use strict";

  function noiSuy(xs, ys, x) {
    if (x <= xs[0]) return { y: ys[0], ngoai: x < xs[0] };
    for (let i = 1; i < xs.length; i++) {
      if (x <= xs[i]) {
        const t = (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
        return { y: ys[i - 1] + t * (ys[i] - ys[i - 1]), ngoai: false };
      }
    }
    return { y: ys[ys.length - 1], ngoai: true };
  }

  // Lưu lượng lăng ở cột áp H (m): Q = p(H)·√H, p nội suy từ Bảng 77 (30/40/60 m). Ngoài bảng thì giữ p ở đầu bảng.
  function luuLuongLang(lang, H) {
    if (H <= 0) return { Q: 0, ngoai: true };
    const ps = lang.Q.map((q, i) => q / Math.sqrt(lang.H[i]));
    const r = noiSuy(lang.H, ps, H);
    return { Q: r.y * Math.sqrt(H), ngoai: r.ngoai };
  }

  // Bán kính tia đặc (m) ở cột áp H, nội suy Bảng 77; ngoài 30–60 m thì giữ giá trị đầu bảng và báo ngoai.
  function banKinhTia(lang, H) {
    if (H <= 0) return { R: 0, ngoai: true };
    const r = noiSuy(lang.H, lang.R, H);
    return { R: r.y, ngoai: r.ngoai };
  }

  // n = hệ số · L / 20, làm tròn lên (Справочник МЧС 2002, tr.95).
  function soCuon(L, heSo) {
    return Math.max(1, Math.ceil((heSo * L) / 20 - 1e-9));
  }

  // Giải một tuyến: cột áp bơm Hb (m), chênh cao dz (m, lăng cao hơn xe là dương), n cuộn, S, tổn thất rẽ nhánh Hr.
  // Hb − dz − Hr = n·S·Q² + H_lăng, với Q = luuLuongLang(H_lăng). Hàm vế phải tăng theo H nên chia đôi.
  function giaiTuyen(o) {
    const conLai = o.Hb - o.dz - (o.Hr || 0);
    if (conLai <= 0) return { Q: 0, H_lang: 0, ton_that: 0, R: 0, ngoai: true, het_ap: true };
    let lo = 0, hi = conLai;
    for (let k = 0; k < 60; k++) {
      const H = (lo + hi) / 2;
      const Q = luuLuongLang(o.lang, H).Q;
      if (H + o.n * o.S * Q * Q > conLai) hi = H; else lo = H;
    }
    const H = lo, q = luuLuongLang(o.lang, H), r = banKinhTia(o.lang, H);
    return { Q: q.Q, H_lang: H, ton_that: o.n * o.S * q.Q * q.Q, R: r.R, ngoai: q.ngoai || r.ngoai, het_ap: false };
  }

  // Cột áp bơm cần để lăng có đúng H_lang (m): H_n = n·S·Q² ± dz + H_rẽ + H_lăng (Strelov tr.3, công thức C.3).
  function apBomCan(o) {
    const Q = luuLuongLang(o.lang, o.H_lang).Q;
    const tt = o.n * o.S * Q * Q;
    return { Hb: tt + o.dz + (o.Hr || 0) + o.H_lang, Q, H_lang: o.H_lang, ton_that: tt, R: banKinhTia(o.lang, o.H_lang).R, ngoai: false, het_ap: false };
  }

  // ---------- Chạc ba: 1 đường chính từ bơm tới chạc ba, chia k nhánh có lăng ----------
  // o: {Hb, dz_c, n_c, S_c, H_cb (tổn thất cục bộ tại chạc ba, m; mặc định 0), nhanh:[{n, S, dz, lang}]}
  // Áp tại chạc ba Hc thỏa: Hb − dz_c − H_cb = Hc + n_c·S_c·(ΣQ_i(Hc))², với Q_i(Hc) = giaiTuyen(nhánh i với Hb = Hc).
  // Vế phải tăng theo Hc nên chia đôi. dz của nhánh tính từ chạc ba.
  function giaiChacBa(o) {
    const conLai = o.Hb - (o.dz_c || 0) - (o.H_cb || 0);
    const nhanhO = Hc => o.nhanh.map(b => giaiTuyen({ Hb: Hc, dz: b.dz || 0, Hr: 0, n: b.n, S: b.S, lang: b.lang }));
    if (conLai <= 0) return { Hc: 0, Q: 0, ton_that_chinh: 0, nhanh: nhanhO(0), het_ap: true };
    let lo = 0, hi = conLai;
    for (let k = 0; k < 60; k++) {
      const Hc = (lo + hi) / 2;
      const Q = nhanhO(Hc).reduce((s, r) => s + r.Q, 0);
      if (Hc + o.n_c * o.S_c * Q * Q > conLai) hi = Hc; else lo = Hc;
    }
    const nh = nhanhO(lo), Q = nh.reduce((s, r) => s + r.Q, 0);
    return { Hc: lo, Q, ton_that_chinh: o.n_c * o.S_c * Q * Q, nhanh: nh, het_ap: nh.every(r => r.het_ap) };
  }

  // Cột áp bơm cần để nhánh yếu nhất có đủ H_lang (m). Chia đôi trên Hb, dùng giaiChacBa.
  // o: như giaiChacBa (không có Hb), H_lang: áp đầu lăng cần, Hmax: trần tìm (mặc định 300 m).
  function apBomCanChacBa(o) {
    const yeu = Hb => Math.min(...giaiChacBa(Object.assign({}, o, { Hb })).nhanh.map(r => r.H_lang));
    let lo = 0, hi = o.Hmax || 300;
    if (yeu(hi) < o.H_lang) return { Hb: Infinity, khong_dat: true };
    for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (yeu(m) < o.H_lang) lo = m; else hi = m; }
    return Object.assign({ Hb: hi, khong_dat: false }, giaiChacBa(Object.assign({}, o, { Hb: hi })));
  }

  // ---------- Truyền nước (Справочник МЧС 2002, mục 4.5–4.6, tr.100–106) ----------
  // Số cuộn tối đa giữa 2 xe bơm tiếp sức: N = (H_n − (±Z + h_vào)) / (S·Q²); L = N·20 (tr.100).
  // h_vào: 10 m vào khoang hút bơm sau, 5 m vào téc xe sau (tr.100). Làm tròn xuống.
  function cuLyTiepSuc(o) {
    const h1 = o.S * o.Q * o.Q;
    const N = h1 > 0 ? Math.floor((o.Hb - (o.dz || 0) - o.H_vao) / h1 + 1e-9) : Infinity;
    const n = Math.max(0, N);
    return { N: n, L: n * 20, h1 };
  }
  // Số xe trong tuyến tiếp sức: N = [(1,2·L_tổng − L_đầu) / L_giữa] + 1 (tr.101). [ ] làm tròn lên.
  function soXeTiepSuc(o) {
    if (o.L_giua <= 0) return Infinity;
    return Math.max(1, Math.ceil(((o.heSo || 1.2) * o.L_tong - o.L_dau) / o.L_giua - 1e-9) + 1);
  }
  // Chở nước con thoi: N = [(2·T_đi + T_nạp) / T_xả] + 1 (tr.105–106).
  // T_đi = 60·L/V (L km, V km/h); T_nạp = V_téc / Q_nạp (l/phút); T_xả = V_téc / (ΣQ_lăng·60).
  function soXeChoNuoc(o) {
    const Tdi = 60 * o.L_km / o.V_kmh, Tnap = o.V_tec / o.Q_nap_lpm, Txa = o.V_tec / (o.Q_lang_ls * 60);
    return { N: Math.ceil((2 * Tdi + Tnap) / Txa - 1e-9) + 1, Tdi, Tnap, Txa };
  }

  // ---------- Đường: xe tới được đâu, kéo vòi bao xa ----------
  function kc(a, b) { // mét, a/b = [lat, lon]
    const R = 6371000, r = Math.PI / 180;
    const dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
    const s = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  function so(x) { const v = parseFloat(String(x).replace(",", ".")); return isFinite(v) ? v : null; }

  // Bề rộng một đoạn đường: ưu tiên số người dùng đo tay, rồi thẻ OSM width, rồi lanes × m/làn, cuối cùng ước theo loại đường.
  // Trả {w, nguon: "tay"|"osm"|"lan"|"uoc", xe_oto: true/false (loại đường cho ô tô đi hay không)}.
  function beRongDuong(tags, bang, tay) {
    const loai = bang.be_rong_uoc[tags.highway] || { w: 3, xe: true };
    const xeOto = !(tags.motor_vehicle === "no" || tags.access === "no") && loai.xe;
    if (tay != null) return { w: tay, nguon: "tay", xe_oto: true };
    const w = so(tags.width) || so(tags["est_width"]);
    if (w) return { w, nguon: "osm", xe_oto: xeOto };
    const l = so(tags.lanes);
    if (l) return { w: l * bang.be_rong_lan.gia_tri, nguon: "lan", xe_oto: xeOto };
    const k = bang.be_rong_kiet;
    if (k && tags.name && k.ten_bat_dau.some(t => tags.name.startsWith(t)))
      return { w: Math.min(k.gia_tri, loai.w), nguon: "uoc_kiet", xe_oto: xeOto };
    return { w: loai.w, nguon: "uoc", xe_oto: xeOto };
  }

  // Xe có lọt đoạn này không. "vao": đủ chuẩn QCVN 06 (≥ 3,5 m); "chat": dưới chuẩn nhưng thân xe + 2 lề còn lọt; "khong".
  function xeQua(br, rongXe_m, wChuan, le) {
    if (!br.xe_oto) return "khong";
    if (br.w >= wChuan) return "vao";
    if (br.w >= rongXe_m + 2 * le) return "chat";
    return "khong";
  }

  // Dựng đồ thị từ các way OSM (out geom): way = {id, tags, nodes:[id], geometry:[{lat,lon}]}.
  // tay: {wayId: bề rộng đo tay (m)}. Trả {nut: {id: [lat,lon]}, canh: [{a, b, d, way, br}], ke: {id: [chỉ số cạnh]}}.
  function doThiDuong(ways, bang, tay) {
    const nut = {}, canh = [], ke = {};
    ways.forEach(w => {
      if (!w.tags || !w.tags.highway || !w.nodes || !w.geometry) return;
      const br = beRongDuong(w.tags, bang, tay && tay[w.id]);
      for (let i = 0; i < w.nodes.length; i++) nut[w.nodes[i]] = [w.geometry[i].lat, w.geometry[i].lon];
      const noi = (a, b) => { const k = canh.push({ a, b, d: kc(nut[a], nut[b]), way: w.id, br }) - 1; (ke[a] = ke[a] || []).push(k); (ke[b] = ke[b] || []).push(k); };
      for (let i = 1; i < w.nodes.length; i++) {
        const a = w.nodes[i - 1], b = w.nodes[i], d = kc(nut[a], nut[b]);
        // chia đoạn dài thành khúc ≤ buoc_m (mặc định 10 m) để xe đỗ được giữa đoạn, không chỉ ở nút OSM
        const m = Math.ceil(d / ((bang && bang.buoc_m) || 10));
        let truoc = a;
        for (let j = 1; j < m; j++) {
          const id = `${w.id}:${i}:${j}`, f = j / m;
          nut[id] = [nut[a][0] + f * (nut[b][0] - nut[a][0]), nut[a][1] + f * (nut[b][1] - nut[a][1])];
          noi(truoc, id); truoc = id;
        }
        noi(truoc, b);
      }
    });
    return { nut, canh, ke };
  }

  function nutGanNhat(g, p, loc) {
    let best = null, dmin = Infinity;
    for (const id in g.nut) {
      if (loc && !loc(id)) continue;
      const d = kc(p, g.nut[id]);
      if (d < dmin) { dmin = d; best = id; }
    }
    return { id: best, d: dmin };
  }

  // Dijkstra từ nút nguồn, chỉ đi cạnh được phép. Trả {d: {id: mét}, truoc: {id: id trước}}.
  function dijkstra(g, nguon, duoc, heSo) {
    const d = {}, chiPhi = {}, truoc = {}, xong = {};
    d[nguon] = 0; chiPhi[nguon] = 0;
    const hang = [[0, nguon]];
    while (hang.length) {
      let iMin = 0;
      for (let i = 1; i < hang.length; i++) if (hang[i][0] < hang[iMin][0]) iMin = i;
      const [cu, u] = hang.splice(iMin, 1)[0];
      if (xong[u]) continue;
      xong[u] = true;
      (g.ke[u] || []).forEach(k => {
        const c = g.canh[k];
        if (!duoc(c)) return;
        const v = String(c.a) === String(u) ? c.b : c.a;
        const w = heSo ? heSo(c) : 1;
        const nc = cu + c.d * w;
        const nd = d[u] + c.d;
        if (chiPhi[v] == null || nc < chiPhi[v]) { chiPhi[v] = nc; d[v] = nd; truoc[v] = u; hang.push([nc, v]); }
      });
    }
    return { d, truoc };
  }
  function duongDi(truoc, den) { const p = [den]; while (truoc[p[0]] != null) p.unshift(truoc[p[0]]); return p; }

  // Xe tới được đâu và đỗ chỗ nào để kéo vòi tới đám cháy ngắn nhất.
  // o: {g, tu: [lat,lon] chỗ xe vào vùng (vd đầu đường lớn), lua: [lat,lon], rong_xe_m, w_chuan, le, cho_chat: true thì cho đi đoạn "chat",
  //     cach_lua: m, không đỗ ở nút cách lửa (đường thẳng) gần hơn số này}
  // Vòi đi theo mọi loại đường (kể cả lối bộ, kiệt nhỏ); đoạn cuối từ nút gần lửa tới lửa tính đường thẳng.
  // Trả {do: id nút đỗ, L_xe, L_voi, duong_xe:[...], duong_voi:[...], khong_toi: true nếu không có chỗ đỗ nào}.
  // Xe đã đỗ chắn đường: o.chan = [[lat,lon]...]; đoạn hẹp hơn o.w_tranh (m) mà sát xe đỗ (≤ 8 m) thì xe sau không qua được.
  function kcDoan(a, b, p) { // khoảng cách gần nhất từ điểm p tới đoạn thẳng a–b (m)
    const ab = kc(a, b); if (ab < 1e-6) return kc(a, p);
    const cosL = Math.cos(a[0] * Math.PI / 180);
    const ax = a[1] * cosL, ay = a[0], bx = b[1] * cosL, by = b[0], px = p[1] * cosL, py = p[0];
    const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1e-18)));
    return kc([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], p);
  }
  function chanBoi(g, o) {
    const gan = p => o.chan && o.chan.some(q => kc(p, q) < 8);
    const chanVC = c => !!(o.chan_vc && o.chan_vc.length && o.chan_vc.some(v => kcDoan(g.nut[c.a], g.nut[c.b], v.p) <= (v.r || 4)));
    return {
      canh: c => chanVC(c) || !!(o.chan && c.br.w < (o.w_tranh || 6) && (gan(g.nut[c.a]) || gan(g.nut[c.b]))),
      nut: id => gan(g.nut[id]) || !!(o.chan_vc && o.chan_vc.some(v => kc(g.nut[id], v.p) <= (v.r || 4)))
    };
  }
  function xeToiDau(o) {
    const g = o.g, chan = chanBoi(g, o);
    const choPhep = c => { if (chan.canh(c)) return false; const q = xeQua(c.br, o.rong_xe_m, o.w_chuan, o.le); return q === "vao" || (o.cho_chat && q === "chat"); };
    const coCanhXe = id => (g.ke[id] || []).some(k => choPhep(g.canh[k]));
    const vao = nutGanNhat(g, o.tu, coCanhXe);
    if (vao.id == null) return { khong_toi: true };
    const uuTienTay = c => (c.br && c.br.uu_tien_tay) ? 0.72 : 1; // 0423y: ưu tiên nhẹ đường vẽ tay hơn đường OSM cũ (giả định)
    const xe = dijkstra(g, vao.id, choPhep, uuTienTay);
    const ganLua = nutGanNhat(g, o.lua);
    const bo = dijkstra(g, ganLua.id, () => true);
    let best = null, Lmin = Infinity;
    for (const id in xe.d) {
      if (bo.d[id] == null) continue;
      if (o.cach_lua && kc(g.nut[id], o.lua) < o.cach_lua) continue; // không đỗ sát lửa
      if (chan.nut(id)) continue; // chỗ đã có xe đỗ
      if (o.cam && o.cam(g.nut[id])) continue; // chỗ không được đỗ (vd chắn cổng) — 30/11/2026
      // o.phat(p): mét cộng thêm để so chỗ đỗ (vd quãng vòi từ trụ nước về xe); không cộng vào L_voi
      const L = bo.d[id] + ganLua.d + (o.phat ? o.phat(g.nut[id]) : 0);
      if (L < Lmin - 1e-6 || (Math.abs(L - Lmin) <= 1e-6 && xe.d[id] < xe.d[best])) { Lmin = L; best = id; }
    }
    if (best == null) return { khong_toi: true };
    return {
      do: best, vi_tri: g.nut[best], L_xe: xe.d[best] + vao.d, L_voi: bo.d[best] + ganLua.d,
      duong_xe: duongDi(xe.truoc, best).map(id => g.nut[id]),
      duong_voi: duongDi(bo.truoc, best).reverse().map(id => g.nut[id]).concat([o.lua]),
      khong_toi: false,
    };
  }

  // Đường xe chạy giữa 2 điểm (vd từ điểm xuất phát tới cổng cơ sở), chỉ đi đoạn xe lọt.
  // o: {g, tu, den, rong_xe_m, w_chuan, le, cho_chat, chan, w_tranh}. Đoạn từ điểm tới nút gần nhất tính đường thẳng.
  // Trả {L, duong:[[lat,lon]...], khong_toi}.
  function duongXe(o) {
    const g = o.g, chan = chanBoi(g, o);
    const choPhep = c => { if (chan.canh(c)) return false; const q = xeQua(c.br, o.rong_xe_m, o.w_chuan, o.le); return q === "vao" || (o.cho_chat && q === "chat"); };
    const uuTienXanh = c => {
      const base = xeQua(c.br, o.rong_xe_m, o.w_chuan, o.le) === "vao" ? 1 : 2.5;
      // 0423y: Ưu tiên nhẹ (0,72×, giả định) cho đường người dùng tự vẽ lại (S.duong_tay) so với đường OSM cũ
      return (c.br && c.br.uu_tien_tay) ? base * 0.72 : base;
    };
    const coCanh = id => (g.ke[id] || []).some(k => choPhep(g.canh[k]));
    const a = nutGanNhat(g, o.tu, coCanh), b = nutGanNhat(g, o.den, coCanh);
    if (a.id == null || b.id == null) return { khong_toi: true };
    const r = dijkstra(g, a.id, choPhep, uuTienXanh);
    if (r.d[b.id] == null) return { khong_toi: true };
    return { L: a.d + r.d[b.id] + b.d, duong: [o.tu].concat(duongDi(r.truoc, b.id).map(id => g.nut[id]), [o.den]), khong_toi: false };
  }

  // Quãng cháy lan L (m) tại phút t. v: m/phút. tLang: phút lăng đầu tiên phun (null nếu chưa).
  // tKC: phút khống chế (null nếu chưa). Học viện Ivanovo 2020 tr.11–12.
  function quangChayTuDo(v, t, heSo) {
    if (t <= 10) return heSo * v * t;
    return heSo * v * 10 + v * (t - 10);
  }
  function quangChay(v, t, tLang, tKC, heSo) {
    if (t <= 0) return 0;
    if (tLang == null || t <= tLang) return quangChayTuDo(v, t, heSo);
    const tt = tKC == null ? t : Math.min(t, tKC);
    return quangChayTuDo(v, tLang, heSo) + heSo * v * (tt - tLang);
  }

  function dienTichChay(L, goc) { return (goc / 360) * Math.PI * L * L; }
  function dienTichDap(L, goc, ht) {
    if (L <= ht) return dienTichChay(L, goc);
    return (goc / 360) * Math.PI * ht * (2 * L - ht);
  }

  // JOB-SUA-20: Bảng tác dụng & thông số 6 nhóm thiết bị gom 1 chỗ (số có nguồn ghi rõ nguồn; số chưa có nguồn ghi rõ "giả định")
  const TAC_DUNG_TB = {
    quat_hut_khoi: {
      ten: "Quạt hút / thổi khói",
      luu_luong_m3h: 36100, luu_luong_hd_m3h: 65000, chay_phut: 110, khoi_luong_kg: 46, // Rosenbauer FANERGY V22 (vong2/thong_so.csv:271-277, tr.14)
      t_trien_khai: 0.4, tam_m: 15, giam_cuu_pct: 0.20, // giả định (24 s dựng quạt, tầm thổi loãng khói 15 m, giảm 20% thời gian tiếp cận cứu nạn)
      tom_tat: "Thổi loãng khói 36.100 m³/h (hiệu dụng >65.000 m³/h), giảm 20% thời gian tiếp cận cứu nạn trong 15 m.",
      nguon: "Rosenbauer FANERGY V22 (vong2/thong_so.csv:271-277, tr.14); tầm 15 m, dựng 24 s & giảm 20% tiếp cận là giả định.",
    },
    binh_bot: {
      ten: "Bình bột ABC (MFZ4)",
      khoi_luong_kg: 4, t_phun_s: 15, tam_m: 3.5, dien_ok: true, // Datasheet MFZ4 4 kg: phun >=13 s (13-18 s), tầm >=3,5 m (pcccdongnam.vn / EN3)
      t_trien_khai: 0.1, L_max_m: 2.5, // giả định (6 s rút chốt; dập được đám cháy nhỏ bán kính <= 2,5 m)
      tom_tat: "4 kg bột ABC · phun 15 s · tầm 3,5 m · dập đám nhỏ ≤ 2,5 m (dùng được cho cháy điện).",
      nguon: "Giả định (Anti ghi datasheet MFZ4 pcccdongnam.vn nhưng chưa có link trang, chưa kiểm): 15 s, 3,5 m, rút chốt 6 s, dập <=2,5 m.",
    },
    binh_co2: {
      ten: "Bình khí CO2 (MT3)",
      khoi_luong_kg: 3, t_phun_s: 10, tam_m: 2.5, dien_ok: true, // Datasheet MT3 3 kg: phun 8-12 s, tầm 2,0-3,5 m (kanexfire.com / pcccdongnam.vn)
      t_trien_khai: 0.1, L_max_m: 2.0, // giả định (6 s rút chốt; dập được đám cháy nhỏ bán kính <= 2,0 m)
      tom_tat: "3 kg khí CO2 · phun 10 s · tầm 2,5 m · dập đám nhỏ ≤ 2,0 m (ưu tiên cháy điện).",
      nguon: "Giả định (Anti ghi datasheet MT3 kanexfire.com / pcccdongnam.vn nhưng chưa có link trang, chưa kiểm): 10 s, 2,5 m, rút chốt 6 s, dập <=2,0 m.",
    },
    may_bom_noi: {
      ten: "Máy bơm nổi",
      Q_lpm: 1014, Q_lps: 16.9, ap_bar: 4.5, muc_nuoc_min_mm: 15, // Amphibio Hydra 2: 1.014 l/ph @ 1 bar, max 4,5 bar, mực nước min 15 mm (amphibio.cz / mmf.fr)
      t_trien_khai: 0.5, tam_cap_m: 60, // giả định (30 s thả xuống nước & giật nổ; nối vòi cấp <= 60 m)
      tom_tat: "Hút nước nông (≥ 15 mm) không cần ống hút · 1.014 l/ph (16,9 l/s @ 1 bar) · cấp nước cho xe/lăng.",
      nguon: "Giả định (Anti ghi Amphibio Hydra 2 amphibio.cz / mmf.fr nhưng chưa có link trang, chưa kiểm): 1.014 l/ph, 15 mm, triển khai 30 s, tầm nối 60 m.",
    },
    day_canh_gioi: {
      ten: "Dây cảnh giới",
      t_trien_khai: 0.5, ban_kinh_m: 12, tam_dam_dong_m: 20, he_so_don: 0.65, // giả định (30 s căng dây, khoanh 12 m, giảm 35% thời gian dọn đám đông trong 20 m)
      tom_tat: "Khoanh vùng an toàn 12 m, ngăn dân/xe ngoài vào · rút ngắn 35% thời gian giải tán đám đông.",
      nguon: "Giả định toàn bộ (kho chưa có số dây cảnh giới): căng dây 30 s, vùng 12 m, giảm 35% dọn đám đông.",
    },
    dem_hoi: {
      ten: "Đệm hơi cứu người",
      cao_max_m: 16, t_bom_s: 30, t_trien_khai: 0.5, t_hoi_phuc_s: 10, khoi_luong_kg: 55, kich_thuoc: "3,5 × 3,5 × 1,7 m", // Vetter SP 16 (vong2/thong_so.csv:320-325, tr.3-5)
      tam_m: 25, // giả định (nạn nhân trong 25 m dùng được cách cứu Nhảy đệm hơi)
      tom_tat: "Cao tối đa 16 m (tầng 2–5) · bơm căng 30 s · hồi phục 10 s/lượt · mở cách cứu Nhảy đệm hơi.",
      nguon: "Vetter SP 16 (vong2/thong_so.csv:320-325, tr.3-5: 16 m, 30 s, 10 s, 55 kg); bán kính áp dụng 25 m là giả định.",
    },
    thang_3: {
      ten: "Thang 3 khúc",
      dai_m: 5.56, tam_cuu_m: 7.7 /* giả định: chưa có nguồn */, tai_kg: 216, nguoi_max: 2, khoi_luong_kg: 25, // MUNK DIN EN 1147 3-khúc (vong5/thong_so.csv:220-222)
      t_trien_khai: 0.4, tam_m: 15, giam_cuu_pct: 0.25, // giả định (24 s dựng thang; giảm 25% thời gian tiếp cận nạn nhân tầng 2–3 trong 15 m)
      tom_tat: "Tầm cứu hộ 7,7 m (tầng 2–3) · tải 216 kg (2 người) · rút ngắn 25% thời gian tiếp cận nạn nhân.",
      nguon: "MUNK Multi-function 3-section Ladder DIN EN 1147 (vong5/thong_so.csv:220-222: 5,56 m / 216 kg / 25 kg); tầm cứu 7,7 m, dựng 24 s & giảm 25% tiếp cận là giả định.",
    },
  };

  // Hàm thuần tính lịch cứu nạn có xét đệm hơi / thang 3 khúc / quạt hút khói (dùng chung cho app & test Node)
  function tinhHieuQuaCuuNanTB(o) {
    const t0Goc = +o.t0 || 0, dDi = +o.dDi || 0, dVe = +o.dVe || 0;
    const vDi = +o.vDi || 2.5, vVe = +o.vVe || 1.2, tSoCuu = o.tSoCuu != null ? +o.tSoCuu : 3 / 60;
    if (o.nhayDem && o.tDemSanSang != null) {
      const tBat = Math.max(t0Goc, +o.tDemSanSang);
      const tNhay = (TAC_DUNG_TB.dem_hoi.t_hoi_phuc_s || 10) / 60; // 10 s nhảy & hồi phục đệm (Vetter SP 16)
      const t1 = tBat + tNhay;
      const t2 = t1 + tSoCuu;
      const t3 = t2 + dVe / Math.max(1.5, vVe) / 60;
      return { t0: tBat, t1, t2, t3, dungDem: true };
    }
    let heSoDi = 1;
    if (o.coThang) heSoDi *= (1 - TAC_DUNG_TB.thang_3.giam_cuu_pct);
    if (o.coQuat) heSoDi *= (1 - TAC_DUNG_TB.quat_hut_khoi.giam_cuu_pct);
    const t1 = t0Goc + (dDi / vDi / 60) * heSoDi;
    const t2 = t1 + tSoCuu;
    const t3 = t2 + dVe / vVe / 60;
    return { t0: t0Goc, t1, t2, t3, dungDem: false, heSoDi };
  }

  // Mô phỏng theo thời gian, bước dt phút.
  // pa: {chay:{v, I, goc}, hang:{...}, xe:[{id, tec_l, bom_lps, nguon_ngoai}],
  //      tuyen:[{xe, Q, n, V_cuon, V_them (lít, vd đường chính chạc ba, tính 1 lần), t_phun, toi_lua(t,L)}],
  //      cap:[{tu: id xe hoặc null (= nguồn ngoài: trụ, sông), den: id xe, Q (l/s), t_bat (phút), n, V_cuon}]}  (cap: truyền nước vào téc)
  function moPhong(pa, tMax, dt) {
    const h = pa.hang;
    const ht = h.h_t;
    const cap = pa.cap || [];
    const nuoc = {}, hetNuoc = {}, tran = {};
    // 0417j: x.t_nguon_ngoai (phút, tùy chọn): xe có nguồn ngoài (vd xe bồn nối trụ) chỉ thành vô hạn từ phút này, trước đó dùng nước téc.
    // Không truyền thì như cũ (nguon_ngoai = vô hạn từ phút 0).
    const treoNgoai = x => x.nguon_ngoai && x.t_nguon_ngoai != null && isFinite(+x.t_nguon_ngoai) && +x.t_nguon_ngoai > 0;
    pa.xe.forEach(x => {
      const doVoi = pa.tuyen.filter(t => t.xe === x.id).reduce((s, t) => s + t.n * t.V_cuon + (t.V_them || 0), 0)
        + cap.filter(c => c.tu === x.id).reduce((s, c) => s + (c.n || 0) * (c.V_cuon || 0), 0);
      const vh = x.nguon_ngoai && !treoNgoai(x);
      nuoc[x.id] = vh ? Infinity : x.tec_l - doVoi;
      tran[x.id] = vh ? Infinity : x.tec_l;
      hetNuoc[x.id] = vh ? null : (nuoc[x.id] <= 0 ? 0 : null);
    });
    const ra = [];
    // Nhiều điểm cháy (28/11/2026): pa.dam = [{v, I, goc}], mỗi tuyến phun vào đám tu.dam (mặc định 0).
    // Mỗi đám lan, khống chế riêng; tổng nước cần = cộng các đám; khống chế chung khi MỌI đám đã khống chế.
    const dam = pa.dam && pa.dam.length ? pa.dam : [pa.chay];
    const tLangK = dam.map(() => null), tKCK = dam.map(() => null);
    // U2: Lưu đám cháy hiện tại của từng lăng để chống chuyển qua lại (đã chuyển sang đám đích thì giữ nguyên cho tới khi đám đích khống chế xong!)
    const damHienTai = pa.tuyen.map(tu => (tu.dam != null && tu.dam < dam.length) ? tu.dam : 0);
    // 0422v: Trạng thái dập cục bộ & cơ động cuốn chiếu dọc mép lửa cho cháy vùng (kieu === "vung")
    const vungDaDap = dam.map(() => []); // [{ p: [lat, lng], r_m }] các điểm viền đã dập tắt hẳn (tro nguội)
    const vungTichLuy = dam.map(() => []); // mức nước dập tích lũy [0..1] theo từng điểm viền gần nhất
    const vungBuocTruoc = dam.map(() => null); // mr của bước trước để lăng biết đoạn nào còn cháy
    const langPos = pa.tuyen.map(tu => (tu.dau && Array.isArray(tu.dau)) ? tu.dau.slice() : null);
    const langMucTieu = pa.tuyen.map(() => null);
    const langSoViTri = pa.tuyen.map(() => 1);
    const langDiemDungTruoc = pa.tuyen.map(tu => (tu.dau && Array.isArray(tu.dau)) ? tu.dau.slice() : null);
    // 0423a: Theo dõi mở rộng đội hình (tự nối thêm vòi + chỉ huy lệnh tạm dừng phun) cho cháy vùng
    const gocVoi = pa.tuyen.map(tu => (Array.isArray(tu.goc_voi) && tu.goc_voi.length >= 2) ? tu.goc_voi.slice() : ((Array.isArray(tu.dau) && tu.dau.length >= 2) ? tu.dau.slice() : null));
    const heSoTuyen = pa.tuyen.map(tu => (_soHopLe(tu.he_so_tuyen) && +tu.he_so_tuyen > 0) ? +tu.he_so_tuyen : 1.2);
    const chieuDaiCuon = pa.tuyen.map(tu => (_soHopLe(tu.chieu_dai_cuon) && +tu.chieu_dai_cuon > 0) ? +tu.chieu_dai_cuon : 20);
    const nCuonGoc = pa.tuyen.map((tu, ti) => {
      if (tu.tren_xe) return 0;
      if (_soHopLe(tu.n_cuon) && +tu.n_cuon > 0) return Math.round(+tu.n_cuon);
      if (_soHopLe(tu.n) && +tu.n > 0) return Math.round(+tu.n);
      if (gocVoi[ti] && langPos[ti]) return Math.max(1, Math.ceil((kc(gocVoi[ti], langPos[ti]) * heSoTuyen[ti]) / chieuDaiCuon[ti]));
      return 1;
    });
    const nCuonHien = nCuonGoc.slice();
    const tNoiXong = pa.tuyen.map(() => null);
    const suKienNoiVoi = [];
    // 0423c: Trạng thái chuyển mũi sang đám cháy khác (có di chuyển + nối thêm vòi)
    const chuyenDam = pa.tuyen.map(() => null); // { tu_dam, den_dam, p_tu, p_den, t0, t1, them_cuon, n_moi }
    const suKienChuyenDam = [];
    // 0423s: Cảnh báo khi mặt lửa chạm/vượt qua dải ngăn cháy chưa mở xong (co_san === false && t < t_hieu_luc hoặc chưa giao lực lượng)
    const canhBaoBang = [];
    const daCanhBaoBang = new Set();
    const MAX_THEM_CUON = 8;
    const MAX_TONG_CUON = 15;
    const T_NOI_MOI_CUON_PHUT = 0.45; // 0,45 phút/cuộn (giả định: dừng bơm/khóa lăng + rải nối thêm vòi + mở nước lại)
    const dangNoiVoiTai = (ti, tCur) => tNoiXong[ti] != null && tCur < tNoiXong[ti] - 1e-9;
    const dangChuyenDamTai = (ti, tCur) => chuyenDam[ti] != null && tCur < chuyenDam[ti].t1 - 1e-9;
    const mocCatLangA = new Map();
    const qPhaCatA = (tu, t) => {
      const pha = tu.pha_cat_a, moc = mocCatLangA.get(tu.tuyen_id);
      if (!pha) return tu.Q;
      if (pha.langA) return !moc || t < moc.t0 - 1e-9 ? tu.Q : 0;
      return moc && t >= moc.t1 - 1e-9 ? pha.Q : 0;
    };
    const V_CO_DONG_M_PHUT = 25; // tốc độ kéo vòi cơ động cuốn chiếu dọc mép lửa — giả định
    const KC_AN_TOAN_MEP_M = 9;  // khoảng cách đứng cách mép lửa an toàn (8–10 m) — giả định
    let tLang = null, tKC = null;
    // 0417j: mốc dập tắt (chỉ áp khi pa truyền vào, giữ nguyên kết quả các ca cũ):
    //  - pa.t_dap_tat (phút, tuyệt đối): sau mốc này mọi lăng thôi phun;
    //  - pa.t_dap_tat_sau_kc (phút): đám k tắt lúc tKCK[k] + số này (lăng nhắm đám đó thôi phun), tắt chung lúc tKC + số này.
    const tDTAbs = pa.t_dap_tat != null && isFinite(+pa.t_dap_tat) ? +pa.t_dap_tat : null;
    const dtSauKC = pa.t_dap_tat_sau_kc != null && isFinite(+pa.t_dap_tat_sau_kc) ? +pa.t_dap_tat_sau_kc : null;
    const daTatDam = (k, t) => (tDTAbs != null && t >= tDTAbs - 1e-9)
      || (dtSauKC != null && ((tKCK[k] != null && t >= tKCK[k] + dtSauKC - 1e-9) || (tKC != null && t >= tKC + dtSauKC - 1e-9)));
    const tTatTuyen = pa.tuyen.map(() => null);
    for (let t = 0; t <= tMax + 1e-9; t += dt) {
      for (const moc of mocCatLangA.values()) {
        if (!moc.daNap && t >= moc.t1 - 1e-9) {
          moc.daNap = true;
          nuoc[moc.nguon] = Math.max(0, nuoc[moc.nguon] - moc.nuocNap);
        }
      }
      for (let ti = 0; ti < tNoiXong.length; ti++) {
        if (tNoiXong[ti] != null && t >= tNoiXong[ti] - 1e-9) tNoiXong[ti] = null;
        if (chuyenDam[ti] != null) {
          const cd = chuyenDam[ti];
          if (t >= cd.t1 - 1e-9) {
            if (cd.p_den) langPos[ti] = cd.p_den.slice();
            chuyenDam[ti] = null;
          } else if (cd.p_tu && cd.p_den) {
            const frac = Math.max(0, Math.min(1, (t - cd.t0) / Math.max(1e-9, cd.t1 - cd.t0)));
            langPos[ti] = [
              cd.p_tu[0] + (cd.p_den[0] - cd.p_tu[0]) * frac,
              cd.p_tu[1] + (cd.p_den[1] - cd.p_tu[1]) * frac,
            ];
          }
        }
      }
      pa.xe.forEach(x => { if (treoNgoai(x) && t >= +x.t_nguon_ngoai - 1e-9 && isFinite(nuoc[x.id])) { nuoc[x.id] = Infinity; tran[x.id] = Infinity; hetNuoc[x.id] = null; } }); // 0417j + 0417n
      const dsDam = dam.map((c, k) => {
        const tBD = Math.max(0, +(c.t_bat_dau || 0));
        if (t < tBD - 1e-9) return { L: 0, S: 0, St: 0, Qcan: 0, Qphun: 0, chua_chay: true };
        const tTruoc = Math.max(0, +(c.t_truoc || 0));
        const tEff = (t - tBD) + tTruoc;
        const L0 = quangChay(c.v, tEff, tLangK[k] != null ? (tLangK[k] - tBD) + tTruoc : null, tKCK[k] != null ? (tKCK[k] - tBD) + tTruoc : null, h.he_so_10_phut);
        // 0422w: Giới hạn bán kính cháy tối đa (vd cháy thuyền trên mặt nước chỉ nở tối đa theo thân thuyền, không lan vô hạn ra nước)
        const L = (_soHopLe(c.L_max) && +c.L_max > 0) ? Math.min(L0, +c.L_max) : L0;
        if (c.kieu === "vung" && Array.isArray(c.diem) && c.diem.length >= 3) {
          // 0422v: Cơ động cuốn chiếu dọc mép lửa cho các lăng có tọa độ đầu lăng (tu.dau)
          const mrTruoc = vungBuocTruoc[k];
          const diemThamChieu = (mrTruoc && Array.isArray(mrTruoc.diem) && mrTruoc.diem.length >= 3) ? mrTruoc.diem : c.diem;
          const biChanTruoc = (mrTruoc && Array.isArray(mrTruoc.bi_chan)) ? mrTruoc.bi_chan : diemThamChieu.map(() => false);
          // Tâm vùng cháy để đẩy vị trí đứng cơ động ra phía ngoài mép lửa
          const tamVung = diemThamChieu.reduce((acc, q) => [acc[0] + q[0] / diemThamChieu.length, acc[1] + q[1] / diemThamChieu.length], [0, 0]);
          const gRef = _tamGocVung(diemThamChieu);
          const tamXY = _llSangXY(tamVung, gRef);
          const conChayIdx = [];
          for (let di = 0; di < diemThamChieu.length; di++) {
            const daDapVinhVien = vungDaDap[k].some(dd => kc(dd.p, diemThamChieu[di]) <= dd.r_m);
            if (!daDapVinhVien && !biChanTruoc[di]) conChayIdx.push(di);
          }
          // Cập nhật cơ động cho từng lăng đang chữa đám vùng k
          pa.tuyen.forEach((tu, ti) => {
            if (damHienTai[ti] !== k || !langPos[ti] || tu.khong_dap) return;
            if (t < tu.t_phun || qPhaCatA(tu, t) <= 0 || nuoc[tu.xe] <= 0 || daTatDam(k, t) || dangNoiVoiTai(ti, t) || dangChuyenDamTai(ti, t)) return;
            const rChan = _soHopLe(tu.r_chan_m) && +tu.r_chan_m > 0 ? +tu.r_chan_m : CHAY_VUNG_HANG.tam_chan_lang_m;
            const rReach = Math.max(rChan, _soHopLe(tu.tam_phun_m) && +tu.tam_phun_m > 0 ? +tu.tam_phun_m : rChan);
            // Kiểm tra trong tầm rReach từ vị trí hiện tại còn đỉnh nào chưa dập hẳn không
            let bestIn = -1, bestInD = Infinity;
            for (let di = 0; di < diemThamChieu.length; di++) {
              const daDapVV = vungDaDap[k].some(dd => kc(dd.p, diemThamChieu[di]) <= dd.r_m);
              if (daDapVV) continue;
              // Bỏ qua đỉnh đã bị đường băng hoặc tổ dập chặn (chỉ còn lại đỉnh đang cháy hoặc đang được chính lăng giữ)
              const biBangChan = biChanTruoc[di] && kc(langPos[ti], diemThamChieu[di]) > rReach;
              if (biBangChan) continue;
              const d_ = kc(langPos[ti], diemThamChieu[di]);
              if (d_ <= rReach && d_ < bestInD) { bestInD = d_; bestIn = di; }
            }
            if (bestIn >= 0) {
              langMucTieu[ti] = diemThamChieu[bestIn].slice();
              if (langDiemDungTruoc[ti] && kc(langDiemDungTruoc[ti], langPos[ti]) > 5) {
                langSoViTri[ti]++;
                langDiemDungTruoc[ti] = langPos[ti].slice();
              }
            } else if (conChayIdx.length > 0) {
              // Đã dập xong đoạn trong tầm -> cơ động cuốn chiếu sang đoạn đang cháy gần nhất!
              let bestOut = conChayIdx[0], bestOutD = Infinity;
              for (let ci = 0; ci < conChayIdx.length; ci++) {
                const di = conChayIdx[ci];
                const d_ = kc(langPos[ti], diemThamChieu[di]);
                if (d_ < bestOutD) { bestOutD = d_; bestOut = di; }
              }
              const pTarget = diemThamChieu[bestOut];
              langMucTieu[ti] = pTarget.slice();
              // Tính vị trí đứng an toàn cách mép lửa ~9 m về phía ngoài tâm vùng cháy
              const tXY = _llSangXY(pTarget, gRef);
              let vx = tXY[0] - tamXY[0], vy = tXY[1] - tamXY[1];
              const vl = Math.hypot(vx, vy) || 1;
              vx /= vl; vy /= vl;
              let pStand = _xySangLL([tXY[0] + vx * KC_AN_TOAN_MEP_M, tXY[1] + vy * KC_AN_TOAN_MEP_M], gRef);
              // 0423i: Giữ vị trí cơ động cuốn chiếu trên bờ hợp lệ nếu có callback ép bờ nước
              if (typeof pa.ep_vi_tri_bo === "function") {
                const epS = pa.ep_vi_tri_bo(pStand, gocVoi[ti] || langPos[ti], pTarget);
                if (Array.isArray(epS) && epS.length === 2) pStand = epS;
              }
              // 0423a + 0423i: Kiểm tra chiều dài vòi từ điểm gốc tới vị trí đích pStand -> vươn quá thì chỉ huy lệnh tạm dừng nối thêm vòi; hết hạn mức cuộn thì không đi vượt quá chiều dài vòi
              if (tu.tu_noi_voi !== false && gocVoi[ti]) {
                const lCan = kc(gocVoi[ti], pStand) * heSoTuyen[ti];
                const lCo = nCuonHien[ti] * chieuDaiCuon[ti];
                if (lCan > lCo + 1.0) {
                  const conThem = Math.max(0, Math.min(MAX_THEM_CUON - (nCuonHien[ti] - nCuonGoc[ti]), MAX_TONG_CUON - nCuonHien[ti]));
                  if (conThem > 0) {
                    const them = Math.min(conThem, Math.max(1, Math.ceil((lCan - lCo) / chieuDaiCuon[ti])));
                    const t1 = Math.round((t + them * T_NOI_MOI_CUON_PHUT) * 1000) / 1000;
                    nCuonHien[ti] += them;
                    tNoiXong[ti] = t1;
                    suKienNoiVoi.push({
                      t0: Math.round(t * 1000) / 1000,
                      t1,
                      ti,
                      xe: tu.xe,
                      tuyen_id: tu.tuyen_id != null ? tu.tuyen_id : ti,
                      them_cuon: them,
                      n_moi: nCuonHien[ti],
                      ly_do: "Lăng cơ động cuốn chiếu vươn quá chiều dài vòi hiện có"
                    });
                    return;
                  }
                  return; // đã chạm giới hạn cuộn vòi tối đa -> dừng ở tầm vòi hiện có
                }
              }
              const dMove = kc(langPos[ti], pStand);
              const stepM = V_CO_DONG_M_PHUT * dt;
              if (dMove <= stepM + 1e-6) {
                langPos[ti] = pStand;
                if (langDiemDungTruoc[ti] && kc(langDiemDungTruoc[ti], pStand) > 5) {
                  langSoViTri[ti]++;
                  langDiemDungTruoc[ti] = pStand.slice();
                }
              } else {
                const f = stepM / dMove;
                langPos[ti] = [
                  langPos[ti][0] + (pStand[0] - langPos[ti][0]) * f,
                  langPos[ti][1] + (pStand[1] - langPos[ti][1]) * f,
                ];
              }
            }
          });
          // 0422j + 0422v + 0423u: Điểm chặn sống tại phút t đặt tại ĐIỂM TIA NƯỚC CHẠM MÉP LỬA (bán kính dập cục bộ hẹp rDap ~ 7-8 m, không phủ tròn 25-35 m khiến xịt 1 phát tắt cả vùng!)
          const diemChanT = vungDaDap[k].slice();
          const impactT = new Map();
          const refPts = (vungBuocTruoc[k] && Array.isArray(vungBuocTruoc[k].diem) && vungBuocTruoc[k].diem.length >= 3) ? vungBuocTruoc[k].diem : c.diem;
          pa.tuyen.forEach((tu, ti) => {
            const dkT = damHienTai[ti];
            if (dkT !== k || !langPos[ti] || tu.khong_dap) return;
            if (t >= tu.t_phun && qPhaCatA(tu, t) > 0 && nuoc[tu.xe] > 0 && !daTatDam(k, t) && !dangNoiVoiTai(ti, t) && !dangChuyenDamTai(ti, t)) {
              const rChan = _soHopLe(tu.r_chan_m) && +tu.r_chan_m > 0 ? +tu.r_chan_m : CHAY_VUNG_HANG.tam_chan_lang_m;
              const rReach = Math.max(rChan, _soHopLe(tu.tam_phun_m) && +tu.tam_phun_m > 0 ? +tu.tam_phun_m : rChan);
              const rDap = Math.min(rChan, _soHopLe(tu.r_dap_m) && +tu.r_dap_m > 0 ? +tu.r_dap_m : 8);
              let pImp = (langMucTieu[ti] && kc(langPos[ti], langMucTieu[ti]) <= rReach + 1) ? langMucTieu[ti] : null;
              if (!pImp && Array.isArray(refPts)) {
                let bestD = Infinity;
                for (let ri = 0; ri < refPts.length; ri++) {
                  if (vungDaDap[k].some(dd => kc(dd.p, refPts[ri]) <= dd.r_m)) continue;
                  const d_ = kc(langPos[ti], refPts[ri]);
                  if (d_ <= rReach && d_ < bestD) { bestD = d_; pImp = refPts[ri]; }
                }
              }
              if (pImp) {
                impactT.set(ti, { p: pImp, rDap, rReach });
                diemChanT.push({ p: pImp, r_m: rDap });
              }
            }
          });
          if (Array.isArray(c.to_dap)) {
            c.to_dap.forEach(td => {
              if (td && td.p && t >= (+td.t_bat || 0)) {
                diemChanT.push({ p: td.p, r_m: _soHopLe(td.r_m) && +td.r_m > 0 ? +td.r_m : CHAY_VUNG_HANG.tam_chan_nguoi_m });
              }
            });
          }
          // 0422v + 0423t: Đường băng có co_san === false chặn lửa lũy tiến theo đoạn đã mở [0 -> daMoM]; đoạn chưa mở [daMoM -> Ldb] không chặn và phát cảnh báo nếu lửa chạm/vượt qua
          const dbHieuLuc = [];
          const dbChuaMo = [];
          if (Array.isArray(c.duong_bang)) {
            c.duong_bang.forEach((b, bi) => {
              if (!b || !Array.isArray(b.diem) || b.diem.length < 2) return;
              if (b.co_san !== false) {
                dbHieuLuc.push(b);
                return;
              }
              const Ldb = (_soHopLe(b.chieu_dai_m) && +b.chieu_dai_m > 0) ? +b.chieu_dai_m : _chieuDaiPolylineLL(b.diem);
              const tHL = b.t_hieu_luc != null ? +b.t_hieu_luc : (b.t_xong != null ? +b.t_xong : Infinity);
              // 0423v: Hỗ trợ nhiều đoạn đã mở đồng thời (vd 2 đội mở từ 2 đầu [0,a] & [b,Ldb])
              if (typeof b.doan_da_mo_tai === "function") {
                const rawSegs = b.doan_da_mo_tai(t);
                const segsDaMo = Array.isArray(rawSegs)
                  ? rawSegs.map(s => [Math.max(0, Math.min(Ldb, +s[0] || 0)), Math.max(0, Math.min(Ldb, +s[1] || 0))]).filter(s => s[1] - s[0] >= 0.5).sort((x, y) => x[0] - y[0])
                  : [];
                let tongDaMo = 0;
                segsDaMo.forEach(([aM, bM]) => {
                  tongDaMo += (bM - aM);
                  const ptsSeg = (aM <= 0.1 && bM >= Ldb - 0.1) ? b.diem : _catPolylineTheoDoDai(b.diem, aM, bM);
                  if (ptsSeg.length >= 2) dbHieuLuc.push(Object.assign({}, b, { diem: ptsSeg }));
                });
                const segsChua = _buDoan(segsDaMo, Ldb);
                segsChua.forEach(([cM, dM]) => {
                  const ptsChua = (cM <= 0.1 && dM >= Ldb - 0.1) ? b.diem : _catPolylineTheoDoDai(b.diem, cM, dM);
                  if (ptsChua.length >= 2) dbChuaMo.push({ b, bi, tHL, daMoM: tongDaMo, Ldb, diemChuaMo: ptsChua });
                });
                return;
              }
              let daMoM = 0;
              if (typeof b.da_mo_tai === "function") {
                daMoM = Math.max(0, Math.min(Ldb, +b.da_mo_tai(t) || 0));
              } else if (b.t_bat_dau != null && isFinite(+b.t_bat_dau) && isFinite(tHL) && tHL > +b.t_bat_dau) {
                const t0 = +b.t_bat_dau;
                daMoM = t <= t0 ? 0 : (t >= tHL - 1e-9 ? Ldb : Ldb * (t - t0) / (tHL - t0));
              } else {
                daMoM = (isFinite(tHL) && t >= tHL - 1e-9) ? Ldb : 0;
              }
              if (daMoM >= 0.5) {
                const diemDaMo = daMoM >= Ldb - 0.1 ? b.diem : _catPolylineTheoDoDai(b.diem, 0, daMoM);
                if (diemDaMo.length >= 2) dbHieuLuc.push(Object.assign({}, b, { diem: diemDaMo }));
              }
              if (Ldb - daMoM > 0.5) {
                const diemChuaMo = daMoM <= 0.1 ? b.diem : _catPolylineTheoDoDai(b.diem, daMoM, Ldb);
                if (diemChuaMo.length >= 2) dbChuaMo.push({ b, bi, tHL, daMoM, Ldb, diemChuaMo });
              }
            });
          }
          const mr = moRongVungChay({ diem: c.diem, L_m: L, huong_gio: c.huong_gio, v_gio_ms: c.v_gio_ms, duong_bang: dbHieuLuc, bang_min_m: c.bang_min_m, diem_chan: diemChanT });
          // 0423s + 0423t: Kiểm tra mặt lửa có chạm/vượt qua đoạn CHƯA MỞ của dải ngăn cháy không
          if (dbChuaMo.length && mr.diem && mr.diem.length >= 3) {
            dbChuaMo.forEach(({ b, bi, tHL, daMoM, Ldb, diemChuaMo }) => {
              const keyB = `${k}:${b.id != null ? b.id : bi}`;
              if (daCanhBaoBang.has(keyB)) return;
              if (_vungChamDuongBang(mr.diem, { diem: diemChuaMo, rong_m: b.rong_m })) {
                daCanhBaoBang.add(keyB);
                const tXongB = b.t_xong != null && isFinite(+b.t_xong) ? +b.t_xong : (isFinite(tHL) ? tHL : null);
                const kieuB = b.kieu || "bang_trang";
                const tuHD = kieuB === "dot_chan" ? "đốt chặn" : (kieuB === "bang_uot" ? "phun ẩm" : "mở");
                const thongBao = !isFinite(tHL)
                  ? `Phút ${t.toFixed(1)}: Lửa vượt qua dải ngăn cháy chưa ${tuHD} (chưa giao lực lượng) — không chặn được lửa!`
                  : (daMoM >= 0.5
                    ? `Phút ${t.toFixed(1)}: Lửa vượt qua đoạn chưa ${tuHD} xong (đã ${tuHD} ${Math.round(daMoM)}/${Math.round(Ldb)} m, xong phút ${tXongB.toFixed(1)})!`
                    : `Phút ${t.toFixed(1)}: Lửa lan tới dải ngăn cháy trước khi ${tuHD} xong (phút ${tXongB.toFixed(1)}) — chưa kịp chặn lửa!`);
                canhBaoBang.push({
                  dam: k,
                  vung_id: c.vung_id != null ? c.vung_id : null,
                  bang_id: b.id != null ? b.id : bi,
                  kieu: kieuB,
                  t_cham: t,
                  t_hieu_luc: isFinite(tHL) ? tHL : null,
                  t_xong: tXongB,
                  da_mo_m: Math.round(daMoM * 10) / 10,
                  chieu_dai_m: Math.round(Ldb * 10) / 10,
                  chua_giao: !isFinite(tHL),
                  thong_bao: thongBao,
                });
              }
            });
          }
          vungBuocTruoc[k] = mr;
          const htDam = _soHopLe(c.h_t) && +c.h_t > 0 ? +c.h_t : ht;
          // 0422v + 0423u: Tích lũy lượng nước dập cục bộ quanh điểm tia nước chạm mép lửa (cần ~1,0–2,0 phút phun liên tục cho mỗi đoạn ~12 m — giả định)
          const buocDoan = mr.diem.length > 0 ? Math.max(6, Math.min(18, mr.P / mr.diem.length)) : 12;
          const qCanDoan = buocDoan * htDam * c.I;
          pa.tuyen.forEach((tu, ti) => {
            if (damHienTai[ti] !== k || !langPos[ti] || tu.khong_dap) return;
            const qPha = qPhaCatA(tu, t);
            if (t < tu.t_phun || qPha <= 0 || nuoc[tu.xe] <= 0 || daTatDam(k, t) || dangNoiVoiTai(ti, t) || dangChuyenDamTai(ti, t)) return;
            const imp = impactT.get(ti);
            const pCenter = imp ? imp.p : langPos[ti];
            const rDap = imp ? imp.rDap : Math.min(_soHopLe(tu.r_chan_m) && +tu.r_chan_m > 0 ? +tu.r_chan_m : CHAY_VUNG_HANG.tam_chan_lang_m, 8);
            const tCanDoan = Math.max(1.0, Math.min(2.0, 1.2 * (qCanDoan / Math.max(0.5, qPha)))); // phút phun liên tục để dập hẳn 1 đoạn — giả định
            const inc = dt / tCanDoan;
            const daCongRec = new Set();
            mr.diem.forEach(pD => {
              if (kc(pCenter, pD) > rDap) return;
              if (vungDaDap[k].some(dd => kc(dd.p, pD) <= dd.r_m)) return;
              let rec = vungTichLuy[k].find(r => kc(r.p, pD) <= 6);
              if (!rec) { rec = { p: pD.slice(), muc: 0 }; vungTichLuy[k].push(rec); }
              // 0423i: Mỗi bước dt chỉ cộng 1 lần vào mỗi rec (tránh nhiều đỉnh gần < 6 m cộng dồn sai tốc độ dập)
              if (daCongRec.has(rec)) return;
              daCongRec.add(rec);
              rec.muc += inc;
              if (rec.muc >= 1.0 - 1e-9) {
                vungDaDap[k].push({ p: pD.slice(), r_m: Math.min(rDap, Math.max(5.5, buocDoan * 0.55)) });
              }
            });
          });
          const St = Math.min(mr.S, mr.P_chay * htDam);
          return { L, S: mr.S, St, P: mr.P, P_chay: mr.P_chay, P_chan: mr.P_chan, ty_le_chan: mr.ty_le_chan, diem_vung: mr.diem, bi_chan: mr.bi_chan, Qcan: St * c.I, Qphun: 0 };
        }
        const St = dienTichDap(L, c.goc, ht);
        return { L, S: dienTichChay(L, c.goc), St, Qcan: St * c.I, Qphun: 0 };
      });
      // V3: Trước khi cho lăng chuyển đám, kiểm tra đám nào đã đủ nước khống chế ngay tại phút t bởi các lăng đang phun vào nó
      const qRieng = dam.map(() => 0);
      pa.tuyen.forEach((tu, i) => {
        const k0 = damHienTai[i];
        const coNuoc = nuoc[tu.xe] > 0, phun = t >= tu.t_phun && coNuoc && !daTatDam(k0, t) && !dangNoiVoiTai(i, t) && !dangChuyenDamTai(i, t); // 0417j + 0423a + 0423c
        const toiFn = tu.toi_lua_k ? ((Lc, dm) => tu.toi_lua_k(k0, Lc, dm, langPos[i])) : tu.toi_lua;
        if (phun && !tu.khong_dap && toiFn(dsDam[k0].L, dsDam[k0])) qRieng[k0] += qPhaCatA(tu, t);
      });
      const dangPhun = [];
      pa.tuyen.forEach((tu, i) => {
        let k = damHienTai[i];
        // U2 + V3 + 0423c: Chỉ chuyển khi đám hiện tại k đã khống chế (sau 0,3') VÀ đám đích kMoi CHƯA khống chế;
        // nếu tuyến có tọa độ thực thì tính vị trí đứng mới pDen, quãng đường di chuyển, nối thêm vòi và pha tạm dừng phun chuyen_dam.
        if (!tu.pha_cat_a && !dangChuyenDamTai(i, t) && pa.tu_chuyen_dam && dam.length >= 2 && tKCK[k] != null && t >= tKCK[k] + 0.3) {
          const kMoi = tKCK.findIndex((v, ki) => v == null && !dsDam[ki].chua_chay && !(dsDam[ki].Qcan > 0 && qRieng[ki] >= dsDam[ki].Qcan));
          if (kMoi >= 0 && kMoi !== k) {
            const kCu = k;
            k = kMoi;
            damHienTai[i] = kMoi;
            const pHien = langPos[i] ? langPos[i].slice() : null;
            const rChan = _soHopLe(tu.r_chan_m) && +tu.r_chan_m > 0 ? +tu.r_chan_m : CHAY_VUNG_HANG.tam_chan_lang_m;
            let pDen = null, tamMoiRef = null;
            if (pHien && dam[kMoi]) {
              if (dam[kMoi].kieu === "vung") {
                const polyMoi = (dsDam[kMoi] && Array.isArray(dsDam[kMoi].diem_vung) && dsDam[kMoi].diem_vung.length >= 3)
                  ? dsDam[kMoi].diem_vung
                  : (Array.isArray(dam[kMoi].diem) && dam[kMoi].diem.length >= 3 ? dam[kMoi].diem : null);
                if (polyMoi) {
                  const biChanMoi = (dsDam[kMoi] && Array.isArray(dsDam[kMoi].bi_chan)) ? dsDam[kMoi].bi_chan : null;
                  let bestP = polyMoi[0], bestD = Infinity;
                  for (let pi = 0; pi < polyMoi.length; pi++) {
                    if (biChanMoi && biChanMoi[pi]) continue;
                    const d_ = kc(pHien, polyMoi[pi]);
                    if (d_ < bestD) { bestD = d_; bestP = polyMoi[pi]; }
                  }
                  if (!isFinite(bestD)) {
                    for (let pi = 0; pi < polyMoi.length; pi++) {
                      const d_ = kc(pHien, polyMoi[pi]);
                      if (d_ < bestD) { bestD = d_; bestP = polyMoi[pi]; }
                    }
                  }
                  tamMoiRef = bestP;
                  if (bestD <= rChan) {
                    pDen = pHien.slice();
                  } else {
                    const tamV = polyMoi.reduce((acc, q) => [acc[0] + q[0] / polyMoi.length, acc[1] + q[1] / polyMoi.length], [0, 0]);
                    const gRef = _tamGocVung(polyMoi);
                    const tXY = _llSangXY(bestP, gRef), cXY = _llSangXY(tamV, gRef);
                    let vx = tXY[0] - cXY[0], vy = tXY[1] - cXY[1];
                    const vl = Math.hypot(vx, vy) || 1;
                    vx /= vl; vy /= vl;
                    pDen = _xySangLL([tXY[0] + vx * KC_AN_TOAN_MEP_M, tXY[1] + vy * KC_AN_TOAN_MEP_M], gRef);
                  }
                }
              } else if (Array.isArray(dam[kMoi].tam) && dam[kMoi].tam.length >= 2) {
                const tamMoi = dam[kMoi].tam;
                tamMoiRef = tamMoi;
                const dToTam = kc(pHien, tamMoi);
                if (dToTam <= rChan) {
                  pDen = pHien.slice();
                } else {
                  const dDung = Math.max(8, Math.min(rChan * 0.7, dToTam));
                  const pXY = _llSangXY(pHien, tamMoi);
                  const vl = Math.hypot(pXY[0], pXY[1]) || 1;
                  pDen = _xySangLL([(pXY[0] / vl) * dDung, (pXY[1] / vl) * dDung], tamMoi);
                }
              }
              if (pDen && typeof pa.ep_vi_tri_bo === "function") {
                const pAnToan = pa.ep_vi_tri_bo(pDen, gocVoi[i], tamMoiRef);
                if (Array.isArray(pAnToan) && pAnToan.length >= 2) pDen = pAnToan.slice();
              }
            }
            if (pHien && pDen) {
              const duongXe = tu.tren_xe && typeof pa.duong_co_dong_noc === "function" ? pa.duong_co_dong_noc(pHien, pDen) : null;
              if (tu.tren_xe && !duongXe) pDen = pHien.slice();
              const dDi = kc(pHien, pDen);
              const lCan = gocVoi[i] ? kc(gocVoi[i], pDen) * heSoTuyen[i] : 0;
              let themCuon = 0;
              if (tu.tu_noi_voi !== false && gocVoi[i] && lCan > nCuonHien[i] * chieuDaiCuon[i] + 1.0) {
                const conThem = Math.max(0, Math.min(MAX_THEM_CUON, MAX_TONG_CUON - nCuonHien[i]));
                if (conThem > 0) {
                  themCuon = Math.min(conThem, Math.max(1, Math.ceil((lCan - nCuonHien[i] * chieuDaiCuon[i]) / chieuDaiCuon[i])));
                  nCuonHien[i] += themCuon;
                }
              }
              const dGocHien = gocVoi[i] ? kc(gocVoi[i], pHien) : 0;
              const dGocDen = gocVoi[i] ? kc(gocVoi[i], pDen) : 0;
              let gocLechDeg = 0;
              if (gocVoi[i] && dGocHien > 0.5 && dGocDen > 0.5) {
                const v1 = _llSangXY(pHien, gocVoi[i]);
                const v2 = _llSangXY(pDen, gocVoi[i]);
                const n1 = Math.hypot(v1[0], v1[1]), n2 = Math.hypot(v2[0], v2[1]);
                if (n1 > 1e-6 && n2 > 1e-6) {
                  const cosA = Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / (n1 * n2)));
                  gocLechDeg = Math.acos(cosA) * 180 / Math.PI;
                }
              }
              const chiQuayLang = dDi <= 1.5 && themCuon === 0;
              // 0423d: Phân loại kiểu chuyển mũi chuẩn nghiệp vụ PCCC (không kéo lê vòi ngang qua vật cản/góc tường)
              const kieuChuyen = chiQuayLang
                ? "quay_lang"
                : tu.tren_xe ? "xe_co_dong"
                  : ((gocLechDeg <= 45 && dGocDen >= dGocHien - 3) ? "mo_rong" : "thu_hoi_trien_khai");
              // Thời gian giả định: thu hồi ~30 m/phút + rải mới ~25 m/phút + nối cuộn 0,45'/cuộn
              const dtChuyen = kieuChuyen === "quay_lang"
                ? 0.25
                : kieuChuyen === "xe_co_dong" ? Math.max(0.15,
                  duongXe.slice(1).reduce((m, p, i) => m + kc(duongXe[i], p), 0) / (20 * 1000 / 60))
                : (kieuChuyen === "thu_hoi_trien_khai"
                  ? Math.max(0.6, (dGocHien / 30) + (dGocDen / 25) + themCuon * 0.45)
                  : Math.max(0.4, dDi / 25 + themCuon * 0.45));
              const t0CD = Math.round(t * 1000) / 1000;
              const t1CD = Math.round((t + dtChuyen) * 1000) / 1000;
              const recCD = {
                tu_dam: kCu,
                den_dam: kMoi,
                ti: i,
                xe: tu.xe,
                tuyen_id: tu.tuyen_id != null ? tu.tuyen_id : i,
                nhanh_idx: tu.nhanh_idx != null ? tu.nhanh_idx : 0,
                p_tu: pHien.slice(),
                p_den: pDen.slice(),
                d_di_m: Math.round(dDi * 10) / 10,
                goc_lech_deg: Math.round(gocLechDeg * 10) / 10,
                kieu_chuyen: kieuChuyen,
                t0: t0CD,
                t1: t1CD,
                them_cuon: themCuon,
                n_moi: nCuonHien[i],
                chi_quay_lang: chiQuayLang,
                ...(kieuChuyen === "xe_co_dong" ? { duong_xe: duongXe } : {}),
              };
              suKienChuyenDam.push(recCD);
              if (!chiQuayLang) {
                chuyenDam[i] = recCD;
                if (themCuon > 0) {
                  suKienNoiVoi.push({
                    t0: t0CD,
                    t1: t1CD,
                    ti: i,
                    xe: tu.xe,
                    tuyen_id: tu.tuyen_id != null ? tu.tuyen_id : i,
                    them_cuon: themCuon,
                    n_moi: nCuonHien[i],
                    tu_chuyen_dam: true,
                    ly_do: "chuyển sang đám mới",
                  });
                }
              }
            }
          }
        }
        const coNuoc = nuoc[tu.xe] > 0;
        // 0417j: đám lăng đang nhắm đã dập tắt (hoặc đã qua mốc dập tắt chung) -> lăng thôi phun, không trừ nước
        const tat = daTatDam(k, t);
        const dangNoi = dangNoiVoiTai(i, t);
        const dangChuyen = dangChuyenDamTai(i, t);
        // 0427s34 (JOB-SUA-34): Đổi đội hình giữa chừng — trước mốc dùng Q cũ, trong [t0, t1) tạm ngưng không phun, sau t1 dùng Q mới
        const mocA = tu.pha_cat_a && mocCatLangA.get(tu.tuyen_id);
        let qHienTai = qPhaCatA(tu, t), dangDoiDH = !!(mocA && t >= mocA.t0 && t < mocA.t1), dhHienTai = tu.pha_cat_a ? (mocA && t >= mocA.t1 ? "2b" : "1a") : null;
        if (Array.isArray(tu.doi_dh) && tu.doi_dh.length) {
          for (let mi = 0; mi < tu.doi_dh.length; mi++) {
            const md = tu.doi_dh[mi];
            if (t >= md.t0 - 1e-9 && t < md.t1 - 1e-9) { dangDoiDH = true; dhHienTai = md.dh; break; }
            if (t >= md.t1 - 1e-9) { qHienTai = +md.Q || 0; dhHienTai = md.dh; }
          }
        }
        const phun = t >= tu.t_phun && coNuoc && !tat && !dangNoi && !dangChuyen && !dangDoiDH && qHienTai > 1e-9;
        tTatTuyen[i] = tat ? (tTatTuyen[i] != null ? tTatTuyen[i] : t) : null; // 0417j: phút tuyến thôi phun vì đám đã tắt
        // khong_dap: tuyến phun nhưng không tính vào dập (vd nước vào đám cháy xăng dầu chỉ làm mát) — 30/11/2026
        const toiFn = tu.toi_lua_k ? ((Lc, dm) => tu.toi_lua_k(k, Lc, dm, langPos[i])) : tu.toi_lua;
        const toiVung = dam[k] && dam[k].kieu === "vung" && langPos[i] && dsDam[k] && dsDam[k].diem_vung
          ? (kcDenMepVung(langPos[i], dsDam[k].diem_vung).d <= (_soHopLe(tu.r_chan_m) && +tu.r_chan_m > 0 ? +tu.r_chan_m : CHAY_VUNG_HANG.tam_chan_lang_m))
          : null;
        const toi = phun && !tu.khong_dap && (toiVung != null ? toiVung : toiFn(dsDam[k].L, dsDam[k]));
        const dpItem = { phun, toi, dam: k, n_cuon_t: nCuonHien[i], dang_noi_voi: dangNoi, dang_chuyen_dam: dangChuyen, dang_doi_dh: dangDoiDH, Q_t: qHienTai, dh_t: dhHienTai };
        if (dangChuyen && chuyenDam[i]) {
          const cdCur = chuyenDam[i];
          const frac = Math.max(0, Math.min(1, (t - cdCur.t0) / Math.max(1e-9, cdCur.t1 - cdCur.t0)));
          dpItem.kieu_chuyen = cdCur.kieu_chuyen;
          dpItem.pha_chuyen = cdCur.kieu_chuyen === "thu_hoi_trien_khai"
            ? (frac < 0.45 ? "thu_hoi" : "trien_khai")
            : cdCur.kieu_chuyen;
          dpItem.ti_le_chuyen = Math.round(frac * 1000) / 1000;
        }
        if (langPos[i]) {
          dpItem.dau_t = langPos[i].slice();
          if (dam[k] && dam[k].kieu === "vung") {
            dpItem.muc_tieu_t = langMucTieu[i] ? langMucTieu[i].slice() : null;
            dpItem.so_vi_tri = langSoViTri[i];
          }
        }
        dangPhun.push(dpItem);
        if (phun && toi) dsDam[k].Qphun += qHienTai;
      });
      dsDam.forEach((d, k) => {
        if (d.chua_chay) { d.tLang = tLangK[k]; d.tKC = tKCK[k]; return; } // 0419v: đám cháy lan chưa tới t_bat_dau
        if (tLangK[k] == null && dangPhun.some(p => p.dam === k && p.phun && p.toi)) tLangK[k] = t;
        if (dam[k] && dam[k].kieu === "vung") {
          // 0422v: Cháy vùng có lăng đặt tọa độ thực (tu.dau): CHỈ khống chế khi toàn bộ chu vi đã được khép kín (P_chay <= 0,5 m hoặc ty_le_chan >= 95%)
          const coLangToaDo = pa.tuyen.some((tu, ti) => damHienTai[ti] === k && tu.dau && Array.isArray(tu.dau));
          if (coLangToaDo) {
            if (tKCK[k] == null && ((d.P_chay != null && d.P_chay <= 0.5) || (d.ty_le_chan != null && d.ty_le_chan >= 0.95))) {
              tKCK[k] = t;
            }
          } else {
            // Tương thích mô phỏng trừu tượng (không tọa độ đầu lăng)
            if (tKCK[k] == null && tLangK[k] != null && d.Qcan > 0 && d.Qphun >= d.Qcan) tKCK[k] = t;
          }
        } else {
          if (tKCK[k] == null && tLangK[k] != null && d.Qcan > 0 && d.Qphun >= d.Qcan) tKCK[k] = t;
        }
        // JOB-SUA-20: Bình bột / CO2 dập đám cháy nhỏ mới phát (L <= L_max), dùng được cả cho cháy điện mà không chờ cắt điện
        if (tKCK[k] == null && Array.isArray(pa.binh) && pa.binh.length) {
          // 0417j: bình phun 10–15 s, ngắn hơn bước dt (app dùng 0,5') -> tính là phun trong bước nếu khoảng (t − dt, t] chạm [t_bat, t_het]
          const bDap = pa.binh.find(bi => bi.dam === k && t >= bi.t_bat - 1e-9 && t - dt <= bi.t_het + 1e-9 && d.L <= bi.L_max);
          if (bDap) { if (tLangK[k] == null) tLangK[k] = t; tKCK[k] = t; }
        }
        d.tLang = tLangK[k]; d.tKC = tKCK[k];
      });
      pa.tuyen.forEach((tu, i) => {
        const pha = tu.pha_cat_a, dp = dangPhun[i];
        if (!pha?.langA || mocCatLangA.has(tu.tuyen_id) || !dp.phun || tKCK[dp.dam] == null) return;
        const t0 = t + dt, tThuXong = t0 + pha.tThu;
        if (daTatDam(dp.dam, t0)) return;
        const tRaiXong = tThuXong + pha.tRai;
        mocCatLangA.set(tu.tuyen_id, {
          xe: pha.xe, tuyen_id: tu.tuyen_id, nguon: tu.xe, nuocNap: pha.nuocNap,
          t0, tThuXong, tRaiXong, t1: Math.ceil((tRaiXong + pha.tLapLang - 1e-9) / dt) * dt, dh: "2b", so_lang: 2,
          kieu: "cat_a_2b", cau_ho: "Thu lăng A, triển khai hai lăng B!",
        });
      });
      if (tLang == null && tLangK.some(v => v != null)) tLang = t;
      if (tKC == null && tKCK.every(v => v != null)) tKC = t;
      const tong = (f) => dsDam.reduce((s, d) => s + d[f], 0);
      ra.push({ t, L: dsDam[0].L, S: tong("S"), St: tong("St"), Qcan: tong("Qcan"), Qphun: tong("Qphun"), dam: dsDam,
        nuoc: Object.assign({}, nuoc), dangPhun, tLang, tKC });
      // trừ nước phun, rồi cộng nước truyền vào (không vượt dung tích téc), cho bước kế
      const ra_ = {}, vao = {};
      pa.xe.forEach(x => {
        let tongQ = 0;
        for (let i = 0; i < pa.tuyen.length; i++) {
          const tu = pa.tuyen[i];
          if (tu.xe === x.id && dangPhun[i].phun) tongQ += (dangPhun[i].Q_t != null ? dangPhun[i].Q_t : tu.Q);
        }
        ra_[x.id] = tongQ * dt * 60;
        vao[x.id] = 0;
      });
      cap.forEach(c => {
        if (t < (c.t_bat || 0) || !(c.den in nuoc)) return;
        let v = c.Q * dt * 60;
        if (c.tu != null) {
          const conNguon = nuoc[c.tu] - ra_[c.tu];
          v = Math.max(0, Math.min(v, conNguon));
          ra_[c.tu] += v;
        }
        vao[c.den] += v;
      });
      pa.xe.forEach(x => {
        if (!isFinite(nuoc[x.id])) return;
        nuoc[x.id] = Math.min(tran[x.id], nuoc[x.id] - ra_[x.id] + vao[x.id]);
        if (nuoc[x.id] <= 0) { nuoc[x.id] = 0; if (hetNuoc[x.id] == null) hetNuoc[x.id] = t + dt; }
      });
    }
    const suKienDoiDH = [...mocCatLangA.values()], _seenDoiDH = new Set();
    pa.tuyen.forEach(tu => {
      if (!Array.isArray(tu.doi_dh)) return;
      tu.doi_dh.forEach(md => {
        const k = `${md.xe != null ? md.xe : tu.xe}|${md.t0}|${md.dh}`;
        if (_seenDoiDH.has(k)) return;
        _seenDoiDH.add(k);
        suKienDoiDH.push({ xe: md.xe != null ? md.xe : tu.xe, t0: md.t0, t1: md.t1, dh: md.dh, kieu: md.kieu, cau_ho: md.cau_ho, so_lang: md.so_lang });
      });
    });
    return { buoc: ra, tLang, tKC, hetNuoc, tLangK, tKCK, tTatTuyen, su_kien_noi_voi: suKienNoiVoi, su_kien_chuyen_dam: suKienChuyenDam, su_kien_doi_dh: suKienDoiDH, canh_bao_bang: canhBaoBang };
  }

  // 0419b (JOB-SUA-22 Đợt 2): Thông số 3 loại xuồng cứu nạn lấy từ vòng 5 (nghien-cuu/thong-so-chua-chay/vong5/thong_so.csv, nhóm M1)
  const XUONG_THONG_SO = {
    xuong_cuu_nan: {
      ten: "Xuồng cứu nạn ST-450 (Z189)", dai_m: 4.50, rong_m: 1.60, mon_nuoc_m: 0.36, suc_cho: 10, v_max_kn: 15, v_max_kmh: 27.8,
      nguon_csv: "vong5/thong_so.csv:97–103 (ST-450, Z189)",
    },
    ca_no: {
      ten: "Ca nô cứu nạn ST-660 (Z189, 60 HP)", dai_m: 6.60, rong_m: 2.20, mon_nuoc_m: 0.35, suc_cho: 10, tai_kg: 1000, v_max_kn: 23, v_max_kmh: 42.6,
      nguon_csv: "vong5/thong_so.csv:104–110 (ST-660, Z189 60 HP)",
    },
    xuong_hoi: {
      ten: "Xuồng hơi SeaBright 430P", dai_m: 4.40, rong_m: 1.90, rong_gia_dinh: true, suc_cho: 8, tai_kg: 900, v_max_kn: 13, v_max_kmh: 24.0, v_gia_dinh: true,
      nguon_csv: "vong5/thong_so.csv:87–91 (SeaBright 430P; rộng & v_max giả định)",
    },
  };
  // Hằng số vận hành xuồng khi cứu nạn — toàn bộ là GIẢ ĐỊNH (chưa có nguồn đo trực tiếp trong kho)
  const XUONG_HANG = {
    he_so_toc_do_cuu_nan: 0.50, // 50% tốc độ tối đa khi cơ động tìm kiếm/cứu nạn (giả định)
    t_ha_xuong_phut: { xuong_cuu_nan: 3.0, ca_no: 4.0, xuong_hoi: 3.5 }, // thời gian hạ xuồng từ rơ-moóc xuống bến (giả định)
    kip_mac_dinh: { xuong_cuu_nan: 2, ca_no: 3, xuong_hoi: 2 }, // kíp xuồng 2–3 người (giả định)
    xe_cho_mac_dinh: "Xe CNCH kéo rơ-moóc (giả định)",
  };
  function tocDoXuongMs(ma) {
    const o = XUONG_THONG_SO[ma];
    if (!o) return 3.0;
    return (o.v_max_kmh * XUONG_HANG.he_so_toc_do_cuu_nan) / 3.6;
  }

  // 0419c (JOB-SUA-22 Đợt 3): Cứu nạn dưới nước — thứ tự an toàn Với – Ném – Chèo – Bơi, trôi theo dòng chảy, bù dòng & cảnh báo an toàn M4 (USCG + UK DEFRA)
  const CUU_NUOC_HANG = {
    tam_voi_sao_m: 4.0,     // tầm với sào cứu hộ từ bờ — giả định
    tam_nem_phao_m: 15.0,   // tầm ném phao tròn / túi dây hiệu quả từ bờ — giả định
    v_boi_cuu_ms: 0.9,      // tốc độ chiến sĩ bơi tiếp cận — giả định
    v_keo_boi_ms: 0.55,     // tốc độ kéo nạn nhân bơi vào bờ — giả định
    v_keo_day_ms: 0.8,      // tốc độ kéo dây/sào vào bờ — giả định
    t_nem_phut: 0.25,       // thời gian chuẩn bị & ném phao/sào (~15 s) — giả định
    nguon_thu_tu: "American Red Cross — Water Safety (https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/water-safety.html): \"Knowing ways to safely assist a drowning person, such as 'reach or throw, don't go'.\" (thứ tự mở rộng Với–Ném–Chèo–Bơi / Reach–Throw–Row–Go).",
    nguon_tui_day: "Wikipedia — Throw bag (https://en.wikipedia.org/wiki/Throw_bag): \"A throw bag or throw line is a rescue device with a length of rope stuffed loosely into a bag so it can pay out through the top when the bag is thrown to a swimmer.\" (tầm ném 15 m & tầm sào 4 m ghi giả định).",
  };
  const LOAI_NN_NUOC = {
    choi_voi: { ten: "Chới với trên mặt", troi: true, mo_ta: "Đang vùng vẫy, trôi theo dòng — ưu tiên giữ nổi ngay" },
    bam_vat_noi: { ten: "Bám vật nổi", troi: true, mo_ta: "Bám vật nổi/phao, trôi theo dòng" },
    noi_bat_dong: { ten: "Nổi bất động", troi: true, mo_ta: "Mất ý thức trên mặt nước — khẩn cấp, cần cấp cứu ngay" },
    chim: { ten: "Chìm (đánh dấu vị trí)", troi: false, mo_ta: "Đánh dấu vị trí chìm cuối cùng để xuồng/thợ lặn tìm kiếm" },
  };
  const CACH_CUU_NUOC = {
    voi_sao: { ten: "1. Với sào từ bờ (Reach)", thu_tu: 1, can: 1, tam_m: CUU_NUOC_HANG.tam_voi_sao_m, khi: "cách bờ ≤ 4 m (giả định) — an toàn nhất, không xuống nước" },
    nem_phao: { ten: "2. Ném phao / túi dây (Throw)", thu_tu: 2, can: 1, tam_m: CUU_NUOC_HANG.tam_nem_phao_m, khi: "cách bờ 4–15 m (giả định) — đứng trên bờ ném và kéo vào" },
    cheo_xuong: { ten: "3. Xuồng / ca nô tiếp cận (Row)", thu_tu: 3, can: 2, tam_m: Infinity, khi: "xa bờ > 15 m và có xuồng/ca nô — tiếp cận bằng phương tiện thủy" },
    boi_ra: { ten: "4. Chiến sĩ bơi ra cứu (Go)", thu_tu: 4, can: 2, tam_m: Infinity, khi: "phương án cuối khi không thể với/ném và chưa có xuồng (phải mang áo phao/phao cứu sinh)" },
  };
  const _soHopLe = v => v != null && v !== "" && Number.isFinite(+v);
  function goiYCachCuuNuoc(o) {
    const dBo = o && _soHopLe(o.kc_bo_m) ? +o.kc_bo_m : 20;
    const coXuong = !!(o && o.co_xuong);
    const loai = (o && o.loai_nn) || "choi_voi";
    if (loai === "chim") return coXuong ? "cheo_xuong" : "boi_ra";
    if (dBo <= CUU_NUOC_HANG.tam_voi_sao_m) return "voi_sao";
    if (dBo <= CUU_NUOC_HANG.tam_nem_phao_m) return "nem_phao";
    return coXuong ? "cheo_xuong" : "boi_ra";
  }
  function dichDiemM(p, dxM, dyM) {
    const r = p[0] * Math.PI / 180;
    return [p[0] + dyM / 111320, p[1] + dxM / (111320 * Math.cos(r))];
  }
  // Vị trí trôi theo dòng chảy đều (mặc định v_ms = 0 → đứng yên)
  function viTriTroi(p0, tPhut, dongChay) {
    if (!p0 || !dongChay || !(+dongChay.v_ms > 0) || !(tPhut > 0)) return p0 ? [p0[0], p0[1]] : null;
    const rad = (+dongChay.huong || 0) * Math.PI / 180;
    const s = (+dongChay.v_ms) * (tPhut * 60);
    return dichDiemM(p0, Math.sin(rad) * s, Math.cos(rad) * s);
  }
  // Tính điểm đón chặn bù dòng (xuồng hoặc chiến sĩ bơi đón nạn nhân đang trôi theo dòng chảy)
  // Giải |P_nn(t0) + v_dong*dt - tu| = v_pt * dt → phương trình bậc 2 theo dt >= 0
  function tinhBuDong(o) {
    const tu = o.tu, nn0 = o.nn0, tBatDau = Math.max(0, +o.tBatDau || 0);
    const vPt = Math.max(0.2, +o.vPhuongTienMs || 1.0);
    const dc = o.dongChay || { v_ms: 0, huong: 0 };
    const vD = Math.max(0, +dc.v_ms || 0);
    const pStart = o.troi === false ? [nn0[0], nn0[1]] : viTriTroi(nn0, tBatDau, dc);
    const r = tu[0] * Math.PI / 180, kx = 111320 * Math.cos(r), ky = 111320;
    const rx = (pStart[1] - tu[1]) * kx, ry = (pStart[0] - tu[0]) * ky;
    if (vD <= 1e-6 || o.troi === false) {
      const d = Math.hypot(rx, ry), dtS = d / vPt;
      return { dt_phut: dtS / 60, p_cham: pStart, d_m: d };
    }
    const rad = (+dc.huong || 0) * Math.PI / 180;
    const vx = Math.sin(rad) * vD, vy = Math.cos(rad) * vD;
    const A = vx * vx + vy * vy - vPt * vPt;
    const B = 2 * (rx * vx + ry * vy);
    const C = rx * rx + ry * ry;
    let dtS = null;
    if (Math.abs(A) < 1e-9) {
      if (B < -1e-9) dtS = -C / B;
    } else {
      const disc = B * B - 4 * A * C;
      if (disc >= 0) {
        const s1 = (-B - Math.sqrt(disc)) / (2 * A), s2 = (-B + Math.sqrt(disc)) / (2 * A);
        const pos = [s1, s2].filter(v => v >= 0);
        if (pos.length) dtS = Math.min(...pos);
      }
    }
    if (dtS == null || !isFinite(dtS)) {
      // Dòng chảy nhanh hơn phương tiện: bám theo tốc độ tối đa trong 5 phút (giới hạn)
      dtS = Math.min(300, Math.hypot(rx, ry) / vPt);
    }
    const pCham = dichDiemM(pStart, vx * dtS, vy * dtS);
    return { dt_phut: dtS / 60, p_cham: pCham, d_m: Math.hypot((pCham[1] - tu[1]) * kx, (pCham[0] - tu[0]) * ky) };
  }
  // Cảnh báo an toàn dưới nước từ kho vòng 5 (nghien-cuu/thong-so-chua-chay/vong5/thong_so.csv, nhóm M4: USCG + UK DEFRA FD2321/TR2)
  function canhBaoAnToanNuoc(o) {
    const T_c = o && _soHopLe(o.nhiet_do_c) ? +o.nhiet_do_c : 24;
    const v_ms = o && _soHopLe(o.v_dong_ms) ? Math.max(0, +o.v_dong_ms) : 0;
    const d_m = o && _soHopLe(o.sau_m) ? Math.max(0, +o.sau_m) : 1.5;
    // 1. Hạ thân nhiệt USCG (thong_so.csv dòng 251–272, TAMUG tr.86 Mục 12.5.1)
    let haThanNhiet;
    if (T_c <= 0.3) haThanNhiet = { muc: "cuc_nguy", kiet_suc: "< 15 phút", song_sot: "15–45 phút", nguon: "vong5/thong_so.csv:251–253 (USCG ≤ 0,3 °C)" };
    else if (T_c <= 4.4) haThanNhiet = { muc: "cuc_nguy", kiet_suc: "15–30 phút", song_sot: "30–90 phút", nguon: "vong5/thong_so.csv:254–257 (USCG 0,3–4,4 °C)" };
    else if (T_c <= 10.0) haThanNhiet = { muc: "cao", kiet_suc: "30–60 phút", song_sot: "1–3 giờ", nguon: "vong5/thong_so.csv:258–261 (USCG 4,4–10 °C)" };
    else if (T_c <= 15.6) haThanNhiet = { muc: "cao", kiet_suc: "1–2 giờ", song_sot: "1–6 giờ", nguon: "vong5/thong_so.csv:262–265 (USCG 10–15,6 °C)" };
    else if (T_c <= 21.0) haThanNhiet = { muc: "trung_binh", kiet_suc: "2–7 giờ", song_sot: "2–40 giờ", nguon: "vong5/thong_so.csv:266–269 (USCG 15,6–21 °C)" };
    else if (T_c <= 26.7) haThanNhiet = { muc: "thap", kiet_suc: "2–12 giờ", song_sot: "≥ 3 giờ", nguon: "vong5/thong_so.csv:270–272 (USCG 21–26,7 °C)" };
    else haThanNhiet = { muc: "thap", kiet_suc: "> 12 giờ", song_sot: "dài (vẫn nguy cơ đuối nước)", nguon: "vong5/thong_so.csv:272 (USCG > 26,7 °C)" };
    // 2. Nguy hiểm dòng chảy / nước lũ UK DEFRA FD2321/TR2 (thong_so.csv dòng 283–289, Table 4.2 tr.42): HR = d × (v + 0,5)
    const hr = Math.round(d_m * (v_ms + 0.5) * 100) / 100;
    let loiNuoc;
    if (hr > 2.5) loiNuoc = { muc: "cuc_nguy", hr, nhan: "Cực kỳ nguy hiểm (HR > 2,5 — nguy hiểm cả lực lượng cứu hộ, cấm lội)", nguon: "vong5/thong_so.csv:289 (UK DEFRA FD2321/TR2)" };
    else if (hr >= 1.25) loiNuoc = { muc: "cao", hr, nhan: "Nguy hiểm đáng kể (HR 1,25–2,5 — đa số người mất trụ, không lội tay không)", nguon: "vong5/thong_so.csv:288 (UK DEFRA FD2321/TR2)" };
    else if (hr >= 0.75) loiNuoc = { muc: "trung_binh", hr, nhan: "Nguy hiểm trung bình (HR 0,75–1,25 — nguy hiểm cho trẻ em / người yếu)", nguon: "vong5/thong_so.csv:287 (UK DEFRA FD2321/TR2)" };
    else loiNuoc = { muc: "thap", hr, nhan: "Mức thấp (HR < 0,75 — vẫn thận trọng khi sâu ≥ 1,5 m hoặc dòng mạnh)", nguon: "vong5/thong_so.csv:283,287 (UK DEFRA FD2321/TR2)" };
    return { nhiet_do_c: T_c, v_dong_ms: v_ms, sau_m: d_m, haThanNhiet, loiNuoc };
  }

  // 0419d (JOB-SUA-22 Đợt 3b): Cháy thuyền / ghe — 3 cỡ thuyền (kích thước giả định), dập từ bờ vs xuồng chở bơm, cảnh báo cháy lan trên thẻ
  const CHAY_THUYEN_CO = {
    ghe_nho: { ten: "Ghe nhỏ (gỗ / composite)", dai_m: 4.5, rong_m: 1.5, r0: 2.0, nguoi_mac_dinh: 2, img: "ghe_nho", img_chay: "ghe_nho_chay", gia_dinh: true },
    thuyen_may: { ten: "Thuyền máy / vỏ lãi", dai_m: 7.5, rong_m: 2.2, r0: 3.5, nguoi_mac_dinh: 4, img: "thuyen_may", img_chay: "thuyen_may_chay", gia_dinh: true },
    thuyen_khach: { ten: "Thuyền lớn chở khách (thuyền rồng)", dai_m: 15.0, rong_m: 3.6, r0: 6.0, nguoi_mac_dinh: 12, img: "thuyen_khach", img_chay: "thuyen_khach_chay", gia_dinh: true },
  };
  const CHAY_THUYEN_HANG = {
    I_mac_dinh: 0.15,          // l/(s·m²) — giả định (NFPA 303 không định mức cố định cho thân thuyền)
    kc_neo_ben_m: 12.0,        // khoảng cách tới bờ coi là đang neo bến — giả định
    kc_chay_lan_thuyen_m: 15.0,// khoảng cách giữa 2 thuyền có nguy cơ cháy lan bức xạ/tàn lửa — giả định
    xuong_bom_Q_ls: 7.4,       // 1 lăng A 19 mm @ 40 m (Bảng 77 du_lieu.js) cấp bởi bơm Tohatsu VC72AS (1430 l/phút, du_lieu.js) đặt trên xuồng (bố trí trên xuồng: giả định)
    xuong_bom_tam_phun_m: 21.0,// bán kính tia lăng 19 mm @ 40 m (Bảng 77 du_lieu.js)
    nguon_cuong_do: "Giả định 0,15 l/(s·m²): tiêu chuẩn NFPA 303 (Marinas and Boatyards) không quy định cường độ phun cố định cho thân thuyền gỗ/composite chứa nhiên liệu.",
  };
  function canhBaoChayLanThuyen(o) {
    const dBo = o && _soHopLe(o.kc_bo_m) ? +o.kc_bo_m : Infinity;
    const dThuyen = o && _soHopLe(o.kc_thuyen_gan_m) ? +o.kc_thuyen_gan_m : Infinity;
    const canh = [];
    if (dThuyen <= CHAY_THUYEN_HANG.kc_chay_lan_thuyen_m) {
      canh.push(`Có thuyền khác neo cách ${dThuyen.toFixed(1)} m (≤ ${CHAY_THUYEN_HANG.kc_chay_lan_thuyen_m} m, giả định) — nguy cơ cháy lan cao, cần tách neo hoặc phun làm mát bảo vệ!`);
    }
    if (dBo <= CHAY_THUYEN_HANG.kc_neo_ben_m) {
      canh.push(`Thuyền cháy neo sát bờ/bến (${dBo.toFixed(1)} m ≤ ${CHAY_THUYEN_HANG.kc_neo_ben_m} m, giả định) — đề phòng cháy lan sang thuyền neo kế bên và công trình ven bờ.`);
    }
    return { co_nguy_co: canh.length > 0, canh };
  }

  // 0419f (JOB-SUA-23): Tính cháy lan THẬT giữa các thuyền neo đậu (theo khoảng cách, cỡ thuyền, hướng gió & làm mát chặn lan).
  // Nguồn tra cứu: NFPA 303 (Fire Protection Standard for Marinas and Boatyards) không quy định khoảng cách an toàn hay thời gian bắt cháy cố định giữa các thuyền neo sát nhau (bến thường hẹp 0,6–1,5 m nên cháy lan bức xạ rất nhanh). Toàn bộ số dưới đây là GIẢ ĐỊNH, gom 1 bảng hằng.
  const CHAY_LAN_THUYEN_HANG = {
    tam_lan_max_m: 15.0,       // khoảng cách tối đa có thể cháy lan bức xạ / tàn lửa — giả định
    t_lan_goc_phut: 3.0,       // thời gian lan chuẩn ở khoảng cách 5 m, gió nhẹ — giả định
    d_chuan_m: 5.0,            // khoảng cách chuẩn tham chiếu — giả định
    he_so_gio_xuoi: 0.65,      // xuôi gió (0°) lan nhanh hơn 35% — giả định
    he_so_gio_nguoc: 1.55,     // ngược gió (180°) lan chậm hơn 55% — giả định
    he_so_co: { ghe_nho: 1.2, thuyen_may: 1.0, thuyen_khach: 0.8 }, // thuyền nguồn càng lớn bức xạ nhiệt càng mạnh -> lan càng nhanh — giả định
    nguon: "Giả định (NFPA 303 không định mức khoảng cách hay thời gian bắt cháy cố định giữa thuyền neo bến).",
  };
  function _gocAtoB(a, b) {
    const r = a[0] * Math.PI / 180;
    const dx = (b[1] - a[1]) * 111320 * Math.cos(r), dy = (b[0] - a[0]) * 111320;
    return (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360;
  }
  function tinhChayLanThuyen(o) {
    const ds = Array.isArray(o && o.thuyen) ? o.thuyen : [];
    const hGio = o && _soHopLe(o.huong_gio) ? ((+o.huong_gio % 360) + 360) % 360 : null;
    const tChay = {}, tuNguon = {}, kcLan = {};
    ds.forEach(th => {
      if (th.dang_chay) {
        tChay[th.id] = Math.max(0, +th.t_bat_chay || 0);
        tuNguon[th.id] = null;
      } else {
        tChay[th.id] = Infinity;
      }
    });
    const daXet = new Set();
    for (let iter = 0; iter < ds.length; iter++) {
      let u = null, best = Infinity;
      ds.forEach(th => { if (!daXet.has(th.id) && tChay[th.id] < best) { best = tChay[th.id]; u = th; } });
      if (!u || !isFinite(best)) break;
      daXet.add(u.id);
      const coU = CHAY_LAN_THUYEN_HANG.he_so_co[u.co] || 1.0;
      ds.forEach(v => {
        if (v.id === u.id || daXet.has(v.id)) return;
        if (v.dang_lam_mat) return; // Có lăng / xuồng phun làm mát trực tiếp -> chặn cháy lan!
        const d = kc([u.lat, u.lng], [v.lat, v.lng]);
        if (d > CHAY_LAN_THUYEN_HANG.tam_lan_max_m) return;
        let kGio = 1.0;
        if (hGio != null && d > 0.1) {
          const gUV = _gocAtoB([u.lat, u.lng], [v.lat, v.lng]);
          const lech = Math.abs(((gUV - hGio + 540) % 360) - 180); // 0° = xuôi gió hoàn toàn, 180° = ngược gió
          const f = lech / 180;
          kGio = CHAY_LAN_THUYEN_HANG.he_so_gio_xuoi + (CHAY_LAN_THUYEN_HANG.he_so_gio_nguoc - CHAY_LAN_THUYEN_HANG.he_so_gio_xuoi) * f;
        }
        const dt = CHAY_LAN_THUYEN_HANG.t_lan_goc_phut * (Math.max(1.5, d) / CHAY_LAN_THUYEN_HANG.d_chuan_m) * coU * kGio;
        const tMoi = Math.round((best + dt) * 10) / 10;
        if (tMoi < tChay[v.id]) {
          tChay[v.id] = tMoi;
          tuNguon[v.id] = u.id;
          kcLan[v.id] = Math.round(d * 10) / 10;
        }
      });
    }
    const su_kien = ds.filter(th => isFinite(tChay[th.id]) && tuNguon[th.id] != null)
      .map(th => ({ id: th.id, ten: th.ten || ("Thuyền " + th.id), tu_id: tuNguon[th.id], t_phut: tChay[th.id], d_m: kcLan[th.id] }))
      .sort((a, b) => a.t_phut - b.t_phut);
    return { t_chay: tChay, tu_nguon: tuNguon, kc_lan: kcLan, su_kien };
  }

  // 0419w: Vòi nổi kéo từ xe trên bờ ra xuồng/ca nô (hose-to-boat)
  const VOI_XUONG_HANG = {
    kc_phao_m: 3.5,          // khoảng cách kẹp phao đỡ vòi nổi — tham chiếu kỹ thuật marine firefighting 10–15 ft / 3–4,5 m
    he_so_chung_dong: 1.15,  // cộng 15% độ chùng trên đoạn nổi khi có dòng chảy > 0 — giả định
    v_keo_voi_nuoc_ms: 2.0,  // tốc độ xuồng kéo đường vòi nổi — giả định
    t_kep_phao_phut: 0.5,    // thời gian kẹp phao đỡ vòi tại mép bờ — giả định
    nguon: "Tham chiếu NFPA 303 / NFPA 1925 & kỹ thuật hose flotation collars (phao đỡ mỗi 3–4,5 m); hệ số chùng +15%, tốc độ kéo vòi 2,0 m/s và thời gian kẹp phao 0,5 phút là giả định.",
  };
  function tinhVoiRaXuong(o) {
    const L_bo = Math.max(0, o && _soHopLe(o.L_bo_m) ? +o.L_bo_m : 0);
    const L_nuoc = Math.max(0, o && _soHopLe(o.L_nuoc_m) ? +o.L_nuoc_m : 0);
    const vDong = o && _soHopLe(o.v_dong_ms) ? +o.v_dong_ms : 0;
    const coDong = vDong > 0;
    const L_nuoc_thuc_m = Math.round(L_nuoc * (coDong ? VOI_XUONG_HANG.he_so_chung_dong : 1.0) * 10) / 10;
    const L_tong_m = Math.round((L_bo + L_nuoc_thuc_m) * 10) / 10;
    const so_phao = L_nuoc_thuc_m > 0 ? Math.max(1, Math.floor(L_nuoc_thuc_m / VOI_XUONG_HANG.kc_phao_m)) : 0;
    const t_keo_nuoc_phut = L_nuoc_thuc_m > 0
      ? Math.round((VOI_XUONG_HANG.t_kep_phao_phut + L_nuoc_thuc_m / VOI_XUONG_HANG.v_keo_voi_nuoc_ms / 60) * 100) / 100
      : 0;
    const canh_bao_phan_luc = "Phản lực lăng áp lực cao dễ làm nghiêng/trôi xuồng nhỏ — cần buộc neo hoặc ưu tiên lăng B áp lực vừa phải (giả định).";
    return { L_bo_m: L_bo, L_nuoc_thuc_m, L_tong_m, so_phao, t_keo_nuoc_phut, canh_bao_phan_luc };
  }

  // 0422a (Đợt 1): Core tính toán Cháy vùng / Cháy rừng (đa giác lan bất đẳng hướng theo gió, diện tích chữa cháy theo chu vi S_t = P * h_t, đường băng cản lửa).
  // Nguồn: Справочник РТП МЧС (h_t = 5 m lăng cầm tay / 10 m lăng giá; cháy dưới tán <0,5 m/ph ổn định, 1-5 m/ph chạy nhanh, I=0,10-0,15 l/(s·m²); cháy tán 5-25 m/ph, I≈1,0);
  // TCVN 12829-1:2020 & NĐ 156/2018 (băng trắng phụ 5-12 m, băng chính 8-20 m). Hệ số gió theo hướng & định mức phát dọn đường băng là GIẢ ĐỊNH.
  const CHAY_VUNG_LOAI = {
    rung_duoi_tan_cham: {
      ten: "Rừng dưới tán (chậm)",
      phu: "thảm mục, cháy ngầm (<0,5 m/ph)",
      v_m_phut: 0.4, I: 0.10, h_t: 5, bang_min_m: 5, can_gian_tiep: false,
      nguon: "МЧС (низовой устойчивый <0,5 m/ph, I=0,10-0,15 l/(s·m²), h_t=5 m); TCVN 12829-1:2020 (băng phụ 5-12 m).",
    },
    rung_duoi_tan_nhanh: {
      ten: "Rừng dưới tán (nhanh)",
      phu: "cỏ khô, thực bì có gió (1-5 m/ph)",
      v_m_phut: 2.5, I: 0.15, h_t: 5, bang_min_m: 8, can_gian_tiep: false,
      nguon: "МЧС (низовой беглый 1-5 m/ph, I=0,10-0,15 l/(s·m²), h_t=5 m); TCVN 12829-1:2020 (băng chính 8-20 m).",
    },
    rung_tan: {
      ten: "Cháy tán rừng",
      phu: "lửa leo ngọn cây (5-25 m/ph)",
      v_m_phut: 12.0, I: 1.0, h_t: 10, bang_min_m: 15, can_gian_tiep: true,
      nguon: "МЧС (верховой устойчивый 5-25 m/ph, I≈1,0 l/(s·m²), h_t=10 m); ngưỡng băng cản 15 m là giả định trong dải băng chính 8-20 m TCVN 12829-1:2020.",
    },
    bai_rong: {
      ten: "Bãi / khu diện rộng",
      phu: "bãi gỗ, phế liệu, kho lộ thiên",
      v_m_phut: 1.0, I: 0.15, h_t: 5, bang_min_m: 6, can_gian_tiep: false,
      nguon: "Tốc độ gỗ khô ~0,8-1,0 m/ph; I=0,15 l/(s·m²) và bề rộng ngăn cháy 6 m là giả định.",
    },
  };
  const CHAY_VUNG_HANG = {
    he_so_gio_dau_moi_ms: 0.18, // mỗi +1 m/s gió tăng 18% tốc độ lan mặt lửa xuôi gió — giả định
    giam_suon_max: 0.35,        // ngang gió chậm hơn tối đa 35% khi gió >= 5 m/s — giả định
    giam_duoi_them_max: 0.30,   // ngược gió chậm thêm 30% (tổng 65%, còn 0,35x) khi gió >= 5 m/s — giả định
    v_gio_bao_hoa_ms: 5.0,      // mốc tốc độ gió để đạt dị hướng đầy đủ — giả định
    dinh_muc_bang_m_nguoi_gio: 15, // định mức phát dọn đường băng thủ công (m/người/giờ) — giả định
    tam_chan_lang_m: 15,        // phạm vi 1 đầu lăng phun chặn lan dọc mặt lửa — giả định
    tam_chan_nguoi_m: 10,       // phạm vi 1 tổ người dập rừng chặn lan dọc mặt lửa — giả định
    nguon: "Hệ số dị hướng theo gió, phạm vi chặn của lăng/người (15 m / 10 m) & định mức phát dọn 15 m/người/giờ là giả định (chưa có nguồn quy chuẩn cố định).",
  };
  function _heSoHuongGio(gocPhapTuyenDeg, huongGioDeg, vGioMs) {
    const vg = Math.max(0, _soHopLe(vGioMs) ? +vGioMs : 0);
    if (vg <= 1e-6 || !_soHopLe(huongGioDeg)) return 1.0;
    const w = Math.min(1, vg / CHAY_VUNG_HANG.v_gio_bao_hoa_ms);
    const lech = ((gocPhapTuyenDeg - (+huongGioDeg) + 540) % 360) - 180;
    const c = Math.cos(lech * Math.PI / 180);
    if (c >= 0) return 1 + c * (CHAY_VUNG_HANG.he_so_gio_dau_moi_ms * vg) - (1 - c) * (CHAY_VUNG_HANG.giam_suon_max * w);
    return (1 - CHAY_VUNG_HANG.giam_suon_max * w) + c * (CHAY_VUNG_HANG.giam_duoi_them_max * w);
  }
  function _tamGocVung(diem) {
    let sLa = 0, sLo = 0;
    diem.forEach(p => { sLa += p[0]; sLo += p[1]; });
    return [sLa / diem.length, sLo / diem.length];
  }
  function _llSangXY(p, g) {
    const c = Math.cos(g[0] * Math.PI / 180);
    return [(p[1] - g[1]) * 111320 * c, (p[0] - g[0]) * 111320];
  }
  function _xySangLL(xy, g) {
    const c = Math.cos(g[0] * Math.PI / 180) || 1e-6;
    return [g[0] + xy[1] / 111320, g[1] + xy[0] / (111320 * c)];
  }
  function dienTichChuViVung(diem) {
    if (!Array.isArray(diem) || diem.length < 3) return { S: 0, P: 0, tam: null };
    const g = _tamGocVung(diem);
    const pts = diem.map(p => _llSangXY(p, g));
    let s2 = 0, P = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      s2 += a[0] * b[1] - b[0] * a[1];
      P += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    return { S: Math.abs(s2) / 2, P, tam: g };
  }
  function _diemTrongDaGiacXY(pt, poly) {
    let trong = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / ((yj - yi) || 1e-12) + xi)) trong = !trong;
    }
    return trong;
  }
  function _ganDoanXY(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
    const t = l2 > 1e-12 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
    const x = a[0] + t * dx, y = a[1] + t * dy;
    return { xy: [x, y], d: Math.hypot(p[0] - x, p[1] - y) };
  }
  function kcDenMepVung(p, diem) {
    if (!p || !Array.isArray(diem) || diem.length < 3) return { d: Infinity, diem_gan: null, trong: false };
    const g = _tamGocVung(diem);
    const poly = diem.map(q => _llSangXY(q, g));
    const pt = _llSangXY(p, g);
    const trong = _diemTrongDaGiacXY(pt, poly);
    let best = { xy: poly[0], d: Infinity };
    for (let i = 0; i < poly.length; i++) {
      const r = _ganDoanXY(pt, poly[i], poly[(i + 1) % poly.length]);
      if (r.d < best.d) best = r;
    }
    return { d: trong ? 0 : best.d, d_mep: best.d, diem_gan: _xySangLL(best.xy, g), trong };
  }
  function _catDoanXY(a, b, c, d) {
    const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]];
    const rxs = r[0] * s[1] - r[1] * s[0];
    if (Math.abs(rxs) < 1e-12) return null;
    const qmp = [c[0] - a[0], c[1] - a[1]];
    const t = (qmp[0] * s[1] - qmp[1] * s[0]) / rxs;
    const u = (qmp[0] * r[1] - qmp[1] * r[0]) / rxs;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return { t, xy: [a[0] + t * r[0], a[1] + t * r[1]] };
    return null;
  }
  // 0423t: Tổng chiều dài & cắt đoạn polyline [tuM, denM] (mét) để chặn lửa lũy tiến theo tiến độ mở dải
  function _chieuDaiPolylineLL(diemLL) {
    if (!Array.isArray(diemLL) || diemLL.length < 2) return 0;
    let sum = 0;
    for (let i = 0; i < diemLL.length - 1; i++) sum += kc(diemLL[i], diemLL[i + 1]);
    return sum;
  }
  function _catPolylineTheoDoDai(diemLL, tuM, denM) {
    if (!Array.isArray(diemLL) || diemLL.length < 2) return [];
    const Ltot = _chieuDaiPolylineLL(diemLL);
    if (Ltot <= 1e-6) return [];
    const a = Math.max(0, Math.min(Ltot, +tuM || 0));
    const b = Math.max(a, Math.min(Ltot, +denM || 0));
    if (b - a < 1e-3) return [];
    const out = [];
    let acc = 0;
    for (let i = 0; i < diemLL.length - 1; i++) {
      const p0 = diemLL[i], p1 = diemLL[i + 1];
      const seg = kc(p0, p1);
      if (seg <= 1e-9) continue;
      const s0 = acc, s1 = acc + seg;
      if (s1 >= a - 1e-9 && s0 <= b + 1e-9) {
        const f0 = Math.max(0, Math.min(1, (a - s0) / seg));
        const f1 = Math.max(0, Math.min(1, (b - s0) / seg));
        const q0 = [p0[0] + (p1[0] - p0[0]) * f0, p0[1] + (p1[1] - p0[1]) * f0];
        const q1 = [p0[0] + (p1[0] - p0[0]) * f1, p0[1] + (p1[1] - p0[1]) * f1];
        if (!out.length || kc(out[out.length - 1], q0) > 1e-3) out.push(q0);
        if (kc(out[out.length - 1], q1) > 1e-3) out.push(q1);
      }
      acc = s1;
      if (acc >= b - 1e-9) break;
    }
    return out;
  }
  // 0423v: Tính phần bù chưa mở trong [0, Ldb] từ mảng khoảng đã mở [[a, b], ...]
  function _buDoan(segs, Ldb) {
    if (Ldb <= 0.5) return [];
    if (!Array.isArray(segs) || !segs.length) return [[0, Ldb]];
    const sorted = segs.slice().sort((x, y) => x[0] - y[0]);
    const out = [];
    let cur = 0;
    for (let i = 0; i < sorted.length; i++) {
      const a = Math.max(cur, sorted[i][0]);
      const b = Math.min(Ldb, sorted[i][1]);
      if (a - cur > 0.5) out.push([cur, a]);
      if (b > cur) cur = b;
    }
    if (Ldb - cur > 0.5) out.push([cur, Ldb]);
    return out;
  }
  // 0423s: Kiểm tra đa giác vùng cháy đã chạm/cắt/trùm lên tuyến dải ngăn cháy chưa
  function _vungChamDuongBang(polyLL, bang) {
    if (!Array.isArray(polyLL) || polyLL.length < 3 || !bang || !Array.isArray(bang.diem) || bang.diem.length < 2) return false;
    const g = _tamGocVung(polyLL);
    const poly = polyLL.map(p => _llSangXY(p, g));
    const pts = bang.diem.map(p => _llSangXY(p, g));
    const nuaRong = Math.max(1.5, (+bang.rong_m || 10) / 2);
    for (let j = 0; j < pts.length; j++) {
      if (_diemTrongDaGiacXY(pts[j], poly)) return true;
    }
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      for (let j = 0; j < pts.length - 1; j++) {
        if (_catDoanXY(a, b, pts[j], pts[j + 1])) return true;
        if (_ganDoanXY(a, pts[j], pts[j + 1]).d <= nuaRong) return true;
      }
    }
    return false;
  }
  function moRongVungChay(o) {
    const diem = o && Array.isArray(o.diem) ? o.diem : [];
    if (diem.length < 3) return { diem: [], S: 0, P: 0, P_chan: 0, P_chay: 0, ty_le_chan: 0 };
    const L = Math.max(0, _soHopLe(o.L_m) ? +o.L_m : 0);
    const g = _tamGocVung(diem);
    const ptsGoc = diem.map(p => _llSangXY(p, g));
    // Định hướng ngược chiều kim đồng hồ (CCW) để pháp tuyến ngoài = (dy, -dx)
    let s2 = 0;
    for (let i = 0; i < ptsGoc.length; i++) {
      const a = ptsGoc[i], b = ptsGoc[(i + 1) % ptsGoc.length];
      s2 += a[0] * b[1] - b[0] * a[1];
    }
    const ccw = s2 >= 0;
    // 0422k: Chia nhỏ cạnh dài (~12 m/đoạn) và bo tròn các góc lửa khi L > 0 để mặt lửa lan mềm mại & lăng giữa cạnh chặn được đúng đoạn đó
    const pts = [];
    if (L > 0.05) {
      const n0 = ptsGoc.length;
      for (let i = 0; i < n0; i++) {
        const a = ptsGoc[i], b = ptsGoc[(i + 1) % n0];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const buoc = Math.max(1, Math.min(12, Math.ceil(len / 12)));
        for (let j = 0; j < buoc; j++) {
          const f = j / buoc;
          pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
        }
      }
    } else {
      ptsGoc.forEach(p => pts.push(p));
    }
    const bangMin = _soHopLe(o.bang_min_m) ? +o.bang_min_m : 5;
    const dsBang = Array.isArray(o.duong_bang) ? o.duong_bang
      .filter(b => b && Array.isArray(b.diem) && b.diem.length >= 2 && (+b.rong_m || 0) >= bangMin)
      .map(b => ({ pts: b.diem.map(p => _llSangXY(p, g)), nua_rong: (+b.rong_m || 0) / 2 })) : [];
    const dsDiemChan = Array.isArray(o.diem_chan) ? o.diem_chan
      .filter(dc => dc && Array.isArray(dc.p) && (+dc.r_m || 0) > 0)
      .map(dc => ({ xy: _llSangXY(dc.p, g), r: +dc.r_m })) : [];
    const n = pts.length;
    const biChan = new Array(n).fill(false);
    const moiXY = pts.map((p, i) => {
      const prev = pts[(i - 1 + n) % n], next = pts[(i + 1) % n];
      const e1 = [p[0] - prev[0], p[1] - prev[1]], e2 = [next[0] - p[0], next[1] - p[1]];
      const l1 = Math.hypot(e1[0], e1[1]) || 1, l2 = Math.hypot(e2[0], e2[1]) || 1;
      const n1 = ccw ? [e1[1] / l1, -e1[0] / l1] : [-e1[1] / l1, e1[0] / l1];
      const n2 = ccw ? [e2[1] / l2, -e2[0] / l2] : [-e2[1] / l2, e2[0] / l2];
      let nx = n1[0] + n2[0], ny = n1[1] + n2[1];
      const nl = Math.hypot(nx, ny);
      // Chống nhọn góc (miter cap): góc càng nhọn càng bo tròn thay vì vọt xa
      const dot = Math.max(-1, Math.min(1, n1[0] * n2[0] + n1[1] * n2[1]));
      const boGoc = dot < 0.7 ? (0.82 + 0.18 * Math.max(0, dot)) : 1.0;
      if (nl < 1e-6) { nx = n1[0]; ny = n1[1]; } else { nx /= nl; ny /= nl; }
      const gocDeg = (Math.atan2(nx, ny) * 180 / Math.PI + 360) % 360;
      const dLan = L * boGoc * _heSoHuongGio(gocDeg, o.huong_gio, o.v_gio_ms);
      let dich = [p[0] + nx * dLan, p[1] + ny * dLan];
      if (dsDiemChan.length) {
        const trongTamChan = dsDiemChan.some(dc => _ganDoanXY(dc.xy, p, dich).d <= dc.r);
        if (trongTamChan) { dich = p; biChan[i] = true; }
      }
      if (!biChan[i] && dLan > 0 && dsBang.length) {
        let bestT = Infinity, bestXY = null;
        dsBang.forEach(b => {
          for (let j = 0; j < b.pts.length - 1; j++) {
            const cat = _catDoanXY(p, dich, b.pts[j], b.pts[j + 1]);
            if (cat && cat.t < bestT) { bestT = cat.t; bestXY = cat.xy; }
            const gn = _ganDoanXY(dich, b.pts[j], b.pts[j + 1]);
            if (gn.d <= b.nua_rong && bestT > 0.999) { bestT = 0.999; bestXY = p; }
          }
        });
        if (bestXY) { dich = bestXY; biChan[i] = true; }
      }
      return dich;
    });
    const diemMoi = moiXY.map(xy => _xySangLL(xy, g));
    let sM2 = 0, P = 0, P_chan = 0;
    for (let i = 0; i < n; i++) {
      const a = moiXY[i], b = moiXY[(i + 1) % n];
      sM2 += a[0] * b[1] - b[0] * a[1];
      const dEdge = Math.hypot(b[0] - a[0], b[1] - a[1]);
      P += dEdge;
      if (biChan[i] && biChan[(i + 1) % n]) P_chan += dEdge;
      else if (biChan[i] || biChan[(i + 1) % n]) P_chan += dEdge * 0.5;
    }
    const P_chay = Math.max(0, P - P_chan);
    return { diem: diemMoi, bi_chan: biChan, S: Math.abs(sM2) / 2, P, P_chan, P_chay, ty_le_chan: P > 0 ? P_chan / P : 0 };
  }
  function tinhChayVung(o) {
    const loaiKey = (o && o.loai && CHAY_VUNG_LOAI[o.loai]) ? o.loai : "rung_duoi_tan_nhanh";
    const cfg = CHAY_VUNG_LOAI[loaiKey];
    const ht = _soHopLe(o && o.h_t) && +o.h_t > 0 ? +o.h_t : cfg.h_t;
    const I = _soHopLe(o && o.I) && +o.I > 0 ? +o.I : cfg.I;
    const mr = moRongVungChay({
      diem: o && o.diem,
      L_m: o && o.L_m,
      huong_gio: o && o.huong_gio,
      v_gio_ms: o && o.v_gio_ms,
      duong_bang: o && o.duong_bang,
      bang_min_m: _soHopLe(o && o.bang_min_m) ? +o.bang_min_m : cfg.bang_min_m,
    });
    const St = Math.min(mr.S, mr.P_chay * ht);
    const Q_can = St * I;
    return Object.assign(mr, {
      loai: loaiKey,
      S_ha: mr.S / 10000,
      h_t: ht,
      I,
      St,
      Q_can,
      so_lang_B: Q_can > 0 ? Math.ceil(Q_can / 3.7) : 0,
      so_lang_A: Q_can > 0 ? Math.ceil(Q_can / 7.4) : 0,
      can_gian_tiep: !!cfg.can_gian_tiep,
      nguoi_gio_bang: mr.P_chay > 0 ? Math.round((mr.P_chay / CHAY_VUNG_HANG.dinh_muc_bang_m_nguoi_gio) * 10) / 10 : 0,
    });
  }

  const API = { TAC_DUNG_TB, tinhHieuQuaCuuNanTB, XUONG_THONG_SO, XUONG_HANG, tocDoXuongMs, CUU_NUOC_HANG, LOAI_NN_NUOC, CACH_CUU_NUOC, goiYCachCuuNuoc, viTriTroi, tinhBuDong, canhBaoAnToanNuoc, CHAY_THUYEN_CO, CHAY_THUYEN_HANG, canhBaoChayLanThuyen, CHAY_LAN_THUYEN_HANG, tinhChayLanThuyen, VOI_XUONG_HANG, tinhVoiRaXuong, CHAY_VUNG_LOAI, CHAY_VUNG_HANG, dienTichChuViVung, kcDenMepVung, moRongVungChay, tinhChayVung, noiSuy, luuLuongLang, banKinhTia, soCuon, giaiTuyen, apBomCan, giaiChacBa, apBomCanChacBa,
    cuLyTiepSuc, soXeTiepSuc, soXeChoNuoc, kc, beRongDuong, xeQua, doThiDuong, nutGanNhat, dijkstra, xeToiDau, duongXe, quangChay, dienTichChay, dienTichDap, moPhong };
  if (typeof module !== "undefined") module.exports = API; else g.TinhToan = API;
})(typeof window !== "undefined" ? window : globalThis);
