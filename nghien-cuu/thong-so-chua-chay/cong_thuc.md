# Tổng hợp công thức tính toán chữa cháy

Tổng cộng: **30 công thức** trích trực tiếp từ các tiêu chuẩn, sổ tay và nghiên cứu công khai (ngày 28/11/2026).

## Nhóm A — Vòi chữa cháy & Tổn thất áp lực

### A.1. Tổn thất áp lực trong đường vòi chữa cháy (hệ Nga / МЧС)
- **Công thức:** `H_Р.Л. = n · S · Q²`
- **Ký hiệu & đơn vị:** H_Р.Л.: tổn thất áp lực trên đường vòi (m.c.n); n: số cuộn vòi dài 20 m (cuộn); S: hệ số sức kháng thủy lực của 1 cuộn vòi 20 m theo đường kính và loại vòi (m·s²/l²); Q: lưu lượng nước qua đường vòi (l/s)
- **Nguồn:** Справочник по пожарной технике и тактике (МЧС России, 2002) — **Trang:** tr. 93 (tr. 140 sách), Mục 4.4
- **URL:** https://kursgo.ru/doc/Uch%20posobiya/Pozhar/12%20%D0%A1%D0%BF%D1%80%D0%B0%D0%B2%D0%BE%D1%87%D0%BD%D0%B8%D0%BA%20%D0%BF%D0%BE%20%D0%BF%D0%BE%D0%B6%D0%B0%D1%80%D0%BD%D0%BE%D0%B9%20%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B5%20%D0%B8%20%D1%82%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B5.pdf

### A.2. Tổn thất áp lực trong ống vòi rồng vải bạt (TCVN 4513:1988)
- **Công thức:** `H = K_p · q² · l`
- **Ký hiệu & đơn vị:** H (hay h): tổn thất áp lực trong ống vòi rồng (m.c.n); K_p: hệ số sức cản của ống vòi rồng (d=50 mm: 0,012; d=66 mm: 0,00385); q: lưu lượng cột nước chữa cháy (l/s); l: chiều dài ống vòi rồng (m)
- **Nguồn:** TCVN 4513:1988 - Cấp nước bên trong - Tiêu chuẩn thiết kế — **Trang:** Điều 6.19
- **URL:** https://caselaw.vn/van-ban-phap-luat/259769-tieu-chuan-viet-nam-tcvn-4513-1988-ve-cap-nuoc-ben-trong-%E2%80%93-tieu-chuan-thiet-ke-nam-1988-tinh-trang-hieu-luc-khong-xac-dinh

