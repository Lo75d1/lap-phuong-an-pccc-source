// Bộ tính NPC chiến sĩ (phần A), đội hình xe chạy tới (phần B) và lắp gói cảnh cho module vẽ (trien_khai.js).
// Hàm thuần, không đụng DOM/Leaflet: kiểm bằng node (kiem_npc.js).
// Số liệu có nguồn: window.THONG_SO.trien_khai (URFU 2017, NIST TN 1661) và THONG_SO.hang.toc_do_xe (SIBPSA).
(function (g) {
  "use strict";

  // ---------------- hình học cơ bản ----------------
  function kc(a, b) {
    const R = 6371000, r = Math.PI / 180;
    const dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
    const s = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }

  function daiDuong(ds) {
    if (!ds || ds.length < 2) return 0;
    let s = 0;
    for (let i = 1; i < ds.length; i++) s += kc(ds[i - 1], ds[i]);
    return s;
  }

  function huongGoc(a, b) {
    const y = (b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), x = b[0] - a[0];
    if (Math.abs(x) < 1e-12 && Math.abs(y) < 1e-12) return 0;
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  function diemLech(p, m, gocDo) {
    const a = gocDo * Math.PI / 180;
    return [p[0] + m * Math.cos(a) / 111320, p[1] + m * Math.sin(a) / (111320 * Math.cos(p[0] * Math.PI / 180))];
  }

  // T1/T3: Khe đứng quanh thân xe (hai bên hông, sau đuôi, bảng bơm) — mỗi người 1 khe cách nhau >= 1,5 m (giả định)
  function kheQuanhXe(gocXe, huongXe, idx) {
    const h = +huongXe || 0;
    const KHE = [
      [2.2, 90],   // bảng bơm hông phải
      [3.0, 35],   // chỉ huy đầu phải
      [2.5, -90],  // hông trái giữa
      [3.3, -130], // hông trái sau
      [3.4, 140],  // hông phải sau
      [3.8, 180],  // sau đuôi xe
      [3.5, -50],  // hông trái trước
      [4.2, 160],  // dự bị đuôi phải
    ];
    const k = KHE[idx % KHE.length];
    const vong = Math.floor(idx / KHE.length);
    return diemLech(gocXe, k[0] + vong * 1.4, (h + k[1] + 360) % 360);
  }

  // T3: Hàng chờ việc thẳng gọn cạnh hông xe (cách thân 2,8 m, giãn cách 1,5 m — giả định)
  function hangChoXe(gocXe, huongXe, idx, tong) {
    const h = +huongXe || 0;
    const gocHang = diemLech(gocXe, 2.8, (h + 90) % 360);
    const buDoc = (idx - ((tong || 1) - 1) / 2) * 1.5;
    return diemLech(gocHang, Math.abs(buDoc), buDoc >= 0 ? h : (h + 180) % 360);
  }

  // T1: Chống chồng người đứng yên (>= minM, mặc định 1,18 m >= 1,1 m — giả định). Người đang đi bộ được phép chen nhau.
  function dangDiBo(n) {
    if (!n) return false;
    if (n.dang_di) return true;
    return /tới|rải vòi|mang |chạy|khiêng|cõng|dìu|trinh sát|xuống xe|chuyển sang/.test(n.dang_lam || "");
  }
  function chongChongNguoi(dsNg, minM) {
    const rMin = minM || 1.22;
    if (!Array.isArray(dsNg) || dsNg.length < 2) return dsNg;
    const tinh = dsNg.filter(n => n && Array.isArray(n.vi_tri) && isFinite(n.vi_tri[0]) && !dangDiBo(n) && !n.tren_gio);
    for (let pass = 0; pass < 40; pass++) {
      let doi = false;
      for (let i = 0; i < tinh.length; i++) {
        for (let j = i + 1; j < tinh.length; j++) {
          const a = tinh[i], b = tinh[j];
          const d = kc(a.vi_tri, b.vi_tri);
          if (d < rMin) {
            doi = true;
            const goc = d > 0.05 ? huongGoc(a.vi_tri, b.vi_tri) : ((i * 73 + j * 41 + pass * 29) % 360);
            const target = rMin + 0.06;
            const coDinhA = (a.vai === "lai_xe" && /bơm/.test(a.dang_lam || "")) || (a.vai === "so_1" && /phun/.test(a.dang_lam || ""));
            const coDinhB = (b.vai === "lai_xe" && /bơm/.test(b.dang_lam || "")) || (b.vai === "so_1" && /phun/.test(b.dang_lam || ""));
            if (coDinhA && !coDinhB) {
              b.vi_tri = diemLech(a.vi_tri, target, goc);
            } else if (coDinhB && !coDinhA) {
              a.vi_tri = diemLech(b.vi_tri, target, (goc + 180) % 360);
            } else {
              const bu = (target - d) / 2;
              a.vi_tri = diemLech(a.vi_tri, bu, (goc + 180) % 360);
              b.vi_tri = diemLech(b.vi_tri, bu, goc);
            }
          }
        }
      }
      if (!doi) break;
    }
    return dsNg;
  }
  // V2: Kiểm tra và đẩy mọi người ra khỏi khung thân mọi xe đang đỗ (cộng đệm 0,4 m — giả định)
  function nguoiTrongKhungXe(p, xk, demM) {
    if (!p || !xk || !xk.tam) return false;
    const dem = demM != null ? demM : 0.4;
    const cosL = Math.cos(xk.tam[0] * Math.PI / 180);
    const dx = (p[1] - xk.tam[1]) * 111320 * cosL, dy = (p[0] - xk.tam[0]) * 111320;
    const a = (+xk.huong || 0) * Math.PI / 180;
    const fx = Math.sin(a), fy = Math.cos(a), rx = Math.cos(a), ry = -Math.sin(a);
    const u = dx * fx + dy * fy - (+xk.lech_truoc || 0);
    const v = dx * rx + dy * ry;
    const hl = (xk.dai_m || 7.5) / 2 + dem, hw = (xk.rong_m || 2.5) / 2 + dem;
    return Math.abs(u) < hl && Math.abs(v) < hw;
  }
  function dayNguoiRaKhoiKhungXe(dsNg, dsKhungXe, demM) {
    if (!Array.isArray(dsNg) || !Array.isArray(dsKhungXe) || !dsKhungXe.length) return dsNg;
    const dem = demM != null ? demM : 0.4;
    dsNg.forEach(n => {
      if (!n || !Array.isArray(n.vi_tri) || !isFinite(n.vi_tri[0]) || n.tren_gio) return;
      for (let pass = 0; pass < 6; pass++) {
        let biDay = false;
        for (let xi = 0; xi < dsKhungXe.length; xi++) {
          const xk = dsKhungXe[xi];
          if (!xk || !xk.tam) continue;
          const cosL = Math.cos(xk.tam[0] * Math.PI / 180);
          const dx = (n.vi_tri[1] - xk.tam[1]) * 111320 * cosL, dy = (n.vi_tri[0] - xk.tam[0]) * 111320;
          const a = (+xk.huong || 0) * Math.PI / 180;
          const fx = Math.sin(a), fy = Math.cos(a), rx = Math.cos(a), ry = -Math.sin(a);
          const lt = +xk.lech_truoc || 0;
          const u = dx * fx + dy * fy - lt, v = dx * rx + dy * ry;
          const hl = (xk.dai_m || 7.5) / 2 + dem, hw = (xk.rong_m || 2.5) / 2 + dem;
          if (Math.abs(u) < hl && Math.abs(v) < hw) {
            biDay = true;
            const dU = hl - Math.abs(u), dV = hw - Math.abs(v);
            let u2 = u, v2 = v;
            if (dV <= dU) v2 = (v >= 0 ? 1 : -1) * (hw + 0.18);
            else u2 = (u >= 0 ? 1 : -1) * (hl + 0.18);
            const nx = (u2 + lt) * fx + v2 * rx, ny = (u2 + lt) * fy + v2 * ry;
            n.vi_tri = [xk.tam[0] + ny / 111320, xk.tam[1] + nx / (111320 * cosL)];
          }
        }
        if (!biDay) break;
      }
    });
    return dsNg;
  }

  // Nội suy tọa độ và góc hướng tại quãng đường s_m (m) dọc polyline ds.
  function diemTrenDuong(ds, s_m) {
    if (!ds || !ds.length) return { vi_tri: [0, 0], huong: 0 };
    if (ds.length === 1) return { vi_tri: ds[0].slice(), huong: 0 };
    const tong = daiDuong(ds);
    if (tong <= 1e-9 || s_m <= 0) return { vi_tri: ds[0].slice(), huong: huongGoc(ds[0], ds[1]) };
    if (s_m >= tong) return { vi_tri: ds[ds.length - 1].slice(), huong: huongGoc(ds[ds.length - 2], ds[ds.length - 1]) };
    let da = 0;
    for (let i = 1; i < ds.length; i++) {
      const seg = kc(ds[i - 1], ds[i]);
      if (da + seg >= s_m && seg > 1e-9) {
        const f = (s_m - da) / seg;
        return {
          vi_tri: [ds[i - 1][0] + f * (ds[i][0] - ds[i - 1][0]), ds[i - 1][1] + f * (ds[i][1] - ds[i - 1][1])],
          huong: huongGoc(ds[i - 1], ds[i]),
        };
      }
      da += seg;
    }
    return { vi_tri: ds[ds.length - 1].slice(), huong: huongGoc(ds[ds.length - 2], ds[ds.length - 1]) };
  }

  // ---------------- thông số mặc định (dự phòng khi gọi rời) ----------------
  const TK_MAC_DINH = {
    urfu_rai_d77: [
      { cuon: 3, dai_m: 60, gioi_s: 45, kha_s: 50, dat_s: 55 },
      { cuon: 4, dai_m: 80, gioi_s: 70, kha_s: 80, dat_s: 90 },
      { cuon: 5, dai_m: 100, gioi_s: 105, kha_s: 120, dat_s: 135 },
      { cuon: 6, dai_m: 120, gioi_s: 140, kha_s: 160, dat_s: 180 },
      { cuon: 7, dai_m: 140, gioi_s: 210, kha_s: 235, dat_s: 265 },
    ],
    nist_kip_tan_cong: {
      he_so_thoi_gian: { "2": 1.0, "3": 0.9, "4": 0.84, "5": 0.78 },
      he_so_6_nguoi: { gia_tri: 0.75 },
    },
    tham_so: {
      kip_mac_dinh: { gia_tri: 6 },
      muc_mac_dinh: { gia_tri: "gioi" },
      he_so_toc_do_tk: { gia_tri: 1.0 },
      t_xuong_xe_s: { gia_tri: 3 },
      t_lay_voi_s: { gia_tri: 4 },
      t_noi_chac_ba_s: { gia_tri: 6 },
      t_ra_lang_s: { gia_tri: 4 },
      t_cho_nuoc_s: { gia_tri: 6 },
      v_di_bo_voi_ms: { gia_tri: 2.5 },
      v_rai_voi_b_ms: { gia_tri: 6 },
      he_so_voi_b51: { gia_tri: 0.85 },
      he_so_voi_a66: { gia_tri: 0.93 },
    },
  };

  function layTK(o) {
    if (o && o.trien_khai) return o.trien_khai;
    if (o && o.urfu_rai_d77) return o;
    if (typeof window !== "undefined" && window.THONG_SO && window.THONG_SO.trien_khai) return window.THONG_SO.trien_khai;
    return TK_MAC_DINH;
  }

  function layV(ts, k, def) {
    return ts && ts[k] && ts[k].gia_tri != null ? ts[k].gia_tri : def;
  }
  function tocDoRaiVoiB(tk) {
    const ts = layTK(tk).tham_so;
    const macDinh = TK_MAC_DINH.tham_so.v_rai_voi_b_ms.gia_tri;
    return Math.max(1, Math.min(macDinh, +layV(ts, "v_rai_voi_b_ms", macDinh) || macDinh));
  }

  // ---------------- phần A: bộ tính NPC chiến sĩ ----------------
  // Tra thời gian 1 người rải n cuộn D77 theo bảng URFU 2017 tr.20 (giây).
  function thoiGianUrfuD77(nCuon, muc, tk) {
    const bang = (tk && tk.urfu_rai_d77) || TK_MAC_DINH.urfu_rai_d77;
    const cot = muc === "gioi" ? "gioi_s" : (muc === "dat" ? "dat_s" : "kha_s");
    const n = Math.max(0, +nCuon || 0);
    if (n <= 0) return 0;
    const dau = bang[0], cuoi = bang[bang.length - 1];
    if (n <= dau.cuon) return (n / dau.cuon) * dau[cot];
    for (let i = 1; i < bang.length; i++) {
      if (n <= bang[i].cuon) {
        const a = bang[i - 1], b = bang[i];
        const f = (n - a.cuon) / (b.cuon - a.cuon);
        return a[cot] + f * (b[cot] - a[cot]);
      }
    }
    const keCuoi = bang[bang.length - 2];
    const doc = (cuoi[cot] - keCuoi[cot]) / (cuoi.cuon - keCuoi.cuon);
    return cuoi[cot] + (n - cuoi.cuon) * doc;
  }

  // Hệ số kíp theo NIST TN 1661 tr.39 (kíp 1 người giữ 1.0 để khớp trực tiếp định mức cá nhân URFU).
  function heSoKip(kip, tk) {
    const k = Math.max(1, Math.round(+kip || 6));
    if (k <= 2) return 1.0;
    const nist = (tk && tk.nist_kip_tan_cong) || TK_MAC_DINH.nist_kip_tan_cong;
    const hst = nist.he_so_thoi_gian || TK_MAC_DINH.nist_kip_tan_cong.he_so_thoi_gian;
    if (hst[String(k)] != null) return hst[String(k)];
    return (nist.he_so_6_nguoi && nist.he_so_6_nguoi.gia_tri) || 0.75;
  }

  function heSoVoi(maVoi, tk) {
    const ts = (tk && tk.tham_so) || TK_MAC_DINH.tham_so;
    if (maVoi === "A66") return layV(ts, "he_so_voi_a66", 0.93);
    return 1.0; // A77 = chuẩn URFU D77
  }

  // Tạo danh sách vai trò trong kíp (so: 1..kip).
  function danhSachKip(kip) {
    const k = Math.max(1, Math.round(+kip || 6));
    if (k === 1) return [{ so: 1, vai: "so_1" }];
    if (k === 2) return [{ so: 1, vai: "lai_xe" }, { so: 2, vai: "so_1" }];
    if (k === 3) return [{ so: 1, vai: "chi_huy" }, { so: 2, vai: "lai_xe" }, { so: 3, vai: "so_1" }];
    const vaiList = ["chi_huy", "lai_xe", "so_1", "so_2", "so_3", "so_4"];
    const ra = [];
    for (let i = 0; i < k; i++) {
      ra.push({ so: i + 1, vai: i < vaiList.length ? vaiList[i] : "trinh_sat" });
    }
    return ra;
  }

  // Lập lịch từng chiến sĩ và tính t_trien_khai thật cho từng tuyến của 1 xe.
  // o: { kip, tuyen: [{ id?, diem, n_cuon, voi, nhanh, n_nhanh? }], t_den, H, trien_khai?, muc? }
  function keHoachKip(o) {
    const tk = layTK(o && (o.trien_khai || o.H));
    const ts = tk.tham_so || TK_MAC_DINH.tham_so;
    const kip = Math.max(1, Math.round(o.kip != null ? +o.kip : layV(ts, "kip_mac_dinh", 6)));
    const tDen = +o.t_den || 0;
    const muc = o.muc || layV(ts, "muc_mac_dinh", "gioi");
    const hsTocDo = Math.max(0.3, Math.min(3.0, +(o.he_so_toc_do_tk != null ? o.he_so_toc_do_tk : layV(ts, "he_so_toc_do_tk", 1.0)) || 1.0));
    const dsTuyen = o.tuyen || [];
    const nguoi = danhSachKip(kip);
    const lich = [];
    const kqTuyen = [];

    const tXuong = layV(ts, "t_xuong_xe_s", 3) / 60 / hsTocDo;
    const tLay = layV(ts, "t_lay_voi_s", 4) / 60 / hsTocDo;
    const tChacBa = layV(ts, "t_noi_chac_ba_s", 6) / 60 / hsTocDo;
    const tRaLang = layV(ts, "t_ra_lang_s", 4) / 60 / hsTocDo;
    const tChoNuoc = layV(ts, "t_cho_nuoc_s", 6) / 60 / hsTocDo;

    // Điểm gốc xe (đầu tuyến đầu tiên nếu có)
    const gocXe = (dsTuyen[0] && dsTuyen[0].diem && dsTuyen[0].diem[0]) ? dsTuyen[0].diem[0] : (o.vi_tri_xe || [0, 0]);
    const huongXe = +(o.huong_xe || 0);
    const hsKip = heSoKip(kip, tk);
    const vRaiB = tocDoRaiVoiB(tk);

    // Tìm nhân sự theo vai
    const tim = v => nguoi.find(n => n.vai === v);
    const laiXe = tim("lai_xe");
    const chiHuy = tim("chi_huy");
    const chienSi = nguoi.filter(n => n.vai !== "lai_xe" && n.vai !== "chi_huy");

    // 1. Mọi người xuống xe (riêng kíp 1 người kiểm định mức URFU bắt đầu thẳng từ lấy/rải vòi)
    const batDauLam = kip === 1 ? tDen : tDen + tXuong;
    // T3: Xe chưa có việc (không có tuyến vòi nào) -> kíp xuống đứng thẳng hàng gọn cạnh xe chờ việc, không sinh "triển khai tại chỗ"
    if (dsTuyen.length === 0) {
      nguoi.forEach((n, idx) => {
        const pCho = hangChoXe(gocXe, huongXe, idx, nguoi.length);
        if (kip > 1) lich.push({ nguoi: n.so, vai: n.vai, viec: "xuống xe", tu_phut: tDen, den_phut: batDauLam, tu: gocXe, den: pCho });
        lich.push({ nguoi: n.so, vai: n.vai, viec: "chờ việc", tu_phut: batDauLam, den_phut: 60, tu: pCho, den: pCho });
      });
      return { lich, tuyen: kqTuyen, t_trien_khai: 0, nguoi };
    }
    if (kip > 1) {
      nguoi.forEach((n, idx) => {
        const pSau = kheQuanhXe(gocXe, huongXe, idx);
        lich.push({ nguoi: n.so, vai: n.vai, viec: "xuống xe", tu_phut: tDen, den_phut: batDauLam, tu: gocXe, den: pSau });
      });
    }

    // 2. Xếp việc cho từng tuyến vòi
    let maxTrienKhai = 0;
    let tBatBom = Infinity;

    dsTuyen.forEach((tu, idxT) => {
      const diem = (tu.diem && tu.diem.length >= 2) ? tu.diem : [gocXe, gocXe];
      const dai_m = daiDuong(diem);
      const nCuon = Math.max(1, Math.round(+tu.n_cuon || Math.ceil(1.2 * dai_m / 20) || 1));
      const maVoi = tu.voi || "B51";
      const nhanh = Math.max(1, Math.round(+tu.nhanh || 1));
      const nNhanh = nhanh > 1 ? Math.max(1, Math.round(+tu.n_nhanh || 2)) : 0;

      // Thời gian rải đường chính theo URFU × hệ số vòi × hệ số kíp / hệ số tốc độ (giây -> phút)
      const laVoiB = maVoi === "B51";
      const thoiGianThaoTacB = (tu.voi_gap ? 1 : nCuon) * 4 * hsKip / hsTocDo;
      const tRaiChinh_s = laVoiB ? dai_m / vRaiB + thoiGianThaoTacB
        : thoiGianUrfuD77(nCuon, muc, tk) * heSoVoi(maVoi, tk) * hsKip / hsTocDo;
      const tRaiChinh = tRaiChinh_s / 60;

      // Nếu có chạc ba: thêm nối chạc ba + rải nhánh (nếu kíp đông >=4 thì làm song song một phần)
      const maNhanh = tu.voi_nhanh || "B51";
      const daiNhanh = Number.isFinite(tu.dai_nhanh_m) ? tu.dai_nhanh_m : nNhanh * 20;
      const tRaiNhanh_s = nhanh <= 1 ? 0 : maNhanh === "B51" ? daiNhanh / vRaiB
        : thoiGianUrfuD77(nNhanh, muc, tk) * heSoVoi(maNhanh, tk) * hsKip / hsTocDo;
      const tRaiNhanh = tRaiNhanh_s / 60;

      // Chọn chiến sĩ phụ trách tuyến này
      const csChinh = chienSi[idxT % chienSi.length] || nguoi[0];
      const csPhu = chienSi.length > 1 ? chienSi[(idxT + 1) % chienSi.length] : csChinh;
      const csBa = chienSi.length > 2 ? chienSi[(idxT + 2) % chienSi.length] : csPhu;

      const pGoc = diem[0];
      const pDau = diem[diem.length - 1];
      const hTuyen = huongGoc(pGoc, pDau);
      const posCuoi = {}; // theo dõi vị trí liên tục của từng chiến sĩ để không bị dịch chuyển tức thời
      const ghiViec = (cs, viec, tuP, denP, denPos, them) => {
        const tuPos = posCuoi[cs.so] || pGoc;
        const pDich = denPos || tuPos;
        lich.push(Object.assign({ nguoi: cs.so, vai: cs.vai, viec, tu_phut: tuP, den_phut: denP, tu: tuPos, den: pDich, tuyen_id: tu.id }, them || {}));
        posCuoi[cs.so] = pDich;
      };

      let t0 = batDauLam;
      // 1. Mở khoang lấy cuộn vòi, lăng (kíp 1 người kiểm định mức URFU đã gộp trong tRaiChinh)
      if (kip > 1) {
        ghiViec(csChinh, "lấy vòi", t0, t0 + tLay, pGoc);
        if (csPhu.so !== csChinh.so) ghiViec(csPhu, "lấy vòi", t0, t0 + tLay, pGoc);
        t0 += tLay;
      }

      const tBatDauRai = t0;
      const cuonMoc = []; // mốc thời gian & mét của từng cuộn để da_rai_m dừng rõ khi nối khớp nối
      // 2. Quy tắc rải từng cuộn (18–20 m/cuộn): nối họng đẩy bơm → tung/rải cuộn 1 → nối khớp nối → rải cuộn 2 → ...
      // Tỉ lệ thời gian: nối họng đẩy ~10%, mỗi lần nối khớp nối ~12%, phần còn lại chạy rải từng cuộn (tổng vẫn khớp đúng định mức URFU!)
      const soNoiKhop = Math.max(0, nCuon - 1);
      const tThaoTacB = thoiGianThaoTacB / (60 * (tu.voi_gap ? 1 : nCuon));
      const tNoiHong = laVoiB ? tThaoTacB : Math.min(4 / 60, tRaiChinh * 0.12);
      const tNoi1Khop = !soNoiKhop ? 0 : laVoiB ? (tu.voi_gap ? 0 : tThaoTacB) : Math.min(4 / 60, (tRaiChinh * 0.25) / soNoiKhop);
      const tChayTong = laVoiB ? dai_m / (vRaiB * 60) : Math.max(0.05, tRaiChinh - tNoiHong - soNoiKhop * tNoi1Khop);
      const dtCuon = tChayTong / nCuon;

      // Nối đầu vòi cuộn 1 vào họng đẩy bơm tại xe
      if (tNoiHong > 0) {
        ghiViec(csChinh, "nối họng đẩy", t0, t0 + tNoiHong, pGoc);
        if (csPhu.so !== csChinh.so) ghiViec(csPhu, "mang cuộn vòi", t0, t0 + tNoiHong, pGoc);
        t0 += tNoiHong;
      }

      // Rải từng cuộn nối tiếp dọc đường vòi; số 1 chạy dẫn đầu rải cuộn, số 2 mang cuộn tiếp theo bám sát để nối khớp nối (không teleport)
      for (let c = 0; c < nCuon; c++) {
        const s0 = (c / nCuon) * dai_m;
        const s1 = ((c + 1) / nCuon) * dai_m;
        const p1 = diemTrenDuong(diem, s1).vi_tri;
        const pSau1m = diemTrenDuong(diem, Math.max(0, s1 - 1.0)).vi_tri;

        const tBatC = t0, tXongC = t0 + dtCuon;
        ghiViec(csChinh, "rải vòi", tBatC, tXongC, p1, { cuon: c + 1 });
        if (csPhu.so !== csChinh.so) {
          ghiViec(csPhu, c + 1 < nCuon ? "mang cuộn kế" : "theo hỗ trợ vòi", tBatC, tXongC, pSau1m, { cuon: c + 1 });
        }
        cuonMoc.push({ t0: tBatC, t1: tXongC, s0, s1 });
        t0 = tXongC;

        // Dừng nối đầu nối ngàm giữa cuộn c và cuộn c+1
        if (c < nCuon - 1 && tNoi1Khop > 0) {
          ghiViec(csChinh, "nối đầu nối", t0, t0 + tNoi1Khop, p1, { cuon: c + 1 });
          if (csPhu.so !== csChinh.so) ghiViec(csPhu, "nối đầu nối", t0, t0 + tNoi1Khop, pSau1m, { cuon: c + 1 });
          t0 += tNoi1Khop;
        }
      }
      const tRaiXong = t0;

      // 3. Chạc ba (nếu nhanh > 1)
      let tChacBaXong = tRaiXong;
      if (nhanh > 1) {
        if (csBa.so !== csChinh.so && csBa.so !== csPhu.so) {
          // Chiến sĩ số 3 chạy từ xe tới cuối đường chính đặt & nối chạc ba
          const tChay3 = Math.min(t0 - batDauLam, Math.max(0.1, dai_m / 2.5 / 60));
          ghiViec(csBa, "mang chạc ba", Math.max(batDauLam, t0 - tChay3), t0, pDau);
        }
        ghiViec(csBa, "nối chạc ba", t0, t0 + tChacBa, pDau);
        t0 += tChacBa;
        tChacBaXong = t0;
        const pNhanh = diemLech(pDau, 8, hTuyen + 30);
        ghiViec(csChinh, "rải vòi nhánh", t0, t0 + tRaiNhanh, pNhanh);
        if (csPhu.so !== csChinh.so) {
          const pNhanh2 = diemLech(pDau, 8, hTuyen - 30);
          ghiViec(csPhu, "rải vòi nhánh", t0, t0 + tRaiNhanh, pNhanh2);
        }
        t0 += tRaiNhanh;
      }

      // 4. Ra lăng: số 1 lắp lăng vào vị trí phun, số 2 đứng cách số 1 đúng 1 m phía sau giữ vòi chống phản lực
      const pLang = pDau;
      const pHoTro1m = diemTrenDuong(diem, Math.max(0, dai_m - 1.0)).vi_tri;
      if (kip > 1) {
        ghiViec(csChinh, "ra lăng", t0, t0 + tRaLang, pLang);
        if (csPhu.so !== csChinh.so) ghiViec(csPhu, "giữ vòi (cách 1 m)", t0, t0 + tRaLang, pHoTro1m);
        t0 += tRaLang;
      }

      // 5. Báo "Có nước!" → lái xe mở van bơm → chờ nước điền đầy đường vòi
      if (t0 < tBatBom) tBatBom = t0;
      if (kip > 1) {
        ghiViec(csChinh, "chờ nước", t0, t0 + tChoNuoc, pLang);
        if (csPhu.so !== csChinh.so) ghiViec(csPhu, "chờ nước", t0, t0 + tChoNuoc, pHoTro1m);
        t0 += tChoNuoc;
      }

      const tPhun = t0;
      const tTrienKhai = tPhun - tDen;
      if (tTrienKhai > maxTrienKhai) maxTrienKhai = tTrienKhai;

      // 6. Phun nước
      ghiViec(csChinh, "phun", tPhun, 60, pLang);
      if (csPhu.so !== csChinh.so) {
        ghiViec(csPhu, nhanh > 1 ? "phun" : "hỗ trợ lăng (cách 1 m)", tPhun, 60, nhanh > 1 ? diemLech(pDau, 8, hTuyen - 30) : pHoTro1m);
      }
      if (csBa.so !== csChinh.so && csBa.so !== csPhu.so) {
        const pTruc = nhanh > 1 ? diemLech(pDau, 1.5, (hTuyen + 90) % 360) : diemTrenDuong(diem, dai_m * 0.5).vi_tri;
        ghiViec(csBa, nhanh > 1 ? "trực chạc ba" : "trông đường vòi", tChacBaXong, 60, pTruc);
      }

      kqTuyen.push({
        id: tu.id,
        t_trien_khai: tTrienKhai,
        t_phun: tPhun,
        t_bat_dau_rai: tBatDauRai,
        t_rai_xong: tRaiXong,
        t_chac_ba: tChacBaXong,
        t_rai_nhanh_xong: tChacBaXong + tRaiNhanh,
        t_rai_s: tRaiChinh_s,
        cuon_moc: cuonMoc,
        dai_m,
        nhanh,
      });
    });

    // 3. Lái xe vận hành bơm tại xe (khe bảng bơm hông phải xe)
    if (laiXe) {
      const pBom = diemLech(gocXe, 2.2, (huongXe + 90) % 360);
      const tBom = isFinite(tBatBom) ? tBatBom : batDauLam;
      if (tBom > batDauLam) {
        lich.push({ nguoi: laiXe.so, vai: laiXe.vai, viec: "chuẩn bị bơm", tu_phut: batDauLam, den_phut: tBom, tu: pBom, den: pBom });
      }
      lich.push({ nguoi: laiXe.so, vai: laiXe.vai, viec: "vận hành bơm", tu_phut: tBom, den_phut: 60, tu: pBom, den: pBom });
    }

    // 4. Chỉ huy trinh sát & chỉ huy giữa xe và đám cháy
    if (chiHuy) {
      const diem0 = dsTuyen[0] && dsTuyen[0].diem && dsTuyen[0].diem.length >= 2 ? dsTuyen[0].diem : null;
      const pCH = diem0 ? diemLech(diemTrenDuong(diem0, daiDuong(diem0) * 0.4).vi_tri, 2.8, 45) : kheQuanhXe(gocXe, huongXe, 1);
      const tDi = batDauLam + 0.25;
      lich.push({ nguoi: chiHuy.so, vai: chiHuy.vai, viec: "trinh sát", tu_phut: batDauLam, den_phut: tDi, tu: gocXe, den: pCH });
      lich.push({ nguoi: chiHuy.so, vai: chiHuy.vai, viec: "chỉ huy", tu_phut: tDi, den_phut: 60, tu: pCH, den: pCH });
    }

    // 5. Chiến sĩ dư (nếu có) đứng dự bị theo khe quanh thân xe (không dồn về 1 điểm)
    nguoi.forEach((n, idx) => {
      const daCo = lich.some(e => e.nguoi === n.so && e.den_phut >= 60);
      if (!daCo) {
        const pDu = kheQuanhXe(gocXe, huongXe, idx + 2);
        const cuoi = lich.filter(e => e.nguoi === n.so).sort((a, b) => b.den_phut - a.den_phut)[0];
        const tBat = cuoi ? cuoi.den_phut : batDauLam;
        const pTu = cuoi ? cuoi.den : gocXe;
        lich.push({ nguoi: n.so, vai: n.vai, viec: "hỗ trợ triển khai", tu_phut: tBat, den_phut: 60, tu: pTu, den: pDu });
      }
    });

    return { lich, tuyen: kqTuyen, t_trien_khai: maxTrienKhai, nguoi };
  }

  // Nội suy vị trí, trạng thái và hướng nhìn hiện tại của 1 chiến sĩ ở phút t từ lịch.
  function trangThaiNguoi(lich, so, t, gocXe) {
    const ds = lich.filter(e => e.nguoi === so).sort((a, b) => a.tu_phut - b.tu_phut);
    if (!ds.length) return { vi_tri: gocXe, dang_lam: "trực chiến", huong: null };
    if (t < ds[0].tu_phut) return { vi_tri: ds[0].tu, dang_lam: "trên xe", huong: null };
    const tinhHuongDung = (p, e) => {
      if (e.nhin_ve && Array.isArray(e.nhin_ve) && kc(p, e.nhin_ve) > 0.1) return Math.round(huongGoc(p, e.nhin_ve));
      if (e.nhin_huong != null && isFinite(e.nhin_huong)) return Math.round(+e.nhin_huong);
      return null;
    };
    for (let i = 0; i < ds.length; i++) {
      const e = ds[i];
      if (t >= e.tu_phut && t <= e.den_phut) {
        const dt = e.den_phut - e.tu_phut;
        const f = dt > 1e-9 ? Math.max(0, Math.min(1, (t - e.tu_phut) / dt)) : 1;
        // Claude 28/11/2026: việc có e.duong (đường thật né nhà, qua cổng) thì đi dọc đường đó thay vì đi thẳng
        if (e.duong && e.duong.length >= 2) {
          const dd = diemTrenDuong(e.duong, f * daiDuong(e.duong));
          const dangDi = f > 0.01 && f < 0.99;
          return { vi_tri: dd.vi_tri, dang_lam: e.viec, dang_di: dangDi, huong: dangDi ? Math.round(dd.huong) : tinhHuongDung(dd.vi_tri, e) };
        }
        const pCur = [e.tu[0] + f * (e.den[0] - e.tu[0]), e.tu[1] + f * (e.den[1] - e.tu[1])];
        const dangDi = kc(e.tu, e.den) > 0.25 && f > 0.01 && f < 0.99;
        return {
          vi_tri: pCur,
          dang_lam: e.viec,
          dang_di: dangDi,
          huong: dangDi ? Math.round(huongGoc(e.tu, e.den)) : tinhHuongDung(pCur, e),
        };
      }
      if (i + 1 < ds.length && t > e.den_phut && t < ds[i + 1].tu_phut) {
        return { vi_tri: e.den.slice(), dang_lam: e.viec, huong: tinhHuongDung(e.den, e) };
      }
    }
    const cuoi = ds[ds.length - 1];
    return { vi_tri: cuoi.den.slice(), dang_lam: cuoi.viec, huong: tinhHuongDung(cuoi.den, cuoi) };
  }

  // ---------------- phần B: vị trí xe theo thời gian ----------------
  // 0427cl19 (ní: "xe đi dừng đột ngột quá"): tăng tốc lúc xuất phát, giảm tốc trước khi dừng (vận tốc hình thang).
  // f: tỉ lệ thời gian đã chạy [0..1], T: tổng phút chạy -> tỉ lệ quãng đường. Giữ nguyên phút tới nơi.
  // Thời gian tăng/giảm tốc 6 s mỗi đầu (giả định), không quá 35% thời gian chạy.
  function tiLeQuangEm(f, T) {
    f = Math.max(0, Math.min(1, f));
    if (!(T > 0)) return f;
    const r = Math.min(0.35, (6 / 60) / T); // phần thời gian tăng/giảm tốc
    if (r <= 1e-6) return f;
    const vp = 1 / (1 - r); // vận tốc đỉnh (đơn vị: quãng/tổng thời gian)
    if (f < r) return vp * f * f / (2 * r);
    if (f > 1 - r) return 1 - vp * (1 - f) * (1 - f) / (2 * r);
    return vp * (f - r / 2);
  }
  // Nội suy vị trí xe dọc x.duong_xe trước và tới lúc x.t_den.
  function viTriXe(x, t, H) {
    const tDen = +x.t_den || 0;
    const vKmh = (H && H.toc_do_xe && H.toc_do_xe.gia_tri) ? +H.toc_do_xe.gia_tri : 30;
    const coDuong = Array.isArray(x.duong_xe) && x.duong_xe.length >= 2;
    const Lduong = coDuong ? daiDuong(x.duong_xe) : 0;
    const tChay = (Lduong > 0 && vKmh > 0) ? (Lduong / 1000) / vKmh * 60 : 0;
    const tXuat = Math.max(0, tDen - tChay);

    if (t < tXuat - 1e-9) {
      return {
        hien: false,
        dang_chay: false,
        vi_tri: coDuong ? x.duong_xe[0].slice() : [x.lat, x.lng],
        huong: +x.huong || 0,
        t_xuat: tXuat,
        t_chay: tChay,
      };
    }
    if (coDuong && tChay > 1e-9 && t < tDen - 1e-9) {
      const f = tiLeQuangEm((t - tXuat) / tChay, tChay);
      const p = diemTrenDuong(x.duong_xe, f * Lduong);
      return {
        hien: true,
        dang_chay: true,
        vi_tri: p.vi_tri,
        huong: Math.round(p.huong),
        t_xuat: tXuat,
        t_chay: tChay,
      };
    }
    // 04/12 (ní): Nếu xe bị chặn ở cổng/vật cản -> dừng đúng ngoài điểm bị chặn (x.bi_chan_tai), tuyệt đối không nhảy xuyên cổng vào trong!
    const pDung = Array.isArray(x.bi_chan_tai) && x.bi_chan_tai.length === 2 ? x.bi_chan_tai : [x.lat, x.lng];
    const hDung = x.bi_chan_huong != null ? +x.bi_chan_huong : (+x.huong || 0);
    return {
      hien: true,
      dang_chay: false,
      vi_tri: pDung,
      huong: hDung,
      t_xuat: tXuat,
      t_chay: tChay,
    };
  }

  // ---------------- lắp gói cảnh cho module vẽ (trien_khai.js) ----------------
  // o: { t, S, KQ, D, keHoach?: { [xeId]: kqKeHoachKip }, cumXe?: xeId|null }
  function goiCanh(o) {
    const t = +o.t || 0;
    const S = o.S || { xe: [], tuyen: [], nguoi: [], chay: null };
    const KQ = o.KQ || { tuyen: [], mp: null };
    const D = o.D || (typeof window !== "undefined" ? window.THONG_SO : { xe: [], hang: {}, trien_khai: TK_MAC_DINH });
    const H = D.hang || {};
    const mp = KQ.mp;
    const b = mp && mp.buoc && mp.buoc.length
      ? mp.buoc[Math.min(mp.buoc.length - 1, Math.max(0, Math.round(t / 0.5)))]
      : null;
    const cum = o.cumXe != null ? o.cumXe : null;

    const mauXe = ma => (D.xe || []).find(v => v.ma === ma) || (D.xe && D.xe[0]) || { ten: ma || "Xe chữa cháy", dai_mm: 6360, rong_mm: 2000, tec_l: 0 };
    const tenNgan = m => m.khieng_tay ? "Bơm khiêng tay" : String(m.ten || "").replace("Xe chữa cháy ", "").replace(" (Hiệp Hòa)", "").replace("Isuzu ", "");

    // 1. Lửa
    let lua = null;
    if (S.chay) {
      lua = {
        tam: [S.chay.lat, S.chay.lng],
        L: b ? b.L : 0,
        goc: +S.chay.goc || 360,
        huong: +S.chay.huong || 0,
        khong_che: !!(mp && mp.tKC != null && t >= mp.tKC - 1e-9),
      };
    }

    // 2. Xe + lịch kíp cho từng xe
    const khMap = Object.assign({}, o.keHoach || {});
    const xeOut = [];
    const nguoiOut = [];

    (S.xe || []).forEach((x, idx) => {
      const m = mauXe(x.mau);
      const vt = viTriXe(x, t, H);
      const hetNuoc = !!(b && m.tec_l && x.nguon !== "tru" && b.nuoc && b.nuoc[x.id] <= 0);
      const sang = cum != null && x.id === cum;
      const mo = cum != null && x.id !== cum;

      const tuXeLangGia = (KQ.tuyen || []).some((kqt, ti) => {
        if (!kqt.goc || kqt.goc.xe !== x.id) return false;
        if (!kqt.l || kqt.l.loai !== "lang_gia") return false;
        if (b && mp && mp.muc) {
          const ds = mp.muc.map((mIdx, j) => mIdx === ti ? b.dangPhun[j] : null).filter(Boolean);
          return ds.some(d => d.phun) && t >= (kqt.t_phun != null ? kqt.t_phun : 0) - 1e-9;
        }
        return t >= (kqt.t_phun != null ? kqt.t_phun : 0) - 1e-9;
      });

      xeOut.push({
        id: x.id,
        so: idx + 1,
        ma: x.mau, // mã loại xe, để module vẽ lấy đúng hình (hinh_ve.js) — Claude thêm 28/11/2026
        ten: tenNgan(m),
        dai_m: m.dai_mm ? m.dai_mm / 1000 : 1.0,
        rong_m: m.rong_mm ? m.rong_mm / 1000 : 0.8,
        vi_tri: vt.vi_tri,
        huong: vt.huong,
        hien: vt.hien,
        dang_chay: vt.dang_chay,
        het_nuoc: hetNuoc,
        lang_gia_phun: tuXeLangGia,
        sang,
        mo,
      });

      // Tính lịch kíp nếu chưa truyền sẵn
      if (!khMap[x.id]) {
        const tuXe = (S.tuyen || []).filter(tu => tu.xe === x.id && tu.diem && tu.diem.length >= 2).map(tu => {
          const kqt = (KQ.tuyen || []).find(k => k.goc && k.goc.id === tu.id);
          return {
            id: tu.id,
            diem: tu.diem,
            n_cuon: kqt ? kqt.n : Math.max(1, Math.ceil(1.2 * daiDuong(tu.diem) / 20)),
            voi: tu.voi || "B51",
            nhanh: +tu.nhanh || 1,
            n_nhanh: +tu.n_nhanh || 2,
          };
        });
        khMap[x.id] = keHoachKip({
          kip: x.kip != null ? +x.kip : undefined,
          tuyen: tuXe,
          t_den: +x.t_den || 0,
          trien_khai: D.trien_khai,
          vi_tri_xe: [x.lat, x.lng],
          huong_xe: +x.huong || 0,
        });
      }

      // Chỉ hiện chiến sĩ khi xe đã đỗ tới nơi (t >= t_den)
      if (vt.hien && !vt.dang_chay) {
        const kh = khMap[x.id];
        kh.nguoi.forEach(n => {
          const tt = trangThaiNguoi(kh.lich, n.so, t, vt.vi_tri);
          nguoiOut.push({
            id: x.id * 100 + n.so,
            xe: x.id,
            ten_xe: "Xe " + (idx + 1),
            so: n.so,
            vai: n.vai,
            vi_tri: tt.vi_tri,
            huong: tt.huong,
            dang_lam: tt.dang_lam,
            dang_di: !!tt.dang_di,
            sang,
            mo,
          });
        });
      }
    });

    // 3. Tuyến vòi
    const tuyenOut = [];
    (KQ.tuyen || []).forEach((kqt, i) => {
      const tu = kqt.goc;
      const kh = khMap[tu.xe];
      const tkTu = kh && kh.tuyen ? kh.tuyen.find(k => k.id === tu.id) : null;
      const dai_m = daiDuong(tu.diem);
      let da_rai_m = 0;
      let nhanh_hien = false;
      if (tkTu) {
        if (t >= tkTu.t_rai_xong) da_rai_m = dai_m;
        else if (tkTu.cuon_moc && tkTu.cuon_moc.length) {
          // Bung theo đúng từng cuộn 18–20 m, dừng lại tại khớp nối trong lúc chiến sĩ đang "nối đầu nối"
          for (let ci = 0; ci < tkTu.cuon_moc.length; ci++) {
            const cm = tkTu.cuon_moc[ci];
            if (t >= cm.t1) da_rai_m = cm.s1;
            else if (t > cm.t0) {
              da_rai_m = cm.s0 + (cm.s1 - cm.s0) * ((t - cm.t0) / Math.max(1e-9, cm.t1 - cm.t0));
              break;
            } else break;
          }
        } else if (t > tkTu.t_bat_dau_rai) {
          const dt = tkTu.t_rai_xong - tkTu.t_bat_dau_rai;
          da_rai_m = dt > 1e-9 ? dai_m * Math.max(0, Math.min(1, (t - tkTu.t_bat_dau_rai) / dt)) : dai_m;
        }
        nhanh_hien = (+tu.nhanh || 1) > 1 && t >= tkTu.t_chac_ba - 1e-9;
      } else {
        const x = (S.xe || []).find(v => v.id === tu.xe);
        const tDen = x ? +x.t_den : 0;
        const tPhun = kqt.t_phun != null ? kqt.t_phun : tDen + (+tu.t_trien_khai || 3);
        if (t >= tPhun) da_rai_m = dai_m;
        else if (t > tDen) da_rai_m = dai_m * Math.max(0, Math.min(1, (t - tDen) / Math.max(0.1, tPhun - tDen)));
        nhanh_hien = (+tu.nhanh || 1) > 1 && da_rai_m >= dai_m - 1e-6;
      }

      let phun = false, toi = false;
      if (b && mp && mp.muc) {
        const ds = mp.muc.map((mIdx, j) => mIdx === i ? b.dangPhun[j] : null).filter(Boolean);
        phun = ds.some(d => d.phun) && t >= (kqt.t_phun != null ? kqt.t_phun : 0) - 1e-9;
        toi = phun && ds.some(d => d.toi);
      }

      const sang = cum != null && tu.xe === cum;
      const mo = cum != null && tu.xe !== cum;

      tuyenOut.push({
        id: tu.id,
        xe: tu.xe,
        diem: tu.diem.map(p => [p[0], p[1]]),
        da_rai_m: Math.min(dai_m, Math.max(0, da_rai_m)),
        dai_m,
        loai_voi: tu.voi || "B51",
        la_bot: String(tu.lang) === "bot",
        nhanh: +tu.nhanh || 1,
        nhanh_hien,
        dau: [kqt.dau[0], kqt.dau[1]],
        R: kqt.R || 0,
        phun,
        toi,
        sang,
        mo,
      });
    });

    // 4. Lực lượng đặt tay thêm trên bản đồ (nếu có)
    (S.nguoi || []).forEach(n => {
      const vai = n.loai === "chi_huy" ? "chi_huy" : (n.loai === "trinh_sat" ? "trinh_sat" : (n.loai === "co_so" ? "co_so" : "so_1"));
      const sang = cum != null && n.xe === cum;
      const mo = cum != null && n.xe !== cum;
      nguoiOut.push({
        id: 100000 + n.id,
        xe: n.xe != null ? n.xe : 0,
        so: +n.so || 1,
        vai,
        vi_tri: [n.lat, n.lng],
        dang_lam: n.loai === "chi_huy" ? "chỉ huy" : (n.loai === "trinh_sat" ? "trinh sát" : (n.loai === "co_so" ? "chữa cháy ban đầu" : "trực chiến")),
        sang,
        mo,
      });
    });

    chongChongNguoi(nguoiOut, 1.18);
    return { t, lua, xe: xeOut, tuyen: tuyenOut, nguoi: nguoiOut };
  }

  // JOB-SUA-7 (Mục 6): Sắp xếp lại giờ bắt đầu/kết thúc các việc của 1 chiến sĩ theo thứ tự mới S.thu_tu_viec[nguoiId]
  function sapXepThuTuViec(lich, soNguoi, thuTu) {
    if (!Array.isArray(lich) || !Array.isArray(thuTu) || thuTu.length < 2) return lich;
    const cua = lich.filter(e => e.nguoi === soNguoi).sort((a, b) => a.tu_phut - b.tu_phut);
    if (cua.length < 2) return lich;
    const khop = (e, k) => {
      const v = (e.viec || "").toLowerCase();
      if (k === "phun") return /phun|lăng/.test(v);
      if (k === "rai_voi") return /rải vòi|trông đường vòi/.test(v);
      if (k === "lay_nuoc") return /trụ|nước|bơm/.test(v);
      if (k === "cuu_nan") return /cứu|nạn|sơ cứu/.test(v);
      if (k === "chi_huy") return /chỉ huy|trinh sát/.test(v);
      return v.includes(String(k).toLowerCase());
    };
    const idxOf = e => {
      const i = thuTu.findIndex(k => khop(e, k));
      return i >= 0 ? i : thuTu.length + 1;
    };
    const tBat = cua[0].tu_phut;
    const sap = cua.slice().sort((a, b) => idxOf(a) - idxOf(b));
    let tCur = tBat;
    sap.forEach(e => {
      const dur = Math.max(0.05, e.den_phut - e.tu_phut);
      e.tu_phut = Math.round(tCur * 1000) / 1000;
      e.den_phut = Math.round((tCur + dur) * 1000) / 1000;
      tCur += dur;
    });
    return lich;
  }

  // JOB-SUA-9: Rà lại lịch việc cả kíp của 1 xe theo ĐÚNG danh sách việc đã giao (thứ tự ↑↓).
  // - Xe KHÔNG có việc chữa cháy: cấm mọi việc "trinh sát đám cháy", "phun", "rải vòi", "phụ lăng", "bơm".
  // - Chỉ huy: đi theo việc ĐẦU TIÊN trong viec_ds, đứng cách ~3 m lệch lối đi (giả định); không có việc thì đứng cạnh xe "chờ lệnh".
  //   Chỉ khi việc đầu tiên là chữa cháy mới giữ "dẫn tổ, chọn vị trí đặt ba chạc, lăng" / "trinh sát đám cháy".
  // - Lái xe: có việc chữa cháy thì trực bơm như cũ; không có thì "trực xe, giữ liên lạc".
  const RE_VIEC_CHAY = /trinh sát đám cháy|phun|rải vòi|rải 2 cuộn|rải cuộn|phụ lăng|hỗ trợ lăng|hỗ trợ cầm lăng|cầm lăng|vào vị trí lăng|điều khiển lăng|ba chạc|chạc ba|điều khiển bơm|họng bơm|ống hút|chờ đầu vòi|lắp vòi|chuẩn bị bơm|chữa cháy/i;
  function raViecTheoGiao(kh, o) {
    if (!kh || !Array.isArray(kh.lich) || !Array.isArray(kh.nguoi)) return kh;
    const opt = o || {};
    const viecDs = Array.isArray(opt.viec_ds) ? opt.viec_ds.filter(Boolean) : [];
    const coChay = opt.co_chay != null ? !!opt.co_chay : viecDs.some(v => v.loai_viec === "chay" || v.loai_viec === "chay_vung");
    const gocXe = opt.goc_xe || [0, 0];
    const hx = +opt.huong_xe || 0;
    const tDen = +opt.t_den || 0;
    const tX = tDen + 5 / 60;
    const duongDi = typeof opt.duong_di === "function" ? opt.duong_di : ((a, b) => [a, b]);
    const vDi = +opt.v_di || 2.5;
    const lich = kh.lich;

    const timDiemSauXuong = (n, idx) => {
      const xuong = lich.find(e => e.nguoi === n.so && /xuống xe/i.test(e.viec || ""));
      if (xuong && Array.isArray(xuong.den)) return { p: xuong.den.slice(), t: Math.max(tX, +xuong.den_phut || tX) };
      return { p: hangChoXe(gocXe, hx, idx, kh.nguoi.length), t: tX };
    };
    const xoaSauXuong = (soNguoi) => {
      for (let i = lich.length - 1; i >= 0; i--) {
        if (lich[i].nguoi === soNguoi && !/xuống xe/i.test(lich[i].viec || "")) lich.splice(i, 1);
      }
    };

    // 1. Xe không có việc chữa cháy: loại bỏ hoàn toàn mọi việc liên quan đám cháy / vòi / lăng / bơm
    if (!coChay) {
      for (let i = lich.length - 1; i >= 0; i--) {
        if (RE_VIEC_CHAY.test(lich[i].viec || "")) lich.splice(i, 1);
      }
    }

    // 2. Xe không còn việc nào: cả kíp đứng gọn cạnh xe chờ lệnh / chờ việc
    if (viecDs.length === 0 && !coChay) {
      kh.nguoi.forEach((n, idx) => {
        xoaSauXuong(n.so);
        const pCho = hangChoXe(gocXe, hx, idx, kh.nguoi.length);
        const xuong = lich.find(e => e.nguoi === n.so && /xuống xe/i.test(e.viec || ""));
        if (xuong) xuong.den = pCho;
        const tBat = xuong ? (+xuong.den_phut || tX) : tX;
        const nhan = n.vai === "chi_huy" ? "chờ lệnh" : (n.vai === "lai_xe" ? "trực xe, giữ liên lạc" : "chờ việc");
        lich.push({ nguoi: n.so, vai: n.vai, viec: nhan, tu_phut: tBat, den_phut: 60, tu: pCho, den: pCho, nhin_ve: gocXe });
      });
      return kh;
    }

    // 3. Lái xe: có chữa cháy -> giữ trực bơm; không có chữa cháy -> trực xe, giữ liên lạc
    const lxIdx = kh.nguoi.findIndex(n => n.vai === "lai_xe");
    if (lxIdx >= 0 && !coChay) {
      const lx = kh.nguoi[lxIdx];
      xoaSauXuong(lx.so);
      const st = timDiemSauXuong(lx, lxIdx);
      lich.push({ nguoi: lx.so, vai: lx.vai, viec: "trực xe, giữ liên lạc", tu_phut: st.t, den_phut: 60, tu: st.p, den: st.p, nhin_ve: gocXe });
    }

    // 0422v + 0423n: Nếu xe được giao việc đường băng (cả mở mới lẫn củng cố đường băng có sẵn) đứng TRƯỚC chữa cháy (hoặc không có chữa cháy):
    // Cả kíp chiến sĩ chiến đấu (Số 1, 2, 3, 4..., trừ Chỉ huy & Lái xe) đều ra dọc tuyến đường băng làm việc từ t_toi -> t_xong,
    // sau đó mới dời lịch rải vòi & phun nước sang sau t_xong (hoặc chốt bảo vệ đường băng đến phút 60).
    const idxDB = viecDs.findIndex(v => v.loai_viec === "duong_bang");
    const idxChay = viecDs.findIndex(v => v.loai_viec === "chay" || v.loai_viec === "chay_vung");
    const lamDBTruoc = idxDB >= 0 && (!coChay || idxChay < 0 || idxDB < idxChay);
    let tXongDB = null;
    if (lamDBTruoc) {
      const vDB = viecDs[idxDB];
      const pl = Array.isArray(vDB.diem_bang) && vDB.diem_bang.length >= 2 ? vDB.diem_bang : (vDB.p ? [vDB.p, diemLech(vDB.p, 10, hx)] : [gocXe, diemLech(gocXe, 10, hx)]);
      const Lpl = Math.max(1, daiDuong(pl));
      const diemDocPL = (ds, m) => {
        if (!ds || !ds.length) return gocXe;
        if (m <= 0) return ds[0].slice();
        let acc = 0;
        for (let i = 0; i < ds.length - 1; i++) {
          const d = kc(ds[i], ds[i + 1]);
          if (acc + d >= m && d > 1e-6) {
            const f = (m - acc) / d;
            return [ds[i][0] + (ds[i + 1][0] - ds[i][0]) * f, ds[i][1] + (ds[i + 1][1] - ds[i][1]) * f];
          }
          acc += d;
        }
        return ds[ds.length - 1].slice();
      };
      const doanConPL = (ds, aM, bM) => {
        const a = Math.max(0, Math.min(Lpl, aM)), b = Math.max(a, Math.min(Lpl, bM));
        const res = [diemDocPL(ds, a)];
        let acc = 0;
        for (let i = 0; i < ds.length - 1; i++) {
          const d = kc(ds[i], ds[i + 1]);
          if (acc > a + 0.05 && acc < b - 0.05) res.push(ds[i].slice());
          acc += d;
        }
        res.push(diemDocPL(ds, b));
        return res;
      };
      const tToiBase = vDB.t_toi_xe != null && isFinite(+vDB.t_toi_xe) ? +vDB.t_toi_xe : (tX + 0.2);
      tXongDB = vDB.t_xong_bang != null && isFinite(+vDB.t_xong_bang) ? Math.max(tToiBase + 0.5, +vDB.t_xong_bang) : (tToiBase + 5);
      kh.t_xong_duong_bang = tXongDB;

      // Cả kíp chiến sĩ chiến đấu (trừ Chỉ huy & Lái xe) cùng mở đường băng trên đúng phân đoạn của đội mình (0423v)
      const dsCS = kh.nguoi.filter(n => n.vai !== "chi_huy" && n.vai !== "lai_xe");
      const nCS = Math.max(1, dsCS.length);
      const coPhanDoan = vDB.s_bat_dau_xe != null && vDB.s_ket_thuc_xe != null && isFinite(+vDB.s_bat_dau_xe) && isFinite(+vDB.s_ket_thuc_xe);
      const sXe0 = coPhanDoan ? Math.max(0, Math.min(Lpl, +vDB.s_bat_dau_xe)) : 0;
      const sXe1 = coPhanDoan ? Math.max(0, Math.min(Lpl, +vDB.s_ket_thuc_xe)) : Lpl;
      dsCS.forEach((n, idxCS) => {
        const st = timDiemSauXuong(n, kh.nguoi.indexOf(n));
        const lichCu = coChay ? lich.filter(e => e.nguoi === n.so && !/xuống xe/i.test(e.viec || "")).map(e => Object.assign({}, e)) : [];
        xoaSauXuong(n.so);
        // Rải đều các chiến sĩ dọc phân đoạn [sXe0 -> sXe1] (hỗ trợ cả xuôi lẫn ngược)
        const fStart = Math.min(0.85, (idxCS / nCS) * 0.25);
        const fEnd = Math.min(1.0, 0.75 + ((idxCS + 1) / nCS) * 0.25);
        const aM = sXe0 + (sXe1 - sXe0) * fStart;
        const bM = sXe0 + (sXe1 - sXe0) * fEnd;
        const pStart = diemDocPL(pl, aM);
        const pEnd = diemDocPL(pl, bM);
        const dDi = kc(st.p, pStart) > 0.3 ? duongDi(st.p, pStart) : [st.p, pStart];
        const tDi = kc(st.p, pStart) > 0.3 ? daiDuong(dDi) / vDi / 60 : 0;
        const tBat = Math.min(tXongDB - 0.2, Math.max(st.t, st.t + tDi));
        const laMoMoi = vDB.co_san === false;
        if (tDi > 1e-4) {
          lich.push({ nguoi: n.so, vai: n.vai, viec: laMoMoi ? "di chuyển mở đường băng" : "di chuyển ra đường băng", tu_phut: st.t, den_phut: tBat, tu: st.p, den: pStart, duong: dDi, nhin_ve: pEnd });
        }
        const duongMo = aM <= bM ? doanConPL(pl, aM, bM) : doanConPL(pl, bM, aM).slice().reverse();
        lich.push({ nguoi: n.so, vai: n.vai, viec: laMoMoi ? "mở đường băng" : "củng cố, dọn đường băng", tu_phut: tBat, den_phut: tXongDB, tu: pStart, den: pEnd, duong: duongMo, nhin_ve: pEnd });
        if (coChay && lichCu.length) {
          const tGoc0 = lichCu[0].tu_phut != null ? lichCu[0].tu_phut : st.t;
          const pDich0 = Array.isArray(lichCu[0].tu) ? lichCu[0].tu : st.p;
          let tChuyen = tXongDB;
          if (kc(pEnd, pDich0) > 1.5) {
            const dVe = duongDi(pEnd, pDich0);
            const tVe = Math.min(0.8, daiDuong(dVe) / vDi / 60);
            lich.push({ nguoi: n.so, vai: n.vai, viec: "chuyển sang rải vòi chữa cháy", tu_phut: tXongDB, den_phut: tXongDB + tVe, tu: pEnd, den: pDich0, duong: dVe, nhin_ve: pDich0 });
            tChuyen = tXongDB + tVe;
          }
          const offset = Math.max(0, tChuyen - tGoc0);
          lichCu.forEach((e, j) => {
            const tuP = j === 0 ? pDich0 : e.tu;
            const tuT = Math.max(tChuyen, (e.tu_phut != null ? e.tu_phut : tGoc0) + offset);
            const denT = e.den_phut >= 59.9 ? 60 : Math.max(tuT + 0.05, (e.den_phut != null ? e.den_phut : tuT) + offset);
            lich.push(Object.assign({}, e, { tu: tuP, tu_phut: tuT, den_phut: denT }));
          });
        } else {
          lich.push({ nguoi: n.so, vai: n.vai, viec: "trực bảo vệ đường băng", tu_phut: tXongDB, den_phut: 60, tu: pEnd, den: pEnd, nhin_ve: pEnd });
        }
      });

      // Lái xe khi có chữa cháy sau đường băng: trực xe trong lúc đội mở băng, sau tXongDB mới chuẩn bị & điều khiển bơm
      const lxIdxDB = kh.nguoi.findIndex(n => n.vai === "lai_xe");
      if (lxIdxDB >= 0 && coChay) {
        const lx = kh.nguoi[lxIdxDB];
        const stLx = timDiemSauXuong(lx, lxIdxDB);
        const lichCuLx = lich.filter(e => e.nguoi === lx.so && !/xuống xe/i.test(e.viec || "")).map(e => Object.assign({}, e));
        if (lichCuLx.length) {
          xoaSauXuong(lx.so);
          lich.push({ nguoi: lx.so, vai: lx.vai, viec: "trực xe, giữ liên lạc", tu_phut: stLx.t, den_phut: tXongDB, tu: stLx.p, den: stLx.p, nhin_ve: gocXe });
          const tGoc0 = lichCuLx[0].tu_phut != null ? lichCuLx[0].tu_phut : stLx.t;
          const offset = Math.max(0, tXongDB - tGoc0);
          lichCuLx.forEach(e => {
            const tuT = Math.max(tXongDB, (e.tu_phut != null ? e.tu_phut : tGoc0) + offset);
            const denT = e.den_phut >= 59.9 ? 60 : Math.max(tuT + 0.05, (e.den_phut != null ? e.den_phut : tuT) + offset);
            lich.push(Object.assign({}, e, { tu_phut: tuT, den_phut: denT }));
          });
        }
      }
    }

    // 4. Chỉ huy: luôn đi theo việc ĐẦU TIÊN trong viecDs (thứ tự ↑↓)
    const chIdx = kh.nguoi.findIndex(n => n.vai === "chi_huy");
    if (chIdx >= 0) {
      const ch = kh.nguoi[chIdx];
      const v0 = viecDs[0] || null;
      const st = timDiemSauXuong(ch, chIdx);
      if (!v0) {
        if (!coChay) {
          xoaSauXuong(ch.so);
          lich.push({ nguoi: ch.so, vai: ch.vai, viec: "chờ lệnh", tu_phut: st.t, den_phut: 60, tu: st.p, den: st.p, nhin_ve: gocXe });
        }
      } else if (v0.loai_viec !== "chay" && v0.loai_viec !== "chay_vung") {
        // 04/12 (ní): Khi KHÔNG có việc cháy -> chỉ huy ưu tiên đứng cạnh chỗ làm việc vật cản/cắt nguồn (xe đổ, cây đổ...), TRỪ cứu nạn (nếu chỉ có cứu nạn thì đứng cạnh xe chỉ huy, không chen vào tổ khiêng cáng)
        const vLam = !coChay ? (viecDs.find(v => v.loai_viec !== "nan_nhan") || null) : v0;
        if (!coChay && !vLam) {
          // Chỉ có việc cứu nạn (không cháy, không vật cản) -> chỉ huy đứng cạnh xe quan sát về hướng cứu nạn
          const pMucCN = (v0.p && Array.isArray(v0.p) && isFinite(v0.p[0])) ? v0.p : gocXe;
          xoaSauXuong(ch.so);
          lich.push({ nguoi: ch.so, vai: ch.vai, viec: "chỉ huy cứu nạn", tu_phut: st.t, den_phut: 60, tu: st.p, den: pMucCN ? st.p : st.p, nhin_ve: pMucCN });
        } else {
          const vMuc = vLam || v0;
          const tenV = (vMuc.ten || (vMuc.loai_viec === "nan_nhan" ? "cứu nạn" : vMuc.loai_viec === "vat_can" ? "dọn vật cản" : "cắt nguồn")).toLowerCase();
          const nhanCH = "chỉ huy " + tenV;
          const pMuc = (vMuc.p && Array.isArray(vMuc.p) && isFinite(vMuc.p[0])) ? vMuc.p : null;
          const pCH = pMuc ? diemLech(pMuc, 3.0, (huongGoc(pMuc, gocXe) + 25) % 360) : st.p;
          const lichCuCH = coChay ? lich.filter(e => e.nguoi === ch.so && !/xuống xe/i.test(e.viec || "")).map(e => Object.assign({}, e)) : [];
          xoaSauXuong(ch.so);
          const dDi = kc(st.p, pCH) > 0.3 ? duongDi(st.p, pCH) : [st.p, pCH];
          const tDi = kc(st.p, pCH) > 0.3 ? daiDuong(dDi) / vDi / 60 : 0;
          const tToi = st.t + tDi;
          if (tDi > 1e-4) {
            lich.push({ nguoi: ch.so, vai: ch.vai, viec: nhanCH, tu_phut: st.t, den_phut: tToi, tu: st.p, den: pCH, duong: dDi, nhin_ve: pMuc || gocXe });
          }
          if (coChay && lichCuCH.length) {
            // Có thêm việc chữa cháy đứng SAU -> chỉ huy xong việc đầu (nếu là mở đường băng thì theo tXongDB, còn lại ~1,5 phút giả định) rồi chuyển sang chỉ huy chữa cháy
            const tChuyen = (lamDBTruoc && vMuc.loai_viec === "duong_bang" && tXongDB != null) ? Math.max(tToi + 0.2, tXongDB) : (tToi + 1.5);
            lich.push({ nguoi: ch.so, vai: ch.vai, viec: nhanCH, tu_phut: tToi, den_phut: tChuyen, tu: pCH, den: pCH, nhin_ve: pMuc || gocXe });
            const offset = Math.max(0, tChuyen - (lichCuCH[0].tu_phut || st.t));
            lichCuCH.forEach((e, j) => {
              const tuP = j === 0 ? pCH : e.tu;
              const tuT = Math.max(tChuyen, (e.tu_phut || st.t) + offset);
              const denT = e.den_phut >= 59.9 ? 60 : Math.max(tuT + 0.05, (e.den_phut || tuT) + offset);
              lich.push(Object.assign({}, e, { tu: tuP, tu_phut: tuT, den_phut: denT }));
            });
          } else {
            lich.push({ nguoi: ch.so, vai: ch.vai, viec: nhanCH, tu_phut: tToi, den_phut: 60, tu: pCH, den: pCH, nhin_ve: pMuc || gocXe });
          }
        }
      }
      // Nếu v0.loai_viec === "chay": giữ nguyên lịch "dẫn tổ, chọn vị trí đặt ba chạc, lăng" / "chỉ huy chữa cháy"
    }

    // 5. Đảm bảo không ai bị trống lịch tới phút 60 khi không có việc cháy (xong việc thì quay về cạnh xe chờ lệnh)
    if (!coChay) {
      kh.nguoi.forEach((n, idx) => {
        const cua = lich.filter(e => e.nguoi === n.so).sort((a, b) => a.den_phut - b.den_phut);
        const cuoiE = cua[cua.length - 1];
        if (!cuoiE || cuoiE.den_phut < 59) {
          const pCho = hangChoXe(gocXe, hx, idx, kh.nguoi.length);
          const pTu = (cuoiE && Array.isArray(cuoiE.den)) ? cuoiE.den : pCho;
          const tBat = cuoiE ? Math.max(tX, +cuoiE.den_phut || tX) : tX;
          if (kc(pTu, pCho) > 0.6) {
            const dVe = duongDi(pTu, pCho);
            const tVe = daiDuong(dVe) / vDi / 60;
            lich.push({ nguoi: n.so, vai: n.vai, viec: "về xe chờ lệnh", tu_phut: tBat, den_phut: tBat + tVe, tu: pTu, den: pCho, duong: dVe, nhin_ve: gocXe });
            lich.push({ nguoi: n.so, vai: n.vai, viec: "chờ việc", tu_phut: tBat + tVe, den_phut: 60, tu: pCho, den: pCho, nhin_ve: gocXe });
          } else {
            lich.push({ nguoi: n.so, vai: n.vai, viec: "chờ việc", tu_phut: tBat, den_phut: 60, tu: pCho, den: pCho, nhin_ve: gocXe });
          }
        }
      });
    }
    return kh;
  }

  // JOB-SUA-10: Hàm thuần xóa 1 món trong trạng thái S và dọn sạch mọi tham chiếu (dùng chung cho app.js & kiem_npc.js)
  function xoaMonTrongTrangThai(st, loai, id) {
    if (!st) return { giuChonNeuKhac: false, thongBao: null, xoaThanhCong: false };
    const idStr = String(id);
    const xoaMoc = pred => {
      ["moc_vi_tri", "vi_tri_nguoi"].forEach(khoa => {
        if (!st[khoa]) return;
        Object.keys(st[khoa]).forEach(k => { if (pred(+k)) delete st[khoa][k]; });
      });
    };
    const donThuTu = () => {
      const tapVG = new Set((st.viec_giao || []).map(g => String(g.id)));
      (st.xe || []).forEach(x => { if (Array.isArray(x.thu_tu)) x.thu_tu = x.thu_tu.filter(gid => tapVG.has(String(gid))); });
    };
    let giuChonNeuKhac = false, thongBao = null, xoaThanhCong = true;
    if (loai === "viec_giao") {
      st.viec_giao = st.viec_giao || [];
      const idx = st.viec_giao.findIndex(g => String(g.id) === idStr);
      if (idx < 0) return { giuChonNeuKhac: true, thongBao: null, xoaThanhCong: false };
      const g = st.viec_giao[idx];
      st.viec_giao.splice(idx, 1);
      if ((g.loai_viec === "chay" || g.loai_viec === "chay_vung") && g.loai_xe === "xe") {
        const keyV = g.loai_viec === "chay_vung" ? ("vung:" + g.viec_id) : String(g.viec_id);
        const conChay = st.viec_giao.some(q => q.loai_xe === "xe" && String(q.xe_id) === String(g.xe_id) && (q.loai_viec === "chay" || q.loai_viec === "chay_vung"));
        st.tuyen = (st.tuyen || []).filter(t => {
          if (String(t.xe) !== String(g.xe_id)) return true;
          if (!conChay && t.ra_xuong == null) return false;
          if (String(t.viec_chay_id) === keyV) return false;
          if (g.loai_viec === "chay" && String(g.viec_id) === "0" && t.viec_chay_id == null && t.ra_xuong == null) return false;
          return true;
        });
        if (!conChay) { const xB = (st.xe || []).find(x => String(x.id) === String(g.xe_id)); if (xB) { xB.khong_tu_bay = true; xB.bay_dh = null; } }
      } else if (g.loai_viec === "nan_nhan") {
        const c = (st.cuu_nan || []).find(v => String(v.id) === String(g.viec_id));
        if (c) { if (g.loai_xe === "xe" && String(c.xe) === String(g.xe_id)) { c.xe = null; c.nguoi = []; } if (g.loai_xe === "tb" && String(c.tb_cuu) === String(g.xe_id)) c.tb_cuu = null; }
      } else if (g.loai_viec === "vat_can") {
        const v = (st.vat_can || []).find(q => String(q.id) === String(g.viec_id));
        if (v && ((g.loai_xe === "xe" && String(v.xu_ly) === String(g.xe_id)) || (g.loai_xe === "tb" && v.xu_ly === "tb:" + g.xe_id))) v.xu_ly = null;
      } else if (g.loai_viec === "cong_khoa") {
        const cg = (st.cong || []).find(q => String(q.id) === String(g.viec_id));
        if (cg && ((g.loai_xe === "xe" && String(cg.xu_ly) === String(g.xe_id)) || (g.loai_xe === "tb" && cg.xu_ly === "tb:" + g.xe_id))) cg.xu_ly = null;
      }
      if (st.chon && st.chon.loai === "viec_giao" && String(st.chon.id) === idStr) st.chon = null;
      giuChonNeuKhac = true;
      thongBao = { loai_xe: g.loai_xe, xe_id: g.xe_id };
    } else if (loai === "viec_cs") {
      const [csId, idxS] = idStr.split(":");
      const cs = (st.nguoi || []).find(n => String(n.id) === csId);
      if (cs && Array.isArray(cs.viec_cs) && +idxS >= 0 && +idxS < cs.viec_cs.length) cs.viec_cs.splice(+idxS, 1);
      if (st.chon && st.chon.loai === "viec_cs" && String(st.chon.id) === idStr) st.chon = null;
      giuChonNeuKhac = true;
    } else if (loai === "chay") {
      if (st.chay_them && st.chay_them.length) {
        const c = st.chay_them.shift();
        if (!st.chay) st.chay = {};
        Object.assign(st.chay, { lat: c.lat, lng: c.lng, goc: c.goc, huong: c.huong, loai_chay: c.loai_chay || st.chay.loai_chay });
        if (c.thuyen_id != null) st.chay.thuyen_id = c.thuyen_id; else delete st.chay.thuyen_id;
        st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_viec === "chay" && String(g.viec_id) === "0"));
        st.tuyen = (st.tuyen || []).filter(t => !(t.viec_chay_id === 0 || t.viec_chay_id == null));
        (st.viec_giao || []).forEach(g => { if (g.loai_viec === "chay" && String(g.viec_id) === String(c.id)) g.viec_id = 0; });
        (st.tuyen || []).forEach(t => { if (String(t.viec_chay_id) === String(c.id)) t.viec_chay_id = 0; });
        (st.nguoi || []).forEach(n => { if (Array.isArray(n.viec_cs)) { n.viec_cs = n.viec_cs.filter(vc => !(vc.loai === "chay" && String(vc.id) === "0")); n.viec_cs.forEach(vc => { if (vc.loai === "chay" && String(vc.id) === String(c.id)) vc.id = 0; }); } });
      } else {
        st.chay = null;
        st.viec_giao = (st.viec_giao || []).filter(g => g.loai_viec !== "chay");
        st.tuyen = [];
        (st.xe || []).forEach(x => { x.bay_dh = null; x.khong_tu_bay = false; });
        (st.nguoi || []).forEach(n => { if (Array.isArray(n.viec_cs)) n.viec_cs = n.viec_cs.filter(vc => vc.loai !== "chay"); });
      }
    } else if (loai === "chay_them") {
      st.chay_them = (st.chay_them || []).filter(c => String(c.id) !== idStr);
      st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_viec === "chay" && String(g.viec_id) === idStr));
      st.tuyen = (st.tuyen || []).filter(t => String(t.viec_chay_id) !== idStr);
      (st.nguoi || []).forEach(n => { if (Array.isArray(n.viec_cs)) n.viec_cs = n.viec_cs.filter(vc => !(vc.loai === "chay" && String(vc.id) === idStr)); });
    } else if (loai === "rao") {
      st.rao = (st.rao || []).filter(r => String(r.id) !== idStr);
    } else if (loai === "nuoc_tay") {
      st.nuoc_tay = (st.nuoc_tay || []).filter(n => String(n.id) !== idStr);
    } else if (loai === "chay_vung") {
      st.chay_vung = (st.chay_vung || []).filter(v => String(v.id) !== idStr);
      st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_viec === "chay_vung" && String(g.viec_id) === idStr));
      st.tuyen = (st.tuyen || []).filter(t => String(t.viec_chay_id) !== "vung:" + idStr);
      (st.nguoi || []).forEach(n => { if (Array.isArray(n.viec_cs)) n.viec_cs = n.viec_cs.filter(vc => !(vc.loai === "chay_vung" && String(vc.id) === idStr)); });
    } else if (loai === "duong_bang") {
      st.duong_bang = (st.duong_bang || []).filter(b => String(b.id) !== idStr);
      st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_viec === "duong_bang" && String(g.viec_id) === idStr));
      (st.nguoi || []).forEach(n => { if (Array.isArray(n.viec_cs)) n.viec_cs = n.viec_cs.filter(vc => !(vc.loai === "duong_bang" && String(vc.id) === idStr)); });
    } else if (loai === "duong_tay") {
      st.duong_tay = (st.duong_tay || []).filter(d => String(d.id) !== idStr);
    } else if (loai === "thuyen") {
      st.thuyen = (st.thuyen || []).filter(th => String(th.id) !== idStr);
      if (st.chay && String(st.chay.thuyen_id) === idStr) xoaMonTrongTrangThai(st, "chay", 0);
      (st.chay_them || []).filter(c => String(c.thuyen_id) === idStr).forEach(c => xoaMonTrongTrangThai(st, "chay_them", c.id));
      st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_viec === "thuyen" && String(g.viec_id) === idStr));
    } else if (loai === "vat_can") {
      st.vat_can = (st.vat_can || []).filter(v => String(v.id) !== idStr);
      st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_viec === "vat_can" && String(g.viec_id) === idStr));
    } else if (loai === "cau_dao") {
      st.cau_dao = (st.cau_dao || []).filter(v => String(v.id) !== idStr);
      st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_viec === "cau_dao" && String(g.viec_id) === idStr));
      (st.nguoi || []).forEach(n => { if (Array.isArray(n.viec_cs)) n.viec_cs = n.viec_cs.filter(vc => !(vc.loai === "cau_dao" && String(vc.id) === idStr)); });
    } else if (loai === "vung") {
      st.vung = null;
    } else if (loai === "xp") {
      if (!id) {
        const c = (st.xp_them || []).shift();
        st.xuat_phat = c ? [c.lat, c.lng] : null;
        const cIdStr = c ? String(c.id) : null;
        (st.xe || []).forEach(x => { if (x.xp === 0 || String(x.xp) === "0") x.xp = null; else if (cIdStr && String(x.xp) === cIdStr) x.xp = 0; });
        (st.thiet_bi || []).forEach(t => { if (t.xp === 0 || String(t.xp) === "0") t.xp = null; else if (cIdStr && String(t.xp) === cIdStr) t.xp = 0; });
      } else {
        st.xp_them = (st.xp_them || []).filter(v => String(v.id) !== idStr);
        (st.xe || []).forEach(x => { if (String(x.xp) === idStr) x.xp = null; });
        (st.thiet_bi || []).forEach(t => { if (String(t.xp) === idStr) t.xp = null; });
      }
    } else if (loai === "cong") {
      st.cong = (st.cong || []).filter(c => String(c.id) !== idStr);
      (st.xe || []).forEach(x => { if (String(x.cong) === idStr) x.cong = null; });
      (st.thiet_bi || []).forEach(t => { if (String(t.cong) === idStr) t.cong = null; });
      st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_viec === "cong_khoa" && String(g.viec_id) === idStr));
    } else if (loai === "xe") {
      st.xe = (st.xe || []).filter(x => String(x.id) !== idStr);
      st.tuyen = (st.tuyen || []).filter(t => String(t.xe) !== idStr);
      (st.nguoi || []).forEach(n => { if (String(n.xe) === idStr) n.xe = null; });
      (st.xe || []).forEach(x => { if (String(x.nguon) === idStr) x.nguon = "tec"; if (String(x.thuoc_xe) === idStr) x.thuoc_xe = null; });
      (st.thiet_bi || []).forEach(b => {
        if (String(b.xe) === idStr) b.xe = null;
        if (String(b.bom_kt_id) === idStr) b.bom_kt_id = null;
        if (String(b.xe_cap_id) === idStr) b.xe_cap_id = null;
        if (Array.isArray(b.cap_cho)) b.cap_cho = b.cap_cho.filter(k => k !== "xe:" + idStr);
        if (b.dieu_dong_tu && b.dieu_dong_tu.loai === "xe" && String(b.dieu_dong_tu.id) === idStr) b.dieu_dong_tu = null;
        if (b.nguoi_bom_tu && b.nguoi_bom_tu.loai === "xe" && String(b.nguoi_bom_tu.id) === idStr) b.nguoi_bom_tu = null;
      });
      (st.cuu_nan || []).forEach(c => { if (String(c.xe) === idStr) { c.xe = null; c.nguoi = []; } });
      (st.vat_can || []).forEach(v => { if (String(v.xu_ly) === idStr) v.xu_ly = null; });
      (st.cong || []).forEach(c => { if (String(c.xu_ly) === idStr) c.xu_ly = null; });
      st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_xe === "xe" && String(g.xe_id) === idStr));
      xoaMoc(k => k < 100000 && Math.floor(k / 100) === +id);
    } else if (loai === "tuyen") {
      const tuXoa = (st.tuyen || []).find(t => String(t.id) === idStr);
      st.tuyen = (st.tuyen || []).filter(t => String(t.id) !== idStr);
      if (tuXoa) {
        const conTu = st.tuyen.some(t => t.xe === tuXoa.xe);
        if (!conTu) {
          st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_xe === "xe" && g.xe_id === tuXoa.xe && g.loai_viec === "chay"));
          const xTu = (st.xe || []).find(x => x.id === tuXoa.xe);
          if (xTu) { xTu.khong_tu_bay = true; xTu.bay_dh = null; }
        }
      }
    } else if (loai === "voi_tru") {
      if (st.voi_uon && st.voi_uon[idStr]) delete st.voi_uon[idStr]; // 0427cl21: bỏ đỉnh uốn tay của vòi đã ngắt
      if (idStr.startsWith("xe:")) {
        const xT = (st.xe || []).find(x => String(x.id) === idStr.slice(3));
        if (xT) { xT.nguon = xT.mau === "tohatsu_vc72as" ? "" : "tec"; xT.tru_id = null; xT.cuon_tru = null; }
      } else if (idStr.startsWith("bon:") || idStr.startsWith("tb:")) {
        const tbT = (st.thiet_bi || []).find(t => String(t.id) === idStr.slice(idStr.indexOf(":") + 1));
        if (tbT) { tbT.tru_id = null; tbT.voi_tru = null; tbT.cuon_tru = null; }
      } else if (idStr.startsWith("kt_xe:")) { // 0427cl16: vòi A bơm khiêng tay -> xe CC
        const xT = (st.xe || []).find(x => String(x.id) === idStr.slice(6));
        if (xT) xT.nguon = "tec";
      } else if (idStr.startsWith("xe_kt:")) { // 0427cl16: vòi A xe CC -> bơm khiêng tay
        const bT = (st.xe || []).find(x => String(x.id) === idStr.slice(6));
        if (bT) bT.nguon = "";
      } else if (idStr.startsWith("kt_tb:")) {
        const tbT = (st.thiet_bi || []).find(t => String(t.id) === idStr.slice(6));
        if (tbT) tbT.bom_kt_id = null;
      }
      if (st.chon && st.chon.loai === "voi_tru") st.chon = null;
      giuChonNeuKhac = true;
    } else if (loai === "voi_cap") {
      const idxC = idStr.indexOf(":");
      const bonId = idStr.slice(0, idxC), capKey = idStr.slice(idxC + 1);
      const bon = (st.thiet_bi || []).find(t => String(t.id) === bonId);
      if (bon && Array.isArray(bon.cap_cho)) { bon.cap_cho = bon.cap_cho.filter(k => k !== capKey); bon.cap_cho_tay = true; }
      if (capKey.startsWith("xe:")) { const xx = (st.xe || []).find(v => String(v.id) === capKey.slice(3)); if (xx && (xx.nguon === "bon:" + bonId || xx.nguon === "tram:" + bonId)) xx.nguon = "tec"; }
      if (st.chon && st.chon.loai === "voi_cap") st.chon = null;
      giuChonNeuKhac = true;
    } else if (loai === "nguoi") {
      st.nguoi = (st.nguoi || []).filter(n => String(n.id) !== idStr);
      xoaMoc(k => k >= 100000 && k < 200000 && (k === 100000 + +id || Math.floor((k - 100000) / 10) === +id));
    } else if (loai === "cuu_nan") {
      st.cuu_nan = (st.cuu_nan || []).filter(n => String(n.id) !== idStr);
      st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_viec === "nan_nhan" && String(g.viec_id) === idStr));
      (st.nguoi || []).forEach(n => { if (Array.isArray(n.viec_cs)) n.viec_cs = n.viec_cs.filter(vc => !(vc.loai === "nan_nhan" && String(vc.id) === idStr)); });
    } else if (loai === "tb") {
      st.thiet_bi = (st.thiet_bi || []).filter(n => String(n.id) !== idStr);
      st.tuyen = (st.tuyen || []).filter(t => !(t.ra_xuong != null && String(t.ra_xuong) === idStr));
      (st.cuu_nan || []).forEach(c => { if (String(c.tb_cuu) === idStr) c.tb_cuu = null; });
      (st.vat_can || []).forEach(v => { if (v.xu_ly === "tb:" + idStr) v.xu_ly = null; });
      (st.cong || []).forEach(c => { if (c.xu_ly === "tb:" + idStr) c.xu_ly = null; });
      (st.xe || []).forEach(x => {
        if (String(x.tru_id) === idStr) { x.tru_id = null; if (x.nguon === "tru") x.nguon = x.mau === "tohatsu_vc72as" ? "" : "tec"; }
        if (x.nguon === "bon:" + idStr || x.nguon === "tram:" + idStr) x.nguon = "tec";
      });
      (st.thiet_bi || []).forEach(b => {
        if (String(b.xe) === idStr) b.xe = null;
        if (String(b.tru_id) === idStr) { b.tru_id = null; b.voi_tru = null; }
        if (Array.isArray(b.cap_cho)) b.cap_cho = b.cap_cho.filter(k => k !== "tb:" + idStr);
        if (b.dieu_dong_tu && b.dieu_dong_tu.loai === "tb" && String(b.dieu_dong_tu.id) === idStr) b.dieu_dong_tu = null;
        if (String(b.xe_keo_id) === idStr) { b.xe_keo_id = null; if (b.che_do_xuong === "keo_den") b.che_do_xuong = "tai_cho"; }
        if (String(b.cho_xuong_id) === idStr) b.cho_xuong_id = null;
        if (String(b.cap_xuong_id) === idStr) b.cap_xuong_id = null;
        if (String(b.di_kem_xuong) === idStr) b.di_kem_xuong = null;
        if (b.nguoi_bom_tu && b.nguoi_bom_tu.loai === "tb" && String(b.nguoi_bom_tu.id) === idStr) b.nguoi_bom_tu = null;
      });
      (st.nguoi || []).forEach(n => { if (Array.isArray(n.viec_cs)) n.viec_cs = n.viec_cs.filter(vc => !(["binh", "hong_vt", "tru"].includes(vc.loai) && String(vc.id) === idStr)); });
      st.viec_giao = (st.viec_giao || []).filter(g => !(g.loai_xe === "tb" && String(g.xe_id) === idStr));
      xoaMoc(k => xeHoTroCuaNguoi(k) === +id || k === 250000 + +id);
    } else if (loai === "kho") {
      st.kho = (st.kho || []).filter(k => String(k.id) !== idStr);
      (st.thiet_bi || []).forEach(t => { if (String(t.kho) === idStr) t.kho = null; });
      xoaMoc(k => k >= 300000 && Math.floor((k - 300000) / 20) === +id);
    }
    const mucXoa = loai === "cuu_nan" ? "nan_nhan" : loai === "chay_them" ? "chay" : loai === "xe" ? "bom" : loai;
    const thietBiBiMat = (st.viec_giao || []).filter(g => g.loai_viec === "van_hanh_tb" &&
      ((loai === "tb" && String(g.viec_id) === idStr)
        || (loai === "nguoi" && g.loai_xe === "cs" && String(g.xe_id) === idStr)
        || (g.muc_loai === mucXoa && (loai === "chay" ? String(g.muc_id) === "0" : String(g.muc_id) === idStr))));
    if (thietBiBiMat.length) {
      const mat = new Set(thietBiBiMat.map(g => String(g.id)));
      st.viec_giao = st.viec_giao.filter(g => !mat.has(String(g.id)));
    }
    if (mucXoa) (st.thiet_bi || []).forEach(t => {
      if (t.muc_loai_tb_le !== mucXoa || String(t.muc_tb_le) !== (loai === "chay" ? "0" : idStr)) return;
      delete t.muc_tb_le;
      delete t.muc_loai_tb_le;
    });
    donThuTu();
    if (!giuChonNeuKhac) st.chon = null;
    return { giuChonNeuKhac, thongBao, xoaThanhCong };
  }

  // JOB-SUA-10: Kiểm tra toàn vẹn — trả về danh sách mọi tham chiếu mồ côi trong trạng thái S
  function kiemMoCoi(st) {
    if (!st) return [];
    const loi = [];
    const xeIds = new Set((st.xe || []).map(x => String(x.id)));
    const tbIds = new Set((st.thiet_bi || []).map(t => String(t.id)));
    const ngIds = new Set((st.nguoi || []).map(n => String(n.id)));
    const cnIds = new Set((st.cuu_nan || []).map(c => String(c.id)));
    const vcIds = new Set((st.vat_can || []).map(v => String(v.id)));
    const cdIds = new Set((st.cau_dao || []).map(c => String(c.id)));
    const cgMap = new Map((st.cong || []).map(c => [String(c.id), c]));
    const khoIds = new Set((st.kho || []).map(k => String(k.id)));
    const raoIds = new Set((st.rao || []).map(r => String(r.id)));
    const thuyenIds = new Set((st.thuyen || []).map(th => String(th.id)));
    const ctIds = new Set((st.chay_them || []).map(c => String(c.id)));
    const cvIds = new Set((st.chay_vung || []).map(v => String(v.id)));
    const dbIds = new Set((st.duong_bang || []).map(b => String(b.id)));
    if (st.chay && st.chay.thuyen_id != null && !thuyenIds.has(String(st.chay.thuyen_id))) loi.push(`chay: thiếu thuyen ${st.chay.thuyen_id}`);
    (st.chay_them || []).forEach(c => { if (c.thuyen_id != null && !thuyenIds.has(String(c.thuyen_id))) loi.push(`chay_them#${c.id}: thiếu thuyen ${c.thuyen_id}`); });
    const tuIds = new Set((st.tuyen || []).map(t => String(t.id)));
    const vgIds = new Set((st.viec_giao || []).map(g => String(g.id)));
    (st.viec_giao || []).forEach(g => {
      if (g.loai_xe === "xe" && !xeIds.has(String(g.xe_id))) loi.push(`viec_giao#${g.id}: thiếu xe ${g.xe_id}`);
      if (g.loai_xe === "tb" && !tbIds.has(String(g.xe_id))) loi.push(`viec_giao#${g.id}: thiếu tb ${g.xe_id}`);
      if (g.loai_viec === "van_hanh_tb") {
        if (!tbIds.has(String(g.viec_id))) loi.push(`viec_giao#${g.id}: thiếu thiết bị ${g.viec_id}`);
        if (g.loai_xe === "cs" && !(st.nguoi || []).some(n => String(n.id) === String(g.xe_id))) loi.push(`viec_giao#${g.id}: thiếu tổ cơ sở ${g.xe_id}`);
      }
      if (g.loai_viec === "chay" && ((String(g.viec_id) === "0" && !st.chay) || (String(g.viec_id) !== "0" && !ctIds.has(String(g.viec_id))))) loi.push(`viec_giao#${g.id}: thiếu đám cháy ${g.viec_id}`);
      if (g.loai_viec === "chay_vung" && !cvIds.has(String(g.viec_id))) loi.push(`viec_giao#${g.id}: thiếu cháy vùng ${g.viec_id}`);
      if (g.loai_viec === "duong_bang" && !dbIds.has(String(g.viec_id))) loi.push(`viec_giao#${g.id}: thiếu dải ngăn cháy ${g.viec_id}`);
      if (g.loai_viec === "nan_nhan" && !cnIds.has(String(g.viec_id))) loi.push(`viec_giao#${g.id}: thiếu nạn nhân ${g.viec_id}`);
      if (g.loai_viec === "vat_can" && !vcIds.has(String(g.viec_id))) loi.push(`viec_giao#${g.id}: thiếu vật cản ${g.viec_id}`);
      if (g.loai_viec === "cau_dao" && !cdIds.has(String(g.viec_id))) loi.push(`viec_giao#${g.id}: thiếu cầu dao ${g.viec_id}`);
      if (g.loai_viec === "cong_khoa") { const cg = cgMap.get(String(g.viec_id)); if (!cg || !cg.bi_khoa) loi.push(`viec_giao#${g.id}: thiếu/mở cổng khóa ${g.viec_id}`); }
    });
    (st.tuyen || []).forEach(t => {
      if (!xeIds.has(String(t.xe))) loi.push(`tuyen#${t.id}: thiếu xe ${t.xe}`);
      if (t.viec_chay_id != null) {
        const sV = String(t.viec_chay_id);
        if (sV.startsWith("vung:")) { if (!cvIds.has(sV.slice(5))) loi.push(`tuyen#${t.id}: thiếu cháy vùng ${sV}`); }
        else if ((sV === "0" && !st.chay) || (sV !== "0" && !ctIds.has(sV))) loi.push(`tuyen#${t.id}: thiếu đám cháy ${sV}`);
      }
      if (t.ra_xuong != null && !tbIds.has(String(t.ra_xuong))) loi.push(`tuyen ${t.id}: thiếu xuồng ra_xuong ${t.ra_xuong}`);
    });
    (st.cuu_nan || []).forEach(c => {
      if (c.xe != null && !xeIds.has(String(c.xe))) loi.push(`cuu_nan#${c.id}: thiếu xe ${c.xe}`);
      if (c.tb_cuu != null && !tbIds.has(String(c.tb_cuu))) loi.push(`cuu_nan#${c.id}: thiếu tb_cuu ${c.tb_cuu}`);
    });
    (st.vat_can || []).forEach(v => {
      if (v.xu_ly != null && v.xu_ly !== "") {
        const s = String(v.xu_ly);
        if (s.startsWith("tb:") ? !tbIds.has(s.slice(3)) : !xeIds.has(s)) loi.push(`vat_can#${v.id}: thiếu xu_ly ${s}`);
      }
    });
    (st.cong || []).forEach(c => {
      if (c.xu_ly != null && c.xu_ly !== "") {
        const s = String(c.xu_ly);
        if (!c.bi_khoa || (s.startsWith("tb:") ? !tbIds.has(s.slice(3)) : !xeIds.has(s))) loi.push(`cong#${c.id}: xu_ly mồ côi ${s}`);
      }
    });
    (st.xe || []).forEach(x => {
      if (x.cong != null && !cgMap.has(String(x.cong))) loi.push(`xe#${x.id}: thiếu cổng ${x.cong}`);
      if (x.tru_id != null && !tbIds.has(String(x.tru_id))) loi.push(`xe#${x.id}: thiếu trụ ${x.tru_id}`);
      if (x.thuoc_xe != null && !xeIds.has(String(x.thuoc_xe))) loi.push(`xe#${x.id}: thiếu thuoc_xe ${x.thuoc_xe}`);
      const ng = String(x.nguon || "");
      if ((ng.startsWith("bon:") || ng.startsWith("tram:")) && !tbIds.has(ng.slice(ng.indexOf(":") + 1))) loi.push(`xe#${x.id}: thiếu nguồn ${ng}`);
      else if (/^\d+$/.test(ng) && !xeIds.has(ng)) loi.push(`xe#${x.id}: thiếu xe tiếp ${ng}`);
      if (Array.isArray(x.thu_tu)) x.thu_tu.forEach(gid => { if (!vgIds.has(String(gid))) loi.push(`xe#${x.id}.thu_tu: thiếu viec_giao ${gid}`); });
    });
    (st.thiet_bi || []).forEach(t => {
      if (t.xe != null && !xeIds.has(String(t.xe)) && !tbIds.has(String(t.xe))) loi.push(`tb#${t.id}: thiếu xe ${t.xe}`);
      if (t.kho != null && !khoIds.has(String(t.kho))) loi.push(`tb#${t.id}: thiếu kho ${t.kho}`);
      if (t.cong != null && !cgMap.has(String(t.cong))) loi.push(`tb#${t.id}: thiếu cổng ${t.cong}`);
      if (t.tru_id != null && !tbIds.has(String(t.tru_id))) loi.push(`tb#${t.id}: thiếu trụ ${t.tru_id}`);
      if (t.bom_kt_id != null && !xeIds.has(String(t.bom_kt_id))) loi.push(`tb#${t.id}: thiếu bom_kt_id ${t.bom_kt_id}`);
      if (t.xe_cap_id != null && !xeIds.has(String(t.xe_cap_id))) loi.push(`tb#${t.id}: thiếu xe_cap_id ${t.xe_cap_id}`);
      if (Array.isArray(t.cap_cho)) t.cap_cho.forEach(k => {
        const s = String(k);
        if (s.startsWith("xe:") && !xeIds.has(s.slice(3))) loi.push(`tb#${t.id}.cap_cho: thiếu ${s}`);
        if (s.startsWith("tb:") && !tbIds.has(s.slice(3))) loi.push(`tb#${t.id}.cap_cho: thiếu ${s}`);
      });
      if (t.dieu_dong_tu && t.dieu_dong_tu.id != null) {
        const dd = t.dieu_dong_tu;
        if (dd.loai === "xe" && !xeIds.has(String(dd.id))) loi.push(`tb#${t.id}.dieu_dong_tu: thiếu xe ${dd.id}`);
        if (dd.loai === "tb" && !tbIds.has(String(dd.id))) loi.push(`tb#${t.id}.dieu_dong_tu: thiếu tb ${dd.id}`);
      }
      if (t.xe_keo_id != null && !tbIds.has(String(t.xe_keo_id))) loi.push(`tb#${t.id}: thiếu xe_keo_id ${t.xe_keo_id}`);
      if (t.cho_xuong_id != null && !tbIds.has(String(t.cho_xuong_id))) loi.push(`tb#${t.id}: thiếu cho_xuong_id ${t.cho_xuong_id}`);
      if (t.cap_xuong_id != null && !tbIds.has(String(t.cap_xuong_id))) loi.push(`tb#${t.id}: thiếu cap_xuong_id ${t.cap_xuong_id}`);
      if (t.di_kem_xuong != null && !tbIds.has(String(t.di_kem_xuong))) loi.push(`tb#${t.id}: thiếu di_kem_xuong ${t.di_kem_xuong}`);
      if (t.nguoi_bom_tu && t.nguoi_bom_tu.id != null) {
        const nb = t.nguoi_bom_tu;
        if (nb.loai === "xe" && !xeIds.has(String(nb.id))) loi.push(`tb#${t.id}.nguoi_bom_tu: thiếu xe ${nb.id}`);
        if (nb.loai === "tb" && !tbIds.has(String(nb.id))) loi.push(`tb#${t.id}.nguoi_bom_tu: thiếu tb ${nb.id}`);
      }
    });
    (st.nguoi || []).forEach(n => {
      if (n.xe != null && !xeIds.has(String(n.xe))) loi.push(`nguoi#${n.id}: thiếu xe ${n.xe}`);
      if (Array.isArray(n.viec_cs)) n.viec_cs.forEach((vc, idx) => {
        if (["binh", "hong_vt", "tru"].includes(vc.loai) && !tbIds.has(String(vc.id))) loi.push(`nguoi#${n.id}.viec_cs[${idx}]: thiếu tb ${vc.id}`);
        if (vc.loai === "cau_dao" && !cdIds.has(String(vc.id))) loi.push(`nguoi#${n.id}.viec_cs[${idx}]: thiếu cau_dao ${vc.id}`);
        if (vc.loai === "nan_nhan" && !cnIds.has(String(vc.id))) loi.push(`nguoi#${n.id}.viec_cs[${idx}]: thiếu cuu_nan ${vc.id}`);
        if (vc.loai === "chay" && ((String(vc.id) === "0" && !st.chay) || (String(vc.id) !== "0" && !ctIds.has(String(vc.id))))) loi.push(`nguoi#${n.id}.viec_cs[${idx}]: thiếu chay ${vc.id}`);
      });
    });
    ["moc_vi_tri", "vi_tri_nguoi"].forEach(khoa => {
      Object.keys(st[khoa] || {}).forEach(k => {
        const n = +k; if (!isFinite(n)) return;
        if (n < 100000 && !xeIds.has(String(Math.floor(n / 100)))) loi.push(`${khoa}[${k}]: thiếu xe`);
        else if (n >= 100000 && n < 200000 && !ngIds.has(String(n - 100000)) && !ngIds.has(String(Math.floor((n - 100000) / 10)))) loi.push(`${khoa}[${k}]: thiếu nguoi`);
        else if (xeHoTroCuaNguoi(n) != null) {
          if (!tbIds.has(String(xeHoTroCuaNguoi(n)))) loi.push(`${khoa}[${k}]: thiếu xe hỗ trợ`);
        }
        else if (n >= 250000 && n < 300000 && !tbIds.has(String(n - 250000))) loi.push(`${khoa}[${k}]: thiếu nhân sự tb`);
        else if (n >= 300000 && !khoIds.has(String(Math.floor((n - 300000) / 20)))) loi.push(`${khoa}[${k}]: thiếu kho`);
      });
    });
    if (st.chon) {
      const { loai, id } = st.chon, sid = String(id);
      if (loai === "xe" && !xeIds.has(sid)) loi.push(`S.chon: thiếu xe ${sid}`);
      if (loai === "tb" && !tbIds.has(sid)) loi.push(`S.chon: thiếu tb ${sid}`);
      if (loai === "cau_dao" && !cdIds.has(sid)) loi.push(`S.chon: thiếu cau_dao ${sid}`);
      if (loai === "vat_can" && !vcIds.has(sid)) loi.push(`S.chon: thiếu vat_can ${sid}`);
      if (loai === "cuu_nan" && !cnIds.has(sid)) loi.push(`S.chon: thiếu cuu_nan ${sid}`);
      if (loai === "cong" && !cgMap.has(sid)) loi.push(`S.chon: thiếu cong ${sid}`);
      if (loai === "rao" && !raoIds.has(sid)) loi.push(`S.chon: thiếu rao ${sid}`);
      if (loai === "kho" && !khoIds.has(sid)) loi.push(`S.chon: thiếu kho ${sid}`);
      if (loai === "nguoi" && !ngIds.has(sid)) loi.push(`S.chon: thiếu nguoi ${sid}`);
      if (loai === "tuyen" && !tuIds.has(sid)) loi.push(`S.chon: thiếu tuyen ${sid}`);
      if (loai === "chay" && !st.chay) loi.push(`S.chon: thiếu chay`);
      if (loai === "chay_them" && !ctIds.has(sid)) loi.push(`S.chon: thiếu chay_them ${sid}`);
      if (loai === "viec_giao" && !vgIds.has(sid)) loi.push(`S.chon: thiếu viec_giao ${sid}`);
    }
    return loi;
  }

  function idNguoiXeHoTro(id, so) {
    return so < 20 ? 200000 + id * 20 + so : 1000000000 + id * 128 + so;
  }
  function xeHoTroCuaNguoi(id) {
    if (id >= 1000000000) return Math.floor((id - 1000000000) / 128);
    return id >= 200000 && id < 250000 ? Math.floor((id - 200000) / 20) : null;
  }

  const API = { kc, daiDuong, huongGoc, diemTrenDuong, thoiGianUrfuD77, heSoKip, tocDoRaiVoiB, danhSachKip, keHoachKip, trangThaiNguoi, viTriXe, tiLeQuangEm, goiCanh, kheQuanhXe, hangChoXe, chongChongNguoi, dangDiBo, nguoiTrongKhungXe, dayNguoiRaKhoiKhungXe, sapXepThuTuViec, raViecTheoGiao, xoaMonTrongTrangThai, kiemMoCoi, idNguoiXeHoTro, xeHoTroCuaNguoi };
  if (typeof module !== "undefined") module.exports = API; else g.NpcTinh = API;
})(typeof window !== "undefined" ? window : globalThis);
