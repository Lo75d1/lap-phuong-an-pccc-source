// Module tách từ app.js: Xe hỗ trợ, xe bồn (lichXeBon), bình chữa cháy (lichBinh), kho & thiết bị hiện trường.
(function (g) {
  "use strict";
  g.AppModules = g.AppModules || {};
  g.AppModules.taoThietBi = function (ctx) {
    const {
      T, N, DD, V_DI, TAC_DUNG_TB, VAT_CAN, T_DON, T_THAO_CAT, VIEC, KC_NOI_TRU, lopVe,
      fmt, esc, GD, anh, dauThe, icon, gan, dangChon, hinhTinh, vongCanhBao, khopNoi, veVoiChay,
      diem, kc, dai, huong, diemDoc, doanCon, duongBo, duongQuaCong, duongVoiNeXe, luoiDi,
      nhaChuaDiem, hongBom, dsDam, damGan, damCuaViecCS, huongLua, banKinhVungChay, mauXe, tDapTat, tSanSangTB,
      catNguon, viTriTheoDuong, tuNoiTru, kiemVaDayChoDoXe, bayXe, doi,
      dsViecCanXuLy, tenNganXeViec, xeLamDuocViec, nhomTrangBiDayDu, laXeBon, dichXeThang,
      lichCuuNan, viTriCuuNan, raCuuNan, tXongCuuNan, apMocVaChongChong,
      daiGioKipMini, dsXP, chon
    } = ctx;

  // 0427s33 (SUA-33): Tự chọn xe mang cho máy bơm nổi thả thẳng chưa gán xe/kho:
  // Ưu tiên 1: xe gần nhất có trang bị may_bom_noi (vd xe_tram_bom hoặc xe có trang_bi.may_bom_noi > 0);
  // Ưu tiên 2: không có xe nào có trang bị may_bom_noi -> chọn xe chữa cháy hoặc bơm khiêng tay (S.xe) gần nhất.
  function xeTuGanChoBomNoi(t) {
    if (!t || t.ma !== "may_bom_noi") return null;
    const p = [t.lat, t.lng];
    const coTB = [];
    (ctx.S.thiet_bi || []).filter(v => v.nhom === "xe" && v.lat != null).forEach(v => {
      const hasDefault = (TRANG_BI_XE_HT[v.ma] || []).some(([ma, sl]) => ma === "may_bom_noi" && sl > 0);
      const hasCustom = v.trang_bi && +v.trang_bi.may_bom_noi > 0;
      if (hasDefault || hasCustom) coTB.push({ loai: "xe_ht", x: v, d: kc(p, [v.lat, v.lng]) });
    });
    (ctx.S.xe || []).filter(v => v.lat != null).forEach(v => {
      if (v.trang_bi && +v.trang_bi.may_bom_noi > 0) coTB.push({ loai: "xe", x: v, d: kc(p, [v.lat, v.lng]) });
    });
    if (coTB.length) {
      coTB.sort((a, b) => a.d - b.d);
      return { nguon: coTB[0].loai, x: coTB[0].x, lyDo: "co_trang_bi" };
    }
    const dsCC = (ctx.S.xe || []).filter(v => v.lat != null).map(v => ({ nguon: "xe", x: v, d: kc(p, [v.lat, v.lng]) }));
    if (dsCC.length) {
      dsCC.sort((a, b) => a.d - b.d);
      return { nguon: "xe", x: dsCC[0].x, lyDo: "gan_nhat_cc_kt" };
    }
    return null;
  }

  function lichMangThietBi(t) {
    if (!t) return null;
    // 0427s33: Máy bơm nổi đi kèm xuồng -> mũi tên & lịch mang theo xuồng chở ra chỗ đặt
    if (t.ma === "may_bom_noi" && t.di_kem_xuong != null) {
      const xu = (ctx.S.thiet_bi || []).find(q => q.id === t.di_kem_xuong && ctx.laXuong && ctx.laXuong(q));
      if (!xu) return null;
      const lb = lichThaBomNoi(xu);
      if (lb) {
        const pSrc = (lb.lk && lb.lk.pSrc) ? lb.lk.pSrc : lb.pBo;
        const duong = (pSrc && kc(pSrc, lb.pBo) > 1.5) ? [pSrc, lb.pBo, lb.pBom] : [lb.pBo, lb.pBom];
        return { nguon: "xuong", xu, x: xu, lk: lb.lk, lb, tu: pSrc || [xu.lat, xu.lng], duong, d: dai(duong), t0: lb.lk.tRoiXe, t1: lb.tThaXong };
      }
      const duongTam = [[xu.lat, xu.lng], [t.lat, t.lng]];
      return { nguon: "xuong", xu, x: xu, chua_co_kip: true, tu: [xu.lat, xu.lng], duong: duongTam, d: dai(duongTam), t0: Infinity, t1: Infinity };
    }
    if (t.xe != null) {
      const x = ctx.S.xe.find(v => v.id === t.xe);
      const tbXe = !x ? (ctx.S.thiet_bi || []).find(v => v.id === t.xe && v.nhom === "xe") : null;
      const goc = x || tbXe; if (!goc) return null;
      const duong = DD ? (duongQuaCong([goc.lat, goc.lng], [t.lat, t.lng]) || [[goc.lat, goc.lng], [t.lat, t.lng]]) : [[goc.lat, goc.lng], [t.lat, t.lng]];
      const d = dai(duong), t0 = (+goc.t_den || 0) + 0.3, t1 = t0 + d / V_DI / 60;
      return { nguon: x ? "xe" : "xe_ht", x: goc, tu: [goc.lat, goc.lng], duong, d, t0, t1 };
    }
    if (t.kho != null) {
      const k = (ctx.S.kho || []).find(v => v.id === t.kho); if (!k) return null;
      const duong = DD ? (duongQuaCong([k.lat, k.lng], [t.lat, t.lng]) || [[k.lat, k.lng], [t.lat, t.lng]]) : [[k.lat, k.lng], [t.lat, t.lng]];
      const d = dai(duong), t0 = 1.0, t1 = t0 + d / V_DI / 60; // lấy từ kho hiện trường từ phút 1 (giả định)
      return { nguon: "kho", k, tu: [k.lat, k.lng], duong, d, t0, t1 };
    }
    // 0427s33: Bơm nổi thả thẳng chưa gán xe/kho -> tự gán xe gần nhất có may_bom_noi, không thì xe CC / bơm khiêng tay gần nhất
    // 0427cl20 (ní: "chưa giao việc đã nối mũi tên"): thẻ ghi "Tại chỗ" thì bơm có sẵn tại chỗ, không tự gán xe mang tới (chỉ còn khi bật cờ cũ tu_gan_mang).
    if (t.ma === "may_bom_noi" && t.tu_gan_mang) {
      const chon = xeTuGanChoBomNoi(t);
      if (!chon || !chon.x) return null;
      const goc = chon.x;
      const duong = DD ? (duongQuaCong([goc.lat, goc.lng], [t.lat, t.lng]) || [[goc.lat, goc.lng], [t.lat, t.lng]]) : [[goc.lat, goc.lng], [t.lat, t.lng]];
      const d = dai(duong), t0 = (+goc.t_den || 0) + 0.3, t1 = t0 + d / V_DI / 60;
      return { nguon: chon.nguon, x: goc, tu: [goc.lat, goc.lng], duong, d, t0, t1, tu_gan: true, lyDo: chon.lyDo };
    }
    return null;
  }

  // 0427s33 (SUA-33): Lịch người tới vận hành máy bơm nổi (từ nguoi_bom_tu, hoặc kíp xuồng di_kem_xuong / cap_xuong_id).
  // Không có ai được cử -> coNguoi: false -> bơm KHÔNG chạy.
  function lichNguoiBomNoi(t) {
    if (!t || t.ma !== "may_bom_noi") return null;
    const cfg = TAC_DUNG_TB[t.ma];
    const tTrien = cfg ? (+cfg.t_trien_khai || 0) : 0;
    const lMang = lichMangThietBi(t);
    // 1. Xuồng mang bơm nổi (di_kem_xuong) có kíp chiến sĩ
    if (t.di_kem_xuong != null) {
      const xu = (ctx.S.thiet_bi || []).find(q => q.id === t.di_kem_xuong && ctx.laXuong && ctx.laXuong(q));
      const lb = xu ? lichThaBomNoi(xu) : null;
      if (lb) {
        return { coNguoi: true, laXuong: true, xu, lb, t0: lb.lk.tRoiXe, tToi: lb.tThaXong, tSanSang: lb.tThaXong + tTrien };
      }
      return { coNguoi: false, laXuong: true, xu };
    }
    // 2. Bơm nổi cấp vòi ra xuồng (cap_xuong_id) và xuồng có kíp
    if (t.cap_xuong_id != null) {
      const xu = (ctx.S.thiet_bi || []).find(q => q.id === t.cap_xuong_id && ctx.laXuong && ctx.laXuong(q));
      const lk = xu ? lichKipXuong(xu) : null;
      if (lk) {
        const tToi = Math.max(lMang && isFinite(lMang.t1) ? lMang.t1 : 0, lk.tLenXuong);
        return { coNguoi: true, laXuong: true, xu, lk, t0: lk.tRoiXe, tToi, tSanSang: tToi + tTrien };
      }
    }
    // 3. Đơn vị cử người vận hành (nguoi_bom_tu: { loai: "xe" | "tb", id })
    if (t.nguoi_bom_tu && t.nguoi_bom_tu.id != null) {
      const nb = t.nguoi_bom_tu;
      const src = nb.loai === "xe"
        ? (ctx.S.xe || []).find(v => String(v.id) === String(nb.id))
        : (ctx.S.thiet_bi || []).find(v => String(v.id) === String(nb.id));
      if (src && src.lat != null) {
        // Nếu bơm nằm trên mặt nước thì người đi bộ tới sát mép bờ gần bơm để thả & vận hành
        const pBom = [t.lat, t.lng];
        const pDung = (typeof ctx.epLenBo === "function") ? ctx.epLenBo(pBom, [src.lat, src.lng]).p : pBom;
        const duong = DD ? (duongQuaCong([src.lat, src.lng], pDung) || [[src.lat, src.lng], pDung]) : [[src.lat, src.lng], pDung];
        const d = dai(duong), t0 = (+src.t_den || 0) + 0.3;
        const tDi = t0 + d / V_DI / 60;
        const tToi = Math.max(lMang && isFinite(lMang.t1) ? lMang.t1 : 0, tDi);
        return { coNguoi: true, laXuong: false, loai: nb.loai, id: src.id, src, pDung, duong, d, t0, tDi, tToi, tSanSang: tToi + tTrien };
      }
    }
    return { coNguoi: false };
  }
  // 0417j: phút xe chữa cháy đầu tiên thật sự phun (PCCC cơ sở bàn giao) — tách ra từ apNguoiXeKhacVaKho để lịch cơ sở dùng chung
  function tXeDauCS() {
    const xeChuaChayDs = ctx.S.xe.filter(x => !mauXe(x.mau).khieng_tay && (ctx.S.tuyen.some(tu => tu.xe === x.id) || (ctx.S.viec_giao || []).some(g => g.loai_xe === "xe" && g.xe_id === x.id && g.loai_viec === "chay")));
    const dsXeTinhCS = xeChuaChayDs.length ? xeChuaChayDs : ctx.S.xe.filter(x => !mauXe(x.mau).khieng_tay);
    return dsXeTinhCS.length ? Math.min(...dsXeTinhCS.map(x => {
      const tuCuaXe = (ctx.KQ && ctx.KQ.tuyen ? ctx.KQ.tuyen : []).filter(kt => kt.goc && kt.goc.xe === x.id);
      const tPhunXe = tuCuaXe.length ? Math.min(...tuCuaXe.map(kt => +kt.t_phun || (+x.t_den || 0) + 1.0)) : ((+x.t_den || 0) + 0.8);
      return Math.max((+x.t_den || 0) + 0.5, tPhunXe);
    })) : 10;
  }
  const laBinhCC = t => !!t && (t.ma === "binh_bot" || t.ma === "binh_co2") && (t.nhom || "thiet_bi") === "thiet_bi";
  // 0417j: tính đường ở 1 phút cố định (duongBo / banKinhVungChay đọc ctx.S.t) để lịch cơ sở không đổi theo thanh thời gian
  function voiPhut(t, fn) { const t0 = ctx.S.t; ctx.S.t = t; try { return fn(); } finally { ctx.S.t = t0; } }
  // 0417j: lịch 1 việc của PCCC cơ sở (thời điểm + hình học), THUẦN — không phụ thuộc ctx.S.t đang xem. Công thức giữ nguyên bản SUA-21,
  // riêng việc "binh": tới chỗ phun -> rút chốt (TAC_DUNG_TB.t_trien_khai) -> phun đúng t_phun_s rồi HẾT bình (không phun tới lúc xe tới nữa).
  // Món không còn (bị xóa) -> tXong = Infinity: người đứng "chờ giao việc", việc sau không bắt đầu (như bản cũ xong=false).
  function lichViecCS(v0, pBatDau, tBatDau, csCtx) {
    const r = { v0, pBatDau, tBatDau, tXong: tBatDau, pKet: pBatDau };
    if (!v0) { r.rong = true; return r; }
    return voiPhut(tBatDau, () => {
      const { dsD, F0, rCS0, tXongHongVT, tXeDau } = csCtx;
      const F = v0.loai === "chay" ? (() => { const d = dsD.find(q => (q.k === 0 ? 0 : q.id) === v0.id) || dsD[0]; return d ? [d.lat, d.lng] : F0; })() : F0;
      r.F = F; r.tXong = Infinity;
      if ((v0.loai === "hong_vt" || v0.loai === "tru") && F) {
        const tb = (ctx.S.thiet_bi || []).find(t => t.id === v0.id); if (!tb) return r;
        const pTu = [tb.lat, tb.lng];
        const dMuc = damCuaViecCS(v0, pTu), Fm = dMuc ? [dMuc.lat, dMuc.lng] : F;
        const rM = Math.max(5.5, (dMuc ? banKinhVungChay(dMuc, 1) : 3) + 1.5);
        const pLang = diem(Fm[0], Fm[1], rM, huong(Fm, pTu));
        const dToiTu = DD ? (duongBo(pBatDau, pTu) || [pBatDau, pTu]) : [pBatDau, pTu];
        const dVoi = DD ? (duongBo(pTu, pLang) || [pTu, pLang]) : [pTu, pLang];
        const t1 = tBatDau + 0.1 + dai(dToiTu) / 2.2 / 60, t2 = t1 + Math.max(0.2, dai(dVoi) / 2.2 / 60);
        return Object.assign(r, { F: Fm, dam: dMuc ? dMuc.k : 0, tb, pTu, pLang, dToiTu, dVoi, t1, t2, tXong: tXongHongVT, pKet: pLang });
      }
      if (v0.loai === "binh" && F) {
        const tb = (ctx.S.thiet_bi || []).find(t => String(t.id) === String(v0.id)); if (!tb) return r;
        const cfg = TAC_DUNG_TB[tb.ma] || {};
        const pB = [tb.lat, tb.lng];
        const dMuc = damCuaViecCS(v0, pB), Fm = dMuc ? [dMuc.lat, dMuc.lng] : F;
        const rM = Math.max(4.5, (dMuc ? banKinhVungChay(dMuc, 1) : 3) + 1.5);
        const pPhun = diem(Fm[0], Fm[1], rM, huong(Fm, pB));
        const d1 = DD ? (duongBo(pBatDau, pB) || [pBatDau, pB]) : [pBatDau, pB], d2 = DD ? (duongBo(pB, pPhun) || [pB, pPhun]) : [pB, pPhun];
        // bình lấy từ xe/kho mà cơ sở được giao cầm: phải chờ chiến sĩ mang tới chỗ đặt mới cầm được
        const lM = (tb.xe != null || tb.kho != null) ? lichMangThietBi(tb) : null;
        const t1 = Math.max(tBatDau + 0.05 + dai(d1) / 2.2 / 60, lM ? lM.t1 : 0), t2 = t1 + dai(d2) / 2.2 / 60;
        const tPhun = t2 + (+cfg.t_trien_khai || 0), tHet = tPhun + (+cfg.t_phun_s || 15) / 60;
        return Object.assign(r, { F: Fm, dam: dMuc ? dMuc.k : 0, tb, pB, pPhun, d1, d2, t1, t2, tPhun, tHet, tXong: tHet, pKet: pPhun });
      }
      if (v0.loai === "cau_dao") {
        const cd = (ctx.S.cau_dao || []).find(c => c.id === v0.id); if (!cd) return r;
        const pCD = [cd.lat, cd.lng], d1 = DD ? (duongBo(pBatDau, pCD) || [pBatDau, pCD]) : [pBatDau, pCD], t1 = tBatDau + 0.1 + dai(d1) / 2.2 / 60, t2 = t1 + 0.35;
        return Object.assign(r, { cd, pCD, d1, t1, t2, tXong: t2, pKet: pCD });
      }
      if (v0.loai === "nan_nhan") {
        const nn = (ctx.S.cuu_nan || []).find(c => c.id === v0.id); if (!nn) return r;
        const pN = [nn.lat, nn.lng], d1 = DD ? (duongBo(pBatDau, pN) || [pBatDau, pN]) : [pBatDau, pN], t1 = tBatDau + 0.1 + dai(d1) / 2.0 / 60, t2 = t1 + 0.5;
        return Object.assign(r, { nn, pN, d1, t1, t2, tXong: t2, pKet: pN });
      }
      if (v0.loai === "chay" && F) {
        const pPhun = diem(F[0], F[1], rCS0, huong(F, pBatDau)), d1 = DD ? (duongBo(pBatDau, pPhun) || [pBatDau, pPhun]) : [pBatDau, pPhun], t1 = tBatDau + 0.15 + dai(d1) / 2.2 / 60;
        return Object.assign(r, { pPhun, d1, t1, tXong: Math.max(t1 + 0.5, tXeDau), pKet: pPhun });
      }
      return r;
    });
  }
  // 0417j: chuỗi việc của 1 người PCCC cơ sở (n.so người): ra[k] = danh sách bước của người thứ k.
  // n.so > 1 và nhiều việc: người k làm việc k % số việc (song song); còn lại cả tổ làm nối đuôi cùng 1 chuỗi (người k > 0 đi kèm).
  function chuoiViecCS(n) {
    if (!n || n.loai !== "co_so") return null;
    const dsD = dsDam(), F0 = dsD[0] ? [dsD[0].lat, dsD[0].lng] : (ctx.S.chay ? [ctx.S.chay.lat, ctx.S.chay.lng] : null);
    const csCtx = {
      dsD, F0, pGoc: [n.lat, n.lng], dsVCS: Array.isArray(n.viec_cs) ? n.viec_cs : [],
      tXongHongVT: (ctx.KQ && ctx.KQ.mp && ctx.KQ.mp.tKC != null) ? (ctx.KQ.mp.tKC + 1.5) : 60,
      rCS0: F0 ? Math.max(4.5, (dsD[0] ? banKinhVungChay(dsD[0], 1) : 3) + 1.5) : 8,
      tLua0: ctx.MOC_DAU_KB.t_lua_s / 60, tPhatHien: (ctx.MOC_DAU_KB.t_lua_s + ctx.MOC_DAU_KB.t_phat_hien_s) / 60, tXeDau: tXeDauCS(),
    };
    const soNguoi = Math.max(1, +n.so || 1), ds = csCtx.dsVCS, ra = [];
    for (let k = 0; k < soNguoi; k++) {
      if (soNguoi > 1 && ds.length > 1) { ra.push([lichViecCS(ds[k % ds.length], csCtx.pGoc, csCtx.tPhatHien, csCtx)]); continue; }
      if (k > 0) { ra.push(ra[0]); continue; }
      const arr = []; let p = csCtx.pGoc, t = csCtx.tPhatHien;
      if (!ds.length) arr.push(lichViecCS(null, p, t, csCtx));
      for (let j = 0; j < ds.length; j++) { const l = lichViecCS(ds[j], p, t, csCtx); arr.push(l); if (!isFinite(l.tXong)) break; p = l.pKet; t = l.tXong; }
      ra.push(arr);
    }
    return { ctx: csCtx, soNguoi, ra };
  }
  // 0417j: LỊCH BÌNH CHỮA CHÁY DÙNG CHUNG (pa.binh cho moPhong, dải giờ CapCut, vị trí người phun, ẩn hình bình). Trả null = không ai cầm.
  //  - PCCC cơ sở được giao (viec_cs loai "binh"): người chạy tới bình (tCam) -> mang tới chỗ phun (tToi) -> rút chốt -> phun (tPhun..tHet).
  //    Người cầm = người đầu tiên (k nhỏ nhất) có việc đó; dam = đám cháy 1 (cơ sở luôn phun vào đám đầu, như chayMotViecCS).
  //  - Bình chiến sĩ mang từ xe / kho (không ai ở cơ sở được giao): cách đơn giản, nhất quán — người mang tới đúng chỗ đặt (lichMangThietBi),
  //    nếu chỗ đặt cách tâm đám cháy gần nhất <= tầm phun + bán kính đám còn dập được (tam_m + L_max_m, giả định) thì đứng đó rút chốt rồi phun;
  //    xa hơn thì chỉ đặt sẵn (phun = false): KHÔNG đưa vào pa.binh, không có dòng "phun dập".
  //  - Bình đặt tại chỗ ở bước 2 mà không ai được giao: null -> không tính dập, bình nằm yên trên bản đồ.
  //  Phun xong (ctx.S.t >= tHet) bình rỗng: ẩn hẳn (không hiện lại ở chỗ đặt ban đầu).
  function lichBinh(tb) {
    if (!laBinhCC(tb)) return null;
    const cfg = TAC_DUNG_TB[tb.ma]; if (!cfg) return null;
    const ll = ctx.thietBiLe.lich(tb);
    if (ll) {
      if (ll.loi || !ll.dich) return null;
      const dam = dsDam().find(d => String(d.k === 0 ? 0 : d.id) === String(ll.dich.id));
      if (!dam) return null;
      return { tb, nguon: "thiet_bi_le", tCam: ll.tCam, tToi: ll.tToi, tPhun: ll.tSS, tHet: ll.tHet, pPhun: ll.den, dam: dam.k, phun: true };
    }
    for (const n of (ctx.S.nguoi || [])) {
      if (n.loai !== "co_so" || !Array.isArray(n.viec_cs) || !n.viec_cs.some(v => v.loai === "binh" && String(v.id) === String(tb.id))) continue;
      const ch = chuoiViecCS(n); if (!ch) continue;
      for (let k = 0; k < ch.ra.length; k++) {
        const st = ch.ra[k].find(s => s.v0 && s.v0.loai === "binh" && s.tb === tb);
        if (st && isFinite(st.tPhun)) return { tb, nguon: "co_so", n, k, tCam: st.t1, tToi: st.t2, tPhun: st.tPhun, tHet: st.tHet, pPhun: st.pPhun, dam: st.dam != null ? st.dam : 0, phun: true };
      }
    }
    if (tb.xe != null || tb.kho != null) {
      const l = lichMangThietBi(tb); if (!l) return null;
      const kD = damGan([tb.lat, tb.lng]), d0 = dsDam().find(d => d.k === kD);
      const trongTam = !!d0 && kc([tb.lat, tb.lng], [d0.lat, d0.lng]) <= cfg.tam_m + cfg.L_max_m;
      const tPhun = l.t1 + (+cfg.t_trien_khai || 0);
      return { tb, nguon: l.nguon, l, tCam: l.t0, tToi: l.t1, tPhun: trongTam ? tPhun : null, tHet: trongTam ? tPhun + cfg.t_phun_s / 60 : null, pPhun: [tb.lat, tb.lng], dam: kD, phun: trongTam };
    }
    return null;
  }
  // 0417j: bình đang được người cầm hoặc đã phun hết -> không vẽ hình bình trên sàn
  const binhAnTren4 = tb => { const lb = lichBinh(tb); return !!(lb && lb.phun && ctx.S.t >= lb.tCam - 1e-9); };
  function apMangThietBi(canh) {
    (ctx.S.thiet_bi || []).forEach((t, idx) => {
      if (ctx.thietBiLe.viecCua(t)) return;
      const l = lichMangThietBi(t); if (!l || (l.nguon !== "xe" && l.nguon !== "xe_ht")) return;
      // 0417j: bình chữa cháy mang từ xe, chỗ đặt trong tầm phun -> chiến sĩ mang tới đứng lại rút chốt rồi phun (1 tia từ người) tới hết bình
      const lb = laBinhCC(t) ? lichBinh(t) : null, coBinhPhun = !!(lb && lb.phun && lb.nguon !== "co_so");
      const tHetViec = coBinhPhun ? lb.tHet : l.t1;
      if (ctx.S.t < l.t0 || ctx.S.t >= tHetViec) return;
      const f = Math.max(0, Math.min(1, (ctx.S.t - l.t0) / Math.max(1e-6, l.t1 - l.t0)));
      const vtMang = ctx.S.t >= l.t1 ? [t.lat, t.lng] : diemDoc(l.duong, f * l.d);
      const dm = window.HinhVe && HinhVe.DM[t.nhom || "thiet_bi"][t.ma];
      const dangPhunB = coBinhPhun && ctx.S.t >= lb.tPhun;
      const tenMang = ctx.S.t < l.t1 ? "mang " + (dm ? dm.ten : t.ma) : (dangPhunB ? "phun bình chữa cháy dập đám cháy" : "rút chốt bình chữa cháy");
      if (l.nguon === "xe") {
        const kh = ctx.KQ.keHoach && ctx.KQ.keHoach[l.x.id];
        const dsCs = kh ? kh.nguoi.filter(n => /^so_/.test(n.vai)) : [];
        const cs = dsCs.length ? dsCs[(dsCs.length - 1 - (idx % dsCs.length))] : null;
        if (!cs) return;
        const n = canh.nguoi.find(m => m.id === l.x.id * 100 + cs.so);
        if (!n) return;
        n.vi_tri = vtMang;
        n.dang_lam = tenMang;
        if (dangPhunB) n.phun_binh = true;
      } else if (l.nguon === "xe_ht" && (l.xe || l.x)) { // 0417j: lichMangThietBi trả xe gốc ở l.x (l.xe luôn rỗng nên trước đây người mang không hiện)
        const idNg = 270000 + t.id, xG = l.xe || l.x;
        canh.nguoi.push({ id: idNg, xe: 0, ten_xe: tenNganXeViec("tb", xG.id), so: 1, vai: "so_2", vi_tri: vtMang, dang_lam: tenMang, phun_binh: dangPhunB, sang: dangChon("tb", t.id), mo: false });
      }
    });
    // 0427s33 (SUA-33): Chiến sĩ được cử vận hành máy bơm nổi (nguoi_bom_tu) đi bộ từ xe tới chỗ bơm rồi vận hành
    (ctx.S.thiet_bi || []).filter(t => t.ma === "may_bom_noi").forEach((t, idx) => {
      const lb = lichNguoiBomNoi(t);
      if (!lb || !lb.coNguoi || lb.laXuong || !lb.src) return;
      if (ctx.S.t < lb.t0) return;
      const f = Math.max(0, Math.min(1, (ctx.S.t - lb.t0) / Math.max(1e-6, lb.tDi - lb.t0)));
      let vt = ctx.S.t >= lb.tDi ? lb.pDung : diemDoc(lb.duong, f * lb.d);
      // 0427cl16: chế độ kéo vòi lên bờ phun -> triển khai xong thì kéo vòi B về phía lửa, đứng cầm lăng ở đầu vòi
      // 0427cl16b: nhiều lăng (đội hình SUA-34) -> mỗi đầu lăng 1 người cầm, người thứ 2 trở đi lấy thêm số của đơn vị cử
      let dauLang = [], f2 = 0;
      if (t.che_do_bom === "chua_chay_bo" && ctx.langBomNoi && ctx.S.t >= lb.tSanSang) {
        const lg = ctx.langBomNoi(t, lb.tSanSang);
        dauLang = (ctx.dauLangBomNoi ? ctx.dauLangBomNoi(t, ctx.S.t) : []) || [];
        if (!dauLang.length && lg) dauLang = [lg.pLang];
        f2 = lg ? Math.max(0, Math.min(1, (ctx.S.t - lb.tSanSang) / Math.max(1e-6, lg.tRai || 0))) : 1;
        if (dauLang[0]) vt = [lb.pDung[0] + (dauLang[0][0] - lb.pDung[0]) * f2, lb.pDung[1] + (dauLang[0][1] - lb.pDung[1]) * f2];
      }
      const trenNc = !!(ctx.bomNoiTrenNuoc && ctx.bomNoiTrenNuoc(t));
      let lam = "đi tới vận hành máy bơm nổi";
      if (ctx.S.t >= lb.tDi && ctx.S.t < lb.tSanSang) lam = "triển khai máy bơm nổi";
      else if (ctx.S.t >= lb.tSanSang) lam = !trenNc ? "chờ đặt máy bơm nổi xuống nước" : (t.che_do_bom === "chua_chay_bo" ? "vận hành bơm nổi & cầm lăng phun" : "vận hành máy bơm nổi");
      if (lb.loai === "xe") {
        const kh = ctx.KQ.keHoach && ctx.KQ.keHoach[lb.src.id];
        const dsCs = kh ? kh.nguoi.filter(n => /^so_/.test(n.vai)) : [];
        const cs = dsCs.length ? dsCs[Math.max(0, dsCs.length - 1 - (idx % dsCs.length))] : null;
        const n = cs ? canh.nguoi.find(m => m.id === lb.src.id * 100 + cs.so) : null;
        if (n) {
          n.vi_tri = vt;
          n.dang_lam = lam;
          // người cầm các lăng còn lại: số kế tiếp của cùng xe
          dauLang.slice(1).forEach((pL, k) => {
            const csK = dsCs.filter(c => c !== cs)[dsCs.length - 2 - k];
            const nK = csK ? canh.nguoi.find(m => m.id === lb.src.id * 100 + csK.so) : null;
            const vK = [lb.pDung[0] + (pL[0] - lb.pDung[0]) * f2, lb.pDung[1] + (pL[1] - lb.pDung[1]) * f2];
            if (nK) { nK.vi_tri = vK; nK.dang_lam = "cầm lăng bơm nổi"; }
            else canh.nguoi.push({ id: 276000 + t.id * 10 + k, xe: 0, ten_xe: tenNganXeViec(lb.loai, lb.id), so: 2 + k, vai: "so_2", vi_tri: vK, dang_lam: "cầm lăng bơm nổi", sang: dangChon("tb", t.id), mo: false });
          });
          return;
        }
      }
      dauLang.slice(1).forEach((pL, k) => canh.nguoi.push({ id: 276000 + t.id * 10 + k, xe: 0, ten_xe: tenNganXeViec(lb.loai, lb.id), so: 2 + k, vai: "so_2",
        vi_tri: [lb.pDung[0] + (pL[0] - lb.pDung[0]) * f2, lb.pDung[1] + (pL[1] - lb.pDung[1]) * f2], dang_lam: "cầm lăng bơm nổi", sang: dangChon("tb", t.id), mo: false }));
      canh.nguoi.push({
        id: 275000 + t.id, xe: 0,
        ten_xe: tenNganXeViec(lb.loai, lb.id), so: 1, vai: "so_2",
        vi_tri: vt, dang_lam: lam, sang: dangChon("tb", t.id), mo: false
      });
    });
    return apMocVaChongChong(canh);
  }

  // ---------------- Kíp người tự động cho TẤT CẢ các xe khác (giả định) + Kho trang bị hiện trường ----------------
  function kipXeKhacGoc(t) {
    if (!t || t.nhom !== "xe") return [];
    const ma = t.ma;
    if (ma === "xe_thang") return [
      { so: 1, vai: "lai_xe", viec: "vận hành mâm xoay, chân chống", vi_tri_kieu: "canh_xe", goc: 90, cach: 2.2 },
      { so: 2, vai: "chi_huy", viec: "chỉ huy góc vươn xe thang", vi_tri_kieu: "canh_xe", goc: 270, cach: 2.5 },
      { so: 3, vai: "so_1", viec: "trên giỏ thang", vi_tri_kieu: "gio_thang" },
    ];
    if (ma === "xuong_cuu_nan" || ma === "xuong_hoi" || ma === "ca_no") return []; // 0419z: Xuồng tại chỗ mặc định 0 người, phải điều động từ xe chữa cháy / xe hỗ trợ
    if (ma === "xe_cnch") return [
      { so: 1, vai: "chi_huy", viec: "chỉ huy CNCH: trinh sát, đánh giá nguy cơ", vi_tri_kieu: "huong_lua", cach: 6 },
      { so: 2, vai: "lai_xe", viec: "vận hành máy phát, bơm thủy lực, cẩu/tời", vi_tri_kieu: "canh_xe", goc: 90, cach: 2.0 },
      { so: 3, vai: "so_1", viec: "cắt phá: kìm cắt & banh thủy lực mở lối", vi_tri_kieu: "huong_lua", cach: 9 },
      { so: 4, vai: "so_2", viec: "chống đỡ: kích thủy lực, chèn chống cấu kiện", vi_tri_kieu: "huong_lua", cach: 8 },
      { so: 5, vai: "so_3", viec: "cứu nạn: tiếp cận, cố định & đưa nạn nhân", vi_tri_kieu: "huong_lua", cach: 10 },
      { so: 6, vai: "so_4", viec: "bảo đảm: an toàn, khí SCBA, hỗ trợ sơ cứu", vi_tri_kieu: "canh_xe", goc: 270, cach: 3.5 },
    ];
    if (ma === "xe_chi_huy") return [
      { so: 1, vai: "lai_xe", viec: "trực xe thông tin chỉ huy", vi_tri_kieu: "canh_xe", goc: 90, cach: 1.8 },
      { so: 2, vai: "chi_huy", viec: "chỉ huy hiện trường", vi_tri_kieu: "huong_lua", cach: 5 },
    ];
    if (ma === "xe_cuu_thuong") return [
      { so: 1, vai: "lai_xe", viec: "trực xe cứu thương 115", vi_tri_kieu: "canh_xe", goc: 90, cach: 1.8 },
      { so: 2, vai: "y_te", viec: t.nhiem_vu || "sơ cứu, tiếp nhận nạn nhân", vi_tri_kieu: "huong_lua", cach: 4 },
    ];
    if (ma === "xe_csgt" || ma === "mo_to_csgt") return [
      { so: 1, vai: "csgt", viec: t.nhiem_vu || "phân luồng, mở đường", vi_tri_kieu: "canh_xe", goc: 0, cach: 3.0 },
    ].concat(ma === "xe_csgt" ? [{ so: 2, vai: "csgt", viec: "chốt chặn giao thông", vi_tri_kieu: "canh_xe", goc: 180, cach: 3.5 }] : []);
    if (ma === "xe_dien_luc") return [
      { so: 1, vai: "dien_luc", viec: t.nhiem_vu || "cắt điện khu vực cháy", vi_tri_kieu: "huong_lua", cach: 5 },
      { so: 2, vai: "dien_luc", viec: "kiểm tra an toàn lưới điện", vi_tri_kieu: "canh_xe", goc: 90, cach: 2.2 },
    ];
    if (ma === "xe_cho_quan") return [
      { so: 1, vai: "lai_xe", viec: "trực xe chở quân", vi_tri_kieu: "canh_xe", goc: 90, cach: 2.0 },
      { so: 2, vai: "chi_huy", viec: "tập hợp tiểu đội dự bị", vi_tri_kieu: "huong_lua", cach: 4 },
      { so: 3, vai: "so_1", viec: "chiến sĩ dự bị sẵn sàng", vi_tri_kieu: "huong_lua", cach: 5.5 },
      { so: 4, vai: "so_2", viec: "chiến sĩ dự bị sẵn sàng", vi_tri_kieu: "huong_lua", cach: 6.5 },
      { so: 5, vai: "so_3", viec: "cảnh giới vòng ngoài", vi_tri_kieu: "canh_xe", goc: 220, cach: 4.5 },
      { so: 6, vai: "so_4", viec: "hỗ trợ vận chuyển vòi", vi_tri_kieu: "canh_xe", goc: 140, cach: 4.5 },
    ];
    if (ma === "xe_cho_nuoc") return [
      { so: 1, vai: "lai_xe", viec: "vận hành bơm cấp nước", vi_tri_kieu: "canh_xe", goc: 90, cach: 2.0 },
      { so: 2, vai: "so_1", viec: "rải vòi, cấp nước tiếp tế", vi_tri_kieu: "huong_lua", cach: 4.5 },
      { so: 3, vai: "so_2", viec: "hỗ trợ cấp nước / cứu nạn", vi_tri_kieu: "canh_xe", goc: 220, cach: 4.0 },
    ];
    const viecPhu = {
      xe_cho_nuoc: "cấp nước tiếp tế", xe_tram_bom: "vận hành trạm bơm", xe_chieu_sang: "triển khai đèn chiếu sáng",
      xe_hut_khoi: "triển khai quạt hút khói", xe_cau: "điều phối cẩu phá dỡ", xe_xuc: "cảnh giới khu vực máy xúc",
    }[ma] || (t.nhiem_vu || "triển khai hỗ trợ");
    return [
      { so: 1, vai: "lai_xe", viec: "vận hành phương tiện", vi_tri_kieu: "canh_xe", goc: 90, cach: 2.0 },
      { so: 2, vai: "so_1", viec: viecPhu, vi_tri_kieu: "huong_lua", cach: 5 },
    ];
  }
  function sucChoXeKhac(t) {
    if (t.ma !== "xe_cho_quan") return 8;
    const so = +t.suc_cho;
    return Number.isFinite(so) && so >= 2 ? Math.min(100, Math.round(so)) : 8;
  }
  function kipXeKhac(t) {
    const goc = kipXeKhacGoc(t);
    if (!goc.length) return [];
    const so = Math.max(1, Math.min(sucChoXeKhac(t), Math.round(+t.kip || goc.length)));
    const ds = goc.slice(0, so).map(k => Object.assign({}, k));
    let nextSo = ds.reduce((mx, k) => /^so_(\d+)$/.test(k.vai) ? Math.max(mx, +k.vai.slice(3)) : mx, 0);
    while (ds.length < so) {
      const idx = ds.length + 1;
      nextSo++;
      ds.push({ so: idx, vai: "so_" + nextSo, viec: "", them: true, vi_tri_kieu: "canh_xe", goc: (idx * 60) % 360, cach: 3.5 });
    }
    const giao = t.giao_kip || {};
    ds.forEach(k => { if (giao[k.so]) k.viec = giao[k.so]; });
    return ds;
  }
  // 0419z: Lịch điều động kíp chiến sĩ từ xe chữa cháy / xe hỗ trợ lên xuồng tại chỗ
  function lichKipXuong(t) {
    if (!t || !(ctx.laXuong && ctx.laXuong(t))) return null;
    const dd = t.dieu_dong_tu;
    if (!dd || dd.id == null || !(dd.so > 0)) return null;
    let src = null, tenSrc = "";
    if (dd.loai === "xe") {
      const idx = (ctx.S.xe || []).findIndex(v => String(v.id) === String(dd.id));
      if (idx >= 0) { src = ctx.S.xe[idx]; tenSrc = "Xe " + (idx + 1); }
    } else if (dd.loai === "tb") {
      src = (ctx.S.thiet_bi || []).find(v => v.nhom === "xe" && !(ctx.laXuong && ctx.laXuong(v)) && String(v.id) === String(dd.id)) || null;
      if (src) tenSrc = tenNganXeViec("tb", src.id);
    }
    if (!src) return null;
    const pSrc = [src.lat, src.lng], pXu = [t.lat, t.lng];
    const tDenSrc = +src.t_den || 0;
    const laKeoDen = !!(ctx.laXuongKeoDen && ctx.laXuongKeoDen(t));
    // 0420f + 0420n + 0421g: Chế độ kéo đến dùng đúng bến hạ t.ben_ha; chế độ tại chỗ ưu tiên điểm neo chọn tay t.diem_neo, mặc định auto bám mép bờ cùng phía xe nguồn
    const pBo = (laKeoDen && Array.isArray(t.ben_ha))
      ? t.ben_ha
      : ((!laKeoDen && Array.isArray(t.diem_neo))
        ? t.diem_neo
        : (typeof ctx.mepBoCungPhia === "function"
          ? ctx.mepBoCungPhia(pSrc, pXu)
          : ((typeof ctx.bamMepNuoc === "function" && ctx.bamMepNuoc(pXu, 350)?.p) || pXu)));
    const duongBo = DD ? (duongQuaCong(pSrc, pBo, true) || [pSrc, pBo]) : [pSrc, pBo];
    const LBo = dai(duongBo);
    const tRoiXe = tDenSrc + 0.1; // ~6 s xuống xe lấy áo phao (giả định)
    const tToiBo = tRoiXe + LBo / V_DI / 60;
    const tHaCho = laKeoDen ? (+t.t_ha_xong || 0) : 0;
    // 0420l + 0420n: Chiến sĩ chạy bộ trên bờ tới pBo; nếu xuồng kéo đến chưa hạ xong thì đứng chờ trên bờ tại bến hạ, hạ xong mới lên xuồng!
    const tBatLen = Math.max(tToiBo, tHaCho);
    const tLenXuong = tBatLen + 0.2; // +12 s bước lên xuồng & khởi động máy tại bờ (giả định)
    const kcBoXu = kc(pBo, pXu);
    const vXu = T.tocDoXuongMs ? T.tocDoXuongMs(t.ma) : 3.86;
    const tRaViTri = tLenXuong + (kcBoXu > 1.5 ? kcBoXu / vXu / 60 : 0);
    const xs = T.XUONG_THONG_SO && T.XUONG_THONG_SO[t.ma];
    const maxXu = xs ? xs.suc_cho : 6;
    const so = Math.max(1, Math.min(maxXu, +dd.so || 1));
    return { src, loai: dd.loai, id: src.id, tenSrc, so, pSrc, pBo, duongBo, LBo, tRoiXe, tToiBo, tHaCho, tBatLen, tLenXuong, tRaViTri };
  }
  function viTriGioThang(t, tPhut, canhChay) {
    const hThan = +t.huong || 0;
    const gocCan = t.goc_can != null ? +t.goc_can : hThan;
    const vuonMax = Math.max(4, Math.min(23, t.vuon_m != null ? +t.vuon_m : 12));
    const tDen = +t.t_den || 0, tTrien = t.t_trien_khai != null ? Math.max(0.25, +t.t_trien_khai) : 0.75;
    const fVuon = canhChay ? Math.max(0, Math.min(1, (tPhut - (tDen + 0.35)) / tTrien)) : 1;
    const vuon = canhChay ? (4 + (vuonMax - 4) * fVuon) : vuonMax;
    const dThan = window.HinhVe && HinhVe.DM.xe.xe_thang_than;
    const lechSau = dThan ? (dThan.dai_m / 2 - (dThan.tam_mam_tu_duoi_m || 1.4)) : 3.85;
    const tamMam = diem(t.lat, t.lng, -lechSau, hThan);
    const pGio = diem(tamMam[0], tamMam[1], vuon, gocCan);
    return { hThan, gocCan, vuonMax, vuon, fVuon, tamMam, pGio, tDen, tTrien };
  }
  // JOB-SUA-9: Rà danh sách việc đã giao của xe hỗ trợ (xe chỉ huy, xe thang, xe bồn, CNCH, cứu thương, điện lực...)
  function viecCuaXeHoTro(t) {
    const dsAll = dsViecCanXuLy();
    const vg = (ctx.S.viec_giao || []).filter(g => g.loai_xe === "tb" && g.xe_id === t.id).map(g => {
      const v = dsAll.find(q => q.loai === g.loai_viec && String(q.id) === String(g.viec_id));
      return { loai_viec: g.loai_viec, ten: v ? v.ten : g.loai_viec, p: v?.p || g.p || null };
    });
    const vcGiao = (ctx.S.vat_can || []).filter(v => !v.de_nguyen && v.xu_ly === "tb:" + t.id)
      .concat((ctx.S.cong || []).filter(c => c.bi_khoa && c.xu_ly === "tb:" + t.id).map(c => ({ id: "cong_" + c.id, lat: c.lat, lng: c.lng, loai: "cua_cuon", ten_rieng: "phá khóa " + (c.ten || "cổng") })));
    const cnTrucTiep = (ctx.S.cuu_nan || []).filter(c => c.tb_cuu === t.id);
    const dsVoiBon = (t.ma === "xe_cho_nuoc" || t.ma === "xe_tram_bom") ? dsVoiCapXeBon(t) : [];
    const coTruBon = laXeBon(t) && t.tru_id != null;
    const coPhunXu = !!(ctx.laXuong && ctx.laXuong(t) && ctx.S.chay && (t.co_bom_chua_chay || (ctx.S.tuyen || []).some(q => q.ra_xuong === t.id) || (ctx.S.thiet_bi || []).some(q => q.ma === "may_bom_noi" && q.che_do_bom === "cap_xuong" && q.cap_xuong_id === t.id)));
    const coChay = vg.some(v => v.loai_viec === "chay") || coPhunXu;
    const coViec = vg.length > 0 || vcGiao.length > 0 || cnTrucTiep.length > 0 || dsVoiBon.length > 0 || coTruBon || coPhunXu;
    return { vg, vcGiao, cnTrucTiep, dsVoiBon, coTruBon, coChay, coViec };
  }
  // 0421l: Lịch xuồng chở máy bơm nổi ghé đúng vị trí đặt bơm để thả xuống nước rồi mới chạy tiếp ra vị trí tác chiến
  function lichThaBomNoi(xu) {
    if (!xu || !(ctx.laXuong && ctx.laXuong(xu))) return null;
    const bomKem = (ctx.S.thiet_bi || []).find(q => q.ma === "may_bom_noi" && q.di_kem_xuong === xu.id);
    if (!bomKem) return null;
    const lk = lichKipXuong(xu);
    if (!lk) return null;
    const pBo = lk.pBo, pBom = [bomKem.lat, bomKem.lng], pXu = [xu.lat, xu.lng];
    const vXu = T.tocDoXuongMs ? T.tocDoXuongMs(xu.ma) : 3.86;
    const tStart = lk.tLenXuong;
    const d1 = kc(pBo, pBom), d2 = kc(pBom, pXu);
    const tToiBom = tStart + (d1 > 1.5 ? d1 / vXu / 60 : 0);
    const tThaXong = tToiBom + 0.1; // ~6 s hạ máy bơm nổi xuống mặt nước (giả định)
    const tToiViTri = tThaXong + (d2 > 1.5 ? d2 / vXu / 60 : 0);
    return { bomKem, lk, pBo, pBom, pXu, tStart, tToiBom, tThaXong, tToiViTri };
  }
  function viTriXuongQuaBom(xu, tPhut) {
    const lb = lichThaBomNoi(xu);
    if (!lb) return null;
    const laKeo = !!(ctx.laXuongKeoDen && ctx.laXuongKeoDen(xu));
    if (tPhut < lb.tStart) {
      if (laKeo) return null; // xe kéo đang chạy bộ / hạ xuồng, để viTriXuongTai xử lý
      const h0 = kc(lb.pBo, lb.pBom) > 0.5 ? Math.round(huong(lb.pBo, lb.pBom)) : (+xu.huong || 0);
      return { hien: true, pha: "tai_cho", p: lb.pBo, huong: h0 };
    }
    if (tPhut < lb.tToiBom) {
      const f1 = Math.max(0, Math.min(1, (tPhut - lb.tStart) / Math.max(1e-6, lb.tToiBom - lb.tStart)));
      const p1 = [lb.pBo[0] + (lb.pBom[0] - lb.pBo[0]) * f1, lb.pBo[1] + (lb.pBom[1] - lb.pBo[1]) * f1];
      return { hien: true, pha: "chay_nuoc", chay_nuoc: true, p: p1, huong: Math.round(huong(lb.pBo, lb.pBom)) };
    }
    if (tPhut < lb.tThaXong) {
      const h2 = kc(lb.pBom, lb.pXu) > 0.5 ? Math.round(huong(lb.pBom, lb.pXu)) : (+xu.huong || 0);
      return { hien: true, pha: "tai_cho", p: lb.pBom, huong: h2 };
    }
    if (tPhut < lb.tToiViTri) {
      const f2 = Math.max(0, Math.min(1, (tPhut - lb.tThaXong) / Math.max(1e-6, lb.tToiViTri - lb.tThaXong)));
      const p2 = [lb.pBom[0] + (lb.pXu[0] - lb.pBom[0]) * f2, lb.pBom[1] + (lb.pXu[1] - lb.pBom[1]) * f2];
      return { hien: true, pha: "chay_nuoc", chay_nuoc: true, p: p2, huong: Math.round(huong(lb.pBom, lb.pXu)) };
    }
    return { hien: true, pha: "tai_cho", p: lb.pXu, huong: +xu.huong || 0 };
  }
  function viTriNguoiXeKhac(t, k, tPhut) {
    if (k.vi_tri_kieu === "tren_xuong" && ctx.viTriXuongTai) {
      const cnX = (ctx.S.cuu_nan || []).find(c => c.tb_cuu === t.id && c.duoi_nuoc);
      if (cnX) {
        const vcX = viTriCuuNan(cnX, tPhut);
        if (vcX && vcX.tren_nuoc && vcX.nguoi) return diem(vcX.nguoi[0], vcX.nguoi[1], k.lech_doc || 0, vcX.huong || 0);
      }
      const vx = viTriXuongQuaBom(t, tPhut) || ctx.viTriXuongTai(t, tPhut);
      if (!vx || !vx.hien || vx.pha === "chay_bo") return null;
      return diem(vx.p[0], vx.p[1], k.lech_doc || 0, vx.huong);
    }
    const tDen = t.t_den != null ? +t.t_den : 2.0;
    if (tPhut < tDen) return null;
    const h = +t.huong || 0, lua = ctx.S.chay ? [ctx.S.chay.lat, ctx.S.chay.lng] : null;
    const vh = viecCuaXeHoTro(t);
    if (k.vi_tri_kieu === "gio_thang") {
      // Chỉ vươn giỏ thang khi xe thang có việc giao (dichXeThang != null); chưa có việc thì đứng cạnh xe chờ lệnh
      const pCho = (N && N.kheQuanhXe) ? N.kheQuanhXe([t.lat, t.lng], h, Math.max(0, (k.so || 1) - 1)) : diem(t.lat, t.lng, 2.5, (h + 90) % 360);
      if (!dichXeThang(t)) return pCho;
      // 0418t: Đồng bộ đúng mốc 0,35' với viTriGioThang — đi thẳng từ cạnh xe vào giỏ thang pGio rồi bám chết tâm giỏ thang khi cần vươn!
      const gt = viTriGioThang(t, tPhut, true);
      if (tPhut < tDen + 0.35) {
        const fLen = Math.max(0, Math.min(1, (tPhut - tDen) / 0.35));
        return [pCho[0] + (gt.pGio[0] - pCho[0]) * fLen, pCho[1] + (gt.pGio[1] - pCho[1]) * fLen];
      }
      return gt.pGio;
    }
    let dich = (N && N.kheQuanhXe) ? N.kheQuanhXe([t.lat, t.lng], h, Math.max(0, (k.so || 1) - 1)) : diem(t.lat, t.lng, Math.max(2.4, k.cach || 2.5), (h + (k.goc || 90)) % 360);
    // JOB-SUA-9: Xe hỗ trợ KHÔNG có việc chữa cháy thì KHÔNG tự chạy về phía lửa; chỉ huy đi theo việc đầu tiên đứng cách ~3 m (giả định)
    if (k.vai === "chi_huy" && vh.vg.length && vh.vg[0].loai_viec !== "chay" && vh.vg[0].p) {
      const p0 = vh.vg[0].p;
      dich = diem(p0[0], p0[1], 3, huong(p0, [t.lat, t.lng]) + 25);
    } else if (k.vi_tri_kieu === "huong_lua" && lua && vh.coChay) {
      const hL = huong([t.lat, t.lng], lua), dL = kc([t.lat, t.lng], lua);
      dich = diem(t.lat, t.lng, Math.min(k.cach || 5, Math.max(2.4, dL - 6)), hL + (k.so - 2) * 20);
    }
    const f = Math.max(0, Math.min(1, (tPhut - tDen) / 0.6)); // di chuyển tới vị trí làm việc trong 0,6 phút (giả định)
    return [t.lat + (dich[0] - t.lat) * f, t.lng + (dich[1] - t.lng) * f];
  }
  // 03/12: Xe bồn / trạm bơm CHỈ cấp nước cho các xe được chỉ định trong t.cap_cho (hoặc xe đang gắn nguồn bon:/tram: tương ứng)
  // T2: Vòi cấp nước xe bồn né thân các xe đang đỗ khác
  function dsVoiCapXeBon(t) {
    const ra = [];
    const taoDuong = (pDich, keyDich) => DD ? (duongVoiNeXe([t.lat, t.lng], pDich, ["tb:" + t.id, keyDich], true, true) || [[t.lat, t.lng], pDich]) : [[t.lat, t.lng], pDich];
    const danhSach = Array.isArray(t.cap_cho) ? [...new Set(t.cap_cho.map(String))] : null;
    if (danhSach) {
      danhSach.forEach((key, idx) => {
        const [lo, idStr] = String(key).split(":");
        const idNum = +idStr;
        if (lo === "xe") {
          const x = ctx.S.xe.find(v => v.id === idNum);
          if (!x) return;
          const pBomXe = hongBom(x);
          const ds = (idx === 0 && Array.isArray(t.voi_cap) && t.voi_cap.length >= 2 && kc(t.voi_cap[t.voi_cap.length - 1], pBomXe) < 8) ? t.voi_cap : taoDuong(pBomXe, key);
          ra.push({ key, ten: "Xe " + (ctx.S.xe.indexOf(x) + 1), diem: ds });
        } else if (lo === "tb") {
          const th = (ctx.S.thiet_bi || []).find(v => v.id === idNum);
          if (!th) return;
          ra.push({ key, ten: "Xe thang", diem: taoDuong([th.lat, th.lng], key) });
        }
      });
      return ra;
    }
    // Tương thích file lưu cũ: chỉ lấy xe đã gắn nguồn bon:/tram: của xe bồn này (không nối bừa hết mọi xe)
    const xeGan = ctx.S.xe.filter(x => x.nguon === "bon:" + t.id || x.nguon === "tram:" + t.id);
    xeGan.forEach((x, idx) => {
      const ds = (idx === 0 && Array.isArray(t.voi_cap) && t.voi_cap.length >= 2) ? t.voi_cap : taoDuong([x.lat, x.lng], "xe:" + x.id);
      ra.push({ key: "xe:" + x.id, ten: "Xe " + (ctx.S.xe.indexOf(x) + 1), diem: ds });
    });
    return ra;
  }
  function voiCapCuaXeBon(t) { const ds = dsVoiCapXeBon(t); return ds.length ? ds[0].diem : null; }
  // 0417j: LỊCH CHUNG xe bồn / xe trạm bơm — 1 nguồn duy nhất cho người (apNguoiXeKhacVaKho), vòi (vòi cấp xe + veVoiTru),
  // dải giờ CapCut và nước (tinhCap: t_bat cấp xe, phút trụ thành nguồn vô hạn).
  //  - Người rải: các "số" (so_1..so_4) không đi cứu nạn; số đầu rải lần lượt từng vòi cấp xe (rải xong 1 đường thì đi bộ về xe lấy cuộn kế),
  //    số kế (không có thì chính số đầu, sau khi rải xong vòi cấp) mang vòi A đi bộ ra trụ rồi rải từ trụ về xe bồn.
  //  - Mọi "số" đều đi cứu nạn (xe bồn cứu nạn trực tiếp) thì việc vòi dời tới sau khi cứu nạn xong; kíp chỉ còn lái xe thì lái xe rải (giả định).
  //  - B3 (giữ): có vòi cấp xe thì cấp xe xong mới rải vòi trụ.
  // Trả { doan:[{so, vai, kieu:"rai_cap"|"ve_xe"|"di_tru"|"rai_tru", key, viec, t0, t1, duong, L}], capXong:{key: phút}, truXong, tru, dsCap, t0, tSauCap, tXongCN, hoan }
  function lichXeBon(t) {
    if (!laXeBon(t)) return null;
    const tDen = +t.t_den || 0, kip = kipXeKhac(t), dsCap = dsVoiCapXeBon(t), pXe = [t.lat, t.lng];
    const tr = t.tru_id != null ? (ctx.S.thiet_bi || []).find(v => v.id === t.tru_id) : null;
    const cn = t.ma === "xe_cho_nuoc" ? (ctx.S.cuu_nan || []).filter(c => c.tb_cuu === t.id) : [];
    const laCuu = k => cn.length > 0 && (k.vai === "so_1" || k.vai === "so_2"); // khớp khối cứu nạn trong apNguoiXeKhacVaKho
    let tXongCN = null;
    // 0417k: thêm thời gian người cứu đi bộ về tới xe (tXongCuuNan) — việc vòi bắt đầu khi đã về xe, không nhảy từ chỗ bàn giao
    if (cn.length) tXongCN = cn.map(lichCuuNan).filter(Boolean).reduce((m, l) => Math.max(m, l.ct ? l.t3 + ctx.CN_GD.t_cuu_thuong + kc(l.dich, l.xe) / V_DI / 60 : l.t3 + 0.25, tXongCuuNan(l, pXe)), tDen);
    let tho = kip.filter(k => /^so_\d/.test(k.vai) && !laCuu(k)), t0 = tDen + 0.1, hoan = false;
    if (!tho.length && (dsCap.length || tr)) {
      const cuu = kip.filter(laCuu);
      if (cuu.length) { tho = cuu; t0 = Math.max(t0, tXongCN); hoan = true; }
      else tho = kip.slice(0, 1);
    }
    // 0418a: Chia việc thông minh song song cho cả kíp xe bồn (vd 2 người cùng lúc rải 2 vòi cấp cho 2 xe; ai xong trước tự quay về xe bồn lấy vòi rải tiếp vòi thứ 3 hoặc vòi trụ nước)
    const doan = [], capXong = {};
    const trangThai = tho.map(k => ({ k, tFree: t0, p: pXe, daRaNgoai: false }));
    const chonNguoiRanh = uuTienSau => {
      if (!trangThai.length) return null;
      return trangThai.slice().sort((a, b) => (a.tFree - b.tFree) || (uuTienSau ? (b.k.so - a.k.so) : (a.k.so - b.k.so)))[0];
    };
    const veXeLayVoi = (w, pDich, nhan) => {
      if (!w.daRaNgoai || kc(w.p, pDich) <= 1.2) return;
      const dV = DD ? (duongQuaCong(w.p, pDich) || [w.p, pDich]) : [w.p, pDich], LV = dai(dV), tV = LV / V_DI / 60;
      doan.push({ so: w.k.so, vai: w.k.vai, kieu: "ve_xe", viec: nhan || "về xe bồn lấy vòi", t0: w.tFree, t1: w.tFree + tV, duong: dV, L: LV });
      w.tFree += tV;
      w.p = pDich;
      w.daRaNgoai = false;
    };
    dsCap.forEach(item => {
      const R = item.diem; if (!R || R.length < 2) return;
      const w = chonNguoiRanh(false); if (!w) return;
      const pDau = diemDoc(R, Math.min(4, dai(R) * 0.3));
      veXeLayVoi(w, pDau, "về xe bồn lấy vòi tiếp");
      const L_ = dai(R), tRai = Math.max(0.4, Math.min(1.0, L_ / V_DI / 60));
      // s0: người bắt đầu ở mép thân xe bồn (vòi vẫn vẽ từ họng xe) — tránh đứng giữa thân xe bị đẩy ra lung tung; 4 m = giả định
      doan.push({ so: w.k.so, vai: w.k.vai, kieu: "rai_cap", key: item.key, ten: item.ten, viec: "rải vòi tiếp nước tới " + item.ten, t0: w.tFree, t1: w.tFree + tRai, duong: R, L: L_, s0: Math.min(4, L_ * 0.3) });
      capXong[item.key] = w.tFree + tRai;
      w.p = R[R.length - 1];
      w.tFree += tRai + 0.08;
      w.daRaNgoai = true;
    });
    const tSauCap = doan.length ? Math.max(...doan.map(d => d.t1)) : t0;
    let truXong = null;
    if (tr && trangThai.length) {
      const pTr = [tr.lat, tr.lng];
      // Ai rảnh sớm nhất quay về xe bồn lấy vòi A rồi chạy ra trụ rải về (nếu 2 người rảnh cùng lúc ưu tiên số 2 rải trụ song song số 1)
      const w = chonNguoiRanh(true);
      const pMep = diem(pXe[0], pXe[1], 2.2, huong(pXe, pTr));
      veXeLayVoi(w, pMep, "về xe bồn lấy vòi A ra trụ");
      const pA = w.daRaNgoai ? w.p : pMep;
      const dDi = DD ? (duongQuaCong(pA, pTr) || [pA, pTr]) : [pA, pTr], LDi = dai(dDi), tDi = LDi / V_DI / 60;
      let tA = w.tFree;
      if (tr.ma === "may_bom_noi") tA = Math.max(tA, tSanSangTB(tr) - tDi); // máy bơm nổi sẵn sàng mới nối vòi
      const R = DD ? (duongVoiNeXe(pTr, pXe, ["tb:" + t.id], true, true) || [pTr, pXe]) : [pTr, pXe], LR = dai(R), tRaiTru = Math.max(0.3, LR / V_DI / 60);
      if (tDi > 0.01) doan.push({ so: w.k.so, vai: w.k.vai, kieu: "di_tru", viec: "mang vòi A ra trụ nước", t0: tA, t1: tA + tDi, duong: dDi, L: LDi });
      const tR0 = tA + tDi;
      doan.push({ so: w.k.so, vai: w.k.vai, kieu: "rai_tru", viec: "rải vòi A từ trụ về xe bồn", t0: tR0, t1: tR0 + tRaiTru, duong: R, L: LR });
      truXong = tR0 + tRaiTru;
      w.p = pXe; w.tFree = truXong; w.daRaNgoai = false;
    }
    // Người rải xong vòi cấp mà không còn việc kế -> chủ động đi bộ về trực bên xe bồn (không đứng kẹt bên xe chữa cháy khác)
    trangThai.forEach(w => {
      if (w.daRaNgoai && kc(w.p, pXe) > 4) {
        const pTruc = diem(pXe[0], pXe[1], 2.2, (+t.huong || 0) + (w.k.so % 2 ? 90 : -90));
        veXeLayVoi(w, pTruc, "về xe bồn trực cấp nước");
      }
    });
    doan.sort((a, b) => a.t0 - b.t0);
    // Đã dập tắt trước khi bắt đầu đoạn nào thì bỏ đoạn đó (không rải vòi sau khi đã tắt lửa); người, vòi, dải giờ cùng bỏ
    const tDT = tDapTat();
    if (tDT != null && doan.some(d => d.t0 >= tDT)) {
      for (let i = doan.length - 1; i >= 0; i--) if (doan[i].t0 >= tDT) { const d = doan.splice(i, 1)[0]; if (d.kieu === "rai_cap") delete capXong[d.key]; if (d.kieu === "rai_tru") truXong = null; }
    }
    return { doan, capXong, truXong, tru: tr, dsCap, t0, tSauCap, tXongCN, hoan, cn };
  }
  // Lực lượng cơ sở: n người (mặc định 4), mỗi người 1 bình, chia đều quanh lửa (phía gần chỗ tập trung trước); đi bộ né nhà, rào.
  // Cách lửa 6,5 m khi phun bình (tầm phun bình chữa cháy xách tay — giả định), lui ra 18 m khi xe tới. Bình: bột / CO2 xen kẽ.
  function viTriCoSo(n) {
    const F = [ctx.S.chay.lat, ctx.S.chay.lng], so = Math.max(1, Math.min(8, +n.so || 4)), hN = huong(F, [n.lat, n.lng]), goc = [n.lat, n.lng];
    const L_ = DD ? luoiDi() : null, nhaC = nhaChuaDiem(F);
    const rCoSo = Math.max(9.5, (dsDam().length ? banKinhVungChay(dsDam()[0], 1) : 6) + 1.5); // đứng cách tâm lửa >= 9,5 m (an toàn bức xạ nhiệt — giả định)
    return Array.from({ length: so }, (_, i) => {
      let a = hN + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (360 / so) * (so <= 2 ? 0.25 : 1), gan = diem(F[0], F[1], rCoSo, a);
      if (L_ && DD.nhinThayLua && !DD.nhinThayLua(L_, gan, F, nhaC)) { for (let d = 15; d <= 90; d += 15) { const b = [a + d, a - d].find(q => DD.nhinThayLua(L_, diem(F[0], F[1], rCoSo, q), F, nhaC)); if (b != null) { a = b; gan = diem(F[0], F[1], rCoSo, b); break; } } }
      const duong = DD ? (duongBo(goc, gan) || [goc, gan]) : [goc, gan];
      return { goc, gan, xa: diem(F[0], F[1], 18, a), duong, t1: Math.max(0.15, dai(duong) / 2.5 / 60), binh: i % 2 ? "CO2" : "bột" };
    });
  }
  function apNguoiXeKhacVaKho(canh) {
    // 1. Auto kíp người cho mọi xe khác (xe thang, CNCH, chỉ huy, cứu thương, xe bồn, trạm bơm, CSGT, điện lực…)
    const tcDien = catNguon();
    (ctx.S.thiet_bi || []).forEach(t => {
      if (t.nhom !== "xe") return;
      if (ctx.thietBiLe.tuXuLy(t)) {
        const x = ctx.thietBiLe.xeTai(t, ctx.S.t), phu = ctx.thietBiLe.vungXe(t);
        if (x && !x.chay && phu && ctx.S.t < phu.het) {
          const k = kipXeKhac(t).find(k => k.vai !== "lai_xe");
          if (k) canh.nguoi.push({ id: N.idNguoiXeHoTro(t.id, k.so), xe: 0, so: k.so, vai: k.vai,
            ten_xe: tenNganXeViec("tb", t.id), vi_tri: diem(phu.p[0], phu.p[1], 2.8, phu.huong + 90), huong: phu.huong,
            dang_lam: ctx.S.t < phu.bat ? (phu.den ? "dựng cột đèn" : "triển khai máy hút khói")
              : (phu.den ? "vận hành đèn chiếu sáng" : "vận hành máy hút khói"), truc_thiet_bi: ctx.S.t >= phu.bat });
        }
        if (x && !x.chay && t.ma === "xe_cho_quan" && ctx.S.t >= x.l.toi + .25) {
          const { g, pD, den, toi, tXong } = x.l;
          const td = g.loai_viec === "duong_bang" ? ctx.KQ?.tien_do_bang?.[g.viec_id] : null;
          const pd = td?.phan_doan?.find(r => r.loai === "tb" && r.id === t.id);
          const bang = pd && ctx.S.duong_bang.find(b => String(b.id) === String(g.viec_id));
          const mo = td?.ds_doi?.find(r => r.loai === "tb" && r.id === t.id)?.t_toi ?? (toi + .25);
          const xong = td?.t_xong ?? (g.loai_viec === "chay_vung" ? Math.min(tXong, tDapTat() ?? Infinity) : tXong);
          const tiLe = Math.max(0, Math.min(1, (ctx.S.t - mo) / Math.max(.1, xong - mo)));
          const pDoi = bang ? diemDoc(bang.diem, pd.s_bat_dau + (pd.s_ket_thuc - pd.s_bat_dau) * tiLe) : pD;
          const h = huong(den, pDoi);
          const tuDen = dai([den, pDoi]) / V_DI / 60;
          const f = Math.min(1, (ctx.S.t - toi - .25) / Math.max(.1, tuDen));
          kipXeKhac(t).filter(k => k.vai !== "lai_xe").forEach((k, i) => {
            const pGop = [den[0] + f * (pDoi[0] - den[0]), den[1] + f * (pDoi[1] - den[1])];
            const pNg = diem(pGop[0], pGop[1], Math.sqrt(i + 1) * 1.3, (i * 137.5 + h) % 360);
            const lam = ctx.S.t >= xong ? "chờ lệnh"
              : f < 1 || ctx.S.t < mo ? "di chuyển tới điểm làm"
              : g.loai_viec === "duong_bang" ? "mở đường băng"
              : g.loai_viec === "chay_vung" ? "dập mép lửa thủ công" : "xử lý vật cản";
            canh.nguoi.push({ id: N.idNguoiXeHoTro(t.id, k.so), xe: 0, so: k.so, vai: k.vai,
              ten_xe: tenNganXeViec("tb", t.id), vi_tri: pNg, huong: h, dang_lam: lam });
          });
        }
        return;
      }
      if (t.ma === "xe_cho_quan" || t.ma === "xe_chieu_sang" || t.ma === "xe_hut_khoi") return;
      const chonT = dangChon("tb", t.id), tDen = +t.t_den || 0;
      // Xe cứu thương đã rời hiện trường đi viện -> kíp người lên xe đi theo (không đứng lại giữa đường)
      let cnCt = [];
      // 0418h: Chiến sĩ Số 4 của xe chữa cháy cấp nước (xeCap) trực tiếp chạy rải vòi A sang Xe thang, rồi quay về trực bơm/tuyến vòi; Lái xe trực bơm cấp nước!
      if (t.ma === "xe_thang" && canh && canh.nguoi) {
        const coBonCap = (ctx.S.thiet_bi || []).some(q => Array.isArray(q.cap_cho) && q.cap_cho.includes("tb:" + t.id));
        const dichT_ = dichXeThang(t);
        const xeCapT = t.xe_cap_id != null ? ctx.S.xe.find(x => x.id === t.xe_cap_id) : null;
        const xeCap_ = xeCapT || (dichT_ && !coBonCap ? ctx.S.xe.filter(x => !mauXe(x.mau).khieng_tay && kc([x.lat, x.lng], [t.lat, t.lng]) <= 60).sort((a, b) => kc([a.lat, a.lng], [t.lat, t.lng]) - kc([b.lat, b.lng], [t.lat, t.lng]))[0] : null);
        if (xeCap_) {
          const dsCap = DD ? (duongVoiNeXe(hongBom(xeCap_), [t.lat, t.lng], ["xe:" + xeCap_.id, "tb:" + t.id], true) || [hongBom(xeCap_), [t.lat, t.lng]]) : [hongBom(xeCap_), [t.lat, t.lng]];
          const L_ = dai(dsCap), soCuonCap = Math.max(1, Math.ceil(L_ / 20));
          // 0418q: Gom tất cả chiến sĩ đang rảnh của xe cấp nước (so_4, so_3, so_2, so_1, người thêm) để cùng chia nhau rải từng cuộn vòi A nối tiếp!
          const ranhXe = canh.nguoi.filter(n => n.xe === xeCap_.id && n.vai !== "lai_xe" && n.vai !== "chi_huy" && /chờ việc|chờ lệnh|đang rảnh|dự bị/.test(n.dang_lam || ""));
          const uuS4 = canh.nguoi.find(n => n.xe === xeCap_.id && n.vai === "so_4") || canh.nguoi.find(n => n.xe === xeCap_.id && n.vai === "so_3");
          const doiRai = (ranhXe.length ? ranhXe : (uuS4 ? [uuS4] : [])).slice(0, Math.min(4, Math.max(1, soCuonCap)));
          const heSoNhanh = Math.max(1, Math.sqrt(doiRai.length));
          const tBat = Math.max(tDen, +xeCap_.t_den || 0) + 0.15, tRai = Math.max(0.25, Math.min(1.0, (L_ / V_DI / 60) / heSoNhanh)), tXongNoi = tBat + tRai;
          const tVe = Math.max(0.15, (L_ / V_DI / 60) * 0.65), tVeXong = tXongNoi + tVe;
          const gt_ = viTriGioThang(t, ctx.S.t, true);
          const dangPhun = gt_.fVuon >= 0.99 && !!dichT_ && (ctx.S.viec_giao || []).some(g => g.loai_xe === "tb" && g.xe_id === t.id && g.loai_viec === "chay") && !(tDapTat() != null && ctx.S.t >= tDapTat());
          const ngLX = canh.nguoi.find(n => n.xe === xeCap_.id && n.vai === "lai_xe");
          const ngCH = canh.nguoi.find(n => n.xe === xeCap_.id && n.vai === "chi_huy");
          if (doiRai.length && ctx.S.t >= tBat) {
            const K = doiRai.length;
            doiRai.forEach((ngR, idxR) => {
              const sA = (idxR / K) * L_, sB = ((idxR + 1) / K) * L_;
              if (ctx.S.t < tXongNoi) {
                const f = Math.min(1, (ctx.S.t - tBat) / tRai);
                ngR.vi_tri = diemDoc(dsCap, sA + (sB - sA) * f);
                ngR.huong = huong(hongBom(xeCap_), [t.lat, t.lng]);
                ngR.dang_lam = K > 1 ? `rải cuộn vòi A #${idxR + 1} sang xe thang` : "rải vòi A tiếp nước sang xe thang";
              } else if (ctx.S.t < tVeXong) {
                const f = Math.min(1, (ctx.S.t - tXongNoi) / tVe);
                ngR.vi_tri = diemDoc(dsCap, sB * (1 - f));
                ngR.huong = huong([t.lat, t.lng], hongBom(xeCap_));
                ngR.dang_lam = "về xe trực tuyến vòi cấp xe thang";
              } else {
                ngR.vi_tri = diem(xeCap_.lat, xeCap_.lng, 2.2 + idxR * 0.5, (+xeCap_.huong || 0) + 145 + idxR * 25);
                ngR.dang_lam = dangPhun ? "trực tuyến vòi cấp nước xe thang" : "đã nối vòi A, chờ xe thang mở van";
              }
            });
          }
          if (ngLX && ctx.S.t >= tBat) {
            ngLX.vi_tri = hongBom(xeCap_);
            ngLX.dang_lam = dangPhun ? "mở van bơm cấp nước xe thang" : (ctx.S.t >= tXongNoi ? "trực khoang bơm, chờ lệnh xe thang" : "chuẩn bị họng đẩy cấp xe thang");
          }
          if (ngCH && /chờ lệnh|chờ việc/.test(ngCH.dang_lam || "")) {
            ngCH.dang_lam = "phối hợp cấp nước xe thang";
          }
        }
      }
      if (t.ma === "xe_cuu_thuong") {
        cnCt = (ctx.S.cuu_nan || []).map(lichCuuNan).filter(l => l && l.ct && l.ct.id === t.id);
        if (cnCt.length) {
          const tDiVien = Math.max(...cnCt.map(l => l.t3)) + ctx.CN_GD.t_cuu_thuong;
          if (ctx.S.t >= tDiVien) return;
        }
      }
      const vhHT = viecCuaXeHoTro(t);
      const vcGiao = vhHT.vcGiao;
      const dsVoiBon = vhHT.dsVoiBon;
      const cnTrucTiep = vhHT.cnTrucTiep;
      const lichBon = laXeBon(t) && (dsVoiBon.length || vhHT.coTruBon) ? lichXeBon(t) : null; // 0417j: lịch chung xe bồn
      const coViecHT = vhHT.coViec || cnCt.length > 0 || (t.ma === "xe_dien_luc" && tcDien && tcDien.tb && tcDien.tb.id === t.id);
      // 04/12 (ní: "chỉ huy đứng lại ò"): gộp mọi việc xử lý của xe hỗ trợ (vật cản, phá khóa cổng, cầu dao/van gas giao tay) thành 1 chuỗi nối đuôi;
      // tổ làm xong việc này mới sang việc kế, chỉ huy đi theo việc ĐANG làm, xong hết thì cả tổ về xe chờ lệnh
      const cdGiaoDs = (ctx.S.viec_giao || []).filter(g => g.loai_xe === "tb" && g.xe_id === t.id && g.loai_viec === "cau_dao").map(g => (ctx.S.cau_dao || []).find(c => String(c.id) === String(g.viec_id))).filter(Boolean);
      const dsXuLy = vcGiao.map(v => { const o = VAT_CAN[v.loai] || VAT_CAN.vat_lieu; return { lat: v.lat, lng: v.lng, ten: v.ten_rieng || ("xử lý " + o.ten.toLowerCase()), td: o.t || T_DON }; })
        .concat(cdGiaoDs.map(c => ({ lat: c.lat, lng: c.lng, ten: c.loai === "gas" ? "khóa van gas" : "cắt cầu dao", xong: c.loai === "gas" ? "đã khóa van gas an toàn" : "đã cắt điện an toàn", td: T_THAO_CAT })));
      const lichXL = []; { let tCur = tDen + 0.2, pCur = [t.lat, t.lng]; dsXuLy.forEach(v => { const d_ = DD ? (duongQuaCong(pCur, [v.lat, v.lng]) || [pCur, [v.lat, v.lng]]) : [pCur, [v.lat, v.lng]]; const L_ = dai(d_), tA = tCur + L_ / V_DI / 60, tX = tA + v.td; lichXL.push(Object.assign({ d: d_, L: L_, t0: tCur, tA, tX }, v)); tCur = tX; pCur = [v.lat, v.lng]; }); }
      const viTriTheoLichXL = (k, pVeXe, lechNguoi) => {
        for (const v of lichXL) {
          if (ctx.S.t >= v.t0 && ctx.S.t < v.tA) { const q = diemDoc(v.d, (ctx.S.t - v.t0) / Math.max(1e-6, v.tA - v.t0) * v.L); return { vt: lechNguoi ? diem(q[0], q[1], lechNguoi, 90) : q, lam: "tới " + v.ten }; }
          if (ctx.S.t >= v.tA && ctx.S.t < v.tX) return { vt: k.vai === "chi_huy" ? diem(v.lat, v.lng, 3, huong([v.lat, v.lng], [t.lat, t.lng]) + 25) : diem(v.lat, v.lng, 1.2, (k.so || 1) * 90), lam: (k.vai === "chi_huy" ? "chỉ huy " : "") + v.ten };
        }
        const cuoi = lichXL[lichXL.length - 1]; if (!cuoi || ctx.S.t < lichXL[0].t0) return null;
        const pC = [cuoi.lat, cuoi.lng], dVe = DD ? (duongQuaCong(pC, pVeXe) || [pC, pVeXe]) : [pC, pVeXe], LVe = dai(dVe), tVe = LVe / V_DI / 60;
        if (ctx.S.t < cuoi.tX + tVe) return { vt: diemDoc(dVe, (ctx.S.t - cuoi.tX) / Math.max(1e-6, tVe) * LVe), lam: "xử lý xong, về xe chờ lệnh" };
        return { vt: pVeXe, lam: k.vai === "chi_huy" ? "chờ lệnh" : (cuoi.xong ? cuoi.xong + ", chờ lệnh cạnh xe" : "chờ nhận nhiệm vụ cạnh xe") };
      };
      kipXeKhac(t).forEach(k => {
        let vt = viTriNguoiXeKhac(t, k, ctx.S.t), lam = k.them ? "đang rảnh (dự bị cạnh xe)" : k.viec;
        if (!vt) return;
        // JOB-SUA-9 + 0417s: Xe hỗ trợ chưa được giao việc -> đứng cạnh xe chờ lệnh; riêng Xe chỉ huy mặc định tự lập sở chỉ huy & chỉ huy hiện trường (vẫn cho phép chỉ việc riêng nếu cần)
        if (!coViecHT) {
          if (t.ma === "xe_chi_huy") {
            lam = k.vai === "chi_huy" ? (ctx.S.t < tDen + 0.5 ? "lập sở chỉ huy, trinh sát" : "chỉ huy hiện trường") : (k.vai === "lai_xe" ? "trực xe, giữ liên lạc chỉ huy" : "hỗ trợ chỉ huy");
          } else {
            lam = k.vai === "chi_huy" ? "chờ lệnh" : (k.vai === "lai_xe" ? "trực xe, giữ liên lạc" : "chờ việc");
          }
        } else if (k.vai === "chi_huy" && vhHT.vg.length && vhHT.vg[0].loai_viec !== "chay") {
          lam = "chỉ huy " + vhHT.vg[0].ten.toLowerCase();
        }
        // 0412zo + JOB-SUA-21 (3.6): xe có việc nhưng KHÔNG nhận nạn nhân nào thì người tổ cứu nạn (kể cả số 3, số 4 xe CNCH) không ghi việc cứu nạn/bảo đảm khí thở, đứng chờ việc cạnh xe
        if (coViecHT && !cnTrucTiep.length && (/^cứu nạn/.test(String(lam || "")) || (t.ma === "xe_cnch" && (k.vai === "so_3" || k.vai === "so_4")))) { lam = "chờ việc cạnh xe"; vt = diem(t.lat, t.lng, 3, (+t.huong || 0) + 180 + k.so * 30); }
        // C: xe CNCH (số 3 & số 4), xe cứu thương (y tế), hoặc xe bồn (số 1 & số 2) trực tiếp cứu nạn nhân -> lấy dụng cụ ở xe, rồi đi tuần tự từng nạn nhân theo thời gian!
        if (cnTrucTiep.length && ((t.ma === "xe_cnch" && (k.vai === "so_3" || k.vai === "so_4")) || (t.ma === "xe_cuu_thuong" && k.vai === "y_te") || (t.ma === "xe_cho_nuoc" && (k.vai === "so_1" || k.vai === "so_2")))) {
          // 0417k: chọn nạn nhân đang có người cứu ở phút này (trước: lấy theo t3 + 0,25 nên cứu xong rơi về "lấy dụng cụ" mãi)
          const lech = (k.vai === "so_4" || k.vai === "so_2") ? 0.9 : 0;
          const pChoXe = diem(t.lat, t.lng, 2.2 + lech, (+t.huong || 0) + 180);
          const dsL = cnTrucTiep.map(c => ({ c, l: lichCuuNan(c) })).filter(q => q.l);
          let vc_ = null;
          for (const q of dsL) { const v = viTriCuuNan(q.c, ctx.S.t); if (v && v.nguoi) { vc_ = v; break; } }
          if (vc_) { vt = lech ? diem(vc_.nguoi[0], vc_.nguoi[1], lech, 90) : vc_.nguoi; lam = vc_.viec || "cứu nạn nhân"; }
          else if (dsL.length && ctx.S.t < Math.min(...dsL.map(q => q.l.t0))) { vt = pChoXe; lam = "lấy dụng cụ cứu nạn trên xe"; } // trước khi đi cứu nạn nhân đầu tiên
          else {
            // 0417k: cứu xong hết -> đi bộ về xe (thẳng, như đoạn về xe sau xe cứu thương), tới nơi thì chờ việc cạnh xe;
            // xe bồn còn đoạn việc vòi cho người này thì khối lichBon bên dưới ghi đè theo lịch (đã chờ tXongCuuNan)
            const qCuoi = dsL.map(q => raCuuNan(q.l)).reduce((a, b) => (b.tRa > a.tRa ? b : a));
            const tVe = kc(qCuoi.pRa, pChoXe) / V_DI / 60;
            if (ctx.S.t < qCuoi.tRa + tVe) { const f = Math.max(0, (ctx.S.t - qCuoi.tRa) / Math.max(1e-6, tVe)); vt = [qCuoi.pRa[0] + (pChoXe[0] - qCuoi.pRa[0]) * f, qCuoi.pRa[1] + (pChoXe[1] - qCuoi.pRa[1]) * f]; lam = "cứu nạn xong, về xe"; }
            else { vt = pChoXe; lam = "chờ việc cạnh xe"; }
          }
        }
        // C + JOB-SUA-21 (3.4) + 0417j: xe bồn / xe trạm bơm — người theo lichXeBon (cùng lịch với vòi & dải giờ): rải lần lượt từng vòi cấp xe,
        // người rải vòi trụ đi bộ mang vòi ra trụ rồi rải từ trụ về xe bồn (không nhảy); người đi cứu nạn chỉ nhận việc vòi sau khi cứu xong.
        if (lichBon) {
          const dsN = lichBon.doan.filter(d => d.so === k.so);
          const dangCuu = lichBon.cn.length && t.ma === "xe_cho_nuoc" && (k.vai === "so_1" || k.vai === "so_2");
          if (dsN.length && (!dangCuu || ctx.S.t >= dsN[0].t0 - 1e-9)) {
            const dCuoi = dsN[dsN.length - 1];
            let d_ = dsN.find(d => ctx.S.t >= d.t0 && ctx.S.t < d.t1);
            if (d_) {
              const s0 = d_.s0 || 0;
              vt = diemDoc(d_.duong, s0 + (ctx.S.t - d_.t0) / Math.max(1e-6, d_.t1 - d_.t0) * (d_.L - s0));
              lam = d_.viec;
            } else if (ctx.S.t < dsN[0].t0) {
              vt = diemDoc(dsN[0].duong, dsN[0].s0 || 0);
              lam = dsN[0].kieu === "rai_cap" ? "chuẩn bị vòi cấp nước" : "chuẩn bị vòi A, chờ rải vòi trụ";
            } else if (ctx.S.t >= dCuoi.t1) {
              const pE = dCuoi.duong[dCuoi.duong.length - 1];
              if (dCuoi.kieu === "rai_tru") {
                const pTruoc = dCuoi.duong.length >= 2 ? dCuoi.duong[dCuoi.duong.length - 2] : [t.lat, t.lng];
                vt = diem(pE[0], pE[1], 2.2, huong(pE, pTruoc)); lam = "nối vòi vào xe bồn, trực nước trụ";
              } else {
                vt = diem(pE[0], pE[1], 1.4, (+t.huong || 0) + 135);
                lam = "cấp nước " + dsVoiBon.map(v => v.ten).join(" & ");
              }
            } else { // khoảng nghỉ giữa 2 đoạn: đứng ở cuối đoạn vừa xong
              const dTr = dsN.filter(d => d.t1 <= ctx.S.t).pop();
              vt = dTr.duong[dTr.duong.length - 1]; lam = dsN.find(d => d.t0 > ctx.S.t).viec;
            }
          } else if (!dsN.length && !dangCuu && k.vai !== "lai_xe") {
            lam = "hỗ trợ vận hành bơm cấp nước";
          }
        }
        // C: xe cứu thương — nhân viên y tế đón cáng, sơ cứu nạn nhân trước khi đưa lên xe (khi đơn vị khác khiêng ra)
        if (t.ma === "xe_cuu_thuong" && k.vai === "y_te" && cnCt.length && !cnTrucTiep.length) {
          const l0 = cnCt[0], pHuong = (l0.duongDi && l0.duongDi[0]) || (ctx.S.chay ? [ctx.S.chay.lat, ctx.S.chay.lng] : diem(t.lat, t.lng, 10, +t.huong || 0));
          const pDon = diem(t.lat, t.lng, 3.5, huong([t.lat, t.lng], pHuong));
          if (ctx.S.t >= l0.t3 - 0.5 && ctx.S.t < l0.t3 + ctx.CN_GD.t_cuu_thuong) { vt = pDon; lam = "sơ cứu & đưa nạn nhân lên cáng"; }
        }
        // C: xe điện lực / xe CNCH cử người tới cầu dao cắt điện hoặc khóa van gas (hỗ trợ cả giao tay trong ctx.S.viec_giao)
        const cdGiaoTb = (ctx.S.viec_giao || []).filter(g => g.loai_xe === "tb" && g.xe_id === t.id && g.loai_viec === "cau_dao").map(g => (ctx.S.cau_dao || []).find(c => String(c.id) === String(g.viec_id))).filter(Boolean)[0] || null;
        const cdThuc = cdGiaoTb || (t.ma === "xe_dien_luc" && tcDien && tcDien.tb && tcDien.tb.id === t.id ? tcDien.cd : null);
        if (cdThuc && !lichXL.length && t.ma === "xe_dien_luc" && k.so === 1) {
          const d_ = DD ? (duongQuaCong([t.lat, t.lng], [cdThuc.lat, cdThuc.lng]) || [[t.lat, t.lng], [cdThuc.lat, cdThuc.lng]]) : [[t.lat, t.lng], [cdThuc.lat, cdThuc.lng]];
          const L_ = dai(d_), tDi = L_ / V_DI / 60, t0 = tDen + 5 / 60, tXongCD = t0 + tDi + T_THAO_CAT;
          if (ctx.S.t >= t0 && ctx.S.t < t0 + tDi) { vt = diemDoc(d_, (ctx.S.t - t0) / Math.max(1e-6, tDi) * L_); lam = cdThuc.loai === "gas" ? "tới khóa van gas" : "tới cầu dao cắt điện"; }
          else if (ctx.S.t >= t0 + tDi && ctx.S.t < tXongCD) { vt = [cdThuc.lat, cdThuc.lng]; lam = cdThuc.loai === "gas" ? "đang khóa van gas" : "đang cắt cầu dao"; }
          else if (ctx.S.t >= tXongCD) { vt = [cdThuc.lat, cdThuc.lng]; lam = cdThuc.loai === "gas" ? "đã khóa van gas an toàn" : "đã cắt điện an toàn"; }
        }
        // C + 04/12 (ní): xe CNCH / xe cẩu / máy xúc / CSGT / điện lực cử người tới xử lý tuần tự các vật cản được giao; xong tự đi về đứng cạnh xe!
        if (lichXL.length && (k.vai === "so_1" || k.vai === "so_2" || k.vai === "csgt" || k.vai === "dien_luc" || k.vai === "chi_huy")) {
          const pVeXe = (N && N.kheQuanhXe) ? N.kheQuanhXe([t.lat, t.lng], +t.huong || 0, Math.max(0, (k.so || 1) - 1)) : diem(t.lat, t.lng, 2.5, (+t.huong || 0) + 90);
          const r_ = viTriTheoLichXL(k, pVeXe, k.vai === "chi_huy" ? 1.6 : 0);
          if (r_) { vt = r_.vt; lam = r_.lam; }
        }
        const dThang = t.ma === "xe_thang" && k.vi_tri_kieu === "gio_thang" ? dichXeThang(t) : null;
        const trenGio = !!(dThang && ctx.S.t >= tDen);
        const laTrenXuong = !!(ctx.laXuong && ctx.laXuong(t) && k.vi_tri_kieu === "tren_xuong");
        let hNg = trenGio ? Math.round(huong(vt, [dThang.lat, dThang.lng])) : undefined;
        if (trenGio) {
          const gtNow = viTriGioThang(t, ctx.S.t, true);
          lam = ctx.S.t < tDen + 0.35 ? "lên giỏ thang" : (gtNow.fVuon < 0.99 ? "vươn giỏ thang" : "trên giỏ thang");
        } else if (laTrenXuong && ctx.viTriXuongTai) {
          const vx = viTriXuongQuaBom(t, ctx.S.t) || ctx.viTriXuongTai(t, ctx.S.t);
          if (!vx || !vx.hien) return;
          hNg = Math.round(vx.huong);
          lam = vx.pha === "chay_bo" ? "chở xuồng tới bến hạ" : vx.pha === "ha_xuong" ? "hạ xuồng xuống nước" : vx.pha === "chay_nuoc" ? "chạy xuồng cứu nạn trên nước" : (k.viec || "trực cứu nạn trên xuồng");
        }
        canh.nguoi.push({
          id: N.idNguoiXeHoTro(t.id, k.so), xe: 0, ten_xe: tenNganXeViec("tb", t.id), so: k.so, vai: k.vai,
          vi_tri: vt, huong: hNg,
          dang_lam: lam, sang: chonT, mo: false, tren_gio: trenGio || laTrenXuong,
        });
      });
    });
    // 0419z: Điều động chiến sĩ từ xe chữa cháy / xe hỗ trợ lên xuồng tại chỗ (không nhân đôi người!)
    (ctx.S.thiet_bi || []).filter(t => t.nhom === "xe" && ctx.laXuong && ctx.laXuong(t)).forEach(xu => {
      const lk = lichKipXuong(xu);
      if (!lk) return;
      const cands = (canh.nguoi || []).filter(m => {
        if (!m || m._dieuXuong) return false;
        if (lk.loai === "xe") return m.xe === lk.id;
        return N.xeHoTroCuaNguoi(m.id) === lk.id;
      });
      // 0420f + 0420z: Giữ lái xe ở lại trực bơm; ưu tiên Chỉ huy + chiến sĩ đang rảnh cùng đi lên xuồng (né người đang cầm lăng bộ / cứu nạn)
      const xeNguonCoLangBo = lk.loai === "xe" && (ctx.S.tuyen || []).some(q => q.xe === lk.id && q.ra_xuong == null);
      const uuTien = m => {
        if (m.vai === "lai_xe") return 0;
        if (m.vai === "chi_huy") return (!xeNguonCoLangBo || lk.so >= 3) ? 35 : 2;
        const dl = String(m.dang_lam || "");
        const dangBan = /phun|cầm lăng|ra lăng|cứu nạn|cứu đuối|khiêng|cõng|dìu|bơi/i.test(dl);
        const dangRanh = /chờ việc|dự bị|chờ lệnh|trông đường vòi|hỗ trợ/i.test(dl) || !dl;
        return (dangBan ? 5 : (dangRanh ? 30 : 15)) + (+m.so || 0) * 0.1;
      };
      cands.sort((a, b) => uuTien(b) - uuTien(a));
      const picked = cands.slice(0, lk.so);
      if (!picked.length) return;
      // 0420f + 0420r: Duyệt TẤT CẢ nạn nhân đuối nước của xuồng; xong cứu đuối thì chạy mượt từ pBo về [xu.lat, xu.lng] (KHÔNG nhảy tức thời!)
      const dsCnX = (ctx.S.cuu_nan || []).filter(c => c.tb_cuu === xu.id && c.duoi_nuoc);
      let vcX = null, lCuoiCN = null;
      for (const cX of dsCnX) {
        const l_ = lichCuuNan(cX);
        if (l_ && (!lCuoiCN || l_.tBo > lCuoiCN.tBo)) lCuoiCN = l_;
        const v_ = viTriCuuNan(cX, ctx.S.t);
        if (v_ && v_.tren_nuoc && v_.nguoi) { vcX = v_; break; }
      }
      const dangCuu = !!vcX;
      // 0420l + 0420n + 0420r: Vị trí thật của xuồng (bám mượt cả lúc ra, cứu đuối, và chạy từ bến trả nạn nhân về vị trí [xu.lat, xu.lng])
      const laKeoDenXu = !!(ctx.laXuongKeoDen && ctx.laXuongKeoDen(xu));
      let pXu = [xu.lat, xu.lng], hXu = +xu.huong || 0;
      if (dangCuu) {
        pXu = vcX.nguoi; hXu = vcX.huong != null ? vcX.huong : hXu;
      } else if (lCuoiCN && lCuoiCN.pBo && ctx.S.t >= lCuoiCN.tBo - 1e-6 && kc(lCuoiCN.pBo, [xu.lat, xu.lng]) > 1.5) {
        // 0423h: Đồng bộ chính xác 100% với vị trí xuồng ở veThietBi (chờ bàn giao +0,25' tại bờ, rồi chạy mượt theo duongNuoc về [xu.lat, xu.lng] — hết lỗi 4 chiến sĩ trôi tách khỏi xuồng!)
        const tBanGiao = lCuoiCN.tBo + 0.25;
        const rVe = (ctx.duongNuoc ? ctx.duongNuoc(lCuoiCN.pBo, [xu.lat, xu.lng]) : null) || [lCuoiCN.pBo, [xu.lat, xu.lng]];
        const daiVe = Math.max(1, dai(rVe));
        const vXuR = T.tocDoXuongMs ? T.tocDoXuongMs(xu.ma) : 3.86;
        const dtVe = daiVe / vXuR / 60;
        if (ctx.S.t < tBanGiao) {
          pXu = lCuoiCN.pBo;
          hXu = Math.round(huong(lCuoiCN.pBo, [xu.lat, xu.lng]));
        } else if (ctx.S.t < tBanGiao + dtVe) {
          const fV = Math.max(0, Math.min(1, (ctx.S.t - tBanGiao) / Math.max(1e-6, dtVe)));
          pXu = diemDoc(rVe, fV * daiVe);
          const pNext = diemDoc(rVe, Math.min(daiVe, fV * daiVe + 1.5));
          hXu = Math.round(kc(pXu, pNext) > 0.1 ? huong(pXu, pNext) : huong(lCuoiCN.pBo, [xu.lat, xu.lng]));
        }
      } else if (viTriXuongQuaBom(xu, ctx.S.t)) {
        // 0422d: Kíp chiến sĩ điều động lên xuồng bám đúng tọa độ xuồng trong lúc ghé thả máy bơm nổi
        const vxB = viTriXuongQuaBom(xu, ctx.S.t);
        pXu = vxB.p; hXu = vxB.huong;
      } else if (laKeoDenXu && ctx.viTriXuongTai) {
        const vxNow = ctx.viTriXuongTai(xu, ctx.S.t);
        if (vxNow && (vxNow.pha === "chay_nuoc" || vxNow.pha === "tai_cho")) {
          pXu = vxNow.p; hXu = vxNow.huong;
        } else {
          pXu = lk.pBo; hXu = Math.round(huong(lk.pBo, [xu.lat, xu.lng]));
        }
      } else if (!laKeoDenXu && kc(lk.pBo, [xu.lat, xu.lng]) > 1.5) {
        const hRa = Math.round(huong(lk.pBo, [xu.lat, xu.lng]));
        if (ctx.S.t < lk.tLenXuong) {
          pXu = lk.pBo; hXu = hRa;
        } else if (ctx.S.t < lk.tRaViTri) {
          const fX = Math.max(0, Math.min(1, (ctx.S.t - lk.tLenXuong) / Math.max(1e-6, lk.tRaViTri - lk.tLenXuong)));
          pXu = [lk.pBo[0] + (xu.lat - lk.pBo[0]) * fX, lk.pBo[1] + (xu.lng - lk.pBo[1]) * fX];
          hXu = hRa;
        }
      }
      const dmXu = window.HinhVe && HinhVe.DM.xe[xu.ma];
      const daiXu = dmXu ? dmXu.dai_m : 4.5;
      const tenXu = tenNganXeViec("tb", xu.id);
      const chonXu = dangChon("tb", xu.id);
      const hVaoBo = (huong(lk.pBo, [xu.lat, xu.lng]) + 180) % 360;
      picked.forEach((ng, idx) => {
        ng._dieuXuong = xu.id;
        if (ctx.S.t < lk.tRoiXe) return;
        if (ctx.S.t < lk.tToiBo) {
          const f = Math.max(0, Math.min(1, (ctx.S.t - lk.tRoiXe) / Math.max(1e-6, lk.tToiBo - lk.tRoiXe)));
          const sPos = Math.max(0, f * lk.LBo - idx * 0.7);
          const p0 = diemDoc(lk.duongBo, sPos), p1 = diemDoc(lk.duongBo, Math.min(lk.LBo, sPos + 0.5));
          ng.vi_tri = p0;
          ng.huong = kc(p0, p1) > 0.05 ? Math.round(huong(p0, p1)) : Math.round(huong(lk.pSrc, lk.pBo));
          ng.dang_lam = `chạy trên bờ ra ${tenXu}`;
          ng.sang = ng.sang || chonXu;
        } else if (ctx.S.t < lk.tBatLen) {
          // 0420n: Xe kéo xuồng chưa hạ xong -> chiến sĩ đứng chờ trên bờ sát bến hạ (KHÔNG đứng giữa mặt nước!)
          const pChoBo = diem(lk.pBo[0], lk.pBo[1], 1.8, hVaoBo);
          ng.vi_tri = idx ? diem(pChoBo[0], pChoBo[1], 1.25 * idx, (hVaoBo + 90) % 360) : pChoBo;
          ng.huong = Math.round(huong(lk.pBo, [xu.lat, xu.lng]));
          ng.tren_gio = false;
          ng.dang_lam = `chờ hạ ${tenXu} tại bến`;
          ng.sang = ng.sang || chonXu;
        } else if (ctx.S.t < lk.tLenXuong) {
          const lechDoc = picked.length === 1 ? 0 : (-0.24 + 0.48 * (idx / (picked.length - 1))) * daiXu;
          ng.vi_tri = diem(pXu[0], pXu[1], lechDoc, hXu);
          ng.huong = Math.round(hXu);
          ng.tren_gio = true;
          ng.dang_lam = `lên ${tenXu} tại bờ`;
          ng.sang = ng.sang || chonXu;
        } else {
          const lechDoc = picked.length === 1 ? 0 : (-0.26 + 0.52 * (idx / (picked.length - 1))) * daiXu;
          ng.vi_tri = diem(pXu[0], pXu[1], lechDoc, hXu);
          ng.huong = Math.round(hXu);
          ng.tren_gio = true;
          ng.dang_lam = dangCuu ? (vcX.viec || "chạy xuồng cứu nạn") : (idx === 0 ? `lái ${tenXu}` : `chiến sĩ trên ${tenXu}`);
          ng.sang = ng.sang || chonXu;
        }
      });
    });
    // 1b. D: lực lượng ctx.S.nguoi (trinh_sat đi vòng quanh lửa, co_so chạy tới dập bằng vòi vách tường/bình bột/CO2 cho tới khi xe CHỮA CHÁY thực sự tới thay thế!)
    const tXeDau = tXeDauCS(); // 0417j: dùng chung với lịch PCCC cơ sở
    (ctx.S.nguoi || []).forEach(n => {
      const xeG = n.xe != null ? ctx.S.xe.find(x => x.id === n.xe) : null;
      const t0 = n.loai === "co_so" ? 0 : (xeG ? +xeG.t_den || 0 : 0);
      if (ctx.S.t < t0) return;
      if (n.loai === "trinh_sat" && ctx.S.chay) {
        canh.nguoi = canh.nguoi.filter(m => m.id !== 100000 + n.id);
        const F = [ctx.S.chay.lat, ctx.S.chay.lng], rV = 10;
        const pts = [0, 90, 180, 270, 0].map(a => diem(F[0], F[1], rV, a));
        const vong = DD ? pts.reduce((acc, p, i) => i === 0 ? [p] : acc.concat((duongBo(pts[i - 1], p) || [pts[i - 1], p]).slice(1)), []) : pts;
        const L_ = dai(vong), tVong = Math.max(0.5, L_ / V_DI / 60);
        const f = Math.min(1, (ctx.S.t - t0) / tVong);
        const vt = diemDoc(vong, f * L_);
        canh.nguoi.push({ id: 100000 + n.id, xe: n.xe || 0, so: 1, vai: "trinh_sat", vi_tri: vt, dang_lam: f < 1 ? "trinh sát quanh đám cháy" : "trinh sát xong", sang: dangChon("nguoi", n.id), mo: false });
      } else if (n.loai === "co_so") {
        // 04/12 (ní): MỌI PCCC cơ sở đều chỉ làm đúng việc được giao trong n.viec_cs — hỗ trợ nối tiếp nhiều việc (vd cắt cầu dao rồi lấy bình phun) hoặc chia đều nếu n.so > 1!
        // 0417j: thời điểm / đường đi lấy từ chuoiViecCS (dùng chung với lichBinh, pa.binh, CapCut) — ở đây chỉ đặt người theo ctx.S.t.
        canh.nguoi = canh.nguoi.filter(m => m.id !== 100000 + n.id);
        const ch = chuoiViecCS(n); if (!ch) return;
        const { F0, pGoc, dsVCS, tLua0, tPhatHien } = ch.ctx, soNguoi = ch.soNguoi;
        const dong = (a, b, t) => Math.max(0, Math.min(1, (t - a) / Math.max(1e-4, b - a)));
        const chayMotViecCS = (st, kIdx) => {
          const v0 = st.v0, pBatDau = st.pBatDau, tBatDau = st.tBatDau, F = st.F;
          let vt = pBatDau, lam = "chờ giao việc", phunBinh = false, huongCS = null, binhTb = null;
          const xong = ctx.S.t >= st.tXong;
          if (!v0 || !isFinite(st.tXong)) return { vt, lam, phunBinh, huongCS, xong: !v0 };
          if (v0.loai === "hong_vt" || v0.loai === "tru") {
            const { pTu, pLang, dToiTu, dVoi, t1, t2 } = st;
            if (ctx.S.t < t1) { vt = diemDoc(dToiTu, dong(tBatDau, t1, ctx.S.t) * dai(dToiTu)); lam = v0.loai === "tru" ? "chạy tới trụ nước" : "chạy tới tủ họng vách tường"; huongCS = Math.round(huong(pBatDau, pTu)); }
            else if (ctx.S.t < t2) { vt = diemDoc(dVoi, dong(t1, t2, ctx.S.t) * dai(dVoi)); lam = v0.loai === "tru" ? "rải vòi từ trụ nước" : "rải vòi họng vách tường"; huongCS = Math.round(huong(vt, F)); }
            else { vt = pLang; lam = ctx.S.t <= st.tXong ? (v0.loai === "tru" ? "phun nước từ trụ" : "phun nước từ họng vách tường") : "giữ lăng làm mát"; huongCS = Math.round(huong(vt, F)); }
            if (ctx.S.t >= t1) {
              const fRai = dong(t1, t2, ctx.S.t);
              canh.tuyen = canh.tuyen || [];
              canh.tuyen.push({ id: 900000 + n.id * 10 + kIdx, xe: 0, diem: dVoi, dai_m: dai(dVoi), da_rai_m: fRai * dai(dVoi), loai_voi: "B51", nhanh: 1, dau: pLang, R: 12, phun: fRai >= 0.99 && ctx.S.t <= st.tXong, toi: true, sang: false, mo: false });
            }
            return { vt, lam, phunBinh, huongCS, xong: ctx.S.t > st.tXong };
          }
          if (v0.loai === "binh") {
            // 0417j: chạy tới bình -> cầm mang tới chỗ phun -> rút chốt -> phun đúng t_phun_s -> hết bình, đứng cảnh giới tại chỗ (không dịch chuyển tức thời về chỗ cũ)
            const { pB, pPhun, d1, d2, t1, t2, tPhun, tHet } = st; binhTb = st.tb;
            if (ctx.S.t < t1) { vt = diemDoc(d1, dong(tBatDau, t1, ctx.S.t) * dai(d1)); lam = "chạy đi lấy bình chữa cháy"; huongCS = Math.round(huong(pBatDau, pB)); }
            else if (ctx.S.t < t2) { vt = diemDoc(d2, dong(t1, t2, ctx.S.t) * dai(d2)); lam = "mang bình tiếp cận đám cháy"; huongCS = Math.round(huong(pB, pPhun)); }
            else if (ctx.S.t < tPhun) { vt = pPhun; lam = "rút chốt bình chữa cháy"; huongCS = Math.round(huong(vt, F)); }
            else if (ctx.S.t < tHet) { vt = pPhun; lam = "phun bình chữa cháy dập ban đầu"; phunBinh = true; huongCS = Math.round(huong(vt, F)); }
            else { vt = pPhun; lam = "phun hết bình, cảnh giới chờ xe chữa cháy"; huongCS = Math.round(huong(vt, F)); }
            return { vt, lam, phunBinh, huongCS, xong, binhTb };
          }
          if (v0.loai === "cau_dao") {
            const { cd, pCD, d1, t1 } = st;
            if (ctx.S.t < t1) { vt = diemDoc(d1, dong(tBatDau, t1, ctx.S.t) * dai(d1)); lam = cd.loai === "gas" ? "tới khóa van gas" : "tới cắt cầu dao"; huongCS = Math.round(huong(pBatDau, pCD)); }
            else { vt = pCD; lam = cd.loai === "gas" ? "đã khóa van gas" : "đã cắt cầu dao điện"; huongCS = Math.round(huong(pBatDau, pCD)); }
            return { vt, lam, phunBinh, huongCS, xong };
          }
          if (v0.loai === "nan_nhan") {
            const { pN, d1, t1 } = st;
            if (ctx.S.t < t1) { vt = diemDoc(d1, dong(tBatDau, t1, ctx.S.t) * dai(d1)); lam = "tiếp cận hỗ trợ nạn nhân"; huongCS = Math.round(huong(pBatDau, pN)); }
            else { vt = pN; lam = "hỗ trợ sơ tán nạn nhân"; huongCS = F ? Math.round(huong(pN, F) + 180) : 0; }
            return { vt, lam, phunBinh, huongCS, xong };
          }
          if (v0.loai === "chay") {
            const { pPhun, d1, t1 } = st, tXeDau_ = ch.ctx.tXeDau;
            if (ctx.S.t < t1) { vt = diemDoc(d1, dong(tBatDau, t1, ctx.S.t) * dai(d1)); lam = "tiếp cận dập cháy ban đầu"; huongCS = Math.round(huong(pBatDau, pPhun)); }
            else if (ctx.S.t < tXeDau_) { vt = pPhun; lam = "phun bình dập cháy ban đầu"; phunBinh = true; huongCS = Math.round(huong(vt, F)); }
            else { vt = pGoc; lam = "bàn giao xe CC"; }
            return { vt, lam, phunBinh, huongCS, xong };
          }
          return { vt, lam, phunBinh, huongCS, xong: false };
        };
        for (let k = 0; k < soNguoi; k++) {
          let kqK;
          if (ctx.S.t < tPhatHien) {
            kqK = { vt: pGoc, lam: ctx.S.t < tLua0 ? "trực tại cơ sở" : "phát hiện cháy, báo động", phunBinh: false, huongCS: F0 ? Math.round(huong(pGoc, F0)) : null };
          } else {
            const ds = ch.ra[k];
            kqK = chayMotViecCS(ds[0], k);
            for (let j = 1; j < ds.length && kqK.xong; j++) kqK = chayMotViecCS(ds[j], k);
          }
          // 0427cl6 (ní 09/12): giả định cơ sở ĐỦ bình — cả tổ cùng làm việc bình thì ai cũng cầm 1 bình mà phun (không còn "hỗ trợ người phun bình").
          // Giao 2+ việc thì tổ tự chia nhóm (người k làm việc k % số việc, ở chuoiViecCS); người cùng nhóm đứng tỏa 2 bên, không chồng lên nhau.
          const phunK = kqK.phunBinh, lamK = kqK.lam;
          const thuTuNhom = (soNguoi > 1 && dsVCS.length > 1) ? Math.floor(k / dsVCS.length) : k;
          const lechK = thuTuNhom === 0 ? 0 : (thuTuNhom % 2 ? 1 : -1) * 1.2 * Math.ceil(thuTuNhom / 2);
          const vtK = lechK ? diem(kqK.vt[0], kqK.vt[1], Math.abs(lechK), (kqK.huongCS || 0) + (lechK > 0 ? 90 : 270)) : kqK.vt;
          canh.nguoi.push({ id: 100000 + n.id * 10 + k, xe: 0, ten_xe: "PCCC cơ sở", so: k + 1, vai: "co_so", vi_tri: vtK, huong: kqK.huongCS, dang_lam: lamK, phun_binh: phunK, sang: dangChon("nguoi", n.id), mo: false });
        }
      }
      if (false && n.loai === "co_so" && ctx.S.chay) {
        // 03/12 + 04/12 (ní): Nếu hiện trường có Họng nước vách tường (tb:hong_vach_tuong) trong vòng 35 m -> 2 người PCCC cơ sở mở van & rải vòi D50 phun nước dập cháy ban đầu; các người còn lại dùng bình bột/CO2!
        const T_PHAT_HIEN = 0.25, xDau = ctx.S.xe[0], cong0 = ctx.S.cong[0], F = [ctx.S.chay.lat, ctx.S.chay.lng];
        const hongVT = (ctx.S.thiet_bi || []).filter(tb => tb.ma === "hong_vach_tuong").sort((a, b) => kc([a.lat, a.lng], F) - kc([b.lat, b.lng], F))[0];
        const dungHongVT = n.cach_dap !== "binh" && hongVT && kc([hongVT.lat, hongVT.lng], F) <= 35;
        canh.nguoi = canh.nguoi.filter(m => m.id !== 100000 + n.id);
        const dsCS = viTriCoSo(n);
        // 04/12 (ní): vòi họng nước vách tường có nước liên tục -> tổ cơ sở giữ lăng phun xuyên suốt (tới khi khống chế cháy hoặc hết diễn biến), chỉ nhóm dùng bình xách tay mới bàn giao khi xe CC phun!
        const tXongHongVT = (ctx.KQ && ctx.KQ.mp && ctx.KQ.mp.tKC != null) ? (ctx.KQ.mp.tKC + 1.5) : 60;
        if (dungHongVT && dsCS.length >= 1) {
          const pTu = [hongVT.lat, hongVT.lng], pLangCS = dsCS[0].gan;
          const dVoiCS = DD ? (duongBo(pTu, pLangCS) || [pTu, pLangCS]) : [pTu, pLangCS];
          const LvoiCS = dai(dVoiCS), tRaiCS = Math.max(0.25, LvoiCS / 2.2 / 60), tBatVoi = T_PHAT_HIEN + 0.15;
          if (ctx.S.t >= tBatVoi) {
            const fRai = Math.max(0, Math.min(1, (ctx.S.t - tBatVoi) / tRaiCS));
            canh.tuyen = canh.tuyen || [];
            canh.tuyen.push({
              id: 900000 + hongVT.id, xe: 0, diem: dVoiCS, dai_m: LvoiCS, da_rai_m: fRai * LvoiCS,
              loai_voi: "B51", nhanh: 1, dau: pLangCS, R: 12, phun: fRai >= 0.99 && ctx.S.t <= tXongHongVT, toi: true, sang: false, mo: false,
            });
          }
        }
        dsCS.forEach((o, i) => {
          const pHoTro = i < 2
            ? (cong0 ? diem(cong0.lat, cong0.lng, 2.5, 90 + i * 180) : o.xa)
            : (xDau ? diem(xDau.lat, xDau.lng, 3.2, (+xDau.huong || 0) + (i === 2 ? 90 : 270)) : o.xa);
          const viecSau = i < 2 ? "hướng dẫn sơ tán, mở lối cổng" : "hỗ trợ trông vòi, tiếp ứng";
          let vt = o.goc, lam = "phát hiện cháy, lấy bình", phunBinh = false, huongCS = null;
          if (dungHongVT && i === 0) {
            const pTu = [hongVT.lat, hongVT.lng], dVoiCS = DD ? (duongBo(pTu, o.gan) || [pTu, o.gan]) : [pTu, o.gan];
            const LvoiCS = dai(dVoiCS), tRaiCS = Math.max(0.25, LvoiCS / 2.2 / 60), tBatVoi = T_PHAT_HIEN + 0.15;
            if (ctx.S.t < tBatVoi) { vt = pTu; lam = "lấy vòi, lăng ở tủ họng vách tường"; huongCS = Math.round(huong(pTu, F)); }
            else if (ctx.S.t < tBatVoi + tRaiCS) { const f = (ctx.S.t - tBatVoi) / tRaiCS; vt = diemDoc(dVoiCS, f * LvoiCS); lam = "rải vòi họng nước vách tường"; huongCS = Math.round(huong(vt, F)); }
            else if (ctx.S.t <= tXongHongVT) { vt = o.gan; lam = "phun nước từ họng vách tường"; huongCS = Math.round(huong(vt, F)); }
            else { vt = o.gan; lam = "giữ lăng họng vách tường (làm mát)"; huongCS = Math.round(huong(vt, F)); }
          } else if (dungHongVT && i === 1) {
            const pTu = [hongVT.lat, hongVT.lng];
            vt = diem(pTu[0], pTu[1], 1.1, huong(pTu, F) + 90);
            lam = ctx.S.t <= tXongHongVT ? "mở van & trực tủ họng nước vách tường" : "khóa van tủ họng nước vách tường";
            huongCS = Math.round(huong(vt, pTu));
          } else if (dungHongVT && n.cach_dap === "voi") {
            vt = pHoTro; lam = viecSau;
          } else {
            if (ctx.S.t < T_PHAT_HIEN) { vt = o.goc; lam = "phát hiện cháy, lấy bình"; huongCS = Math.round(huong(vt, F)); }
            else if (ctx.S.t < T_PHAT_HIEN + o.t1) { const f = Math.max(0, Math.min(1, (ctx.S.t - T_PHAT_HIEN) / o.t1)); vt = diemDoc(o.duong, f * dai(o.duong)); lam = "chạy tiếp cận dập cháy"; huongCS = Math.round(huong(vt, F)); }
            else if (ctx.S.t < tXeDau) { vt = o.gan; lam = `phun bình ${o.binh} dập ban đầu (vị trí ${i + 1})`; phunBinh = true; huongCS = Math.round(huong(vt, F)); }
            else if (ctx.S.t < tXeDau + 0.5) { const f = (ctx.S.t - tXeDau) / 0.5; vt = [o.gan[0] + (pHoTro[0] - o.gan[0]) * f, o.gan[1] + (pHoTro[1] - o.gan[1]) * f]; lam = "chuyển sang " + viecSau; huongCS = Math.round(huong(o.gan, pHoTro)); }
            else { vt = pHoTro; lam = viecSau; huongCS = Math.round(huong(vt, F)); }
          }
          canh.nguoi.push({ id: 100000 + n.id * 10 + i, xe: 0, ten_xe: "PCCC cơ sở", so: i + 1, vai: "co_so", vi_tri: vt, huong: huongCS, dang_lam: lam, phun_binh: phunBinh, sang: dangChon("nguoi", n.id), mo: false });
        });
      }
    });
    // 1c. Nhân sự phối hợp độc lập (y_te, csgt, dien_luc, dan_phong, bien_phong, kiem_lam, canh_gioi) được giao việc trong ctx.S.viec_giao
    // 0427s35 (SUA-35): Bổ sung tương tác cháy rừng (dập mép lửa thủ công), mở đường băng cản lửa và Kiểm lâm dẫn đường rừng (số người/tốc độ: giả định)
    (ctx.S.thiet_bi || []).filter(t => t.nhom === "nguoi").forEach(t => {
      const dsG = (ctx.S.viec_giao || []).filter(g => g.loai_xe === "tb" && g.xe_id === t.id && g.loai_viec !== "van_hanh_tb");
      const tt = t.thu_tu || [];
      dsG.sort((a, b) => (tt.includes(a.id) ? tt.indexOf(a.id) : 1e9) - (tt.includes(b.id) ? tt.indexOf(b.id) : 1e9) || a.id - b.id);
      const klDan = t.ma === "kiem_lam" && (t.dan_duong_xe != null || /dẫn đường/i.test(t.nhiem_vu || ""));
      if (!dsG.length && !klDan) return;
      let vt = [t.lat, t.lng], lam = "trực hiện trường", pCur = [t.lat, t.lng], tCur = 0.05;
      if (klDan && !dsG.length) {
        const dsVung = (ctx.S.chay_vung || []).filter(v => Array.isArray(v.diem) && v.diem.length >= 3);
        const pMuc = dsVung.length && T.kcDenMepVung ? (T.kcDenMepVung(pCur, dsVung[0].diem)?.diem_gan || dsVung[0].diem[0]) : (ctx.S.chay ? [ctx.S.chay.lat, ctx.S.chay.lng] : null);
        if (pMuc) {
          const dDan = Math.max(8, Math.min(35, kc(pCur, pMuc) - 10)); // đi trước dẫn đường về phía cháy rừng (giả định)
          const pDich = diem(pCur[0], pCur[1], dDan, huong(pCur, pMuc));
          const tDi = dDan / V_DI / 60;
          const f = Math.max(0, Math.min(1, (ctx.S.t - tCur) / Math.max(1e-6, tDi)));
          vt = [pCur[0] + (pDich[0] - pCur[0]) * f, pCur[1] + (pDich[1] - pCur[1]) * f];
          lam = "dẫn đường rừng";
        }
      }
      for (let i = 0; i < dsG.length; i++) {
        const g = dsG[i];
        let pDich = null, td = 0.8, tenL = "làm nhiệm vụ";
        if (g.loai_viec === "vat_can") { const v = (ctx.S.vat_can || []).find(q => String(q.id) === String(g.viec_id)); if (v) { const o = VAT_CAN[v.loai] || VAT_CAN.vat_lieu; pDich = [v.lat, v.lng]; td = o.t || T_DON; tenL = "xử lý " + o.ten.toLowerCase(); } }
        else if (g.loai_viec === "cau_dao") { const cd = (ctx.S.cau_dao || []).find(q => String(q.id) === String(g.viec_id)); if (cd) { pDich = [cd.lat, cd.lng]; td = T_THAO_CAT; tenL = cd.loai === "gas" ? "khóa van gas" : "cắt cầu dao điện"; } }
        else if (g.loai_viec === "nan_nhan") { const nn = (ctx.S.cuu_nan || []).find(q => String(q.id) === String(g.viec_id)); if (nn) { pDich = [nn.lat, nn.lng]; td = ctx.CN_GD.t_so_cuu; tenL = "sơ cứu nạn nhân"; } }
        else if (g.loai_viec === "chay_vung") {
          const v = (ctx.S.chay_vung || []).find(q => String(q.id) === String(g.viec_id));
          if (v && Array.isArray(v.diem) && v.diem.length >= 3) {
            const kv = T.kcDenMepVung ? T.kcDenMepVung(pCur, v.diem) : null;
            pDich = kv && kv.diem_gan ? kv.diem_gan : v.diem[0];
            td = 30; // dập mép lửa thủ công liên tục tới khi khống chế (giả định)
            tenL = "dập mép lửa cháy rừng (bàn dập, dao phát)";
          }
        } else if (g.loai_viec === "duong_bang") {
          const db = (ctx.S.duong_bang || []).find(q => String(q.id) === String(g.viec_id));
          if (db && Array.isArray(db.diem) && db.diem.length >= 2) {
            pDich = db.diem[0];
            const Ldb = dai(db.diem);
            td = Math.max(1, Ldb / 8); // tốc độ mở đường băng tổ thủ công ~8 m/phút (giả định)
            tenL = "mở đường băng cản lửa";
          }
        }
        if (!pDich) continue;
        const d_ = duongQuaCong(pCur, pDich, true);
        if (!d_) { lam = "chờ đường tiếp cận"; break; }
        const L_ = dai(d_), tDi = L_ / V_DI / 60;
        if (ctx.S.t < tCur + tDi) { vt = diemDoc(d_, Math.max(0, (ctx.S.t - tCur) / Math.max(1e-6, tDi)) * L_); lam = (g.loai_viec === "chay_vung" || g.loai_viec === "duong_bang") ? ("tới " + tenL) : ("tới " + tenL); break; }
        if (ctx.S.t < tCur + tDi + td) { vt = pDich; lam = tenL; break; }
        vt = pDich; lam = "đã xong: " + tenL; tCur += tDi + td; pCur = pDich;
      }
      canh.nguoi.push({ id: 250000 + t.id, xe: 0, ten_xe: tenNganXeViec("tb", t.id), so: 1, vai: t.ma, vi_tri: vt, dang_lam: lam, sang: dangChon("tb", t.id), mo: false });
    });
    // 2. Nhân sự trực kho & mang thiết bị từ kho ra vị trí đặt
    (ctx.S.kho || []).forEach(k => {
      const chonK = dangChon("kho", k.id);
      canh.nguoi.push({
        id: 300000 + k.id * 20 + 1, xe: 0, so: 1, vai: "kho",
        vi_tri: diem(k.lat, k.lng, 1.5, 90), dang_lam: "trực " + k.ten, sang: chonK, mo: false,
      });
      (ctx.S.thiet_bi || []).filter(t => t.kho === k.id).forEach((t, idx) => {
        const l = lichMangThietBi(t); if (!l) return;
        const dm = window.HinhVe && HinhVe.DM[t.nhom || "thiet_bi"][t.ma];
        const tenTb = dm ? dm.ten : t.ma;
        let vt = diem(k.lat, k.lng, 2.2, 180 + idx * 35), lam = "chuẩn bị lấy " + tenTb;
        if (ctx.S.t >= l.t0 && ctx.S.t < l.t1) {
          const f = (ctx.S.t - l.t0) / Math.max(1e-6, l.t1 - l.t0);
          vt = l.duong && l.duong.length >= 2 ? diemDoc(l.duong, f * l.d) : [k.lat + (t.lat - k.lat) * f, k.lng + (t.lng - k.lng) * f];
          lam = "lấy từ kho: " + tenTb;
        } else if (ctx.S.t >= l.t1) {
          vt = diem(t.lat, t.lng, 1.2, 90);
          lam = "đã đặt " + tenTb + " (từ kho)";
        }
        // 0417j: bình lấy từ kho, đặt trong tầm phun -> người mang tới rút chốt rồi phun tới hết bình (lichBinh); ngoài tầm thì chỉ đặt
        let phunK = false;
        const lb = laBinhCC(t) ? lichBinh(t) : null;
        if (lb && lb.phun && lb.nguon === "kho" && ctx.S.t >= l.t1) {
          if (ctx.S.t < lb.tPhun) lam = "rút chốt " + tenTb;
          else if (ctx.S.t < lb.tHet) { lam = "phun " + tenTb + " dập đám cháy"; phunK = true; }
          else lam = "phun hết " + tenTb + ", cảnh giới";
        }
        canh.nguoi.push({
          id: 300000 + k.id * 20 + 2 + idx, xe: 0, so: 2 + idx, vai: "so_4",
          vi_tri: vt, dang_lam: lam, phun_binh: phunK, sang: chonK, mo: false,
        });
      });
    });
    // 2b. B6: 2 chiến sĩ khiêng máy bơm khiêng tay từ xe gốc tới vị trí đặt máy bơm (t0..t_den)
    ctx.S.xe.filter(b => mauXe(b.mau).khieng_tay && b.thuoc_xe != null).forEach(b => {
      const xe0 = ctx.S.xe.find(v => v.id === b.thuoc_xe);
      if (!xe0) return;
      const t0 = (+xe0.t_den || 0) + 5 / 60, t1 = +b.t_den || (t0 + 0.8);
      if (ctx.S.t < t0 || ctx.S.t >= t1) return;
      const duong = DD ? (duongQuaCong([xe0.lat, xe0.lng], [b.lat, b.lng]) || [[xe0.lat, xe0.lng], [b.lat, b.lng]]) : [[xe0.lat, xe0.lng], [b.lat, b.lng]];
      const L_ = dai(duong), tDi = Math.max(0.05, L_ / V_DI / 60);
      const f = Math.min(1, (ctx.S.t - t0) / tDi);
      const p0 = diemDoc(duong, f * L_), hB = huong([xe0.lat, xe0.lng], [b.lat, b.lng]);
      const lamB = f < 1 ? "khiêng máy bơm ra nguồn nước" : "lắp đặt máy bơm khiêng tay";
      const tenXe0 = "Xe " + (ctx.S.xe.indexOf(xe0) + 1);
      [0, 1].forEach(j => {
        const pN = diem(p0[0], p0[1], j === 0 ? 0.65 : 0.65, hB + (j === 0 ? 90 : -90));
        canh.nguoi.push({ id: 280000 + b.id * 10 + j + 1, xe: xe0.id, ten_xe: tenXe0, so: 5 + j, vai: j === 0 ? "so_3" : "so_4", vi_tri: pN, huong: Math.round(hB), dang_lam: lamB, sang: dangChon("xe", b.id), mo: false });
      });
    });
    // 03/12 (Việc 2): Người được chỉ định nhiều chỗ bằng tay (chi_dinh) đi lần lượt từng điểm theo thời gian (thắng đội hình tự động!)
    const apChayChiDinh = (obj, idNguoiFn) => {
      if (!obj || !obj.chi_dinh) return;
      const tDen = +obj.t_den || 0;
      if (ctx.S.t < tDen) return;
      Object.entries(obj.chi_dinh).forEach(([so, ds]) => {
        if (!Array.isArray(ds) || !ds.length) return;
        const dsDiem = ds.filter(q => q && q.p && q.viec !== "phun" && q.viec !== "cuu_nan");
        if (!dsDiem.length) return;
        const n = canh.nguoi.find(m => m.id === idNguoiFn(+so));
        if (!n) return;
        let tCur = tDen + 0.15, pCur = [obj.lat, obj.lng];
        for (let i = 0; i < dsDiem.length; i++) {
          const item = dsDiem[i];
          const duong = DD ? (duongQuaCong(pCur, item.p) || [pCur, item.p]) : [pCur, item.p];
          const L_ = dai(duong), tDi = L_ / V_DI / 60, tLam = 0.8; // 0,8 phút mỗi điểm — giả định
          if (ctx.S.t < tCur + tDi) {
            const f = Math.max(0, Math.min(1, (ctx.S.t - tCur) / Math.max(1e-6, tDi)));
            n.vi_tri = diemDoc(duong, f * L_); n.dang_lam = "tới " + (item.nhan || VIEC[item.viec] || item.viec); n.tren_gio = false; n.huong = undefined;
            return;
          }
          if (i === dsDiem.length - 1 || ctx.S.t < tCur + tDi + tLam) {
            n.vi_tri = item.p; n.dang_lam = item.nhan || VIEC[item.viec] || item.viec; n.tren_gio = false; n.huong = undefined;
            return;
          }
          tCur += tDi + tLam; pCur = item.p;
        }
      });
    };
    ctx.S.xe.forEach(x => apChayChiDinh(x, so => x.id * 100 + so));
    (ctx.S.thiet_bi || []).filter(t => t.nhom === "xe").forEach(t => apChayChiDinh(t, so => N.idNguoiXeHoTro(t.id, so)));
    return apMocVaChongChong(canh);
  }

  function khoMacDinh() {
    const tb = {};
    nhomTrangBiDayDu().forEach(g => g.con.forEach(([ma, , so]) => { tb[ma] = Math.max(2, so * 2); }));
    return tb;
  }
  function trangBiKho(k) { if (!k.trang_bi) k.trang_bi = khoMacDinh(); return k.trang_bi; }
  function veKho(canhChay) {
    (ctx.S.kho || []).forEach(k => {
      const chonK = dangChon("kho", k.id), d2 = (+k.dai_m || 8) / 2, r2 = (+k.rong_m || 6) / 2;
      const goc = [[d2, r2], [d2, -r2], [-d2, -r2], [-d2, r2]].map(([a, c]) => { const p = diem(k.lat, k.lng, a, 0); return diem(p[0], p[1], c, 90); });
      gan(L.polygon(goc, { color: chonK ? "#ffffff" : "#10b981", weight: chonK ? 3 : 2, dashArray: "6 4", fillColor: "#10b981", fillOpacity: 0.16 }), "kho", k.id, k.ten).addTo(lopVe);
      const tongMon = Object.values(trangBiKho(k)).reduce((s, v) => s + (+v || 0), 0);
      const b2Kho = window.HinhVe && HinhVe.tra2D ? HinhVe.tra2D("ban_do", "kho") : null;
      const icKho = L.divIcon({
        className: "",
        iconSize: b2Kho ? [b2Kho.w, b2Kho.h] : [36, 36],
        iconAnchor: b2Kho ? [Math.round(b2Kho.w / 2), Math.round(b2Kho.h * 0.92)] : [18, 18],
        html: `<div style="width:100%;height:100%;${chonK ? "filter:drop-shadow(0 0 4px #2563eb)" : ""}"><img src="${b2Kho ? b2Kho.src : "hinh/ban_do/kho.png"}" alt="Kho" style="width:100%;height:100%;display:block;object-fit:contain;filter:${b2Kho ? HinhVe.VIEN_2D : (window.HinhVe ? HinhVe.VIEN : "drop-shadow(0 1px 3px rgba(0,0,0,.4))")}"></div>`
      });
      const mk = gan(L.marker([k.lat, k.lng], { draggable: !canhChay, icon: icKho, zIndexOffset: 510 }), "kho", k.id, `${k.ten} · ${tongMon} trang bị dự trữ`);
      if (!canhChay) mk.on("dragend", e => { const q = e.target.getLatLng(); k.lat = q.lat; k.lng = q.lng; doi(); });
      mk.addTo(lopVe);
    });
  }
  function bangKho(k) {
    const tb = trangBiKho(k);
    const daDat = ma => (ctx.S.thiet_bi || []).filter(t => t.kho === k.id && t.ma === ma).length;
    let h = dauThe("📦 " + esc(k.ten)) + `
      <div class="dong"><label>Tên kho</label><input data-kho="${k.id}" data-f="ten" value="${esc(k.ten)}"></div>
      <div class="dong"><label>Kích thước</label><span><input type="number" min="3" max="40" value="${k.dai_m || 8}" data-kho="${k.id}" data-f="dai_m"> × <input type="number" min="3" max="40" value="${k.rong_m || 6}" data-kho="${k.id}" data-f="rong_m"> m</span></div>
      <h3>Trang bị trong kho${GD("Kho dự trữ hiện trường (số lượng giả định, sửa được). Bấm Đặt ra để chiến sĩ mang từ kho tới hiện trường.")}</h3><div class="cay">`;
    nhomTrangBiDayDu().forEach(nh => {
      h += `<details><summary>${nh.i} ${nh.t}</summary><ul>`;
      nh.con.forEach(([ma, ten]) => {
        const so = tb[ma] != null ? +tb[ma] : 0, dd = daDat(ma), coHinh = window.HinhVe && HinhVe.DM.thiet_bi[ma];
        h += `<li>${coHinh ? `<img src="hinh/thiet_bi/${ma}.png" alt="" data-fb-vis="1">` : `<span style="width:20px;display:inline-block;text-align:center;opacity:.4">•</span>`}<span>${esc(ten)}</span>`
          + `<span class="sua-sl"><button data-kho-doi="${k.id}:${ma}:-1">−</button><span class="phu">${dd ? dd + "/" : ""}${so}</span><button data-kho-doi="${k.id}:${ma}:1">＋</button></span>`
          + `${coHinh && so > dd ? `<button data-dat-tb-kho="${ma}" data-kho-tb="${k.id}" draggable="true" data-mon="tb:${ma}" title="Kéo ra bản đồ hoặc bấm để đặt từ kho">Đặt ra</button>` : ""}</li>`;
      });
      h += `</ul></details>`;
    });
    return h + `</div><p class="goi-y">Khi chạy Bước 4, chiến sĩ hậu cần sẽ trực tại kho và tự mang thiết bị đã "Đặt ra" tới đúng vị trí.</p>`;
  }
  // 0417j: chỉ ẩn nạn nhân nằm khi hình người mang đã vẽ sẵn nạn nhân: cách cứu cõng/dìu, không PC08, không 2D,
  // người không bị ẩn (👥) và có người "cõng/dìu" đứng sát nạn nhân trong cảnh vừa vẽ. Khiêng, cáng, đệm hơi, xe thang (tb_cuu không người đi theo) -> vẫn vẽ nạn nhân.
  const TRANG_BI_XE_HT = {
    xe_cnch: [["kim_cat_thuy_luc", 1], ["kich_thuy_luc", 1], ["may_cua_xich", 1], ["may_cat_dia", 1], ["cang", 2], ["day_cuu_nan", 2], ["dem_hoi", 1]],
    xe_chieu_sang: [["den_chieu_sang", 2], ["coc_canh_gioi", 4]],
    xe_hut_khoi: [["quat_hut_khoi", 2], ["den_chieu_sang", 1]],
    xe_cuu_thuong: [["cang", 2], ["coc_canh_gioi", 2]],
    xe_thang: [["day_cuu_nan", 2], ["lang_b", 1], ["cuon_voi", 2]],
    xe_cho_nuoc: [["cuon_voi", 6], ["ong_hut", 2], ["gio_loc", 1], ["chac_ba", 1]],
    xe_tram_bom: [["gio_loc", 2], ["ong_hut", 4], ["may_bom_noi", 1], ["cuon_voi", 6]],
    xe_chi_huy: [["den_chieu_sang", 1], ["coc_canh_gioi", 4], ["day_canh_gioi", 1]],
    xe_cho_quan: [["cuon_voi", 4], ["binh_bot", 2], ["coc_canh_gioi", 6], ["day_canh_gioi", 2]],
    xe_cau: [["day_cuu_nan", 2], ["coc_canh_gioi", 4]],
    xe_xuc: [["coc_canh_gioi", 4], ["day_canh_gioi", 1]],
    xe_csgt: [["coc_canh_gioi", 6], ["day_canh_gioi", 2]],
    mo_to_csgt: [["coc_canh_gioi", 2]],
    xe_dien_luc: [["den_chieu_sang", 1], ["coc_canh_gioi", 4]],
  };
  function trangBiXeHoTro(t) {
    if (!t.trang_bi) {
      t.trang_bi = {};
      (TRANG_BI_XE_HT[t.ma] || []).forEach(([ma, so]) => { t.trang_bi[ma] = so; });
    }
    return t.trang_bi;
  }
  function cayTrangBiXeHoTro(t) {
    const ds = TRANG_BI_XE_HT[t.ma]; if (!ds || !ds.length) return "";
    const tb = trangBiXeHoTro(t);
    const daDat = ma => (ctx.S.thiet_bi || []).filter(q => q.xe === t.id && q.ma === ma).length;
    let h = `<h3>Thiết bị trên xe${GD("Số lượng mặc định theo loại xe hỗ trợ, kéo ra bản đồ được.")}</h3><div class="luoi-the">`;
    ds.forEach(([ma, mac]) => {
      const dm = window.HinhVe && HinhVe.DM.thiet_bi[ma]; if (!dm) return;
      const so = tb[ma] != null ? +tb[ma] : mac, dd = daDat(ma), con = so > dd;
      h += `<div class="o-the tb${so ? "" : " het"}${con ? "" : " khoa"}" ${con ? `draggable="true" data-mon="tb:${ma}" data-xe-tb="${t.id}" data-dat-tb="${ma}" title="Kéo ra bản đồ"` : ""}>`
        + `${anh(`hinh/o/${ma}.png`, `hinh/thiet_bi/${ma}.png`)}<b>${esc(dm.ten)}</b>`
        + `<span class="sua-sl"><button data-tb-xe-doi="${t.id}:${ma}:-1">−</button><em>${dd ? dd + "/" : ""}${so}</em><button data-tb-xe-doi="${t.id}:${ma}:1">＋</button></span></div>`;
    });
    return h + "</div>";
  }

  // Thiết bị đặt lẻ, xe thang xoay cần, lực lượng phối hợp & xe hỗ trợ.
  // 0427cl14: lịch nước xe thang dùng chung cho hình vẽ (veXeThang) và tính khống chế (app.js buildPa)
  function nuocThang(t) {
    const tDen = +t.t_den || 0;
    const dichT = dichXeThang(t);
    const coBonCapThang = (ctx.S.thiet_bi || []).some(q => Array.isArray(q.cap_cho) && q.cap_cho.includes("tb:" + t.id)); // 04/12: chỉ khi xe bồn được giao cấp cho xe thang này
    const xeCapTay = t.xe_cap_id != null ? ctx.S.xe.find(x => x.id === t.xe_cap_id) : null;
    const xeCap = xeCapTay || (dichT && !coBonCapThang ? ctx.S.xe.filter(x => !mauXe(x.mau).khieng_tay && kc([x.lat, x.lng], [t.lat, t.lng]) <= 60).sort((a, b) => kc([a.lat, a.lng], [t.lat, t.lng]) - kc([b.lat, b.lng], [t.lat, t.lng]))[0] : null);
    // 0418h: Chuẩn lý thuyết đội hình xe thang — chỉ mở van cho nước chảy khi (1) vòi A đã nối xong, (2) giỏ thang đã vươn vào vị trí phun (fVuon >= 0.99), (3) xe thang có việc cháy và lửa chưa tắt!
    // 0427cl12 (ní): thang chỉ có nước khi vòi cấp đã nối xong — từ xe bồn (lịch rải của bồn) hoặc từ xe chữa cháy (cùng công thức vẽ vòi bên dưới)
    let tCoNuocThang = Infinity;
    (ctx.S.thiet_bi || []).filter(q => Array.isArray(q.cap_cho) && q.cap_cho.includes("tb:" + t.id)).forEach(bon => { const lb = lichXeBon(bon); const tx = lb && lb.capXong ? lb.capXong["tb:" + t.id] : null; if (tx != null) tCoNuocThang = Math.min(tCoNuocThang, tx); });
    let voiCap = null;
    if (xeCap) {
      const tu = hongBom(xeCap), den = [t.lat, t.lng];
      const diem = (DD && duongVoiNeXe(tu, den, ["xe:" + xeCap.id, "tb:" + t.id], true)) || [tu, den];
      const L = dai(diem), nCuon = T.soCuon(L, ctx.H.he_so_tuyen.gia_tri);
      const soNguoi = (ctx.S.tuyen || []).some(tu => tu.xe === xeCap.id) ? 1 : Math.min(4, Math.max(1, nCuon));
      const tBat = Math.max(tDen, +xeCap.t_den || 0) + 0.15;
      const tRai = Math.max(0.25, Math.min(1.0, L / V_DI / 60 / Math.sqrt(soNguoi)));
      voiCap = { diem, L, nCuon, tBat, tRai, tamXeCap: [xeCap.lat, xeCap.lng] };
      tCoNuocThang = Math.min(tCoNuocThang, tBat + tRai);
    }
    return { coBonCapThang, xeCap, tCoNuocThang, dichT, voiCap };
  }
  function veXeThang(t, canhChay) {
    const chonT = dangChon("tb", t.id);
    const gt = viTriGioThang(t, ctx.S.t, canhChay);
    const { hThan, gocCan, vuon, fVuon, tamMam, pGio, tDen } = gt;
    const dichT = dichXeThang(t); // 04/12: chưa giao việc thì không kéo vòi cấp tự động, không phun
    // Vùng với tới theo Magirus M55L (vòng 5: 18,1 m giỏ 300 kg/3 người; 23,0 m tựa đầu) + 0418g: vòng tầm phun 18 m quanh giỏ thang pGio báo rõ có phun tới lửa không
    if (t.hien_vung !== false && (chonT || ctx.S.lop.tam)) { // 03/12: vòng tầm vươn & tầm phun hiện khi bấm chọn xe thang hoặc bật lớp Tầm phun
      const rGio = (ctx.D.xe_thang && ctx.D.xe_thang.tam_vuon_ngang_m.gio_300kg) || 18.1;
      const rMax = (ctx.D.xe_thang && ctx.D.xe_thang.tam_vuon_ngang_m.tua_dau) || 23.0;
      L.circle(tamMam, { radius: rMax, color: "#f0a020", weight: 1, dashArray: "5 5", fill: false, interactive: false }).addTo(lopVe);
      L.circle(tamMam, { radius: rGio, color: "#2b6cb0", weight: 1.5, dashArray: "4 4", fillColor: "#4aa3ff", fillOpacity: 0.05, interactive: false }).addTo(lopVe);
      const rPhun = 18;
      const toiLua = dichT ? kc(pGio, [dichT.lat, dichT.lng]) <= rPhun : null;
      const mauPhun = toiLua === true ? "#10b981" : (toiLua === false ? "#ef4444" : "#0ea5e9");
      L.circle(pGio, { radius: rPhun, color: mauPhun, weight: 2, dashArray: toiLua === true ? null : "6 4", fillColor: mauPhun, fillOpacity: toiLua === true ? 0.11 : 0.08, interactive: false }).addTo(lopVe);
    }
    const nhan = "Xe thang" + (t.nhiem_vu ? " · " + t.nhiem_vu : "") + ` · cần ${gocCan}°, vươn ${fmt(vuon, 1)} m`;
    const mk = gan(L.marker([t.lat, t.lng], { draggable: !canhChay, icon: hinhTinh("xe", "xe_thang_than", hThan, chonT), zIndexOffset: 520 }), "tb", t.id, nhan);
    if (!canhChay) mk.on("dragend", e => { const q = e.target.getLatLng(); t.lat = q.lat; t.lng = q.lng; kiemVaDayChoDoXe("tb", t, false); bayXe(); doi(); });
    mk.addTo(lopVe);
    // Chân chống khi đã hạ (t >= tDen + 0.25)
    if (!canhChay || ctx.S.t >= tDen + 0.25) {
      [45, 135, 225, 315].forEach(g => {
        const pC = diem(t.lat, t.lng, 2.2, hThan + g);
        L.polyline([[t.lat, t.lng], pC], { color: "#f0a020", weight: 2.5, opacity: 0.85, interactive: false }).addTo(lopVe);
      });
    }
    // Ghép nhiều đoạn cần (mỗi đoạn 4 m) từ mâm xoay ra đầu cần + giỏ thang
    const Ldoan = HinhVe.DM.xe.xe_thang_can.dai_m || 4;
    const soDoan = Math.max(1, Math.ceil(vuon / Ldoan));
    for (let i = 0; i < soDoan; i++) {
      const s = Math.min(vuon - Ldoan / 2, (i + 0.5) * Ldoan);
      const pCan = diem(tamMam[0], tamMam[1], Math.max(Ldoan / 2, s), gocCan);
      L.marker(pCan, { interactive: false, icon: hinhTinh("xe", "xe_thang_can", gocCan, chonT), zIndexOffset: 540 + i }).addTo(lopVe);
    }
    L.marker(pGio, { interactive: false, icon: hinhTinh("xe", "xe_thang_gio", gocCan, chonT), zIndexOffset: 560 }).addTo(lopVe);
    // 03/12 + 0418e: Vòi cấp nước từ xe chữa cháy sang xe thang (ưu tiên xe được bấm nối tay t.xe_cap_id; không thì lấy xe CC gần nhất khi đã giao việc)
    const { voiCap, tCoNuocThang } = nuocThang(t);
    let tDTThang = tDapTat();
    if (dichT && dichT.k != null && ctx.KQ && ctx.KQ.mp && ctx.KQ.mp.tKCK && ctx.KQ.mp.tKCK[dichT.k] != null) {
      const tDK = ctx.KQ.mp.tKCK[dichT.k] + ctx.MOC_DAU_KB.t_dap_tat_sau_kc_phut;
      tDTThang = tDTThang != null ? Math.min(tDTThang, tDK) : tDK;
    }
    const dangPhunThang = canhChay && fVuon >= 0.99 && ctx.S.t >= tCoNuocThang && !(tDTThang != null && ctx.S.t >= tDTThang) && !!dichT && (ctx.S.viec_giao || []).some(g => g.loai_xe === "tb" && g.xe_id === t.id && g.loai_viec === "chay");
    if (voiCap) {
      const { diem: dsCap, L: L_, nCuon: nCuonTh, tBat, tRai } = voiCap;
      if (!canhChay) {
        L.polyline(dsCap, { color: "#1f4f8a", weight: 5, opacity: 0.85, interactive: true }).bindTooltip(`Vòi A cấp nước → Xe thang: ${fmt(L_, 0)} m · ${nCuonTh} cuộn A`).addTo(lopVe);
        khopNoi(dsCap, nCuonTh);
      } else if (ctx.S.t >= tBat) {
        const f = Math.min(1, (ctx.S.t - tBat) / tRai);
        const dsTh = f >= 1 ? dsCap : doanCon(dsCap, 0, Math.max(0.5, f * L_));
        if (f < 1) {
          // Pha 2: chỉ vẽ phần vòi A đã rải, đường liền kéo dài theo tiến độ.
          L.polyline(dsTh, { color: "#38bdf8", weight: 5, opacity: 0.9, interactive: false }).addTo(lopVe);
        } else if (dangPhunThang) {
          // Pha 3: Đã nối xong + giỏ thang sẵn sàng phun + mở van -> nước chảy dọc vòi A
          veVoiChay(dsTh, { color: "#0284c7", pulseColor: "#e0f2fe", weight: 6 }).addTo(lopVe);
        } else {
          // Đã nối xong vòi A nhưng van bơm đang đóng (thang chưa vươn xong / chưa phun / đã tắt lửa) -> vòi khô tĩnh
          L.polyline(dsTh, { color: "#1f4f8a", weight: 5, opacity: 0.9, interactive: false }).addTo(lopVe);
        }
        khopNoi(dsCap, nCuonTh, null, s_ => s_ <= dai(dsTh) + 0.3);
      }
    }
    if (dangPhunThang) {
      const F = [dichT.lat, dichT.lng];
      // 0427cl14 (ní: "xịt ko thấy gì hết"): tia lăng giá trên giỏ vươn tới lửa, tầm tối đa 18 m (khớp vòng tầm phun rPhun), vẽ thêm quạt nước + vệt nước như lăng thường
      const hP = huong(pGio, F), dF = Math.max(3, Math.min(18, kc(pGio, F)));
      // 0417x + 0424l: đường ống dẫn nước chạy dọc cần thang lên giỏ + tia nước phun bằng ảnh thật tia_nuoc.png đồng bộ với lăng thường (trien_khai.js)
      veVoiChay([[t.lat, t.lng], pGio], { color: "#0284c7", pulseColor: "#e0f7ff", weight: 4 }).addTo(lopVe);
      const map = lopVe._map || window.__app.map; // 0427cl12: file này không có biến map -> trước văng lỗi, xe thang không ra nước
      const p1 = map.project(pGio), p2 = map.project(diem(pGio[0], pGio[1], 1, 90));
      const pxm = Math.max(0.5, p1.distanceTo(p2));
      const hPx = Math.max(20, dF * pxm), wPx = Math.max(16, hPx * 0.5);
      const opTia = 0.95;
      const quatT = [pGio]; for (let a = -14; a <= 14; a += 2) quatT.push(diem(pGio[0], pGio[1], dF, hP + a));
      L.polygon(quatT, { interactive: false, color: "#0ea5e9", weight: 1.5, opacity: 0.75, fillColor: "#7dd3fc", fillOpacity: 0.28 }).addTo(lopVe);
      const pRoi = diem(pGio[0], pGio[1], dF, hP), rVet = Math.max(2.5, Math.min(6, dF * 0.22));
      L.imageOverlay("hinh/hieu_ung/vet_nuoc.png", [diem(pRoi[0], pRoi[1], rVet * 1.414, 225), diem(pRoi[0], pRoi[1], rVet * 1.414, 45)], { interactive: false, opacity: 0.6 }).addTo(lopVe);
      L.marker(pGio, {
        interactive: false,
        zIndexOffset: 565,
        icon: L.divIcon({
          className: "tia-anh-thang",
          iconSize: [0, 0],
          iconAnchor: [0, 0],
          html: `<div style="position:relative;width:${wPx.toFixed(1)}px;height:${hPx.toFixed(1)}px;opacity:${opTia};transform-origin:50% 100%;transform:translate(${(-wPx / 2).toFixed(1)}px,${(-hPx).toFixed(1)}px) rotate(${hP.toFixed(1)}deg);pointer-events:none"><img src="hinh/hieu_ung/tia_nuoc.png" alt="" style="width:100%;height:100%;display:block;object-fit:fill"></div>`
        })
      }).addTo(lopVe);
    }
  }
  function veThietBi(canhChay) {
    if (!window.HinhVe) return;
    const lichLe = ctx.thietBiLe.tinhLich();
    // E: vẽ dây cảnh giới nối các cọc cảnh giới (Bước 4 chỉ nối cọc đã được mang tới)
    const cocs = (ctx.S.thiet_bi || []).filter(q => {
      if (q.ma !== "coc_canh_gioi") return false;
      if (canhChay) { const l = lichLe.get(q.id); if (!l || l.loi || ctx.S.t < l.tSS) return false; }
      return true;
    });
    if (cocs.length >= 2) L.polyline(cocs.map(q => [q.lat, q.lng]), { color: "#ff7a1a", weight: 2.5, dashArray: "6 4", interactive: false }).addTo(lopVe);
    (ctx.S.thiet_bi || []).forEach(t => {
      const nh = t.nhom || "thiet_bi", d = HinhVe.DM[nh] && HinhVe.DM[nh][t.ma]; if (!d) return;
      // 0421j + 0421l: Máy bơm nổi đi kèm xuồng: bưng từ xe nguồn dọc bờ lên xuồng -> xuồng chở tới đúng [t.lat, t.lng] đặt xuống nước -> xuồng chạy tiếp ra vị trí tác chiến
      let pVeTB = [t.lat, t.lng], bomDangMang = false;
      if (canhChay && t.ma === "may_bom_noi" && t.di_kem_xuong != null) {
        const xuKem = (ctx.S.thiet_bi || []).find(q => q.id === t.di_kem_xuong && ctx.laXuong && ctx.laXuong(q));
        const lbK = xuKem ? lichThaBomNoi(xuKem) : null;
        if (lbK) {
          const lkK = lbK.lk;
          if (ctx.S.t < lkK.tRoiXe) return;
          if (ctx.S.t < lkK.tToiBo) {
            const fB = Math.max(0, Math.min(1, (ctx.S.t - lkK.tRoiXe) / Math.max(1e-6, lkK.tToiBo - lkK.tRoiXe)));
            pVeTB = diemDoc(lkK.duongBo, fB * lkK.LBo);
            bomDangMang = true;
          } else if (ctx.S.t < lbK.tStart) {
            pVeTB = lbK.pBo;
            bomDangMang = true;
          } else if (ctx.S.t < lbK.tToiBom) {
            const vxB = viTriXuongQuaBom(xuKem, ctx.S.t);
            pVeTB = vxB ? vxB.p : lbK.pBo;
            bomDangMang = true;
          } else if (ctx.S.t < lbK.tThaXong) {
            pVeTB = lbK.pBom;
            bomDangMang = true;
          }
          // 0427s33: Vẽ mũi tên nét đứt dọc đường mang bơm nổi bằng xuồng lúc đang di chuyển
          if (bomDangMang) {
            const pGocX = (lkK && lkK.pSrc) ? lkK.pSrc : lbK.pBo;
            const duongM = kc(pGocX, lbK.pBo) > 1.5 ? [pGocX, lbK.pBo, lbK.pBom] : [lbK.pBo, lbK.pBom];
            L.polyline(duongM, { color: "#0284c7", weight: 2.6, dashArray: "6 5", opacity: 0.85, interactive: false }).addTo(lopVe);
            const gM = huong(duongM[duongM.length - 2], lbK.pBom);
            const pE = diem(lbK.pBom[0], lbK.pBom[1], 2.2, (gM + 180) % 360);
            L.polyline([diem(pE[0], pE[1], 2.2, gM + 150), pE, diem(pE[0], pE[1], 2.2, gM - 150)], { color: "#0284c7", weight: 2.6, opacity: 0.9, interactive: false }).addTo(lopVe);
          }
        } else if (xuKem) {
          return;
        }
      }
      if (canhChay && t.ma === "may_bom_noi" && t.di_kem_xuong == null) {
        const l = lichMangThietBi(t);
        if (l && isFinite(l.t0) && isFinite(l.t1)) {
          if (ctx.S.t < l.t0) return;
          if (ctx.S.t < l.t1) {
            const fM = Math.max(0, Math.min(1, (ctx.S.t - l.t0) / Math.max(1e-6, l.t1 - l.t0)));
            pVeTB = diemDoc(l.duong, fM * l.d);
            bomDangMang = true;
            // 0427s33: Mũi tên nét đứt thể hiện đang mang máy bơm nổi từ xe tới vị trí đặt
            L.polyline(l.duong, { color: "#0284c7", weight: 2.6, dashArray: "6 5", opacity: 0.85, interactive: false }).addTo(lopVe);
            const pDst = [t.lat, t.lng], pPrev = l.duong.length >= 2 ? l.duong[l.duong.length - 2] : l.tu;
            const gM = huong(pPrev, pDst), pE = diem(pDst[0], pDst[1], 2.2, (gM + 180) % 360);
            L.polyline([diem(pE[0], pE[1], 2.2, gM + 150), pE, diem(pE[0], pE[1], 2.2, gM - 150)], { color: "#0284c7", weight: 2.6, opacity: 0.9, interactive: false }).addTo(lopVe);
          }
        }
      } else if (canhChay && (t.xe != null || t.kho != null) && !lichLe.has(t.id)) {
        const l = lichMangThietBi(t);
        if (l && ctx.S.t < l.t1) return;
      }
      if (canhChay && nh === "xe" && ctx.laXuong && ctx.laXuong(t) && ctx.viTriXuongTai) {
        let vx = ctx.viTriXuongTai(t, ctx.S.t);
        // 0420f + 0420r + 0422q: Duyệt tất cả nạn nhân đuối nước của xuồng; trước khi cứu đậu sát bờ đón kíp (không nhảy), cứu xong dừng 15s bàn giao rồi chạy theo đường nước về đúng [t.lat, t.lng]!
        let vcX = null, lCuoiVe = null, lDauDi = null;
        for (const cnX of (ctx.S.cuu_nan || []).filter(c => c.tb_cuu === t.id && c.duoi_nuoc)) {
          const l_ = lichCuuNan(cnX);
          if (l_) {
            if (!lDauDi || l_.t0 < lDauDi.t0) lDauDi = l_;
            if (!lCuoiVe || l_.tBo > lCuoiVe.tBo) lCuoiVe = l_;
          }
          const v_ = viTriCuuNan(cnX, ctx.S.t);
          if (v_ && v_.tren_nuoc && v_.nguoi) { vcX = v_; break; }
        }
        const dangCuuDuoi = !!vcX;
        let dangBanGiaoNN = false;
        const lkXuVe = lichKipXuong(t);
        const laKeoDen = !!(ctx.laXuongKeoDen && ctx.laXuongKeoDen(t));
        if (dangCuuDuoi && vcX.nguoi) {
          vx = { hien: true, pha: "chay_nuoc", chay_nuoc: true, p: vcX.nguoi, huong: vcX.huong != null ? vcX.huong : (+t.huong || 0) };
        } else if (lDauDi && !laKeoDen && lkXuVe && ctx.S.t < lDauDi.t0) {
          // Chờ kíp lên xuồng ngay tại mép bờ pBo trước khi xuất phát đi cứu nạn (tránh bơi ra [t.lat,t.lng] rồi nhảy về bờ)
          vx = { hien: true, pha: "tai_cho", p: lkXuVe.pBo, huong: Math.round(huong(lkXuVe.pBo, lDauDi.nn || [t.lat, t.lng])) };
        } else if (lCuoiVe && lCuoiVe.pBo && ctx.S.t >= lCuoiVe.tBo - 1e-6) {
          const tBanGiao = lCuoiVe.tBo + 0.25; // +15 s đưa nạn nhân lên bờ
          if (ctx.S.t < tBanGiao) {
            dangBanGiaoNN = true;
            vx = { hien: true, pha: "tai_cho", p: kc(lCuoiVe.pBo, [t.lat, t.lng]) <= 1.5 ? [t.lat, t.lng] : lCuoiVe.pBo, huong: Math.round(huong(lCuoiVe.pBo, [t.lat, t.lng])) };
          } else if (kc(lCuoiVe.pBo, [t.lat, t.lng]) <= 1.5) {
            vx = { hien: true, pha: "tai_cho", p: [t.lat, t.lng], huong: +t.huong || 0 };
          } else {
            const duongVePos = (typeof ctx.duongNuoc === "function" ? ctx.duongNuoc(lCuoiVe.pBo, [t.lat, t.lng]) : null) || [lCuoiVe.pBo, [t.lat, t.lng]];
            const Lve = dai(duongVePos);
            const vXuVe = T.tocDoXuongMs ? T.tocDoXuongMs(t.ma) : 3.86;
            const dtVe = Lve / vXuVe / 60;
            const tVeXong = tBanGiao + dtVe;
            if (ctx.S.t < tVeXong) {
              const sV = Math.max(0, Math.min(Lve, ((ctx.S.t - tBanGiao) / Math.max(1e-6, dtVe)) * Lve));
              const pV = diemDoc(duongVePos, sV), pV2 = diemDoc(duongVePos, Math.min(Lve, sV + 1.5));
              vx = { hien: true, pha: "chay_nuoc", chay_nuoc: true, p: pV, huong: kc(pV, pV2) > 0.1 ? Math.round(huong(pV, pV2)) : Math.round(huong(lCuoiVe.pBo, [t.lat, t.lng])) };
            } else {
              // 0422s: Đã quay lại đúng vị trí tác chiến [t.lat, t.lng] -> chuyển ngay về tai_cho để phun chữa cháy tiếp!
              vx = { hien: true, pha: "tai_cho", p: [t.lat, t.lng], huong: +t.huong || 0 };
            }
          }
        } else if (viTriXuongQuaBom(t, ctx.S.t)) {
          // 0421l: Xuồng chở máy bơm nổi ghé đúng vị trí bơm để hạ xuống nước rồi mới chạy ra vị trí tác chiến
          vx = viTriXuongQuaBom(t, ctx.S.t);
        } else if (!laKeoDen && lkXuVe && kc(lkXuVe.pBo, [t.lat, t.lng]) > 1.5) {
          // 0420l: Xuồng tại chỗ đậu sát mép bờ đón chiến sĩ lên xuồng rồi mới chạy ra vị trí [t.lat, t.lng]
          const hRa = Math.round(huong(lkXuVe.pBo, [t.lat, t.lng]));
          if (ctx.S.t < lkXuVe.tLenXuong) {
            vx = { hien: true, pha: "tai_cho", p: lkXuVe.pBo, huong: hRa };
          } else if (ctx.S.t < lkXuVe.tRaViTri) {
            const fX = Math.max(0, Math.min(1, (ctx.S.t - lkXuVe.tLenXuong) / Math.max(1e-6, lkXuVe.tRaViTri - lkXuVe.tLenXuong)));
            vx = { hien: true, pha: "chay_nuoc", chay_nuoc: true, p: [lkXuVe.pBo[0] + (t.lat - lkXuVe.pBo[0]) * fX, lkXuVe.pBo[1] + (t.lng - lkXuVe.pBo[1]) * fX], huong: hRa };
          }
        }
        if (!vx || !vx.hien) return;
        const coXeKeoThat = !!(laKeoDen && t.xe_keo_id != null && (ctx.S.thiet_bi || []).some(q => q.id === t.xe_keo_id && q.ma === "xuong_tren_ro_mooc"));
        // 0420k: Khi đã có Xe kéo xuồng thật trên bờ, lúc đang chạy bộ/hạ xuồng để Xe kéo xuồng tự vẽ (tránh 2 bóng rơ-moóc)
        if (coXeKeoThat && (vx.pha === "chay_bo" || vx.pha === "ha_xuong")) return;
        const maVe = (laKeoDen && (vx.pha === "chay_bo" || vx.pha === "ha_xuong")) ? "xuong_tren_ro_mooc" : (t.co_bom_chua_chay ? "xuong_bom_phun" : t.ma);
        // 0419y + 0420a + 0420k: Chỉ vẽ xe CNCH phụ nếu KHÔNG có Xe kéo xuồng thật trên bờ
        if (laKeoDen && !coXeKeoThat && (vx.pha === "chay_nuoc" || vx.pha === "tai_cho") && t.ben_ha && !ctx.S.lop.so_do) {
          const duongB = t.duong_xe && t.duong_xe.length >= 2 ? t.duong_xe : null;
          const hXeBen = duongB ? Math.round(huong(duongB[duongB.length - 2], duongB[duongB.length - 1])) : (+t.huong || 0);
          const pXeBen = diem(t.ben_ha[0], t.ben_ha[1], 6, (hXeBen + 180) % 360);
          L.marker(pXeBen, { interactive: false, icon: hinhTinh("xe", "xe_cnch", hXeBen, false), zIndexOffset: 515 }).addTo(lopVe);
        }
        // 0419b (JOB-SUA-22 Đợt 2): Vệt sóng chữ V phía sau lái xuồng khi đang chạy trên nước (chỉ hình, không chữ)
        if (vx.chay_nuoc && !ctx.S.lop.so_do) {
          const sau = (vx.huong + 180) % 360;
          const duoi = diem(vx.p[0], vx.p[1], (d.dai_m || 4.5) * 0.48, sau);
          const Lsong = Math.max(6, (d.dai_m || 4.5) * 1.7);
          const sTrai = diem(duoi[0], duoi[1], Lsong, (sau + 22) % 360);
          const sPhai = diem(duoi[0], duoi[1], Lsong, (sau + 338) % 360);
          L.polyline([sTrai, duoi, sPhai], { color: "#ffffff", weight: 3.2, opacity: 0.78, dashArray: "5 4", interactive: false }).addTo(lopVe);
          L.polyline([diem(duoi[0], duoi[1], Lsong * 0.65, (sau + 11) % 360), duoi, diem(duoi[0], duoi[1], Lsong * 0.65, (sau + 349) % 360)], { color: "#bae6fd", weight: 2, opacity: 0.7, interactive: false }).addTo(lopVe);
        }
        // 0419d + 0419w + 0419z + 0422s: Xuồng chỉ phun nước khi đã có kíp chiến sĩ lên xuồng, không đang cứu đuối/bàn giao; hỗ trợ cả đám điểm lẫn cháy vùng!
        let hVe = vx.huong;
        const coNguoiXu = !!(lkXuVe && ctx.S.t >= lkXuVe.tLenXuong - 1e-9);
        const dsVungX = (ctx.S.chay_vung || []).filter(v => v.diem && v.diem.length >= 3);
        if (vx.pha === "tai_cho" && coNguoiXu && !dangCuuDuoi && !dangBanGiaoNN && (dsDam().length || dsVungX.length)) {
          const tDT = tDapTat();
          const chuaTat = !(tDT != null && ctx.S.t >= tDT - 1e-9);
          const ttTb = Array.isArray(t.thu_tu) ? t.thu_tu : [];
          const vgChayDs = (ctx.S.viec_giao || []).filter(g => g.loai_xe === "tb" && g.xe_id === t.id && (g.loai_viec === "chay" || g.loai_viec === "chay_vung"))
            .sort((a, b) => {
              const ia = ttTb.indexOf(a.id), ib = ttTb.indexOf(b.id);
              return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || (a.id - b.id);
            });
          let pDichLua = null, rDamX = 4;
          const vgChayX = vgChayDs[0] || null;
          if (vgChayX && vgChayX.loai_viec === "chay_vung" && T.kcDenMepVung) {
            const vObj = dsVungX.find(v => String(v.id) === String(vgChayX.viec_id)) || dsVungX[0];
            if (vObj) { const kv = T.kcDenMepVung(vx.p, vObj.diem); if (kv && kv.diem_gan) { pDichLua = kv.diem_gan; rDamX = 4; } }
          } else if (vgChayX && vgChayX.loai_viec === "chay") {
            const dGiaoX = dsDam().find(dm => String(dm.k === 0 ? 0 : dm.id) === String(vgChayX.viec_id));
            if (dGiaoX) { pDichLua = [dGiaoX.lat, dGiaoX.lng]; rDamX = Math.max(2, +dGiaoX.R0 || 4); }
          }
          if (!pDichLua && dsDam().length) {
            const dGan = dsDam().slice().sort((a, b) => kc(vx.p, [a.lat, a.lng]) - kc(vx.p, [b.lat, b.lng]))[0];
            if (dGan) { pDichLua = [dGan.lat, dGan.lng]; rDamX = Math.max(2, +dGan.R0 || 4); }
          }
          if (!pDichLua && dsVungX.length && T.kcDenMepVung) {
            let bestD = Infinity;
            dsVungX.forEach(v => { const kv = T.kcDenMepVung(vx.p, v.diem); if (kv && kv.diem_gan && kv.d < bestD) { bestD = kv.d; pDichLua = kv.diem_gan; rDamX = 4; } });
          }
          let dangPhunXuong = false, tamPhunX = 21;
          if (pDichLua && chuaTat) {
            const tVoiX = (ctx.KQ && ctx.KQ.tuyen || []).find(q => q.goc && q.goc.ra_xuong === t.id);
            const bnCapXu = (ctx.S.thiet_bi || []).find(q => q.ma === "may_bom_noi" && q.che_do_bom === "cap_xuong" && q.cap_xuong_id === t.id);
            if ((t.co_bom_chua_chay || vgChayDs.length) && T.CHAY_THUYEN_HANG && ctx.S.t >= lkXuVe.tLenXuong + 0.2 && (t.co_bom_chua_chay || (!tVoiX && !bnCapXu))) {
              dangPhunXuong = true;
              tamPhunX = T.CHAY_THUYEN_HANG.xuong_bom_tam_phun_m || 21;
            } else if (tVoiX && ctx.S.t >= Math.max(+tVoiX.t_phun || 0, lkXuVe.tLenXuong) - 1e-9) {
              const tHetXe = ctx.KQ && ctx.KQ.mp && ctx.KQ.mp.hetNuoc ? ctx.KQ.mp.hetNuoc[tVoiX.goc.xe] : null;
              if (!(tHetXe != null && ctx.S.t >= tHetXe - 1e-9)) {
                dangPhunXuong = true;
                tamPhunX = Math.max(tVoiX.R || 14, 14);
              }
            } else if (bnCapXu && ctx.S.t >= Math.max(tSanSangTB(bnCapXu), lkXuVe.tLenXuong + 0.2) - 1e-9) {
              dangPhunXuong = true;
              tamPhunX = 21;
            }
          }
          if (dangPhunXuong && pDichLua) {
            hVe = Math.round(huong(vx.p, pDichLua));
            const mui = diem(vx.p[0], vx.p[1], (d.dai_m || 5.0) * 0.45, hVe);
            const dPhun = kc(mui, pDichLua);
            const toiDamX = dPhun <= tamPhunX + rDamX;
            const L_tia = toiDamX ? dPhun : tamPhunX;
            const pDichX = toiDamX ? pDichLua : diem(mui[0], mui[1], L_tia, hVe);
            // 0420r + 0421f: Luôn vẽ nón tia nước trắng-xanh khi xuồng đang phun (nếu ngoài tầm vẫn vẽ tới đúng tầm phun để người dùng thấy rõ)
            const coneX = [mui];
            for (let a = -10; a <= 10; a += 4) coneX.push(diem(mui[0], mui[1], L_tia, hVe + a));
            L.polygon(coneX, { color: "#bae6fd", weight: 1, opacity: 0.7, fillColor: "#e0f2fe", fillOpacity: 0.42, interactive: false }).addTo(lopVe);
            L.polyline([mui, pDichX], { color: "#f0f9ff", weight: 2.2, opacity: 0.78, interactive: false }).addTo(lopVe);
            L.circleMarker(pDichX, { radius: 9, color: "#bae6fd", weight: 1.5, fillColor: "#e0f2fe", fillOpacity: 0.48, interactive: false }).addTo(lopVe);
          }
        }
        L.marker(vx.p, { interactive: false, icon: hinhTinh("xe", maVe, hVe, dangChon("tb", t.id)), zIndexOffset: 530 }).addTo(lopVe);
        return;
      }
      let htTai = null;
      if (canhChay && nh === "xe" && t.xe == null && t.kho == null) {
        htTai = ctx.thietBiLe.xeTai(t, ctx.S.t);
        // C: xe cứu thương chuyển viện sau khi sơ cứu xong (chạy ngược ra theo đường vào)
        if (t.ma === "xe_cuu_thuong") {
          const cnCt = (ctx.S.cuu_nan || []).map(lichCuuNan).filter(l => l && l.ct && l.ct.id === t.id);
          if (cnCt.length) {
            const tDiVien = Math.max(...cnCt.map(l => l.t3)) + ctx.CN_GD.t_cuu_thuong;
            if (ctx.S.t >= tDiVien && (t.duong_xe?.length >= 2 || htTai)) {
              const rev = (t.duong_xe || [[t.lat, t.lng]]).concat(htTai?.l.path.slice(1) || []).reverse(), L0 = dai(rev), tChay = L0 / 1000 / (ctx.H.toc_do_xe.gia_tri || 30) * 60;
              const f = (ctx.S.t - tDiVien) / Math.max(1e-6, tChay);
              if (f >= 1) return; // đã rời hiện trường đi viện
              const p_ = diemDoc(rev, f * L0), q_ = diemDoc(rev, Math.min(L0, f * L0 + 1));
              L.marker(p_, { interactive: false, icon: hinhTinh("xe", t.ma, kc(p_, q_) > 0.05 ? huong(p_, q_) : +t.huong || 0, false), zIndexOffset: 525 }).addTo(lopVe);
              return;
            }
          }
        }
        const vt = htTai ? { hien: true, chay: htTai.chay, p: htTai.p, huong: htTai.h } : viTriTheoDuong(t, ctx.S.t);
        if (!vt.hien) return;
        if (vt.chay) { const ma_ = t.ma === "xe_thang" && HinhVe.DM.xe.xe_thang ? "xe_thang" : t.ma; L.marker(vt.p, { interactive: false, icon: hinhTinh("xe", ma_, vt.huong, false), zIndexOffset: 520 }).addTo(lopVe);
          // 03/12: xe hỗ trợ đang chạy cũng thấy người trên xe (lái xe + kíp), như xe chữa cháy
          return; } // 04/12: bỏ nhãn chữ "N người · tên xe" khi xe đang chạy (không chữ trên bản đồ)
        if (htTai) pVeTB = htTai.p;
      }
      if (nh === "xe" && t.ma === "xe_thang" && HinhVe.DM.xe.xe_thang_than) { veXeThang(t, canhChay); return; }
      // Hiệu ứng trực quan của từng xe hỗ trợ & thiết bị (C & E)
      const tDen = htTai?.l.toi ?? (+t.t_den || 0);
      if (nh === "xe" && t.ma === "xe_chi_huy" && (!canhChay || ctx.S.t >= tDen + 0.5)) {
        const hL = huongLua([t.lat, t.lng]) ?? (+t.huong || 0), pCo = diem(t.lat, t.lng, 5, hL);
        L.marker(pCo, { interactive: false, icon: L.divIcon({ className: "", iconSize: [28, 32], iconAnchor: [14, 28], html: `<img src="hinh/ban_do/co_chi_huy.png" alt="Cờ chỉ huy" style="width:28px;height:32px;display:block;object-fit:contain;filter:drop-shadow(0 1px 3px rgba(0,0,0,.45))">` }), zIndexOffset: 560 }).addTo(lopVe);
      }
      const phu = nh === "xe" ? ctx.thietBiLe.vungXe(t) : null;
      if (phu && (!canhChay || (ctx.S.t >= phu.bat && ctx.S.t < phu.het))) ctx.thietBiLe.veVungPhu(phu);
      if (nh === "xe" && (t.ma === "xe_tram_bom" || t.ma === "xe_cho_nuoc")) {
        // 0417j: thời điểm rải từng vòi cấp lấy từ lichXeBon (cùng lịch với người rải & dải giờ)
        const lichB = canhChay ? lichXeBon(t) : null;
        (lichB ? lichB.dsCap : dsVoiCapXeBon(t)).forEach(item => {
          const vc = item.diem;
          if (!vc || vc.length < 2) return;
          const L_ = dai(vc), nCuon = T.soCuon(L_, ctx.H.he_so_tuyen.gia_tri);
          const dR = lichB && lichB.doan.find(d => d.kieu === "rai_cap" && d.key === item.key);
          if (canhChay && !dR) return; // không ai rải thì không vẽ
          const t0Voi = dR ? dR.t0 : 0, tRai = dR ? Math.max(1e-6, dR.t1 - dR.t0) : 1;
          if (!canhChay) {
            const capKey = `${t.id}:${item.key}`, chonCap = dangChon("voi_cap", capKey);
            gan(L.polyline(vc, { color: chonCap ? "#dc2626" : "#1f4f8a", weight: chonCap ? 6 : 5, opacity: chonCap ? 1 : 0.85, interactive: true }), "voi_cap", capKey, `Vòi A cấp nước → ${item.ten}: ${fmt(L_, 0)} m · ${nCuon} cuộn A (bấm chọn + Delete để gỡ)`).addTo(lopVe);
            khopNoi(vc, nCuon);
          } else if (ctx.S.t >= t0Voi) {
            const f = Math.max(0, Math.min(1, (ctx.S.t - t0Voi) / tRai));
            const dsH = f >= 1 ? vc : doanCon(vc, 0, Math.max(0.5, f * L_));
            (f >= 1 ? veVoiChay(dsH, { color: "#0284c7", pulseColor: "#e0f2fe", weight: 6 }) : L.polyline(dsH, { color: "#38bdf8", weight: 6, opacity: 0.92, interactive: false })).addTo(lopVe);
            khopNoi(vc, nCuon, null, s_ => s_ <= dai(dsH) + 0.3);
          }
        });
      }
      if (nh === "thiet_bi" && (t.ma === "tru_nuoc" || t.ma === "may_bom_noi" || t.ma === "nguon_nuoc")) {
        const tSS = tSanSangTB(t);
        const dangCap = ctx.S.xe.some(x => x.nguon === "tru" && x.tru_id === t.id) || (ctx.S.thiet_bi || []).some(b => laXeBon(b) && b.tru_id === t.id);
        const bomTrenNc = t.ma !== "may_bom_noi" || !!(ctx.bomNoiTrenNuoc && ctx.bomNoiTrenNuoc(t));
        if (dangCap && bomTrenNc && (!canhChay || (isFinite(tSS) && ctx.S.t >= tSS))) vongCanhBao([t.lat, t.lng], t.ma === "nguon_nuoc" ? "#0d9488" : "#0284c7", 14);
        if (t.ma === "may_bom_noi" && !bomDangMang && bomTrenNc && (!canhChay || (isFinite(tSS) && ctx.S.t >= tSS))) {
          L.circle([t.lat, t.lng], { radius: 4.5, color: "#0ea5e9", weight: 1.5, dashArray: "4 4", fillColor: "#38bdf8", fillOpacity: 0.16, interactive: false }).addTo(lopVe);
          // 0420t + 0420x: Bơm nổi nối vòi nổi nét liền + phao cam đỡ vòi (KHÔNG nét đứt!) sang Xuồng (có kíp) hoặc lên bờ cho chiến sĩ cầm lăng phun
          const veVoiNoiBN = (pA, pB) => {
            const Lbn = kc(pA, pB);
            L.polyline([pA, pB], { color: "#1d7cf2", weight: 4.5, opacity: 0.92, interactive: false }).addTo(lopVe);
            L.polyline([pA, pB], { color: "#e0f2fe", weight: 1.6, dashArray: "8 7", opacity: 0.9, interactive: false }).addTo(lopVe);
            const soP = Math.max(1, Math.floor(Lbn / 3.5));
            for (let ip = 1; ip <= soP; ip++) {
              const f = ip / (soP + 1);
              const qP = [pA[0] + (pB[0] - pA[0]) * f, pA[1] + (pB[1] - pA[1]) * f];
              L.circleMarker(qP, { radius: 3.4, color: "#9a3412", weight: 1.2, fillColor: "#fb923c", fillOpacity: 0.95, interactive: false }).addTo(lopVe);
            }
          };
          if (t.che_do_bom === "cap_xuong" && t.cap_xuong_id != null) {
            const xuNhan = (ctx.S.thiet_bi || []).find(q => q.id === t.cap_xuong_id && ctx.laXuong && ctx.laXuong(q));
            if (xuNhan) {
              const vxN = canhChay ? (viTriXuongQuaBom(xuNhan, ctx.S.t) || (ctx.viTriXuongTai && ctx.viTriXuongTai(xuNhan, ctx.S.t))) : null;
              const pXuN = vxN ? vxN.p : [xuNhan.lat, xuNhan.lng];
              veVoiNoiBN([t.lat, t.lng], pXuN);
            }
          } else if (t.che_do_bom === "chua_chay_bo" && t.nguoi_bom_tu && dsDam().length && ctx.langBomNoi) {
            // 0427cl16 + 0427s34: vòi nổi tới mép bờ rồi kéo vòi theo đội hình bơm nổi (1/2/3 lăng + đổi đội hình)
            const lg = ctx.langBomNoi(t, isFinite(tSS) ? tSS : ctx.S.t);
            if (typeof ctx.veBomNoiBo === "function") {
              ctx.veBomNoiBo(t, lg, canhChay, tSS, veVoiNoiBN);
            } else {
              const dGanB = lg.dam, pBoB = lg.pBo;
              veVoiNoiBN([t.lat, t.lng], pBoB);
              const fR = !canhChay ? 1 : Math.max(0, Math.min(1, (ctx.S.t - tSS) / Math.max(1e-6, lg.tRai)));
              const pLangBo = lg.keo > 0.5 ? diem(pBoB[0], pBoB[1], lg.keo * fR, huong(pBoB, lg.pLang)) : pBoB;
              if (lg.keo > 0.5 && fR > 0) {
                const vB = [pBoB, pLangBo];
                (fR >= 1 ? veVoiChay(vB, { color: "#1f4f8a", pulseColor: "#e0f2fe", weight: 4 }) : L.polyline(vB, { color: "#1f4f8a", weight: 4, opacity: 0.92, interactive: false })).addTo(lopVe);
              }
              if (canhChay && dGanB && lg.ok && fR >= 1) {
                const tDT = tDapTat();
                if (!(tDT != null && ctx.S.t >= tDT - 1e-9)) {
                  const hB = Math.round(huong(pLangBo, [dGanB.lat, dGanB.lng]));
                  const dB = kc(pLangBo, [dGanB.lat, dGanB.lng]);
                  const coneB = [pLangBo];
                  for (let a = -10; a <= 10; a += 4) coneB.push(diem(pLangBo[0], pLangBo[1], dB, hB + a));
                  L.polygon(coneB, { color: "#bae6fd", weight: 1, opacity: 0.7, fillColor: "#e0f2fe", fillOpacity: 0.42, interactive: false }).addTo(lopVe);
                  L.circleMarker([dGanB.lat, dGanB.lng], { radius: 8, color: "#bae6fd", weight: 1.5, fillColor: "#e0f2fe", fillOpacity: 0.45, interactive: false }).addTo(lopVe);
                }
              }
            }
          }
        }
        if (t.ma === "nguon_nuoc" && (dangChon("tb", t.id) || !canhChay)) {
          L.circle([t.lat, t.lng], { radius: 8, color: "#0d9488", weight: 1.5, dashArray: "5 4", fillColor: "#2dd4bf", fillOpacity: dangChon("tb", t.id) ? 0.14 : 0.06, interactive: false }).addTo(lopVe);
        }
      }
      const thaoTac = lichLe.get(t.id);
      ctx.thietBiLe.veHieuUng(t, ctx.S.t, canhChay, thaoTac);
      if (canhChay && thaoTac && !thaoTac.loi) {
        if (ctx.S.t >= thaoTac.tCam && ctx.S.t < thaoTac.tSS) return; // thiết bị đang được mang hoặc lắp trên tay
        if (ctx.S.t >= thaoTac.tToi) pVeTB = thaoTac.den;
        if (t.xe != null && ctx.S.t < thaoTac.tCam) return;
      }
      // JOB-SUA-20: Hiệu ứng trực quan cho 6 nhóm thiết bị (chỉ hiện sau khi người mang tới & triển khai xong, KHÔNG chữ trên bản đồ)
      if (nh === "thiet_bi" && TAC_DUNG_TB[t.ma]) {
        const cfg = TAC_DUNG_TB[t.ma], tSS = tSanSangTB(t);
        if (!canhChay || ctx.S.t >= tSS) {
          if (t.ma === "dem_hoi") {
            L.circle([t.lat, t.lng], { radius: 4.5, color: "#2563eb", weight: 2, fillColor: "#93c5fd", fillOpacity: 0.28, interactive: false }).addTo(lopVe);
          } else if (t.ma === "thang_3") {
            L.circle([t.lat, t.lng], { radius: cfg.tam_cuu_m, color: "#d97706", weight: 1.5, dashArray: "5 4", fillColor: "#fde68a", fillOpacity: 0.10, interactive: false }).addTo(lopVe);
          }
        }
      }
      // 04/12: Đã bỏ khối mũi tên xanh lam cũ (#38bdf8) tự vẽ cho xe chưa giao việc — mọi mũi tên việc dùng duy nhất ctx.S.viec_giao tại veHuyHieuVaMuiTenViec()
      // 0416o: Nhân sự phối hợp độc lập đã được vẽ động trong canh.nguoi (250000+id) khi có việc -> ẩn marker tĩnh ở Bước 4 tránh 2 bóng
      if (canhChay && nh === "nguoi" && (ctx.canhCuoi?.nguoi || []).some(n => n.id === 250000 + t.id)) return;
      // JOB-SUA-21 (3.3) + 0417j: bình đang có người cầm (cơ sở hoặc chiến sĩ mang từ xe/kho) hoặc đã phun hết -> ẩn hẳn, không hiện lại chỗ đặt cũ
      if (canhChay && laBinhCC(t) && binhAnTren4(t)) return;
      const nhan = (nh === "xe" && t.ten_rieng ? t.ten_rieng + " · " + d.ten : d.ten) + (t.nhiem_vu ? " · " + t.nhiem_vu : "");
      const vClsTb = (!canhChay && ctx.S.buoc === 3 && nh === "xe" && ctx.viecDangChon) ? (xeLamDuocViec("tb", t, ctx.viecDangChon.loai_viec).ok ? "xe-hop-viec" : "xe-mo-viec") : "";
      let maTinh = (nh === "xe" && ctx.laXuong && ctx.laXuong(t) && t.co_bom_chua_chay) ? "xuong_bom_phun" : t.ma;
      // 0420k + 0420o: Ở Bước 4, Xe kéo xuồng chỉ đổi sang xe CNCH đỗ bờ sau khi xuồng đã có kíp điều động & hạ xuồng xong
      if (canhChay && nh === "xe" && t.ma === "xuong_tren_ro_mooc" && t.cho_xuong_id != null) {
        const xuK = (ctx.S.thiet_bi || []).find(q => q.id === t.cho_xuong_id);
        if (xuK && lichKipXuong(xuK) && ctx.S.t >= (+xuK.t_ha_xong || 0)) maTinh = "xe_cnch";
      }
      const mk = gan(L.marker(pVeTB, { draggable: !canhChay, icon: hinhTinh(nh, maTinh, htTai?.h ?? (+t.huong || 0), dangChon("tb", t.id), vClsTb), zIndexOffset: nh === "nguoi" ? 700 : (bomDangMang ? 545 : 500) }), "tb", t.id, nhan);
      // 0420i + 0421g: Xuồng tại chỗ hiển thị điểm neo ⚓ (tự động bám mép bờ, kéo thả để đổi) + vòng tầm phun khi chọn
      if (!canhChay && nh === "xe" && ctx.laXuong && ctx.laXuong(t)) {
        const laKeoX = !!(ctx.laXuongKeoDen && ctx.laXuongKeoDen(t));
        if (!laKeoX) {
          const lkNeo = lichKipXuong(t);
          const pNeo = Array.isArray(t.diem_neo)
            ? t.diem_neo
            : (lkNeo && lkNeo.pBo ? lkNeo.pBo : (typeof ctx.bamMepNuoc === "function" ? ctx.bamMepNuoc([t.lat, t.lng], 350)?.p : null));
          if (pNeo && kc(pNeo, [t.lat, t.lng]) > 1.5) {
            L.polyline([pNeo, [t.lat, t.lng]], { color: "#0284c7", weight: 1.8, dashArray: "5 5", opacity: 0.72, interactive: false }).addTo(lopVe);
          }
          if (pNeo) {
            const mkNeo = L.marker(pNeo, {
              draggable: true,
              zIndexOffset: 540,
              icon: L.divIcon({
                className: "neo-xuong-mk",
                iconSize: [28, 28],
                iconAnchor: [14, 14],
                html: `<div title="Điểm neo xuồng (${Array.isArray(t.diem_neo) ? "chọn tay" : "tự động"}) — kéo dọc bờ để đổi" style="width:28px;height:28px;cursor:grab"><img src="hinh/ban_do/neo_xuong.png" alt="Điểm neo xuồng" style="width:100%;height:100%;display:block;object-fit:contain;filter:drop-shadow(0 1px 3px rgba(0,0,0,.45))"></div>`
              })
            });
            mkNeo.on("dragend", ev => {
              const q = ev.target.getLatLng();
              const bm = typeof ctx.bamMepNuoc === "function" ? ctx.bamMepNuoc([q.lat, q.lng], 80) : null;
              t.diem_neo = bm ? bm.p : [q.lat, q.lng];
              bayXe(); doi();
              if (typeof ctx.ghiLichSu === "function") ctx.ghiLichSu();
              if (typeof ctx.nhac === "function") ctx.nhac("⚓ Đã cập nhật điểm neo xuồng bám mép bờ.", 3000);
            });
            mkNeo.addTo(lopVe);
          }
        }
        if (dangChon("tb", t.id)) {
          const coVoiXu = (ctx.S.tuyen || []).some(q => q.ra_xuong === t.id);
          if (t.co_bom_chua_chay || coVoiXu) {
            const rPhun = (T.CHAY_THUYEN_HANG && T.CHAY_THUYEN_HANG.xuong_bom_tam_phun_m) || 21;
            L.circle([t.lat, t.lng], { radius: rPhun, color: "#0284c7", weight: 1.5, dashArray: "6 5", fillColor: "#38bdf8", fillOpacity: 0.08, interactive: false }).addTo(lopVe);
          }
        }
      }
      if (!canhChay) mk.on("dragend", e => {
        const pCu = [t.lat, t.lng];
        const q = e.target.getLatLng(); t.lat = q.lat; t.lng = q.lng;
        if (nh === "thiet_bi" && t.ma === "nguon_nuoc" && typeof ctx.bamMepNuoc === "function") { const bm = ctx.bamMepNuoc([t.lat, t.lng]); if (bm) { t.lat = bm.p[0]; t.lng = bm.p[1]; } }
        // 0420p: Thiết bị / phương tiện / người trên bờ không được kéo xuống nước -> tự đẩy lên mép bờ
        if (typeof ctx.epLenBo === "function" && !(ctx.laThietBiDuoiNuoc && ctx.laThietBiDuoiNuoc(nh, t.ma))) {
          const ep = ctx.epLenBo([t.lat, t.lng]);
          if (ep.daEp) { t.lat = ep.p[0]; t.lng = ep.p[1]; if (typeof ctx.nhac === "function") ctx.nhac("⚠️ Thiết bị trên bờ không đặt dưới nước — đã tự đưa lên mép bờ.", 3000); }
        }
        // 0422z: Kéo thiết bị chạc ba (chac_ba) -> tự đồng bộ điểm chia ba chạc của tuyến vòi 2–3 nhánh gần đó (≤ 35 m) hoặc gắn với nó
        if (nh === "thiet_bi" && t.ma === "chac_ba" && Array.isArray(ctx.S.tuyen)) {
          const pMoiCB = [t.lat, t.lng];
          const dsTuyenBC = ctx.S.tuyen.filter(v => +v.nhanh > 1 && Array.isArray(v.nhanh_diem) && v.nhanh_diem.length >= 2 && Array.isArray(v.diem) && v.diem.length >= 2 && !v.ra_xuong);
          let tuGan = (t.tuyen_id != null) ? dsTuyenBC.find(v => String(v.id) === String(t.tuyen_id)) : null;
          if (!tuGan && t.xe != null) {
            tuGan = dsTuyenBC.find(v => v.xe === t.xe && Math.min(kc(v.diem[v.diem.length - 1], pCu), kc(v.diem[v.diem.length - 1], pMoiCB)) <= 35);
          }
          if (!tuGan) {
            let bestD = 35;
            dsTuyenBC.forEach(v => {
              const dMin = Math.min(kc(v.diem[v.diem.length - 1], pCu), kc(v.diem[v.diem.length - 1], pMoiCB));
              if (dMin <= bestD) { bestD = dMin; tuGan = v; }
            });
          }
          if (tuGan) {
            t.tuyen_id = tuGan.id;
            tuGan.diem[tuGan.diem.length - 1] = [pMoiCB[0], pMoiCB[1]];
            tuGan.nhanh_diem.forEach(nd => { if (Array.isArray(nd) && nd.length >= 2) nd[0] = [pMoiCB[0], pMoiCB[1]]; });
            tuGan.chinh_tay = true;
            tuGan.tu_dong = false;
            const heSo = (ctx.H && ctx.H.he_so_tuyen && ctx.H.he_so_tuyen.gia_tri) || 1.2;
            tuGan.n_nhanh = Math.max(1, ...tuGan.nhanh_diem.map(d_ => T.soCuon(dai(d_), heSo)));
            const xxBC = (ctx.S.xe || []).find(v => v.id === tuGan.xe);
            if (xxBC) xxBC.bay_dh = null;
          }
        }
        if (nh === "xe" && ctx.laXuong && ctx.laXuong(t)) {
          if (typeof ctx.epXuongVaoNuoc === "function") ctx.epXuongVaoNuoc(t);
          // 0419e (Đợt R): Kéo thả xuồng lên nạn nhân dưới nước (≤ 18 m) -> tự giao việc cứu đuối!
          const nnGan = (ctx.S.cuu_nan || []).find(c => c.duoi_nuoc && kc([c.lat, c.lng], [t.lat, t.lng]) <= 18);
          if (nnGan && typeof ctx.giaoViecChoXe === "function") {
            ctx.giaoViecChoXe("tb", t.id, "nan_nhan", nnGan.id, true);
            nnGan.tb_cuu = t.id; nnGan.xe = null; nnGan.cach_nuoc = "cheo_xuong";
            if (typeof ctx.nhac === "function") ctx.nhac("✅ Đã giao xuồng cứu nạn nhân dưới nước (kéo thả).", 3500);
          }
        } else if (nh === "xe") {
          kiemVaDayChoDoXe("tb", t, false);
          if (t.ma === "xuong_tren_ro_mooc" && t.cho_xuong_id != null) {
            const xuK = (ctx.S.thiet_bi || []).find(v => v.id === t.cho_xuong_id);
            if (xuK) {
              const bmK = typeof ctx.bamMepNuoc === "function" ? ctx.bamMepNuoc([t.lat, t.lng], 120) : null;
              xuK.ben_ha_tay = bmK ? bmK.p : [t.lat, t.lng];
            }
          }
        }
        if (laXeBon(t) && t.tru_id != null) { const tr = (ctx.S.thiet_bi || []).find(v => v.id === t.tru_id); if (!tr || kc([tr.lat, tr.lng], [q.lat, q.lng]) > (tr.ma === "nguon_nuoc" ? 9.5 : KC_NOI_TRU)) { t.tru_id = null; t.voi_tru = null; } else tuNoiTru(t, true); }
        bayXe(); doi(); if (typeof ctx.ghiLichSu === "function") ctx.ghiLichSu();
      }); // 04/12: kéo không tự nối trụ mới
      mk.addTo(lopVe);
    });
  }
  const NHIEM_VU_GOI_Y = {
    xe_thang: ["Phun nước trên cao", "Cứu người trên cao"],
    y_te: ["Sơ cứu nạn nhân", "Chuyển viện 115", "Trực cấp cứu"],
    csgt: ["Phân luồng giao thông", "Mở đường xe chữa cháy", "Chốt chặn ngã tư"],
    dien_luc: ["Cắt điện khu vực cháy", "Kiểm tra an toàn lưới điện"],
    dan_phong: ["Cảnh giới vòng ngoài", "Hướng dẫn sơ tán", "Bảo vệ tài sản"],
    bien_phong: ["Dập mép lửa cháy rừng", "Mở đường băng cản lửa", "Cảnh giới vòng ngoài"],
    kiem_lam: ["Dẫn đường rừng", "Dập mép lửa cháy rừng", "Mở đường băng cản lửa", "Cảnh giới vòng ngoài"],
    canh_gioi: ["Khoanh vùng nguy hiểm", "Giữ trật tự hiện trường"],
    xe: ["Phun nước trên cao", "Cứu người trên cao", "Trực sẵn sàng", "Tiếp nước", "Chiếu sáng hiện trường", "Hút khói", "Phá dỡ, mở lối"],
  };
  function soDoXeThang(t, gocCan, vuon) { // nhìn từ trên: xe, cần vươn, vòng 18,1 m (giỏ 300 kg) và 23 m (tựa đầu), lửa
    const k = 3, C = 80, h = +t.huong || 0, rad = a => (a - 90) * Math.PI / 180, P = (r, a) => [C + r * k * Math.cos(rad(a)), C + r * k * Math.sin(rad(a))];
    const dm = window.HinhVe && HinhVe.DM.xe.xe_thang_than, D_ = dm ? dm.dai_m : 10.5, R_ = dm ? dm.rong_m : 2.5;
    const [ex, ey] = P(vuon, gocCan); let lua = "";
    if (ctx.S.chay) { const dL = kc([t.lat, t.lng], [ctx.S.chay.lat, ctx.S.chay.lng]), hL = huong([t.lat, t.lng], [ctx.S.chay.lat, ctx.S.chay.lng]), [fx, fy] = P(Math.min(dL, 25), hL); lua = `<text x="${fx}" y="${fy + 5}" font-size="14" text-anchor="middle">🔥</text>${dL > 25 ? `<text x="${fx}" y="${fy + 17}" font-size="8" text-anchor="middle" fill="#b3200c">${fmt(dL, 0)} m</text>` : ""}`; }
    return `<svg class="so-do-xe-thang" viewBox="0 0 160 160" width="160" height="160"><circle cx="${C}" cy="${C}" r="${23 * k}" fill="#eef2f7" stroke="#9aa5b1" stroke-dasharray="4 3"/><circle cx="${C}" cy="${C}" r="${18.1 * k}" fill="#dff3e6" stroke="#2fbf5e" stroke-dasharray="4 3"/>
      <rect x="${C - R_ * k / 2}" y="${C - D_ * k / 2}" width="${R_ * k}" height="${D_ * k}" rx="2" fill="#d8262b" transform="rotate(${h} ${C} ${C})"/>
      <line x1="${C}" y1="${C}" x2="${ex}" y2="${ey}" stroke="#333" stroke-width="3" stroke-linecap="round"/><rect x="${ex - 4}" y="${ey - 3}" width="8" height="6" fill="#ffd24a" stroke="#333"/>${lua}
      <text x="${C}" y="${C - 18.1 * k + 10}" font-size="8" text-anchor="middle" fill="#1e8a44">18,1 m</text><text x="${C}" y="${C - 23 * k + 8}" font-size="8" text-anchor="middle" fill="#667">23 m</text></svg>`;
  }
  function vongXoayHuong(id, loai, hDo) {
    const h = Math.round(+hDo || 0) % 360;
    const dirs = [[0, "B 0°"], [45, "ĐB"], [90, "Đ 90°"], [135, "ĐN"], [180, "N 180°"], [225, "TN"], [270, "T 270°"], [315, "TB"]];
    return `<div class="la-ban"><svg viewBox="0 0 64 64" width="60" height="60" style="flex:none"><circle cx="32" cy="32" r="29" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5"/><text x="32" y="10" font-size="8" text-anchor="middle" fill="#64748b">B</text><g transform="rotate(${h} 32 32)"><rect x="25" y="16" width="14" height="32" rx="3" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/><polygon points="32,8 37,17 27,17" fill="#facc15"/></g></svg><div class="la-ban-nut">${dirs.map(([g, n]) => `<button type="button" data-xoay-huong="${loai}:${id}:${g}" class="${Math.abs(((h - g + 540) % 360) - 180) < 23 ? "dang" : ""}">${n}</button>`).join("")}</div></div>`;
  }
  const HINH_GIAO_VIEC_XE = {
    xe_thang: ["dam_chay", "nan_nhan"],
    xe_cnch: ["nan_nhan", "vat_can", "cau_dao"],
    xe_cuu_thuong: ["nan_nhan", "cang"],
    xe_chieu_sang: ["den_chieu_sang"],
    xe_hut_khoi: ["quat_hut_khoi"],
    xe_cho_nuoc: ["nguon_nuoc", "xe_chua_chay", "nan_nhan"],
    xe_tram_bom: ["tru_nuoc", "xe_chua_chay"],
    xe_dien_luc: ["cau_dao"],
    xe_cau: ["vat_can"],
    xe_xuc: ["vat_can"],
    xe_cho_quan: ["vat_can", "chay_vung", "duong_bang"],
    xe_csgt: ["vat_can", "canh_gioi"],
    mo_to_csgt: ["vat_can", "canh_gioi"],
    xuong_tren_ro_mooc: ["xuong_cuu_nan", "nan_nhan_duoi_nuoc"],
  };
  // Nhãn việc phù hợp bên dưới ô triển khai.
  function viecHopLoaiXeHtml(t) {
    const coLua = dsDam().length > 0, coNN = (ctx.S.cuu_nan || []).length > 0, coVC = (ctx.S.vat_can || []).length > 0, coCD = (ctx.S.cau_dao || []).length > 0;
    const coXeCC = ctx.S.xe.length > 0, coTru = (ctx.S.thiet_bi || []).some(q => q.ma === "tru_nuoc");
    const nut = (icon_, ten, ok, lyDo) => `<span class="nhan-viec-ht${ok ? "" : " mo-viec"}" style="display:inline-flex;align-items:center;gap:3px;font-size:11px;padding:2px 7px;border-radius:99px;background:var(--mat2);color:${ok ? "var(--chu)" : "var(--nhat)"};border:1px solid var(--vien)" title="${esc(ok ? "Bấm 🎯 Giao việc rồi bấm mục tiêu này trên bản đồ" : lyDo)}">${icon_} ${esc(ten)}</span>`;
    const ds = [];
    if (laXeBon(t) || t.ma === "xe_tram_bom") {
      ds.push(nut("💧", "Cấp nước cho xe", coXeCC, "Chưa có xe chữa cháy, thả ở bước 3"));
      ds.push(nut("🚰", "Lấy nước trụ", coTru, "Chưa có trụ nước, thả ở bước 2"));
      if (t.ma === "xe_cho_nuoc") ds.push(nut("🚑", "Cứu nạn nhân", coNN, "Chưa có nạn nhân, thả ở bước 2"));
    } else if (t.ma === "xe_thang") {
      ds.push(nut("💧", "Phun nước trên cao", coLua, "Chưa có đám cháy, thả ở bước 2"));
      ds.push(nut("🚑", "Cứu người trên cao", coNN, "Chưa có nạn nhân, thả ở bước 2"));
    } else if (t.ma === "xe_cnch") {
      ds.push(nut("🚑", "Cứu nạn nhân", coNN, "Chưa có nạn nhân, thả ở bước 2"));
      ds.push(nut("🪓", "Dọn vật cản / phá khóa cổng", coVC || (ctx.S.cong || []).some(c => c.bi_khoa), "Chưa có vật cản/cổng khóa"));
      ds.push(nut("⚡", "Cắt điện / khóa gas", coCD, "Chưa có cầu dao/van gas, thả ở bước 2"));
    } else if (t.ma === "xe_cuu_thuong") {
      ds.push(nut("🚑", "Sơ cứu & chuyển viện", coNN, "Chưa có nạn nhân, thả ở bước 2"));
    } else if (t.ma === "xe_chieu_sang") {
      ds.push(nut("🔦", "Chiếu sáng khu vực (bấm chỗ trên bản đồ)", true, ""));
    } else if (t.ma === "xe_hut_khoi") {
      ds.push(nut("💨", "Hút khói khu vực (bấm chỗ trên bản đồ)", true, ""));
    } else if (t.ma === "xe_dien_luc") {
      ds.push(nut("⚡", "Cắt cầu dao / khóa gas", coCD, "Chưa có cầu dao/van gas, thả ở bước 2"));
    } else if (t.ma === "xe_cau" || t.ma === "xe_xuc" || t.ma === "xe_cho_quan") {
      ds.push(nut("🪓", "Dọn vật cản / phá khóa cổng", coVC || (ctx.S.cong || []).some(c => c.bi_khoa), "Chưa có vật cản/cổng khóa"));
    } else if (t.ma === "xe_csgt" || t.ma === "mo_to_csgt") {
      ds.push(nut("🚧", "Dời ô tô đỗ / giải tán đám đông", coVC, "Chưa có vật cản giao thông"));
    }
    return ds.length ? `<div class="chip-tb" style="margin:4px 0 6px;gap:4px">${ds.join("")}</div>` : "";
  }
  function viecDaGiaoTbHtml(t, nutThem) {
    const dsG = (ctx.S.viec_giao || []).filter(g => g.loai_xe === "tb" && String(g.xe_id) === String(t.id));
    if (!dsG.length) return "";
    const dsV = dsViecCanXuLy();
    const MAU_BUOC_TB = ["#dc2626", "#2563eb", "#16a34a", "#d97706", "#7c3aed"];
    return `<div class="tt-viec" style="margin:6px 0"><div class="tt-dau"><h3>Việc đã giao (${dsG.length})</h3><small>bấm ✕ để bỏ việc</small></div>`
      + dsG.map((g, i) => {
        const v = dsV.find(q => q.loai === g.loai_viec && String(q.id) === String(g.viec_id));
        const ic = v ? v.icon : (g.loai_viec === "chieu_sang" ? "🔦" : g.loai_viec === "hut_khoi" ? "💨" : "•");
        const ten = g.loai_viec === "chay" ? `Chữa cháy · ${v ? v.ten : "đám cháy"}`
          : g.loai_viec === "nan_nhan" ? `Cứu ${v ? v.ten.toLowerCase() : "nạn nhân"}`
          : g.loai_viec === "chieu_sang" ? "Chiếu sáng khu vực"
          : g.loai_viec === "hut_khoi" ? "Hút khói khu vực"
          : (v ? v.ten : g.loai_viec);
        const mauB = MAU_BUOC_TB[Math.min(MAU_BUOC_TB.length - 1, i)];
        return `<div class="tt-dong" data-chon-viec-giao="${g.id}"><em style="background:${mauB};color:#fff">${i + 1}</em><span>${ic} ${esc(ten)}</span><button type="button" data-bo-viec-giao="${g.id}" title="Bỏ việc">✕</button></div>`;
      }).join("") + nutThem + `</div>`;
  }
  function bangThietBi(t) {
    const nh = t.nhom || "thiet_bi", d = HinhVe.DM[nh][t.ma];
    const nhay = ctx.xeVuaTha && ctx.xeVuaTha.loai === "tb" && ctx.xeVuaTha.id === t.id;
    const dangGiaoTb = ctx.xeDangGiao && ctx.xeDangGiao.loai_xe === "tb" && ctx.xeDangGiao.xe_id === t.id;
    const _nc = window.AppModules.nutChon;
    let h = dauThe((nh === "xe" ? "🚒 " : nh === "nguoi" ? "🤝 " : "🧰 ") + esc(nh === "xe" && t.ten_rieng ? t.ten_rieng : d.ten));
    if (nh === "xe") h += ctx.oTenXe("tb", t, d.ten);
    h += ctx.thietBiLe.khung(t);
    if (nh === "xe") {
      const tapp = ctx.thietBiLe.lichXe(t);
      const giao = t.ma !== "xe_chi_huy";
      const minhHoa = ctx.laXuong(t) ? ["nan_nhan_duoi_nuoc", "phao_tron", "chay_thuyen"] : HINH_GIAO_VIEC_XE[t.ma];
      const dsGiao = viecDaGiaoTbHtml(t, giao ? ctx.oGiaoViecXe("tb", t.id, { dang: dangGiaoTb, daCoViec: true }) : "");
      h += (giao ? dsGiao || ctx.oGiaoViecXe("tb", t.id, { dang: dangGiaoTb, nhay, minhHoa })
        : `<p class="goi-y" style="margin:4px 0">Sở chỉ huy hiện trường (tự dựng cờ Ch khi tới).</p>` + dsGiao)
        + viecHopLoaiXeHtml(t)
        + `<div class="so-to"><div><small>Tới phút</small><b>${tapp.length ? fmt(tapp[0].toi) : t.duong_xe ? fmt(+t.t_den || 0) : "—"}</b></div><div><small>Chạy</small><b>${tapp.length ? fmt((t.L_den || 0) + tapp.reduce((n, l) => n + l.len, 0), 0) : t.duong_xe ? fmt(t.L_den || 0, 0) : "—"}<i> m</i></b></div></div>${t.loi ? `<p class="canh">${esc(t.loi)}</p>` : ""}`;
      if (ctx.thietBiLe.tuXuLy(t) && !tapp.length) h += '<p class="canh">Chưa có đường cho xe tiếp cận mục tiêu.</p>';
      if (laXeBon(t) || t.ma === "xe_tram_bom") {
        const daCap = new Set(dsVoiCapXeBon(t).map(q => q.key));
        const dsThang = (ctx.S.thiet_bi || []).filter(q => q.nhom === "xe" && q.ma === "xe_thang");
        h += `<h3>Cấp nước cho xe</h3><div class="chip-tb">`
          + ctx.S.xe.filter(x => !mauXe(x.mau).khieng_tay).map(x => {
            const k_ = "xe:" + x.id, on = daCap.has(k_);
            return _nc({ attrs: `data-bon-cap="${t.id}:${k_}"`, dang: on, ma: x.mau, icon: "🚒", label: `Xe ${ctx.S.xe.indexOf(x) + 1} (${fmt(kc([t.lat, t.lng], [x.lat, x.lng]), 0)} m)` });
          }).join("")
          + dsThang.map((th, idx) => {
            const k_ = "tb:" + th.id, on = daCap.has(k_);
            return _nc({ attrs: `data-bon-cap="${t.id}:${k_}"`, dang: on, ma: th.ma, icon: "🪜", label: `Xe thang${dsThang.length > 1 ? " " + (idx + 1) : ""} (${fmt(kc([t.lat, t.lng], [th.lat, th.lng]), 0)} m)` });
          }).join("")
          + `</div>`;
      }
      const kipK = kipXeKhac(t);
      if (kipK.length) {
        const dsXuDD = (ctx.S.thiet_bi || []).filter(q => ctx.laXuong && ctx.laXuong(q) && q.dieu_dong_tu && q.dieu_dong_tu.loai === "tb" && String(q.dieu_dong_tu.id) === String(t.id));
        const sucCho = sucChoXeKhac(t);
        h += `${t.ma === "xe_cho_quan" ? `<label class="dong"><span>Sức chở mô phỏng (kể cả lái xe)</span><input type="number" min="2" max="100" value="${sucCho}" data-tb="${t.id}" data-f="suc_cho"></label>` : ""}
          <div class="dong" style="margin-top:8px"><h3 style="margin:0">Kíp người (${kipK.length}${t.ma === "xe_cho_quan" ? "/" + sucCho : ""})</h3><span class="sua-sl"><button data-tb-kip-doi="${t.id}:-1" title="Giảm">−</button><em>${kipK.length}</em><button data-tb-kip-doi="${t.id}:1" title="Tăng"${kipK.length >= sucCho ? " disabled" : ""}>＋</button></span></div>`
          + (dsXuDD.length ? `<div class="chip-tb" style="margin-bottom:4px">${dsXuDD.map(q => `<span class="nuoc-tt bat">🚤 Điều ${q.dieu_dong_tu.so} chiến sĩ → ${esc(tenNganXeViec("tb", q.id))} <button type="button" data-xuong-nguon="${q.id}:" title="Thu hồi kíp khỏi xuồng">✕</button></span>`).join("")}</div>` : "")
          + daiGioKipMini("tb", t, kipK);
      }
      if (t.ma === "xuong_tren_ro_mooc") {
        const xuGanR = t.cho_xuong_id != null ? (ctx.S.thiet_bi || []).find(q => q.id === t.cho_xuong_id && ctx.laXuong && ctx.laXuong(q)) : null;
        const dsXuSan = (ctx.S.thiet_bi || []).filter(q => q.nhom === "xe" && ctx.laXuong && ctx.laXuong(q));
        const dsMauXu = [
          ["xuong_cuu_nan", "Xuồng ST-450", "hinh/o2d/xuong_cuu_nan.svg?v=0421m", "hinh/xe/xuong_cuu_nan.png"],
          ["ca_no", "Ca nô ST-660", "hinh/o2d/ca_no.svg?v=0421m", "hinh/xe/ca_no.png"],
          ["xuong_hoi", "Xuồng hơi", "hinh/o2d/xuong_hoi.svg?v=0421m", "hinh/xe/xuong_hoi.png"],
        ];
        h += `<h3 style="margin-top:8px">Xuồng chở trên rơ-moóc${GD("Kéo trực tiếp thẻ xuồng ra mặt nước để đặt đúng vị trí, hoặc bấm để thả/đổi nhanh.")}</h3><div class="luoi-the">`
          + dsMauXu.map(([maX, tenX, src2d, fbSrc]) => {
            const dangCh = !!(xuGanR && xuGanR.ma === maX);
            return `<div class="o-the tb${dangCh ? " dang" : ""}" draggable="true" data-mon="tb:xe/${maX}" data-ro-mooc-xe="${t.id}" data-ro-mooc-mau="${t.id}:${maX}" title="Kéo thả trực tiếp xuống mặt nước, hoặc bấm để thả/đổi nhanh">${anh(src2d, fbSrc)}<b>${esc(tenX)}</b><small>${dangCh ? "Đang chở ✓" : "Kéo ra nước"}</small></div>`;
          }).join("")
          + `</div>`
          + (xuGanR
            ? `<p class="goi-y">🚛 Đang chở <b>${esc(tenNganXeViec("tb", xuGanR.id))}</b> → hạ xuống bến sát xe ở phút <b>${fmt(+xuGanR.t_ha_xong || 0)}'</b>. <button type="button" class="nut-nho" data-ro-mooc-bo="${t.id}" style="margin-left:4px">✕ Tháo gắn</button></p>`
            : `<p class="goi-y">Kéo thẻ xuồng ở trên thả thẳng xuống mặt nước (hoặc bấm 1 chạm để thả sát xe), hoặc ghép xuồng có sẵn:</p>`)
          + (!xuGanR && dsXuSan.length ? `<div class="chip-tb">${dsXuSan.map(q => _nc({ attrs: `data-ro-mooc-ghep="${t.id}:${q.id}"`, ma: q.ma, icon: "⚓", label: `Ghép ${tenNganXeViec("tb", q.id)}` })).join("")}</div>` : "");
      }
      const laXu = !!(ctx.laXuong && ctx.laXuong(t));
      const laKeoDen = !!(ctx.laXuongKeoDen && ctx.laXuongKeoDen(t));
      if (laXu && T.XUONG_THONG_SO && T.XUONG_THONG_SO[t.ma]) {
        const xs = T.XUONG_THONG_SO[t.ma], xh = T.XUONG_HANG;
        const vThucKmh = xs.v_max_kmh * xh.he_so_toc_do_cuu_nan;
        const tHaP = xh.t_ha_xuong_phut[t.ma] || 3.0;
        const lk = lichKipXuong(t);
        h += `<h3>Cách đưa xuồng</h3><div class="chip-tb">`
          + _nc({ attrs: `data-xuong-che-do="${t.id}:tai_cho"`, dang: !laKeoDen, icon: "⚓", label: "Có sẵn tại chỗ" })
          + _nc({ attrs: `data-xuong-che-do="${t.id}:keo_den"`, dang: laKeoDen, icon: "🚛", label: "Xe kéo rơ-moóc tới bến" })
          + `</div>`
          + (!laKeoDen
            ? `<p class="goi-y" style="margin-top:4px">⚓ Điểm neo: <b>${Array.isArray(t.diem_neo) ? "chọn tay" : "tự động (mép bờ gần xe)"}</b> — kéo ⚓ trên bờ để đổi.${Array.isArray(t.diem_neo) ? ` <button type="button" class="nut-nho" data-xuong-neo-auto="${t.id}" style="margin-left:4px">↺ Auto</button>` : ""}</p>`
            : "");
        const dsXeNguon = (ctx.S.xe || []).map((v, i) => ({ loai: "xe", id: v.id, ma: v.mau, ic: "🚒", ten: `Xe ${i + 1}`, max: Math.max(1, (v.kip != null ? +v.kip : 6) - 1) }))
          .concat((ctx.S.thiet_bi || []).filter(v => v.nhom === "xe" && !(ctx.laXuong && ctx.laXuong(v)) && kipXeKhac(v).length >= 2)
            .map(v => ({ loai: "tb", id: v.id, ma: v.ma, ic: "🚐", ten: tenNganXeViec("tb", v.id), max: Math.max(1, kipXeKhac(v).length - 1) })));
        const chonKey = lk ? `${lk.loai}:${lk.id}` : "";
        h += `<div class="dong" style="margin-top:12px"><h3 style="margin:0">Kíp điều động lên xuồng (${lk ? lk.so : 0})</h3>`
          + (lk ? `<span class="sua-sl"><button data-xuong-so="${t.id}:-1" title="Giảm">−</button><em>${lk.so}</em><button data-xuong-so="${t.id}:1" title="Tăng">＋</button></span>` : "")
          + `</div>`
          + `<div class="chip-tb">${_nc({ attrs: `data-xuong-nguon="${t.id}:"`, dang: !chonKey, label: "Không (0)" })}`
          + dsXeNguon.map(o => _nc({ attrs: `data-xuong-nguon="${t.id}:${o.loai}:${o.id}"`, dang: chonKey === `${o.loai}:${o.id}`, ma: o.ma, icon: o.ic, label: o.ten })).join("")
          + `</div>`
          + (lk
            ? (() => {
              const coPhunX = !!(t.co_bom_chua_chay || (ctx.S.tuyen || []).some(q => q.ra_xuong === t.id));
              const kipDD = Array.from({ length: lk.so }, (_, i) => ({
                so: i + 1,
                vai: i === 0 ? "lai_xe" : (i === 1 && lk.so >= 3 ? "chi_huy" : ("so_" + i)),
                viec: i === 0 ? `lái xuồng (${lk.tenSrc})` : (i === 1 && lk.so >= 3 ? `chỉ huy trên xuồng (${lk.tenSrc})` : (coPhunX ? `cầm lăng / cứu nạn (${lk.tenSrc})` : `cứu nạn trên xuồng (${lk.tenSrc})`)),
              }));
              return daiGioKipMini("tb", t, kipDD)
                + `<p class="goi-y">👮 Điều <b>${lk.so} chiến sĩ</b> từ <b>${esc(lk.tenSrc)}</b> (đi bộ ${fmt(lk.LBo, 0)} m) · lên xuồng sẵn sàng ở phút <b>${fmt(lk.tLenXuong)}'</b> ${GD()}.</p>`;
            })()
            : `<p class="canh">⚠️ Xuồng đang trống (0 người) — chọn xe bên trên hoặc bấm <b>🎯 Giao việc</b> từ xe chữa cháy chỉ thẳng vào xuồng để điều động.</p>`);
        const tVoiX = (ctx.KQ && ctx.KQ.tuyen || []).find(q => q.goc && q.goc.ra_xuong === t.id);
        const gVoiX = tVoiX ? tVoiX.goc : (ctx.S.tuyen || []).find(q => q.ra_xuong === t.id);
        const dsXeVoi = (ctx.S.xe || []).map((v, i) => ({ id: v.id, ma: v.mau, ten: `Xe ${i + 1}` }));
        let voiNoiHtml = "";
        if (dsXeVoi.length) {
          voiNoiHtml += `<h3>Kéo vòi nổi cấp nước ra xuồng</h3><div class="chip-tb">`
            + _nc({ attrs: `data-xuong-voi="${t.id}:"`, dang: !gVoiX, label: "Không" })
            + dsXeVoi.map(o => _nc({ attrs: `data-xuong-voi="${t.id}:${o.id}"`, dang: !!(gVoiX && String(gVoiX.xe) === String(o.id)), ma: o.ma, icon: "💧", label: o.ten })).join("")
            + `</div>`;
        }
        if (gVoiX) {
          const idxXeX = ctx.S.xe.findIndex(v => v.id === gVoiX.xe);
          const vx_ = (tVoiX && tVoiX.vx) || (T.tinhVoiRaXuong ? T.tinhVoiRaXuong({ L_bo_m: gVoiX.L_bo_m || 0, L_nuoc_m: gVoiX.L_nuoc_m || 0, v_dong_ms: ctx.S.dong_chay ? +ctx.S.dong_chay.v_ms : 0 }) : null);
          const soPhao = vx_ && vx_.so_phao != null ? vx_.so_phao : Math.max(1, Math.ceil((gVoiX.L_nuoc_m || 0) / 3.5));
          const cbPL = (vx_ && vx_.canh_bao_phan_luc) ? esc(vx_.canh_bao_phan_luc) : "Phản lực lăng phun trên xuồng cần 2 chiến sĩ ghì chắc và giữ ổn định mũi xuồng";
          voiNoiHtml += `<p class="goi-y">🚤 <b>Đang nhận vòi nổi từ Xe ${idxXeX >= 0 ? idxXeX + 1 : "?"}</b> · bờ ${fmt(gVoiX.L_bo_m || 0, 0)} m + nước ${fmt(gVoiX.L_nuoc_m || 0, 0)} m · ${soPhao} phao đỡ.<br>${cbPL} ${GD()}.</p>`;
        }
        h += `<label style="display:block;margin:6px 0;font-weight:600"><input type="checkbox" data-tb-chk="${t.id}" data-f="co_bom_chua_chay" ${t.co_bom_chua_chay ? "checked" : ""}> 🚒 Chở máy bơm chữa cháy (hút nước sông tại chỗ, 7,4 l/s)</label>`
          + (t.co_bom_chua_chay ? `<p class="goi-y">Dùng bơm Tohatsu VC72AS + 1 lăng A 19 mm (7,4 l/s, tầm 21 m từ du_lieu.js); bố trí trên xuồng là ${GD()}.</p>` : "")
          + voiNoiHtml
          + (laKeoDen
            ? `<div class="so-to"><div><small>Tới bến</small><b>${fmt(t.t_toi_ben != null ? t.t_toi_ben : 0)}<i>'</i></b></div><div><small>Hạ xuồng</small><b>+${fmt(tHaP)}<i>'</i></b></div><div><small>Tới vị trí</small><b>${fmt(t.t_den != null ? t.t_den : 0)}<i>'</i></b></div></div>`
            : `<div class="so-to"><div><small>Bố trí</small><b>Tại chỗ</b></div><div><small>Kíp lên xuồng</small><b>${lk ? `${fmt(lk.tLenXuong)}<i>'</i>` : "Chờ người"}</b></div></div>`)
          + `<p class="goi-y"><b>Thông số:</b> ${fmt(xs.dai_m, 2)} × ${fmt(xs.rong_m, 2)} m${xs.rong_gia_dinh ? " (rộng giả định)" : ""} · chở tối đa <b>${xs.suc_cho} người</b> · tối đa ${xs.v_max_kn} hải lý/h (~${fmt(xs.v_max_kmh, 1)} km/h${xs.v_gia_dinh ? ", giả định" : ""}).<br>`
          + `<b>Cơ động cứu nạn:</b> ~${fmt(vThucKmh, 1)} km/h (${Math.round(xh.he_so_toc_do_cuu_nan * 100)}% tốc độ tối đa ${GD()})${laKeoDen ? ` · Chở tới bến bằng ${esc(xh.xe_cho_mac_dinh)}` : ""}.<br>`
          + `Nguồn: ${esc(xs.nguon_csv)}.</p>`;
      }
      const xpDs = dsXP();
      h += `<details class="chi-tiet" open><summary>⚙ ${laXu && !laKeoDen ? "Hướng xuồng & thiết bị" : "Hướng xe, xuất phát & thiết bị"}</summary>`
        + vongXoayHuong(t.id, "tb", t.huong || 0)
        + `<div class="dong"><label>Hướng chi tiết</label><span><input type="range" min="0" max="359" value="${t.huong || 0}" data-tb="${t.id}" data-f="huong"> ${t.huong || 0}°</span></div>`
        + (t.ma === "xe_thang" ? (`<div class="dong"><label>Góc xoay cần</label><span><input type="range" min="0" max="359" value="${t.goc_can != null ? +t.goc_can : (+t.huong || 0)}" data-tb="${t.id}" data-f="goc_can"> ${t.goc_can != null ? +t.goc_can : (+t.huong || 0)}°</span></div>`
          + `<div class="dong"><label>Độ vươn ngang</label><span><input type="range" min="4" max="23" step="0.5" value="${t.vuon_m != null ? +t.vuon_m : 12}" data-tb="${t.id}" data-f="vuon_m"> ${fmt(t.vuon_m != null ? +t.vuon_m : 12, 1)} m</span></div>`
          + `<label style="display:block;margin:4px 0"><input type="checkbox" data-tb-chk="${t.id}" data-f="hien_vung" ${t.hien_vung !== false ? "checked" : ""}> Hiện vùng với tới</label>` + soDoXeThang(t, t.goc_can != null ? +t.goc_can : (+t.huong || 0), t.vuon_m != null ? +t.vuon_m : 12)) : "")
        + (!laXu || laKeoDen ? (`<h3>Điểm xuất phát</h3>` + (xpDs.length ? `<div class="chip-tb">${_nc({ attrs: `data-tb-xp="${t.id}:"`, dang: t.xp == null || t.xp === "", label: "Tự động" })}${xpDs.map((o, i) => _nc({ attrs: `data-tb-xp="${t.id}:${o.id}"`, dang: String(t.xp) === String(o.id), icon: "🚩", label: `Điểm ${i + 1}` })).join("")}</div>` : `<p class="goi-y">Chưa cắm 🚩 Điểm xuất phát.</p>`)) : "")
        + cayTrangBiXeHoTro(t) + `</details>`;
      return h;
    }
    if (nh === "nguoi" || t.ma === "may_bom_noi") {
      if (t.ma === "kiem_lam") {
        const dsXeDan = (ctx.S.xe || []).map((x, i) => ({ k: "xe:" + x.id, ma: x.mau, ic: "🚒", ten: "Xe " + (i + 1) }))
          .concat((ctx.S.thiet_bi || []).filter(q => q.nhom === "xe").map(q => ({ k: "tb:" + q.id, ma: q.ma, ic: "🚐", ten: tenNganXeViec("tb", q.id) })));
        h += `<h3>🧭 Dẫn đường rừng cho đơn vị ${GD("Kiểm lâm đi trước dẫn đường về phía cháy rừng và hô \"Theo tôi!\" (giả định).")}</h3><div class="chip-tb">`
          + _nc({ attrs: `data-kl-dan-duong="${t.id}:"`, dang: !t.dan_duong_xe, label: "Không dẫn" })
          + _nc({ attrs: `data-kl-dan-duong="${t.id}:chung"`, dang: t.dan_duong_xe === "chung", icon: "🌲", label: "Dẫn đường chung" })
          + dsXeDan.map(o => _nc({ attrs: `data-kl-dan-duong="${t.id}:${o.k}"`, dang: t.dan_duong_xe === o.k, ma: o.ma, icon: o.ic, label: o.ten })).join("")
          + `</div>`;
      }
      const dsGiao = viecDaGiaoTbHtml(t, ctx.oGiaoViecXe("tb", t.id, { dang: dangGiaoTb, daCoViec: true }));
      h += dsGiao || ctx.oGiaoViecXe("tb", t.id, { dang: dangGiaoTb, minhHoa: ["nan_nhan", "vat_can", "canh_gioi"] });
    }
    const thaoTac = ctx.thietBiLe.cfgCua(t);
    if (!thaoTac?.tam && thaoTac?.kieu !== "day") {
      h += `<div class="dong"><label>Hướng chi tiết</label><span><input type="range" min="0" max="359" value="${t.huong || 0}" data-tb="${t.id}" data-f="huong"> ${t.huong || 0}°</span></div>`;
    }
    if (nh === "thiet_bi" && TAC_DUNG_TB[t.ma]) {
      const cfg = TAC_DUNG_TB[t.ma], tSS = tSanSangTB(t);
      h += `<div class="tac-dung-tb" style="margin:6px 0 2px;padding:6px 9px;border-radius:8px;background:var(--mat2);border:1px solid var(--vien);font-size:12px;line-height:1.45;color:var(--chu)"><b style="display:block;font-size:11px;color:var(--phu);text-transform:uppercase;letter-spacing:.04em;margin-bottom:2px">Tác dụng</b>${esc(cfg.tom_tat)}</div>`
        + (laBinhCC(t) ? (() => { // 0417j: thẻ bình nói đúng theo lichBinh (ai cầm, phút phun) thay cho "sẵn sàng" chung
          const lb = lichBinh(t);
          const cau = lb && lb.phun ? `${lb.nguon === "co_so" ? "PCCC cơ sở cầm" : "Chiến sĩ mang tới"}, phun phút <b>${fmt(lb.tPhun)}</b>–<b>${fmt(lb.tHet)}</b>`
            : (lb ? "Mang tới đặt sẵn, ngoài tầm phun: không tính dập" : "Chưa ai được giao cầm bình: không tính dập (giao cho PCCC cơ sở)");
          return `<p class="goi-y">${cau}. Nguồn: ${esc(cfg.nguon)}</p>`;
        })() : `<p class="goi-y">Sẵn sàng ở phút <b>${fmt(tSS)}</b> (triển khai ${fmt(cfg.t_trien_khai * 60, 0)} s). Nguồn: ${esc(cfg.nguon)}</p>`);
    }
    if (nh === "thiet_bi" && (t.ma === "tru_nuoc" || t.ma === "may_bom_noi" || t.ma === "nguon_nuoc")) {
      const dsBon = (ctx.S.thiet_bi || []).filter(laXeBon);
      const laMo = t.ma === "nguon_nuoc";
      if (t.ma === "may_bom_noi") {
        const cdB = t.che_do_bom || "cap_xe";
        const dsXuB = (ctx.S.thiet_bi || []).filter(q => q.nhom === "xe" && ctx.laXuong && ctx.laXuong(q));
        const dsNgB = (ctx.S.xe || []).map((v, i) => ({ loai: "xe", id: v.id, ma: v.mau, ic: "🚒", ten: `Xe ${i + 1}` }))
          .concat((ctx.S.thiet_bi || []).filter(v => v.nhom === "xe" && !(ctx.laXuong && ctx.laXuong(v)) && kipXeKhac(v).length >= 2)
            .map(v => ({ loai: "tb", id: v.id, ma: v.ma, ic: "🚐", ten: tenNganXeViec("tb", v.id) })));
        const kKem = t.di_kem_xuong != null ? `xu:${t.di_kem_xuong}` : (t.xe != null ? `xe:${t.xe}` : "");
        h += `<h3>Bơm đi kèm theo</h3><div class="chip-tb">`
          + _nc({ attrs: `data-bom-noi-kem="${t.id}:"`, dang: !kKem, label: "Tại chỗ" })
          + dsXuB.map(q => _nc({ attrs: `data-bom-noi-kem="${t.id}:xu:${q.id}"`, dang: kKem === `xu:${q.id}`, ma: q.ma, icon: "🚤", label: tenNganXeViec("tb", q.id) })).join("")
          + (ctx.S.xe || []).map((v, i) => _nc({ attrs: `data-bom-noi-kem="${t.id}:xe:${v.id}"`, dang: kKem === `xe:${v.id}`, ma: v.mau, icon: "🚒", label: `Xe ${i + 1}` })).join("")
          + `</div>`
          + `<h3>Chế độ bơm nổi</h3><div class="chip-tb">`
          + _nc({ attrs: `data-bom-noi-che-do="${t.id}:cap_xe"`, dang: cdB === "cap_xe", ma: "xe_chua_chay", icon: "🚛", label: "Hút cấp lên xe" })
          + _nc({ attrs: `data-bom-noi-che-do="${t.id}:cap_xuong"`, dang: cdB === "cap_xuong", ma: "xuong_cuu_nan", icon: "🚤", label: "Cấp vòi ra xuồng" })
          + _nc({ attrs: `data-bom-noi-che-do="${t.id}:chua_chay_bo"`, dang: cdB === "chua_chay_bo", icon: "🔥", label: "Kéo vòi lên bờ phun" })
          + `</div>`;
        if (cdB === "cap_xuong") {
          h += `<h3>Chọn xuồng nhận vòi từ bơm nổi</h3><div class="chip-tb">`
            + _nc({ attrs: `data-bom-noi-xuong="${t.id}:"`, dang: t.cap_xuong_id == null, label: "Chưa chọn" })
            + dsXuB.map(q => _nc({ attrs: `data-bom-noi-xuong="${t.id}:${q.id}"`, dang: String(t.cap_xuong_id) === String(q.id), ma: q.ma, icon: "🚤", label: tenNganXeViec("tb", q.id) })).join("")
            + `</div>`
            + (t.cap_xuong_id != null
              ? (() => {
                const xuC = dsXuB.find(q => q.id === t.cap_xuong_id);
                const coNg = xuC && lichKipXuong(xuC);
                return coNg ? `<p class="goi-y">🚤 Đang cấp nước từ bơm nổi lên <b>${esc(tenNganXeViec("tb", xuC.id))}</b> (kíp ${coNg.so} người cầm lăng phun, 7,4 l/s ${GD()}).</p>`
                  : `<p class="canh">⚠️ Xuồng nhận vòi đang trống 0 người — cần điều động chiến sĩ lên xuồng để cầm lăng phun!</p>`;
              })()
              : `<p class="goi-y">Chọn 1 xuồng trên mặt nước để nối vòi nổi từ máy bơm (chiến sĩ trên xuồng sẽ cầm lăng phun).</p>`);
          return h + `<p class="goi-y">Kích thước vẽ ${fmt(d.dai_m, 2)} × ${fmt(d.rong_m, 2)} m${d.uoc ? GD("Cỡ ước để vẽ, chưa có nguồn.") : ""}.</p>`;
        }
        if (cdB === "chua_chay_bo") {
          const kNg = t.nguoi_bom_tu ? `${t.nguoi_bom_tu.loai}:${t.nguoi_bom_tu.id}` : "";
          h += `<h3>Chọn đơn vị cử người cầm lăng (trên bờ)</h3><div class="chip-tb">`
            + _nc({ attrs: `data-bom-noi-nguoi="${t.id}:"`, dang: !kNg, label: "Chưa có người" })
            + dsNgB.map(o => _nc({ attrs: `data-bom-noi-nguoi="${t.id}:${o.loai}:${o.id}"`, dang: kNg === `${o.loai}:${o.id}`, ma: o.ma, icon: o.ic, label: o.ten })).join("")
            + `</div>`
            + (kNg ? `<p class="goi-y">👮 Kéo vòi từ bơm nổi lên bờ, chiến sĩ kéo tiếp vòi về phía lửa (tối đa 40 m) rồi cầm lăng phun theo đội hình đã chọn.</p>`
              : `<p class="canh">⚠️ Máy bơm nổi không tự có người — phải chọn xe cử chiến sĩ cầm lăng trên bờ (hoặc chuyển sang cấp vòi ra xuồng).</p>`)
            + (() => {
              // 0427cl25: hiện số cuộn vòi cần mang + cách chỉnh vòi
              if (!kNg || typeof ctx.langBomNoi !== "function") return "";
              const tSSc = typeof ctx.tSanSangTB === "function" ? ctx.tSanSangTB(t) : ctx.S.t;
              const lgC = ctx.langBomNoi(t, isFinite(tSSc) ? tSSc : 0);
              const sc = lgC && typeof ctx.soCuonBomNoiBo === "function" ? ctx.soCuonBomNoiBo(t, lgC) : null;
              if (!sc) return "";
              return `<div class="so-to"><div><small>Vòi nổi</small><b>${sc.noi}<i> cuộn</i></b></div><div><small>Vòi trên bờ</small><b>${sc.bo}<i> cuộn</i></b></div><div><small>Tổng vòi A</small><b>${sc.tong}<i> cuộn</i></b></div></div>`
                + `<p class="goi-y">Vòi nổi ${fmt(sc.mNoi, 0)} m · trên bờ ${fmt(sc.mBo, 0)} m${sc.them ? ` · thêm ${sc.them} cuộn nhánh cho ${sc.soLang} lăng` : ""} (cuộn 20 m). ✋ Kéo chấm đầu lăng để dời chỗ phun, bấm <b>+</b> trên vòi để uốn.${lgC.tu_chinh ? " Đang dùng chỗ cầm lăng tự chọn (bấm đúp chấm đầu lăng để trả về tự động)." : ""}</p>`
                + (lgC.qua_dai ? `<p class="canh">⚠️ Vòi trên bờ dài ${fmt(sc.mBo, 0)} m, quá 40 m: kéo lâu, tổn thất áp lớn.</p>` : "")
                + (!lgC.ok ? `<p class="canh">⚠️ Chỗ cầm lăng xa lửa quá 21 m, tia nước không tới.</p>` : "");
            })()
            + (typeof ctx.htmlLuoiDHBomNoi === "function" ? ctx.htmlLuoiDHBomNoi(t) : "")
            + (typeof ctx.htmlDoiDoiHinh === "function" ? ctx.htmlDoiDoiHinh("tb", t) : "");
          return h + `<p class="goi-y">Kích thước vẽ ${fmt(d.dai_m, 2)} × ${fmt(d.rong_m, 2)} m${d.uoc ? GD("Cỡ ước để vẽ, chưa có nguồn.") : ""}.</p>`;
        }
        h += `<p class="goi-y">🌊 Đặt thả trực tiếp trên mặt <b>sông / ao / hồ / bể nước mở</b> — tự hút từ đáy bơm (không cần ống hút) và đẩy nước qua vòi A cấp cho xe hoặc bơm khiêng tay.</p>`;
        const kNgCap = t.nguoi_bom_tu ? `${t.nguoi_bom_tu.loai}:${t.nguoi_bom_tu.id}` : "";
        h += `<h3>Đơn vị cử người vận hành bơm</h3><div class="chip-tb">`
          + _nc({ attrs: `data-bom-noi-nguoi="${t.id}:"`, dang: !kNgCap, label: "Chưa cử người" })
          + dsNgB.map(o => _nc({ attrs: `data-bom-noi-nguoi="${t.id}:${o.loai}:${o.id}"`, dang: kNgCap === `${o.loai}:${o.id}`, ma: o.ma, icon: o.ic, label: o.ten })).join("")
          + `</div>`
          + (!kNgCap && t.di_kem_xuong == null ? `<p class="canh">⚠️ Chưa có người vận hành máy bơm nổi — chọn xe cử chiến sĩ hoặc gắn đi kèm xuồng có kíp.</p>` : "");
        const dsNcMo = (ctx.S.thiet_bi || []).filter(q => q.ma === "nguon_nuoc");
        if (dsNcMo.length) {
          const dMin = Math.min(...dsNcMo.map(q => kc([t.lat, t.lng], [q.lat, q.lng])));
          if (dMin > 10) h += `<p class="canh">⚠️ Bơm nổi đang cách điểm Ao/Hồ/Sông gần nhất ${fmt(dMin, 0)} m — kéo đặt trực tiếp lên mặt nước!</p>`;
        }
      } else if (laMo) {
        const dcM = Object.assign({ v_ms: 0, huong: 90, nhiet_do_c: 24, sau_m: 1.5 }, ctx.S.dong_chay || {});
        h += `<p class="goi-y">🌊 Điểm lấy nước mở (Ao / Hồ / Sông / Bể). Xe chữa cháy, xe bồn hoặc bơm khiêng tay đứng trong <b>8 m</b> (2 ống hút × 4 m + giỏ lọc) hút trực tiếp. Xa hơn 8 m → thả <b>Máy bơm nổi</b> hoặc hạ <b>Bơm khiêng tay</b> sát bờ đẩy vòi A.</p>`
          + `<h3>Dòng chảy mặt nước</h3>`
          + `<div class="dong"><label>Tốc độ dòng (m/s)</label><input type="number" min="0" max="5" step="0.1" value="${dcM.v_ms}" data-dc="v_ms" style="width:68px"></div>`
          + `<div class="dong"><label>Hướng dòng (°)</label><input type="number" min="0" max="359" step="15" value="${dcM.huong}" data-dc="huong" style="width:68px"></div>`;
      }
      const tieuDeNc = laMo ? "Chọn xe / bơm thả 2 ống hút (≤ 8 m)" : (t.ma === "may_bom_noi" ? "Chọn xe / bơm nhận nước từ máy bơm nổi" : "Chọn xe / bơm lấy nước từ trụ này");
      h += `<h3>${tieuDeNc}</h3><div class="chip-tb">`
        + dsBon.map(b => {
          const d_ = kc([t.lat, t.lng], [b.lat, b.lng]), xa = laMo && d_ > 9.5;
          return _nc({ attrs: `data-tru-cap="${t.id}:tb:${b.id}"`, dang: b.tru_id === t.id, disabled: xa, title: xa ? "Quá tầm 2 ống hút (8 m)" : "", ma: b.ma, icon: "💧", label: `${tenNganXeViec("tb", b.id)} (${fmt(d_, 0)} m${xa ? " · >8m" : ""})` });
        }).join("")
        + ctx.S.xe.map((x, i) => {
          const laKT = !!mauXe(x.mau).khieng_tay, d_ = kc([t.lat, t.lng], [x.lat, x.lng]), xa = laMo && d_ > 9.5;
          return _nc({ attrs: `data-tru-cap="${t.id}:xe:${x.id}"`, dang: x.tru_id === t.id && x.nguon === "tru", disabled: xa, title: xa ? "Quá tầm 2 ống hút (8 m): đưa xe sát bờ hoặc dùng Bơm nổi / Bơm khiêng tay" : "", ma: x.mau, icon: laKT ? "⛽" : "🚒", label: `${laKT ? "Bơm khiêng tay" : "Xe " + (i + 1)} (${fmt(d_, 0)} m${xa ? " · >8m" : ""})` });
        }).join("")
        + `</div>`;
    }
    if (t.xe != null || t.kho != null) {
      const l = lichMangThietBi(t);
      const idxXeCC = t.xe != null ? ctx.S.xe.findIndex(v => v.id === t.xe) : -1;
      const nguonTen = t.xe != null ? (idxXeCC >= 0 ? `Xe ${idxXeCC + 1}` : tenNganXeViec("tb", t.xe)) : ((ctx.S.kho || []).find(v => v.id === t.kho)?.ten || "Kho trang bị");
      h += `<p class="goi-y">Lấy từ <b>${esc(nguonTen)}</b>${l ? ` · chiến sĩ mang tới ở phút ${fmt(l.t1)} (cách ${fmt(l.d, 0)} m, đi bộ ${fmt(V_DI, 1)} m/s ${GD()})` : ""}.</p>`;
    }
    return h + `<p class="goi-y">Kích thước vẽ ${fmt(d.dai_m, 2)} × ${fmt(d.rong_m, 2)} m${d.uoc ? GD("Cỡ ước để vẽ, chưa có nguồn.") : ""}.</p>`;
  }

  // ---------------- cắt vùng thành ảnh tĩnh + làm nét (AI Real-ESRGAN 4× hoặc Canvas trực tiếp) ----------------

    return {
      xeTuGanChoBomNoi, lichMangThietBi, lichNguoiBomNoi, tXeDauCS, laBinhCC, voiPhut, lichViecCS, chuoiViecCS, lichBinh, binhAnTren4,
      apMangThietBi, kipXeKhacGoc, kipXeKhac, sucChoXeKhac, lichKipXuong, viTriXuongQuaBom, viTriGioThang, viecCuaXeHoTro, viTriNguoiXeKhac, nuocThang,
      dsVoiCapXeBon, voiCapCuaXeBon, lichXeBon, viTriCoSo, apNguoiXeKhacVaKho,
      khoMacDinh, trangBiKho, veKho, bangKho, TRANG_BI_XE_HT, trangBiXeHoTro, cayTrangBiXeHoTro,
      veXeThang, veThietBi, NHIEM_VU_GOI_Y, soDoXeThang, vongXoayHuong, viecHopLoaiXeHtml, bangThietBi
    };
  };
})(window);
