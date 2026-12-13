// Kiểm bộ tính bằng node: node kiem_tinh_toan.js
// So với các ví dụ và bảng trong sách (đã đối chiếu trang), sai lệch cho phép ghi ở từng ca.
const fs = require("fs");
const T = require("./tinh_toan.js");
const src = fs.readFileSync(__dirname + "/du_lieu.js", "utf8").replace(/^window\.THONG_SO = /, "").replace(/;\s*$/, "");
const D = JSON.parse(src);
let hong = 0;
function gan(ten, thuc, mong, sai) {
  const ok = Math.abs(thuc - mong) <= sai;
  if (!ok) hong++;
  console.log((ok ? "ĐẠT " : "HỎNG") + " | " + ten + " | ra " + thuc.toFixed(3) + ", mong " + mong + " ±" + sai);
}
const lang = c => D.lang.find(l => l.d === c);
const voi = m => D.voi.find(v => v.ma === m);

// 1. Lưu lượng lăng đúng bảng tại 30/40/60 m (Bảng 77).
gan("Lăng 13 mm ở 40 m", T.luuLuongLang(lang(13), 40).Q, 3.7, 0.001);
gan("Lăng 19 mm ở 60 m", T.luuLuongLang(lang(19), 60).Q, 9.0, 0.001);
gan("Bán kính tia 19 mm ở 40 m", T.banKinhTia(lang(19), 40).R, 21, 0.001);
// 2. Số cuộn: ví dụ sách tr.95: L = 200 m -> n = 1,2·200/20 = 12.
gan("Số cuộn cho 200 m", T.soCuon(200, 1.2), 12, 0);
// 3. Tổn thất 1 cuộn ở lưu lượng tối đa (Bảng 86, tr.95): 66 mm, 17,1 l/s -> 10,2 m; 51 mm, 10,2 l/s -> 15,6 m.
gan("Tổn thất 1 cuộn A66 ở 17,1 l/s", voi("A66").S * 17.1 ** 2, 10.2, 0.1);
gan("Tổn thất 1 cuộn B51 ở 10,2 l/s", voi("B51").S * 10.2 ** 2, 15.6, 0.05);
// 4. Giải tuyến khép kín: kết quả phải thỏa phương trình cân bằng áp.
const r = T.giaiTuyen({ Hb: 100, dz: 0, Hr: 0, n: 3, S: voi("B51").S, lang: lang(13) });
gan("Cân bằng áp tuyến 3 cuộn B, lăng 13", r.H_lang + r.ton_that, 100, 0.01);
gan("Q khớp lăng ở H tìm được", r.Q, T.luuLuongLang(lang(13), r.H_lang).Q, 1e-9);
// 5. Cháy lan: v = 1 m/phút, t = 10 -> 5 m; t = 15 -> 10 m; lăng ở phút 12, đến phút 16 -> 5 + 2 + 0,5·4 = 9 m.
gan("Quãng cháy t=10", T.quangChay(1, 10, null, null, 0.5), 5, 1e-9);
gan("Quãng cháy t=15", T.quangChay(1, 15, null, null, 0.5), 10, 1e-9);
gan("Quãng cháy có lăng ở phút 12, t=16", T.quangChay(1, 16, 12, null, 0.5), 9, 1e-9);
// 6. Diện tích dập: L = 10, tròn, h = 5 -> π·5·15.
gan("Diện tích dập tròn L=10 h=5", T.dienTichDap(10, 360, 5), Math.PI * 75, 1e-9);
// 7. Áp bơm cần: tuyến 3 cuộn B, lăng 13 ở 40 m: 3·0,15·3,7² + 40 = 46,16 m.
gan("Áp bơm cần 3 cuộn B, lăng 13 ở 40 m", T.apBomCan({ n: 3, S: 0.15, dz: 0, Hr: 0, H_lang: 40, lang: lang(13) }).Hb, 3 * 0.15 * 3.7 ** 2 + 40, 1e-9);
// 8. Chạc ba: 1 nhánh giống hệt tuyến thẳng khi đường chính 0 cuộn.
const cb1 = T.giaiChacBa({ Hb: 100, n_c: 0, S_c: 0.035, nhanh: [{ n: 3, S: 0.15, lang: lang(13) }] });
gan("Chạc ba 1 nhánh, chính 0 cuộn = tuyến thẳng", cb1.Q, r.Q, 1e-6);
// 2 nhánh giống nhau: cân bằng áp toàn tuyến, và mỗi nhánh nhận nửa lưu lượng.
const cb2 = T.giaiChacBa({ Hb: 100, n_c: 5, S_c: 0.035, nhanh: [{ n: 2, S: 0.15, lang: lang(13) }, { n: 2, S: 0.15, lang: lang(13) }] });
gan("Chạc ba 2 nhánh: cân bằng áp", cb2.Hc + cb2.ton_that_chinh, 100, 0.01);
gan("Chạc ba 2 nhánh: nhánh = nửa tổng", cb2.nhanh[0].Q, cb2.Q / 2, 1e-6);
const cbc = T.apBomCanChacBa({ n_c: 5, S_c: 0.035, H_lang: 40, nhanh: [{ n: 2, S: 0.15, lang: lang(13) }, { n: 2, S: 0.15, lang: lang(13) }] });
gan("Áp bơm cần chạc ba 2 lăng 13 ở 40 m", cbc.Hb, 5 * 0.035 * 7.4 ** 2 + 2 * 0.15 * 3.7 ** 2 + 40, 0.01);
// 9. Truyền nước, so Bảng 91 (tr.101): 2 lăng B 13 mm (~7 l/s), 1 đường chính, bơm 100 m, vào bơm 10 m:
//    sách 53 cuộn Ø66 và 120 cuộn Ø77; ở bơm 50 m: 23 cuộn Ø66, 53 cuộn Ø77. Bảng làm tròn nên cho sai ±3 cuộn.
gan("Tiếp sức Ø66, bơm 100 m", T.cuLyTiepSuc({ Hb: 100, H_vao: 10, S: 0.035, Q: 7 }).N, 53, 3);
gan("Tiếp sức Ø77, bơm 100 m", T.cuLyTiepSuc({ Hb: 100, H_vao: 10, S: 0.015, Q: 7 }).N, 120, 3);
gan("Tiếp sức Ø66, bơm 50 m", T.cuLyTiepSuc({ Hb: 50, H_vao: 10, S: 0.035, Q: 7 }).N, 23, 3);
gan("Tiếp sức Ø77, bơm 50 m", T.cuLyTiepSuc({ Hb: 50, H_vao: 10, S: 0.015, Q: 7 }).N, 53, 3);
// Số xe: tổng 1000 m, xe đầu cách lửa 100 m, giữa 2 xe 400 m: [(1200−100)/400] + 1 = 3 + 1 = 4.
gan("Số xe tiếp sức", T.soXeTiepSuc({ L_tong: 1000, L_dau: 100, L_giua: 400 }), 4, 0);
// Con thoi: 5 km, 40 km/h -> 7,5 phút; nạp 5000 l ở 1000 l/phút -> 5 phút; 2 lăng 3,7 l/s -> xả 11,26 phút; [(15+5)/11,26]+1 = 2+1 = 3.
gan("Số xe chở nước con thoi", T.soXeChoNuoc({ L_km: 5, V_kmh: 40, V_tec: 5000, Q_nap_lpm: 1000, Q_lang_ls: 7.4 }).N, 3, 0);
// 10. Mô phỏng có truyền nước: xe B 2000 l phun 5 l/s, trụ cấp vào B 5 l/s từ phút 0 -> không bao giờ hết nước.
const mp = T.moPhong({ chay: { v: 1, I: 0.1, goc: 360 }, hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: "B", tec_l: 2000 }], tuyen: [{ xe: "B", Q: 5, n: 0, V_cuon: 0, t_phun: 0, toi_lua: () => true }],
  cap: [{ tu: null, den: "B", Q: 5, t_bat: 0 }] }, 30, 0.5);
gan("Có trụ cấp đủ: xe không hết nước (1 = đúng)", mp.hetNuoc.B == null ? 1 : 0, 1, 0);
// Xe A 3000 l truyền 5 l/s cho B: B được thêm 3000 l -> tổng 5000 l / 5 l/s = 16,7 phút -> hết khoảng phút 17.
const mp2 = T.moPhong({ chay: { v: 1, I: 0.1, goc: 360 }, hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: "A", tec_l: 3000 }, { id: "B", tec_l: 2000 }], tuyen: [{ xe: "B", Q: 5, n: 0, V_cuon: 0, t_phun: 0, toi_lua: () => true }],
  cap: [{ tu: "A", den: "B", Q: 5, t_bat: 0 }] }, 30, 0.5);
