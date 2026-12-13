// Kiểm bộ tính NPC, đội hình xe và gói cảnh bằng node: node app/kiem_npc.js
const fs = require("fs");
const N = require("./npc_tinh.js");
const T = require("./tinh_toan.js");

const src = fs.readFileSync(__dirname + "/du_lieu.js", "utf8").replace(/^window\.THONG_SO = /, "").replace(/;\s*$/, "");
const D = JSON.parse(src);

let hong = 0;
function kt(ten, ok, chiTiet) {
  if (!ok) hong++;
  console.log((ok ? "ĐẠT " : "HỎNG") + " | " + ten + (chiTiet ? " | " + chiTiet : ""));
}
function gan(ten, thuc, mong, sai) {
  const ok = Math.abs(thuc - mong) <= sai;
  kt(ten, ok, `ra ${Number(thuc).toFixed(3)}, mong ${mong} ±${sai}`);
}

const P0 = [16.4597, 107.5934];
const P1 = [16.4597 + 60 / 111320, 107.5934]; // ~60 m về phía Bắc
const P_XP = [16.4628, 107.5905];
const P_MID = [16.4612, 107.5920];

// Ca 1: URFU 1 người rải 3 cuộn D77 (60 m) -> 45 / 50 / 55 s (giỏi / khá / đạt)
const kUrfuG = N.keHoachKip({ kip: 1, t_den: 0, muc: "gioi", trien_khai: D.trien_khai, tuyen: [{ id: 1, diem: [P0, P1], n_cuon: 3, voi: "A77", nhanh: 1 }] });
const kUrfuK = N.keHoachKip({ kip: 1, t_den: 0, muc: "kha", trien_khai: D.trien_khai, tuyen: [{ id: 1, diem: [P0, P1], n_cuon: 3, voi: "A77", nhanh: 1 }] });
const kUrfuD = N.keHoachKip({ kip: 1, t_den: 0, muc: "dat", trien_khai: D.trien_khai, tuyen: [{ id: 1, diem: [P0, P1], n_cuon: 3, voi: "A77", nhanh: 1 }] });
gan("URFU 1 người rải 3 cuộn D77 (giỏi = 45 s)", kUrfuG.tuyen[0].t_trien_khai * 60, 45, 0.01);
gan("URFU 1 người rải 3 cuộn D77 (khá = 50 s)", kUrfuK.tuyen[0].t_trien_khai * 60, 50, 0.01);
gan("URFU 1 người rải 3 cuộn D77 (đạt = 55 s)", kUrfuD.tuyen[0].t_trien_khai * 60, 55, 0.01);

// Ca 2: URFU 1 người rải 5 cuộn D77 -> 120 s (khá)
gan("URFU 1 người rải 5 cuộn D77 (khá = 120 s)", N.thoiGianUrfuD77(5, "kha", D.trien_khai), 120, 0.01);

// Ca 3: Kíp 2 người vs 4 người (theo NIST TN 1661: kíp 4 người nhanh hơn kíp 2 người)
const k2 = N.keHoachKip({ kip: 2, t_den: 4, trien_khai: D.trien_khai, tuyen: [{ id: 10, diem: [P0, P1], n_cuon: 4, voi: "B51", nhanh: 1 }] });
const k4 = N.keHoachKip({ kip: 4, t_den: 4, trien_khai: D.trien_khai, tuyen: [{ id: 10, diem: [P0, P1], n_cuon: 4, voi: "B51", nhanh: 1 }] });
kt("Kíp 4 người triển khai nhanh hơn kíp 2 người", k4.t_trien_khai < k2.t_trien_khai,
  `kíp 2: ${(k2.t_trien_khai * 60).toFixed(1)} s, kíp 4: ${(k4.t_trien_khai * 60).toFixed(1)} s`);

// Ca 4: Tuyến có chạc ba 2 nhánh: có việc "nối chạc ba" và lâu hơn tuyến thẳng
const kThang = N.keHoachKip({ kip: 6, t_den: 4, trien_khai: D.trien_khai, tuyen: [{ id: 11, diem: [P0, P1], n_cuon: 3, voi: "A66", nhanh: 1 }] });
const kChacBa = N.keHoachKip({ kip: 6, t_den: 4, trien_khai: D.trien_khai, tuyen: [{ id: 12, diem: [P0, P1], n_cuon: 3, voi: "A66", nhanh: 2, n_nhanh: 2 }] });
kt("Chạc ba có mục việc 'nối chạc ba' trong lịch", kChacBa.lich.some(e => e.viec === "nối chạc ba"));
kt("Chạc ba 2 nhánh triển khai lâu hơn tuyến thẳng", kChacBa.t_trien_khai > kThang.t_trien_khai,
  `thẳng: ${(kThang.t_trien_khai * 60).toFixed(1)} s, chạc ba: ${(kChacBa.t_trien_khai * 60).toFixed(1)} s`);

// Ca 5: Lịch kíp 6 người có đầy đủ pha cơ bản và khóa hợp lệ
const viecCo = new Set(kThang.lich.map(e => e.viec));
const duPha = ["xuống xe", "lấy vòi", "rải vòi", "ra lăng", "chờ nước", "phun"].every(v => viecCo.has(v));
const hopLeLich = kThang.lich.every(e => typeof e.nguoi === "number" && typeof e.vai === "string" && typeof e.viec === "string"
  && e.den_phut >= e.tu_phut && Array.isArray(e.tu) && Array.isArray(e.den));
kt("Lịch kíp 6 người đủ các pha (xuống xe → phun) và đúng cấu trúc", duPha && hopLeLich, `các việc: ${[...viecCo].join(", ")}`);

