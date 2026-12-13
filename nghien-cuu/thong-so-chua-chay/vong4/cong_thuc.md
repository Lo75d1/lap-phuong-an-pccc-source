# Tổng hợp công thức vật liệu cháy, HRR & nhiệt độ đám cháy — Vòng 4 (Nhóm L1–L5)

Tổng cộng: **19 công thức**, ngày 28/11/2026.

## Nhóm L1 — Tốc độ cháy khối lượng chất rắn

### L1.1. Công suất tỏa nhiệt (HRR) từ tốc độ cháy khối lượng
- **Công thức:** `Q_dot = m_dot'' * Delta_H_c_eff * (1 - exp(-k*beta*D)) * A_f`
- **Ký hiệu & đơn vị:** Q_dot: công suất tỏa nhiệt (kW); m_dot'': tốc độ cháy khối lượng riêng (kg/(m2*s)); Delta_H_c_eff: nhiệt trị hiệu dụng (kJ/kg); k*beta: hằng số tắt bức xạ thực nghiệm (m^-1); D: đường kính đám cháy (m); A_f: diện tích bề mặt cháy (m2)
- **Nguồn:** U.S. NRC NUREG-1805 Final Report (2004), Chapter 3 — **Trang:** PDF tr. 151-152 (tr. 3-3 đến 3-4)
- **URL:** https://www.nrc.gov/docs/ML0432/ML043290075.pdf

### L1.2. Thời gian cháy của nhiên liệu rắn
- **Công thức:** `t_solid = (m_fuel * Delta_H_c) / (Q_dot'' * A_fuel)`
- **Ký hiệu & đơn vị:** t_solid: thời gian cháy (s); m_fuel: khối lượng chất cháy rắn (kg); Delta_H_c: nhiệt trị hiệu dụng (kJ/kg); Q_dot'': công suất tỏa nhiệt riêng trên đơn vị diện tích sàn (kW/m2); A_fuel: diện tích sàn lộ thiên của chất cháy (m2)
- **Nguồn:** U.S. NRC NUREG-1805 Final Report (2004), Chapter 8, Eq. (8-3) — **Trang:** PDF tr. 298 (tr. 8-2)
- **URL:** https://www.nrc.gov/docs/ML0432/ML043290075.pdf

## Nhóm L2 — Nhiệt trị & Hiệu chỉnh độ ẩm

### L2.1. Hiệu chỉnh nhiệt trị thấp theo độ ẩm vật liệu (EN 1991-1-2)
- **Công thức:** `H_u = H_u0 * (1 - 0.01 * u) - 0.025 * u`
- **Ký hiệu & đơn vị:** H_u: nhiệt trị thấp thực tế (MJ/kg); H_u0: nhiệt trị thấp của vật liệu khô tuyệt đối (MJ/kg); u: độ ẩm tính theo phần trăm khối lượng khô (%)
- **Nguồn:** EN 1991-1-2:2002, Annex E, Clause E.2.4, Eq. (E.4) — **Trang:** PDF tr. 50 (tr. 48)
- **URL:** https://www.phd.eng.br/wp-content/uploads/2015/12/en.1991.1.2.2002.pdf

### L2.2. Nhiệt trị theo nguyên lý tiêu thụ oxy trong FDS
- **Công thức:** `Delta_h = (nu_O2 * W_O2) / (nu_F * W_F) * EPUMO2`
- **Ký hiệu & đơn vị:** Delta_h: nhiệt trị (kJ/kg); nu_O2, nu_F: hệ số tỷ lượng của O2 và nhiên liệu; W_O2, W_F: khối lượng mol; EPUMO2: năng lượng tỏa ra trên 1 kg O2 tiêu thụ (mặc định 13100 kJ/kg)
- **Nguồn:** NIST FDS User's Guide (v6.11.2), Sec. 13.2.2, Eq. (13.2) — **Trang:** PDF tr. 204 (tr. 170)
- **URL:** https://github.com/firemodels/fds/releases/download/FDS-6.11.2/FDS_User_Guide.pdf

## Nhóm L3 — Công suất tỏa nhiệt (HRR), Phát triển t² & Tải trọng cháy