gan("Xe A tiếp xe B: B hết nước khoảng phút 17", mp2.hetNuoc.B, 17, 0.5);
// 10b. Nhiều điểm cháy: 2 đám giống hệt nhau, mỗi đám 1 lăng 5 l/s phun tới -> nước cần gấp đôi 1 đám, khống chế cùng lúc như 1 đám.
const mot = T.moPhong({ chay: { v: 1, I: 0.1, goc: 360 }, hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: "A", tec_l: 1e6 }], tuyen: [{ xe: "A", Q: 5, n: 0, V_cuon: 0, t_phun: 3, toi_lua: () => true }] }, 30, 0.5);
const hai = T.moPhong({ dam: [{ v: 1, I: 0.1, goc: 360 }, { v: 1, I: 0.1, goc: 360 }], hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: "A", tec_l: 1e6 }], tuyen: [{ xe: "A", Q: 5, n: 0, V_cuon: 0, t_phun: 3, toi_lua: () => true, dam: 0 }, { xe: "A", Q: 5, n: 0, V_cuon: 0, t_phun: 3, toi_lua: () => true, dam: 1 }] }, 30, 0.5);
gan("2 đám: nước cần phút 3 = 2 × 1 đám", hai.buoc[6].Qcan, 2 * mot.buoc[6].Qcan, 1e-9);
gan("2 đám mỗi đám 1 lăng: khống chế cùng phút với 1 đám", hai.tKC, mot.tKC, 0);
// Cả 2 lăng dồn vào đám 0 -> đám 1 không bao giờ khống chế -> khống chế chung = null; đám 0 khống chế sớm hơn hoặc bằng.
const lech = T.moPhong({ dam: [{ v: 1, I: 0.1, goc: 360 }, { v: 1, I: 0.1, goc: 360 }], hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: "A", tec_l: 1e6 }], tuyen: [{ xe: "A", Q: 5, n: 0, V_cuon: 0, t_phun: 3, toi_lua: () => true, dam: 0 }, { xe: "A", Q: 5, n: 0, V_cuon: 0, t_phun: 3, toi_lua: () => true, dam: 0 }] }, 30, 0.5);
gan("Dồn hết lăng vào 1 đám: chưa khống chế chung (1 = đúng)", lech.tKC == null ? 1 : 0, 1, 0);
gan("Dồn hết lăng vào 1 đám: đám đó khống chế không muộn hơn", lech.tKCK[0] <= mot.tKC ? 1 : 0, 1, 0);
// 11. Xe tới đâu: đường lớn (residential, ước 5 m) chạy ngang, rẽ vào kiệt rộng 2,6 m (OSM width) dài ~100 m, lửa ở cuối kiệt.
const P = (y, x) => ({ lat: 16.46 + y * 1e-4, lon: 107.59 + x * 1e-4 });
const ways = [
  { id: 1, tags: { highway: "residential" }, nodes: [1, 2, 3], geometry: [P(0, 0), P(0, 5), P(0, 10)] },
  { id: 2, tags: { highway: "service", name: "Kiệt 27", width: "2.6" }, nodes: [2, 4, 5], geometry: [P(0, 5), P(4.5, 5), P(9, 5)] },
];
const g = T.doThiDuong(ways, D.duong);
const kiet = g.canh.find(c => c.way === 2).br;
gan("Bề rộng kiệt lấy từ OSM width", kiet.w, 2.6, 1e-9);
const chuan = D.hang.duong_xe_cc_toi_thieu.gia_tri, le = D.hang.le_hai_ben.gia_tri;
const fvr = D.xe.find(x => x.ma === "hh_isuzu_fvr_5"), nqr = D.xe.find(x => x.ma === "hh_isuzu_nqr");
gan("FVR (2,485 m) không lọt kiệt 2,6 m (0 = khong)", T.xeQua(kiet, fvr.rong_mm / 1000, chuan, le) === "khong" ? 0 : 1, 0, 0);
gan("NQR (2,0 m) lọt kiệt 2,6 m nhưng chật (1 = chat)", T.xeQua(kiet, nqr.rong_mm / 1000, chuan, le) === "chat" ? 1 : 0, 1, 0);
const lua = [16.46 + 9.2e-4, 107.59 + 5e-4];
const rFvr = T.xeToiDau({ g, tu: [16.46, 107.59], lua, rong_xe_m: fvr.rong_mm / 1000, w_chuan: chuan, le, cho_chat: true });
gan("FVR đỗ ở đầu kiệt (nút 2)", Number(rFvr.do), 2, 0);
gan("FVR kéo vòi ~ dài kiệt + 2 m (≈ 102 m)", rFvr.L_voi, T.kc([16.46, 107.595], [16.46 + 9e-4, 107.595]) + T.kc(g.nut[5], lua), 0.5);
const rNqr = T.xeToiDau({ g, tu: [16.46, 107.59], lua, rong_xe_m: nqr.rong_mm / 1000, w_chuan: chuan, le, cho_chat: true });
gan("NQR vào tận cuối kiệt (nút 5)", Number(rNqr.do), 5, 0);
const rNqr2 = T.xeToiDau({ g, tu: [16.46, 107.59], lua, rong_xe_m: nqr.rong_mm / 1000, w_chuan: chuan, le, cho_chat: false });
gan("Không cho đi đường chật: NQR cũng đỗ đầu kiệt", Number(rNqr2.do), 2, 0);
const rCach = T.xeToiDau({ g, tu: [16.46, 107.59], lua, rong_xe_m: nqr.rong_mm / 1000, w_chuan: chuan, le, cho_chat: true, cach_lua: 15 });
// đường chia khúc ≤ 10 m nên xe đỗ được giữa đoạn: cách lửa trong khoảng 15–25 m
gan("Đỗ cách lửa ≥ 15 m: NQR dừng cách lửa 15–25 m", T.kc(rCach.vi_tri, lua), 20, 5);
// Xe chắn: NQR đã đỗ cuối kiệt (rộng 2,6 m < 6 m) -> NQR thứ hai không vượt qua được, dừng ngay sau xe đầu (8–20 m).
const rChan = T.xeToiDau({ g, tu: [16.46, 107.59], lua, rong_xe_m: nqr.rong_mm / 1000, w_chuan: chuan, le, cho_chat: true, chan: [rNqr.vi_tri], w_tranh: 6 });
gan("Xe thứ 2 bị xe đỗ trong kiệt chắn: dừng sau xe đầu 8–20 m", T.kc(rChan.vi_tri, rNqr.vi_tri), 14, 6);
// Đường xe từ điểm xuất phát tới cổng: trên đường lớn từ nút 1 tới nút 3 = 2 × 5e-4 độ kinh ≈ 107 m.
const dx = T.duongXe({ g, tu: g.nut[1], den: g.nut[3], rong_xe_m: 2.5, w_chuan: chuan, le, cho_chat: true });
gan("Đường xe nút 1 -> nút 3", dx.L, T.kc(g.nut[1], g.nut[3]), 0.5);
const gTay = T.doThiDuong(ways, D.duong, { 2: 3.6 });
const rTay = T.xeToiDau({ g: gTay, tu: [16.46, 107.59], lua, rong_xe_m: fvr.rong_mm / 1000, w_chuan: chuan, le, cho_chat: false });
gan("Đo tay kiệt 3,6 m: FVR vào tận cuối", Number(rTay.do), 5, 0);
// 30/11/2026: phạt chỗ đỗ (vd gần trụ nước) và cấm chỗ đỗ (chắn cổng)
const rPhat = T.xeToiDau({ g, tu: [16.46, 107.59], lua, rong_xe_m: nqr.rong_mm / 1000, w_chuan: chuan, le, cho_chat: true, phat: p => T.kc(p, g.nut[2]) });
gan("Phạt theo khoảng cách tới nút 2 (trụ): NQR đỗ ở nút 2", Number(rPhat.do), 2, 0);
gan("L_voi không cộng phần phạt", rPhat.L_voi, rFvr.L_voi, 0.5);
const rCam = T.xeToiDau({ g, tu: [16.46, 107.59], lua, rong_xe_m: nqr.rong_mm / 1000, w_chuan: chuan, le, cho_chat: true, cam: p => T.kc(p, g.nut[5]) < 1 });
gan("Cấm nút 5: NQR không đỗ ở nút 5", Number(rCam.do) === 5 ? 1 : 0, 0, 0);
// khong_dap: tuyến nước phun vào đám xăng dầu không dập
const paKD = { hang: { h_t: 5, he_so_10_phut: 0.5 }, chay: { v: 1, I: 0.1, goc: 360 }, xe: [{ id: 1, tec_l: 1e9 }],
  tuyen: [{ xe: 1, Q: 50, n: 0, V_cuon: 0, t_phun: 1, toi_lua: () => true, khong_dap: true }] };
