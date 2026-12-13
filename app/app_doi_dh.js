// 0427s34 (JOB-SUA-34): Module tách riêng cho:
// 1. Bơm nổi chọn đội hình (lưới DOI_HINH giống xe CC, chặn theo công suất bơm, kiểm đủ người SO_NGUOI_CAN_DH)
// 2. Đổi đội hình giữa chừng (cắt lăng khi lửa nhỏ, lắp thêm lăng khi người cứu nạn về) — đồng bộ moPhong, Bước 4, thoại, timeline.
(function (global) {
  "use strict";
  global.AppModules = global.AppModules || {};

  // Thời gian thao tác đổi đội hình (phút) — GIẢ ĐỊNH (khóa lăng / bơm, thay đầu lăng hoặc lắp ba chạc rải nhánh mới, mở lại nước)
  const T_DOI_CAT_PHUT = 0.35;  // ~21 giây cắt lăng A -> B (giả định)
  const T_DOI_LAP_PHUT = 0.65;  // ~39 giây lắp ba chạc & rải thêm nhánh lăng B (giả định)
  const T_CAT_MAC_DINH_SAU_PHUN = 4.0; // nếu chưa có mốc khống chế tKC thì đặt cắt sau lúc bắt đầu phun 4 phút (giả định)

  // Danh sách đội hình hợp lệ cho máy bơm nổi (bỏ Lăng giá nóc xe & Truyền nước vào xitec)
  const DS_DH_BOM_NOI = ["1b", "1b_gap", "1a", "2b", "a_2b", "2a", "lang_gia", "rulo", "bot"];

  // Danh sách đội hình hợp lệ khi đổi đội hình giữa chừng
  const DS_DH_DOI = ["1b", "1b_gap", "1a", "2b", "a_2b", "2a", "lang_gia", "rulo", "bot"];

  // Lưu lượng tham chiếu theo từng bài đội hình (từ mchs2002 tr.88 áp 40 m / catalogue Hiệp Hòa tr.3)
  function thongSoDH(dh, opt) {
    const T = global.TinhToan;
    const D = opt && opt.D;
    const timLang = (dMm) => (D && Array.isArray(D.lang)) ? (D.lang.find(l => l.d === dMm) || D.lang[0]) : null;
    const layQ = (dMm, mac) => {
      const l = timLang(dMm);
      if (!T || !l || !T.luuLuongLang) return mac;
      const r = T.luuLuongLang(l, 40);
      const v = typeof r === "number" ? r : (r && r.y);
      return isFinite(v) ? +Number(v).toFixed(2) : mac;
    };
    const qB = layQ(13, 3.7);
    const qA = layQ(19, 7.4);
    const l28 = timLang(28);
    const qLG = (l28 && Array.isArray(l28.Q)) ? +l28.Q[0] : 15.0;
    const MAP = {
      "1b":       { soLang: 1, Q: qB,           voi: "B51", langMm: 13, cuonThem: 0, loai: "nuoc", nhanh: 1, tenNgan: "1 lăng B" },
      "1b_gap":   { soLang: 1, Q: qB,           voi: "B51", langMm: 13, cuonThem: 0, loai: "nuoc", nhanh: 1, tenNgan: "1 lăng B gấp" },
      "1a":       { soLang: 1, Q: qA,           voi: "A66", langMm: 19, cuonThem: 0, loai: "nuoc", nhanh: 1, tenNgan: "1 lăng A" },
      "2b":       { soLang: 2, Q: +(qB * 2).toFixed(2), voi: "B51", langMm: 13, cuonThem: 2, loai: "nuoc", nhanh: 2, tenNgan: "2 lăng B" },
      "a_2b":     { soLang: 3, Q: +(qA + qB * 2).toFixed(2), voi: "B51", langMm: 13, cuonThem: 4, loai: "nuoc", nhanh: 3, tenNgan: "1A + 2B" },
      "2a":       { soLang: 2, Q: +(qA * 2).toFixed(2), voi: "A66", langMm: 19, cuonThem: 2, loai: "nuoc", nhanh: 2, tenNgan: "2 lăng A" },
      "lang_gia": { soLang: 1, Q: qLG,          voi: "A66", langMm: 28, cuonThem: 0, loai: "nuoc", nhanh: 1, tenNgan: "Lăng giá" },
      "rulo":     { soLang: 1, Q: 2.5,          voi: "R",   langMm: 13, cuonThem: 0, loai: "nuoc", nhanh: 1, tenNgan: "Ru-lô" },
      "bot":      { soLang: 1, Q: 6.0,          voi: "B51", langMm: 19, cuonThem: 0, loai: "bot",  nhanh: 1, tenNgan: "Lăng bọt" },
    };
    const base = MAP[dh] || MAP["1a"];
    // Chặn công suất máy bơm nổi theo TAC_DUNG_TB.may_bom_noi.Q_lps (16,9 l/s, nguồn Amphibio Hydra 2; áp cao giảm nhẹ — giả định)
    const maxQ = (opt && opt.maxQ > 0) ? +opt.maxQ : Infinity;
    const tongQ = Math.min(base.Q, maxQ);
    const biChan = base.Q > maxQ + 1e-6;
    return Object.assign({}, base, { dh: dh || "1a", tongQ, Q_moi_lang: +(tongQ / base.soLang).toFixed(2), biChan, maxQ });
  }

  global.AppModules.taoDoiDoiHinh = function taoDoiDoiHinh(ctx) {
    const {
      T, DOI_HINH, MO_TA_DH, SO_NGUOI_CAN_DH, hinhDH,
      fmt, esc, GD, kc, diem, huong, lopVe, veVoiChay,
      kipXeKhac, lichCuuNan, tenNganXeViec, mauXe, tDapTat
    } = ctx;
    const tenDoiHinhThemLang = dh => dh === "a_2b" ? "1 lăng A cùng 2 lăng B" : DOI_HINH[dh] || dh;

    // Công suất tối đa của máy bơm nổi (l/s): lấy từ TAC_DUNG_TB.may_bom_noi.Q_lps (16,9 l/s, Amphibio Hydra 2)
    function congSuatBomNoi() {
      const cfg = T && T.TAC_DUNG_TB && T.TAC_DUNG_TB.may_bom_noi;
      return (cfg && +cfg.Q_lps > 0) ? +cfg.Q_lps : 16.9;
    }

    function doiHinhHienTaiCua(obj, loai) {
      if (!obj) return "1b";
      if (loai === "tb" && obj.ma === "may_bom_noi") return obj.doi_hinh || "1a";
      if (obj.doi_hinh) return obj.doi_hinh;
      const kh = ctx.KQ && ctx.KQ.keHoach && ctx.KQ.keHoach[obj.id];
      if (kh && kh.doi_hinh) return kh.doi_hinh;
      const tu = (ctx.S.tuyen || []).find(t => t.xe === obj.id);
      if (tu) {
        if (tu.nhanh >= 2 && tu.lang >= 19) return "2a";
        if (tu.nhanh >= 2) return "2b";
        if (tu.lang >= 19) return "1a";
      }
      return "1b";
    }

    // Chuẩn hóa danh sách mốc đổi đội hình x.doi_dh = [{ t, dh }] thành chuỗi mốc đầy đủ cho moPhong / Bước 4 / thoại / timeline
    function chuanHoaDoiDH(obj, loai, dhGoc, maxQ) {
      if (!obj || !Array.isArray(obj.doi_dh) || !obj.doi_dh.length) return [];
      const ds = obj.doi_dh
        .filter(m => m && isFinite(+m.t) && +m.t > 0 && m.dh && DOI_HINH[m.dh])
        .map((m, idx) => ({ t: +m.t, dh: m.dh, idx, tu_dong: m.tu_dong || null }))
        .sort((a, b) => a.t - b.t);
      const ra = [];
      let curDH = dhGoc || doiHinhHienTaiCua(obj, loai);
      let curTS = thongSoDH(curDH, { D: ctx.D, maxQ });
      ds.forEach(m => {
        const nextTS = thongSoDH(m.dh, { D: ctx.D, maxQ });
        let kieu = "doi", dt = T_DOI_CAT_PHUT, cauHo = "Đổi đội hình!";
        if (nextTS.soLang > curTS.soLang) {
          kieu = "lap"; dt = T_DOI_LAP_PHUT; cauHo = "Lắp thêm lăng!";
        } else if (nextTS.soLang < curTS.soLang || nextTS.tongQ < curTS.tongQ - 0.5) {
          kieu = "cat"; dt = T_DOI_CAT_PHUT;
          cauHo = (m.dh === "1b" || m.dh === "1b_gap") ? "Cắt lăng B!" : "Cắt giảm lăng!";
        }
        ra.push({
          t0: +m.t.toFixed(2),
          t1: +(m.t + dt).toFixed(2),
          dt,
          dh_cu: curDH,
          dh: m.dh,
          so_lang_cu: curTS.soLang,
          so_lang: nextTS.soLang,
          Q_cu: curTS.tongQ,
          Q: nextTS.tongQ,
          kieu,
          cau_ho: cauHo,
          ten_dh: tenDoiHinhThemLang(m.dh),
          tu_dong: m.tu_dong
        });
        curDH = m.dh;
        curTS = nextTS;
      });
      return ra;
    }

    // Tính số chiến sĩ hiện có trong đơn vị được cử vận hành bơm nổi (nguoi_bom_tu)
    function soNguoiDonViBomNoi(t) {
      if (!t || !t.nguoi_bom_tu || t.nguoi_bom_tu.id == null) return 0;
      const nb = t.nguoi_bom_tu;
      if (nb.loai === "xe") {
        const x = (ctx.S.xe || []).find(v => String(v.id) === String(nb.id));
        if (!x) return 0;
        const m = mauXe(x.mau);
        return x.kip != null ? +x.kip : (m.khieng_tay ? 4 : 6);
      }
      const tb = (ctx.S.thiet_bi || []).find(v => String(v.id) === String(nb.id));
      return tb ? kipXeKhac(tb).length : 0;
    }

    function kiemNguoiBomNoi(t) {
      if (!t || t.ma !== "may_bom_noi" || t.che_do_bom !== "chua_chay_bo" || !t.nguoi_bom_tu) return null;
      const dh = t.doi_hinh || "1a";
      const can = (SO_NGUOI_CAN_DH && SO_NGUOI_CAN_DH[dh]) ? SO_NGUOI_CAN_DH[dh] : 4;
      const co = soNguoiDonViBomNoi(t);
      if (co < can) {
        return { thieu: can - co, co, can, dh, tenDH: tenDoiHinhThemLang(dh) };
      }
      return null;
    }

    // Sinh các tuyến cho máy bơm nổi trong buildPa theo đội hình đã chọn (và chặn công suất bơm nổi)
    function tuyenBomNoiPa(t, tSS, lg) {
      const maxQ = congSuatBomNoi();
      const dh = t.doi_hinh || "1a";
      const ts = thongSoDH(dh, { D: ctx.D, maxQ });
      const soCuon = Math.max(1, Math.ceil((lg.keo || 0) / 20)) + ts.cuonThem;
      const tPhun = tSS + lg.tRai + (ts.soLang > 1 ? 0.25 : 0); // +15 s lắp ba chạc nhánh 2 (giả định)
      const mocDoi = chuanHoaDoiDH(t, "tb", dh, maxQ);
      const doiPerLang = (idxLang) => mocDoi.map(m => ({
        t0: m.t0, t1: m.t1,
        Q: idxLang < m.so_lang ? +(m.Q / Math.max(1, m.so_lang)).toFixed(2) : 0,
        so_lang: m.so_lang, dh: m.dh, kieu: m.kieu, cau_ho: m.cau_ho, xe: "tb_" + t.id
      }));
      // Tạo đúng số lăng ban đầu; nếu có mốc lắp thêm lăng vượt số lăng ban đầu, thêm nhánh dự phòng (Q ban đầu = 0, bật sau mốc lắp)
      const maxLang = Math.max(ts.soLang, ...mocDoi.map(m => m.so_lang));
      const ra = [];
      for (let i = 0; i < maxLang; i++) {
        const qDau = i < ts.soLang ? ts.Q_moi_lang : 0;
        ra.push({
          xe: "tb_" + t.id,
          Q: qDau,
          n: i === 0 ? soCuon : 0,
          V_cuon: 0,
          t_phun: tPhun,
          dam: lg.dam.k,
          toi_lua: () => true,
          toi_lua_k: () => true,
          khong_dap: false,
          doi_dh: doiPerLang(i),
          bom_noi_id: t.id,
          nhanh_idx: i
        });
      }
      return ra;
    }

    // Tính vị trí các đầu lăng của máy bơm nổi từ langBomNoi (nhánh >= 2 tách 2 bên như xe chữa cháy)
    function viTriCacLangBomNoi(t, lg, soLang) {
      const pBo = lg.pBo, pLang = lg.pLang, F = [lg.dam.lat, lg.dam.lng];
      if (soLang <= 1) return [{ goc: pBo, dau: pLang }];
      const h = huong(pLang, F);
      const pBC = kc(pBo, pLang) > 6 ? diem(pLang[0], pLang[1], 5, (h + 180) % 360) : pBo;
      if (soLang === 2) {
        return [
          { goc: pBC, dau: diem(pBC[0], pBC[1], 6, h - 28) },
          { goc: pBC, dau: diem(pBC[0], pBC[1], 6, h + 28) }
        ];
      }
      return [
        { goc: pBC, dau: pLang },
        { goc: pBC, dau: diem(pBC[0], pBC[1], 6, h - 32) },
        { goc: pBC, dau: diem(pBC[0], pBC[1], 6, h + 32) }
      ];
    }

    // Trạng thái đội hình của 1 xe/bơm nổi tại phút tPhut (trước / đang đổi / sau đổi)
    function trangThaiDoiTai(obj, loai, tPhut) {
      const maxQ = (loai === "tb" && obj && obj.ma === "may_bom_noi") ? congSuatBomNoi() : Infinity;
      const dhGoc = doiHinhHienTaiCua(obj, loai);
      const tsGoc = thongSoDH(dhGoc, { D: ctx.D, maxQ });
      const ds = chuanHoaDoiDH(obj, loai, dhGoc, maxQ);
      let dh = dhGoc, soLang = tsGoc.soLang, Q = tsGoc.tongQ, dangDoi = null, daDoi = null;
      for (const m of ds) {
        if (tPhut >= m.t0 && tPhut < m.t1) {
          dangDoi = m;
          break;
        }
        if (tPhut >= m.t1) {
          dh = m.dh; soLang = m.so_lang; Q = m.Q; daDoi = m;
        }
      }
      return { dhGoc, soLangGoc: tsGoc.soLang, dh, soLang, Q, dangDoi, daDoi, ds };
    }

    // Vẽ vòi & các đầu lăng của máy bơm nổi (chế độ "Kéo vòi lên bờ phun"), hỗ trợ nhiều lăng & đổi đội hình
    function veBomNoiBo(t, lg, canhChay, tSS, veVoiNoiBN) {
      const dGanB = lg.dam, pBoB = lg.pBo;
      const tNow = canhChay ? ctx.S.t : 0;
      const st = trangThaiDoiTai(t, "tb", tNow);
      const soLangVe = canhChay ? st.soLang : st.soLangGoc;
      const soLangMax = Math.max(st.soLangGoc, soLangVe);
      veVoiNoiBN([t.lat, t.lng], pBoB);
      const fR = !canhChay ? 1 : Math.max(0, Math.min(1, (tNow - tSS) / Math.max(1e-6, lg.tRai)));
      const nhanhs = viTriCacLangBomNoi(t, lg, soLangMax);
      // 0427cl25: vòi chính đi theo đường người dùng uốn (lg.duong), nhiều lăng thì dừng ở ba chạc
      const RG = Array.isArray(lg.duong) && lg.duong.length >= 2 ? lg.duong.map(q => q.slice()) : [pBoB, lg.pLang];
      if (soLangMax > 1) RG[RG.length - 1] = nhanhs[0].goc;
      const LG = ctx.dai ? ctx.dai(RG) : lg.keo;
      // Đoạn vòi chính từ bờ tới ba chạc / đầu lăng
      if (lg.keo > 0.5 && fR > 0) {
        const vB = fR >= 1 || !ctx.doanCon ? RG : ctx.doanCon(RG, 0, Math.max(0.3, fR * LG));
        const chayNuoc = fR >= 1 && !st.dangDoi;
        (chayNuoc ? veVoiChay(vB, { color: "#1f4f8a", pulseColor: "#e0f2fe", weight: 4 }) : L.polyline(vB, { color: "#1f4f8a", weight: 4, dashArray: "6 4", opacity: 0.9, interactive: false })).addTo(lopVe);
      }
      // Vẽ từng nhánh lăng (lăng bỏ khi cắt vẽ nét mờ, lăng mới có tia phun)
      if (fR >= 1) {
        const tDT = tDapTat();
        const conChay = !(tDT != null && tNow >= tDT - 1e-9);
        nhanhs.forEach((nh, idx) => {
          const biCat = canhChay && idx >= soLangVe;
          if (soLangMax > 1 && kc(nh.goc, nh.dau) > 0.5) {
            if (biCat) {
              L.polyline([nh.goc, nh.dau], { color: "#64748b", weight: 3, dashArray: "4 5", opacity: 0.38, interactive: false }).addTo(lopVe);
            } else if (!st.dangDoi) {
              veVoiChay([nh.goc, nh.dau], { color: "#1f4f8a", pulseColor: "#e0f2fe", weight: 3.5 }).addTo(lopVe);
            } else {
              L.polyline([nh.goc, nh.dau], { color: "#1f4f8a", weight: 3.5, dashArray: "5 4", opacity: 0.7, interactive: false }).addTo(lopVe);
            }
          }
          if (canhChay && !biCat && !st.dangDoi && dGanB && lg.ok && conChay) {
            const hB = Math.round(huong(nh.dau, [dGanB.lat, dGanB.lng]));
            const dB = Math.min(21, kc(nh.dau, [dGanB.lat, dGanB.lng]));
            const coneB = [nh.dau];
            for (let a = -10; a <= 10; a += 4) coneB.push(diem(nh.dau[0], nh.dau[1], dB, hB + a));
            L.polygon(coneB, { color: "#bae6fd", weight: 1, opacity: 0.7, fillColor: "#e0f2fe", fillOpacity: 0.42, interactive: false }).addTo(lopVe);
            L.circleMarker([dGanB.lat, dGanB.lng], { radius: 8, color: "#bae6fd", weight: 1.5, fillColor: "#e0f2fe", fillOpacity: 0.45, interactive: false }).addTo(lopVe);
          }
        });
      }
      return st;
    }

    // 0427cl25 (ní: "ko biết cần bao nhiêu vòi"): số cuộn vòi A của bơm nổi kéo lên bờ (vòi nổi + vòi trên bờ + nhánh theo đội hình)
    function soCuonBomNoiBo(t, lg) {
      if (!t || !lg) return null;
      const ts = thongSoDH(t.doi_hinh || "1a", { D: ctx.D, maxQ: congSuatBomNoi() });
      const mNoi = kc([t.lat, t.lng], lg.pBo);
      const noi = mNoi > 1 ? Math.max(1, Math.ceil(mNoi / 20)) : 0;
      const bo = Math.max(1, Math.ceil((lg.keo || 0) / 20));
      const them = ts.cuonThem || 0;
      return { mNoi, noi, mBo: lg.keo || 0, bo, them, soLang: ts.soLang, tong: noi + bo + them };
    }

    // Bước 4: Vẽ phần thay đổi đội hình của xe chữa cháy / bơm khiêng tay (lắp thêm nhánh lăng hoặc để cuộn vòi mờ khi cắt bớt lăng)
    function veDoiDHXeBuoc4(canh) {
      if (ctx.S.buoc !== 4 || ctx.S.lop.so_do) return;
      const tNow = ctx.S.t, tDT = tDapTat();
      const conChay = !(tDT != null && tNow >= tDT - 1e-9);
      (ctx.S.xe || []).forEach(x => {
        if (!Array.isArray(x.doi_dh) || !x.doi_dh.length) return;
        const st = trangThaiDoiTai(x, "xe", tNow);
        if (!st.daDoi && !st.dangDoi) return;
        const tuXe = (ctx.KQ && Array.isArray(ctx.KQ.tuyen)) ? ctx.KQ.tuyen.filter(q => q.goc && q.goc.xe === x.id) : [];
        if (!tuXe.length) return;
        const t0 = tuXe[0], dGoc = t0.goc.diem;
        if (t0.phaCatA) return;
        if (!Array.isArray(dGoc) || dGoc.length < 2) return;
        const pDau = dGoc[dGoc.length - 1];
        const dsD = ctx.dsDam ? ctx.dsDam() : [];
        const dMuc = dsD[t0.dam] || dsD[0];
        if (!dMuc) return;
        const F = [dMuc.lat, dMuc.lng];
        const hF = huong(pDau, F);
        // Nếu lắp thêm lăng so với đội hình ban đầu và đã thao tác xong: vẽ nhánh vòi B tách từ ba chạc + tia nước
        if (st.daDoi && st.soLang > st.soLangGoc) {
          const pBC = diem(pDau[0], pDau[1], 5.5, (hF + 180) % 360);
          const soThem = st.soLang - st.soLangGoc;
          for (let k = 0; k < soThem; k++) {
            const lech = (k % 2 === 0 ? 1 : -1) * (28 + Math.floor(k / 2) * 14);
            const pMoi = diem(pBC[0], pBC[1], 7, hF + lech);
            veVoiChay([pBC, pMoi], { color: "#1f4f8a", pulseColor: "#e0f2fe", weight: 3.5 }).addTo(lopVe);
            if (conChay) {
              const hM = huong(pMoi, F), dM = Math.min(18, kc(pMoi, F));
              const cone = [pMoi];
              for (let a = -9; a <= 9; a += 3) cone.push(diem(pMoi[0], pMoi[1], dM, hM + a));
              L.polygon(cone, { color: "#bae6fd", weight: 1, opacity: 0.72, fillColor: "#e0f2fe", fillOpacity: 0.42, interactive: false }).addTo(lopVe);
            }
            if (canh && Array.isArray(canh.nguoi)) {
              canh.nguoi.push({
                id: 285000 + x.id * 10 + k, xe: x.id, so: 7 + k, vai: "so_3",
                vi_tri: pMoi, dang_lam: "cầm lăng lắp thêm (" + tenDoiHinhThemLang(st.dh) + ")",
                sang: false, mo: false
              });
            }
          }
        }
        // Nếu cắt giảm lăng (hoặc cắt lăng A -> B): để lại nét mờ biểu thị đoạn vòi đã cắt/cuộn lại (không chữ trên bản đồ)
        if (st.daDoi && st.daDoi.kieu === "cat") {
          const pCuon = diem(pDau[0], pDau[1], 4.5, (hF + 125) % 360);
          L.polyline([pDau, pCuon], { color: "#64748b", weight: 3, dashArray: "4 4", opacity: 0.42, interactive: false }).addTo(lopVe);
        }
      });
    }

    // Mốc sớm nhất người cứu nạn của xe quay về tới xe (dùng cho nút "Lắp thêm lăng sau cứu nạn")
    function mocNguoiCuuNanVe(x) {
      if (!x) return null;
      const cnXe = (ctx.S.cuu_nan || []).filter(c => c.xe === x.id && c.tb_cuu == null);
      const tVeDs = cnXe.map(c => {
        const l = lichCuuNan ? lichCuuNan(c) : null;
        return l && isFinite(l.t3) ? +l.t3 : null;
      }).filter(v => v != null);
      if (tVeDs.length) return Math.min(...tVeDs);
      return null;
    }

    // Mốc tự cắt khi lửa nhỏ: lúc đám cháy mục tiêu đã khống chế (tKC); chưa có tKC -> sau phun 4 phút (giả định)
    function mocTuCatLuaNho(obj, loai) {
      const mp = ctx.KQ && ctx.KQ.mp;
      if (mp && mp.tKC != null && isFinite(mp.tKC)) return Math.max(0.5, +mp.tKC.toFixed(1));
      if (loai === "xe") {
        const tt = (ctx.KQ && ctx.KQ.tuyen || []).filter(q => q.goc && q.goc.xe === obj.id);
        const tPhun = tt.length ? Math.min(...tt.map(q => +q.t_phun || 0)) : ((+obj.t_den || 0) + 1.5);
        return +(tPhun + T_CAT_MAC_DINH_SAU_PHUN).toFixed(1);
      }
      return 6.0; // giả định
    }

    // HTML lưới chọn đội hình cho Máy bơm nổi (chế độ "Kéo vòi lên bờ phun")
    function htmlLuoiDHBomNoi(t) {
      const maxQ = congSuatBomNoi();
      const dhChon = t.doi_hinh || "";
      const ts = thongSoDH(dhChon || "1a", { D: ctx.D, maxQ });
      const thieu = kiemNguoiBomNoi(t);
      let h = `<h3 style="margin-top:8px">Đội hình máy bơm nổi</h3>`
        + `<div class="luoi-dh">`
        + `<button type="button" data-bn-dh="${t.id}:" class="dh-o${!dhChon ? " dang" : ""}" title="Mặc định 1 lăng A từ đầu vòi bờ"><img src="${hinhDH("tu_chon")}" alt=""><span>Tự chọn (1 lăng A)</span></button>`
        + DS_DH_BOM_NOI.map(k => `<button type="button" data-bn-dh="${t.id}:${k}" class="dh-o${dhChon === k ? " dang" : ""}" title="${esc(k === "a_2b" ? tenDoiHinhThemLang(k) : MO_TA_DH[k] || DOI_HINH[k])}"><img src="${hinhDH(k)}" alt=""><span>${esc(tenDoiHinhThemLang(k))}</span></button>`).join("")
        + `</div>`
        + `<p class="goi-y">Lưu lượng đội hình: <b>${fmt(ts.tongQ)} l/s</b> (${ts.soLang} lăng · giới hạn công suất bơm nổi ${fmt(maxQ)} l/s${ts.biChan ? ", đã chặn công suất" : ""}).</p>`;
      if (thieu) {
        h += `<p class="canh">⚠️ Thiếu ${thieu.thieu} người cho đội hình <b>${esc(thieu.tenDH)}</b> (cần ${thieu.can}, đơn vị cử chỉ có ${thieu.co} người).</p>`;
      }
      return h;
    }

    // HTML mục "Đổi đội hình lúc…" trong thẻ xe (S.xe) hoặc thẻ bơm nổi (tb)
    function htmlDoiDoiHinh(loai, obj) {
      const ds = Array.isArray(obj.doi_dh) ? obj.doi_dh : [];
      const prefix = `${loai}:${obj.id}`;
      const tGoiYCat = mocTuCatLuaNho(obj, loai);
      const tCNVe = loai === "xe" ? mocNguoiCuuNanVe(obj) : null;
      const dhCur = doiHinhHienTaiCua(obj, loai);
      const dhMacDinhLap = dhCur === "1a" ? "a_2b" : "2b";
      let h = `<h3 style="margin-top:8px">Đổi đội hình lúc… ${GD("Cắt giảm lăng khi lửa nhỏ hoặc lắp thêm lăng khi người cứu nạn về. Thời gian thao tác đổi là giả định.")}</h3>`;
      if (ds.length) {
        h += `<div class="ds-doi-dh" style="display:flex;flex-direction:column;gap:4px;margin-bottom:6px">`
          + ds.map((m, i) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;background:var(--mat2);border:1px solid var(--vien);border-radius:6px;padding:4px 8px;font-size:12px;color:var(--chu)"><span>⏱ Phút <b>${fmt(+m.t)}</b> → <b>${esc(tenDoiHinhThemLang(m.dh))}</b></span><button type="button" data-doi-dh-xoa="${prefix}:${i}" title="Bỏ mốc này" style="padding:1px 6px">✕</button></div>`).join("")
          + `</div>`;
      }
      h += `<div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap;margin-bottom:6px">`
        + `<input type="number" min="0.5" max="60" step="0.5" value="${tGoiYCat}" data-doi-dh-t="${prefix}" style="width:62px" title="Phút đổi đội hình">`
        + `<select data-doi-dh-sel="${prefix}" style="flex:1;min-width:110px">`
        + DS_DH_DOI.map(k => `<option value="${k}"${k === "1b" ? " selected" : ""}>${esc(tenDoiHinhThemLang(k))}</option>`).join("")
        + `</select>`
        + `<button type="button" data-doi-dh-them="${prefix}">＋ Thêm</button>`
        + `</div>`
        + `<div class="chip-tb" style="margin-bottom:4px">`
        + window.AppModules.nutChon({ attrs: `data-doi-dh-cat="${prefix}"`, icon: "✂", label: `Tự cắt khi lửa nhỏ (p.${fmt(tGoiYCat)})`, title: "Tự đặt mốc cắt về 1 lăng B lúc đám cháy đã khống chế (giả định)" })
        + (tCNVe != null ? window.AppModules.nutChon({ attrs: `data-doi-dh-lap="${prefix}:${tCNVe.toFixed(1)}:${dhMacDinhLap}"`, icon: "➕", label: `Lắp thêm lăng sau cứu nạn (p.${fmt(tCNVe)})`, title: `Người đi cứu nạn về tới xe ở phút ${fmt(tCNVe)} → lắp thêm lăng` }) : "")
        + `</div>`;
      return h;
    }

    return {
      T_DOI_CAT_PHUT, T_DOI_LAP_PHUT, DS_DH_BOM_NOI, DS_DH_DOI,
      congSuatBomNoi, thongSoDH, doiHinhHienTaiCua, chuanHoaDoiDH,
      soNguoiDonViBomNoi, kiemNguoiBomNoi, tuyenBomNoiPa, viTriCacLangBomNoi,
      trangThaiDoiTai, veBomNoiBo, soCuonBomNoiBo, veDoiDHXeBuoc4, mocNguoiCuuNanVe, mocTuCatLuaNho,
      htmlLuoiDHBomNoi, htmlDoiDoiHinh, tenDoiHinhThemLang
    };
  };
})(window);