### L3.1. Công suất tỏa nhiệt đám cháy phát triển theo bình phương thời gian (t²) — Eurocode
- **Công thức:** `Q(t) = 10^6 * (t / t_α)^2  [W]  (tương đương Q(t) = α * t^2 [kW], với α = 1000 / t_α^2)`
- **Ký hiệu & đơn vị:** Q(t): công suất tỏa nhiệt tại thời điểm t [W hoặc kW]; t: thời gian từ lúc bắt cháy [s]; t_α: thời gian đạt 1 MW (600 s Chậm, 300 s Trung bình, 150 s Nhanh, 75 s Rất nhanh) [s]; α: hệ số phát triển đám cháy [kW/s²]
- **Nguồn:** BS EN 1991-1-2:2002, Annex E.4, Eq. (E.5) — **Trang:** PDF tr. 53 (doc tr. 51)
- **URL:** https://www.phd.eng.br/wp-content/uploads/2015/12/en.1991.1.2.2002.pdf

### L3.2. Công suất tỏa nhiệt đám cháy t² theo mốc chuẩn 1054 kW (1000 BTU/s) — CFAST/NFPA
- **Công thức:** `Q_dot(t) = Q_dot_peak * (t / t_peak)^2  [kW]`
- **Ký hiệu & đơn vị:** Q_dot(t): công suất tỏa nhiệt tại thời điểm t [kW]; Q_dot_peak: 1054 kW (1000 BTU/s); t_peak: 600 s (Slow), 300 s (Medium), 150 s (Fast), 75 s (Ultra-fast) [s]
- **Nguồn:** NIST TN 1889v2 (CFAST User's Guide), Section 7.3, Eq. (7.2) — **Trang:** PDF tr. 45–46 (doc tr. 27–28)
- **URL:** https://nvlpubs.nist.gov/nistpubs/TechnicalNotes/NIST.TN.1889v2.pdf

### L3.3. Công suất tỏa nhiệt cực đại chế độ cháy khống chế nhiên liệu
- **Công thức:** `Q_max = RHR_f * A_fi  [kW]`
- **Ký hiệu & đơn vị:** Q_max: công suất tỏa nhiệt cực đại giai đoạn ổn định [kW]; RHR_f: công suất tỏa nhiệt cực đại trên 1 m² diện tích cháy (Table E.5: 250 hoặc 500 kW/m²) [kW/m²]; A_fi: diện tích cháy cực đại [m²]
- **Nguồn:** BS EN 1991-1-2:2002, Annex E.4(5) — **Trang:** PDF tr. 53 (doc tr. 51)
- **URL:** https://www.phd.eng.br/wp-content/uploads/2015/12/en.1991.1.2.2002.pdf

### L3.4. Công suất tỏa nhiệt cực đại chế độ cháy khống chế thông gió
- **Công thức:** `Q_max = 0.10 * m * H_u * A_v * sqrt(h_eq)  [MW]`
- **Ký hiệu & đơn vị:** m: hệ số cháy (0,8 với vật liệu xenlulo); H_u: nhiệt trị ròng của gỗ (17,5 MJ/kg); A_v: diện tích lỗ mở thông gió [m²]; h_eq: chiều cao trung bình các lỗ mở [m]
- **Nguồn:** BS EN 1991-1-2:2002, Annex E.4(8), Eq. (E.6) — **Trang:** PDF tr. 54 (doc tr. 52)
- **URL:** https://www.phd.eng.br/wp-content/uploads/2015/12/en.1991.1.2.2002.pdf

### L3.5. Mật độ tải trọng cháy đặc trưng trên đơn vị diện tích sàn
- **Công thức:** `q_f,k = sum(M_k,i * H_ui * psi_i) / A_f  [MJ/m²]`
- **Ký hiệu & đơn vị:** M_k,i: khối lượng vật liệu cháy thứ i [kg]; H_ui: nhiệt trị ròng của vật liệu i [MJ/kg]; psi_i: hệ số đánh giá tải trọng cháy được bảo vệ; A_f: diện tích sàn khoang cháy [m²]
- **Nguồn:** BS EN 1991-1-2:2002, Annex E.2.2, Eq. (E.3) — **Trang:** PDF tr. 50 (doc tr. 48)
- **URL:** https://www.phd.eng.br/wp-content/uploads/2015/12/en.1991.1.2.2002.pdf

### L3.6. Ước tính nhanh Peak HRR đồ nội thất bọc nệm từ vật liệu cấu thành
- **Công thức:** `q_fs = 210 * (fabric_factor) * (padding_factor) * (mass_factor) * (frame_factor) * (style_factor)  [kW]`
- **Ký hiệu & đơn vị:** fabric_factor: 1,0 (nhựa nhiệt dẻo), 0,4 (xenlulo/cotton), 0,25 (PVC); padding_factor: 1,0 (mút PU/latex), 0,4 (bông/neoprene); mass_factor: khối lượng cháy được [kg]; frame_factor: 1,66 (không cháy), 0,58 (nhựa chảy), 0,30 (gỗ), 0,18 (nhựa than hóa); style_factor: 1,0 (phẳng) đến 1,5 (cầu kỳ)
- **Nguồn:** NIST Handbook 146 Vol. 2 (HAZARD I v1.1), Section 5.1.2.1, Eq. (2) & Table 16 — **Trang:** PDF tr. 90–91 (doc tr. 70–71)
- **URL:** https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nisthandbook146v2-1991.pdf

### L3.7. Thời gian cháy tam giác (Triangle base width) của đồ nội thất bọc nệm
- **Công thức:** `t_b = C_e * m * Delta_h_c / q_fs  [s]`
- **Ký hiệu & đơn vị:** t_b: thời gian cháy cơ sở [s]; C_e: 1,3 (khung gỗ) hoặc 1,8 (khung kim loại/nhựa); m: khối lượng cháy được [kg]; Delta_h_c: nhiệt trị cháy hiệu dụng [kJ/kg]; q_fs: Peak HRR ước tính [kW]
- **Nguồn:** NIST Handbook 146 Vol. 2 (HAZARD I v1.1), Section 5.1.2.1, Eq. (3) — **Trang:** PDF tr. 91 (doc tr. 71)
- **URL:** https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nisthandbook146v2-1991.pdf

## Nhóm L4 — Đường cháy tiêu chuẩn (ISO 834, Hydrocarbon, External) & Nhiệt độ đám cháy

### L4.1. Đường cháy tiêu chuẩn ISO 834 / EN 1991-1-2 / TCVN 9311-1:2012
- **Công thức:** `Theta_g = 20 + 345 * log10(8*t + 1)`
- **Ký hiệu & đơn vị:** Theta_g: nhiệt độ khí trong khoang cháy (°C); t: thời gian từ lúc bắt đầu cháy (phút); T0 = 20 °C; hệ số đối lưu alpha_c = 25 W/(m²·K)
- **Nguồn:** BS EN 1991-1-2:2002 (Mục 3.2.1, Eq. 3.4) & EU JRC Eurocodes Handbook 1 — **Trang:** PDF tr. 26 (Mục 3.2.1)
- **URL:** https://www.phd.eng.br/wp-content/uploads/2015/12/en.1991.1.2.2002.pdf

### L4.2. Đường cháy tiêu chuẩn ГОСТ 30247.0-94 (ИСО 834-75)
- **Công thức:** `T - T0 = 345 * lg(8*t + 1)`
- **Ký hiệu & đơn vị:** T: nhiệt độ trong lò thử nghiệm tại thời điểm t (°C); T0: nhiệt độ ban đầu trong lò bằng nhiệt độ môi trường (°C); t: thời gian thử nghiệm (phút)
- **Nguồn:** ГОСТ 30247.0-94 (Mục 6.1, Eq. 1) — **Trang:** PDF tr. 6 (Mục 6.1)
- **URL:** https://files.stroyinf.ru/Data/95/9594.pdf

### L4.3. Đường cháy ngoài nhà (External fire curve — EN 1991-1-2)
- **Công thức:** `Theta_g = 660 * (1 - 0.687 * exp(-0.32*t) - 0.313 * exp(-3.8*t)) + 20`
- **Ký hiệu & đơn vị:** Theta_g: nhiệt độ khí gần cấu kiện bên ngoài (°C); t: thời gian (phút); tiệm cận 680 °C; hệ số đối lưu alpha_c = 25 W/(m²·K)
- **Nguồn:** BS EN 1991-1-2:2002 (Mục 3.2.2, Eq. 3.5) — **Trang:** PDF tr. 26-27 (Mục 3.2.2)
- **URL:** https://www.phd.eng.br/wp-content/uploads/2015/12/en.1991.1.2.2002.pdf

### L4.4. Đường cháy Hydrocarbon (Hydrocarbon temperature-time curve — EN 1991-1-2)
- **Công thức:** `Theta_g = 1080 * (1 - 0.325 * exp(-0.167*t) - 0.675 * exp(-2.5*t)) + 20`
- **Ký hiệu & đơn vị:** Theta_g: nhiệt độ khí trong khoang cháy hydrocarbon (°C); t: thời gian (phút); tiệm cận 1100 °C; hệ số đối lưu alpha_c = 50 W/(m²·K)
- **Nguồn:** BS EN 1991-1-2:2002 (Mục 3.2.3, Eq. 3.6) — **Trang:** PDF tr. 27 (Mục 3.2.3)
- **URL:** https://www.phd.eng.br/wp-content/uploads/2015/12/en.1991.1.2.2002.pdf

### L4.5. Đường cháy âm ỉ (Smouldering fire curve — EU ID 2)
- **Công thức:** `T3(t) = 154 * t^0.25 + 20`
- **Ký hiệu & đơn vị:** T3: nhiệt độ khí đám cháy âm ỉ (°C); t: thời gian (phút)
- **Nguồn:** EU JRC Eurocodes Handbook 1 (Chapter IV, Attachment 1) — **Trang:** PDF tr. 55
- **URL:** https://eurocodes.jrc.ec.europa.eu/sites/default/files/2021-12/handbook1.pdf

### L4.6. Dạng xấp xỉ lũy thừa đường cháy tiêu chuẩn (Nga — Академия ГПС МЧС)
- **Công thức:** `t_p_st = 500 * tau^0.15`
- **Ký hiệu & đơn vị:** t_p_st: nhiệt độ đám cháy tiêu chuẩn (°C); tau: thời gian cháy (phút)
- **Nguồn:** Теребнев & Подгрушный — Пожарная тактика (Академия ГПС МЧС, 2012) — **Trang:** PDF tr. 28 (tr. 27 sách)
- **URL:** http://nucfps.ru/libraryFiles/d11_2012poz%20takt.pdf

## Nhóm L5 — Hiệu suất sinh khói (soot) & khí CO

### L5.1. Khối lượng hạt khói (muội than) sinh ra và tầm nhìn trong khói
- **Công thức:** `M_p = y_p * M_f ; S = K / (alpha_m * (M_p / V))`
- **Ký hiệu & đơn vị:** M_p: khối lượng hạt khói sinh ra (kg); y_p: hiệu suất sinh khói (kg/kg); M_f: khối lượng nhiên liệu cháy (kg); S: tầm nhìn (m); K: hằng số tỷ lệ (8 cho biển phát sáng, 3 cho biển phản quang); alpha_m: hệ số tắt bức xạ riêng (m2/kg); V: thể tích khoang khói (m3)
- **Nguồn:** U.S. NRC NUREG-1805 Final Report (2004), Chapter 18, Eq. (18-1)–(18-3) — **Trang:** PDF tr. 529-530 (tr. 18-3 đến 18-4)
- **URL:** https://www.nrc.gov/docs/ML0432/ML043290075.pdf

### L5.2. Hệ số tỷ lượng CO và muội than từ hiệu suất sinh khí trong FDS
- **Công thức:** `nu_CO = (W_F / W_CO) * y_CO ; nu_s = (W_F / W_s) * y_s`
- **Ký hiệu & đơn vị:** nu_CO, nu_s: hệ số tỷ lượng mol của CO và muội than; W_F, W_CO, W_s: khối lượng mol của nhiên liệu, CO và muội than; y_CO: hiệu suất sinh CO (kg/kg); y_s: hiệu suất sinh khói (kg/kg)
- **Nguồn:** NIST FDS User's Guide (v6.11.2), Sec. 13.2.1, Eq. (13.1) — **Trang:** PDF tr. 202 (tr. 168)
- **URL:** https://github.com/firemodels/fds/releases/download/FDS-6.11.2/FDS_User_Guide.pdf