// Ca 6: Phần B - viTriXe trước khi xuất phát, đang chạy và khi đã đỗ
const xeMau = { id: 1, mau: "hh_isuzu_nqr", lat: P0[0], lng: P0[1], huong: 135, t_den: 3.0, duong_xe: [P_XP, P_MID, P0], nguon: "tec" };
const Lxe = N.daiDuong(xeMau.duong_xe);
const tChayMong = (Lxe / 1000) / D.hang.toc_do_xe.gia_tri * 60;
const tXuatMong = xeMau.t_den - tChayMong;
const vtTruoc = N.viTriXe(xeMau, tXuatMong - 0.5, D.hang);
const vtGiua = N.viTriXe(xeMau, tXuatMong + tChayMong / 2, D.hang);
const vtSau = N.viTriXe(xeMau, 3.5, D.hang);
kt("Xe trước giờ chạy: hien=false, dang_chay=false", !vtTruoc.hien && !vtTruoc.dang_chay);
kt("Xe giữa đường: hien=true, dang_chay=true, vị trí giữa xuất phát và đỗ",
  vtGiua.hien && vtGiua.dang_chay && N.kc(vtGiua.vi_tri, P_XP) > 10 && N.kc(vtGiua.vi_tri, P0) > 10,
  `cách XP ${N.kc(vtGiua.vi_tri, P_XP).toFixed(0)} m, cách đỗ ${N.kc(vtGiua.vi_tri, P0).toFixed(0)} m, hướng ${vtGiua.huong}°`);
kt("Xe sau t_den: hien=true, dang_chay=false, đúng chỗ đỗ và đúng hướng",
  vtSau.hien && !vtSau.dang_chay && N.kc(vtSau.vi_tri, P0) < 0.01 && vtSau.huong === 135);

// Ca 7–10: Kiểm goiCanh khớp định dạng ChatGPT (YEU-CAU-CHATGPT-VE-CANH-TRIEN-KHAI.md)
const S = {
  chay: { lat: P1[0] + 5 / 111320, lng: P1[1], goc: 360, huong: 0 },
  xe: [xeMau],
  tuyen: [{ id: 10, xe: 1, diem: [P0, P1], voi: "A66", nhanh: 2, n_nhanh: 2, t_trien_khai: kChacBa.t_trien_khai }],
  nguoi: [],
};
const mp = T.moPhong({
  chay: { v: 0.8, I: 0.1, goc: 360 },
  hang: { h_t: 5, he_so_10_phut: 0.5 },
  xe: [{ id: 1, tec_l: 2200, nguon_ngoai: false }],
  tuyen: [{ xe: 1, Q: 7.4, n: 3, V_cuon: 70, t_phun: 3.0 + kChacBa.t_trien_khai, toi_lua: () => true }],
  cap: [],
}, 30, 0.5);
const KQ = {
  tuyen: [{ goc: S.tuyen[0], n: 3, R: 18.5, dau: P1, t_phun: 3.0 + kChacBa.t_trien_khai }],
  mp: Object.assign(mp, { muc: [0] }),
};

const cTruoc = N.goiCanh({ t: 0.5, S, KQ, D });
const cRai1 = N.goiCanh({ t: 3.3, S, KQ, D });
const cRai2 = N.goiCanh({ t: 3.6, S, KQ, D });
const cPhun = N.goiCanh({ t: 6.5, S, KQ, D, cumXe: 1 });

// Kiểm đúng khóa và kiểu dữ liệu
const khoaLua = ["tam", "L", "goc", "huong", "khong_che"].every(k => k in cPhun.lua);
const khoaXe = ["id", "so", "ten", "dai_m", "rong_m", "vi_tri", "huong", "hien", "dang_chay", "het_nuoc", "sang", "mo"].every(k => k in cPhun.xe[0]);
const khoaTuyen = ["id", "xe", "diem", "da_rai_m", "dai_m", "loai_voi", "nhanh", "nhanh_hien", "dau", "R", "phun", "toi", "sang", "mo"].every(k => k in cPhun.tuyen[0]);
const khoaNguoi = cPhun.nguoi.length > 0 && ["id", "xe", "so", "vai", "vi_tri", "dang_lam", "sang", "mo"].every(k => k in cPhun.nguoi[0]);
kt("goiCanh đủ khóa và kiểu cho lua/xe/tuyen/nguoi", khoaLua && khoaXe && khoaTuyen && khoaNguoi,
  `xe=${cPhun.xe.length}, tuyen=${cPhun.tuyen.length}, nguoi=${cPhun.nguoi.length}`);

kt("goiCanh t=0.5: xe chưa tới thì hien=false và chưa có NPC xuống xe",
  cTruoc.xe[0].hien === false && cTruoc.nguoi.length === 0 && cTruoc.tuyen[0].da_rai_m === 0);

kt("goiCanh da_rai_m tăng dần theo t và không vượt dai_m",
  cRai1.tuyen[0].da_rai_m > 0 && cRai2.tuyen[0].da_rai_m > cRai1.tuyen[0].da_rai_m
  && cRai2.tuyen[0].da_rai_m <= cRai2.tuyen[0].dai_m && Math.abs(cPhun.tuyen[0].da_rai_m - cPhun.tuyen[0].dai_m) < 1e-6,
  `t=3.3: ${cRai1.tuyen[0].da_rai_m.toFixed(1)} m, t=3.6: ${cRai2.tuyen[0].da_rai_m.toFixed(1)} m, t=6.5: ${cPhun.tuyen[0].da_rai_m.toFixed(1)}/${cPhun.tuyen[0].dai_m.toFixed(1)} m`);

kt("goiCanh chạc ba: nhanh_hien=false lúc đang rải, true khi xong",
  cRai1.tuyen[0].nhanh_hien === false && cPhun.tuyen[0].nhanh_hien === true);

kt("goiCanh khong_che đúng theo tKC và sang/mo theo cumXe",
  cTruoc.lua.khong_che === false && cPhun.lua.khong_che === true && cPhun.xe[0].sang === true && cPhun.xe[0].mo === false,
  `tKC=${mp.tKC}`);

