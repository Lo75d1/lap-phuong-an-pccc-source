# Tổng hợp công thức tính toán chữa cháy — Vòng 2 (Nhóm I, H, J)

Tổng cộng: **10 công thức** (không trùng lặp với vòng 1), ngày 28/11/2026.

## Nhóm I — Truyền nước / Tiếp nước (Bơm tiếp sức, Chở nước con thoi, Hút nước & Trụ nước)

### I.1. Khoảng cách tối đa giữa 2 xe bơm tiếp sức nối tiếp (hệ Nga / МЧС)
- **Công thức:** `L = ((H_H - (±Z_M + h_ВХ)) / h_Р.М.Л.) · 20  [m]; dạng cuộn vòi: N_ступ = (H_н - Z_м - H_вх) / (S_р · Q²)`
- **Ký hiệu & đơn vị:** L: khoảng cách giữa 2 xe bơm (m); N_ступ: số cuộn vòi 20 m giữa 2 bơm; H_H (H_н): cột áp bơm (m.c.n); Z_M: chênh cao địa hình (m); h_ВХ (H_вх): áp đầu vào tối thiểu ở bơm nhận (10 m.c.n bơm-bơm, 5 m.c.n vào téc); h_Р.М.Л. = S_р·Q²: tổn thất áp 1 cuộn vòi chính 20 m (m.c.n)
- **Nguồn:** Справочник по пожарной технике и тактике (МЧС России, 2002) & Сибирская ПСА ГПС МЧС России — **Trang:** AB_kursgo_s.pdf tr. 100–101 (Mục 4.5) & C_ru_sibpsa.pdf tr. 42
- **URL:** https://kursgo.ru/doc/Uch%20posobiya/Pozhar/12%20%D0%A1%D0%BF%D1%80%D0%B0%D0%B2%D0%BE%D1%87%D0%BD%D0%B8%D0%BA%20%D0%BF%D0%BE%20%D0%BF%D0%BE%D0%B6%D0%B0%D1%80%D0%BD%D0%BE%D0%B9%20%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B5%20%D0%B8%20%D1%82%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B5.pdf

### I.2. Số xe chữa cháy cần thiết cho tuyến bơm tiếp sức nối tiếp (hệ Nga / МЧС)
- **Công thức:** `N_M = [(1,2 · L_ОБЩ - L_Г) / L_М] + 1; khi dốc đều: N_M = [(h_M ± Z_M) / (H_H - h_ВХ)] + 1; dạng cuộn vòi: N_а = [(N_рмл - N_гол) / N_ступ] + 1`
- **Ký hiệu & đơn vị:** N_M (N_а): số xe bơm nối tiếp (xe, làm tròn lên); L_ОБЩ: khoảng cách từ nguồn nước đến đám cháy (m); 1,2: hệ số bù không thẳng; L_Г: khoảng cách từ xe đầu tiên đến đám cháy (m); L_М: khoảng cách giữa 2 xe bơm (m); h_M: tổng tổn thất đường chính (m.c.n)
- **Nguồn:** Справочник по пожарной технике и тактике (МЧС России, 2002) & Сибирская ПСА ГПС МЧС России — **Trang:** AB_kursgo_s.pdf tr. 101 (Mục 4.5) & C_ru_sibpsa.pdf tr. 42
- **URL:** https://kursgo.ru/doc/Uch%20posobiya/Pozhar/12%20%D0%A1%D0%BF%D1%80%D0%B0%D0%B2%D0%BE%D1%87%D0%BD%D0%B8%D0%BA%20%D0%BF%D0%BE%20%D0%BF%D0%BE%D0%B6%D0%B0%D1%80%D0%BD%D0%BE%D0%B9%20%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B5%20%D0%B8%20%D1%82%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B5.pdf

