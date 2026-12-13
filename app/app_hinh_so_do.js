// Module hình học chung cho Sơ đồ PC08 (JOB-SUA-31)
// Một nguồn vẽ duy nhất: cả veSoDo() (Leaflet trên bản đồ) và app_xuat_pc08.js (SVG xuất)
// cùng đọc danh sách nét từ dsHinhSoDo({ t, canhChay }).
(function (global) {
  global.AppModules = global.AppModules || {};

  global.AppModules.taoHinhSoDo = function taoHinhSoDo(ctx) {
    const KH = global.KyHieu;
    const HV = global.HinhVe;
    const T = global.TinhToan;
    const DD = global.DuongDi;

    const PH_MAP = {
      y_te: "YT|Y tế 115",
      csgt: "CSGT|CSGT",
      dien_luc: "ĐL|Điện lực",
      dan_phong: "DP|Dân phòng",
    bien_phong: "BP|Bộ đội Biên phòng",
    kiem_lam: "KL|Kiểm lâm"
    };

    function maLang(l, j, k) {
      if (!l) return "lang_b";
      return l.loai === "bot"
        ? "lang_bot"
        : l.loai === "lang_gia"
          ? "lang_gia"
          : (k === 3 && j === 1) || +l.d >= 19
            ? "lang_a"
            : "lang_b";
    }

    function dsHinhSoDo(opt) {
      const o = opt || {};
      const S = ctx.S;
      const KQ = ctx.KQ;
      const canhChay = !!o.canhChay;
      const tVal = o.t != null ? +o.t : (canhChay ? (+S.t || 0) : 0);

      const items = [];
      const b = ctx.buocT ? ctx.buocT(tVal) : null;
      const ds = ctx.dsDam ? ctx.dsDam() : [];
      const tDT = ctx.tDapTat ? ctx.tDapTat() : null;
      const daDapTat = canhChay && tDT != null && tVal >= tDT - 1e-9;
      const mocLua = ctx.MOC_DAU_KB ? ctx.MOC_DAU_KB.t_lua_s : 2.5;
      const mocPH = ctx.MOC_DAU_KB ? ctx.MOC_DAU_KB.t_phat_hien_s : 15;
      const chuaChay = canhChay && tVal < mocLua / 60 - 1e-9;

      // 1. Đám cháy điểm (nhà cháy / vùng cháy tròn-quạt / hướng lan / cờ cháy)
      if (!chuaChay) {
        ds.forEach((d, idxD) => {
          const L0 = b ? (b.dam && b.dam[d.k] ? b.dam[d.k].L : b.L) : 0;
          const goc = +d.goc || 360;
          const c = [d.lat, d.lng];
          let daToNha = false;
          const dsNha = (S.quet && Array.isArray(S.quet.nha)) ? S.quet.nha : [];
          dsNha.forEach(gN => {
            if (!daToNha && DD && DD.trongRao && DD.trongRao(c, [gN.concat([gN[0]])])) {
              items.push({
                kieu: "vung", loai: "khu_chay", hinh: "polygon",
                diem: gN, da_dap_tat: daDapTat, kh: "khu_chay"
              });
              daToNha = true;
            }
          });
          if (!daToNha && L0 > 0) {
            if (goc >= 360) {
              items.push({
                kieu: "vung", loai: "khu_chay", hinh: "circle",
                tam: c, r_m: L0, da_dap_tat: daDapTat, kh: "khu_chay"
              });
            } else {
              const pg = [c];
              const h0 = +d.huong - goc / 2;
              for (let a = 0; a <= goc; a += 5) pg.push(ctx.diem(c[0], c[1], L0, h0 + a));
              items.push({
                kieu: "vung", loai: "khu_chay", hinh: "polygon",
                diem: pg, da_dap_tat: daDapTat, kh: "khu_chay"
              });
            }
          }
          if (!daDapTat && goc < 360) {
            items.push({
              kieu: "ky_hieu",
              diem: ctx.diem(c[0], c[1], Math.max(L0, 3) + 4, +d.huong),
              ma: "huong_lan", huong: +d.huong, z: 620
            });
          }
          const goc_ = d.k === 0 ? S.chay : (S.chay_them || [])[d.k - 1];
          const id = d.k === 0 ? 0 : (goc_ ? goc_.id : d.k);
          const loaiInfo = ctx.LOAI_CHAY && ctx.loaiDam ? ctx.LOAI_CHAY[ctx.loaiDam(d.k)] : null;
          items.push({
            kieu: "ky_hieu", diem: c, ma: "co_chay", huong: null,
            nhan: ds.length > 1 ? `ĐC${idxD + 1}` : null,
            z: 900,
            chon: { loai: d.loai, id, ten: (ds.length > 1 ? "Điểm cháy " + (d.k + 1) : "Đám cháy") + (loaiInfo ? " · " + loaiInfo.ten : "") }
          });
        });
      }

      // 2. Cháy vùng (S.chay_vung)
      if (!chuaChay) {
        (S.chay_vung || []).forEach(v => {
          if (!v || !v.diem || v.diem.length < 3) return;
          const idxV = canhChay && KQ && KQ.mp && KQ.mp.vung_idx ? KQ.mp.vung_idx[v.id] : null;
          const dmV = (idxV != null && b && b.dam) ? b.dam[idxV] : null;
          const polySD = (dmV && dmV.diem_vung && dmV.diem_vung.length >= 3) ? dmV.diem_vung : v.diem;
          const cfg = (T && T.CHAY_VUNG_LOAI && T.CHAY_VUNG_LOAI[v.loai]) || { ten: "Cháy vùng" };
          items.push({
            kieu: "vung", loai: "khu_chay", hinh: "polygon",
            diem: polySD, da_dap_tat: daDapTat, kh: "khu_chay",
            chon: { loai: "chay_vung", id: v.id, ten: `🌲 ${cfg.ten}` }
          });
          const dtV = T && T.dienTichChuViVung ? T.dienTichChuViVung(polySD) : null;
          if (dtV && dtV.tam) {
            if (!daDapTat && (+v.v_gio_ms || 0) > 0) {
              items.push({ kieu: "ky_hieu", diem: dtV.tam, ma: "huong_lan", huong: +v.huong_gio || 0, z: 900 });
            } else {
              items.push({
                kieu: "ky_hieu", diem: dtV.tam, ma: "co_chay", huong: null, z: 900,
                chon: { loai: "chay_vung", id: v.id, ten: `🌲 ${cfg.ten}` }
              });
            }
          }
        });
      }

      // 3. Dải ngăn cháy (S.duong_bang)
      (S.duong_bang || []).forEach(db => {
        if (!db || !db.diem || db.diem.length < 2) return;
        const rongM = Math.max(4, +db.rong_m || 10);
        const Ldb = ctx.dai(db.diem);
        const tienDo = KQ?.tien_do_bang?.[db.id];
        let doanMo = [db.diem];
        if (canhChay && db.co_san === false) {
          items.push({
            kieu: "duong", nhom: "duong_bang_du_kien", diem: db.diem,
            mau: "#94a3b8", net: 2, dut: "4 6", mo: 0.55
          });
          doanMo = (tienDo?.doanDaMoTai(tVal) || []).map(([a, b]) => ctx.doanCon(db.diem, a, b));
        }
        doanMo.filter(ds => ds.length >= 2).forEach(diemSD => {
          items.push({
            kieu: "duong", nhom: "duong_bang", diem: diemSD,
            mau: "#111111", net: 4.5, dut: "10 5", mo: 0.78,
            chon: { loai: "duong_bang", id: db.id, ten: `Dải ngăn cháy (${Math.round(rongM)} m)` }
          });
        });
        const danhSach = (ctx.xeNhanCuaViec?.("duong_bang", db.id) || []).filter(g => g.loai_xe === "xe" || g.loai_xe === "tb");
        const nhanDai = `Dải ngăn cháy ${Math.round(rongM)} m` + (!danhSach.length && !tienDo?.phan_doan?.length && db.co_san === false ? " · Chưa giao" : "");
        items.push({ kieu: "nhan_chu", loai: "duong_bang", diem: ctx.diemDoc(db.diem, Ldb / 2), chu: nhanDai });
        const daGan = new Set();
        (tienDo?.phan_doan || []).forEach(pd => {
          const donVi = pd.loai === "xe" ? S.xe.find(x => x.id === pd.id) : (S.thiet_bi || []).find(t => t.id === pd.id);
          if (!donVi) return;
          const dau = ctx.diemDoc(db.diem, pd.s_bat_dau), giua = pd.diem_chi || dau;
          const tiepCan = [donVi.lat, donVi.lng];
          if (ctx.kc(tiepCan, dau) > 1) items.push({ kieu: "duong", nhom: "giao_duong_bang", diem: [tiepCan, dau],
            mau: "#475569", net: 1.4, dut: "2 3", mo: .95, extra: { xe: pd.id, loai: pd.loai, dai: db.id } });
          const lech = ctx.diem(giua[0], giua[1], rongM / 2 + 2, ctx.huong(dau, ctx.diemDoc(db.diem, pd.s_ket_thuc)) + 90);
          items.push({ kieu: "nhan_chu", loai: "giao_duong_bang", diem: lech, chu: pd.ten });
          daGan.add(pd.loai + ":" + pd.id);
        });
        const cho = danhSach.filter(g => !daGan.has(g.loai_xe + ":" + g.xe_id));
        if (cho.length) {
          const p = ctx.diemDoc(db.diem, Ldb / 2), ten = cho.map(g => ctx.tenNganXeViec(g.loai_xe, g.xe_id));
          items.push({ kieu: "nhan_chu", loai: "giao_duong_bang", diem: ctx.diem(p[0], p[1], rongM / 2 + 2, 180),
            chu: ten.join(", ") + " · chờ tiếp cận" });
        }
      });

      // 4. Điểm xuất phát (XP)
      const xpList = ctx.dsXP ? ctx.dsXP() : [];
      xpList.forEach((xp, i) => {
        items.push({
          kieu: "nhan_chu", loai: "xp", diem: xp.p,
          chu: `XP${xpList.length > 1 ? " " + (i + 1) : ""}`,
          chon: { loai: xp.k || "xp", id: xp.id, ten: "Điểm xuất phát" }
        });
      });

      // 5. Đường xe tiến vào (cả S.thiet_bi nhóm xe, S.xe, và đường nước + bến hạ xuồng kéo đến)
      (S.thiet_bi || []).forEach(t => {
        if (ctx.laXuongKeoDen && ctx.laXuongKeoDen(t) && t.xe_keo_id != null) return;
        if (Array.isArray(t.duong_xe) && t.duong_xe.length > 1) {
          items.push({
            kieu: "duong", nhom: "duong_xe_ht", diem: t.duong_xe,
            mau: "#475569", net: 2.0, dut: "7 5", mo: 0.88
          });
        }
      });
      (S.xe || []).forEach(x => {
        if (Array.isArray(x.duong_xe) && x.duong_xe.length > 1) {
          items.push({
            kieu: "duong", nhom: "duong_xe", diem: x.duong_xe,
            mau: "#111111", net: 2.4, dut: "8 5", mo: 0.92
          });
        }
      });
      (S.thiet_bi || []).filter(t => t.nhom === "xe" && ctx.laXuongKeoDen && ctx.laXuongKeoDen(t)).forEach(t => {
        if (Array.isArray(t.duong_nuoc) && t.duong_nuoc.length >= 2) {
          items.push({
            kieu: "duong", nhom: "duong_nuoc", diem: t.duong_nuoc,
            mau: "#111111", net: 2.0, dut: "6 5", mo: 0.88
          });
          if (t.ben_ha) {
            items.push({ kieu: "nhan_chu", loai: "ben_ha", diem: t.ben_ha, chu: "" });
          }
        }
      });

      // 6. Tường rào, Cổng (kể cả khóa 🔒), Vật cản (đa giác hinhVatCan), Cầu dao/Van gas, Kho
      (S.rao || []).forEach(r => {
        if (!r || !r.diem || r.diem.length < 2) return;
        const pts = r.kin ? r.diem.concat([r.diem[0]]) : r.diem;
        items.push({
          kieu: "duong", nhom: "rao", diem: pts,
          mau: "#334155", net: 1.5, dut: "6 3", mo: 0.95,
          chon: { loai: "rao", id: r.id, ten: "Tường rào" }
        });
      });
      (S.cong || []).forEach(c => {
        items.push({
          kieu: "nhan_chu", loai: "cong", diem: [c.lat, c.lng],
          chu: c.ten || "Cổng", bi_khoa: !!c.bi_khoa,
          chon: { loai: "cong", id: c.id, ten: c.ten || "Cổng" }
        });
      });
      (S.vat_can || []).forEach(v => {
        const poly = ctx.hinhVatCan ? ctx.hinhVatCan(v) : null;
        if (!poly || poly.length < 3) return;
        const tenVC = (ctx.VAT_CAN && ctx.VAT_CAN[v.loai] && ctx.VAT_CAN[v.loai].ten) || "Vật cản";
        items.push({
          kieu: "vung", loai: "vat_can", hinh: "polygon",
          diem: poly, chon: { loai: "vat_can", id: v.id, ten: tenVC }
        });
        items.push({ kieu: "nhan_chu", loai: "vat_can", diem: [v.lat, v.lng], chu: v.ten_rieng || tenVC,
          chon: { loai: "vat_can", id: v.id, ten: tenVC } });
      });
      (S.cau_dao || []).forEach(c => {
        const laGas = c.loai === "gas";
        items.push({
          kieu: "ky_hieu", diem: [c.lat, c.lng], ma: null,
          ngoai: laGas ? "Gas|Van gas" : "Đ|Cầu dao điện", z: 580,
          chon: { loai: "cau_dao", id: c.id, ten: laGas ? "Van gas" : "Cầu dao điện" }
        });
      });
      (S.kho || []).forEach(k => {
        items.push({
          kieu: "ky_hieu", diem: [k.lat, k.lng], ma: null,
          ngoai: "Kho|Kho trang bị", z: 540,
          chon: { loai: "kho", id: k.id, ten: k.ten || "Kho trang bị" }
        });
      });

      // 7. Vòi trụ nước / Ống hút Ao-Hồ / Máy bơm nổi / Bơm khiêng tay (đồng nhất veVoiTru)
      const themVoiTru = (tu, den, t0, t1, ten, voiKey, cuonTay, boQuaIds, laOngHut) => {
        const R = ctx.duongVoiTruUon ? ctx.duongVoiTruUon(tu, den, voiKey, boQuaIds, laOngHut) : (laOngHut
          ? [tu, den]
          : (DD && ctx.duongVoiNeXe ? (ctx.duongVoiNeXe(tu, den, boQuaIds, true, true) || [tu, den]) : [tu, den]));
        const L_ = ctx.dai(R);
        let dsDiem = R, xong = true;
        if (canhChay && t0 != null) {
          if (tVal < t0) return;
          const f = Math.min(1, (tVal - t0) / Math.max(1e-6, (t1 || t0 + 0.5) - t0));
          xong = f >= 1;
          dsDiem = xong ? R : ctx.doanCon(R, 0, Math.max(0.3, f * L_));
        }
        const n = laOngHut
          ? Math.max(1, Math.min(2, Math.ceil(L_ / 4)))
          : (cuonTay != null ? Math.max(1, +cuonTay) : (T && ctx.H ? T.soCuon(L_, ctx.H.he_so_tuyen.gia_tri) : Math.max(1, Math.ceil(L_ / 20))));
        const moTa = laOngHut
          ? `${ten}: ${L_.toFixed(1)} m · ${n} ống hút cứng + giỏ lọc`
          : `${ten}: ${Math.round(L_)} m · ${n} cuộn A`;
        items.push({
          kieu: "duong",
          nhom: laOngHut ? "ong_hut" : "voi_a",
          diem: dsDiem,
          mau: laOngHut ? "#0f766e" : "#1f4f8a",
          net: laOngHut ? 3.2 : 2.2,
          dut: null,
          mo: 0.94,
          kh: laOngHut ? "ong_hut" : "voi_a",
          chon: { loai: "voi_tru", id: voiKey, ten: moTa },
          extra: { laOngHut, gio_loc: laOngHut ? tu : null, fullPts: R, nCuon: n, xong }
        });
        if (!laOngHut && xong && ctx.dai(dsDiem) > 10) {
          items.push({ kieu: "nhan_voi", diem: ctx.diemDoc(dsDiem, ctx.dai(dsDiem) / 2), chu: "A" });
        }
      };

      const KC_NOI_TRU = ctx.KC_NOI_TRU || 200;
      const T_HUT = ctx.T_HUT || 60;
      (S.xe || []).forEach((x, idxX) => {
        let tr = null, t0 = null, t1 = null;
        if (x.nguon === "tru") {
          tr = ctx.truCuaXe ? ctx.truCuaXe(x) : null;
          const tamMax = tr && tr.ma === "nguon_nuoc" ? (ctx.tamLayNuoc ? ctx.tamLayNuoc(tr) : 8) : (KC_NOI_TRU + 20);
          if (!tr || ctx.kc([tr.lat, tr.lng], [x.lat, x.lng]) > tamMax) return;
        } else if (canhChay && x._tu_chuyen_tru) {
          tr = x._tu_chuyen_tru.tru; t0 = x._tu_chuyen_tru.t0; t1 = x._tu_chuyen_tru.t1;
        } else return;
        const laOH = tr && tr.ma === "nguon_nuoc";
        if (canhChay && t0 == null) {
          if (laOH) { t0 = (+x.t_den || 0) + 0.08; t1 = (+x.t_den || 0) + T_HUT / 60; }
          else {
            const kh = KQ && KQ.keHoach && KQ.keHoach[x.id];
            const e = kh && kh.lich && kh.lich.find(ev => /trụ/.test(ev.viec) && ev.duong);
            if (e) { t0 = e.tu_phut; t1 = e.den_phut; }
            else { t0 = (+x.t_den || 0) + 0.2; t1 = t0 + 0.5; }
          }
        }
        if (canhChay && tr && tr.ma === "may_bom_noi" && ctx.tSanSangTB) {
          const tSS = ctx.tSanSangTB(tr);
          if (t0 < tSS) { const dt_ = (t1 || t0 + 0.5) - t0; t0 = tSS; t1 = t0 + dt_; }
        }
        const tenDich = (ctx.mauXe && ctx.mauXe(x.mau).khieng_tay) ? "Bơm khiêng tay" : `Xe ${idxX + 1}`;
        const tenNg = laOH ? "Ống hút Ao/Hồ/Sông" : (tr.ma === "may_bom_noi" ? "Vòi A bơm nổi" : "Vòi A trụ");
        const pBom = ctx.hongBom ? ctx.hongBom(x) : [x.lat, x.lng];
        themVoiTru([tr.lat, tr.lng], pBom, t0, t1, `${tenNg} → ${tenDich}`, "xe:" + x.id, x.cuon_tru, ["xe:" + x.id], laOH);
      });

      (S.thiet_bi || []).filter(t => ctx.laXeBon && ctx.laXeBon(t) && t.tru_id != null).forEach(t => {
        const tr = (S.thiet_bi || []).find(v => v.id === t.tru_id);
        if (!tr) return;
        const laOH = tr.ma === "nguon_nuoc";
        if (laOH && ctx.tamLayNuoc && ctx.kc([tr.lat, tr.lng], [t.lat, t.lng]) > ctx.tamLayNuoc(tr)) return;
        let t0 = null, t1 = null;
        if (canhChay) {
          if (laOH) { t0 = (+t.t_den || 0) + 0.1; t1 = t0 + T_HUT / 60; }
          else {
            const lb = ctx.lichXeBon ? ctx.lichXeBon(t) : null;
            const dR = lb && lb.doan && lb.doan.find(d => d.kieu === "rai_tru");
            if (!dR) return;
            t0 = dR.t0; t1 = dR.t1;
          }
        }
        themVoiTru([tr.lat, tr.lng], [t.lat, t.lng], t0, t1, laOH ? "Ống hút Ao/Hồ/Sông → Xe bồn" : "Vòi A trụ → Xe bồn", "tb:" + t.id, t.cuon_tru, ["tb:" + t.id], laOH);
      });

      // Vòi A tiếp nước từ Bơm khiêng tay -> Xe CC / Xe bồn
      (S.xe || []).filter(x => !(ctx.mauXe && ctx.mauXe(x.mau).khieng_tay) && x.nguon && (S.xe || []).some(bm => String(bm.id) === String(x.nguon) && ctx.mauXe && ctx.mauXe(bm.mau).khieng_tay)).forEach((x, idxX) => {
        const bom = (S.xe || []).find(bm => String(bm.id) === String(x.nguon));
        if (!bom) return;
        const t0 = canhChay ? (Math.max(+bom.t_den || 0, +x.t_den || 0) + 0.15) : null;
        const t1 = canhChay ? (t0 + 0.6) : null;
        const pB0 = ctx.hongBom ? ctx.hongBom(bom) : [bom.lat, bom.lng];
        const pB1 = ctx.hongBom ? ctx.hongBom(x) : [x.lat, x.lng];
        themVoiTru(pB0, pB1, t0, t1, `Vòi A Bơm khiêng tay → Xe ${idxX + 1}`, "kt_xe:" + x.id, null, ["xe:" + bom.id, "xe:" + x.id], false);
      });
      // 0427cl16: Vòi A từ Xe CC -> Bơm khiêng tay (bom.nguon = id xe CC)
      (S.xe || []).filter(bm => ctx.mauXe && ctx.mauXe(bm.mau).khieng_tay && bm.nguon != null && /^\d+$/.test(String(bm.nguon))).forEach(bom => {
        const xC = (S.xe || []).find(v => String(v.id) === String(bom.nguon) && !ctx.mauXe(v.mau).khieng_tay);
        if (!xC) return;
        const t0 = canhChay ? (Math.max(+bom.t_den || 0, +xC.t_den || 0) + 0.15) : null;
        const t1 = canhChay ? (t0 + 0.6) : null;
        const pB0 = ctx.hongBom ? ctx.hongBom(xC) : [xC.lat, xC.lng];
        const pB1 = ctx.hongBom ? ctx.hongBom(bom) : [bom.lat, bom.lng];
        themVoiTru(pB0, pB1, t0, t1, `Vòi A Xe ${(S.xe || []).indexOf(xC) + 1} → Bơm khiêng tay`, "xe_kt:" + bom.id, null, ["xe:" + xC.id, "xe:" + bom.id], false);
      });
      (S.thiet_bi || []).filter(t => ctx.laXeBon && ctx.laXeBon(t) && t.bom_kt_id != null).forEach(t => {
        const bom = (S.xe || []).find(bm => bm.id === t.bom_kt_id && ctx.mauXe && ctx.mauXe(bm.mau).khieng_tay);
        if (!bom) return;
        const t0 = canhChay ? (Math.max(+bom.t_den || 0, +t.t_den || 0) + 0.15) : null;
        const t1 = canhChay ? (t0 + 0.6) : null;
        const pB0 = ctx.hongBom ? ctx.hongBom(bom) : [bom.lat, bom.lng];
        themVoiTru(pB0, [t.lat, t.lng], t0, t1, "Vòi A Bơm khiêng tay → Xe bồn", "kt_tb:" + t.id, null, ["xe:" + bom.id, "tb:" + t.id], false);
      });

      // 8. Vòi A cấp nước giữa các xe
      const themVoiCapXe = (diem, lich, tamXeCap) => {
        if (!diem || diem.length < 2) return;
        let daRai = diem;
        if (canhChay && lich) {
          if (tVal < lich.t0) return;
          const f = Math.min(1, (tVal - lich.t0) / Math.max(1e-6, lich.t1 - lich.t0));
          if (f < 1) daRai = ctx.doanCon(diem, 0, Math.max(0.5, f * ctx.dai(diem)));
        }
        items.push({
          kieu: "duong", nhom: "voi_a", diem: tamXeCap ? [tamXeCap, ...daRai.slice(1)] : daRai,
          mau: "#111111", net: 2.2, dut: null, mo: 1, kh: "voi_a"
        });
        const doDai = ctx.dai(daRai);
        if (doDai > 10) items.push({ kieu: "nhan_voi", diem: ctx.diemDoc(daRai, doDai / 2), chu: "A" });
      };
      (S.thiet_bi || []).filter(t => ctx.laXeBon && ctx.laXeBon(t)).forEach(t => {
        const lb = canhChay && ctx.lichXeBon ? ctx.lichXeBon(t) : null;
        const dsCap = ctx.dsVoiCapXeBon ? ctx.dsVoiCapXeBon(t) : [];
        dsCap.forEach(item => {
          const doan = lb?.doan.find(d => d.kieu === "rai_cap" && d.key === item.key);
          themVoiCapXe(item.diem, doan);
        });
      });
      (S.thiet_bi || []).filter(t => t.nhom === "xe" && t.ma === "xe_thang").forEach(t => {
        const voi = ctx.nuocThang?.(t)?.voiCap;
        if (voi) themVoiCapXe(voi.diem, { t0: voi.tBat, t1: voi.tBat + voi.tRai }, voi.tamXeCap);
      });

      // 9. Vòi xe chữa cháy (từ KQ.tuyen + hinhTuyen / hinhNhanh, gồm ba chạc tay, ezectơ, rulo, phao nổi)
      ((KQ && KQ.tuyen) || []).forEach(t => {
        const g = t.goc;
        if (!g) return;
        const h = ctx.hinhTuyen ? ctx.hinhTuyen(g) : (g.diem || []);
        if (!h || h.length < 2) return;
        const lon = t.v && t.v.d >= 66;
        const Lh = ctx.dai(h);
        const lc = maLang(t.l, 0, 1);
        const xG = (S.xe || []).find(v => v.id === g.xe);
        const khXe = KQ && KQ.keHoach && KQ.keHoach[g.xe];
        const r = khXe && khXe.rai && khXe.rai[g.id];
        let raiXong = true;
        const segs = [];

        if (canhChay) {
          if (xG && tVal < (+xG.t_den || 0) - 1e-9) return;
          if (r && r.length) {
            const daBat = r.filter(c => tVal > c.t0);
            if (!daBat.length) return;
            raiXong = r.every(c => tVal >= c.t1);
            const tl = Lh / (ctx.dai(g.diem) || 1);
            daBat.forEach(c => {
              const f = Math.min(1, (tVal - c.t0) / Math.max(1e-9, c.t1 - c.t0));
              const l = (c.b - c.a) * f;
              const s0 = (c.ve ? c.b - l : c.a) * tl;
              const s1 = (c.ve ? c.b : c.a + l) * tl;
              const seg = ctx.doanCon(h, Math.max(0, s0), Math.min(Lh, s1));
              if (seg.length >= 2) segs.push(seg);
            });
          } else {
            const tDenX = xG ? (+xG.t_den || 0) : 0;
            const tPhunT = +t.t_phun || (tDenX + 1);
            const f = Math.max(0, Math.min(1, (tVal - tDenX) / Math.max(0.2, tPhunT - tDenX)));
            if (f <= 0.01) return;
            raiXong = f >= 0.99;
            segs.push(raiXong ? h : ctx.doanCon(h, 0, Math.max(0.5, f * Lh)));
          }
        } else {
          segs.push(h);
        }

        const khChinh = g.rulo ? "rulo" : lon ? "voi_a" : "voi_b";
        segs.forEach((seg, si) => {
          items.push({
            kieu: "duong", nhom: khChinh, diem: seg,
            mau: "#111111", net: lon ? 2.2 : 1.5, dut: null, mo: 1,
            kh: si === 0 ? khChinh : null,
            chon: si === 0 ? { loai: "tuyen", id: g.id, ten: `${t.n} cuộn ${t.v ? t.v.ma : ""}` } : null
          });
        });

        // Phao vòi nổi ra xuồng
        if (g.ra_xuong != null && Array.isArray(g.diem_nuoc) && g.diem_nuoc.length >= 2 && (!canhChay || raiXong)) {
          const step = (T && T.VOI_XUONG_HANG && +T.VOI_XUONG_HANG.kc_phao_m) || 3.5;
          const daiN = ctx.dai(g.diem_nuoc);
          const phaoPts = [];
          for (let s = step * 0.5; s < daiN - 0.4; s += step) {
            const pp = ctx.diemDoc(g.diem_nuoc, s);
            if (pp) phaoPts.push(pp);
          }
          items.push({
            kieu: "duong", nhom: "phao_nuoc", diem: g.diem_nuoc,
            mau: "#1d4ed8", net: 4.0, dut: null, mo: 0.9,
            extra: { phaoPts }
          });
        }

        if (raiXong && Lh > 10) {
          items.push({ kieu: "nhan_voi", diem: ctx.diemDoc(h, Lh / 2), chu: g.rulo ? "R" : lon ? "A" : "B" });
        }
        if (!raiXong) return;

        const fT = ds[t.dam] ? [ds[t.dam].lat, ds[t.dam].lng] : null;
        const dangPhun = canhChay && tVal >= (+t.t_phun || 0) - 1e-9 && !daDapTat;

        if (t.k > 1) {
          const phaA = t.phaCatA;
          const mp = KQ?.mp;
          const sk = phaA && canhChay && mp?.su_kien_doi_dh.find(q => q.kieu === "cat_a_2b" && q.tuyen_id === g.id);
          const buoc = phaA && canhChay && mp?.buoc[Math.min(mp.buoc.length - 1, Math.max(0, Math.floor((tVal + 1e-8) / .5)))];
          const nd = g.nhanh_diem || Array.from({ length: t.k }, (_, j) => [
            t.dau,
            ctx.diem(t.dau[0], t.dau[1], 8, ctx.huong(g.diem[g.diem.length - 2], t.dau) + (j - (t.k - 1) / 2) * 35)
          ]);
          nd.forEach((d_, j) => {
            const hb0 = (g.nhanh_diem || phaA) && ctx.hinhNhanh ? ctx.hinhNhanh(g, j) : d_;
            let hb = hb0 && hb0.length >= 2 ? [t.dau].concat(hb0.slice(1)) : [t.dau, t.dau];
            const laNhA = (t.k === 3 && j === 1);
            let phunNhanh = dangPhun;
            if (phaA && canhChay) {
              const rr = khXe?.rai?.[g.id + "_b" + j]?.[0];
              if (laNhA ? sk && tVal >= sk.tThuXong : !sk || tVal < sk.tThuXong) return;
              let f = rr ? Math.max(0, Math.min(1, (tVal - rr.t0) / Math.max(1e-6, rr.t1 - rr.t0))) : 1;
              if (laNhA && sk && tVal >= sk.t0) f = (sk.tThuXong - tVal) / (sk.tThuXong - sk.t0);
              if (f <= 0) return;
              if (f < 1) hb = ctx.doanCon(hb, 0, f * ctx.dai(hb));
              const idx = mp?.pa?.tuyen.findIndex(q => q.tuyen_id === g.id && q.nhanh_idx === j);
              phunNhanh = f >= 1 && !daDapTat && !!buoc?.dangPhun[idx]?.phun;
            }
            const e = hb[hb.length - 1];
            items.push({
              kieu: "duong", nhom: laNhA ? "voi_a" : "voi_b", diem: hb,
              mau: "#111111", net: 1.5, dut: null, mo: 1,
              kh: laNhA ? "voi_a" : "voi_b"
            });
            if (ctx.dai(hb) > 10) {
              items.push({ kieu: "nhan_voi", diem: ctx.diemDoc(hb, ctx.dai(hb) / 2), chu: laNhA ? "A" : "B" });
            }
            const ml = phaA ? (laNhA ? "lang_a" : "lang_b") : maLang(t.l, j, t.k);
            items.push({
              kieu: "ky_hieu", diem: e, ma: ml,
              huong: fT ? ctx.huong(e, fT) : ctx.huong(hb[hb.length - 2], e), z: 600
            });
            if (phunNhanh && fT) {
              items.push({
                kieu: "duong", nhom: "tia_phun",
                diem: [e, ctx.diem(e[0], e[1], Math.min(t.Rn?.[j] || t.R || 12, ctx.kc(e, fT)), ctx.huong(e, fT))],
                mau: "#0284c7", net: 1.8, dut: "3 4", mo: 0.85
              });
            }
          });
          const hBC4 = Lh > 0.5
            ? ctx.huong(ctx.diemDoc(h, Math.max(0, Lh - 3)), t.dau)
            : ctx.huong(g.diem[Math.max(0, g.diem.length - 2)], t.dau);
          items.push({
            kieu: "ky_hieu", diem: t.dau,
            ma: (t.l && t.l.loai === "bot") ? "ezecto" : "ba_chac",
            huong: hBC4, z: 650
          });
        } else {
          const e = h[h.length - 1];
          if (!g.rulo) {
            items.push({
              kieu: "ky_hieu", diem: e, ma: lc,
              huong: fT ? ctx.huong(e, fT) : ctx.huong(h[h.length - 2], e), z: 600
            });
          }
          if (dangPhun && fT) {
            items.push({
              kieu: "duong", nhom: "tia_phun",
              diem: [e, ctx.diem(e[0], e[1], Math.min(t.R || 12, ctx.kc(e, fT)), ctx.huong(e, fT))],
              mau: "#0284c7", net: 2, dut: "3 4", mo: 0.85
            });
          }
          if (g.ba_chac) {
            let pB, hB;
            if (Array.isArray(g.bc_tay) && g.bc_tay.length === 2) {
              pB = g.bc_tay;
              const idxBC = g.diem.findIndex((pt, idx_) => idx_ > 0 && idx_ < g.diem.length - 1 && ctx.kc(pt, pB) < 1.8);
              hB = idxBC > 0 ? ctx.huong(g.diem[idxBC - 1], pB) : ctx.huong(g.diem[0], pB);
            } else {
              const sB = Math.max(0, t.L - t.L / t.n) * (Lh / (t.L || 1));
              pB = ctx.diemDoc(h, sB);
              hB = ctx.huong(ctx.diemDoc(h, Math.max(0, sB - 2)), pB);
            }
            items.push({
              kieu: "ky_hieu", diem: pB,
              ma: (t.l && t.l.loai === "bot") ? "ezecto" : "ba_chac",
              huong: hB, z: 650
            });
          }
        }
      });

      // 10. Xe chữa cháy, máy bơm khiêng tay (S.xe)
      (S.xe || []).forEach((x, i) => {
        let pXe = [x.lat, x.lng], hXe = +x.huong || 0;
        const m = ctx.mauXe ? ctx.mauXe(x.mau) : {};
        if (canhChay && !m.khieng_tay && ctx.viTriTheoDuong) {
          const vt = ctx.viTriTheoDuong(x, tVal);
          if (!vt.hien) return;
          if (vt.chay) { pXe = vt.p; hXe = vt.huong; }
        }
        const ma = (KH && KH.TU_XE && KH.TU_XE[x.mau]) || "xe_tec";
        const tenX = ctx.tenNgan ? ctx.tenNgan(m) : x.mau;
        const tenGoi = x.ten_rieng ? `X${i + 1} · ${x.ten_rieng}` : "";
        items.push({
          kieu: "ky_hieu", diem: pXe, ma, huong: hXe, ten_xe: tenGoi,
          nhan: `X${i + 1}`, so_xe: i + 1, z: 700,
          chon: { loai: "xe", id: x.id, ten: tenGoi ? `${tenGoi}: ${tenX}` : `Xe ${i + 1}: ${tenX}` }
        });
      });

      // 11. Xe hỗ trợ, thiết bị, lực lượng phối hợp (S.thiet_bi) + cần xe thang
      (S.thiet_bi || []).forEach(t => {
        const nh = t.nhom || "thiet_bi";
        if (nh === "nguoi") {
          const ngStr = PH_MAP[t.ma] || `PH|${t.ten || t.ma}`;
          items.push({
            kieu: "ky_hieu", diem: [t.lat, t.lng], ma: null, ngoai: ngStr, huong: null, z: 500,
            chon: { loai: "tb", id: t.id, ten: t.ten || t.ma }
          });
          return;
        }
        const lTB = canhChay && nh === "thiet_bi" ? ctx.lichThietBiLe?.(t) : null;
        if (lTB && !lTB.loi && tVal < lTB.tSS) return;
        if (canhChay && !lTB && nh === "thiet_bi" && (t.xe != null || t.kho != null) && ctx.lichMangThietBi) {
          const lm = ctx.lichMangThietBi(t);
          if (lm && tVal < lm.t1) return;
        }
        if (canhChay && nh === "thiet_bi" && ctx.laBinhCC && ctx.laBinhCC(t) && ctx.binhAnTren4 && ctx.binhAnTren4(t)) return;
        let pT = lTB && !lTB.loi ? lTB.den : [t.lat, t.lng];
        let hT = nh === "xe" ? (+t.huong || 0) : null;
        if (canhChay && nh === "xe" && ctx.viTriTheoDuong) {
          const x = ctx.xeHoTroTai?.(t, tVal);
          const vt = x ? { hien: true, chay: true, p: x.p, huong: x.h } : ctx.viTriTheoDuong(t, tVal);
          if (!vt.hien) return;
          if (vt.chay) { pT = vt.p; hT = vt.huong; }
        }
        const ma = nh === "xe" ? (KH && KH.TU_XE && KH.TU_XE[t.ma]) : (KH && KH.TU_TB && KH.TU_TB[t.ma]);
        const ng = nh === "xe" ? (KH && KH.NGOAI_XE && KH.NGOAI_XE[t.ma]) : (KH && KH.NGOAI_TB && KH.NGOAI_TB[t.ma]);
        const d = HV && HV.DM && HV.DM[nh] && HV.DM[nh][t.ma];
        const ten = (d && d.ten) || t.ten || t.ma;
        const tenGoi = nh === "xe" && t.ten_rieng ? `${t.ten_rieng} · ${ten}` : "";
        items.push({
          kieu: "ky_hieu", diem: pT, ma: ma || null, ten_xe: tenGoi,
          ngoai: ma ? null : `${ng || "TB"}|${tenGoi || ten}`,
          huong: hT, z: 500,
          chon: { loai: "tb", id: t.id, ten: tenGoi || ten }
        });
        if (nh === "xe" && t.ma === "xe_thang" && (!canhChay || tVal >= (+t.t_den || 0) + 0.8) && ctx.viTriGioThang) {
          const gt = ctx.viTriGioThang(t, tVal, canhChay);
          if (gt && gt.vuon > 4.2) {
            const vcT = ctx.viecCuaXeHoTro ? ctx.viecCuaXeHoTro(t) : null;
            const coChay = !!(vcT && vcT.coChay);
            items.push({
              kieu: "can_thang",
              tamMam: gt.tamMam, pGio: gt.pGio, gocCan: gt.gocCan, vuon: gt.vuon, coChay
            });
            if (coChay) {
              const vChay = vcT && vcT.vg ? vcT.vg.find(v => (v.loai_viec === "chay" || v.loai_viec === "chay_vung") && v.p) : null;
              const pLuaT = vChay ? vChay.p : (ds.length ? [ds[0].lat, ds[0].lng] : null);
              const hPhun = pLuaT ? ctx.huong(gt.pGio, pLuaT) : gt.gocCan;
              items.push({ kieu: "ky_hieu", diem: gt.pGio, ma: "lang_a", huong: hPhun, z: 540 });
            }
          }
        }
      });

      // 12. Thuyền (S.thuyen) — đồng nhất ký hiệu bổ sung Th|Thuyền
      (S.thuyen || []).forEach(th => {
        const co = (T && T.CHAY_THUYEN_CO && T.CHAY_THUYEN_CO[th.co]) || { ten: "Thuyền" };
        items.push({
          kieu: "ky_hieu", diem: [th.lat, th.lng], ma: null,
          ngoai: `Th|${co.ten || "Thuyền"}`, huong: +th.huong || 0, z: 480,
          chon: { loai: "thuyen", id: th.id, ten: th.ten || co.ten || "Thuyền" }
        });
      });

      // 13. Nạn nhân (kể cả nạn nhân trôi dưới nước)
      (S.cuu_nan || []).forEach((c, idx) => {
        const v = canhChay && ctx.viTriCuuNan ? ctx.viTriCuuNan(c, tVal) : null;
        if (canhChay && v && v.nn === null) return;
        const pN = v ? v.nn : [c.lat, c.lng];
        if (c.duoi_nuoc && S.dong_chay && +S.dong_chay.v_ms > 0 && c.loai_nuoc !== "chim" && T && T.viTriTroi) {
          const pTr = T.viTriTroi([c.lat, c.lng], canhChay ? Math.max(0.5, tVal) : 2.0, S.dong_chay);
          items.push({
            kieu: "duong", nhom: "troi_nuoc", diem: [[c.lat, c.lng], pTr],
            mau: "#111111", net: 1.5, dut: "4 4", mo: 0.9
          });
        }
        items.push({
          kieu: "ky_hieu", diem: pN, ma: null,
          ngoai: "NN|Vị trí người bị nạn", nhan: `NN${idx + 1}`, z: 760,
          chon: { loai: "cuu_nan", id: c.id, ten: `Nạn nhân ${idx + 1}` }
        });
      });

      // 14. PCCC cơ sở & việc PCCC cơ sở + Chỉ huy chữa cháy
      const tPhatHienSD = (mocLua + mocPH) / 60;
      (S.nguoi || []).filter(n => n.loai === "co_so").forEach(n => {
        items.push({
          kieu: "ky_hieu", diem: [n.lat, n.lng], ma: null,
          ngoai: "CS|PCCC cơ sở", z: 750,
          chon: { loai: "nguoi", id: n.id, ten: "PCCC cơ sở" }
        });
        if (canhChay && tVal < tPhatHienSD) return;
        (Array.isArray(n.viec_cs) ? n.viec_cs : []).forEach(vc => {
          if (vc.loai === "binh" || vc.loai === "hong_vt" || vc.loai === "tru") {
            const tb = (S.thiet_bi || []).find(t => String(t.id) === String(vc.id));
            if (tb) {
              items.push({
                kieu: "duong", nhom: "viec_cs_di", diem: [[n.lat, n.lng], [tb.lat, tb.lng]],
                mau: "#334155", net: 1.4, dut: "4 4", mo: 0.9, bo_sung: true
              });
              const dMuc = ctx.damCuaViecCS ? ctx.damCuaViecCS(vc, [tb.lat, tb.lng]) : null;
              if (dMuc) {
                items.push({
                  kieu: "duong", nhom: "viec_cs_dap", diem: [[tb.lat, tb.lng], [dMuc.lat, dMuc.lng]],
                  mau: "#111111", net: vc.loai === "binh" ? 1.4 : 1.8,
                  dut: vc.loai === "binh" ? "4 4" : null, mo: 0.95
                });
              }
            }
          }
        });
      });
      (S.nguoi || []).filter(n => n.loai === "chi_huy").forEach(n => {
        items.push({
          kieu: "ky_hieu", diem: [n.lat, n.lng], ma: "co_ch", huong: null, z: 800,
          chon: { loai: "nguoi", id: n.id, ten: "Chỉ huy chữa cháy" }
        });
      });

      return items;
    }

    return { dsHinhSoDo };
  };
})(window);