// Ca 11: Quy tắc rải vòi nhiều cuộn: có nối họng đẩy, nối đầu nối giữa các cuộn, và số 2 đứng hỗ trợ cách số 1 đúng ~1 m
const viec3Cuon = new Set(kThang.lich.map(e => e.viec));
const pSo1Phun = kThang.lich.find(e => e.vai === "so_1" && e.viec === "phun")?.den;
const pSo2Phun = kThang.lich.find(e => e.vai === "so_2" && e.viec.startsWith("hỗ trợ lăng"))?.den;
const kcSo12 = (pSo1Phun && pSo2Phun) ? N.kc(pSo1Phun, pSo2Phun) : 99;
kt("Quy tắc rải vòi: có nối họng đẩy, nối đầu nối và số 2 cách số 1 ~1 m",
  viec3Cuon.has("nối họng đẩy") && viec3Cuon.has("nối đầu nối") && Math.abs(kcSo12 - 1.0) <= 0.15,
  `khoảng cách số 1–2 = ${kcSo12.toFixed(2)} m`);

// Ca 12 (T1): Cảnh 2 xe chữa cháy + xe chở nước + xe cứu thương — quét mọi mốc 0,25 phút từ 0..12', người đứng yên cách nhau >= 1,1 m
const P_X1 = [16.4597, 107.5934];
const P_X2 = [16.4597, 107.5934 + 14 / (111320 * Math.cos(16.4597 * Math.PI / 180))];
const P_BON = [16.4597, 107.5934 + 21 / (111320 * Math.cos(16.4597 * Math.PI / 180))];
const P_CT = [16.4597, 107.5934 + 28 / (111320 * Math.cos(16.4597 * Math.PI / 180))];
const S_T1 = {
  chay: { lat: P1[0] + 5 / 111320, lng: P1[1], goc: 360, huong: 0 },
  xe: [
    { id: 1, mau: "hh_isuzu_fvr_5", lat: P_X1[0], lng: P_X1[1], huong: 0, t_den: 1.2, kip: 6, duong_xe: [P_XP, P_X1], nguon: "tec" },
    { id: 2, mau: "hh_isuzu_nqr", lat: P_X2[0], lng: P_X2[1], huong: 0, t_den: 1.5, kip: 6, duong_xe: [P_XP, P_X2], nguon: "tec" },
  ],
  tuyen: [{ id: 101, xe: 1, diem: [P_X1, P1], voi: "A66", nhanh: 1, t_trien_khai: 1.2 }],
  nguoi: [],
};
const KQ_T1 = {
  tuyen: [{ goc: S_T1.tuyen[0], n: 3, R: 18.5, dau: P1, t_phun: 2.4 }],
  mp: Object.assign(mp, { muc: [0] }),
};
let minKcTinh = Infinity, tMinKc = 0, capMin = "";
for (let t = 0; t <= 12.001; t += 0.25) {
  const canh = N.goiCanh({ t, S: S_T1, KQ: KQ_T1, D });
  // Thêm kíp xe chở nước (2 người) & xe cứu thương (2 người) xếp theo khe quanh xe như trong app.js
  if (t >= 1.7) {
    [0, 1].forEach(i => canh.nguoi.push({ id: 200100 + i, xe: 0, so: i + 1, vai: i === 0 ? "lai_xe" : "so_1", vi_tri: N.kheQuanhXe(P_BON, 0, i), dang_lam: i === 0 ? "bơm cấp nước" : "cấp nước xe 1", dang_di: false }));
  }
  if (t >= 1.8) {
    [0, 1].forEach(i => canh.nguoi.push({ id: 200200 + i, xe: 0, so: i + 1, vai: i === 0 ? "lai_xe" : "y_te", vi_tri: N.kheQuanhXe(P_CT, 0, i), dang_lam: i === 0 ? "trực xe cứu thương" : "trực cấp cứu 115", dang_di: false }));
  }
  N.chongChongNguoi(canh.nguoi, 1.18);
  const tinh = canh.nguoi.filter(n => !N.dangDiBo(n));
  for (let i = 0; i < tinh.length; i++) {
    for (let j = i + 1; j < tinh.length; j++) {
      const d = N.kc(tinh[i].vi_tri, tinh[j].vi_tri);
      if (d < minKcTinh) { minKcTinh = d; tMinKc = t; capMin = `${tinh[i].id}–${tinh[j].id}`; }
    }
  }
}
kt("T1: Mọi cặp người đứng yên (2 xe + xe bồn + cứu thương, mỗi 0,25' từ 0–12') cách nhau >= 1,1 m",
  minKcTinh >= 1.1,
  `nhỏ nhất = ${minKcTinh.toFixed(2)} m tại phút ${tMinKc.toFixed(2)} (cặp ${capMin})`);

// Ca 13 (T3): Xe 2 chưa có việc -> toàn bộ kíp ở trạng thái "chờ việc" (không "triển khai tại chỗ") và xếp hàng cách >= 1,4 m
const kCho = N.keHoachKip({ kip: 6, tuyen: [], t_den: 1.5, trien_khai: D.trien_khai, vi_tri_xe: P_X2, huong_xe: 0 });
const cuoiCho = kCho.nguoi.map(n => N.trangThaiNguoi(kCho.lich, n.so, 3.0, P_X2));
let minHang = Infinity;
for (let i = 0; i < cuoiCho.length; i++) for (let j = i + 1; j < cuoiCho.length; j++) minHang = Math.min(minHang, N.kc(cuoiCho[i].vi_tri, cuoiCho[j].vi_tri));
const deuCho = cuoiCho.every(q => q.dang_lam === "chờ việc") && !kCho.lich.some(e => /triển khai|bơm|trinh sát/.test(e.viec));
kt("T3: Xe chưa có việc -> kíp đứng thẳng hàng 'chờ việc', cách nhau >= 1,4 m",
  deuCho && minHang >= 1.4,
  `số người=${cuoiCho.length}, khoảng cách hàng=${minHang.toFixed(2)} m`);