### I.3. Khoảng cách bơm và số bơm nối tiếp cho tuyến truyền nước dài (hệ Đức / HLFS)
- **Công thức:** `p_v = p_a - p_e;  E = ((p_v ± p_geo) / p_R) · 100;  p_ges = ±p_geo + p_R_ges + p_Str;  n_FP = p_ges / p_v`
- **Ký hiệu & đơn vị:** p_v: áp khả dụng của 1 bơm (bar, thường 8,5 bar cho FPN 10 bar và 6,5 bar cho FP 8 bar); p_a: áp đầu ra bơm (bar); p_e: áp đầu vào tối thiểu bơm nhận (1,5 bar); p_geo = H_geo / 10 (bar); p_R: tổn thất ma sát mỗi 100 m vòi B (bar/100 m); E: khoảng cách giữa 2 bơm (m); p_Str: áp đầu lăng (5 bar); n_FP: số bơm cần thiết
- **Nguồn:** Hessische Landesfeuerwehrschule (HLFS, 2019) — Löschwasserförderung — **Trang:** tr. 10, 12–14 (Mục 3.7, 4, 5, 6)
- **URL:** https://hlfs.hessen.de/sites/hlfs.hessen.de/files/2023-02/f-iv_lernu_loeschwasserfoerderung_v003.pdf

### I.4. Số xe bơm nối tiếp và áp suất đẩy từng bơm trong tuyến Relay (hệ Mỹ / San Diego)
- **Công thức:** `Number of pumps = (TFL ± GL/GG) / (Maximum PP - IP);  PP_relay = TFL_section + GL_section + IP`
- **Ký hiệu & đơn vị:** TFL: tổng tổn thất ma sát trên toàn tuyến (psi); GL/GG: tổn thất/tăng áp do chênh cao (±0,5 psi/ft); Maximum PP: áp đẩy tối đa cho phép theo áp thử vòi (psi); IP: áp đầu vào tối thiểu bơm nhận (20 psi); PP_relay: áp đẩy của mỗi bơm trung gian (psi)
- **Nguồn:** San Diego Fire-Rescue Department — Drill Manual Chapter 15 (2025) — **Trang:** tr. 79–81 (tr. 74–76 tài liệu)
- **URL:** https://www.sandiego.gov/sites/default/files/2025-03/fire-rescue-drill-manual-chapter-15.pdf

### I.5. Lưu lượng duy trì tối đa của xe chở nước con thoi (NFPA 1142 — Water Shuttle CFC)
- **Công thức:** `Q = (V / (A + T_1 + T_2 + B)) · k;  T = 0,65 + (60 / v) · D`
- **Ký hiệu & đơn vị:** Q: lưu lượng duy trì tối đa của 1 xe (gpm); V: dung tích téc xe (US gal); A: thời gian tại điểm xả gồm chạy 200 ft vào, xả và 200 ft ra (phút); T_1, T_2: thời gian chạy đi và về (phút); B: thời gian tại điểm nạp gồm chạy 200 ft vào, nạp và 200 ft ra (phút); k: hệ số hiệu dụng (0,9 cho xe xả trọng lực; 1,0 cho xe chân không/áp lực); v: tốc độ trung bình (khuyến nghị 35 mph); D: cự ly 1 chiều (dặm)
- **Nguồn:** FEMA/USFA/NFA R0227 (2014) & USFA EFO257396 (2021) dẫn NFPA 1142 Annex C (Eq. C.10a, C.10b) — **Trang:** I_usfa_nfpa1142_2.pdf tr. 21–22 & I_usfa_nfpa1142_1.pdf tr. 176
- **URL:** https://apps.usfa.fema.gov/pdf/efop/efo257396.pdf