const mKD = T.moPhong(paKD, 10, 0.5);
gan("Nước vào xăng dầu (khong_dap): không khống chế", mKD.tKC == null ? 0 : 1, 0, 0);
paKD.tuyen[0].khong_dap = false;
gan("Cùng tuyến nhưng dập được: khống chế", T.moPhong(paKD, 10, 0.5).tKC != null ? 1 : 0, 1, 0);
// U2: 2 đám cháy, 2 xe, tu_chuyen_dam=true -> mỗi lăng chuyển tối đa 1 lần, KHÔNG nhảy ngược lại đám cũ sau khi đám đích đã khống chế
const paU2 = {
  tu_chuyen_dam: true,
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  chay: { v: 1, I: 0.1, goc: 360 },
  dam: [
    { v: 0.6, I: 0.1, goc: 360, t_truoc: 2 },
    { v: 1.0, I: 0.15, goc: 360, t_truoc: 6 },
  ],
  xe: [{ id: 1, tec_l: 1e9 }, { id: 2, tec_l: 1e9 }],
  tuyen: [
    { dam: 0, xe: 1, Q: 10, n: 0, V_cuon: 0, t_phun: 1, toi_lua: () => true },
    { dam: 1, xe: 2, Q: 4, n: 0, V_cuon: 0, t_phun: 2, toi_lua: () => true },
  ],
};
const mU2 = T.moPhong(paU2, 15, 0.5);
const soLanChuyen = [0, 0];
const damTruoc = [null, null];
mU2.buoc.forEach(bu => {
  bu.dangPhun.forEach((dp, i) => {
    if (!dp.phun) return;
    if (damTruoc[i] != null && damTruoc[i] !== dp.dam) soLanChuyen[i]++;
    damTruoc[i] = dp.dam;
  });
});
gan("U2: 2 đám, 2 xe -> lăng 1 chuyển tối đa 1 lần (không nhảy qua lại)", soLanChuyen[0] <= 1 ? 1 : 0, 1, 0);
gan("U2: 2 đám, 2 xe -> lăng 2 chuyển tối đa 1 lần", soLanChuyen[1] <= 1 ? 1 : 0, 1, 0);
// V3: Không có sự kiện chuyển lăng nào trỏ tới đám cháy đã khống chế trước đó (tKCK[dam] < t_chuyen)
let chuyenSangDaKC = 0;
const damPrevV3 = [null, null];
mU2.buoc.forEach(bu => {
  bu.dangPhun.forEach((dp, i) => {
    if (!dp.phun) return;
    if (damPrevV3[i] != null && damPrevV3[i] !== dp.dam) {
      const tKCDich = mU2.tKCK[dp.dam];
      if (tKCDich != null && tKCDich < bu.t - 1e-6) chuyenSangDaKC++;
    }
    damPrevV3[i] = dp.dam;
  });
});
gan("V3: không có sự kiện chuyển lăng nào sang đám đã khống chế (0 = đúng)", chuyenSangDaKC, 0, 0);

// JOB-SUA-20: Tác dụng 6 nhóm thiết bị (bình bột/CO2, đệm hơi, thang 3 khúc, quạt hút khói, bơm nổi, dây cảnh giới)
const tbKeys = ["quat_hut_khoi", "binh_bot", "binh_co2", "may_bom_noi", "day_canh_gioi", "dem_hoi", "thang_3"];
gan("JOB-SUA-20: TAC_DUNG_TB có đủ 7 mã thiết bị & thông số nguồn", tbKeys.every(k => T.TAC_DUNG_TB && T.TAC_DUNG_TB[k] && T.TAC_DUNG_TB[k].nguon) ? 1 : 0, 1, 0);
const mBinh = T.moPhong({
  chay: { v: 0.6, I: 0.1, goc: 360 },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [], tuyen: [],
  binh: [{ dam: 0, t_bat: 0.2, t_het: 0.45, L_max: 2.5, dien_ok: true }],
}, 10, 0.1);
gan("JOB-SUA-20: Bình bột dập đám cháy nhỏ trước khi xe tới (tKC <= 0,5 phút)", (mBinh.tKC != null && mBinh.tKC <= 0.5) ? 1 : 0, 1, 0);
const cnThuong = T.tinhHieuQuaCuuNanTB({ t0: 1.0, dDi: 60, dVe: 40, vDi: 2.5, vVe: 1.2, tSoCuu: 0.05 });
const cnDem = T.tinhHieuQuaCuuNanTB({ t0: 1.0, dDi: 60, dVe: 40, vDi: 2.5, vVe: 2.0, tSoCuu: 0.05, nhayDem: true, tDemSanSang: 1.0 });
gan("JOB-SUA-20: Đệm hơi (nhảy đệm) rút ngắn thời gian cứu nạn trên cao rõ rệt", cnDem.t3 < cnThuong.t3 ? 1 : 0, 1, 0);
const cnThangQuat = T.tinhHieuQuaCuuNanTB({ t0: 1.0, dDi: 60, dVe: 40, vDi: 2.5, vVe: 1.2, tSoCuu: 0.05, coThang: true, coQuat: true });
gan("JOB-SUA-20: Thang 3 khúc + quạt hút khói rút ngắn thời gian tiếp cận nạn nhân", cnThangQuat.t1 < cnThuong.t1 ? 1 : 0, 1, 0);
// 0417j: mốc dập tắt — có pa.t_dap_tat thì sau mốc Qphun = 0, nước téc không giảm, không còn "hết nước"
const paDT = (them) => Object.assign({ chay: { v: 1, I: 0.1, goc: 360 }, hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: "A", tec_l: 6000 }], tuyen: [{ xe: "A", Q: 5, n: 0, V_cuon: 0, t_phun: 3, toi_lua: () => true }] }, them || {});
const goc0 = T.moPhong(paDT(), 40, 0.5);
const tDT0 = goc0.tKC + 2;
const coDT = T.moPhong(paDT({ t_dap_tat: tDT0 }), 40, 0.5);
const sauDT = coDT.buoc.filter(b => b.t >= tDT0 - 1e-9);
gan("0417j: không mốc dập tắt -> kết quả cũ vẫn hết nước (1 = đúng)", goc0.hetNuoc.A != null ? 1 : 0, 1, 0);
gan("0417j: có pa.t_dap_tat -> sau mốc Qphun = 0", sauDT.every(b => b.Qphun === 0) ? 1 : 0, 1, 0);
gan("0417j: có pa.t_dap_tat -> nước téc không giảm sau mốc", sauDT.every(b => b.nuoc.A === sauDT[0].nuoc.A) ? 1 : 0, 1, 0);
gan("0417j: có pa.t_dap_tat -> không còn hết nước", coDT.hetNuoc.A == null ? 1 : 0, 1, 0);
gan("0417j: trước mốc dập tắt kết quả giữ nguyên (tKC)", coDT.tKC, goc0.tKC, 0);
const coDT2 = T.moPhong(paDT({ t_dap_tat_sau_kc: 2 }), 40, 0.5);
gan("0417j: t_dap_tat_sau_kc = 2 cho cùng kết quả với t_dap_tat = tKC + 2", coDT2.buoc.every((b, i) => b.Qphun === coDT.buoc[i].Qphun && b.nuoc.A === coDT.buoc[i].nuoc.A) ? 1 : 0, 1, 0);
// Nhiều đám: lăng đám 0 tắt lúc tKCK[0] + 2, lăng đám 1 (phun muộn) vẫn phun tới khi đám 1 tắt
const haiDT = T.moPhong({ dam: [{ v: 1, I: 0.1, goc: 360 }, { v: 1, I: 0.1, goc: 360 }], hang: { h_t: 5, he_so_10_phut: 0.5 }, t_dap_tat_sau_kc: 2,
  xe: [{ id: "A", tec_l: 1e6 }, { id: "B", tec_l: 1e6 }], tuyen: [{ xe: "A", Q: 5, n: 0, V_cuon: 0, t_phun: 3, toi_lua: () => true, dam: 0 }, { xe: "B", Q: 10, n: 0, V_cuon: 0, t_phun: 8, toi_lua: () => true, dam: 1 }] }, 40, 0.5);
const tTat0 = haiDT.tKCK[0] + 2, tTat1 = haiDT.tKCK[1] + 2;
const bGiua = haiDT.buoc.find(b => b.t >= Math.max(tTat0, 8) - 1e-9 && b.t < tTat1 - 1e-9); // sau khi lăng đám 1 bắt đầu phun (phút 8)
gan("0417j: 2 đám -> đám 0 tắt trước đám 1 (1 = đúng)", tTat0 < tTat1 ? 1 : 0, 1, 0);
gan("0417j: 2 đám -> lăng đám 0 thôi phun khi đám 0 tắt, lăng đám 1 vẫn phun", bGiua && !bGiua.dangPhun[0].phun && bGiua.dangPhun[1].phun ? 1 : 0, 1, 0);
gan("0417j: 2 đám -> tTatTuyen lăng 0 = tKCK[0] + 2", haiDT.tTatTuyen[0], tTat0, 1e-9);
// 0417j: xe bồn nối trụ — x.t_nguon_ngoai: trước phút đó dùng nước téc, từ phút đó vô hạn; không truyền thì như cũ (vô hạn từ phút 0)
const paBon = (tNN) => ({ chay: { v: 1, I: 0.1, goc: 360 }, hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: "A", tec_l: 0, nguon_ngoai: false }, { id: "B", tec_l: 1000, nguon_ngoai: true, t_nguon_ngoai: tNN }],
  tuyen: [{ xe: "A", Q: 5, n: 0, V_cuon: 0, t_phun: 1, toi_lua: () => true }], cap: [{ tu: "B", den: "A", Q: 5, t_bat: 1, n: 0, V_cuon: 0 }] });