// Ca 14 (U1 + V2): Cảnh đông 2 xe chữa cháy + xe chở nước + xe thang + xe cứu thương + 4 chữa cháy cơ sở (23 người) — quét mỗi 0,25' từ 0..12', người đứng yên cách >= 1,1 m VÀ 0 người đứng trong khung thân xe
const P_THANG = [16.4597, 107.5934 + 34 / (111320 * Math.cos(16.4597 * Math.PI / 180))];
const P_CS = [16.4597 + 6 / 111320, 107.5934 + 8 / (111320 * Math.cos(16.4597 * Math.PI / 180))];
const dsKhungV2 = [
  { tam: P_X1, huong: 0, dai_m: 11.2, rong_m: 3.7 },
  { tam: P_X2, huong: 0, dai_m: 10.2, rong_m: 3.2 },
  { tam: P_BON, huong: 0, dai_m: 11.2, rong_m: 3.7 },
  { tam: P_THANG, huong: 0, dai_m: 15.75, rong_m: 3.75 },
  { tam: P_CT, huong: 0, dai_m: 8.5, rong_m: 3.0 },
];
let minKcDong = Infinity, tMinDong = 0, capMinDong = "", maxNgDong = 0, nguoiTrongXe = 0;
for (let t = 0; t <= 12.001; t += 0.25) {
  const canh = N.goiCanh({ t, S: S_T1, KQ: KQ_T1, D });
  if (t >= 1.7) [0, 1].forEach(i => canh.nguoi.push({ id: 200100 + i, xe: 0, so: i + 1, vai: i === 0 ? "lai_xe" : "so_1", vi_tri: N.kheQuanhXe(P_BON, 0, i), dang_lam: i === 0 ? "bơm cấp nước" : "cấp nước xe 1", dang_di: false }));
  if (t >= 1.8) [0, 1].forEach(i => canh.nguoi.push({ id: 200200 + i, xe: 0, so: i + 1, vai: i === 0 ? "lai_xe" : "y_te", vi_tri: N.kheQuanhXe(P_CT, 0, i), dang_lam: i === 0 ? "trực xe cứu thương" : "trực cấp cứu 115", dang_di: false }));
  if (t >= 1.9) [0, 1, 2].forEach(i => canh.nguoi.push({ id: 200300 + i, xe: 0, so: i + 1, vai: i === 0 ? "lai_xe" : ("so_" + i), vi_tri: N.kheQuanhXe(P_THANG, 0, i), dang_lam: i === 0 ? "điều khiển chân chống" : "vận hành xe thang", dang_di: false }));
  [0, 1, 2, 3].forEach(i => canh.nguoi.push({ id: 100400 + i, xe: 0, so: i + 1, vai: "co_so", vi_tri: P_CS.slice(), dang_lam: "hỗ trợ trông vòi, tiếp ứng", dang_di: false }));
  for (let r_ = 0; r_ < 3; r_++) {
    N.dayNguoiRaKhoiKhungXe(canh.nguoi, dsKhungV2, 0.4);
    N.chongChongNguoi(canh.nguoi, 1.22);
  }
  N.dayNguoiRaKhoiKhungXe(canh.nguoi, dsKhungV2, 0.4);
  if (canh.nguoi.length > maxNgDong) maxNgDong = canh.nguoi.length;
  canh.nguoi.forEach(n => { if (dsKhungV2.some(xk => N.nguoiTrongKhungXe(n.vi_tri, xk, 0.35))) nguoiTrongXe++; });
  const tinh = canh.nguoi.filter(n => !N.dangDiBo(n));
  for (let i = 0; i < tinh.length; i++) {
    for (let j = i + 1; j < tinh.length; j++) {
      const d = N.kc(tinh[i].vi_tri, tinh[j].vi_tri);
      if (d < minKcDong) { minKcDong = d; tMinDong = t; capMinDong = `${tinh[i].id}–${tinh[j].id}`; }
    }
  }
}
kt("U1: Cảnh đông (2 xe CC + xe bồn + xe thang + cứu thương + 4 cơ sở, mỗi 0,25' từ 0–12') đứng yên >= 1,1 m",
  minKcDong >= 1.1,
  `tối đa ${maxNgDong} người, nhỏ nhất = ${minKcDong.toFixed(2)} m tại phút ${tMinDong.toFixed(2)} (cặp ${capMinDong})`);
kt("V2: Cảnh đông mỗi 0,25' từ 0–12' -> số người đứng trong khung thân xe = 0",
  nguoiTrongXe === 0,
  `số lần đứng trong khung xe = ${nguoiTrongXe}`);

// Ca 15 (JOB-SUA-7 Mục 6): Đổi thứ tự 2 việc của Số 3 -> giờ bắt đầu của 2 việc đổi theo đúng thứ tự mới
const lichTest = [
  { nguoi: 3, vai: "so_3", viec: "rải vòi", tu_phut: 1.0, den_phut: 2.0, tu: P0, den: P1 },
  { nguoi: 3, vai: "so_3", viec: "cứu nạn", tu_phut: 2.0, den_phut: 2.6, tu: P1, den: P0 },
];
N.sapXepThuTuViec(lichTest, 3, ["cuu_nan", "rai_voi"]);
const eCN = lichTest.find(e => e.viec === "cứu nạn"), eRV = lichTest.find(e => e.viec === "rải vòi");
kt("JOB-SUA-7 Mục 6: đổi thứ tự 2 việc của Số 3 -> giờ bắt đầu đổi đúng theo thứ tự mới",
  eCN && eRV && eCN.tu_phut === 1.0 && Math.abs(eRV.tu_phut - 1.6) < 0.01 && eCN.tu_phut < eRV.tu_phut,
  `cứu nạn: ${eCN.tu_phut}'–${eCN.den_phut}', rải vòi: ${eRV.tu_phut}'–${eRV.den_phut}'`);