### A.3. Tổn thất áp lực ma sát vòi chữa cháy hệ Mỹ (IFSTA)
- **Công thức:** `FL = C · Q² · L`
- **Ký hiệu & đơn vị:** FL: tổn thất ma sát (psi); C: hệ số ma sát theo đường kính vòi (1½"=24; 1¾"=15,5; 2½"=2; 3" khớp 2½"=0,8; 4"=0,2; 5"=0,08); Q = GPM / 100 (trăm gallon/phút); L = chiều dài vòi (ft) / 100
- **Nguồn:** Colorado DFPC Driver Operator Pumper Chart (Jan 2020) & Sutter County Fire IFSTA Handout — **Trang:** tr. 2 (và AB_sutter_ifsta.pdf tr. 4)
- **URL:** https://cdpsdocs.state.co.us/dfpc/Website2.0/Sections/PQUAT/Proctor/DOPumper%20Chart%20Jan%202020.pdf

### A.4. Áp suất đẩy yêu cầu của bơm xe chữa cháy (IFSTA & МЧС)
- **Công thức:** `Mỹ: PP = NP + FL + Appliance ± Elevation ; Nga: H_Н = n_Р · h_Р.М.Л. ± Z_М + Z_СТ + H_РАЗВ`
- **Ký hiệu & đơn vị:** PP (EP): áp suất bơm (psi); NP: áp suất đầu lăng (psi); FL: tổn thất vòi (psi); Elevation: ±5 psi mỗi 10 ft chênh cao. Hệ Nga: H_Н: cột áp bơm (m.c.n); Z_М, Z_СТ: chênh cao địa hình và vị trí lăng (m); H_РАЗВ: cột áp tại ngã ba/đầu lăng (m.c.n)
- **Nguồn:** Colorado DFPC (2020) tr. 1–2 & Справочник МЧС России (2002) tr. 93 — **Trang:** tr. 1–2 (và AB_kursgo_s.pdf tr. 93)
- **URL:** https://cdpsdocs.state.co.us/dfpc/Website2.0/Sections/PQUAT/Proctor/DOPumper%20Chart%20Jan%202020.pdf

## Nhóm B — Lăng chữa cháy (Lưu lượng & Phản lực)

### B.1. Lưu lượng lăng tia đặc (Smooth Bore Discharge Formula - NFPA / IFSTA)
- **Công thức:** `GPM = 29,71 · D² · √NP  (dạng làm tròn IFSTA: GPM = 29,7 · d² · √NP)`
- **Ký hiệu & đơn vị:** GPM: lưu lượng nước (US gallon/phút); D (hay d): đường kính miệng lăng (inch); NP: áp suất tại miệng lăng đo bằng ống Pitot (psi)
- **Nguồn:** 2018 Akron Brass Catalog - Technical Data (trích NFPA FPH 17th & IFSTA 7th) & Colorado DFPC (2020) — **Trang:** tr. 25 (tr. 182 catalog) & AB_colorado_ifsta_c.pdf tr. 2
- **URL:** https://media.idexcorp.com/m/9c95e785cfe5bb1b/original/2018-Akron-Brass-Catalog-Technical-Data.pdf

### B.2. Lưu lượng lăng phun sương theo áp suất (Fog Nozzle Discharge Formula)
- **Công thức:** `GPM = Rated Flow · √(NP / Rated NP)`
- **Ký hiệu & đơn vị:** GPM: lưu lượng thực tế (US gallon/phút); Rated Flow: lưu lượng danh định của lăng (GPM); NP: áp suất đầu vào lăng thực tế (psi); Rated NP: áp suất danh định của lăng (thường 100 psi hoặc 75 psi)
- **Nguồn:** 2018 Akron Brass Catalog - Technical Data — **Trang:** tr. 26 (tr. 183 catalog)
- **URL:** https://media.idexcorp.com/m/9c95e785cfe5bb1b/original/2018-Akron-Brass-Catalog-Technical-Data.pdf

### B.3. Lưu lượng lăng Ru-lô theo hệ số K (BS EN 671-1:2012)
- **Công thức:** `Q = K · √(10 · P)`
- **Ký hiệu & đơn vị:** Q: lưu lượng nước (l/min); K: hệ số lưu lượng đặc trưng của miệng lăng (từ 9 đến 64 cho Ø4–12 mm); P: áp suất nước tại đầu vào (MPa; 10·P tương ứng áp suất tính bằng bar)
- **Nguồn:** BS EN 671-1:2012 — **Trang:** tr. 10 (tr. 8 tiêu chuẩn), Bảng 1 chú thích a
- **URL:** https://www.firequeen.co.uk/wp-content/uploads/2020/12/BS-EN-671-1-2012-Fixed-Firefighting-Systems-Hose-Systems-Hose-Reels.pdf

### B.4. Phản lực lăng tia đặc (Solid Bore Nozzle Reaction)
- **Công thức:** `NR = 1,57 · D² · NP`
- **Ký hiệu & đơn vị:** NR: lực phản lực lăng (lbf - pound-force; 1 lbf ≈ 4,448 N); D: đường kính miệng lăng (inch); NP: áp suất đầu lăng (psi)
- **Nguồn:** 2018 Akron Brass Catalog - Technical Data (trích NFPA FPH 17th & IFSTA 7th) — **Trang:** tr. 25 (tr. 182 catalog)
- **URL:** https://media.idexcorp.com/m/9c95e785cfe5bb1b/original/2018-Akron-Brass-Catalog-Technical-Data.pdf

### B.5. Phản lực lăng phun sương / hỗn hợp (Fog Nozzle Reaction)
- **Công thức:** `NR = 0,0505 · Q · √NP`
- **Ký hiệu & đơn vị:** NR: lực phản lực lăng (lbf); Q: lưu lượng phun (GPM); NP: áp suất đầu vào lăng (psi)
- **Nguồn:** 2018 Akron Brass Catalog - Technical Data (trích NFPA FPH 17th & IFSTA 7th) — **Trang:** tr. 26 (tr. 183 catalog)
- **URL:** https://media.idexcorp.com/m/9c95e785cfe5bb1b/original/2018-Akron-Brass-Catalog-Technical-Data.pdf

## Nhóm C — Bơm & Xe chữa cháy

### C.1. Thời gian làm việc của các lăng từ dung tích téc xe chữa cháy (không đấu nguồn nước)
- **Công thức:** `tau_rab = (V_c - sum(N_r * V_r)) / (sum(N_st * Q_st) * 60)`
- **Ký hiệu & đơn vị:** tau_rab: thời gian phun (phút); V_c: dung tích téc nước xe (lít); N_r: số cuộn vòi; V_r: thể tích nước trong 1 cuộn vòi (lít); N_st: số lăng; Q_st: lưu lượng 1 lăng (l/s)
- **Nguồn:** Strelov A.V. — Расчет основных показателей тактических возможностей пожарных подразделений (dẫn Terebnev V.V.) (C_ru_uchmao_tactics.pdf) — **Trang:** tr. 2
- **URL:** https://uchmao.ru/system/files/images/nauka/raschet_osnovnyh_pokazateley_harakterizuyushchih_takticheskie_vozmozhnosti_pozharnyh_podrazdeleniy_pri_tushenii_pozhara_v_zdaniyah_povyshennoy_etazhnosti.pdf

### C.2. Khoảng cách giới hạn cấp nước từ xe chữa cháy đặt tại nguồn nước
- **Công thức:** `L_pr = ((H_n - (H_st + H_razv +/- Z_m +/- Z_st)) / (S * Q^2)) * 20`
- **Ký hiệu & đơn vị:** L_pr: khoảng cách giới hạn (m); H_n: cột áp bơm (100 m.c.n cho АЦ-40); H_st: áp đầu lăng (40–60 m); H_razv: tổn thất chạc ba & vòi nhánh (10 m); Z_m, Z_st: độ cao địa hình & vị trí lăng (m); S: sức cản 1 cuộn vòi 20 m; Q: tổng lưu lượng đường vòi chính (l/s)
- **Nguồn:** Strelov A.V. — Расчет основных показателей тактических возможностей пожарных подразделений (C_ru_uchmao_tactics.pdf) — **Trang:** tr. 2
- **URL:** https://uchmao.ru/system/files/images/nauka/raschet_osnovnyh_pokazateley_harakterizuyushchih_takticheskie_vozmozhnosti_pozharnyh_podrazdeleniy_pri_tushenii_pozhara_v_zdaniyah_povyshennoy_etazhnosti.pdf

### C.3. Cột áp cần thiết trên bơm xe chữa cháy
- **Công thức:** `H_n = N_ruk * S * Q^2 +/- Z_m +/- Z_st + H_razv + H_st`
- **Ký hiệu & đơn vị:** H_n: cột áp bơm (m.c.n); N_ruk: số cuộn vòi đường chính; S: sức cản 1 cuộn vòi 20 m (D51: 0,15; D66: 0,035; D77: 0,015 theo Phụ lục 8 SIBPSA); Q: lưu lượng (l/s); Z_m, Z_st: chênh cao (m); H_razv: tổn thất chạc ba & nhánh (m); H_st: áp đầu lăng (m)
- **Nguồn:** Strelov A.V. (C_ru_uchmao_tactics.pdf) & SIBPSA (C_ru_sibpsa.pdf) — **Trang:** tr. 3 (SIBPSA tr. 61 Phụ lục 8)
- **URL:** https://uchmao.ru/system/files/images/nauka/raschet_osnovnyh_pokazateley_harakterizuyushchih_takticheskie_vozmozhnosti_pozharnyh_podrazdeleniy_pri_tushenii_pozhara_v_zdaniyah_povyshennoy_etazhnosti.pdf

### C.4. Số tiểu đội / xe chữa cháy cần huy động theo số lăng
- **Công thức:** `N_otd = N_st / n_st_otd`
- **Ký hiệu & đơn vị:** N_otd: số tiểu đội (xe chữa cháy cơ bản); N_st: tổng số lăng cần thiết; n_st_otd: số lăng 1 tiểu đội có thể triển khai
- **Nguồn:** Đại học Kiến trúc - Xây dựng Quốc gia Volgograd (VGASU) — Phương pháp tính toán chữa cháy (C_ru_vgasu_ac40.pdf) — **Trang:** tr. 5, 8
- **URL:** https://vgasu.ru/attachments/oi_klimenti-01.pdf

## Nhóm D — Cường độ phun & Lưu lượng chữa cháy cần thiết

### D.1. Lưu lượng nước chữa cháy yêu cầu theo diện tích đám cháy / diện tích chữa cháy (phương pháp Nga)
- **Công thức:** `Q_тр^т = S_п · I_тр (khi S_п ≤ S_т); Q_тр^т = S_т · I_тр (khi S_п > S_т); Q_тр = Q_тр^т + Q_тр^з`
- **Ký hiệu & đơn vị:** Q_тр^т: lưu lượng nước chữa cháy yêu cầu (l/s); Q_тр^з: lưu lượng nước bảo vệ (l/s); S_п: diện tích đám cháy (m²); S_т: diện tích chữa cháy (m²); I_тр: cường độ phun yêu cầu (l/(s·m²)); I_тр^з = I_тр/(2..4)
- **Nguồn:** Ивановская ПСА ГПС МЧС России (А.О. Семенов и др., 2020) — Организация пожаротушения и проведения аварийно-спасательных работ: практикум — **Trang:** tr. 22–23 (công thức 7–10)
- **URL:** https://new.edufire37.ru/document/t-8.pdf

### D.2. Số lăng chữa cháy yêu cầu (phương pháp Nga)
- **Công thức:** `N_ств^т = Q_тр^т / q_ств; N_ств^з = Q_тр^з / q_ств (làm tròn lên số nguyên)`
- **Ký hiệu & đơn vị:** N_ств^т, N_ств^з: số lăng chữa cháy và số lăng bảo vệ (cái); q_ств: lưu lượng một lăng (l/s)
- **Nguồn:** Ивановская ПСА ГПС МЧС России (А.О. Семенов и др., 2020) — Организация пожаротушения и проведения аварийно-спасательных работ: практикум — **Trang:** tr. 23 (công thức 11–12)
- **URL:** https://new.edufire37.ru/document/t-8.pdf

### D.3. Lượng chất tạo bọt dự trữ yêu cầu & thể tích chữa cháy của máy tạo bọt (phương pháp Nga)
- **Công thức:** `V_п-о = N_ГПС · q_п-о · T_туш · K; V_ств^туш = (V_пены · τ_расч) / K_раз.п`
- **Ký hiệu & đơn vị:** q_п-о: lưu lượng chất tạo bọt/lăng (l/s); T_туш, τ_расч: thời gian dập tắt tính toán (10 phút cho tràn/phòng, 15 phút cho bể chứa); K: hệ số dự trữ (K_п-о=3, K_вод=5); K_раз.п=3: hệ số phá hủy bọt
- **Nguồn:** ВолгГАСУ (Н.Ю. Клименти, 2013) — Методики расчета сил и средств для тушения пожаров — **Trang:** tr. 5–6
- **URL:** https://vgasu.ru/attachments/oi_klimenti-01.pdf

### D.4. Công thức National Fire Academy (NFA) Needed Fire Flow (Mỹ)
- **Công thức:** `NFF (gpm) = [(L × W) / 3] × % Involvement; (có công trình lân cận: +25% Basic Fire Flow cho mỗi hướng tiếp giáp); quy đổi SI: Q (l/min) ≈ A (m²) / 0,07`
- **Ký hiệu & đơn vị:** L, W: chiều dài, chiều rộng mặt bằng công trình (ft); % Involvement: tỷ lệ diện tích bị cháy (≤50% cho tấn công bên trong); giới hạn trần ≤10 ft, tổng lưu lượng ≤1.000 gpm (3.780 l/min)
- **Nguồn:** Ed Hartin (Command Competence) & Paul Grimwood (2005/2020) trích dẫn NFA — **Trang:** HTML + Grimwood p. 30
- **URL:** https://commandcompetence.com/post/estimating-required-fire-flow-the-national-fire-academy-formula/

### D.5. Công thức Iowa State University (Royer & Nelson) Rate-of-Flow (Mỹ)
- **Công thức:** `Required Volume (gal) = (L × W × H) / 200; Required Flow_30s (gpm) = (L × W × H) / 100`
- **Ký hiệu & đơn vị:** L, W, H: dài, rộng, cao gian phòng (ft); dựa trên giả thiết phun sương khống chế trong 30 giây, hiệu suất hóa hơi 90%
- **Nguồn:** Ed Hartin (Command Competence) trích dẫn Royer & Nelson (Iowa State Univ.) — **Trang:** HTML (iowa_volume_formula.png & iowa_flow_formula.png)
- **URL:** https://commandcompetence.com/post/estimating-required-fire-flow-the-iowa-formula/

### D.6. Công thức Grimwood Tactical Flow-Rate (UK) & Cân bằng nhiệt Barnett (SFPE NZ TP 2004-1)
- **Công thức:** `Q_TFR (l/min) = A × 4 (tải trọng văn phòng) hoặc A × 6 (tải trọng cao/cháy kết cấu); F (kg/s) = (η_fire × HRR) / (η_stream × 2,6 MJ/kg)`
- **Ký hiệu & đơn vị:** A: diện tích đám cháy (m², hiệu lực 50–600 m², trần 2,5 m); F: lưu lượng nước (kg/s ≈ l/s); HRR: tốc độ tỏa nhiệt (MW); η_fire ≈ 0,50; η_stream ≈ 0,50 (tia đặc) hoặc 0,75 (phun sương); 2,6 MJ/kg: nhiệt dung + ẩn nhiệt hóa hơi của nước từ 18°C lên 100°C
- **Nguồn:** Paul Grimwood (2005/2020) — Fire-fighting Flow-rate: Barnett (NZ) – Grimwood (UK) Formulae — **Trang:** pp. 26–30, 33
- **URL:** https://www.highrisefire.co.uk/docs/FLOW-RATE%20202004.pdf

### D.7. Lưu lượng thiết kế hệ thống Sprinkler theo mật độ phun (NFPA 13)
- **Công thức:** `Q_design (gpm) = Design Density (gpm/ft²) × Design Area (ft²)`
- **Ký hiệu & đơn vị:** Design Density & Design Area tra NFPA 13 (2025) Table 19.2.3.1.1 (0,10–0,40 gpm/ft² trên 1.500–2.500 ft²)
- **Nguồn:** NFPA 13 (2025) qua QRFS & Helonic — **Trang:** HTML (Section: Fire sprinkler hydraulic calculation basics)
- **URL:** https://blog.qrfs.com/479-fire-sprinkler-hydraulic-calculations-what-happened-to-density-area-curves/

## Nhóm E — Tốc độ cháy lan, Bán kính & Diện tích đám cháy

### E.1. Đường đi của lửa / bán kính đám cháy theo thời gian phát triển (phương pháp Nga)
- **Công thức:** `Khi t_р ≤ 10 phút: L_п = 0,5 · V_л^табл · t_р; Khi t_р > 10 phút (cháy tự do đến t_ср): L_п = 0,5 · V_л^табл · 10 + V_л^табл · (t_ср − 10); Giai đoạn khống chế thêm +0,5 · V_л^табл · t_лок`
- **Ký hiệu & đơn vị:** L_п (R_п): đường đi của ngọn lửa / bán kính đám cháy (m); V_л^табл: tốc độ cháy lan tuyến tính tra bảng (m/phút); t_р, t_ср: thời gian phát triển / cháy tự do (phút); t_лок: thời gian khống chế sau khi phun lăng đầu tiên (phút)
- **Nguồn:** Ивановская ПСА ГПС МЧС России (А.О. Семенов и др., 2020) — Организация пожаротушения и проведения аварийно-спасательных работ: практикум — **Trang:** tr. 11–12 (công thức 1–4)
- **URL:** https://new.edufire37.ru/document/t-8.pdf

### E.2. Diện tích, chu vi và mặt trận đám cháy theo hình dạng hình học (phương pháp Nga)
- **Công thức:** `Tròn 360°: S_п = π·L_п², P_п = Φ_п = 2π·L_п; Góc 90°: S_п = (1/4)π·L_п², Φ_п = (1/2)π·L_п; Bán nguyệt 180°: S_п = (1/2)π·L_п², Φ_п = π·L_п; Góc 270°: S_п = (3/4)π·L_п², Φ_п = (3/2)π·L_п; Chữ nhật: S_п = a·L_п, P_п = 2(a+L_п), Φ_п = a`
- **Ký hiệu & đơn vị:** S_п: diện tích đám cháy (m²); P_п: chu vi đám cháy (m); Φ_п: mặt trận đám cháy (m); L_п: bán kính/quãng đường cháy lan (m); a: bề rộng gian phòng (m)
- **Nguồn:** Ивановская ПСА ГПС МЧС России (А.О. Семенов и др., 2020) — Организация пожаротушения и проведения аварийно-спасательных работ: практикум — **Trang:** tr. 98 (Приложение 2)
- **URL:** https://new.edufire37.ru/document/t-8.pdf

### E.3. Diện tích chữa cháy S_т theo chiều sâu chữa cháy h_т (phương pháp Nga)
- **Công thức:** `Tròn 360° (khi L_п > h_т): S_т = π·h_т·(2·L_п − h_т); Góc α (90°/180°/270°): S_т = (α/360)·π·h_т·(2·L_п − h_т); Chữ nhật theo mặt trận: S_т = n·a·h_т; Chữ nhật theo chu vi: S_т = 2·h_т·(a + b − 2·h_т)`
- **Ký hiệu & đơn vị:** S_т: diện tích chữa cháy (m²); h_т: chiều sâu chữa cháy (5 m lăng cầm tay, 10 m lăng giá); n: số hướng triển khai lăng; khi L_п, a, b ≤ h_т thì S_т = S_п
- **Nguồn:** Ивановская ПСА ГПС МЧС России (А.О. Семенов и др., 2020) — Организация пожаротушения и проведения аварийно-спасательных работ: практикум — **Trang:** tr. 99 (Приложение 3)
- **URL:** https://new.edufire37.ru/document/t-8.pdf

## Nhóm F — Ống hút & Trụ nước chữa cháy

### F.1. Hệ số tổn hao áp suất trong trụ nước chữa cháy (TCVN 6379:2024)
- **Công thức:** `S = Δh / Q^2`
- **Ký hiệu & đơn vị:** S: hệ số tổn hao áp suất (s^2/m^5, <= 1,2e3); Δh: tổn thất cột áp qua trụ (m); Q: lưu lượng nước (m^3/s)
- **Nguồn:** Dự thảo TCVN 6379:2024 — **Trang:** p.9, Mục 5.8
- **URL:** https://pccc.io/Portals/0/VBPL/D%E1%BB%B0%20TH%E1%BA%A2O/1.%20D%E1%BB%B1%20th%E1%BA%A3o%20TCVN%20tr%E1%BB%A5%20n%C6%B0%E1%BB%9Bc%20ch%E1%BB%AFa%20ch%C3%A1y%20-%20Xin%20%20%C3%BD%20ki%E1%BA%BFn%20%C4%91%E1%BB%8Ba%20ph%C6%B0%C6%A1ng.pdf

### F.2. Tổn thất cột áp trong đường vòi khi bố trí trụ nước mạng áp suất cao (СП 8.13130.2020)
- **Công thức:** `h = S_p * n * q^2`
- **Ký hiệu & đơn vị:** h: tổn thất cột áp (m.c.n); S_p: sức kháng 1 cuộn vòi ((s/L)^2·m); n: số cuộn vòi; q: lưu lượng tính toán (L/s)
- **Nguồn:** СП 8.13130.2020 — **Trang:** Mục 8.11, Công thức (2)
- **URL:** https://files.stroyinf.ru/Data2/1/4293722/4293722258.htm

### F.3. Công thức Freeman / Underwriters tính lưu lượng xả trụ nước chữa cháy (NFPA 291)
- **Công thức:** `Q = 29,83 * C * d^2 * sqrt(P) * N`
- **Ký hiệu & đơn vị:** Q: lưu lượng xả (gpm); C: hệ số miệng xả (0,90 trơn tròn / 0,80 vuông / 0,70 nhô); d: đường kính họng (in); P: áp suất ống Pitot (psi); N: số họng xả
- **Nguồn:** University of Tennessee MTAS-2062 (viện dẫn NFPA 291 & IFSTA) — **Trang:** MTAS-2062 HTML
- **URL:** https://www.mtas.tennessee.edu/reference/conducting-fire-flow-test

### F.4. Công thức Hazen-Williams tính lưu lượng chữa cháy khả dụng tại áp suất dư 20 psi (NFPA 291)
- **Công thức:** `AFF = Q * ((S - 20) / (S - R))^0,54`
- **Ký hiệu & đơn vị:** AFF: lưu lượng khả dụng tại 20 psi (gpm); Q: lưu lượng đo khi thử (gpm); S: áp suất tĩnh (psi); R: áp suất dư khi xả (psi)
- **Nguồn:** University of Tennessee MTAS-2062 (viện dẫn NFPA 291 & ISO FSRS) — **Trang:** MTAS-2062 HTML
- **URL:** https://www.mtas.tennessee.edu/reference/conducting-fire-flow-test

### F.5. Áp suất đẩy ròng của bơm ly tâm khi cấp từ nguồn có áp (trụ nước)
- **Công thức:** `NPDP = PDP - P_intake`
- **Ký hiệu & đơn vị:** NPDP: áp suất đẩy ròng (psi); PDP: áp suất đầu ra bơm (psi); P_intake: áp suất đầu vào từ trụ nước (psi)
- **Nguồn:** Alabama Fire College Basic Pump Operations Manual (2013) — **Trang:** p.28 (trang in 27), Equation E
- **URL:** https://www.alabamafirecollege.org/wp-content/uploads/basic-pump-operations-instructor-manual-rev-7-29-13.pdf

## Nhóm G — Thời gian triển khai & Di chuyển

### G.1. Phương trình RAND/ISO ước tính thời gian di chuyển xe chữa cháy
- **Công thức:** `T = 0,65 + K * D (chuẩn ISO: T = 0,65 + 1,7 * D)`
- **Ký hiệu & đơn vị:** T: thời gian di chuyển (phút); 0,65: hằng số gia tốc 2 000 ft đầu (phút); K: hệ số theo tốc độ trung bình (K=1,7 ứng với 35 mph); D: quãng đường (dặm)
- **Nguồn:** University of Tennessee MTAS-1936 (viện dẫn RAND Institute & ISO) — **Trang:** MTAS-1936 HTML
- **URL:** https://www.mtas.tennessee.edu/reference/estimating-travel-time-fire-apparatus

### G.2. Mô hình thời gian di chuyển thực nghiệm 2 chế độ của FDNY (RAND R-1449-NYC)
- **Công thức:** `T(D) = 2,88 * sqrt(D) [D <= 0,88 mi]; T(D) = 1,35 + 1,53 * D [D > 0,88 mi]`
- **Ký hiệu & đơn vị:** T(D): thời gian di chuyển (phút); D: cự ly di chuyển (dặm)
- **Nguồn:** RAND Report R-1449-NYC (Kolesar & Walker, 1974) — **Trang:** p. v (PDF p.7)
- **URL:** https://www.rand.org/content/dam/rand/pubs/reports/2006/R1449.pdf