const bonCu = T.moPhong(paBon(undefined), 20, 0.5), bonMoi = T.moPhong(paBon(10), 20, 0.5);
gan("0417j: không truyền t_nguon_ngoai -> xe bồn vô hạn từ phút 0 (như cũ)", bonCu.buoc[0].nuoc.B === Infinity ? 1 : 0, 1, 0);
gan("0417j: t_nguon_ngoai = 10 -> phút 5 bồn còn nước hữu hạn", isFinite(bonMoi.buoc.find(b => b.t >= 5).nuoc.B) ? 1 : 0, 1, 0);
gan("0417j: t_nguon_ngoai = 10 -> từ phút 10 bồn vô hạn", bonMoi.buoc.filter(b => b.t >= 10).every(b => b.nuoc.B === Infinity) ? 1 : 0, 1, 0);
// 0419b (JOB-SUA-22 Đợt 2): Xuồng cứu nạn ST-450, Ca nô ST-660, Xuồng hơi SeaBright 430P
const xKeys = ["xuong_cuu_nan", "ca_no", "xuong_hoi"];
gan("0419b: XUONG_THONG_SO có đủ 3 mẫu xuồng và trích nguồn CSV", xKeys.every(k => T.XUONG_THONG_SO && T.XUONG_THONG_SO[k] && T.XUONG_THONG_SO[k].nguon_csv) ? 1 : 0, 1, 0);
gan("0419b: ST-450 dài 4,50 m, chở 10 người", T.XUONG_THONG_SO.xuong_cuu_nan.dai_m === 4.5 && T.XUONG_THONG_SO.xuong_cuu_nan.suc_cho === 10 ? 1 : 0, 1, 0);
gan("0419b: ST-660 dài 6,60 m, 23 kn (~42,6 km/h)", T.XUONG_THONG_SO.ca_no.dai_m === 6.6 && T.XUONG_THONG_SO.ca_no.v_max_kn === 23 ? 1 : 0, 1, 0);
gan("0419b: SeaBright 430P dài 4,40 m, chở 8 người", T.XUONG_THONG_SO.xuong_hoi.dai_m === 4.4 && T.XUONG_THONG_SO.xuong_hoi.suc_cho === 8 ? 1 : 0, 1, 0);
gan("0419b: Tốc độ cứu nạn ST-660 = 50% v_max (m/s)", T.tocDoXuongMs("ca_no"), (42.6 * 0.5) / 3.6, 0.01);
gan("0419b: Tốc độ cứu nạn ST-450 = 50% v_max (m/s)", T.tocDoXuongMs("xuong_cuu_nan"), (27.8 * 0.5) / 3.6, 0.01);
// 0419c (JOB-SUA-22 Đợt 3): Cứu nạn dưới nước — thứ tự Với-Ném-Chèo-Bơi, trôi dòng chảy, bù dòng, cảnh báo M4 (USCG + UK DEFRA)
gan("0419c: Gợi ý cách cứu 3 m -> voi_sao (1 = đúng)", T.goiYCachCuuNuoc({ kc_bo_m: 3, co_xuong: true }) === "voi_sao" ? 1 : 0, 1, 0);
gan("0419c: Gợi ý cách cứu 10 m -> nem_phao (1 = đúng)", T.goiYCachCuuNuoc({ kc_bo_m: 10, co_xuong: true }) === "nem_phao" ? 1 : 0, 1, 0);
gan("0419c: Gợi ý cách cứu 30 m có xuồng -> cheo_xuong (1 = đúng)", T.goiYCachCuuNuoc({ kc_bo_m: 30, co_xuong: true }) === "cheo_xuong" ? 1 : 0, 1, 0);
gan("0419c: Gợi ý cách cứu 30 m không xuồng -> boi_ra (1 = đúng)", T.goiYCachCuuNuoc({ kc_bo_m: 30, co_xuong: false }) === "boi_ra" ? 1 : 0, 1, 0);
const p0Troi = [16.465, 107.590];
const pSau2 = T.viTriTroi(p0Troi, 2, { v_ms: 0.5, huong: 90 });
gan("0419c: Nạn nhân trôi 2 phút ở v=0,5 m/s -> dịch 60 m theo dòng", T.kc(p0Troi, pSau2), 60, 0.5);
const bd = T.tinhBuDong({ tu: [16.464, 107.590], nn0: p0Troi, tBatDau: 0, vPhuongTienMs: 4.0, dongChay: { v_ms: 1.0, huong: 90 } });
gan("0419c: Bù dòng xuồng đón nạn nhân trôi về hướng Đông (p_cham ở Đông hơn nn0)", bd.p_cham[1] > p0Troi[1] && bd.dt_phut > 0 ? 1 : 0, 1, 0);
const cbNuoc = T.canhBaoAnToanNuoc({ nhiet_do_c: 12, v_dong_ms: 1.5, sau_m: 1.5 });
gan("0419c: Cảnh báo M4 — nước 12°C hạ thân nhiệt mức cao & DEFRA HR=3,0 cực nguy hiểm", (cbNuoc.haThanNhiet.muc === "cao" && cbNuoc.loiNuoc.muc === "cuc_nguy" && Math.abs(cbNuoc.loiNuoc.hr - 3.0) < 0.01) ? 1 : 0, 1, 0);
// 0419d (JOB-SUA-22 Đợt 3b): Cháy thuyền 3 cỡ, cường độ phun giả định, cảnh báo cháy lan thuyền neo sát nhau
gan("0419d: CHAY_THUYEN_CO có đủ 3 cỡ (ghe_nho, thuyen_may, thuyen_khach)", ["ghe_nho", "thuyen_may", "thuyen_khach"].every(k => T.CHAY_THUYEN_CO && T.CHAY_THUYEN_CO[k] && T.CHAY_THUYEN_CO[k].img_chay) ? 1 : 0, 1, 0);
gan("0419d: D.co_so có loại cháy thuyền chay_thuyen (I=0,15 giả định)", D.co_so.some(c => c.ma === "chay_thuyen" && Math.abs(c.I - 0.15) < 1e-6 && c.gia_dinh) ? 1 : 0, 1, 0);
const cbLan1 = T.canhBaoChayLanThuyen({ kc_bo_m: 8, kc_thuyen_gan_m: 10 });
const cbLan0 = T.canhBaoChayLanThuyen({ kc_bo_m: 50, kc_thuyen_gan_m: 40 });
gan("0419d: Thuyền neo sát bờ (8 m) & gần thuyền khác (10 m) -> có 2 cảnh báo cháy lan", cbLan1.co_nguy_co && cbLan1.canh.length === 2 ? 1 : 0, 1, 0);
gan("0419d: Thuyền giữa sông (50 m) cách xa thuyền khác (40 m) -> không cảnh báo cháy lan", !cbLan0.co_nguy_co && cbLan0.canh.length === 0 ? 1 : 0, 1, 0);
// 0419f (JOB-SUA-23): Cháy lan THẬT giữa các thuyền neo đậu (3 thuyền cách 5 m xuôi gió -> lan lần lượt; làm mát chặn lan; thuyền xa không lan; moPhong t_bat_dau)
const pTh = dx => [16.4695, 107.5845 + dx / (111320 * Math.cos(16.4695 * Math.PI / 180))];
const th3 = [
  { id: 1, ten: "Thuyền 1", co: "thuyen_khach", lat: pTh(0)[0], lng: pTh(0)[1], dang_chay: true, t_bat_chay: 0, dang_lam_mat: false },
  { id: 2, ten: "Thuyền 2", co: "thuyen_khach", lat: pTh(5)[0], lng: pTh(5)[1], dang_chay: false, dang_lam_mat: false },
  { id: 3, ten: "Thuyền 3", co: "thuyen_khach", lat: pTh(10)[0], lng: pTh(10)[1], dang_chay: false, dang_lam_mat: false },
];
const lanXuoi = T.tinhChayLanThuyen({ thuyen: th3, huong_gio: 90 }); // gió thổi về hướng Đông (từ Thuyền 1 -> 2 -> 3)
const lanNguoc = T.tinhChayLanThuyen({ thuyen: th3, huong_gio: 270 }); // gió thổi ngược về Tây
gan("0419f: 3 thuyền cách 5 m xuôi gió -> lan lần lượt 1 -> 2 -> 3 (t1=0 < t2 < t3)", (lanXuoi.t_chay[1] === 0 && lanXuoi.t_chay[2] > 0 && lanXuoi.t_chay[2] < lanXuoi.t_chay[3] && isFinite(lanXuoi.t_chay[3])) ? 1 : 0, 1, 0);
gan("0419f: Xuôi gió lan nhanh hơn ngược gió (t2_xuoi < t2_nguoc)", lanXuoi.t_chay[2] < lanNguoc.t_chay[2] ? 1 : 0, 1, 0);
const thMat = th3.map(q => Object.assign({}, q, { dang_lam_mat: q.id === 2 }));
const lanMat = T.tinhChayLanThuyen({ thuyen: thMat, huong_gio: 90 });
gan("0419f: Có lăng làm mát Thuyền 2 -> chặn lan sang Thuyền 2 (t2 = Infinity)", !isFinite(lanMat.t_chay[2]) ? 1 : 0, 1, 0);
const thXa = [th3[0], { id: 4, ten: "Thuyền xa", co: "thuyen_khach", lat: pTh(25)[0], lng: pTh(25)[1], dang_chay: false, dang_lam_mat: false }];
const lanXa = T.tinhChayLanThuyen({ thuyen: thXa, huong_gio: 90 });
gan("0419f: Thuyền cách xa 25 m (> 15 m) -> không cháy lan", !isFinite(lanXa.t_chay[4]) ? 1 : 0, 1, 0);
const mpLan = T.moPhong({
  chay: { v: 0.6, I: 0.15, goc: 360 },
  dam: [
    { v: 0.6, I: 0.15, goc: 360, t_truoc: 1, t_bat_dau: 0 },
    { v: 0.6, I: 0.15, goc: 360, t_truoc: 0, t_bat_dau: 4 },
  ],
  hang: { h_t: 5, he_so_10_phut: 0.5 }, xe: [], tuyen: [],
}, 10, 0.5);
const bTruocLan = mpLan.buoc.find(b => Math.abs(b.t - 2) < 0.01);
const bSauLan = mpLan.buoc.find(b => Math.abs(b.t - 6) < 0.01);
gan("0419f: moPhong t_bat_dau=4 -> trước phút 4 đám 2 chưa cháy (Qcan=0), sau phút 4 Qcan tăng thêm", (bTruocLan.dam[1].Qcan === 0 && bSauLan.dam[1].Qcan > 0) ? 1 : 0, 1, 0);
// 0419w: Vòi nổi kéo từ xe trên bờ ra xuồng (VOI_XUONG_HANG & tinhVoiRaXuong)
gan("0419w: VOI_XUONG_HANG đủ hằng số & nguồn", (T.VOI_XUONG_HANG && T.VOI_XUONG_HANG.kc_phao_m === 3.5 && T.VOI_XUONG_HANG.he_so_chung_dong === 1.15 && T.VOI_XUONG_HANG.v_keo_voi_nuoc_ms === 2.0 && T.VOI_XUONG_HANG.t_kep_phao_phut === 0.5 && !!T.VOI_XUONG_HANG.nguon) ? 1 : 0, 1, 0);
const vxTinh = T.tinhVoiRaXuong({ L_bo_m: 30, L_nuoc_m: 40, v_dong_ms: 0 });
gan("0419w: Nước tĩnh (L_bo=30, L_nuoc=40) -> L_nuoc_thuc=40, L_tong=70", (vxTinh.L_nuoc_thuc_m === 40 && vxTinh.L_tong_m === 70) ? 1 : 0, 1, 0);
gan("0419w: Nước tĩnh (L_nuoc=40) -> so_phao=11, t_keo_nuoc_phut=0,83", (vxTinh.so_phao === 11 && Math.abs(vxTinh.t_keo_nuoc_phut - 0.83) < 1e-6) ? 1 : 0, 1, 0);
const vxDong = T.tinhVoiRaXuong({ L_bo_m: 30, L_nuoc_m: 40, v_dong_ms: 1.0 });
gan("0419w: Sông có dòng chảy (+15%) -> L_nuoc_thuc=46, L_tong=76", (vxDong.L_nuoc_thuc_m === 46 && vxDong.L_tong_m === 76) ? 1 : 0, 1, 0);
gan("0419w: Sông có dòng chảy -> so_phao=13, t_keo_nuoc_phut=0,88 & có cảnh báo phản lực", (vxDong.so_phao === 13 && Math.abs(vxDong.t_keo_nuoc_phut - 0.88) < 1e-6 && /phản lực/i.test(vxDong.canh_bao_phan_luc)) ? 1 : 0, 1, 0);
const vxRong = T.tinhVoiRaXuong({ L_bo_m: "", L_nuoc_m: null, v_dong_ms: undefined });
gan("0419w: Guard null/rỗng -> L_tong=0, so_phao=0, t_keo_nuoc_phut=0", (vxRong.L_tong_m === 0 && vxRong.so_phao === 0 && vxRong.t_keo_nuoc_phut === 0) ? 1 : 0, 1, 0);
// 0422a (Đợt 1): Core tính toán Cháy vùng / Cháy rừng
const lat0 = 16.4695, lng0 = 107.5845, cos0 = Math.cos(lat0 * Math.PI / 180);
const pXY = (x, y) => [lat0 + y / 111320, lng0 + x / (111320 * cos0)];
const vuong100 = [pXY(0, 0), pXY(100, 0), pXY(100, 100), pXY(0, 100)];
gan("0422a: CHAY_VUNG_LOAI đủ 4 kiểu cháy vùng & nguồn", ["rung_duoi_tan_cham", "rung_duoi_tan_nhanh", "rung_tan", "bai_rong"].every(k => T.CHAY_VUNG_LOAI[k] && T.CHAY_VUNG_LOAI[k].nguon) ? 1 : 0, 1, 0);
const dtVuong = T.dienTichChuViVung(vuong100);
gan("0422a: Hình vuông 100×100 m -> S=10.000 m²", dtVuong.S, 10000, 20);
gan("0422a: Hình vuông 100×100 m -> P=400 m", dtVuong.P, 400, 1);
const kcTrong = T.kcDenMepVung(pXY(50, 50), vuong100);
const kcNgoai = T.kcDenMepVung(pXY(120, 50), vuong100);
gan("0422a: Điểm trong vùng -> trong=true, d=0", (kcTrong.trong && kcTrong.d === 0) ? 1 : 0, 1, 0);
gan("0422a: Điểm cách mép Đông 20 m -> trong=false, d=20 m", kcNgoai.d, 20, 0.5);
const mrLang = T.moRongVungChay({ diem: vuong100, L_m: 10, huong_gio: 90, v_gio_ms: 0 });
const mrGio = T.moRongVungChay({ diem: vuong100, L_m: 10, huong_gio: 90, v_gio_ms: 5 });
const xMaxLang = Math.max(...mrLang.diem.map(p => (p[1] - lng0) * 111320 * cos0));
const xMinLang = Math.min(...mrLang.diem.map(p => (p[1] - lng0) * 111320 * cos0));
const xMaxGio = Math.max(...mrGio.diem.map(p => (p[1] - lng0) * 111320 * cos0));
const xMinGio = Math.min(...mrGio.diem.map(p => (p[1] - lng0) * 111320 * cos0));
gan("0422a: Gió lặng (0 m/s) lan đều Đông/Tây như nhau", Math.abs((xMaxLang - 100) - (0 - xMinLang)) < 0.2 ? 1 : 0, 1, 0);
gan("0422a: Gió Đông 5 m/s -> mặt xuôi gió (Đông) lan xa hơn mặt ngược gió (Tây)", (xMaxGio - 100) > (0 - xMinGio) * 2 ? 1 : 0, 1, 0);
const bangDu = [{ diem: [pXY(105, -20), pXY(105, 120)], rong_m: 10 }];
const bangHep = [{ diem: [pXY(105, -20), pXY(105, 120)], rong_m: 4 }];
const mrChan = T.moRongVungChay({ diem: vuong100, L_m: 20, huong_gio: 90, v_gio_ms: 5, duong_bang: bangDu, bang_min_m: 8 });
const mrKhongChan = T.moRongVungChay({ diem: vuong100, L_m: 20, huong_gio: 90, v_gio_ms: 5, duong_bang: bangHep, bang_min_m: 8 });
gan("0422a: Đường băng rộng 10 m (>= 8 m) chặn cạnh Đông -> P_chan > 0 & P_chay < P", (mrChan.P_chan > 0 && mrChan.P_chay < mrChan.P) ? 1 : 0, 1, 0);
gan("0422a: Đường băng hẹp 4 m (< 8 m) không chặn được -> P_chan = 0", mrKhongChan.P_chan, 0, 0);
const tvTan = T.tinhChayVung({ diem: vuong100, loai: "rung_tan", L_m: 0 });
gan("0422a: Cháy tán rừng (P=400, h_t=10, I=1,0) -> St=4000, Q_can=4000, can_gian_tiep=true", (Math.abs(tvTan.St - 4000) < 20 && tvTan.can_gian_tiep) ? 1 : 0, 1, 0);
const pLangMep = pXY(112, 50); // cách mép Đông 12 m (tầm lăng 18 m -> tới mép!)
const mpVung = T.moPhong({
  chay: { kieu: "vung", diem: vuong100, v: 0.4, I: 0.10, h_t: 5, huong_gio: 90, v_gio_ms: 2 },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: 1, tec_l: 100000, bom_lps: 400, nguon_ngoai: true }],
  tuyen: [{ xe: 1, Q: 300, n: 2, V_cuon: 40, t_phun: 1, toi_lua: (_L, dm) => T.kcDenMepVung(pLangMep, dm.diem_vung).d <= 18 }],
}, 10, 0.5);
gan("0422a: moPhong kieu='vung' -> lăng bắn tới mép đa giác khống chế được đám cháy (tKC=1)", mpVung.tKC, 1, 0.01);
// 0422j: Lăng đang phun & tổ người dập rừng chặn cạnh vùng cháy (hết nước thì thôi chặn)
const mrChanLang = T.moRongVungChay({ diem: vuong100, L_m: 15, huong_gio: 90, v_gio_ms: 3, diem_chan: [{ p: pXY(108, 0), r_m: 15 }, { p: pXY(108, 100), r_m: 15 }] });
gan("0422j: Đầu lăng đứng mép Đông chặn được cạnh Đông -> P_chan > 0 & P_chay < P", (mrChanLang.P_chan > 0 && mrChanLang.P_chay < mrChanLang.P) ? 1 : 0, 1, 0);
const mpChanHetNuoc = T.moPhong({
  chay: { kieu: "vung", diem: vuong100, v: 2.0, I: 0.15, h_t: 5, huong_gio: 90, v_gio_ms: 3, to_dap: [{ p: pXY(0, 0), r_m: 12, t_bat: 2 }] },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: 1, tec_l: 600, bom_lps: 10, nguon_ngoai: false }], // téc nhỏ 600 L -> hết nước ở phút 2 (5 l/s * 120s)
  tuyen: [{ xe: 1, Q: 5, n: 1, V_cuon: 0, t_phun: 1, dau: pXY(105, 0), r_chan_m: 15, toi_lua: () => true }],
}, 6, 0.5);
const bCoNuoc = mpChanHetNuoc.buoc.find(b => Math.abs(b.t - 1.5) < 0.01);
const bHetNuoc = mpChanHetNuoc.buoc.find(b => Math.abs(b.t - 4.0) < 0.01);
gan("0422j: Phút 1,5 xe còn nước -> lăng chặn cạnh vùng cháy (P_chan > 0)", bCoNuoc.dam[0].P_chan > 0 ? 1 : 0, 1, 0);
gan("0422j: Phút 4 tổ người dập rừng vào từ phút 2 vẫn giữ chặn cạnh Tây (P_chan > 0)", bHetNuoc.dam[0].P_chan > 0 ? 1 : 0, 1, 0);
// 0422k: Chia nhỏ cạnh dài & bo góc lửa -> 1 đầu lăng đặt giữa cạnh Đông 100 m (xa 2 góc) vẫn chặn đúng đoạn giữa cạnh!
const mrGiuaCanh = T.moRongVungChay({ diem: vuong100, L_m: 12, huong_gio: 90, v_gio_ms: 3, diem_chan: [{ p: pXY(105, 50), r_m: 15 }] });
gan("0422k: Mở rộng đa giác tự chia nhỏ cạnh (> 4 đỉnh) & bo góc mượt", mrGiuaCanh.diem.length > 4 ? 1 : 0, 1, 0);
gan("0422k: Đầu lăng đặt giữa cạnh Đông 100 m chặn đúng đoạn giữa (P_chan > 0 & có đỉnh bị chặn)", (mrGiuaCanh.P_chan > 0 && Array.isArray(mrGiuaCanh.bi_chan) && mrGiuaCanh.bi_chan.some(Boolean)) ? 1 : 0, 1, 0);
// 0422v: Chữa cháy vùng dập cục bộ + cơ động cuốn chiếu + đường băng theo t_hieu_luc
const vuong60 = [pXY(0, 0), pXY(60, 0), pXY(60, 60), pXY(0, 60)];
const mpVungCuonChieu = T.moPhong({
  chay: { kieu: "vung", diem: vuong60, v: 0.4, I: 0.12, h_t: 5, huong_gio: 90, v_gio_ms: 1 },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: 1, tec_l: 50000, bom_lps: 40, nguon_ngoai: true }],
  tuyen: [{ xe: 1, Q: 7.4, n: 2, V_cuon: 40, t_phun: 1, dau: pXY(68, 30), r_chan_m: 18, toi_lua: () => true }],
}, 30, 0.5);
const bSauPhun05 = mpVungCuonChieu.buoc.find(b => Math.abs(b.t - 1.5) < 0.01);
const bCuoiCC = mpVungCuonChieu.buoc[mpVungCuonChieu.buoc.length - 1];
const dau0 = bSauPhun05 && bSauPhun05.dangPhun[0] ? bSauPhun05.dangPhun[0].dau_t : null;
const maxKcDi = mpVungCuonChieu.buoc.reduce((mx, b) => {
  const dp = b.dangPhun[0];
  if (dp && dp.dau_t && dau0) return Math.max(mx, T.kc(dau0, dp.dau_t));
  return mx;
}, 0);
const maxSoVT = mpVungCuonChieu.buoc.reduce((mx, b) => Math.max(mx, (b.dangPhun[0] && b.dangPhun[0].so_vi_tri) || 1), 1);
gan("0422v: Cháy vùng 60×60 m, 1 lăng phun ở t=1 -> t=1,5 CHƯA tắt cả vùng (P_chay > 0 & chưa khống chế)", (bSauPhun05.dam[0].P_chay > 20 && (mpVungCuonChieu.tKC == null || mpVungCuonChieu.tKC > 2)) ? 1 : 0, 1, 0);
gan("0422v: Lăng tự cơ động cuốn chiếu sang nhiều vị trí dọc mép lửa (dịch chuyển > 15 m, >= 2 vị trí)", (maxKcDi > 15 && maxSoVT >= 2) ? 1 : 0, 1, 0);
gan("0422v: Sau cơ động cuốn chiếu, tỷ lệ chu vi bị chặn tăng lên gần kín (P_chan tăng rõ)", (bCuoiCC.dam[0].P_chan > bSauPhun05.dam[0].P_chan + 40) ? 1 : 0, 1, 0);
const mpBangTre = T.moPhong({
  chay: { kieu: "vung", diem: vuong60, v: 2.0, I: 0.12, h_t: 5, huong_gio: 90, v_gio_ms: 3, duong_bang: [{ diem: [pXY(66, -20), pXY(66, 80)], rong_m: 10, co_san: false, t_hieu_luc: 5 }] },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [],
  tuyen: [],
}, 8, 0.5);
const bTruocBang = mpBangTre.buoc.find(b => Math.abs(b.t - 3.0) < 0.01);
const bSauBang = mpBangTre.buoc.find(b => Math.abs(b.t - 6.0) < 0.01);
gan("0422v: Đường băng co_san=false (t_hieu_luc=5) -> phút 3 chưa chặn (P_chan=0), phút 6 chặn được (P_chan>0)", (bTruocBang.dam[0].P_chan === 0 && bSauBang.dam[0].P_chan > 0) ? 1 : 0, 1, 0);
const mpThuyenCap = T.moPhong({
  chay: { v: 1.5, I: 0.15, goc: 360, t_truoc: 2, L_max: 3.9 },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [],
  tuyen: [],
}, 30, 1);
const bThuyen30 = mpThuyenCap.buoc[mpThuyenCap.buoc.length - 1];
gan("0422w: Cháy thuyền có L_max=3,9 m -> tới phút 30 bán kính vẫn khóa đúng <= 3,9 m (không nở vô hạn ra nước)", bThuyen30.dam[0].L, 3.9, 1e-6);
// 0423a: Lăng cơ động cuốn chiếu vươn quá chiều dài vòi -> tự động chỉ huy lệnh tạm dừng, nối thêm vòi (không trừ nước téc khi đang nối) rồi phun tiếp
const mpNoiVoi = T.moPhong({
  chay: { kieu: "vung", diem: vuong60, v: 0.3, I: 0.12, h_t: 5, huong_gio: 90, v_gio_ms: 1 },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: 1, tec_l: 40000, bom_lps: 40, nguon_ngoai: false }],
  tuyen: [{ xe: 1, Q: 7.4, n: 2, n_cuon: 2, V_cuon: 40, t_phun: 1, goc_voi: pXY(95, 30), dau: pXY(68, 30), he_so_tuyen: 1.2, chieu_dai_cuon: 20, r_chan_m: 18, toi_lua: () => true }],
}, 25, 0.5);
const coSkNoi = Array.isArray(mpNoiVoi.su_kien_noi_voi) && mpNoiVoi.su_kien_noi_voi.length >= 1;
const skDau = coSkNoi ? mpNoiVoi.su_kien_noi_voi[0] : null;
const idxDangNoi = skDau ? mpNoiVoi.buoc.findIndex(b => b.dangPhun[0] && b.dangPhun[0].dang_noi_voi === true) : -1;
const bDangNoi = idxDangNoi >= 0 ? mpNoiVoi.buoc[idxDangNoi] : null;
const bSauNoi = idxDangNoi >= 0 ? mpNoiVoi.buoc.slice(idxDangNoi + 1).find(b => b.dangPhun[0] && !b.dangPhun[0].dang_noi_voi && b.dangPhun[0].phun) : null;
gan("0423a: Lăng cuốn chiếu vươn xa quá 2 cuộn -> kích hoạt su_kien_noi_voi, tạm dừng phun (dang_noi_voi=true, phun=false) rồi tăng n_cuon_t và phun tiếp",
  (coSkNoi && bDangNoi && !bDangNoi.dangPhun[0].phun && bDangNoi.dangPhun[0].n_cuon_t > 2 && bSauNoi && bSauNoi.dangPhun[0].n_cuon_t >= bDangNoi.dangPhun[0].n_cuon_t) ? 1 : 0, 1, 0);