// Ca 16 (JOB-SUA-9): Xe có 1 việc cứu nạn, KHÔNG có việc chữa cháy -> chỉ huy không có "đám cháy"/"lăng"/"phun", đứng cách lửa > 15 m (giả định), lái xe không có "bơm"
const P_LUA_9 = [16.4605, 107.5934]; // cách P_X1 ~89 m
const P_NN_9 = [16.4596, 107.5937];  // cách lửa ~105 m
const kh9a = N.keHoachKip({ kip: 6, tuyen: [{ id: 91, diem: [P_X1, P_LUA_9], n_cuon: 4, voi: "B51", nhanh: 1 }], t_den: 1.0, trien_khai: D.trien_khai, vi_tri_xe: P_X1, huong_xe: 0 });
// Giả lập lịch có việc lửa trước khi rà lại theo việc đã giao (chỉ có 1 việc cứu nạn, không cháy)
kh9a.lich.push({ nguoi: 1, vai: "chi_huy", viec: "trinh sát đám cháy", tu_phut: 1.1, den_phut: 2.0, tu: P_X1, den: P_LUA_9 });
N.raViecTheoGiao(kh9a, {
  goc_xe: P_X1, huong_xe: 0, t_den: 1.0,
  viec_ds: [{ loai_viec: "nan_nhan", ten: "Nạn nhân 1", p: P_NN_9 }],
  co_chay: false,
});
const lichCH9a = kh9a.lich.filter(e => e.vai === "chi_huy");
const lichLX9a = kh9a.lich.filter(e => e.vai === "lai_xe");
const chKhongLua9a = lichCH9a.every(e => !/đám cháy|lăng|phun/i.test(e.viec || ""));
const lxKhongBom9a = lichLX9a.every(e => !/bơm/i.test(e.viec || ""));
const cuoiCH9a = lichCH9a[lichCH9a.length - 1];
const kcCHLua9a = cuoiCH9a && cuoiCH9a.den ? N.kc(cuoiCH9a.den, P_LUA_9) : 0;
kt("JOB-SUA-9 Ca 1: xe chỉ có việc cứu nạn (không cháy) -> chỉ huy không dính lửa/lăng/phun, cách lửa > 15 m, lái xe không bơm",
  chKhongLua9a && lxKhongBom9a && kcCHLua9a > 15,
  `viecCH=[${lichCH9a.map(e => e.viec).join(", ")}], kcCH_Lua=${kcCHLua9a.toFixed(1)} m, viecLX=[${lichLX9a.map(e => e.viec).join(", ")}]`);

// Ca 17 (JOB-SUA-9): Xe CÓ việc chữa cháy -> chỉ huy vẫn "dẫn tổ…" / chỉ huy chữa cháy và lái xe "điều khiển bơm"
const kh9b = {
  nguoi: [{ so: 1, vai: "chi_huy" }, { so: 2, vai: "lai_xe" }, { so: 3, vai: "so_1" }],
  lich: [
    { nguoi: 1, vai: "chi_huy", viec: "xuống xe", tu_phut: 1.0, den_phut: 1.08, tu: P_X1, den: P_X1 },
    { nguoi: 1, vai: "chi_huy", viec: "dẫn tổ, chọn vị trí đặt ba chạc, lăng", tu_phut: 1.08, den_phut: 1.6, tu: P_X1, den: P_LUA_9 },
    { nguoi: 1, vai: "chi_huy", viec: "chỉ huy chữa cháy", tu_phut: 1.6, den_phut: 60, tu: P_LUA_9, den: P_LUA_9 },
    { nguoi: 2, vai: "lai_xe", viec: "xuống xe", tu_phut: 1.0, den_phut: 1.08, tu: P_X1, den: P_X1 },
    { nguoi: 2, vai: "lai_xe", viec: "điều khiển bơm", tu_phut: 1.2, den_phut: 60, tu: P_X1, den: P_X1 },
    { nguoi: 3, vai: "so_1", viec: "phun nước dập cháy", tu_phut: 1.8, den_phut: 60, tu: P_LUA_9, den: P_LUA_9 },
  ],
};
N.raViecTheoGiao(kh9b, {
  goc_xe: P_X1, huong_xe: 0, t_den: 1.0,
  viec_ds: [{ loai_viec: "chay", ten: "Đám cháy chính", p: P_LUA_9 }],
  co_chay: true,
});
const chDanTo9b = kh9b.lich.some(e => e.vai === "chi_huy" && /dẫn tổ/i.test(e.viec || ""));
const lxBom9b = kh9b.lich.some(e => e.vai === "lai_xe" && /điều khiển bơm/i.test(e.viec || ""));
kt("JOB-SUA-9 Ca 2: xe có việc chữa cháy -> chỉ huy vẫn 'dẫn tổ…' và lái xe 'điều khiển bơm'",
  chDanTo9b && lxBom9b,
  `chDanTo=${chDanTo9b}, lxBom=${lxBom9b}`);

// Ca 18 (JOB-SUA-9): Đổi thứ tự việc (đẩy cứu nạn lên TRƯỚC chữa cháy) -> chỉ huy đi theo việc cứu nạn đầu tiên!
const kh9c = {
  nguoi: [{ so: 1, vai: "chi_huy" }, { so: 2, vai: "lai_xe" }, { so: 3, vai: "so_1" }],
  lich: [
    { nguoi: 1, vai: "chi_huy", viec: "xuống xe", tu_phut: 1.0, den_phut: 1.08, tu: P_X1, den: P_X1 },
    { nguoi: 1, vai: "chi_huy", viec: "dẫn tổ, chọn vị trí đặt ba chạc, lăng", tu_phut: 1.08, den_phut: 1.6, tu: P_X1, den: P_LUA_9 },
    { nguoi: 1, vai: "chi_huy", viec: "chỉ huy chữa cháy", tu_phut: 1.6, den_phut: 60, tu: P_LUA_9, den: P_LUA_9 },
    { nguoi: 2, vai: "lai_xe", viec: "xuống xe", tu_phut: 1.0, den_phut: 1.08, tu: P_X1, den: P_X1 },
    { nguoi: 2, vai: "lai_xe", viec: "điều khiển bơm", tu_phut: 1.2, den_phut: 60, tu: P_X1, den: P_X1 },
  ],
};
N.raViecTheoGiao(kh9c, {
  goc_xe: P_X1, huong_xe: 0, t_den: 1.0,
  viec_ds: [
    { loai_viec: "nan_nhan", ten: "Nạn nhân 1", p: P_NN_9 },
    { loai_viec: "chay", ten: "Đám cháy chính", p: P_LUA_9 },
  ],
  co_chay: true,
});
const chSauXuong9c = kh9c.lich.filter(e => e.vai === "chi_huy" && !/xuống xe/i.test(e.viec || "")).sort((a, b) => a.tu_phut - b.tu_phut);
const dauCH9c = chSauXuong9c[0];
const kcDauNN9c = dauCH9c && dauCH9c.den ? N.kc(dauCH9c.den, P_NN_9) : 999;
kt("JOB-SUA-9 Ca 3: đổi thứ tự (đẩy cứu nạn lên trước cháy) -> chỉ huy đi theo cứu nạn đầu tiên (cách ~3 m)",
  dauCH9c && /nạn nhân/i.test(dauCH9c.viec || "") && kcDauNN9c <= 4.0,
  `việc đầu CH='${dauCH9c ? dauCH9c.viec : "none"}', kc_tới_NN=${kcDauNN9c.toFixed(2)} m`);