### I.6. Số xe xi-téc cần thiết cho chở nước con thoi (hệ Nga / МЧС)
- **Công thức:** `N_АЦ = [(2 · τ_сл + τ_зап) / τ_расх] + A;  τ_сл = 60·L/V;  τ_зап = V_ц/Q_н;  τ_расх = V_ц/(n_ст·q_ст·60)`
- **Ký hiệu & đơn vị:** N_АЦ: số xe xi-téc cần thiết (xe); τ_сл: thời gian chạy 1 chiều (phút); L: cự ly nguồn nước–đám cháy (km); V: tốc độ trung bình (km/h); τ_зап: thời gian nạp nước (phút); V_ц: dung tích téc (lít); Q_н: lưu lượng bơm nạp (l/min); τ_расх: thời gian tiêu thụ hết 1 téc (phút); n_ст, q_ст: số lăng và lưu lượng 1 lăng (l/s); A: xe dự phòng (1 xe nếu L ≤ 4 km, 2 xe nếu L > 4 km)
- **Nguồn:** Справочник по пожарной технике и тактике (МЧС России, 2002) & Сибирская ПСА ГПС МЧС России — **Trang:** AB_kursgo_s.pdf tr. 105–106 (Mục 4.6) & C_ru_sibpsa.pdf tr. 42–43
- **URL:** https://kursgo.ru/doc/Uch%20posobiya/Pozhar/12%20%D0%A1%D0%BF%D1%80%D0%B0%D0%B2%D0%BE%D1%87%D0%BD%D0%B8%D0%BA%20%D0%BF%D0%BE%20%D0%BF%D0%BE%D0%B6%D0%B0%D1%80%D0%BD%D0%BE%D0%B9%20%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B5%20%D0%B8%20%D1%82%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B5.pdf

### I.7. Số xe chữa cháy cần thiết cho chở nước con thoi (hệ Đức / HLFS Pendelverkehr)
- **Công thức:** `n = (t_Rüst + t_Füll + t_Fahrt + t_Abgabe) / t_Abgabe`
- **Ký hiệu & đơn vị:** n: số xe chở nước đồng loại cần thiết (làm tròn lên); t_Rüst: tổng thời gian đấu nối/tháo dỡ (phút, mặc định 8 phút nếu không chuẩn bị trước); t_Füll: thời gian nạp đầy téc (phút); t_Fahrt: thời gian chạy khứ hồi 2 chiều (phút); t_Abgabe: thời gian xả hết nước tại hiện trường theo lưu lượng chữa cháy (phút)
- **Nguồn:** Hessische Landesfeuerwehrschule (HLFS, 2019) — Löschwasserförderung — **Trang:** tr. 34 & tr. 38 (Mục 14.3.6)
- **URL:** https://hlfs.hessen.de/sites/hlfs.hessen.de/files/2023-02/f-iv_lernu_loeschwasserfoerderung_v003.pdf

### I.8. Số xe chữa cháy cần bố trí trên trụ nước (hệ Nga / МЧС)
- **Công thức:** `N_м = Q_ф / (0,8 · Q_н)`
- **Ký hiệu & đơn vị:** N_м: số xe chữa cháy cần đặt trên các trụ nước (xe, làm tròn lên); Q_ф: tổng lưu lượng thực tế chữa cháy và bảo vệ (l/s); Q_н: lưu lượng danh định của bơm xe chữa cháy (l/s); 0,8: hệ số dự trữ công suất bơm (80%)
- **Nguồn:** Сибирская ПСА ГПС МЧС России & Ивановская ПСА ГПС МЧС России (2020) — **Trang:** C_ru_sibpsa.pdf tr. 47 (Mục 4.4.3) & DE_edufire37_t8_sbornik.pdf tr. 47 (công thức 28)
- **URL:** https://sibpsa.ru/docs/38.03.04/%D0%9C%D0%B5%D1%82%D0%BE%D0%B4%20%D0%BC%D0%B0%D1%82%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D1%8B/%D0%9C%D0%A0_%D0%9F%D0%BE%D0%B6%D0%B0%D1%80%D0%BD%D0%B0%D1%8F%20%D1%82%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B0.pdf

### I.9. Ước tính lưu lượng bơm ly tâm khi thay đổi áp suất đẩy (hệ Mỹ / San Diego)
- **Công thức:** `PD = (RC · RP) / GP`
- **Ký hiệu & đơn vị:** PD: lưu lượng đẩy ước tính tại áp mới (gpm); RC: lưu lượng danh định bơm (gpm); RP: áp suất danh định (150 psi khi hút hở 10 ft); GP: áp suất đẩy thực tế yêu cầu (psi)
- **Nguồn:** San Diego Fire-Rescue Department — Drill Manual Chapter 15 (2025) — **Trang:** tr. 85 (tr. 78 tài liệu)
- **URL:** https://www.sandiego.gov/sites/default/files/2025-03/fire-rescue-drill-manual-chapter-15.pdf