const bKeSauDangNoi = (idxDangNoi >= 0 && idxDangNoi + 1 < mpNoiVoi.buoc.length) ? mpNoiVoi.buoc[idxDangNoi + 1] : null;
const nuocKhongTru = !!(bDangNoi && bKeSauDangNoi && Math.abs(bKeSauDangNoi.nuoc[1] - bDangNoi.nuoc[1]) < 1e-6);
gan("0423a: Nước téc xe không bị trừ trong bước đang tạm dừng nối thêm vòi", nuocKhongTru ? 1 : 0, 1, 0);
// 0423c: Chuyển mũi sang đám cháy khác (tu_chuyen_dam) có di chuyển mượt + nối thêm vòi + không trừ nước khi chuyển
const mpChuyenXa = T.moPhong({
  tu_chuyen_dam: true,
  dam: [
    { v: 0.3, I: 0.1, goc: 360, tam: pXY(0, 0), t_truoc: 2 },
    { v: 0.3, I: 0.1, goc: 360, tam: pXY(65, 0), t_truoc: 2 },
  ],
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: 1, tec_l: 30000, bom_lps: 40, nguon_ngoai: false }],
  tuyen: [{
    xe: 1, Q: 7.4, n: 2, n_cuon: 2, V_cuon: 40, t_phun: 1,
    goc_voi: pXY(-25, 0), dau: pXY(-10, 0),
    he_so_tuyen: 1.2, chieu_dai_cuon: 20, r_chan_m: 15,
    dam: 0,
    toi_lua_k: (k, Lc, dm, pos) => {
      const tamK = k === 0 ? pXY(0, 0) : pXY(65, 0);
      return pos ? (T.kc(pos, tamK) - Lc <= 15) : true;
    },
    toi_lua: () => true,
  }],
}, 25, 0.5);
const skCDXa = Array.isArray(mpChuyenXa.su_kien_chuyen_dam) ? mpChuyenXa.su_kien_chuyen_dam[0] : null;
const idxDangCD = mpChuyenXa.buoc.findIndex(b => b.dangPhun[0] && b.dangPhun[0].dang_chuyen_dam === true);
const bDangCD = idxDangCD >= 0 ? mpChuyenXa.buoc[idxDangCD] : null;
const bKeSauCD = (idxDangCD >= 0 && idxDangCD + 1 < mpChuyenXa.buoc.length) ? mpChuyenXa.buoc[idxDangCD + 1] : null;
const coBuocGiuaCD = !!(skCDXa && mpChuyenXa.buoc.some(b => {
  const dp = b.dangPhun[0];
  return dp && dp.dang_chuyen_dam && dp.dau_t && T.kc(dp.dau_t, skCDXa.p_tu) > 1 && T.kc(dp.dau_t, skCDXa.p_den) > 1;
}));
const bSauCDPhun = idxDangCD >= 0 ? mpChuyenXa.buoc.slice(idxDangCD + 1).find(b => b.dangPhun[0] && b.dangPhun[0].dam === 1 && !b.dangPhun[0].dang_chuyen_dam && b.dangPhun[0].phun) : null;
const nuocKhongTruCD = !!(bDangCD && bKeSauCD && Math.abs(bKeSauCD.nuoc[1] - bDangCD.nuoc[1]) < 1e-6);
gan("0423c: 2 đám cách 65 m -> chuyển mũi phát sinh su_kien_chuyen_dam (+cuộn), ngưng phun không trừ nước, nội suy mượt dau_t rồi phun dập đám 2",
  (skCDXa && skCDXa.them_cuon >= 1 && bDangCD && !bDangCD.dangPhun[0].phun && nuocKhongTruCD && coBuocGiuaCD && bSauCDPhun && bSauCDPhun.dangPhun[0].n_cuon_t > 2 && mpChuyenXa.tKCK[1] != null) ? 1 : 0, 1, 0);