// Ca 19 (JOB-SUA-10): Xóa từng loại món qua xoaMonTrongTrangThai -> kiemMoCoi() phải rỗng sau mỗi lần xóa
const taoMauXoa = () => ({
  chay: { lat: 16.4637, lng: 107.5909 },
  chay_them: [{ id: 11, lat: 16.4638, lng: 107.5910 }],
  cuu_nan: [{ id: 21, lat: 16.4636, lng: 107.5908, xe: 1, tb_cuu: null, nguoi: [5, 6] }, { id: 22, lat: 16.46365, lng: 107.59085, xe: null, tb_cuu: 18, nguoi: [] }],
  vat_can: [{ id: 31, lat: 16.4635, lng: 107.5906, loai: "o_to", xu_ly: "tb:18" }],
  cau_dao: [{ id: 36, lat: 16.46355, lng: 107.59065, loai: "dien" }],
  cong: [{ id: 41, ten: "Cổng 2", lat: 16.4634, lng: 107.5905, bi_khoa: true, xu_ly: "tb:18" }],
  rao: [{ id: 51, diem: [[16.4634, 107.5904], [16.4634, 107.5909]], kin: false }],
  kho: [{ id: 61, ten: "Kho 1", lat: 16.4632, lng: 107.5903 }],
  xe: [
    { id: 1, mau: "fvr_5000", lat: 16.4633, lng: 107.5905, nguon: "tru", tru_id: 71, cong: 41, thu_tu: [101, 102] },
    { id: 2, mau: "nqr_2200", lat: 16.4632, lng: 107.5906, nguon: "bon:72", tru_id: null, cong: 41, thuoc_xe: 1 },
  ],
  thiet_bi: [
    { id: 18, nhom: "xe", ma: "xe_cnch", lat: 16.4633, lng: 107.5904, cong: 41 },
    { id: 71, nhom: "thiet_bi", ma: "tru_nuoc", lat: 16.46325, lng: 107.59045 },
    { id: 72, nhom: "xe", ma: "xe_cho_nuoc", lat: 16.46322, lng: 107.59055, tru_id: 71, cap_cho: ["xe:2"] },
    { id: 73, nhom: "thiet_bi", ma: "binh_bot", lat: 16.46355, lng: 107.5907, xe: 1, kho: 61 },
  ],
  nguoi: [
    { id: 81, loai: "co_so", so: 1, lat: 16.4635, lng: 107.5907, xe: 1, viec_cs: [{ loai: "cau_dao", id: 36 }, { loai: "binh", id: 73 }, { loai: "nan_nhan", id: 21 }, { loai: "chay", id: 0 }, { loai: "chay", id: 11 }] },
  ],
  tuyen: [
    { id: 91, xe: 1, viec_chay_id: 0, diem: [[16.4633, 107.5905], [16.4636, 107.5908]] },
    { id: 92, xe: 1, viec_chay_id: 11, diem: [[16.4633, 107.5905], [16.4637, 107.5909]] },
  ],
  viec_giao: [
    { id: 101, loai_xe: "xe", xe_id: 1, loai_viec: "chay", viec_id: 0 },
    { id: 102, loai_xe: "xe", xe_id: 1, loai_viec: "nan_nhan", viec_id: 21 },
    { id: 103, loai_xe: "tb", xe_id: 18, loai_viec: "cong_khoa", viec_id: 41 },
    { id: 104, loai_xe: "tb", xe_id: 18, loai_viec: "cau_dao", viec_id: 36 },
    { id: 105, loai_xe: "tb", xe_id: 18, loai_viec: "vat_can", viec_id: 31 },
    { id: 106, loai_xe: "tb", xe_id: 18, loai_viec: "nan_nhan", viec_id: 22 },
  ],
  moc_vi_tri: { "103": [{ t: 2, p: [16.4635, 107.5907] }], "100810": [{ t: 1, p: [16.4635, 107.5907] }], "200361": [{ t: 2, p: [16.4635, 107.5907] }], "301221": [{ t: 1, p: [16.4632, 107.5903] }] },
  vi_tri_nguoi: {},
  chon: { loai: "cau_dao", id: 36 },
});

