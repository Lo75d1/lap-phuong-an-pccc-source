// Kiểm bộ tìm đường, hình vòi (duong_di.js). Chạy: node app/kiem_duong_di.js
const DD = require("./duong_di.js");
let hong = 0;
function gan(ten, ra, mong, sai) {
  const ok = Math.abs(ra - mong) <= sai;
  if (!ok) hong++;
  console.log((ok ? "ĐẠT " : "HỎNG") + " | " + ten + " | ra " + (+ra).toFixed(3) + ", mong " + mong + " ±" + sai);
}
const goc = [16.46, 107.59], H = DD.heToaDo(goc);
const ll = (x, y) => H.ll([x, y]), xy = p => H.xy(p);
// Nhà 10 × 10 m chắn giữa A (-20,0) và B (20,0)
const nha = [[ll(-5, -5), ll(5, -5), ll(5, 5), ll(-5, 5)]];
const A = ll(-20, 0), B = ll(20, 0);
const L = DD.taoLuoi({ diem: [A, B], nha, le_m: 0.4 });
const d = DD.timDuong(L, [A, B]);
const P = d.map(xy);
const xuyen = P.some((p, i) => i && [0.1, 0.3, 0.5, 0.7, 0.9].some(t => { const x = P[i - 1][0] + (p[0] - P[i - 1][0]) * t, y = P[i - 1][1] + (p[1] - P[i - 1][1]) * t; return Math.abs(x) < 5 && Math.abs(y) < 5; }));
gan("Đường đi không xuyên nhà (0 = đúng)", xuyen ? 1 : 0, 0, 0);
// Đi vòng sát mép nhà: nhà chắn tới ±5,6 m (lề 0,4 m + ô lưới) -> ngắn nhất ≈ 2 × hypot(14,4; 5,6) + 11,2 ≈ 42,1 m
gan("Đường vòng quanh nhà ngắn nhất 41–44 m", DD.daiPhang(P), 42.5, 1.5);
gan("Đầu, cuối đúng A và B (m)", Math.hypot(P[0][0] + 20, P[0][1]) + Math.hypot(P[P.length - 1][0] - 20, P[P.length - 1][1]), 0, 0.01);
// Bắt buộc qua cổng ở (0, 20): đường phải chạm cổng
const C = ll(0, 20);
const L2 = DD.timDuong(DD.taoLuoi({ diem: [A, B, C], nha }), [A, C, B]).map(xy);
gan("Đi qua cổng: điểm gần cổng nhất (m)", Math.min(...L2.map(p => Math.hypot(p[0], p[1] - 20))), 0, 0.01);
// Đích nằm trong nhà (lửa trong nhà): dừng ở mép nhà, không vào trong
const Ltrong = DD.timDuong(DD.taoLuoi({ diem: [A, ll(0, 0)], nha }), [A, ll(0, 0)]).map(xy);
const cuoi = Ltrong[Ltrong.length - 1];
gan("Lửa trong nhà: vòi dừng ở mép nhà (khoảng cách tới tường, m)", Math.max(Math.abs(cuoi[0]), Math.abs(cuoi[1])) - 5, 0.8, 0.8);
// Hình vòi: giữ đầu, cuối; dài hơn đường gốc chút ít (lượn + dự trữ), không quá 15 %
const V = DD.hinhVoi(d).map(xy);
gan("Hình vòi: giữ đầu nối bơm (m)", Math.hypot(V[0][0] - P[0][0], V[0][1] - P[0][1]), 0, 0.01);
gan("Hình vòi: giữ vị trí lăng (m)", Math.hypot(V[V.length - 1][0] - P[P.length - 1][0], V[V.length - 1][1] - P[P.length - 1][1]), 0, 0.01);
const tl = DD.daiPhang(V) / DD.daiPhang(P);
gan("Hình vòi dài hơn đường gốc 0–15 %", tl, 1.07, 0.08);
// Tường rào kín 30 × 30 m quanh lửa, cổng rộng 4 m ở cạnh nam (0, -15): đường từ ngoài phía bắc phải vòng xuống qua cổng
const rao = [[ll(-15, -15), ll(15, -15), ll(15, 15), ll(-15, 15), ll(-15, -15)]];
const N_ = ll(0, 25), F = ll(0, 0), G = ll(0, -15);
const Lr = DD.taoLuoi({ diem: [N_, F, G], rao, mo: [{ p: G, r_m: 2 }] });
const dr = DD.timDuong(Lr, [N_, F]).map(xy);
gan("Có rào: đường đi qua cổng (điểm gần cổng nhất, m)", Math.min(...dr.map(p => Math.hypot(p[0], p[1] + 15))), 0.5, 1.5);
gan("Có rào: đường vòng ≥ 60 m (thẳng chỉ 25 m)", DD.daiPhang(dr) >= 60 ? 1 : 0, 1, 0);
const xuyenRao = dr.some((p, i) => i && [0.2, 0.5, 0.8].some(t => { const x = dr[i - 1][0] + (p[0] - dr[i - 1][0]) * t, y = dr[i - 1][1] + (p[1] - dr[i - 1][1]) * t; return (Math.abs(Math.abs(y) - 15) < 0.2 && Math.abs(x) < 15 && Math.abs(x) > 2.2) || (Math.abs(Math.abs(x) - 15) < 0.2 && Math.abs(y) < 15); }));
gan("Có rào: không trèo qua rào (0 = đúng)", xuyenRao ? 1 : 0, 0, 0);
gan("Trong rào kín: lửa ở trong (1 = đúng)", DD.trongRao(F, rao) ? 1 : 0, 1, 0);
gan("Trong rào kín: điểm phía bắc ở ngoài (0 = đúng)", DD.trongRao(N_, rao) ? 1 : 0, 0, 0);
// Đích bị bao kín (rào kín không cổng quanh lửa): không bỏ cuộc vẽ đường thẳng, mà đi tới sát rào nhất
const raoKinKhongCong = [[ll(-6, -6), ll(6, -6), ll(6, 6), ll(-6, 6), ll(-6, -6)]];
const dk = DD.timDuong(DD.taoLuoi({ diem: [N_, F], rao: raoKinKhongCong }), [N_, F]);
gan("Đích bị bao kín: vẫn có đường (1 = đúng)", dk ? 1 : 0, 1, 0);
const ck = dk && xy(dk[dk.length - 1]);
gan("Đích bị bao kín: dừng sát rào phía ngoài (m tới tâm)", ck ? Math.hypot(ck[0], ck[1]) : 0, 7.3, 1.2);
// Vòng 8 (G1 + G3): tầm nhìn lửa qua rào kín vs qua cổng, tia nước dừng ở rào, cổng tự hút lên rào
const Lkin = DD.taoLuoi({ diem: [N_, F], rao: raoKinKhongCong });
gan("G1: rào kín không cổng → không thấy lửa (0 = đúng)", DD.nhinThayLua(Lkin, ll(0, -10), F, null) ? 1 : 0, 0, 0);
const pChan = DD.tiaChanTai(Lkin, ll(0, -10), F, null);
gan("G1: tia nước bị rào chặn dừng ở rào (m tới tâm)", pChan ? Math.hypot(...xy(pChan)) : 0, 6.4, 1.2);
gan("G1: nhìn qua cổng mở → thấy lửa (1 = đúng)", DD.nhinThayLua(Lr, ll(0, -20), F, null) ? 1 : 0, 1, 0);
const snap = DD.ganTrenRao(ll(0, -13.2), rao);
gan("G3: cổng cách rào 1,8 m → tự hút lên rào (d ≈ 1,8 m)", snap ? snap.d : 99, 1.8, 0.2);
// JOB-SUA-4 (Mục 2): Hai đám cháy nằm giữa đường — vòi và người đi vòng quanh vùng cháy (bán kính + đệm 2 m), số chỗ cắt lửa = 0
const lua1 = ll(0, 0), lua2 = ll(16, 0);
const pXe = ll(0, -18), pDich = ll(0, 18);
const dsLua = [{ tam: lua1, r: 6 }, { tam: lua2, r: 5 }];
const L_lua = DD.taoLuoi({ diem: [pXe, pDich, lua1, lua2], nha: dsLua.map(q => DD.hinhTronLua(q.tam, q.r + 2, 12)) });
const dNeLua = DD.timDuong(L_lua, [pXe, pDich]);
gan("JOB-SUA-4 Mục 2: đường đi vòng quanh 2 vùng cháy có đường (1 = đúng)", dNeLua && dNeLua.length >= 2 ? 1 : 0, 1, 0);
gan("JOB-SUA-4 Mục 2: số lần vòi/người cắt qua vùng cháy = 0", DD.catVungChay(dNeLua, dsLua), 0, 0);
// U3: Khung thân xe không được đè lên tường rào, nhà hay thân xe khác; nếu đè thì dayXeRaKhoiVatCan đẩy ra chỗ hợp lệ gần nhất
const raoU3 = [[ll(-20, -10), ll(20, -10)]];
const nhaU3 = [[ll(10, 10), ll(20, 10), ll(20, 20), ll(10, 20)]];
const xeKhacU3 = [[ll(-12, 2), ll(-9, 2), ll(-9, 10), ll(-12, 10)]];
const oU3 = { rao: raoU3, nha: nhaU3, xe_khac: xeKhacU3 };
gan("U3: xe thang đỗ đè lên rào -> không hợp lệ (0 = đúng)", DD.khungXeHopLe(ll(0, -10), 0, 10.5, 2.5, oU3) ? 1 : 0, 0, 0);
gan("U3: xe đỗ đè lên nhà -> không hợp lệ (0 = đúng)", DD.khungXeHopLe(ll(15, 15), 0, 7.5, 2.5, oU3) ? 1 : 0, 0, 0);
gan("U3: xe đỗ đè lên xe khác -> không hợp lệ (0 = đúng)", DD.khungXeHopLe(ll(-10.5, 6), 0, 7.5, 2.5, oU3) ? 1 : 0, 0, 0);
const dayU3 = DD.dayXeRaKhoiVatCan(ll(0, -10), 0, 10.5, 2.5, oU3);
gan("U3: đẩy xe thang đè rào ra chỗ hợp lệ gần nhất (1 = đúng)", dayU3.da_day && DD.khungXeHopLe(dayU3.p, 0, 10.5, 2.5, oU3) ? 1 : 0, 1, 0);
// V1: Xe thang hình vẽ 1,5x (15,75 × 3,75 m) với mâm xoay sát rào (lech_truoc = 3,85 m) -> sau khi đẩy không góc nào cắt rào
const oV1 = { rao: raoU3, nha: nhaU3, xe_khac: xeKhacU3, dem: 0.25, lech_truoc: 3.85 };
gan("V1: xe thang mâm xoay sát rào -> không hợp lệ (0 = đúng)", DD.khungXeHopLe(ll(0, -10.5), 0, 15.75, 3.75, oV1) ? 1 : 0, 0, 0);
const dayV1 = DD.dayXeRaKhoiVatCan(ll(0, -10.5), 0, 15.75, 3.75, oV1);
gan("V1: sau khi đẩy, toàn bộ 4 góc hình vẽ xe thang nằm trọn một phía rào (1 = đúng)", dayV1.da_day && DD.khungXeHopLe(dayV1.p, 0, 15.75, 3.75, oV1) ? 1 : 0, 1, 0);
// JOB-SUA-7 (Mục 2): Xe chữa cháy đỗ cách lửa 15 m, trụ nước ở phía bên kia -> vòi A không đi vào vòng bán kính lửa lớn nhất (6 m) + 5 m = 11 m
const luaA = ll(0, 0), xeA = ll(0, -15), truA = ll(0, 18);
const rCamA = Math.max(6 + 5, 15 - 1.5); // 13,5 m (sau lưng xe)
const LA = DD.taoLuoi({ diem: [xeA, truA, luaA], nha: [DD.hinhTronLua(luaA, rCamA, 16)] });
const dVoiA = DD.timDuong(LA, [truA, xeA]);
let minKcLuaA = Infinity;
if (dVoiA && dVoiA.length >= 2) {
  const HA = DD.heToaDo(luaA), P = dVoiA.map(HA.xy);
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, (-a[0] * dx - a[1] * dy) / l2)) : 0;
    minKcLuaA = Math.min(minKcLuaA, Math.hypot(a[0] + t * dx, a[1] + t * dy));
  }
}
gan("JOB-SUA-7 Mục 2: vòi A không đi vào vòng rMax+5 (11 m) — gần nhất " + minKcLuaA.toFixed(1) + " m", DD.catVungChay(dVoiA, [{ tam: luaA, r: 11 }]), 0, 0);
// JOB-SUA-22 Đợt 1: Mặt nước là vật cản, chỉ đi qua được ở cầu (bridge=yes); xe không đỗ dưới nước; bám mép nước gần nhất
const songPoly = [ll(-25, -4), ll(25, -4), ll(25, 4), ll(-25, 4)];
const boNam = ll(0, -12), boBac = ll(0, 12);
const LSong = DD.taoLuoi({ diem: [boNam, boBac, ll(-30, 0), ll(30, 0)], nuoc: [songPoly] });
const dVongSong = DD.timDuong(LSong, [boNam, boBac]);
const catSong = dVongSong.some(p => DD.trongDaGiac(p, songPoly));
gan("JOB-SUA-22 Đ1: không có cầu -> người/vòi đi vòng quanh sông (0 = không cắt nước, dài " + DD.daiPhang(dVongSong.map(xy)).toFixed(1) + " m)", catSong ? 1 : 0, 0, 0);
gan("JOB-SUA-22 Đ1: tia nước vẫn phun thẳng qua mặt nước mở (1 = thông suốt)", DD.nhinThayLua(LSong, boNam, boBac) ? 1 : 0, 1, 0);
const cauSong = [{ diem: [ll(0, -10), ll(0, 10)], rong_m: 6 }];
const LCau = DD.taoLuoi({ diem: [boNam, boBac, ll(-30, 0), ll(30, 0)], nuoc: [songPoly], cau: cauSong });
const dQuaCau = DD.timDuong(LCau, [boNam, boBac]);
gan("JOB-SUA-22 Đ1: có cầu (bridge=yes) -> đi thẳng qua cầu (~24 m)", DD.daiPhang(dQuaCau.map(xy)), 24, 2.5);
gan("JOB-SUA-22 Đ1: xe đỗ dưới sông -> không hợp lệ (0 = đúng)", DD.khungXeHopLe(ll(0, 0), 0, 7.5, 2.5, { nuoc: [songPoly] }) ? 1 : 0, 0, 0);
gan("JOB-SUA-22 Đ1: xe đỗ trên bờ -> hợp lệ (1 = đúng)", DD.khungXeHopLe(ll(0, -12), 0, 7.5, 2.5, { nuoc: [songPoly] }) ? 1 : 0, 1, 0);
gan("JOB-SUA-22 Đ1: xe đi qua trên cầu -> hợp lệ (1 = đúng)", DD.khungXeHopLe(ll(0, 0), 0, 7.5, 2.5, { nuoc: [songPoly], cau: cauSong }) ? 1 : 0, 1, 0);
const mepGan = DD.mepNuocGanNhat(ll(2, -9), [songPoly], 20);
gan("JOB-SUA-22 Đ1: bám mép nước gần nhất từ (2,-9) tới bờ y=-4 (cách 5 m)", mepGan ? mepGan.d : 999, 5, 0.2);
// JOB-SUA-22 Đợt 2: Lưới riêng trên mặt nước taoLuoiNuoc — xuồng chạy vòng khúc sông chữ L, 100% trên nước, không cắt qua đất liền
const songL = [ll(-20, -4), ll(20, -4), ll(20, 26), ll(10, 26), ll(10, 4), ll(-20, 4)];
const benXuong = ll(-16, 0), dichXuong = ll(15, 22);
const LNuoc = DD.taoLuoiNuoc({ diem: [benXuong, dichXuong], nuoc: [songL], o_m: 1.5 });
const dXuong = DD.timDuong(LNuoc, [benXuong, dichXuong]);
const lenDat = dXuong.some((p, i) => i && !DD.trongDaGiac([(dXuong[i - 1][0] + p[0]) / 2, (dXuong[i - 1][1] + p[1]) / 2], songL));
gan("JOB-SUA-22 Đ2: xuồng đi trên lưới nước vòng chữ L không cắt qua đất (0 = đúng, dài " + DD.daiPhang(dXuong.map(xy)).toFixed(1) + " m)", lenDat ? 1 : 0, 0, 0);
gan("JOB-SUA-22 Đ2: quãng xuồng vòng chữ L dài hơn đường chim bay (> 45 m)", DD.daiPhang(dXuong.map(xy)) > 45 ? 1 : 0, 1, 0);
// JOB-SUA-22 Đợt 2 mục 4 / Đợt 3 (Claude soát Đợt 1): Bờ biển coastline khép khung vùng -> cả mặt biển là nước, xuồng chạy xa bờ > 120 m được
const boBien = [ll(0, -80), ll(0, 80)]; // đi Nam -> Bắc: đất liền bên trái (x<0), biển bên phải (x>0)
const bboxBien = [ll(-120, -100)[0], ll(-120, -100)[1], ll(180, 100)[0], ll(180, 100)[1]];
const vungBien = DD.vungBienTuBoBien(boBien, bboxBien);
gan("JOB-SUA-22 Đ3 (coastline): điểm ngoài biển xa 140 m nằm TRONG mặt biển (1 = đúng)", DD.trongDaGiac(ll(140, 10), vungBien) ? 1 : 0, 1, 0);
gan("JOB-SUA-22 Đ3 (coastline): điểm trên đất liền (x=-30 m) nằm NGOÀI mặt biển (0 = đúng)", DD.trongDaGiac(ll(-30, 10), vungBien) ? 1 : 0, 0, 0);
const LBien = DD.taoLuoiNuoc({ diem: [ll(5, 0), ll(140, 20)], nuoc: [vungBien], o_m: 4 });
const dBien = DD.timDuong(LBien, [ll(5, 0), ll(140, 20)]);
gan("JOB-SUA-22 Đ3 (coastline): xuồng chạy từ sát bờ ra ngoài biển 140 m hợp lệ (1 = đúng)", (dBien && dBien.length >= 2 && DD.daiPhang(dBien.map(xy)) >= 130) ? 1 : 0, 1, 0);
// JOB-SUA-23: Thuyền neo giữa sông là vật cản cho xuồng cứu nạn -> xuồng đi vòng quanh thuyền
const songRong = [ll(-30, -15), ll(30, -15), ll(30, 15), ll(-30, 15)];
const thuyenChan = DD.khungXeLL(ll(0, 0), 0, 14, 4);
const LThuyen = DD.taoLuoiNuoc({ diem: [ll(-20, 0), ll(20, 0)], nuoc: [songRong], thuyen_can: [thuyenChan], o_m: 1.5 });
const dNeThuyen = DD.timDuong(LThuyen, [ll(-20, 0), ll(20, 0)]);
const catThuyen = dNeThuyen.some((p, i) => i && DD.trongDaGiac([(dNeThuyen[i - 1][0] + p[0]) / 2, (dNeThuyen[i - 1][1] + p[1]) / 2], thuyenChan));
gan("JOB-SUA-23: xuồng đi vòng quanh thuyền neo (0 = không cắt thân thuyền, dài " + DD.daiPhang(dNeThuyen.map(xy)).toFixed(1) + " m)", catThuyen ? 1 : 0, 0, 0);
console.log(hong ? hong + " ca HỎNG" : "Tất cả ĐẠT");
process.exit(hong ? 1 : 0);