const mpChuyenGan = T.moPhong({
  tu_chuyen_dam: true,
  dam: [
    { v: 0.3, I: 0.1, goc: 360, tam: pXY(0, 0), t_truoc: 2 },
    { v: 0.3, I: 0.1, goc: 360, tam: pXY(8, 0), t_truoc: 2 },
  ],
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: 1, tec_l: 30000, bom_lps: 40, nguon_ngoai: false }],
  tuyen: [{
    xe: 1, Q: 7.4, n: 2, n_cuon: 2, V_cuon: 40, t_phun: 1,
    goc_voi: pXY(-25, 0), dau: pXY(-4, 0),
    he_so_tuyen: 1.2, chieu_dai_cuon: 20, r_chan_m: 15,
    dam: 0,
    toi_lua_k: (k, Lc, dm, pos) => {
      const tamK = k === 0 ? pXY(0, 0) : pXY(8, 0);
      return pos ? (T.kc(pos, tamK) - Lc <= 15) : true;
    },
    toi_lua: () => true,
  }],
}, 20, 0.5);
const skCDGan = Array.isArray(mpChuyenGan.su_kien_chuyen_dam) ? mpChuyenGan.su_kien_chuyen_dam[0] : null;
const bCuoiGan = mpChuyenGan.buoc[mpChuyenGan.buoc.length - 1];
gan("0423c: 2 đám ở gần trong tầm phun (<= 12 m) -> chỉ quay lăng, không nối thêm cuộn (them_cuon=0, n_cuon_t=2)",
  (skCDGan && skCDGan.them_cuon === 0 && skCDGan.chi_quay_lang === true && bCuoiGan.dangPhun[0].n_cuon_t === 2 && mpChuyenGan.su_kien_noi_voi.length === 0 && mpChuyenGan.tKCK[1] != null) ? 1 : 0, 1, 0);
