# Tổng hợp công thức CNCH & An toàn hiện trường — Vòng 5 (Phần M & N)

Tổng cộng: **14 công thức**, ngày 28/11/2026.

## Nhóm M4 — Cứu nạn sông nước & Lặn (Độ nguy hiểm lũ, tiêu thụ khí bình lặn)

### M4.1. Chỉ số nguy hiểm ngập lụt đối với con người (UK DEFRA Flood Hazard Rating)
- **Công thức:** `HR = d * (v + 0.5) + DF`
- **Ký hiệu & đơn vị:** HR: chỉ số nguy hiểm lũ (<0,75 Thấp; 0,75–1,25 Trung bình; 1,25–2,5 Đáng kể; >2,5 Cực kỳ nguy hiểm); d: độ sâu nước ngập (m); v: vận tốc dòng chảy (m/s); DF: hệ số mảnh vỡ (0 / 0,5 / 1 theo loại đất & độ sâu)
- **Nguồn:** UK DEFRA / Environment Agency — Flood Risks to People Phase 2 Guidance Document (FD2321/TR2) — **Trang:** tr.32 (doc p.24) & tr.42 (doc p.34)
- **URL:** https://assets.publishing.service.gov.uk/media/602bbc3de90e07055f646148/Flood_risks_to_people_-_Phase_2_Guidance_Document_Technical_report.pdf

