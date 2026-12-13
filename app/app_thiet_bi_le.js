// Công việc thiết bị lẻ dùng chung S.viec_giao, tuyến đi, cảnh diễn tập và thanh thời gian.
(function (W) {
  "use strict";
  W.AppModules = W.AppModules || {};
  const LOAI = "van_hanh_tb";
  const CONG_VIEC = {
    den_chieu_sang: { ten: "Chiếu sáng hiện trường", kieu: "den", tam: 20, goc: 65, lap: .25 },
    thap_den: { ten: "Chiếu sáng hiện trường", kieu: "den", tam: 25, goc: 75, lap: .35 },
    quat_hut_khoi: { ten: "Vận hành quạt thông khói", kieu: "quat", tam: 15, goc: 48, lap: .4 },
    binh_bot: { ten: "Dập lửa bằng bình bột", kieu: "binh", dich: "chay", lap: .1 },
    binh_co2: { ten: "Dập lửa bằng bình CO₂", kieu: "binh", dich: "chay", lap: .1 },
    may_cua_xich: { ten: "Cắt cây đổ", kieu: "cat", dich: "vat_can", hop: ["cay_do"], lap: .25 },
    may_cat_dia: { ten: "Cắt mở lối", kieu: "cat", dich: "vat_can", hop: ["cua_cuon", "chuong_cop", "sap_do"], lap: .25 },
    kim_cat_thuy_luc: { ten: "Cắt kết cấu bằng kìm", kieu: "cat", dich: "vat_can", hop: ["chuong_cop", "cua_cuon", "o_to", "sap_do"], lap: .3 },
    kich_thuy_luc: { ten: "Banh mở khoảng tiếp cận", kieu: "cat", dich: "vat_can", hop: ["o_to", "sap_do"], lap: .3 },
    toi_dien: { ten: "Kéo dời vật cản", kieu: "cat", dich: "vat_can", hop: ["xe_may", "vat_lieu", "hang_hoa"], lap: .4 },
    cang: { ten: "Đưa cáng tới tổ cứu nạn", kieu: "cuu", dich: "nan_nhan", lap: .2 },
    day_cuu_nan: { ten: "Đưa dây tới tổ cứu nạn", kieu: "cuu", dich: "nan_nhan", lap: .3 },
    dem_hoi: { ten: "Triển khai đệm hơi", kieu: "cuu", dich: "nan_nhan", lap: .5 },
    thang_3: { ten: "Dựng thang tiếp cận", kieu: "cuu", dich: "nan_nhan", lap: .6 },
    phao_tron: { ten: "Ném phao cứu sinh", kieu: "cuu_nuoc", dich: "nan_nhan", cach: "nem_phao", lap: .1 },
    tui_day_cuu_sinh: { ten: "Ném túi dây cứu sinh", kieu: "cuu_nuoc", dich: "nan_nhan", cach: "nem_phao", lap: .15 },
    sao_cuu_ho: { ten: "Đưa sào cứu hộ tới mép bờ", kieu: "cuu_nuoc", dich: "nan_nhan", cach: "voi_sao", lap: .1 },
    coc_canh_gioi: { ten: "Đặt cọc cảnh giới", kieu: "coc", lap: .2 },
    day_canh_gioi: { ten: "Căng dây cảnh giới", kieu: "day", lap: .5 },
    ong_hut: { ten: "Bố trí ống hút tại bơm", kieu: "hut", dich: "bom", lap: .3 },
    gio_loc: { ten: "Bố trí giỏ lọc tại đầu hút", kieu: "hut", dich: "bom", lap: .2 },
    lang_a: { ten: "Đưa lăng A tới tuyến vòi", kieu: "voi", dich: "tuyen", lap: .2 },
    lang_b: { ten: "Đưa lăng B tới tuyến vòi", kieu: "voi", dich: "tuyen", lap: .2 },
    lang_bot: { ten: "Bố trí lăng bọt", kieu: "voi", dich: "tuyen", lap: .25 },
    cuon_voi: { ten: "Tiếp cuộn vòi cho tuyến", kieu: "voi", dich: "tuyen", lap: .2 },
    chac_ba: { ten: "Bố trí chạc ba", kieu: "voi", dich: "tuyen", lap: .25 },
    hai_chac: { ten: "Bố trí hai chạc", kieu: "voi", dich: "tuyen", lap: .25 },
    ezecto: { ten: "Bố trí ezectơ cho tuyến bọt", kieu: "voi", dich: "tuyen", lap: .35 },
    rulo: { ten: "Bố trí cuộn Ru-lô", kieu: "voi", dich: "tuyen", lap: .2 },
    scba: { ten: "Trang bị mặt nạ cách ly", kieu: "scba", lap: .3 },
  };
  const cfgCua = t => t && (t.nhom || "thiet_bi") === "thiet_bi" ? CONG_VIEC[t.ma] : null;
  const cung = (a, b) => String(a) === String(b);
  const pos = a => [a.lat, a.lng];
  const diemHopLe = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
  const kep = (v, a, b) => Math.min(b, Math.max(a, v));
  const thuc = (v, a) => v != null && v !== "" && Number.isFinite(+v) ? +v : a;
  const hoTroCoDinh = cfg => ["den", "quat", "coc", "day"].includes(cfg.kieu);
  const CFG_VUNG_XE = {
    xe_chieu_sang: { ten: "Chiếu sáng khu vực", goc: 56, tam: 28 },
    xe_hut_khoi: { ten: "Vùng hút khói", goc: 48, tam: 15 },
  };

  W.AppModules.taoThietBiLe = function (ctx) {
    const { N, T, L, lopVe, esc, fmt, diem, dai, kc, huong, diemDoc, map } = ctx;
    let dangChonGoc = null;
    let xemHuong = null;
    let cache = null;
    const lichXeCache = new Map();

    function nguoiCoThe() {
      const S = ctx.getS();
      const ds = [];
      const them = (loai, x, kip) => kip.forEach(({ so, vai }) => {
        if (vai === "lai_xe") return;
        const id = loai === "xe" ? x.id * 100 + so
          : loai === "cs" ? 100000 + x.id * 10 + so - 1
          : x.nhom === "nguoi" ? 250000 + x.id : N.idNguoiXeHoTro(x.id, so);
        ds.push({ key: `${loai}:${x.id}:${so}`, loai, x, so, vai, id, ten: `${ctx.tenNguon(loai, x.id)} · ${ctx.tenVai(vai, so)}` });
      });
      S.xe.filter(x => !ctx.mauXe(x.mau).khieng_tay).forEach(x => them("xe", x, ctx.kipCC(x)));
      S.nguoi.filter(n => n.loai === "co_so").forEach(n => them("cs", n, Array.from({ length: ctx.soCoSo(n) }, (_, i) => ({ so: i + 1, vai: "co_so" }))));
      S.thiet_bi.filter(t => t.nhom === "nguoi" || (t.nhom === "xe" && !ctx.laXuong(t))).forEach(t =>
        them("tb", t, t.nhom === "nguoi" ? [{ so: 1, vai: t.ma }] : ctx.kipHoTro(t)));
      return ds;
    }

    function mucTieu(t, cfg) {
      const S = ctx.getS(), kind = cfg.dich;
      if (kind === "bom") {
        return S.xe.filter(x => ctx.mauXe(x.mau).khieng_tay && x.tru_id != null)
          .flatMap(x => {
            const nguon = S.thiet_bi.find(q => cung(x.tru_id, q.id) && q.ma === "nguon_nuoc");
            if (!nguon || !ctx.trongTamHut(x, nguon)) return [];
            return [{ id: x.id, p: t.ma === "gio_loc" ? pos(nguon) : pos(x), pNguon: pos(nguon), ten: ctx.tenNguon("xe", x.id) }];
          });
      }
      if (kind === "tuyen") {
        return S.tuyen.flatMap((q, i) => {
          if (!q.diem?.length || q.tren_xe || (t.ma === "lang_a" && q.lang !== "A") || (t.ma === "lang_b" && q.lang === "A")) return [];
          if (t.ma === "lang_bot" || t.ma === "ezecto") {
            if (q.lang !== "bot" && q.doi_hinh !== "bot" && !S.xe.some(x => cung(x.id, q.xe) && x.chat_bot)) return [];
          }
          const p = ["chac_ba", "hai_chac", "ezecto"].includes(t.ma) ? ctx.khopTuyen(q) : q.diem[q.diem.length - 1];
          return [{ id: q.id, p, xe: q.xe, ten: `Tuyến vòi ${i + 1}` }];
        });
      }
      return ctx.dsMucTieu().filter(q => {
        if (q.loai !== kind) return false;
        if (kind === "vat_can") return cfg.hop.includes(S.vat_can.find(v => cung(v.id, q.id))?.loai);
        if (kind !== "nan_nhan") return true;
        const c = S.cuu_nan.find(n => cung(n.id, q.id));
        if (!c || !!c.duoi_nuoc !== (cfg.kieu === "cuu_nuoc")) return false;
        return cfg.kieu !== "cuu_nuoc" || (!c.loai_nuoc?.match(/^(noi_bat_dong|chim)$/)
          && !S.thiet_bi.some(x => cung(x.id, c.tb_cuu) && ctx.laXuong(x)));
      });
    }
    const viecCua = t => (ctx.getS().viec_giao || []).find(g => g.loai_viec === LOAI && cung(g.viec_id, t.id));
    const coVaiPhuHop = (n, cfg) => {
      if (n.vai === "chi_huy") return false;
      if (n.vai === "y_te") return ["cuu", "den"].includes(cfg.kieu);
      if (n.vai === "csgt") return ["coc", "day", "den"].includes(cfg.kieu);
      if (n.vai === "dien_luc") return ["den", "coc", "day", "cat"].includes(cfg.kieu);
      return true;
    };

    function thamSo(t, cfg) {
      return {
        h: ((thuc(t.huong, 0) % 360) + 360) % 360,
        goc: kep(thuc(t.goc_tb, cfg.goc), 10, 150),
        tam: kep(thuc(t.tam_tb, cfg.tam), 1, 100),
      };
    }
    function huongThuc(t, g) {
      const gd = g || viecCua(t);
      const p = diemHopLe(gd?.p) ? gd.p : t.p_ngam_tb;
      return diemHopLe(p) && kc(pos(t), p) > .1 ? huong(pos(t), p) : thamSo(t, cfgCua(t)).h;
    }

    function tinhMot(g, t, cfg, n, dich, truoc) {
      const S = ctx.getS();
      const goc = t.xe != null ? (S.xe.find(q => cung(q.id, t.xe)) || S.thiet_bi.find(q => cung(q.id, t.xe)))
        : t.kho != null ? S.kho.find(q => cung(q.id, t.kho)) : null;
      const pickup = goc ? pos(goc) : (t.ma === "gio_loc" ? ctx.mepBo(pos(t), pos(n.x)) || pos(t) : pos(t));
      let den = dich && cfg.kieu === "cuu_nuoc" ? ctx.mepBo(dich.p, pos(t))
        : dich && cfg.kieu === "hut" && t.ma === "gio_loc" ? ctx.mepBo(dich.p, pos(n.x)) || dich.p
        : cfg.kieu === "cuu" && t.ma === "dem_hoi" ? pos(t) : (dich?.p || pos(t));
      if (!diemHopLe(den)) { return { loi: "Không có điểm tiếp cận hợp lệ." }; }
      const bp = T.TAC_DUNG_TB[t.ma];
      if (cfg.kieu === "binh" && dich) {
        const d = kc(pos(t), dich.p);
        if (d <= bp.tam_m) den = pos(t);
        else den = diem(dich.p[0], dich.p[1], bp.tam_m * .9, huong(dich.p, pos(t)));
        if (!ctx.trenCan(den) || kc(den, dich.p) > bp.tam_m) { return { loi: "Không có điểm đứng phun trong tầm." }; }
      }
      if (cfg.kieu === "cat" && dich) {
        const h = huong(dich.p, pickup);
        const r = (dich.r ?? 2) + .6;
        den = [0, 45, -45, 90, -90].map(a => diem(dich.p[0], dich.p[1], r, h + a))
          .find(p => ctx.trenCan(p) && ctx.duong(pickup, p));
        if (!den) { return { loi: "Không có điểm đứng cạnh vật cản." }; }
      }
      const t0 = Math.max(thuc(n.x.t_den, 0), thuc(goc?.t_den, 0), thuc(g.t_bat, 0), truoc?.tHet || 0);
      const xuat = truoc?.ve ? (diemDoc(truoc.ve, Math.min(truoc.dVe, (t0 - truoc.tHet) * ctx.vDi * 60)) || truoc.den)
        : (truoc?.den || pos(n.x));
      const trenXe = !truoc && (n.loai === "xe" || n.x.nhom === "xe");
      const tRoiXe = t0 + (trenXe ? ctx.tXuong : 0);
      const a = ctx.duong(xuat, pickup), b = ctx.duong(pickup, den);
      if (!a || !b) { return { loi: "Chưa có đường tiếp cận trên cạn." }; }
      const d1 = dai(a), d2 = dai(b), tLay = tRoiXe + d1 / ctx.vDi / 60, tCam = tLay + ctx.tLay;
      const tToi = tCam + d2 / ctx.vDi / 60, tSS = tToi + cfg.lap;
      const vc = dich && cfg.kieu === "cat" && S.vat_can.find(v => cung(v.id, dich.id));
      let cuuNuoc = null;
      if (cfg.kieu === "cuu_nuoc" && dich) {
        const c = S.cuu_nan.find(n => cung(n.id, dich.id)), hang = T.CUU_NUOC_HANG;
        const dc = S.dong_chay || {}, troi = T.LOAI_NN_NUOC[c.loai_nuoc]?.troi ?? true;
        const t1 = tSS + hang.t_nem_phut;
        const pCham = troi ? T.viTriTroi(dich.p, t1, dc) : dich.p;
        const d = kc(den, pCham), gioiHan = cfg.cach === "voi_sao" ? hang.tam_voi_sao_m : hang.tam_nem_phao_m;
        if (d > gioiHan) { return { loi: "Nạn nhân ngoài tầm dụng cụ khi bắt đầu cứu." }; }
        cuuNuoc = { pCham, t1, tBo: t1 + d / hang.v_keo_day_ms / 60, dc, troi };
      }
      const cho = cfg.dich && !dich ? { tuyen: "chờ nối vào tuyến vòi", nan_nhan: "chờ nhiệm vụ cứu nạn", vat_can: "chờ vật cản phù hợp",
        chay: "chờ mục tiêu dập lửa", bom: "chờ bố trí nguồn hút" }[cfg.dich] : null;
      const tg = dich && cfg.kieu === "binh" ? bp.t_phun_s / 60 : vc ? ctx.tDon(vc) : cuuNuoc ? cuuNuoc.tBo - tSS
        : hoTroCoDinh(cfg) || cho ? 0 : .2;
      const tHet = hoTroCoDinh(cfg) ? Math.max(tSS, thuc(g.t_dung_van_hanh, Infinity)) : tSS + tg;
      const ve = hoTroCoDinh(cfg) && (n.loai === "xe" || n.x.nhom === "xe") ? ctx.duong(den, pos(n.x)) : null;
      return { g, t, cfg, n, dich, xuat, pickup, den, a, b, d1, d2, t0, tRoiXe, tLay, tCam, tToi, tSS, tHet,
        cuuNuoc, cho, ve, dVe: ve ? dai(ve) : 0 };
    }

    function tinhLich() {
      const S = ctx.getS();
      if (cache?.S === S) return cache.ds;
      const ds = new Map(), ranh = new Map(), kip = new Map();
      const jobs = (S.viec_giao || []).filter(g => g.loai_viec === LOAI);
      if (!jobs.length) return ds;
      nguoiCoThe().forEach(n => {
        const k = n.loai + ":" + n.x.id;
        if (!kip.has(k)) kip.set(k, []);
        kip.get(k).push(n);
      });
      const thuTu = g => (kip.get(g.loai_xe + ":" + g.xe_id)?.[0]?.x.thu_tu || []).indexOf(g.id);
      jobs.sort((a, b) => a.loai_xe.localeCompare(b.loai_xe) || a.xe_id - b.xe_id
        || (thuTu(a) < 0 ? Infinity : thuTu(a)) - (thuTu(b) < 0 ? Infinity : thuTu(b)) || a.id - b.id);
      for (const g of jobs) {
        const t = S.thiet_bi.find(q => cung(q.id, g.viec_id)), cfg = cfgCua(t);
        if (!cfg) continue;
        const dsNguoi = kip.get(g.loai_xe + ":" + g.xe_id) || [];
        const ungVien = dsNguoi.filter(n => (g.tu_chon_nguoi ? coVaiPhuHop(n, cfg) : cung(n.so, g.so)) &&
          !ctx.banViec(n, g, t) && ranh.get(n.key)?.tHet !== Infinity);
        const uuTienSo4 = n => n.vai === "so_4" && hoTroCoDinh(cfg) && !ranh.has(n.key);
        function uuTienLich(l, pa) {
          const moc = hoTroCoDinh(cfg) ? "tSS" : "tHet";
          if (!daChon || pa > daChon.uuTien || (pa === daChon.uuTien && l[moc] < daChon[moc] - 1e-6)) {
            daChon = { ...l, uuTien: pa };
          }
        }
        const dsMuc = cfg.dich ? mucTieu(t, cfg) : [null];
        const mucCu = dsMuc.find(q => q && g.muc_id != null && cung(q.id, g.muc_id));
        const muc = mucCu ? [mucCu] : (g.tu_chon_nguoi || !cfg.dich) ? dsMuc : [];
        let lyDo = !muc.length ? "Chưa có mục tiêu tương thích trên bản đồ."
          : !ungVien.length ? "Kíp chưa có người rảnh phù hợp." : "Chưa có đường tiếp cận hợp lệ.";
        let daChon = null;
        for (const dich of muc) {
          for (const n of ungVien) {
            const l = tinhMot(g, t, cfg, n, dich, ranh.get(n.key));
            if (l.loi) { lyDo = l.loi; continue; }
            const dungTuyenXe = cfg.dich === "tuyen" && dich?.xe != null && cung(dich.xe, g.xe_id);
            uuTienLich(l, (dungTuyenXe ? 2 : 0) + (uuTienSo4(n) ? 1 : 0));
          }
        }
        if (!daChon && cfg.dich) {
          for (const n of ungVien) {
            const l = tinhMot(g, t, cfg, n, null, ranh.get(n.key));
            if (!l.loi) uuTienLich(l, uuTienSo4(n) ? 1 : 0);
          }
        }
        ds.set(t.id, daChon || { g, t, cfg, loi: lyDo });
        if (daChon) ranh.set(daChon.n.key, daChon);
      }
      cache = { S, ds };
      return ds;
    }

    function giao(loai, id, t, doiXe) {
      const S = ctx.getS(), cfg = cfgCua(t);
      if (!cfg) return null;
      const cu = viecCua(t);
      if (cu && cu.loai_xe === loai && cung(cu.xe_id, id)) {
        ctx.boViec(cu.id, true);
        return { bo: true };
      }
      if (cu && !doiXe) return { loi: "Thiết bị đã có đơn vị nhận." };
      if (!nguoiCoThe().some(n => n.loai === loai && cung(n.x.id, id) && coVaiPhuHop(n, cfg))) {
        return { loi: "Đơn vị này không có kíp vận hành thiết bị." };
      }
      if (cu) ctx.boViec(cu.id, true);
      S.viec_giao.push({ id: ctx.nextId(), loai_viec: LOAI, viec_id: t.id, loai_xe: loai, xe_id: id,
        muc_loai: cfg.dich, p: t.p_ngam_tb, tu_chon_nguoi: true, tay: true });
      cache = null;
      return { lich: tinhLich().get(t.id) };
    }

    const lich = t => cfgCua(t) ? tinhLich().get(t.id) : null;
    const gioTool = t => { const l = lich(t); return l && !l.loi && !l.cho ? l.tSS : Infinity; };
    const thietBiCuuNan = id => Array.from(tinhLich().values()).filter(l => !l.loi
      && l.cfg.dich === "nan_nhan" && cung(l.dich?.id, id));
    const gioLapTaiMuc = (kieu, id) => Math.max(0, ...Array.from(tinhLich().values())
      .filter(l => !l.loi && l.cfg.kieu === kieu && cung(l.dich?.id, id)).map(l => l.tSS));
    function trongVung(t, p) {
      const cfg = cfgCua(t);
      if (!cfg?.tam) return false;
      return trongVungPhu({ p: pos(t), ...thamSo(t, cfg), huong: huongThuc(t) }, p);
    }
    function trongVungPhu(v, p) {
      const d = kc(v.p, p), g = Math.abs(((huong(v.p, p) - v.huong + 540) % 360) - 180);
      return d <= v.tam && (d < .1 || g <= v.goc / 2);
    }

    function veVungPhu(v) {
      const cone = [v.p], { p, huong: h, goc, tam, den } = v;
      for (let i = 0; i <= 16; i++) cone.push(diem(p[0], p[1], tam, h - goc / 2 + goc * i / 16));
      L.polygon(cone, { color: den ? "#fde68a" : "#38bdf8", weight: 1.4, dashArray: den ? null : "6 4",
        fillColor: den ? "#fde68a" : "#7dd3fc", fillOpacity: den ? .29 : .17, interactive: false,
        className: den ? "tb-le-chieu-sang" : "tb-le-thong-khoi" }).addTo(lopVe);
    }

    function vungXe(t) {
      const den = t.ma === "xe_chieu_sang";
      if (!den && t.ma !== "xe_hut_khoi") return null;
      const l = lichXe(t).find(q => q.g.loai_viec === (den ? "chieu_sang" : "hut_khoi"));
      if (!l) return null;
      const p = l.den, meta = thamSo(t, CFG_VUNG_XE[t.ma]);
      const h = kc(p, l.pD) > .1 ? huong(p, l.pD) : meta.h;
      const het = ctx.tDapTat();
      return { p, huong: h, goc: meta.goc, tam: meta.tam, den, l, bat: l.tXong,
        het: het == null ? Infinity : Math.max(l.tXong, het) };
    }
    function gioRoiTB(l) {
      if (!hoTroCoDinh(l.cfg)) return l.tHet;
      const tatLua = ctx.tDapTat();
      return Math.min(l.tHet, tatLua == null ? Infinity : Math.max(l.tSS, tatLua));
    }
    function hoatDong(l, phut) {
      return !!l && !l.loi && !l.cho && phut >= l.tSS && (!hoTroCoDinh(l.cfg) || phut < gioRoiTB(l));
    }

    const XE_TRUC_TIEP = new Set(["xe_cau", "xe_xuc", "xe_csgt", "mo_to_csgt", "xe_dien_luc", "xe_cuu_thuong", "xe_cnch", "xe_chieu_sang", "xe_hut_khoi", "xe_cho_quan"]);
    const tuXuLy = t => t.nhom === "xe" && XE_TRUC_TIEP.has(t.ma) && ctx.getS().viec_giao.some(g => g.loai_xe === "tb" && cung(g.xe_id, t.id) && g.loai_viec !== LOAI);
    function lichXe(t) {
      if (t.nhom !== "xe" || !XE_TRUC_TIEP.has(t.ma) || t.bi_chan_tai) return [];
      if (lichXeCache.has(t)) return lichXeCache.get(t);
      const S = ctx.getS(), tt = t.thu_tu || [], muc = ctx.dsMucTieu();
      const viec = S.viec_giao.filter(g => g.loai_xe === "tb" && cung(g.xe_id, t.id) && g.loai_viec !== LOAI);
      viec.sort((a, b) => (tt.includes(a.id) ? tt.indexOf(a.id) : 1e9) - (tt.includes(b.id) ? tt.indexOf(b.id) : 1e9) || a.id - b.id);
      const ds = [];
      let p = pos(t), t0 = thuc(t.t_den, 0);
      for (const g of viec) {
        const dich = muc.find(q => q.loai === g.loai_viec && cung(q.id, g.viec_id));
        const bang = g.loai_viec === "duong_bang" && S.duong_bang.find(q => cung(q.id, g.viec_id));
        const vung = t.ma === "xe_cho_quan" && g.loai_viec === "chay_vung" && S.chay_vung.find(q => cung(q.id, g.viec_id));
        const dauBang = bang?.diem?.[0], cuoiBang = bang?.diem?.at(-1);
        const mep = vung ? T.kcDenMepVung(p, vung.diem)?.diem_gan : null;
        const pD = dauBang && cuoiBang ? (kc(p, dauBang) < kc(p, cuoiBang) ? dauBang : cuoiBang) : (mep || dich?.p || g.p);
        if (!diemHopLe(pD) || !ctx.trenCan(pD)) continue;
        const den = ctx.diemDoXe(t, p, pD);
        if (!den) continue;
        const path = ctx.duongXe(t, p, den, g);
        if (!path) continue;
        const len = dai(path), toi = t0 + len / ctx.vXe / 60;
        const v = g.loai_viec === "vat_can" && S.vat_can.find(q => cung(q.id, g.viec_id));
        const tocDoBang = t.ma === "xe_cho_quan" ? Math.max(1, ctx.kipHoTro(t).filter(k => k.vai !== "lai_xe" && k.vai !== "chi_huy").length) * 1.6 : t.ma === "xe_xuc" ? 12 : 8;
        const tXong = toi + (v ? ctx.tDon(v) : bang ? dai(bang.diem) / tocDoBang + (t.ma === "xe_cho_quan" ? .25 : 0)
          : g.loai_viec === "cong_khoa" ? 1.5 : g.loai_viec === "cau_dao" ? ctx.tCat
          : t.ma === "xe_chieu_sang" ? 1 : t.ma === "xe_hut_khoi" ? .8
          : vung ? .25 + kc(den, pD) / ctx.vDi / 60 + 30 : .5);
        ds.push({ g, pD, path, len, t0, toi, tXong, den });
        t0 = tXong;
        p = den;
      }
      lichXeCache.set(t, ds);
      return ds;
    }
    function xuLyVatCan(id) {
      const S = ctx.getS();
      const l = Array.from(tinhLich().values()).find(q => q.cfg.kieu === "cat" && cung(q.dich?.id, id) && !q.loi);
      const xe = S.thiet_bi.flatMap(lichXe).find(q => q.g.loai_viec === "vat_can" && cung(q.g.viec_id, id));
      if (l || xe) return { batDau: Math.min(l?.tSS ?? Infinity, xe?.toi ?? Infinity),
        xong: Math.min(l?.tHet ?? Infinity, xe?.tXong ?? Infinity) };
      const coGiao = S.viec_giao.some(g => g.loai_viec === "vat_can" && cung(g.viec_id, id)
        && S.thiet_bi.some(t => g.loai_xe === "tb" && cung(t.id, g.xe_id) && tuXuLy(t)));
      return coGiao ? { batDau: Infinity, xong: Infinity } : null;
    }
    function xeTai(t, phut) {
      const ds = lichXe(t);
      if (!ds.length || phut < ds[0].t0) return null;
      const l = ds.find(q => phut < q.tXong) || ds[ds.length - 1];
      const chay = phut < l.toi, s = chay ? kep((phut - l.t0) * ctx.vXe * 60, 0, l.len) : l.len;
      const p = chay ? diemDoc(l.path, s) || l.den : l.den;
      const d = chay ? diemDoc(l.path, Math.min(l.len, s + 1)) || l.den : l.pD;
      return { p, h: kc(p, d) > .01 ? huong(p, d) : +t.huong || 0, chay, l };
    }

    function apNguoi(canh) {
      const tPhut = ctx.getS().t, ds = tinhLich();
      canh.thiet_bi_le = [];
      canh.xe_phoi_hop = ctx.getS().thiet_bi.filter(tuXuLy).flatMap(t => {
        const x = xeTai(t, tPhut);
        return x ? [{ id: t.id, ma: t.ma, vi_tri: x.p, huong: x.h, dang_chay: x.chay,
          dang_lam: tPhut >= x.l.toi && tPhut < x.l.tXong, viec: x.l.g.loai_viec }] : [];
      });
      for (const l of ds.values()) {
        if (l.loi || tPhut < l.t0) continue;
        const { cfg, t, n } = l;
        const xuongXe = tPhut < l.tRoiXe;
        const dangLay = tPhut >= l.tLay && tPhut < l.tCam;
        const tRoiTB = gioRoiTB(l);
        const dangLam = tPhut < tRoiTB;
        const diLay = tPhut < l.tCam;
        const mang = !diLay && tPhut < l.tToi;
        const p = xuongXe ? l.xuat : dangLay ? l.pickup
          : diLay ? (diemDoc(l.a, (tPhut - l.tRoiXe) * ctx.vDi * 60) || l.pickup)
          : mang ? (diemDoc(l.b, (tPhut - l.tCam) * ctx.vDi * 60) || l.den) : l.den;
        canh.thiet_bi_le.push({ id: t.id, ma: t.ma, vi_tri: p, dang_lam: dangLam,
          hoat_dong: hoatDong(l, tPhut), moc: l.tSS });
        let q = canh.nguoi.find(v => v.id === n.id);
        if (!dangLam && (n.loai === "xe" || n.x.nhom === "xe")) {
          if (cfg.kieu === "scba" && q) q.co_scba = true;
          const daDi = (tPhut - tRoiTB) * ctx.vDi * 60;
          if (l.ve && l.dVe > daDi + .2 && q?.vi_tri && q.hien !== false) {
            const daChayViecSau = Array.from(ds.values()).some(s => s.n?.id === n.id && s.t0 >= tRoiTB && s.t0 <= tPhut);
            if (!daChayViecSau) {
              q.vi_tri = diemDoc(l.ve, daDi) || l.den;
              q.huong = huong(q.vi_tri, diemDoc(l.ve, Math.min(l.dVe, daDi + 1)));
              q.dang_lam = "quay lại làm nhiệm vụ";
              q.thiet_bi_cam = null;
            }
          }
          continue;
        }
        if (!q) {
          q = { id: n.id, so: n.so, vai: n.vai, xe: n.loai === "xe" ? n.x.id : 0, ten_xe: ctx.tenNguon(n.loai, n.x.id), hien: true };
          canh.nguoi.push(q);
        }
        const goc = diLay ? l.pickup : mang ? l.den : l.dich?.p;
        if (!xuongXe || !q.vi_tri) q.vi_tri = p;
        q.huong = goc && kc(p, goc) > .1 ? huong(p, goc) : huongThuc(t, l.g);
        q.dang_lam = xuongXe ? "xuống xe" : dangLay ? "lấy " + ctx.tenTB(t) : diLay ? "đi lấy thiết bị"
          : mang ? "mang " + ctx.tenTB(t) : tPhut < l.tSS ? "triển khai " + ctx.tenTB(t)
          : l.cho || (dangLam ? (hoTroCoDinh(cfg) ? "vận hành " + ctx.tenTB(t) : cfg.ten) : "đã xong: " + cfg.ten.toLowerCase());
        q.truc_thiet_bi = hoTroCoDinh(cfg) && dangLam && tPhut >= l.tSS;
        q.thiet_bi_cam = dangLam && !diLay && (tPhut < l.tSS || ["cat", "cuu_nuoc", "binh"].includes(cfg.kieu)) ? t.ma : null;
        q.phun_binh = dangLam && cfg.kieu === "binh" && !!l.dich && tPhut >= l.tSS;
        if (cfg.kieu === "scba" && tPhut >= l.tSS) q.co_scba = true;
        if (q.phun_binh) q.dich_phun_binh = l.dich.p;
      }
      return canh;
    }

    function veHieuUng(t, phut, xem, l) {
      const cfg = cfgCua(t);
      if (!cfg) return;
      const dayDaCang = cfg.kieu === "day" && l && !l.loi && phut >= l.tSS;
      if (xem ? !dayDaCang && !hoatDong(l, phut) : !ctx.dangChon(t.id)) return;
      const p = l && !l.loi ? l.den : pos(t);
      if (!xem && diemHopLe(t.p_ngam_tb) && (cfg.tam || cfg.kieu === "day")) diemChiHuong(p, t.p_ngam_tb, lopVe, false);
      if (cfg.kieu === "den" || cfg.kieu === "quat") {
        veVungPhu({ p, ...thamSo(t, cfg), huong: huongThuc(t, l?.g), den: cfg.kieu === "den" });
      } else if (cfg.kieu === "day") {
        const p2 = t.p_ngam_tb || diem(p[0], p[1], 8, thamSo(t, cfg).h);
        L.polyline([p, p2], { color: "#fb923c", weight: 3, dashArray: "5 4", interactive: false, className: "tb-le-canh-gioi" }).addTo(lopVe);
      } else if (cfg.kieu === "hut" && l?.dich?.pNguon) {
        L.polyline([p, l.dich.pNguon], { color: "#0e7490", weight: 3, interactive: false }).addTo(lopVe);
      }
    }

    function khung(t) {
      const cfg = cfgCua(t);
      const cfgXe = t.nhom === "xe" && CFG_VUNG_XE[t.ma];
      if (cfgXe) {
        const v = thamSo(t, cfgXe);
        return `<div class="tb-le-thao-tac"><h3>${cfgXe.ten}</h3>
          <label class="dong">Góc phủ (°)<input type="number" min="10" max="150" value="${v.goc}" data-tb-le="${t.id}" data-truong="goc_tb"></label>
          <label class="dong">Tầm phủ mô phỏng (m)<input type="number" min="1" max="100" value="${v.tam}" data-tb-le="${t.id}" data-truong="tam_tb"></label></div>`;
      }
      if (!cfg) return "";
      const g = viecCua(t), l = g ? lich(t) : null;
      const oSo = (name, label, min, max, value) => `<label class="dong">${label}<input type="number" min="${min}" max="${max}" value="${value}" data-tb-le="${t.id}" data-truong="${name}"></label>`;
      const h = thamSo(t, cfg), huongDuoc = cfg.tam || cfg.kieu === "day";
      const S = ctx.getS(), daLenh = g?.t_dung_van_hanh != null;
      const lenhDung = hoTroCoDinh(cfg) && l && !l.loi && (daLenh || (S.buoc === 4 && hoatDong(l, S.t)))
        ? `<button type="button" data-tb-le-dung="${t.id}">${daLenh ? `Gỡ lệnh kết thúc (phút ${fmt(g.t_dung_van_hanh)})` : `Kết thúc vận hành ở phút ${fmt(S.t)}`}</button>` : "";
      return `<div class="tb-le-thao-tac"><h3>${cfg.ten}</h3>
        ${huongDuoc ? `<button type="button" data-tb-le-ngam="${t.id}" aria-pressed="${dangChonGoc === t.id}">Chỉ hướng trên bản đồ</button><div class="tb-le-huong" aria-live="polite">${dangChonGoc === t.id ? "Bấm vào vị trí muốn hướng tới." : `Hướng ${Math.round(huongThuc(t, g))}°`}</div>` : ""}
        ${cfg.tam ? oSo("goc_tb", "Góc phủ (°)", 10, 150, h.goc) + oSo("tam_tb", "Tầm phủ mô phỏng (m)", 1, 100, h.tam) : ""}
        ${lenhDung}
        ${l ? `<p class="goi-y">${esc(l.loi || `${l.n.ten}${l.dich ? " → " + l.dich.ten : ""} · triển khai xong phút ${fmt(l.tSS)}${l.cho ? " · " + l.cho : ""}`)}</p>` : '<p class="goi-y">Giao từ thẻ xe rồi bấm thiết bị này trên bản đồ.</p>'}
        </div>`;
    }

    function doiTruong(t, key, value) {
      const cfg = cfgCua(t) || (t?.nhom === "xe" && CFG_VUNG_XE[t.ma]);
      if (!cfg) return;
      if (key === "goc_tb") t.goc_tb = kep(thuc(value, cfg.goc), 10, 150);
      else if (key === "tam_tb") t.tam_tb = kep(thuc(value, cfg.tam), 1, 100);
      else return;
      ctx.doi();
    }
    document.addEventListener("change", e => {
      const el = e.target.closest("[data-tb-le]");
      if (!el) return;
      const t = ctx.getS().thiet_bi.find(q => cung(q.id, el.dataset.tbLe));
      doiTruong(t, el.dataset.truong, el.value);
    });
    function diemChiHuong(p, tam, lop, tamThoi) {
      const color = tamThoi ? "#7dd3fc" : "#fbbf24";
      const net = L.polyline([p, tam], { color, weight: 2, interactive: false, className: "tb-le-net-huong" }).addTo(lop);
      const ghim = L.circleMarker(tam, { radius: 7, color: "#fff", weight: 2, fillColor: color,
        fillOpacity: 1, interactive: false, className: "tb-le-diem-huong" }).addTo(lop);
      return { net, ghim };
    }

    document.addEventListener("click", e => {
      const nutDung = e.target.closest("[data-tb-le-dung]");
      if (nutDung) {
        const S = ctx.getS(), t = S.thiet_bi.find(q => q.id === +nutDung.dataset.tbLeDung);
        const l = t && lich(t);
        if (!l || l.loi || !hoTroCoDinh(l.cfg)) return;
        if (l.g.t_dung_van_hanh != null) delete l.g.t_dung_van_hanh;
        else if (S.buoc === 4 && hoatDong(l, S.t)) l.g.t_dung_van_hanh = S.t;
        ctx.doi();
        return;
      }
      const nut = e.target.closest("[data-tb-le-ngam]");
      if (!nut) return;
      const id = +nut.dataset.tbLeNgam, tat = dangChonGoc === id;
      const t = ctx.getS().thiet_bi.find(q => q.id === id), cfg = cfgCua(t);
      huyNgam();
      if (tat || !cfg) return;
      ctx.thoatGiao();
      dangChonGoc = id;
      const dau = pos(t), dich = t.p_ngam_tb || diem(t.lat, t.lng, cfg.tam || 8, huongThuc(t));
      xemHuong = diemChiHuong(dau, dich, map, true);
      map.getContainer().classList.add("tb-le-chon-huong");
      const hien = document.querySelector(`[data-tb-le-ngam="${id}"]`);
      hien?.setAttribute("aria-pressed", "true");
      const nhan = hien?.nextElementSibling;
      if (nhan) nhan.textContent = "Bấm vào vị trí muốn hướng tới.";
    });
    map.on("mousemove", e => {
      if (!xemHuong) return;
      const t = ctx.getS().thiet_bi.find(q => q.id === dangChonGoc);
      if (!t) { huyNgam(); return; }
      xemHuong.net.setLatLngs([pos(t), e.latlng]);
      xemHuong.ghim.setLatLng(e.latlng);
    });
    function huyNgam() {
      dangChonGoc = null;
      if (xemHuong) {
        xemHuong.net.remove();
        xemHuong.ghim.remove();
        xemHuong = null;
      }
      map.getContainer().classList.remove("tb-le-chon-huong");
      const hien = document.querySelector('[data-tb-le-ngam][aria-pressed="true"]');
      if (hien) {
        hien.setAttribute("aria-pressed", "false");
        const t = ctx.getS().thiet_bi.find(q => q.id === +hien.dataset.tbLeNgam);
        if (cfgCua(t) && hien.nextElementSibling) hien.nextElementSibling.textContent = `Hướng ${Math.round(huongThuc(t))}°`;
      }
    }
    document.addEventListener("keydown", e => { if (e.key === "Escape" && dangChonGoc != null) huyNgam(); });
    map.getContainer().addEventListener("click", e => {
      if (dangChonGoc == null || e.target.closest("button, input, select, #the, .leaflet-control")) return;
      const t = ctx.getS().thiet_bi.find(q => q.id === dangChonGoc);
      huyNgam();
      if (!cfgCua(t)) return;
      const ll = map.mouseEventToLatLng(e);
      if (kc(pos(t), [ll.lat, ll.lng]) < .2) return;
      e.stopImmediatePropagation();
      t.p_ngam_tb = [ll.lat, ll.lng];
      t.huong = Math.round(huong(pos(t), t.p_ngam_tb)) % 360;
      const g = viecCua(t);
      if (g) g.p = t.p_ngam_tb;
      ctx.giuThe(t.id);
      ctx.doi();
    }, true);

    return { cfgCua, giao, huyNgam, lich, tinhLich, gioTool, gioRoiTB, thietBiCuuNan, gioLapTaiMuc, trongVung, trongVungPhu, veVungPhu, vungXe, tuXuLy, lichXe, xeTai, xuLyVatCan, veHieuUng, apNguoi, khung, viecCua,
      doiLich: () => { cache = null; lichXeCache.clear(); } };
  };
})(window);