// 0423d: Phân loại kiểu chuyển mũi chuẩn nghiệp vụ PCCC (thu_hoi_trien_khai khi đổi hướng > 45°, mo_rong khi cùng hướng <= 45° tiến về trước)
const mpChuyenNguoc = T.moPhong({
  tu_chuyen_dam: true,
  dam: [
    { v: 0.3, I: 0.1, goc: 360, tam: pXY(35, 0), t_truoc: 2 },
    { v: 0.3, I: 0.1, goc: 360, tam: pXY(-40, 0), t_truoc: 2 },
  ],
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: 1, tec_l: 30000, bom_lps: 40, nguon_ngoai: false }],
  tuyen: [{
    xe: 1, Q: 7.4, n: 2, n_cuon: 2, V_cuon: 40, t_phun: 1,
    goc_voi: pXY(0, 0), dau: pXY(25, 0),
    he_so_tuyen: 1.2, chieu_dai_cuon: 20, r_chan_m: 15,
    dam: 0,
    toi_lua_k: (k, Lc, dm, pos) => {
      const tamK = k === 0 ? pXY(35, 0) : pXY(-40, 0);
      return pos ? (T.kc(pos, tamK) - Lc <= 15) : true;
    },
    toi_lua: () => true,
  }],
}, 25, 0.5);
const skCDNguoc = Array.isArray(mpChuyenNguoc.su_kien_chuyen_dam) ? mpChuyenNguoc.su_kien_chuyen_dam[0] : null;
const idxPhaThu = mpChuyenNguoc.buoc.findIndex(b => b.dangPhun[0] && b.dangPhun[0].dang_chuyen_dam && b.dangPhun[0].pha_chuyen === "thu_hoi");
const idxPhaTrien = mpChuyenNguoc.buoc.findIndex(b => b.dangPhun[0] && b.dangPhun[0].dang_chuyen_dam && b.dangPhun[0].pha_chuyen === "trien_khai");
gan("0423d: 2 đám 2 hướng khác nhau (Đông & Tây, > 45°) -> kieu_chuyen='thu_hoi_trien_khai', có đủ pha 'thu_hoi' rồi 'trien_khai'",
  (skCDNguoc && skCDNguoc.kieu_chuyen === "thu_hoi_trien_khai" && idxPhaThu >= 0 && idxPhaTrien > idxPhaThu && mpChuyenNguoc.tKCK[1] != null) ? 1 : 0, 1, 0);
gan("0423d: 2 đám cùng 1 hướng tiến thẳng (<= 45°) -> kieu_chuyen='mo_rong', pha_chuyen='mo_rong'",
  (skCDXa && skCDXa.kieu_chuyen === "mo_rong" && mpChuyenXa.buoc.some(b => b.dangPhun[0] && b.dangPhun[0].dang_chuyen_dam && b.dangPhun[0].pha_chuyen === "mo_rong")) ? 1 : 0, 1, 0);
// 0423s: Dải ngăn cháy chưa mở (co_san=false) chưa giao lực lượng không chặn lửa + cảnh báo khi lửa chạm/vượt dải chưa mở xong
const mpBangChuaGiao = T.moPhong({
  chay: { kieu: "vung", diem: vuong60, v: 2.0, I: 0.12, h_t: 5, huong_gio: 90, v_gio_ms: 3, duong_bang: [{ id: 901, diem: [pXY(66, -20), pXY(66, 80)], rong_m: 10, co_san: false }] },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [],
  tuyen: [],
}, 8, 0.5);
const khongChanSuot = mpBangChuaGiao.buoc.every(b => b.dam[0].P_chan === 0);
const cbChuaGiao = Array.isArray(mpBangChuaGiao.canh_bao_bang) ? mpBangChuaGiao.canh_bao_bang.find(q => q.bang_id === 901) : null;
gan("0423s: Đường băng co_san=false chưa giao lực lượng -> tuyệt đối không chặn lửa (P_chan=0 suốt mô phỏng) & phát canh_bao_bang (chua_giao=true)",
  (khongChanSuot && cbChuaGiao && cbChuaGiao.chua_giao === true && cbChuaGiao.t_cham > 0) ? 1 : 0, 1, 0);
const cbTre = Array.isArray(mpBangTre.canh_bao_bang) ? mpBangTre.canh_bao_bang[0] : null;
gan("0423s: Đường băng co_san=false mở trễ (t_hieu_luc=5) bị lửa tới trước -> phát canh_bao_bang với t_cham < 5 & chua_giao=false",
  (cbTre && cbTre.chua_giao === false && cbTre.t_cham < 5) ? 1 : 0, 1, 0);
const mpBangKip = T.moPhong({
  chay: { kieu: "vung", diem: vuong60, v: 2.0, I: 0.12, h_t: 5, huong_gio: 90, v_gio_ms: 3, duong_bang: [{ id: 902, diem: [pXY(75, -20), pXY(75, 80)], rong_m: 10, co_san: false, t_hieu_luc: 1.0, t_xong: 1.0 }] },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [],
  tuyen: [],
}, 10, 0.5);
const bCuoiKip = mpBangKip.buoc[mpBangKip.buoc.length - 1];
gan("0423s: Đường băng co_san=false mở kịp trước khi lửa tới (t_hieu_luc=1, x=75) -> chặn được lửa (P_chan>0) & không phát canh_bao_bang",
  (bCuoiKip.dam[0].P_chan > 0 && Array.isArray(mpBangKip.canh_bao_bang) && mpBangKip.canh_bao_bang.length === 0) ? 1 : 0, 1, 0);