### M4.2. Tốc độ tiêu thụ khí quy đổi mặt nước (SAC — Surface Air Consumption Rate)
- **Công thức:** `SAC = (Delta_P / t) / ATA`
- **Ký hiệu & đơn vị:** SAC: tốc độ sụt áp bình quy đổi mặt nước (psi/phút hoặc bar/phút); Delta_P: độ sụt áp suất bình (psi hoặc bar); t: thời gian lặn (phút); ATA: áp suất tuyệt đối tại độ sâu lặn = (d_fsw + 33)/33 hoặc (d_m / 10) + 1
- **Nguồn:** NOAA Diving Medical Technician Reference and Formulas (DMT Formula Book) — **Trang:** tr.5 (Air Requirement Formulas #1)
- **URL:** https://www.omao.noaa.gov/sites/default/files/documents/DMT%20Formula%20book%20111816.pdf

### M4.3. Lưu lượng thở phút mặt nước (RMV) và lưu lượng tiêu thụ tại độ sâu (Cd)
- **Công thức:** `RMV = SAC * k; Cd = RMV * ATA`
- **Ký hiệu & đơn vị:** RMV: lưu lượng thể tích thở quy đổi mặt nước (ft³/phút hoặc L/phút); k = Vr / Pr: hằng số bình khí (thể tích định mức / áp suất định mức); Cd: tốc độ tiêu thụ khí thực tế tại độ sâu lặn; ATA: áp suất tuyệt đối tại độ sâu
- **Nguồn:** NOAA Diving Medical Technician Reference and Formulas (DMT Formula Book) — **Trang:** tr.5 (Air Requirement Formulas #2, #3, #4)
- **URL:** https://www.omao.noaa.gov/sites/default/files/documents/DMT%20Formula%20book%20111816.pdf

### M4.4. Thời gian chịu đựng của bình khí lặn SCUBA theo độ sâu (Cylinder Duration)
- **Công thức:** `Da = Va / Cd = [N * (Pg - Pm) * k] / (RMV * ATA) ; dạng hệ mét: t = (V * Delta_P) / [SAC_vol * (1 + d/10)]`
- **Ký hiệu & đơn vị:** Da (hay t): thời gian lặn khả dụng (phút); N: số bình khí; Pg: áp suất ban đầu (psi hoặc bar); Pm: áp suất dự trữ tối thiểu (500 psi hoặc 50 bar); V: dung tích hình học bình (L, ví dụ 12 L hoặc 15 L); Delta_P = Pg - Pm (bar); SAC_vol (RMV): lưu lượng thở mặt nước (L/phút, ví dụ 20 L/phút); d: độ sâu nước (m)
- **Nguồn:** NOAA Diving Medical Technician Reference and Formulas (DMT Formula Book) — **Trang:** tr.5 (Air Requirement Formulas #6, #8)
- **URL:** https://www.omao.noaa.gov/sites/default/files/documents/DMT%20Formula%20book%20111816.pdf

## Nhóm M5

### M5.1. Quy đổi nồng độ khí độc sang % LEL trong không gian hạn chế
- **Công thức:** ``
- **Ký hiệu & đơn vị:** 
- **Nguồn:** OSHA 29 CFR 1910.146(b) & QCVN 34:2018/BLĐTBXH Mục 4.1 — **Trang:** 
- **URL:** https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.146

## Nhóm M6

### M6.1. Quy tắc phân vùng cách ly và bảo vệ xuôi gió ERG 2024 (Table 1 & Table 3)
- **Công thức:** ``
- **Ký hiệu & đơn vị:** 
- **Nguồn:** ERG 2024 (Transport Canada / US DOT), Green Section PDF tr. 290 — **Trang:** 
- **URL:** https://tc.canada.ca/sites/default/files/2024-04/2024-emergency-response-guidebook.pdf

## Nhóm N2 — Bức xạ nhiệt (Point Source, Solid Flame, Probit bỏng)

### N2.1. Mô hình ngọn lửa điểm (Point Source Thermal Radiation Model)
- **Công thức:** `q'' = (chi_r * Q_dot) / (4 * pi * R^2)`
- **Ký hiệu & đơn vị:** q'' = thông lượng bức xạ nhiệt tới mục tiêu (kW/m²); chi_r = phân số bức xạ (thường 0,2–0,4); Q_dot = tốc độ tỏa nhiệt HRR của đám cháy (kW); R = khoảng cách từ tâm ngọn lửa tới mục tiêu (m)
- **Nguồn:** US NRC NUREG-1805 Fire Dynamics Tools, Ch. 5 Section 5.3.1 — **Trang:** p. 207 (doc p. 5-3)
- **URL:** https://www.nrc.gov/docs/ML0432/ML043290075.pdf

### N2.2. Mô hình mặt rắn (Solid Flame Thermal Radiation Model)
- **Công thức:** `q'' = E * F_12 * tau`
- **Ký hiệu & đơn vị:** q'' = thông lượng bức xạ nhiệt tới mục tiêu (kW/m²); E = công suất bức xạ bề mặt ngọn lửa trung bình (kW/m²); F_12 = hệ số góc nhìn / hệ số cấu hình (view/configuration factor); tau = hệ số truyền qua khí quyển (≈1 ở khoảng cách gần)
- **Nguồn:** US NRC NUREG-1805 Fire Dynamics Tools, Ch. 5 Eq. 5-4 (Beyler 2002) — **Trang:** p. 209 (doc p. 5-5)
- **URL:** https://www.nrc.gov/docs/ML0432/ML043290075.pdf

### N2.3. Công suất bức xạ bề mặt trung bình đám cháy bể (Shokri & Beyler 1989)
- **Công thức:** `E = 58 * 10^(-0.00823 * D)`
- **Ký hiệu & đơn vị:** E = công suất bức xạ trung bình bề mặt ngọn lửa (kW/m²); D = đường kính tương đương bể cháy (m)
- **Nguồn:** US NRC NUREG-1805 Fire Dynamics Tools, Ch. 5 Eq. 5-6 — **Trang:** p. 211 (doc p. 5-7)
- **URL:** https://www.nrc.gov/docs/ML0432/ML043290075.pdf

### N2.4. Đường kính tương đương bể cháy không tròn
- **Công thức:** `D = sqrt(4 * A_f / pi)`
- **Ký hiệu & đơn vị:** D = đường kính tương đương đám cháy (m); A_f = diện tích bề mặt cháy nằm ngang (m²)
- **Nguồn:** US NRC NUREG-1805 Fire Dynamics Tools, Ch. 5 Eq. 5-3 — **Trang:** p. 208 (doc p. 5-4)
- **URL:** https://www.nrc.gov/docs/ML0432/ML043290075.pdf

### N2.5. Hàm Probit đánh giá bỏng độ 2 do bức xạ nhiệt (TNO Green Book 1992)
- **Công thức:** `Pr = -43.14 + 3.0186 * ln(t * I^(4/3))`
- **Ký hiệu & đơn vị:** Pr = giá trị Probit (Pr = 5 ứng với xác suất 50%); t = thời gian tiếp xúc (s); I = cường độ bức xạ nhiệt (W/m²)
- **Nguồn:** FERC Consequence Modeling Table 2.5 (trích TNO Green Book 1992) — **Trang:** p. 42 (doc p. 31)
- **URL:** https://www.ferc.gov/sites/default/files/2020-05/cons-model.pdf

## Nhóm N3 — Sập đổ kết cấu (Độ võng & tốc độ võng giới hạn ISO 834)

### N3.1. Độ võng giới hạn mất khả năng chịu lực cấu kiện chịu uốn (ISO 834 / EN 1363-1)
- **Công thức:** `D = L^2 / (400 * d)`
- **Ký hiệu & đơn vị:** D = độ võng giới hạn (mm); L = nhịp thông thủy cấu kiện (mm); d = chiều cao làm việc tiết diện từ mép chịu nén ngoài cùng đến mép chịu kéo ngoài cùng (mm)
- **Nguồn:** vfdb TR 04-01 (trích DIN EN 1363-1 / ISO 834) — **Trang:** p. 191
- **URL:** https://www.tu-braunschweig.de/fileadmin/Redaktionsgruppen/Institute_Fakultaet_3/IBMB/FG_F/vfdb-Referat4/TR04-01_vfdb-Leitfaden_eng_4ed_2022-08-24.pdf

### N3.2. Tốc độ võng giới hạn cấu kiện chịu uốn (ISO 834 / EN 1363-1)
- **Công thức:** `dD/dt = L^2 / (9000 * d)  (áp dụng khi D > L/30)`
- **Ký hiệu & đơn vị:** dD/dt = tốc độ võng giới hạn (mm/phút); L = nhịp thông thủy (mm); d = chiều cao tiết diện làm việc (mm); chỉ áp dụng khi độ võng vượt L/30
- **Nguồn:** vfdb TR 04-01 (trích DIN EN 1363-1 / ISO 834) — **Trang:** p. 191
- **URL:** https://www.tu-braunschweig.de/fileadmin/Redaktionsgruppen/Institute_Fakultaet_3/IBMB/FG_F/vfdb-Referat4/TR04-01_vfdb-Leitfaden_eng_4ed_2022-08-24.pdf

## Nhóm N4 — Bình khí thở SCBA (Thời gian làm việc)

### N4.1. Thời gian làm việc hữu ích của bình khí thở SCBA
- **Công thức:** `t = V * (P - P_du_tru) / (Q_tho * K)`
- **Ký hiệu & đơn vị:** t = thời gian làm việc trước khi quay ra (phút); V = dung tích nước của bình (L); P = áp suất nạp ban đầu (bar); P_du_tru = áp suất dự trữ quay ra / còi báo động (bar, thường 55 bar theo EN 137 hoặc 33% P theo NFPA 1981); Q_tho = mức tiêu thụ khí thở (L/phút, chuẩn 30–40 L/phút, nặng 60–100 L/phút); K = hệ số nén khí (≈1,0 ở 200 bar; ≈1,1 ở 300 bar theo методика МЧС)
- **Nguồn:** Giáo trình ГДЗС MKGTU (p. 50) & Dräger SCBA Guide (p. 6) — **Trang:** p. 50
- **URL:** https://mkgtu.ru/vikon/sveden/files/Podgotovka_gazodymozaschitnika_PB.pdf