const dsThuXoa = [
  ["cau_dao", 36], ["vat_can", 31], ["cuu_nan", 21], ["cong", 41], ["chay_them", 11], ["chay", 0],
  ["tb", 71], ["tb", 72], ["tb", 73], ["tb", 18], ["xe", 1], ["nguoi", 81], ["kho", 61], ["rao", 51],
  ["tuyen", 91], ["voi_tru", "xe:1"], ["voi_cap", "72:xe:2"], ["viec_giao", 104], ["viec_cs", "81:0"],
];
const loiMoCoiAll = [];
dsThuXoa.forEach(([lo, id]) => {
  const st = taoMauXoa();
  st.chon = { loai: lo, id };
  N.xoaMonTrongTrangThai(st, lo, id);
  const mc = N.kiemMoCoi(st);
  if (mc.length) loiMoCoiAll.push(`${lo}:${id} -> ${mc.join("; ")}`);
});
kt("JOB-SUA-10 Ca 1: xóa từng loại món (19 loại) -> kiemMoCoi() rỗng tuyệt đối",
  loiMoCoiAll.length === 0,
  loiMoCoiAll.length ? loiMoCoiAll.join(" | ") : "19/19 loại sạch 0 tham chiếu mồ côi");

// Ca 20 (JOB-SUA-10): Kiểm 4 luật đi kèm khi xóa (trụ -> téc, xe -> giải phóng nạn nhân/vật cản/cổng, cháy -> mất tuyến, cầu dao -> sạch viec_giao)
const st20a = taoMauXoa(); N.xoaMonTrongTrangThai(st20a, "tb", 71);
const truVeTec = st20a.xe[0].nguon === "tec" && st20a.xe[0].tru_id === null && st20a.thiet_bi.find(t => t.id === 72).tru_id === null;
const st20b = taoMauXoa(); N.xoaMonTrongTrangThai(st20b, "tb", 18);
const xeGiaiPhong = st20b.cuu_nan.find(c => c.id === 22).tb_cuu === null && st20b.vat_can[0].xu_ly === null && st20b.cong[0].xu_ly === null;
const st20c = taoMauXoa(); st20c.chay_them = []; N.xoaMonTrongTrangThai(st20c, "chay", 0);
const chayMatTuyen = st20c.chay === null && st20c.tuyen.length === 0 && !st20c.viec_giao.some(g => g.loai_viec === "chay");
const st20d = taoMauXoa(); N.xoaMonTrongTrangThai(st20d, "cau_dao", "36");
const cdSachStringId = st20d.cau_dao.length === 0 && !st20d.viec_giao.some(g => g.loai_viec === "cau_dao");
kt("JOB-SUA-10 Ca 2: 4 luật đi kèm khi xóa (trụ->téc, xe->nhả việc, cháy->mất tuyến, cầu dao chuỗi id->sạch)",
  truVeTec && xeGiaiPhong && chayMatTuyen && cdSachStringId,
  `truVeTec=${truVeTec}, xeGiaiPhong=${xeGiaiPhong}, chayMatTuyen=${chayMatTuyen}, cdSachStringId=${cdSachStringId}`);

// Ca 21 (JOB-SUA-22 Đợt 3): Xóa xuồng cứu nạn & xóa nạn nhân dưới nước -> sạch tuyệt đối, 0 mồ côi
const st21 = taoMauXoa();
st21.thiet_bi.push({ id: 501, nhom: "xe", ma: "xuong_cuu_nan", lat: 16.465, lng: 107.591 });
st21.cuu_nan.push({ id: 521, duoi_nuoc: true, loai_nuoc: "choi_voi", cach_nuoc: "cheo_xuong", tb_cuu: 501, xe: null, nguoi: [], lat: 16.4652, lng: 107.5912 });
st21.viec_giao.push({ id: 599, loai_xe: "tb", xe_id: 501, loai_viec: "nan_nhan", viec_id: 521 });
N.xoaMonTrongTrangThai(st21, "tb", 501);
const xuongNhaNN = st21.cuu_nan.find(c => c.id === 521).tb_cuu === null && !st21.viec_giao.some(g => g.xe_id === 501);
const mcSauXoaXuong = N.kiemMoCoi(st21);
N.xoaMonTrongTrangThai(st21, "cuu_nan", 521);
const mcSauXoaNN = N.kiemMoCoi(st21);
kt("JOB-SUA-22 Đ3: xóa xuồng giải phóng nạn nhân dưới nước + xóa nạn nhân dưới nước -> kiemMoCoi() rỗng",
  xuongNhaNN && mcSauXoaXuong.length === 0 && mcSauXoaNN.length === 0,
  `xuongNhaNN=${xuongNhaNN}, mcXuong=${mcSauXoaXuong.length}, mcNN=${mcSauXoaNN.length}`);

// Ca 22 (JOB-SUA-23): Xóa thuyền neo đang cháy -> xóa sạch liên kết cháy + kiemMoCoi() rỗng
const st22 = taoMauXoa();
st22.thuyen = [{ id: 801, co: "thuyen_khach", lat: 16.4695, lng: 107.5845, huong: 90, dang_chay: true }];
st22.chay = { lat: 16.4695, lng: 107.5845, loai_chay: "thuyen", co_so: "chay_thuyen", thuyen_id: 801 };
st22.chay_them = []; st22.tuyen = []; st22.viec_giao = [];
N.xoaMonTrongTrangThai(st22, "thuyen", 801);
const mc22 = N.kiemMoCoi(st22);
kt("JOB-SUA-23: xóa thuyền neo đang cháy -> dọn sạch chay liên kết & kiemMoCoi() rỗng",
  st22.thuyen.length === 0 && st22.chay === null && mc22.length === 0,
  `thuyen=${st22.thuyen.length}, chay=${st22.chay}, mc=${mc22.length}`);

