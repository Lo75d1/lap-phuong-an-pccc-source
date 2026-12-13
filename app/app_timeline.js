// Module tách từ app.js: Dải thời gian CapCut, mốc vị trí, biểu đồ lưu lượng và điều khiển phát Bước 4.
(function (g) {
  "use strict";
  g.AppModules = g.AppModules || {};
  g.AppModules.taoTimeline = function (ctx) {
    const {
      $, fmt, esc, mauXe, tenNgan, NGUOI, dsDam, VAT_CAN, T_DON, TAC_DUNG_TB,
      kc, dai, dichXeThang, catNguon, tDapTat, tDapTatXe,
      lichCuuNan, lichMangThietBi, laBinhCC, chuoiViecCS, lichBinh, lichXeBon, lichKipXuong, laXuongKeoDen,
      luuTam, ve, chonMon, capNhatTomTatDau, nhac, doi, chayDung
    } = ctx;

  let hienCapCut = false; // 03/12: mặc định ẩn dải CapCut để bấm Kết quả là xem bản đồ rộng thoáng luôn (bấm nút 🎬 để mở khi cần chỉnh giờ)
  function nhanChuyenDam(sk) {
    const soDam = sk.den_dam != null ? sk.den_dam + 1 : 2;
    const cuon = sk.them_cuon > 0 ? ` (+${sk.them_cuon} cuộn)` : "";
    if (sk.kieu_chuyen === "xe_co_dong") return `xe cơ động → Đám ${soDam}`;
    if (sk.kieu_chuyen === "thu_hoi_trien_khai") return `thu hồi & rải lại → Đám ${soDam}${cuon}`;
    if (sk.kieu_chuyen === "mo_rong") return `mở rộng vòi → Đám ${soDam}${cuon}`;
    if (sk.kieu_chuyen === "quay_lang") return `quay lăng → Đám ${soDam}`;
    return `chuyển mũi → Đám ${soDam}${cuon}`;
  }
  function xayDuLieuCapCut() {
    const xeRows = [], luaRows = [], nguoiRows = [], tMax = Math.max(8, tDung());
    const anNg = !!(window.TrienKhai && $("#nut-an-nguoi") && $("#nut-an-nguoi").classList.contains("tat"));
    const addSeg = (segs, ten, t0, t1, k) => { if (t0 != null && isFinite(t0)) segs.push({ ten, t0: Math.max(0, t0), t1: Math.max(t0 + 0.25, t1 != null ? t1 : t0 + 0.5), k }); };
    // TẦNG 1 (TRÊN): XE & PHƯƠNG TIỆN — gom gọn thành 3 khối rõ ràng: Chạy tới -> Triển khai -> Phun / Tác chiến (dễ kéo thả)
    ctx.S.xe.forEach((x, i) => {
      const m = mauXe(x.mau), segs = [], tDen = +x.t_den || 0;
      if (!m.khieng_tay && x.duong_xe && x.duong_xe.length >= 2) {
        const tChay = dai(x.duong_xe) / 1000 / (ctx.H.toc_do_xe.gia_tri || 30) * 60;
        addSeg(segs, "chạy tới", Math.max(0, tDen - tChay), tDen, "chay");
      }
      const tt = (ctx.KQ && ctx.KQ.tuyen || []).filter(t => t.goc.xe === x.id);
      // 0422x: Kiểm tra xe có mở đường băng (co_san=false) không để hiện rõ trên timeline
      const vgBangXe = (ctx.S.viec_giao || []).filter(g => g.loai_xe === "xe" && String(g.xe_id) === String(x.id) && g.loai_viec === "duong_bang");
      const tdBangXe = vgBangXe.map(g => ctx.KQ && ctx.KQ.tien_do_bang && ctx.KQ.tien_do_bang[g.viec_id]).filter(td => td && td.t_xong != null);
      const tXongBangXe = tdBangXe.length ? Math.max(...tdBangXe.map(td => td.t_xong)) : null;
      if (tt.length) {
        const tPhun = Math.min(...tt.map(t => t.t_phun));
        const tHet = ctx.KQ && ctx.KQ.mp && ctx.KQ.mp.hetNuoc[x.id] != null ? ctx.KQ.mp.hetNuoc[x.id] : tMax;
        const tDT = tDapTatXe(x.id); // 0417j: theo đám xe này phun (nhiều đám thì tắt riêng)
        const tNgungPhun = tDT != null ? Math.min(tHet, tDT) : tHet;
        const coRaXuong = tt.some(t => t.goc && t.goc.ra_xuong != null);
        let tSauBang = tDen;
        if (tXongBangXe != null && tXongBangXe > tDen + 0.05 && tXongBangXe <= tPhun + 0.05) {
          addSeg(segs, "mở đường băng", tDen, tXongBangXe, "vc");
          tSauBang = tXongBangXe;
        }
        if (tPhun > tSauBang + 0.05) addSeg(segs, coRaXuong ? "rải vòi ra xuồng" : "triển khai đội hình", tSauBang, tPhun, "tk");
        if (tNgungPhun > tPhun) {
          let nhanPhun = coRaXuong ? "bơm cấp vòi cho xuồng" : (tt[0].l.loai === "bot" || x.chat_bot ? "phun bọt" : tt[0].phaCatA ? "phun 1 lăng A" : "phun nước");
          const skNoiXe = !coRaXuong && ctx.KQ && ctx.KQ.mp && Array.isArray(ctx.KQ.mp.su_kien_noi_voi)
            ? ctx.KQ.mp.su_kien_noi_voi
              .filter(sk => sk.xe === x.id && !sk.tu_chuyen_dam && sk.t0 >= tPhun - 1e-6 && sk.t0 < tNgungPhun)
              .map(sk => ({ t0: sk.t0, t1: sk.t1, nhan: `nối thêm +${sk.them_cuon} cuộn vòi`, k: "tk" }))
            : [];
          const skCDXe = !coRaXuong && ctx.KQ && ctx.KQ.mp && Array.isArray(ctx.KQ.mp.su_kien_chuyen_dam)
            ? ctx.KQ.mp.su_kien_chuyen_dam
              .filter(sk => sk.xe === x.id && sk.t0 >= tPhun - 1e-6 && sk.t0 < tNgungPhun)
              .map(sk => ({
                t0: sk.t0,
                t1: sk.t1,
                nhan: nhanChuyenDam(sk),
                k: "tk",
              }))
            : [];
          const skDoiDH = ctx.KQ && ctx.KQ.mp && Array.isArray(ctx.KQ.mp.su_kien_doi_dh)
            ? ctx.KQ.mp.su_kien_doi_dh
              .filter(sk => String(sk.xe) === String(x.id) && sk.t0 >= tPhun - 1e-6 && sk.t0 < tNgungPhun)
              .map(sk => ({
                t0: sk.t0,
                t1: sk.t1,
                nhan: sk.kieu === "cat_a_2b" ? "Thu lăng A, triển khai 2 lăng B"
                  : sk.kieu === "cat" ? `cắt về ${sk.dh}` : (sk.kieu === "lap" ? `lắp thêm (${sk.dh})` : `đổi đội hình (${sk.dh})`),
                catA: sk.kieu === "cat_a_2b",
                k: "tk",
              }))
            : [];
          const skGianDoan = skNoiXe.concat(skCDXe, skDoiDH).sort((a, b) => a.t0 - b.t0);
          if (skGianDoan.length) {
            let cur = tPhun;
            skGianDoan.forEach(sk => {
              const a = Math.max(cur, sk.t0);
              const b = Math.min(tNgungPhun, sk.t1);
              if (a > cur + 0.05) addSeg(segs, nhanPhun, cur, a, "phun");
              if (b > a + 0.02) { addSeg(segs, sk.nhan, a, b, sk.k); cur = Math.max(cur, b); }
              if (sk.catA) nhanPhun = "phun 2 lăng B";
            });
            if (tNgungPhun > cur + 0.05) addSeg(segs, nhanPhun, cur, tNgungPhun, "phun");
          } else {
            addSeg(segs, nhanPhun, tPhun, tNgungPhun, coRaXuong ? "nuoc" : "phun");
          }
        }
      } else {
        // 0418h: Nếu xe chữa cháy này đang nối cấp nước cho Xe thang -> hiện đúng pha rải vòi A & cấp nước xe thang trên dải thời gian
        const thCap = (ctx.S.thiet_bi || []).find(t => t.nhom === "xe" && t.ma === "xe_thang" && t.xe_cap_id === x.id);
        if (thCap) {
          const tBat = Math.max(tDen, +thCap.t_den || 0) + 0.15;
          const tRai = Math.max(0.3, Math.min(1.0, kc([x.lat, x.lng], [thCap.lat, thCap.lng]) / 2.5 / 60));
          const tPhunTh = (+thCap.t_den || 0) + 0.35 + (thCap.t_trien_khai != null ? +thCap.t_trien_khai : 0.75);
          const tDT = tDapTat();
          addSeg(segs, "rải vòi A sang xe thang", tBat, tBat + tRai, "tk");
          if (tDT == null || tDT > tPhunTh) addSeg(segs, "cấp nước xe thang", Math.max(tBat + tRai, tPhunTh), tDT != null ? Math.min(tDT, tMax) : tMax, "nuoc");
        } else {
          // 0419s + 0422x: Xe chữa cháy nhận việc cứu nạn / cứu đuối / dọn vật cản / mở đường băng -> hiện đúng thanh việc thay vì "chờ việc"
          const cnXe = (ctx.S.cuu_nan || []).filter(c => c.xe === x.id && c.tb_cuu == null).map(lichCuuNan).filter(Boolean);
          const vcXe = (ctx.S.vat_can || []).filter(v => !v.de_nguyen && v.xu_ly === x.id);
          if (tXongBangXe != null && tXongBangXe > tDen + 0.05) {
            addSeg(segs, "mở đường băng", tDen, tXongBangXe, "vc");
          }
          if (cnXe.length) {
            cnXe.forEach(l => {
              const tenCN = l.duoi_nuoc
                ? `cứu đuối (${l.cach_nuoc === "voi_sao" ? "với sào" : l.cach_nuoc === "nem_phao" ? "ném phao" : l.cach_nuoc === "cheo_xuong" ? "xuồng" : "bơi cứu"})`
                : "cứu nạn nhân";
              addSeg(segs, tenCN, l.t0, l.t3, "cn");
            });
          }
          if (vcXe.length) {
            vcXe.forEach(v => { const o = VAT_CAN[v.loai] || VAT_CAN.vat_lieu; addSeg(segs, "dọn " + o.ten.toLowerCase(), tDen + 0.25, tDen + 0.25 + (o.t || T_DON), "vc"); });
          }
          if (!cnXe.length && !vcXe.length && !(tXongBangXe != null && tXongBangXe > tDen + 0.05)) {
            addSeg(segs, "chờ việc", tDen, tMax, "cho");
          }
        }
      }
      xeRows.push({ nhom: "xe", loai: "xe", id: x.id, nhan: `${m.khieng_tay ? "⛽" : "🚒"} Xe ${i + 1} (${tenNgan(m)})`, segs });
    });
    const tcDien = catNguon();
    (ctx.S.thiet_bi || []).filter(t => t.nhom === "xe").forEach(t => {
      const dm = window.HinhVe && HinhVe.DM.xe[t.ma], segs = [], tDen = +t.t_den || 0, tTk = t.t_trien_khai != null ? +t.t_trien_khai : 1.5;
      const laXuongTB = t.ma === "xuong_cuu_nan" || t.ma === "ca_no" || t.ma === "xuong_hoi";
      const laKeoDenTB = !!(laXuongTB && laXuongKeoDen && laXuongKeoDen(t));
      const lkXuTL = (laXuongTB && lichKipXuong) ? lichKipXuong(t) : null;
      if (laXuongTB) {
        if (laKeoDenTB) {
          const tToiBen = t.t_toi_ben != null ? +t.t_toi_ben : Math.max(0, tDen - 3.5);
          const tHaXong = t.t_ha_xong != null ? +t.t_ha_xong : tDen;
          if (t.duong_xe && t.duong_xe.length >= 2) {
            const tChay = dai(t.duong_xe) / 1000 / (ctx.H.toc_do_xe.gia_tri || 30) * 60;
            addSeg(segs, "chở xuồng tới bến", Math.max(0, tToiBen - tChay), tToiBen, "chay");
          }
          if (tHaXong > tToiBen + 0.05) addSeg(segs, "hạ xuồng xuống nước", tToiBen, tHaXong, "tk");
          if (tDen > tHaXong + 0.05) addSeg(segs, "xuồng chạy trên nước", tHaXong, tDen, "nuoc");
        }
        if (!lkXuTL) {
          addSeg(segs, laKeoDenTB ? "chờ điều động người" : "tại chỗ · chờ điều động người", laKeoDenTB ? tDen : 0, tMax, "cho");
        } else {
          if (!laKeoDenTB && lkXuTL.tRoiXe > 0.05) addSeg(segs, "chờ kíp từ " + lkXuTL.tenSrc, 0, lkXuTL.tRoiXe, "cho");
          addSeg(segs, "đón " + lkXuTL.so + " chiến sĩ lên xuồng", lkXuTL.tRoiXe, lkXuTL.tLenXuong, "tk");
        }
      } else if (t.duong_xe && t.duong_xe.length >= 2) {
        const tChay = dai(t.duong_xe) / 1000 / (ctx.H.toc_do_xe.gia_tri || 30) * 60;
        addSeg(segs, "chạy tới", Math.max(0, tDen - tChay), tDen, "chay");
      }
      if (ctx.xeTuXuLy(t)) {
        const lich = ctx.lichXeTiepCan(t);
        if (!lich.length) addSeg(segs, "chờ đường tiếp cận", tDen, tMax, "cho");
        lich.forEach(l => {
          if (l.toi > l.t0) segs.push({ ten: "xe chạy tới điểm xử lý", t0: l.t0, t1: l.toi, k: "chay" });
          if (t.ma === "xe_cho_quan") {
            const moBang = l.g.loai_viec === "duong_bang" && ctx.KQ?.tien_do_bang?.[l.g.viec_id];
            const bat = Math.max(l.toi + .25, moBang?.ds_doi?.find(d => d.loai === "tb" && d.id === t.id)?.t_toi || 0);
            segs.push({ ten: "xuống xe, tiếp cận", t0: l.toi, t1: bat, k: "tk" });
            const ten = l.g.loai_viec === "duong_bang" ? "tổ mở dải ngăn cháy"
              : l.g.loai_viec === "chay_vung" ? "tổ dập mép lửa" : "tổ xử lý hiện trường";
            addSeg(segs, ten, bat, moBang?.t_xong ?? l.tXong, "tk");
            return;
          }
          const ten = { cau_dao: "cắt nguồn", vat_can: "xử lý vật cản", canh_gioi: "lập chốt",
            cuu_nan: "tiếp cận cứu nạn", nan_nhan: "tiếp cận cứu nạn", chieu_sang: "dựng đèn", hut_khoi: "triển khai hút khói" }[l.g.loai_viec];
          addSeg(segs, ten || "thực hiện nhiệm vụ", l.toi, l.tXong, "tk");
          const phu = ctx.vungXeHoTro(t);
          if (phu?.l.g.id === l.g.id && phu.bat < Math.min(phu.het, tMax)) {
            segs.push({ ten: phu.den ? "vận hành đèn chiếu sáng" : "vận hành máy hút khói",
              t0: phu.bat, t1: Math.min(phu.het, tMax), k: "dien" });
          }
        });
      } else if (t.ma === "xe_thang" && !dichXeThang(t)) {
        addSeg(segs, "chờ giao việc", tDen, tMax, "cho");
      } else if (t.ma === "xe_thang") {
        const tVuon = t.t_trien_khai != null ? +t.t_trien_khai : 0.75;
        const tDT = tDapTat();
        addSeg(segs, "hạ chân chống & vươn cần", tDen, tDen + 0.35 + tVuon, "tk");
        addSeg(segs, t.nhiem_vu || "phun nước trên cao", tDen + 0.35 + tVuon, tDT != null ? Math.min(tDT, tMax) : tMax, "phun");
      } else if (["xe_chieu_sang", "xe_hut_khoi", "xe_cho_quan"].includes(t.ma)) {
        addSeg(segs, "chờ giao việc", tDen, tMax, "cho");
      } else if (t.ma === "xe_chi_huy") {
        addSeg(segs, "lập sở chỉ huy", tDen, tDen + 0.5, "tk");
        addSeg(segs, "chỉ huy hiện trường", tDen + 0.5, tMax, "dien");
      } else if (t.ma === "xe_cuu_thuong") {
        const cnCt = (ctx.S.cuu_nan || []).map(lichCuuNan).filter(l => l && ((l.ct && l.ct.id === t.id) || (l.tb && l.tb.id === t.id)));
        if (cnCt.length) {
          const tNhan = Math.min(...cnCt.map(l => l.t3)), tDi = Math.max(...cnCt.map(l => l.t3)) + ctx.CN_GD.t_cuu_thuong;
          addSeg(segs, "sơ cứu", tNhan, tDi, "cn");
          addSeg(segs, "chuyển viện", tDi, tDi + 3, "chay");
        } else addSeg(segs, "trực cấp cứu 115", tDen, tMax, "cn");
      } else if (t.ma === "xe_cho_nuoc" || t.ma === "xe_tram_bom") {
        // B3 + JOB-SUA-21: Đúng thứ tự thực tế trên dải thời gian: tới nơi -> nối cấp nước cho xe (nếu có) -> rải vòi trụ (nếu nối trụ) -> nhận nước & cấp xe
        // 0417j: mọi mốc lấy từ lichXeBon (cùng lịch với người rải & vòi trên bản đồ)
        const lb = lichXeBon(t);
        const dCap = lb.doan.filter(d => d.kieu === "rai_cap" || d.kieu === "ve_xe"), dTru = lb.doan.filter(d => d.kieu === "di_tru" || d.kieu === "rai_tru");
        const cnL = lb.cn.map(lichCuuNan).filter(Boolean);
        if (cnL.length && (lb.hoan || !lb.doan.length)) addSeg(segs, "cứu nạn nhân", Math.min(...cnL.map(l => l.t0)), lb.tXongCN, "cn");
        if (!lb.doan.length) {
          if (!cnL.length) addSeg(segs, "chờ giao việc", tDen, tMax, "cho");
        } else {
          let tSauCap = lb.t0;
          if (dCap.length) {
            addSeg(segs, "nối cấp nước cho xe", dCap[0].t0, lb.tSauCap, "tk");
            tSauCap = lb.tSauCap;
          }
          const tDT = tDapTat();
          const tKetNuoc = tDT != null ? Math.min(tMax, tDT) : tMax;
          if (dTru.length) {
            addSeg(segs, "rải vòi trụ", dTru[0].t0, lb.truXong, "vc");
            if (tKetNuoc > lb.truXong) addSeg(segs, dCap.length ? "nhận nước trụ & cấp xe" : "nhận nước từ trụ", lb.truXong, tKetNuoc, "nuoc");
          } else if (tKetNuoc > tSauCap + 0.05) {
            addSeg(segs, t.nhiem_vu || "cấp nước cho xe", tSauCap, tKetNuoc, "nuoc");
          }
        }
      } else if (t.ma === "xe_csgt" || t.ma === "mo_to_csgt") {
        addSeg(segs, t.ma === "mo_to_csgt" ? "dẫn đường" : "mở đường, chốt chặn", Math.max(0, tDen - 0.5), tMax, "dien");
      } else if (t.ma === "xe_dien_luc") {
        if (tcDien && tcDien.tb && tcDien.tb.id === t.id) addSeg(segs, "cắt điện cầu dao", tcDien.t0, tcDien.t, "dien");
        else addSeg(segs, "kiểm tra lưới điện", tDen, tMax, "dien");
      } else {
        const vcG = (ctx.S.vat_can || []).filter(v => !v.de_nguyen && v.xu_ly === "tb:" + t.id);
        const cnG = (ctx.S.cuu_nan || []).filter(c => c.tb_cuu === t.id).map(lichCuuNan).filter(Boolean);
        const tVoiXuong = laXuongTB ? (ctx.KQ && ctx.KQ.tuyen || []).find(q => q.goc && q.goc.ra_xuong === t.id) : null;
        if (laXuongTB && !lkXuTL) {
          // Xuồng chưa có kíp điều động -> chỉ hiện đoạn "tại chỗ · chờ điều động người" đã thêm ở trên
        } else {
          const tSSXu = lkXuTL ? lkXuTL.tLenXuong : tDen;
          let tSauCN = 0;
          if (cnG.length) {
            const tCN0 = Math.min(...cnG.map(l => l.t0));
            const tCN1 = Math.max(...cnG.map(l => l.t3));
            addSeg(segs, laXuongTB ? "xuồng cứu đuối" : "cứu nạn nhân", tCN0, tCN1, "cn");
            tSauCN = tCN1;
            if (laXuongTB) {
              const lCuoi = cnG.reduce((best, l) => (!best || (l.tBo || l.t3) > (best.tBo || best.t3)) ? l : best, null);
              if (lCuoi && lCuoi.tBo != null) {
                const tBG = lCuoi.tBo + 0.25;
                const dVe = (lCuoi.pBo && typeof ctx.kc === "function") ? ctx.kc(lCuoi.pBo, [t.lat, t.lng]) : 0;
                const vXu = (window.TinhToan && window.TinhToan.tocDoXuongMs) ? window.TinhToan.tocDoXuongMs(t.ma) : 3.86;
                tSauCN = Math.max(tCN1, tBG + dVe / vXu / 60);
              }
            }
          }
          const coGiaoChayXu = laXuongTB && (ctx.S.viec_giao || []).some(g => g.loai_xe === "tb" && g.xe_id === t.id && (g.loai_viec === "chay" || g.loai_viec === "chay_vung"));
          const bnCapXu = laXuongTB ? (ctx.S.thiet_bi || []).find(q => q.ma === "may_bom_noi" && q.che_do_bom === "cap_xuong" && q.cap_xuong_id === t.id) : null;
          if (laXuongTB && (t.co_bom_chua_chay || bnCapXu || (coGiaoChayXu && !tVoiXuong))) {
            const tDT = tDapTat();
            const tBatPhun = Math.max(tSSXu, cnG.length ? tSauCN : 0);
            const tKetPhun = tDT != null ? Math.min(tDT, tMax) : tMax;
            if (tKetPhun > tBatPhun + 0.05) {
              addSeg(segs, cnG.length ? "phun chữa cháy" : (t.co_bom_chua_chay ? "bơm hút sông phun chữa cháy" : "phun chữa cháy"), tBatPhun, tKetPhun, "phun");
            }
          }
          if (tVoiXuong) {
            const xNguon = ctx.S.xe.find(v => v.id === tVoiXuong.goc.xe);
            const tBatVoi = Math.max(tSSXu, xNguon ? (+xNguon.t_den || 0) : 0, tSauCN);
            const tPhunX = Math.max(tBatVoi + 0.25, +tVoiXuong.t_phun || (tBatVoi + 1.0));
            const tDT = tDapTat();
            const tHetX = ctx.KQ && ctx.KQ.mp && ctx.KQ.mp.hetNuoc && ctx.KQ.mp.hetNuoc[tVoiXuong.goc.xe] != null ? ctx.KQ.mp.hetNuoc[tVoiXuong.goc.xe] : tMax;
            const tKetX = tDT != null ? Math.min(tDT, tHetX, tMax) : Math.min(tHetX, tMax);
            if (tPhunX > tBatVoi + 0.05) addSeg(segs, "nhận & kéo vòi nổi", tBatVoi, tPhunX, "tk");
            if (tKetX > tPhunX) addSeg(segs, "phun nước chữa cháy từ xuồng", tPhunX, tKetX, "phun");
          }
          if (vcG.length) vcG.forEach(v => { const o = VAT_CAN[v.loai] || VAT_CAN.vat_lieu; addSeg(segs, "dọn " + o.ten.toLowerCase(), tDen + 0.3, tDen + 0.3 + (o.t || T_DON), "vc"); });
          if (!cnG.length && !vcG.length && !(laXuongTB && (t.co_bom_chua_chay || bnCapXu || coGiaoChayXu)) && !tVoiXuong) addSeg(segs, t.nhiem_vu || "sẵn sàng", tSSXu, tMax, "tk");
        }
      }
      xeRows.push({ nhom: "xe", loai: "tb", id: t.id, nhan: `🚒 ${dm ? dm.ten : t.ma}`, segs });
    });
    // 0417y: Sắp xếp hàng xe theo thứ tự bắt đầu tăng dần (ai xuất phát/tới trước đứng trên)
    xeRows.sort((a, b) => (a.segs[0] ? a.segs[0].t0 : 999) - (b.segs[0] ? b.segs[0].t0 : 999));
    // TẦNG 2 (GIỮA — TRUNG TÂM): ĐÁM CHÁY
    dsDam().forEach(d => {
      const segs = [], mp = ctx.KQ && ctx.KQ.mp;
      const tKC = mp && mp.tKCK && mp.tKCK[d.k] != null ? mp.tKCK[d.k] : null;
      const tDT = tKC != null ? (tKC + ctx.MOC_DAU_KB.t_dap_tat_sau_kc_phut) : null;
      const tLua0 = ctx.MOC_DAU_KB.t_lua_s / 60;
      addSeg(segs, "cháy lan", tLua0, tKC != null ? tKC : tMax, "lua");
      if (tKC != null) addSeg(segs, "khống chế", tKC, tDT != null ? Math.min(tDT, tMax) : tMax, "kc");
      if (tDT != null && tDT < tMax) addSeg(segs, "Đã dập tắt", tDT, tMax, "cho");
      luaRows.push({ nhom: "lua", loai: d.loai, id: d.k === 0 ? 0 : d.id, nhan: `🔥 Đám cháy ${d.k + 1}`, segs });
    });
    // 0422x: Đưa Cháy vùng / Cháy rừng (S.chay_vung) vào tầng ĐÁM CHÁY (TRUNG TÂM)
    (ctx.S.chay_vung || []).forEach((v, vi) => {
      if (!v || !Array.isArray(v.diem) || v.diem.length < 3) return;
      const segs = [], mp = ctx.KQ && ctx.KQ.mp;
      const idxV = mp && mp.vung_idx ? mp.vung_idx[v.id] : null;
      const tKC = idxV != null && mp && mp.tKCK && mp.tKCK[idxV] != null ? mp.tKCK[idxV] : null;
      const tDT = tKC != null ? (tKC + ctx.MOC_DAU_KB.t_dap_tat_sau_kc_phut) : null;
      const tLua0 = ctx.MOC_DAU_KB.t_lua_s / 60;
      const cfgV = (window.TinhToan && window.TinhToan.CHAY_VUNG_LOAI && window.TinhToan.CHAY_VUNG_LOAI[v.loai]) || { ten: "Cháy rừng / vùng" };
      addSeg(segs, "cháy lan", tLua0, tKC != null ? tKC : tMax, "lua");
      if (tKC != null) addSeg(segs, "khống chế", tKC, tDT != null ? Math.min(tDT, tMax) : tMax, "kc");
      if (tDT != null && tDT < tMax) addSeg(segs, "Đã dập tắt", tDT, tMax, "cho");
      luaRows.push({ nhom: "lua", loai: "chay_vung", id: v.id, nhan: `🌲 ${cfgV.ten}${(ctx.S.chay_vung || []).length > 1 ? " " + (vi + 1) : ""}`, segs });
    });
    // 0422x + 0423s: Đưa Dải ngăn cháy (S.duong_bang) vào tầng Nạn nhân, Vật cản & Hạ tầng
    (ctx.S.duong_bang || []).forEach((b, bi) => {
      if (!b || !Array.isArray(b.diem) || b.diem.length < 2) return;
      const segs = [];
      if (b.co_san !== false) {
        addSeg(segs, "đường băng có sẵn", 0, tMax, "cho");
      } else {
        const td = ctx.KQ && ctx.KQ.tien_do_bang && ctx.KQ.tien_do_bang[b.id];
        const cb = ctx.KQ && ctx.KQ.mp && Array.isArray(ctx.KQ.mp.canh_bao_bang)
          ? ctx.KQ.mp.canh_bao_bang.find(q => String(q.bang_id) === String(b.id))
          : null;
        const tuHD = b.kieu === "dot_chan" ? "đốt chặn" : (b.kieu === "bang_uot" ? "phun ẩm" : "mở đường băng");
        if (td && td.t_bat_dau != null && td.t_xong != null) {
          if (td.t_bat_dau > 0.05) addSeg(segs, "chờ " + (b.kieu === "dot_chan" ? "đốt chặn" : "mở"), 0, td.t_bat_dau, "cho");
          if (cb && cb.t_cham < td.t_xong - 0.05) {
            if (cb.t_cham > td.t_bat_dau + 0.05) addSeg(segs, tuHD, td.t_bat_dau, cb.t_cham, "vc");
            addSeg(segs, b.kieu === "dot_chan" ? "⚠ lửa vượt đoạn chưa đốt xong" : "⚠ lửa vượt đoạn chưa mở xong", Math.max(td.t_bat_dau, cb.t_cham), Math.min(td.t_xong, tMax), "lua");
          } else {
            addSeg(segs, tuHD, td.t_bat_dau, td.t_xong, "vc");
          }
          if (td.t_xong < tMax) addSeg(segs, "đã chặn lửa", td.t_xong, tMax, "kc");
        } else if (cb) {
          if (cb.t_cham > 0.05) addSeg(segs, "chưa giao đội mở", 0, cb.t_cham, "vc");
          addSeg(segs, b.kieu === "dot_chan" ? "⚠ lửa vượt dải (chưa đốt)" : "⚠ lửa vượt dải (chưa mở)", cb.t_cham, tMax, "lua");
        } else {
          addSeg(segs, "chưa giao đội mở (chưa chặn lửa)", 0, tMax, "vc");
        }
      }
      nguoiRows.push({ nhom: "nguoi", loai: "duong_bang", id: b.id, nhan: `🪓 Đường băng${(ctx.S.duong_bang || []).length > 1 ? " " + (bi + 1) : ""} (${b.rong_m || 8} m)`, segs });
    });
    // TẦNG 3 (DƯỚI): NẠN NHÂN, VẬT CẢN & CON NGƯỜI
    (ctx.S.cuu_nan || []).forEach((c, i) => {
      const l = lichCuuNan(c), segs = [];
      if (l) {
        const laYTe = !!(l.ct && l.ct.ma === "y_te");
        if (l.duoi_nuoc) {
          const tenCN = l.cach_nuoc === "voi_sao" ? "với sào" : l.cach_nuoc === "nem_phao" ? "ném phao" : l.cach_nuoc === "cheo_xuong" ? "xuồng cứu" : "bơi cứu";
          addSeg(segs, `cứu đuối (${tenCN})`, l.t0, l.tBo != null ? l.tBo : l.t2, "cn");
          addSeg(segs, "đưa bờ" + (l.ct ? (laYTe ? " → Y tế" : " → 115") : ""), l.tBo != null ? l.tBo : l.t2, l.t3, "dien");
        } else {
          addSeg(segs, "tiếp cận & sơ cứu", l.t0, l.t2, "cn");
          addSeg(segs, "đưa ra" + (l.ct ? (laYTe ? " tổ Y tế" : " xe 115") : ""), l.t2, l.t3, "dien");
        }
        if (l.ct && !laYTe) addSeg(segs, "chuyển viện", l.t3 + ctx.CN_GD.t_cuu_thuong, l.t3 + ctx.CN_GD.t_cuu_thuong + 3, "chay");
        else if (laYTe) addSeg(segs, "Y tế sơ cứu tại bờ", l.t3, Math.min(tMax, l.t3 + 1.5), "kc");
      } else addSeg(segs, c.duoi_nuoc ? "chờ cứu đuối" : "chờ đơn vị cứu", 0, tMax, "vc");
      nguoiRows.push({ nhom: "nguoi", loai: "cuu_nan", id: c.id, nhan: `${c.duoi_nuoc ? "🌊" : "🧍"} Nạn nhân ${i + 1}`, segs });
    });
    // 0419f (JOB-SUA-23): Mốc cháy lan sang từng thuyền neo trên dải thời gian
    if (ctx.ketQuaChayLanThuyen) {
      const lanT = ctx.ketQuaChayLanThuyen();
      (lanT.su_kien || []).forEach(sk => {
        nguoiRows.push({ nhom: "nguoi", loai: "thuyen", id: sk.id, nhan: `🔥 lan sang ${sk.ten}`, segs: [{ ten: `bắt cháy phút ${fmt(sk.t_phut)}`, t0: sk.t_phut, t1: tMax, k: "lua" }] });
      });
    }
    (ctx.S.vat_can || []).forEach(v => {
      const o = VAT_CAN[v.loai] || VAT_CAN.vat_lieu, segs = [];
      const xuLy = ctx.xuLyVatCan(v.id);
      if (xuLy && Number.isFinite(xuLy.xong)) {
        addSeg(segs, `xử lý ${o.ten.toLowerCase()}`, xuLy.batDau, xuLy.xong, "vc");
      } else if (!xuLy && !v.de_nguyen && v.xu_ly != null) {
        let td = o.t || T_DON;
        if (v.loai === "dam_dong" && TAC_DUNG_TB.day_canh_gioi) {
          const coDay = (ctx.S.thiet_bi || []).some(q => (q.ma === "day_canh_gioi" || q.ma === "coc_canh_gioi") && kc([q.lat, q.lng], [v.lat, v.lng]) <= TAC_DUNG_TB.day_canh_gioi.tam_dam_dong_m);
          if (coDay) td = +(td * TAC_DUNG_TB.day_canh_gioi.he_so_don).toFixed(2);
        }
        let t0 = 2;
        if (String(v.xu_ly).startsWith("tb:")) { const tb = ctx.S.thiet_bi.find(q => q.id === +String(v.xu_ly).slice(3)); if (tb) t0 = (+tb.t_den || 0) + 0.3; }
        else { const x = ctx.S.xe.find(q => q.id === +v.xu_ly); if (x) t0 = (+x.t_den || 0) + 0.3; }
        addSeg(segs, `dọn ${o.ten.toLowerCase()}`, t0, t0 + td, "vc");
      } else addSeg(segs, "chặn đường", 0, tMax, "vc");
      nguoiRows.push({ nhom: "nguoi", loai: "vat_can", id: v.id, nhan: `${o.i} ${o.ten}`, segs });
    });
    if (!anNg) {
      const tXeDau = ctx.S.xe.length ? Math.min(...ctx.S.xe.filter(x => !mauXe(x.mau).khieng_tay).map(x => +x.t_den || 0)) : 5;
      (ctx.S.nguoi || []).forEach(n => {
        const k = NGUOI[n.loai], segs = [], xeG = n.xe != null ? ctx.S.xe.find(x => x.id === n.xe) : null;
        const t0 = n.loai === "co_so" ? 0.25 : (xeG ? +xeG.t_den || 0 : 0);
        if (n.loai === "trinh_sat") { addSeg(segs, "trinh sát quanh lửa", t0, t0 + 1.2, "tk"); addSeg(segs, "trinh sát xong", t0 + 1.2, t0 + 2.0, "kc"); }
        else if (n.loai === "co_so") {
          // 0417j: dải giờ theo đúng lịch người thật (chuoiViecCS — cùng nguồn với vị trí người & pa.binh), không còn "dập ban đầu" cố định từ 0,25'
          const ch = chuoiViecCS(n);
          if (ch) {
            const { tLua0, tPhatHien } = ch.ctx;
            addSeg(segs, "phát hiện, báo động", tLua0, tPhatHien, "tk");
            const dsBuoc = ch.soNguoi > 1 && ch.ctx.dsVCS.length > 1 ? ch.ra.slice(0, ch.ctx.dsVCS.length).map(a => a[0]) : ch.ra[0];
            let tCuoi = tPhatHien;
            dsBuoc.forEach(st => {
              const v0 = st.v0; if (!v0 || !isFinite(st.tXong)) { addSeg(segs, "chờ giao việc", st.tBatDau, tMax, "cho"); tCuoi = tMax; return; }
              if (v0.loai === "binh") { addSeg(segs, "lấy bình, tiếp cận", st.tBatDau, st.tPhun, "tk"); addSeg(segs, "phun bình", st.tPhun, st.tHet, "phun"); }
              else if (v0.loai === "hong_vt" || v0.loai === "tru") { addSeg(segs, "rải vòi", st.tBatDau, st.t2, "tk"); addSeg(segs, v0.loai === "tru" ? "phun từ trụ" : "phun họng vách tường", st.t2, Math.min(st.tXong, tMax), "phun"); }
              else if (v0.loai === "cau_dao") addSeg(segs, st.cd && st.cd.loai === "gas" ? "khóa van gas" : "cắt cầu dao", st.tBatDau, st.t2, "dien");
              else if (v0.loai === "nan_nhan") addSeg(segs, "hỗ trợ nạn nhân", st.tBatDau, st.t2, "cn");
              else if (v0.loai === "chay") { addSeg(segs, "tiếp cận", st.tBatDau, st.t1, "tk"); addSeg(segs, "dập ban đầu", st.t1, st.tXong, "phun"); }
              tCuoi = Math.max(tCuoi, Math.min(st.tXong, tMax));
            });
            if (tCuoi < tMax) addSeg(segs, "cảnh giới", tCuoi, tMax, "tk");
          }
        }
        else if (n.loai === "chi_huy" && tDapTat() != null && tDapTat() < tMax) { // 0417j: sau dập tắt chỉ huy kiểm tra, báo cáo
          addSeg(segs, "chỉ huy", t0, tDapTat(), "dien"); addSeg(segs, "kiểm tra, báo cáo dập tắt", tDapTat(), tMax, "kc");
        }
        else addSeg(segs, n.loai === "chi_huy" ? "chỉ huy" : "bổ sung lực lượng", t0, tMax, "dien");
        nguoiRows.push({ nhom: "nguoi", loai: "nguoi", id: n.id, nhan: `${k.hinh} ${k.ten}`, segs });
      });
      (ctx.S.thiet_bi || []).filter(t => t.nhom === "nguoi").forEach(t => {
        const dm = window.HinhVe && HinhVe.DM.nguoi[t.ma], segs = [];
        if (t.ma === "dien_luc" && tcDien && tcDien.tb && tcDien.tb.id === t.id) addSeg(segs, "cắt điện", tcDien.t0, tcDien.t, "dien");
        else if (t.ma === "y_te") {
          // 0419s: Y tế chỉ bắt đầu sơ cứu từ lúc nạn nhân được đưa lên bờ / bàn giao, trước đó trực cấp cứu tại bờ
          const cnYT = (ctx.S.cuu_nan || []).map(lichCuuNan).filter(l => l && ((l.ct && l.ct.id === t.id) || (l.duoi_nuoc && !l.ct)));
          if (cnYT.length) {
            const tNhan = Math.min(...cnYT.map(l => l.t3 != null ? l.t3 : (l.tBo != null ? l.tBo : l.t2)));
            const tXong = Math.max(...cnYT.map(l => (l.t3 != null ? l.t3 : l.t2) + 1.5));
            if (tNhan > 0.05) addSeg(segs, "trực cấp cứu tại bờ", 0, tNhan, "cho");
            addSeg(segs, "tiếp nhận & sơ cứu", tNhan, Math.min(tMax, Math.max(tNhan + 0.5, tXong)), "cn");
          } else {
            addSeg(segs, "trực cấp cứu", 0, tMax, "cho");
          }
        }
        else addSeg(segs, t.nhiem_vu || (dm ? dm.ten : t.ma), 0, tMax, "dien");
        nguoiRows.push({ nhom: "nguoi", loai: "tb", id: t.id, nhan: `👤 ${dm ? dm.ten : t.ma}`, segs });
      });
    }
    const dsLe = ctx.lichThietBiLe();
    (ctx.S.thiet_bi || []).filter(t => TAC_DUNG_TB[t.ma] || dsLe.has(t.id)).forEach(t => {
      const le = dsLe.get(t.id);
      if (le) {
        const segs = [];
        if (le.loi) addSeg(segs, le.loi, 0, tMax, "cho");
        else {
          const themPha = (ten, t0, t1, k = "tk") => { if (t1 > t0) segs.push({ ten, t0, t1, k }); };
          themPha("xuống xe", le.t0, le.tRoiXe);
          themPha("đi lấy thiết bị", le.tRoiXe, le.tLay);
          themPha("lấy thiết bị", le.tLay, le.tCam);
          themPha("mang đến điểm triển khai", le.tCam, le.tToi);
          themPha("triển khai", le.tToi, le.tSS);
          if (le.cho) themPha(le.cho, le.tSS, tMax, "cho");
          else if (["den", "quat", "coc", "day"].includes(le.cfg.kieu)) themPha("trực vận hành", le.tSS, Math.min(tMax, ctx.gioRoiThietBi(le)), "dien");
          else themPha(le.cfg.ten, le.tSS, le.tHet, "dien");
        }
        nguoiRows.push({ nhom: "nguoi", loai: "tb", id: t.id, nhan: `🧰 ${le.cfg.ten}`, segs });
        return;
      }
      const cfg = TAC_DUNG_TB[t.ma], l = lichMangThietBi(t), t0 = l ? l.t1 : 0, tSS = t0 + (+cfg.t_trien_khai || 0), segs = [];
      const lb = laBinhCC(t) ? lichBinh(t) : null;
      if (l && !(lb && lb.nguon === "co_so")) addSeg(segs, "mang tới", l.t0, l.t1, "tk");
      if (t.ma === "dem_hoi") { addSeg(segs, "bơm đệm (30 s)", t0, tSS, "tk"); addSeg(segs, "đệm sẵn sàng", tSS, tMax, "cn"); }
      else if (t.ma === "thang_3") { addSeg(segs, "dựng thang", t0, tSS, "tk"); addSeg(segs, "thang tầng 2–3", tSS, tMax, "cn"); }
      else if (t.ma === "quat_hut_khoi") addSeg(segs, "chờ người vận hành", 0, tMax, "cho");
      else if (t.ma === "binh_bot" || t.ma === "binh_co2") {
        // 0417j: theo lichBinh — chỉ có "phun dập" khi có người cầm và thật sự phun
        if (lb && lb.phun) { if (lb.nguon === "co_so") addSeg(segs, "cơ sở cầm tới", lb.tCam, lb.tPhun, "tk"); addSeg(segs, "phun dập", lb.tPhun, lb.tHet, "phun"); }
        else if (lb) addSeg(segs, "đặt sẵn (ngoài tầm phun)", lb.tToi, tMax, "cho");
        else addSeg(segs, "để sẵn, chưa ai cầm", 0, tMax, "cho");
      }
      else if (t.ma === "may_bom_noi") { addSeg(segs, "thả bơm nổi", t0, tSS, "tk"); addSeg(segs, "bơm cấp nước", tSS, tMax, "phun"); }
      else if (t.ma === "day_canh_gioi") { addSeg(segs, "căng dây", t0, tSS, "tk"); addSeg(segs, "khoanh vùng 12 m", tSS, tMax, "vc"); }
      const icMap = { dem_hoi: "🟦", thang_3: "🪜", quat_hut_khoi: "🌀", binh_bot: "🧯", binh_co2: "🧯", may_bom_noi: "⛽", day_canh_gioi: "🚧" };
      nguoiRows.push({ nhom: "nguoi", loai: "tb", id: t.id, nhan: `${icMap[t.ma] || "🧰"} ${cfg.ten}`, segs });
    });
    const rows = [].concat(xeRows, luaRows, nguoiRows);
    return { rows, xeRows, luaRows, nguoiRows, tMax };
  }
  let ccKeo = null, ccVuaKeo = 0;
  function veCapCut() {
    if (ccKeo) return;
    const el = $("#khung-capcut"); if (!el) return;
    const hien = ctx.S.buoc === 4 && hienCapCut;
    el.hidden = !hien;
    if ($("#nut-capcut")) $("#nut-capcut").classList.toggle("tat", !hienCapCut);
    if (!hien) return;
    const { xeRows, luaRows, nguoiRows, tMax } = xayDuLieuCapCut();
    const pct = t => Math.max(0, Math.min(100, (t / tMax) * 100));
    const choSua = (r, s) => (r.loai === "xe" || r.loai === "tb") ? (s.k === "tk" ? "both" : "shift") : "";
    const buocVach = tMax <= 12 ? 1 : tMax <= 25 ? 2 : 5;
    let thuoc = "", luoi = "";
    for (let t = 0; t <= tMax; t += buocVach) {
      const lPct = pct(t);
      thuoc += `<span style="left:${lPct}%">${t}'</span>`;
      if (t > 0 && t < tMax) luoi += `<div class="cc-luoi" style="left:${lPct}%"></div>`;
    }
    const veHang = r => `<div class="cc-row"><div class="cc-lbl" data-cc-loai="${r.loai}" data-cc-id="${r.id}" title="${esc(r.nhan)}">${esc(r.nhan)}</div><div class="cc-track" data-cc-tmax="${tMax.toFixed(2)}">${luoi}${r.segs.map(s => {
      const ed = choSua(r, s);
      return `<div class="cc-seg k-${s.k}" data-cc-t="${s.t0.toFixed(2)}" data-cc-t0="${s.t0.toFixed(2)}" data-cc-t1="${s.t1.toFixed(2)}" data-cc-k="${s.k}" data-cc-loai="${r.loai}" data-cc-id="${r.id}"${ed ? ` data-cc-edit="${ed}"` : ""} style="left:${pct(s.t0)}%;width:${Math.max(1.8, pct(s.t1) - pct(s.t0))}%" title="${esc(s.ten)} (${fmt(s.t0)}' – ${fmt(s.t1)}')${ed ? " · Kéo thân để dời giờ / kéo mép phải chỉnh thời lượng" : ""}">${esc(s.ten)}${ed === "both" ? '<span class="cc-h cc-hr" title="Kéo mép phải chỉnh thời lượng"></span>' : ""}</div>`;
    }).join("")}<div class="cc-kim" style="left:${pct(ctx.S.t)}%"></div></div></div>`;
    el.innerHTML = `<div class="cc-wrap"><div class="cc-thuoc"><div class="cc-thuoc-trai">🎬 Dải thời gian (phút)</div><div class="cc-thuoc-vach">${thuoc}</div></div>`
      + (xeRows.length ? `<div class="cc-nhom">🚒 Xe & Phương tiện (kéo thanh để đổi giờ / kéo mép phải chỉnh thời lượng)</div>${xeRows.map(veHang).join("")}` : "")
      + (luaRows.length ? `<div class="cc-nhom cc-nhom-lua">🔥 Đám cháy (trung tâm)</div>${luaRows.map(veHang).join("")}` : "")
      + (nguoiRows.length ? `<div class="cc-nhom">🧑 Nạn nhân, Vật cản & Con người</div>${nguoiRows.map(veHang).join("")}` : "")
      + `</div>`;
  }
  if ($("#khung-capcut")) {
    const ccEl = $("#khung-capcut");
    ccEl.addEventListener("pointerdown", e => {
      const seg = e.target.closest(".cc-seg[data-cc-edit]"); if (!seg) return;
      const track = seg.closest(".cc-track"); if (!track) return;
      const kieu = e.target.closest(".cc-hr") ? "trim" : "shift";
      ccKeo = {
        seg, kieu, loai: seg.dataset.ccLoai, id: +seg.dataset.ccId,
        x0: e.clientX, wTrack: Math.max(80, track.clientWidth), tMax: +track.dataset.ccTmax || 10,
        t0: +seg.dataset.ccT0, t1: +seg.dataset.ccT1, moved: false
      };
      seg.classList.add("dang-keo");
    });
    window.addEventListener("pointermove", e => {
      if (!ccKeo) return;
      const dx = e.clientX - ccKeo.x0;
      if (Math.abs(dx) > 4) ccKeo.moved = true;
      if (!ccKeo.moved) return;
      const dt = Math.round((dx / ccKeo.wTrack) * ccKeo.tMax * 10) / 10;
      ccKeo.dt = dt;
      const pct = t => Math.max(0, Math.min(100, (t / ccKeo.tMax) * 100));
      if (ccKeo.kieu === "shift") {
        const nt0 = Math.max(0, ccKeo.t0 + dt), dur = ccKeo.t1 - ccKeo.t0;
        ccKeo.seg.style.left = pct(nt0) + "%";
        nhac(`Dời thời điểm: ${fmt(nt0)}' – ${fmt(nt0 + dur)}'`);
      } else {
        const ndur = Math.max(0.3, (ccKeo.t1 - ccKeo.t0) + dt);
        ccKeo.seg.style.width = Math.max(1.5, pct(ccKeo.t0 + ndur) - pct(ccKeo.t0)) + "%";
        nhac(`Thời lượng triển khai: ${fmt(ndur)}'`);
      }
    });
    window.addEventListener("pointerup", () => {
      if (!ccKeo) return;
      const k = ccKeo; ccKeo = null;
      k.seg.classList.remove("dang-keo");
      if (!k.moved || !k.dt) return;
      ccVuaKeo = Date.now();
      if (k.loai === "xe") {
        const x = ctx.S.xe.find(v => v.id === k.id);
        if (x) {
          if (k.kieu === "shift") { x.t_den = Math.max(0, Math.round((+x.t_den + k.dt) * 10) / 10); x.t_tay = true; }
          else {
            const ndur = Math.max(0.3, Math.round(((k.t1 - k.t0) + k.dt) * 10) / 10);
            ctx.S.tuyen.filter(tu => tu.xe === x.id).forEach(tu => { tu.t_trien_khai = ndur; tu.t_tk_tay = true; });
          }
          doi();
        }
      } else if (k.loai === "tb") {
        const tb = (ctx.S.thiet_bi || []).find(v => v.id === k.id);
        if (tb) {
          if (k.kieu === "shift") { tb.t_den = Math.max(0, Math.round(((+tb.t_den || 0) + k.dt) * 10) / 10); tb.t_tay = true; }
          else { tb.t_trien_khai = Math.max(0.3, Math.round(((k.t1 - k.t0) + k.dt) * 10) / 10); }
          doi();
        }
      }
    });
    ccEl.addEventListener("click", e => {
      if (Date.now() - ccVuaKeo < 200) return;
      const seg = e.target.closest(".cc-seg");
      if (seg) { chonMon(seg.dataset.ccLoai, +seg.dataset.ccId, true, true, true); datT(+seg.dataset.ccT); return; }
      const lbl = e.target.closest(".cc-lbl");
      if (lbl) chonMon(lbl.dataset.ccLoai, +lbl.dataset.ccId, true, true, true);
    });
  }
  if ($("#nut-capcut")) $("#nut-capcut").onclick = () => { hienCapCut = !hienCapCut; veCapCut(); };
  function capNhatKimCapCut() {
    const el = $("#khung-capcut"); if (!el || el.hidden) return false;
    const tr = el.querySelector(".cc-track[data-cc-tmax]"); if (!tr) return false;
    const tMax = +tr.dataset.ccTmax || 10;
    const pct = Math.max(0, Math.min(100, (ctx.S.t / tMax) * 100)) + "%";
    el.querySelectorAll(".cc-kim").forEach(k => { k.style.left = pct; });
    return true;
  }
  function veMocViTri() {
    let el = $("#moc-vi-tri");
    if (!el && $("#duoi")) {
      el = document.createElement("div"); el.id = "moc-vi-tri";
      const hang = $("#duoi .hang");
      if (hang) hang.before(el); else $("#duoi").prepend(el);
    }
    if (!el) return;
    const mocs = ctx.S.moc_vi_tri || {}, lim = Math.max(1, tDung());
    const items = [];
    Object.entries(mocs).forEach(([id, ds]) => (ds || []).forEach((m, idx) => items.push({ id, idx, t: m.t, t_het: m.t_het, doan: !!m.doan })));
    el.hidden = !items.length || ctx.S.buoc !== 4;
    if (el.hidden) { el.innerHTML = ""; return; }
    el.innerHTML = items.map(it => {
      const p0 = Math.max(0, Math.min(100, it.t / lim * 100));
      if (it.doan) {
        const t2 = it.t_het != null ? it.t_het : lim;
        const w = Math.max(1.2, Math.min(100 - p0, (t2 - it.t) / lim * 100));
        return `<span class="vach-moc-vt" data-moc-id="${esc(it.id)}" data-moc-idx="${it.idx}" data-moc-t="${it.t}" style="left:${p0}%;width:${w}%" title="Mốc cả đoạn phút ${fmt(it.t)}–${it.t_het == null ? "hết" : fmt(it.t_het)} (bấm nhảy tới · chuột phải xóa)"></span>`;
      }
      return `<span class="cham-moc-vt" data-moc-id="${esc(it.id)}" data-moc-idx="${it.idx}" data-moc-t="${it.t}" style="left:${p0}%" title="Mốc phút ${fmt(it.t)} (bấm nhảy tới · chuột phải xóa)"></span>`;
    }).join("");
    el.onclick = e => { const c = e.target.closest(".cham-moc-vt, .vach-moc-vt"); if (c) datT(+c.dataset.mocT); };
    el.oncontextmenu = e => {
      const c = e.target.closest(".cham-moc-vt, .vach-moc-vt"); if (!c) return;
      e.preventDefault();
      const ds = (ctx.S.moc_vi_tri || {})[c.dataset.mocId];
      if (ds) { ds.splice(+c.dataset.mocIdx, 1); if (!ds.length) delete ctx.S.moc_vi_tri[c.dataset.mocId]; doi(); nhac("Đã xóa mốc vị trí (Ctrl+Z để lùi lại).", 3500); }
    };
  }

  function veDuoi(chiThoiGian) {
    $("#khung-bd").hidden = !ctx.S.lop.bd;
    veMocViTri();
    if (!(chiThoiGian && capNhatKimCapCut())) veCapCut();
    const mp = ctx.KQ.mp;
    let s = "";
    if (mp) {
      const ev = [];
      ctx.S.xe.forEach((x, i) => ev.push([+x.t_den, `xe ${i + 1} tới`]));
      if (mp.tLang != null) ev.push([mp.tLang, "lăng đầu phun tới lửa"]);
      if (Array.isArray(mp.su_kien_noi_voi)) {
        mp.su_kien_noi_voi.forEach(sk => {
          if (sk.tu_chuyen_dam) return;
          ev.push([sk.t0, `chỉ huy lệnh dừng → nối thêm +${sk.them_cuon} cuộn vòi`]);
        });
      }
      if (Array.isArray(mp.su_kien_chuyen_dam)) {
        mp.su_kien_chuyen_dam.forEach(sk => ev.push([sk.t0, nhanChuyenDam(sk)]));
      }
      if (Array.isArray(mp.canh_bao_bang)) {
        mp.canh_bao_bang.forEach(cb => {
          const tuHD = cb.kieu === "dot_chan" ? "đốt chặn" : (cb.kieu === "bang_uot" ? "phun ẩm" : "mở");
          const msg = cb.chua_giao
            ? `⚠️ lửa vượt dải ngăn cháy chưa ${tuHD} (chưa giao lực lượng)`
            : (cb.da_mo_m >= 0.5
              ? `⚠️ lửa vượt đoạn chưa ${tuHD} xong (đã ${tuHD} ${fmt(cb.da_mo_m, 0)}/${fmt(cb.chieu_dai_m, 0)} m)`
              : `⚠️ lửa tới dải ngăn cháy trước khi ${tuHD} xong (xong ${fmt(cb.t_xong != null ? cb.t_xong : cb.t_hieu_luc, 1)}')`);
          ev.push([cb.t_cham, msg]);
        });
      }
      if (mp.tKC != null) {
        ev.push([mp.tKC, "khống chế"]);
        ev.push([mp.tKC + ctx.MOC_DAU_KB.t_dap_tat_sau_kc_phut, "✅ Đã dập tắt"]);
      }
      Object.entries(mp.hetNuoc).forEach(([k, v]) => { if (v != null && (mp.tKC == null || v < mp.tKC) && ctx.S.xe.some(x => x.id === +k)) ev.push([v, `xe ${ctx.S.xe.findIndex(x => x.id === +k) + 1} hết nước`]); });
      const truoc = ev.filter(e => e[0] <= ctx.S.t).sort((a, b) => b[0] - a[0])[0], sau = ev.filter(e => e[0] > ctx.S.t).sort((a, b) => a[0] - b[0])[0];
      s = [truoc && `${fmt(truoc[0])}': ${truoc[1]}`, sau && `sắp tới ${fmt(sau[0])}': ${sau[1]}`].filter(Boolean).join(" · ");
    } else if ((ctx.S.cuu_nan || []).length || ctx.S.xe.length) {
      // 0419s: Kịch bản cứu đuối / CNCH không có đám cháy -> hiện đúng mốc cứu nạn thay vì "Đặt đám cháy để chạy"
      const ev = [];
      ctx.S.xe.forEach((x, i) => ev.push([+x.t_den || 0, `xe ${i + 1} tới`]));
      (ctx.S.cuu_nan || []).forEach((c, i) => {
        const l = lichCuuNan(c); if (!l) return;
        ev.push([l.t1, `tiếp cận nạn nhân ${i + 1}`]);
        if (l.duoi_nuoc && l.tBo != null) ev.push([l.tBo, `đưa nạn nhân ${i + 1} lên bờ`]);
        ev.push([l.t3, l.ct ? `bàn giao ${l.ct.ma === "y_te" ? "Y tế" : "xe 115"}` : `nạn nhân ${i + 1} an toàn`]);
      });
      const truoc = ev.filter(e => e[0] <= ctx.S.t).sort((a, b) => b[0] - a[0])[0];
      const sau = ev.filter(e => e[0] > ctx.S.t).sort((a, b) => a[0] - b[0])[0];
      s = [truoc && `${fmt(truoc[0])}': ${truoc[1]}`, sau && `sắp tới ${fmt(sau[0])}': ${sau[1]}`].filter(Boolean).join(" · ") || "Diễn tập cứu nạn";
    } else s = "Đặt đám cháy hoặc nạn nhân để chạy";
    $("#moc").textContent = s;
    if (ctx.S.lop.bd) veBieuDo();
  }
  function veBieuDo() {
    const cv = $("#bieu-do"), W = cv.clientWidth || 600, Hh = 70;
    if (cv.width !== W) cv.width = W;
    const g = cv.getContext("2d");
    g.clearRect(0, 0, W, Hh);
    if (!ctx.KQ.mp) return;
    // 0425b: Đồng bộ trục ngang biểu đồ với tDung() (giống thanh trượt oT & CapCut) và đưa Qcan về 0 sau mốc đã dập tắt
    const tMax = Math.max(1, tDung());
    const tDT = ctx.KQ.mp.tKC != null ? (ctx.KQ.mp.tKC + (ctx.MOC_DAU_KB ? ctx.MOC_DAU_KB.t_dap_tat_sau_kc_phut : 2.0)) : null;
    const bs = (ctx.KQ.mp.buoc || []).filter(b => b.t <= tMax + 0.51).map(b => ({
      t: b.t,
      Qcan: (tDT != null && b.t >= tDT - 1e-6) ? 0 : (+b.Qcan || 0),
      Qphun: +b.Qphun || 0
    }));
    if (!bs.length) return;
    const mx = Math.max(1, ...bs.map(b => Math.max(b.Qcan, b.Qphun)));
    const X = t => (t / tMax) * W, Y = v => Hh - 14 - (v / mx) * (Hh - 24);
    const buocLuoi = tMax <= 10 ? 1 : (tMax <= 24 ? 2 : (tMax <= 40 ? 5 : 10));
    g.strokeStyle = "#eef0f3"; g.lineWidth = 1;
    g.font = "500 9.5px system-ui"; g.fillStyle = "#94a3b8"; g.textAlign = "center";
    for (let t = 0; t <= tMax; t += buocLuoi) {
      const xt = X(t);
      g.beginPath(); g.moveTo(xt, 0); g.lineTo(xt, Hh - 12); g.stroke();
      if (t > 0 && t < tMax) g.fillText(t + "'", xt, Hh - 2);
    }
    [["Qcan", "#d64545"], ["Qphun", "#2f8f4e"]].forEach(([k, m]) => {
      g.beginPath(); g.strokeStyle = m; g.lineWidth = 2;
      bs.forEach((b, i) => { const x = X(b.t), y = Y(b[k]); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.stroke();
    });
    const moc = (t, mau) => { if (t == null || t > tMax) return; g.fillStyle = mau; g.beginPath(); g.arc(X(t), 6, 4, 0, 7); g.fill(); };
    ctx.S.xe.forEach(x => moc(+x.t_den, "#7a8796")); moc(ctx.KQ.mp.tLang, "#2b6cb0"); moc(ctx.KQ.mp.tKC, "#2f8f4e");
    Object.values(ctx.KQ.mp.hetNuoc || {}).forEach(v => moc(v, "#d64545"));
    g.strokeStyle = "#1f2933"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(ctx.S.t), 0); g.lineTo(X(ctx.S.t), Hh - 12); g.stroke();
  }
  const oT = $("#o-t");
      function fmtGiay(phut) {
    const tongS = Math.max(0, Math.round((+phut || 0) * 60));
    const m = Math.floor(tongS / 60), s = tongS % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }
  // 01/12: Điểm cuối gọn gàng (không rê dài 60' khi chạy diễn tập; muốn xem tới 60' thì chọn "Tới 60:00")
  function tDung() {
    if (ctx.kieuDung === "60") return 60;
    let cuoi = 0;
    ctx.S.xe.forEach(x => { cuoi = Math.max(cuoi, (+x.t_den || 0) + 1.5); });
    if (ctx.KQ && ctx.KQ.tuyen) ctx.KQ.tuyen.forEach(t => { cuoi = Math.max(cuoi, (+t.t_phun || 0) + 2); });
    (ctx.S.cuu_nan || []).forEach(c => { const l = lichCuuNan(c); if (l) cuoi = Math.max(cuoi, l.t3 + 1); });
    (ctx.S.thiet_bi || []).forEach(t => { const l = lichMangThietBi(t); if (l) cuoi = Math.max(cuoi, l.t1 + 1); });
    ctx.lichThietBiLe().forEach(l => {
      if (l.loi) return;
      const het = ctx.gioRoiThietBi(l);
      cuoi = Math.max(cuoi, (Number.isFinite(het) ? het : l.tSS) + 1);
    });
    (ctx.S.thiet_bi || []).forEach(t => ctx.lichXeTiepCan(t).forEach(l => { cuoi = Math.max(cuoi, l.tXong + 1); }));
      (ctx.S.thiet_bi || []).filter(t => t.nhom === "xe").forEach(t => { cuoi = Math.max(cuoi, (+t.t_den || 0) + 1.5); });
      if (ctx.ketQuaChayLanThuyen) (ctx.ketQuaChayLanThuyen().su_kien || []).forEach(sk => { cuoi = Math.max(cuoi, (+sk.t_phut || 0) + 2); });
      if (ctx.KQ && ctx.KQ.mp && Array.isArray(ctx.KQ.mp.su_kien_noi_voi)) {
        ctx.KQ.mp.su_kien_noi_voi.forEach(sk => { cuoi = Math.max(cuoi, (+sk.t1 || 0) + 2); });
      }
      if (ctx.KQ && ctx.KQ.mp && Array.isArray(ctx.KQ.mp.su_kien_chuyen_dam)) {
        ctx.KQ.mp.su_kien_chuyen_dam.forEach(sk => { cuoi = Math.max(cuoi, (+sk.t1 || 0) + 2); });
      }
      if (ctx.KQ && ctx.KQ.mp && ctx.KQ.mp.tKC != null) cuoi = Math.max(cuoi, ctx.KQ.mp.tKC + ctx.MOC_DAU_KB.t_dap_tat_sau_kc_phut + 1.0);
    else if (ctx.S.chay) return Math.min(12, Math.max(4, Math.ceil((cuoi + 2) * 2) / 2));
    return Math.min(30, Math.max(4, Math.ceil(cuoi * 2) / 2));
  }
  function datT(t) {
    ctx.S.t = Math.max(0, Math.min(60, Math.round(t * 1000) / 1000));
    const lim = tDung();
    if (oT.max !== String(lim)) oT.max = String(lim);
    oT.value = ctx.S.t;
    $("#nhan-t").textContent = fmtGiay(ctx.S.t);
    ve(true);
    capNhatTomTatDau();
  }
  oT.oninput = () => datT(+oT.value);
  $("#bieu-do").addEventListener("click", e => { const r = e.target.getBoundingClientRect(); const tMax = Math.max(1, tDung()); datT(Math.max(0, Math.min(tMax, (e.clientX - r.left) / r.width * tMax))); });
  $("#nut-bd").onclick = () => { ctx.S.lop.bd = !ctx.S.lop.bd; veDuoi(); luuTam(); };

  let lanTruoc = 0;
  function datBoHen() {
    if (!ctx.hen) return;
    clearInterval(ctx.hen);
    lanTruoc = performance.now();
    // Chạy mượt 20 khung/giây theo thời gian thực (giây): 1× = đúng giây thật, 2× = nhanh gấp đôi
    ctx.hen = setInterval(() => {
      const now = performance.now(), dtS = Math.min(0.25, (now - lanTruoc) / 1000);
      lanTruoc = now;
      const lim = tDung();
      const prevT = ctx.S.t;
      const next = Math.min(lim, ctx.S.t + (dtS * ctx.tocDo) / 60);
      datT(next);
      // 0423s: Hiện toast cảnh báo đúng lúc chạy tới mốc lửa vượt dải ngăn cháy chưa mở xong
      if (ctx.KQ && ctx.KQ.mp && Array.isArray(ctx.KQ.mp.canh_bao_bang)) {
        ctx.KQ.mp.canh_bao_bang.forEach(cb => {
          const quaMoc = (cb.t_cham > 0 && prevT < cb.t_cham && next >= cb.t_cham)
            || (cb.t_cham === 0 && prevT === 0 && next > 0);
          if (quaMoc) nhac(`⚠️ ${cb.thong_bao}`, 5500);
        });
      }
      if (ctx.S.t >= lim - 1e-4) {
        chayDung();
        if (ctx.KQ && ctx.KQ.mp && ctx.KQ.mp.tKC == null && lim >= 60) {
          $("#moc").innerHTML = '<span class="canh">Chưa đủ nước khống chế trong 60 phút</span>';
          nhac("⚠ Chưa đủ nước khống chế trong 60 phút!", 6000);
        } else {
          nhac(`Đã chạy hết toàn bộ diễn biến (${fmtGiay(lim)}).`, 4000);
        }
      }
    }, 50);
  }
  // Chế độ xem (như app trong video): ẩn hết thao tác, chỉ còn dải thời gian + nút Thoát. Bấm Bắt đầu mới chạy, tránh bấm nhầm.
  // 03/12/2026: soát lỗi trước khi diễn tập (thiếu người cứu nạn, xe không vào được, xe đỗ trong vòng an toàn)

    return {
      xayDuLieuCapCut, veCapCut, capNhatKimCapCut, veMocViTri,
      veDuoi, veBieuDo, oT, fmtGiay, tDung, datT, datBoHen
    };
  };
})(window);