// 0423t: Xây/đốt đến đâu chặn lửa đến đó (progressive blocking) — mở 50% (y: -20 -> 30) chặn nửa Nam, lửa vẫn vượt nửa Bắc (y: 30 -> 80) và phát canh_bao_bang kèm da_mo_m
const mpBangNua = T.moPhong({
  chay: {
    kieu: "vung",
    diem: vuong60,
    v: 2.0,
    I: 0.12,
    h_t: 5,
    huong_gio: 90,
    v_gio_ms: 3,
    duong_bang: [{
      id: 903,
      kieu: "dot_chan",
      diem: [pXY(66, -20), pXY(66, 80)],
      rong_m: 10,
      co_san: false,
      t_bat_dau: 0,
      t_hieu_luc: 10,
      t_xong: 10,
      chieu_dai_m: 100,
      da_mo_tai: () => 50,
    }],
  },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [],
  tuyen: [],
}, 6, 0.5);
const bGiuaNua = mpBangNua.buoc.find(b => Math.abs(b.t - 5.0) < 0.01);
const cbNua = Array.isArray(mpBangNua.canh_bao_bang) ? mpBangNua.canh_bao_bang.find(q => q.bang_id === 903) : null;
gan("0423t: Dải mở 50% (da_mo_tai=50/100 m) -> đoạn đã mở chặn lửa (P_chan>0), đoạn chưa mở vẫn bị lửa vượt & phát canh_bao_bang có da_mo_m=50",
  (bGiuaNua.dam[0].P_chan > 0 && bGiuaNua.dam[0].P_chay > 0 && cbNua && cbNua.da_mo_m === 50 && cbNua.kieu === "dot_chan" && /đốt chặn/.test(cbNua.thong_bao)) ? 1 : 0, 1, 0);
// 0423u: Cháy vùng nhỏ 25×30 m với 1 lăng phun (tam_phun_m=21, r_dap_m=8.5) -> không tắt đen cả vùng ngay lúc vừa phun (t=1,5 vẫn còn P_chay > 40% P & chưa khống chế), dập dần bằng cuốn chiếu
const vuong25x30 = [pXY(0, 0), pXY(25, 0), pXY(25, 30), pXY(0, 30)];
const mpVungNho = T.moPhong({
  chay: { kieu: "vung", diem: vuong25x30, v: 0.4, I: 0.12, h_t: 5, huong_gio: 90, v_gio_ms: 1 },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: 1, tec_l: 50000, bom_lps: 40, nguon_ngoai: true }],
  tuyen: [{ xe: 1, Q: 7.4, n: 2, V_cuon: 40, t_phun: 1, dau: pXY(33, 15), goc_voi: pXY(55, 15), r_chan_m: 8.5, r_dap_m: 8.5, tam_phun_m: 21, toi_lua: () => true }],
}, 20, 0.5);
const bVungNho15 = mpVungNho.buoc.find(b => Math.abs(b.t - 1.5) < 0.01);
const bVungNhoCuoi = mpVungNho.buoc[mpVungNho.buoc.length - 1];
const maxDiVungNho = mpVungNho.buoc.reduce((mx, b) => (b.dangPhun[0] && b.dangPhun[0].dau_t ? Math.max(mx, T.kc(pXY(33, 15), b.dangPhun[0].dau_t)) : mx), 0);
gan("0423u: Cháy vùng nhỏ 25×30 m vừa phun (t=1,5) KHÔNG tắt cả vùng (P_chay > 40% P & tKC > 2), sau đó lăng cơ động cuốn chiếu mới dập dần",
  (bVungNho15.dam[0].P_chay > bVungNho15.dam[0].P * 0.4 && (mpVungNho.tKC == null || mpVungNho.tKC > 2.5) && maxDiVungNho > 10 && bVungNhoCuoi.dam[0].P_chan > bVungNho15.dam[0].P_chan + 30) ? 1 : 0, 1, 0);
// 0423v: 2 đội mở Dải ngăn cháy từ 2 đầu ([0,30] và [70,100]) -> chặn được lửa ở 2 đầu (P_chan>0), khe giữa [30,70] chưa mở xong vẫn bị lửa chui qua & phát canh_bao_bang
const mpBangHaiDau = T.moPhong({
  chay: {
    kieu: "vung",
    diem: vuong60,
    v: 2.0,
    I: 0.12,
    h_t: 5,
    huong_gio: 90,
    v_gio_ms: 3,
    duong_bang: [{
      id: 904,
      kieu: "bang_trang",
      diem: [pXY(66, -20), pXY(66, 80)],
      rong_m: 10,
      co_san: false,
      t_bat_dau: 0,
      t_hieu_luc: 10,
      t_xong: 10,
      chieu_dai_m: 100,
      doan_da_mo_tai: () => [[0, 30], [70, 100]],
    }],
  },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [],
  tuyen: [],
}, 6, 0.5);
const bHaiDau5 = mpBangHaiDau.buoc.find(b => Math.abs(b.t - 5.0) < 0.01);
const cbHaiDau = Array.isArray(mpBangHaiDau.canh_bao_bang) ? mpBangHaiDau.canh_bao_bang.find(q => q.bang_id === 904) : null;
gan("0423v: 2 đội mở từ 2 đầu ([0,30] & [70,100]) -> chặn lửa ở 2 đầu (P_chan>0), khe giữa [30,70] lửa vẫn qua & phát canh_bao_bang (da_mo_m=60)",
  (bHaiDau5.dam[0].P_chan > 0 && bHaiDau5.dam[0].P_chay > 0 && cbHaiDau && cbHaiDau.da_mo_m === 60) ? 1 : 0, 1, 0);
// JOB-SUA-34: Đổi đội hình giữa chừng — lăng A (7,4 l/s) cắt về lăng B (3,7 l/s) lúc phút 6 (thao tác 0,5' không phun):
// trong [6, 6.5) không phun; sau phút 6,5 lưu lượng giảm 1 nửa -> nước téc giảm chậm hơn rõ rệt so với giữ nguyên lăng A.
const _paGiuA = {
  dam: [{ v: 0.6, I: 0.1, goc: 360 }],
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: 1, tec_l: 4000, nguon_ngoai: false }],
  tuyen: [{ xe: 1, Q: 7.4, n: 2, V_cuon: 60, t_phun: 1, dam: 0, toi_lua: () => true }],
};
const _paCatB = {
  dam: [{ v: 0.6, I: 0.1, goc: 360 }],
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: 1, tec_l: 4000, nguon_ngoai: false }],
  tuyen: [{
    xe: 1, Q: 7.4, n: 2, V_cuon: 60, t_phun: 1, dam: 0, toi_lua: () => true,
    doi_dh: [{ t0: 6.0, t1: 6.5, Q: 3.7, so_lang: 1, dh: "1b", kieu: "cat", cau_ho: "Cắt lăng B!", xe: 1 }]
  }],
};
const _mpGiuA = T.moPhong(_paGiuA, 12, 0.5);
const _mpCatB = T.moPhong(_paCatB, 12, 0.5);
const _bTruoc6 = _mpCatB.buoc.find(b => Math.abs(b.t - 5.5) < 0.01);
const _bDangDoi = _mpCatB.buoc.find(b => Math.abs(b.t - 6.0) < 0.01);
const _bSau7 = _mpCatB.buoc.find(b => Math.abs(b.t - 7.0) < 0.01);
const _bSau9Cat = _mpCatB.buoc.find(b => Math.abs(b.t - 9.0) < 0.01);
const _bSau9Giu = _mpGiuA.buoc.find(b => Math.abs(b.t - 9.0) < 0.01);
const _giamTruoc = _mpCatB.buoc.find(b => Math.abs(b.t - 4.0) < 0.01).nuoc[1] - _mpCatB.buoc.find(b => Math.abs(b.t - 5.0) < 0.01).nuoc[1];
const _giamSau = _mpCatB.buoc.find(b => Math.abs(b.t - 7.0) < 0.01).nuoc[1] - _mpCatB.buoc.find(b => Math.abs(b.t - 8.0) < 0.01).nuoc[1];
gan("JOB-SUA-34: Trước mốc 6' lăng A phun 7,4 l/s", _bTruoc6.Qphun, 7.4, 0.01);
gan("JOB-SUA-34: Đúng khoảng thao tác [6, 6.5) không phun (Qphun=0)", _bDangDoi.Qphun, 0, 0.01);
gan("JOB-SUA-34: Sau mốc 6,5' lăng B phun 3,7 l/s", _bSau7.Qphun, 3.7, 0.01);
gan("JOB-SUA-34: Sau mốc 6' tốc độ tụt nước téc giảm chậm hơn (giamSau < giamTruoc) và còn nhiều nước hơn bản giữ A",
  (_giamSau > 0 && _giamSau < _giamTruoc * 0.6 && _bSau9Cat.nuoc[1] > _bSau9Giu.nuoc[1] + 500) ? 1 : 0, 1, 0);

console.log(hong ? hong + " ca HỎNG" : "Tất cả ĐẠT");
process.exit(hong ? 1 : 0);