// Ca 23 (0419w): Xóa xuồng cứu nạn có tuyến vòi ra_xuong liên kết -> xóa sạch tuyến vòi đó & kiemMoCoi() rỗng
const st23 = taoMauXoa();
st23.thiet_bi.push({ id: 601, nhom: "xe", ma: "xuong_cuu_nan", lat: 16.464, lng: 107.591 });
st23.tuyen.push({ id: 99, xe: 1, viec_chay_id: 0, ra_xuong: 601, diem: [[16.4633, 107.5905], [16.464, 107.591]] });
// Kiểm phát hiện mồ côi khi tuyến trỏ ra_xuong không tồn tại
const st23Loi = taoMauXoa();
st23Loi.tuyen.push({ id: 99, xe: 1, viec_chay_id: 0, ra_xuong: 999, diem: [[16.4633, 107.5905], [16.464, 107.591]] });
const mc23Loi = N.kiemMoCoi(st23Loi);
N.xoaMonTrongTrangThai(st23, "tb", 601);
const mc23 = N.kiemMoCoi(st23);
const xoaTuyenXuong = !st23.tuyen.some(t => t.id === 99);
// Kiểm xóa xe cũng xóa sạch tuyến ra_xuong của xe đó
const st23Xe = taoMauXoa();
st23Xe.thiet_bi.push({ id: 601, nhom: "xe", ma: "xuong_cuu_nan", lat: 16.464, lng: 107.591 });
st23Xe.tuyen.push({ id: 99, xe: 1, viec_chay_id: 0, ra_xuong: 601, diem: [[16.4633, 107.5905], [16.464, 107.591]] });
N.xoaMonTrongTrangThai(st23Xe, "xe", 1);
const mc23Xe = N.kiemMoCoi(st23Xe);
kt("0419w Ca 23: xóa xuồng cứu nạn (hoặc xe) có tuyến ra_xuong -> xóa sạch tuyến liên kết & kiemMoCoi() rỗng",
  xoaTuyenXuong && mc23.length === 0 && mc23Loi.some(s => s.includes("thiếu xuồng ra_xuong 999")) && !st23Xe.tuyen.some(t => t.id === 99) && mc23Xe.length === 0,
  `xoaTuyenXuong=${xoaTuyenXuong}, mc23=${mc23.length}, mc23Loi=${mc23Loi.length}, mc23Xe=${mc23Xe.length}`);

// Ca 24 (0422v): 1. Đường băng (co_san=false) đứng trước 2. Cháy vùng -> cả kíp chiến sĩ (Số 1–4) mở đường băng trước tới t_xong, không chồng chéo phun nước trước t_xong
const kh24 = {
  nguoi: [{ so: 1, vai: "chi_huy" }, { so: 2, vai: "lai_xe" }, { so: 3, vai: "so_1" }, { so: 4, vai: "so_2" }, { so: 5, vai: "so_3" }, { so: 6, vai: "so_4" }],
  lich: [
    { nguoi: 1, vai: "chi_huy", viec: "xuống xe", tu_phut: 1.0, den_phut: 1.08, tu: P_X1, den: P_X1 },
    { nguoi: 1, vai: "chi_huy", viec: "chỉ huy chữa cháy", tu_phut: 1.5, den_phut: 60, tu: P_X1, den: P_LUA_9 },
    { nguoi: 2, vai: "lai_xe", viec: "xuống xe", tu_phut: 1.0, den_phut: 1.08, tu: P_X1, den: P_X1 },
    { nguoi: 2, vai: "lai_xe", viec: "điều khiển bơm", tu_phut: 1.3, den_phut: 60, tu: P_X1, den: P_X1 },
    { nguoi: 3, vai: "so_1", viec: "xuống xe", tu_phut: 1.0, den_phut: 1.08, tu: P_X1, den: P_X1 },
    { nguoi: 3, vai: "so_1", viec: "rải vòi", tu_phut: 1.08, den_phut: 1.8, tu: P_X1, den: P_LUA_9 },
    { nguoi: 3, vai: "so_1", viec: "phun nước", tu_phut: 1.8, den_phut: 60, tu: P_LUA_9, den: P_LUA_9 },
    { nguoi: 4, vai: "so_2", viec: "xuống xe", tu_phut: 1.0, den_phut: 1.08, tu: P_X1, den: P_X1 },
    { nguoi: 4, vai: "so_2", viec: "hỗ trợ cầm lăng", tu_phut: 1.8, den_phut: 60, tu: P_LUA_9, den: P_LUA_9 },
    { nguoi: 5, vai: "so_3", viec: "xuống xe", tu_phut: 1.0, den_phut: 1.08, tu: P_X1, den: P_X1 },
    { nguoi: 5, vai: "so_3", viec: "rải vòi", tu_phut: 1.08, den_phut: 1.8, tu: P_X1, den: P_LUA_9 },
    { nguoi: 6, vai: "so_4", viec: "xuống xe", tu_phut: 1.0, den_phut: 1.08, tu: P_X1, den: P_X1 },
    { nguoi: 6, vai: "so_4", viec: "trực vòi", tu_phut: 1.8, den_phut: 60, tu: P_X1, den: P_X1 },
  ],
};
N.raViecTheoGiao(kh24, {
  goc_xe: P_X1, huong_xe: 0, t_den: 1.0,
  viec_ds: [
    { loai_viec: "duong_bang", ten: "Đường băng (10 m)", p: P_NN_9, co_san: false, diem_bang: [P_NN_9, P_LUA_9], t_toi_xe: 1.2, t_xong_bang: 6.5 },
    { loai_viec: "chay_vung", ten: "Cháy vùng 1", p: P_LUA_9 },
  ],
  co_chay: true,
});
const cs24 = [3, 4, 5, 6];
const tatCaMoBang = cs24.every(so => kh24.lich.some(e => e.nguoi === so && /mở đường băng/i.test(e.viec || "") && e.den_phut >= 6.4));
const khongPhunSom = !kh24.lich.some(e => cs24.includes(e.nguoi) && /phun|cầm lăng|rải vòi/i.test(e.viec || "") && e.tu_phut < 6.49);
kt("0422v Ca 24: Đường băng (co_san=false) trước Cháy vùng -> cả 4 chiến sĩ mở đường băng xong (6,5') mới rải vòi & phun",
  tatCaMoBang && khongPhunSom && kh24.t_xong_duong_bang === 6.5,
  `tatCaMoBang=${tatCaMoBang}, khongPhunSom=${khongPhunSom}, t_xong=${kh24.t_xong_duong_bang}`);

console.log(hong ? hong + " ca HỎNG" : "Tất cả ĐẠT");
process.exit(hong ? 1 : 0);
