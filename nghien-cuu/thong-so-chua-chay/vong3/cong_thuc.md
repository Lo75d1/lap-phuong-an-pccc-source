# Tổng hợp công thức phun sương, phun điểm & làm mát khói — Vòng 3 (Nhóm K1–K4)

Tổng cộng: **11 công thức** (không trùng lặp với vòng 1, vòng 2), ngày 28/11/2026.

## Nhóm K1 — Phun sương (Góc nón, tầm phun, cỡ hạt)

### K1.1. Cường độ tưới cục bộ của tia phun sương (ГОСТ Р 53331-2009)
- **Công thức:** `I = v' / (f · t)`
- **Ký hiệu & đơn vị:** I: cường độ tưới cục bộ (l/(s·m²)); v': thể tích nước hứng được trong khay đo 100×100 mm (l); f: diện tích đáy khay đo (m²); t: thời gian đo 3–10 phút (s)
- **Nguồn:** ГОСТ Р 53331-2009 (AB_gost_53331_2009.pdf) — **Trang:** tr. 13 (tr. 10 chuẩn), §8.10.3, Công thức (2)
- **URL:** https://files.stroyinf.ru/Data2/1/4293829/4293829873.pdf

## Nhóm K3 — Công thức vật lý làm mát khói & bốc hơi giọt nước

### K3.1. Cân bằng nhiệt và thể tích khói nóng làm mát được trên 1 kg nước (Särdqvist)
- **Công thức:** `ΔH_v,w · m_w = ΔT_g · c_p,g · V_g · ρ_g  ⇒  V_g / m_w = ΔH_v,w / (ΔT_g · c_p,g · ρ_g)`
- **Ký hiệu & đơn vị:** ΔH_v,w: tổng nhiệt hóa hơi và gia nhiệt của nước (kJ/kg, ví dụ 2260 kJ/kg); m_w: khối lượng nước bay hơi (kg); ΔT_g = T_0 - T_1: độ giảm nhiệt độ khói (K); c_p,g: nhiệt dung riêng khí khói (≈ 1,0 kJ/(kg·K)); V_g: thể tích khói được làm mát (m³); ρ_g = 353/T_0: khối lượng riêng khí khói (kg/m³)
- **Nguồn:** Stefan Särdqvist (2002) — Water and Other Extinguishing Agents (MSB 23061) — **Trang:** p.156 (PDF p.158)
- **URL:** https://rib.msb.se/filer/pdf/23061.pdf

### K3.2. Tỷ số biến đổi thể tích khí khói khi làm mát khói có xét tỷ lệ nước bay hơi trong khói b (Särdqvist)
- **Công thức:** `V_1 / V_0 = (n_1 · T_1) / (n_0 · T_0) = [ (C_p,g · (T_0 - T_1)) / (b · M_w · L_V,w + C_p,w · (T_1 - 373)) + 1 ] · (T_1 / T_0)`
- **Ký hiệu & đơn vị:** V_0, V_1: thể tích khí khói trước và sau phun nước (m³); T_0, T_1: nhiệt độ tuyệt đối khói trước và sau làm mát (K); C_p,g: nhiệt dung riêng mol khí khói (33,2 J/(mol·K) ở 1000 K); C_p,w: nhiệt dung riêng mol hơi nước (41,2 J/(mol·K) ở 1000 K); M_w = 18,0 g/mol; L_V,w = 2260 J/g (40,68 kJ/mol); b: tỷ phần nước bay hơi trong pha khí khói (b=1: làm mát khói thuần túy; b=0: bay hơi trên bề mặt nóng)
- **Nguồn:** Stefan Särdqvist (2002) — Water and Other Extinguishing Agents (MSB 23061) — **Trang:** p.153-154 (PDF p.155-156)
- **URL:** https://rib.msb.se/filer/pdf/23061.pdf

### K3.3. Tổng nhiệt lượng hấp thụ của 1 kg nước qua 3 giai đoạn (gia nhiệt lỏng, hóa hơi, quá nhiệt hơi nước)
- **Công thức:** `Q_w = m_w · [ c_p,l · (100 - T_0) + L_v + c_p,s · (T_g - 100) ]`
- **Ký hiệu & đơn vị:** Q_w: tổng nhiệt hấp thụ (kJ); m_w: khối lượng nước (kg); c_p,l: nhiệt dung riêng nước lỏng (4,183 kJ/(kg·°C) ở 18°C); T_0: nhiệt độ nước đầu vào (°C, thường 15–18°C); L_v: nhiệt ẩn hóa hơi ở 100°C (2257–2260 kJ/kg); c_p,s: nhiệt dung riêng hơi nước (≈ 2,0 kJ/(kg·K) theo Särdqvist); T_g: nhiệt độ cuối của hơi nước trong khí cháy (°C)
- **Nguồn:** Paul Grimwood (2005/2020) dẫn Cliff Barnett (SFPE NZ TP 2004/1) & Stefan Särdqvist (2002) — **Trang:** p.24-25 (và Särdqvist p.35)
- **URL:** https://www.highrisefire.co.uk/docs/FLOW-RATE%20202004.pdf

### K3.4. Hàm lượng năng lượng nhiệt lớp khói nóng và khối lượng riêng khí khói theo nhiệt độ (NIPV / NEN)
- **Công thức:** `Q = C_v(T) · M · T = (0,187 · T + 665) · 353 · V  ;  ρ(T) = 1,293 · (273 / T) = 353 / T`
- **Ký hiệu & đơn vị:** Q: năng lượng nhiệt của thể tích khí khói (J); C_v(T) = 0,187·T + 665: nhiệt dung riêng đẳng tích phụ thuộc nhiệt độ (J/(kg·K)); M = ρ·V: khối lượng khí (kg); ρ: khối lượng riêng khí khói (kg/m³); T: nhiệt độ tuyệt đối lớp khói (K); V: thể tích phân đoạn khói (m³)
- **Nguồn:** NIPV / Fire Service Academy (2021) — When water goes up in smoke (dẫn NEN 2011) — **Trang:** p.30
- **URL:** https://nipv.nl/wp-content/uploads/2022/04/20211207-BA-When-water-goes-up-in-smoke.pdf

### K3.5. Thời gian bay hơi hoàn toàn (tuổi thọ) của giọt nước trong khí khói nóng (Särdqvist)
- **Công thức:** `Hạt d < 0,1 mm (đối lưu tự nhiên): t_life = (d_0² · H_v · ρ) / (8 · k · ΔT)  ;  Hạt 0,1–1 mm (đối lưu cưỡng bức): t_life = (d_0 · H_v · ρ) / (2 · k · C_2 · ΔT)`
- **Ký hiệu & đơn vị:** t_life: thời gian giọt nước bay hơi hoàn toàn (s); d_0: đường kính giọt ban đầu (m); H_v: nhiệt ẩn hóa hơi nước (2260 kJ/kg); ρ: khối lượng riêng nước (1000 kg/m³); k: hệ số dẫn nhiệt khí khói (W/(m·K), ≈ 0,1 W/(m·K) ở 700°C); ΔT: chênh lệch nhiệt độ giữa khí khói và giọt nước (K); C_2 = C_1 · √(4·10³) với C_1 = 0,6·(c·μ/k)^0,33·(1/ν)^0,5
- **Nguồn:** Stefan Särdqvist (2002) — Water and Other Extinguishing Agents (MSB 23061) — **Trang:** p.160, p.162 (PDF p.162, p.164)
- **URL:** https://rib.msb.se/filer/pdf/23061.pdf

### K3.6. Tốc độ truyền nhiệt đối lưu và tốc độ co giảm đường kính giọt nước (Särdqvist)
- **Công thức:** `dQ/dt = h · π · d² · ΔT  ;  dd/dt = -(2 · h · ΔT) / (H_v · ρ)  ;  h = (Nu · k) / d  ;  Nu = 2 + 0,6 · Pr^0,33 · Re^0,5`
- **Ký hiệu & đơn vị:** dQ/dt: công suất truyền nhiệt vào giọt (W); h: hệ số truyền nhiệt đối lưu (W/(m²·K)); d: đường kính giọt (m); ΔT: độ chênh nhiệt độ khí–giọt (K); H_v: nhiệt ẩn hóa hơi (J/kg); ρ: khối lượng riêng nước (kg/m³); Nu, Pr, Re: các chuẩn số Nusselt, Prandtl, Reynolds
- **Nguồn:** Stefan Särdqvist (2002) — Water and Other Extinguishing Agents (MSB 23061) — **Trang:** p.158-159 (PDF p.160-161)
- **URL:** https://rib.msb.se/filer/pdf/23061.pdf

### K3.7. Vận tốc rơi cân bằng của giọt nước tự do trong không khí theo đường kính (Herterich / Särdqvist)
- **Công thức:** `0–0,1 mm: v = 31·10^6 · d²  ;  0,1–1 mm: v = 4·10^3 · d  ;  1–4 mm: v = 150 · √d`
- **Ký hiệu & đơn vị:** v: vận tốc rơi cân bằng khi trọng lực cân bằng lực cản không khí (m/s); d: đường kính giọt nước (m)
- **Nguồn:** Stefan Särdqvist (2002) — Water and Other Extinguishing Agents (MSB 23061) dẫn Herterich (1960) — **Trang:** p.158 (PDF p.160), Table 2.114
- **URL:** https://rib.msb.se/filer/pdf/23061.pdf

### K3.8. Đường kính trung bình Sauter (SMD / D32) đặc trưng tỷ số thể tích/diện tích bề mặt tia phun sương
- **Công thức:** `d_SMD = D_32 = (Σ x_i · d_i³) / (Σ x_i · d_i²)`
- **Ký hiệu & đơn vị:** d_SMD (D_32): đường kính trung bình Sauter (mm hoặc µm); x_i: số lượng giọt có đường kính d_i; d_i: đường kính nhóm giọt thứ i
- **Nguồn:** Stefan Särdqvist (2002) — Water and Other Extinguishing Agents (MSB 23061) — **Trang:** p.134 (PDF p.136)
- **URL:** https://rib.msb.se/filer/pdf/23061.pdf

## Nhóm K4 — Phun sương áp lực cao (UHP, Cobra, FogNail, NFPA 750)

### K4.1. Tỷ số diện tích bề mặt trên thể tích hạt nước theo đường kính Sauter d32 (SP Fire Technology)
- **Công thức:** `R_SV = d32,conv / d32,UHP  (ví dụ: 900 / 170 ≈ 5)`
- **Ký hiệu & đơn vị:** R_SV: tỷ số tăng diện tích bề mặt trao đổi nhiệt trên một đơn vị thể tích nước; d32,conv: đường kính Sauter trung bình của lăng áp suất thường (~900 µm); d32,UHP: đường kính Sauter của tia siêu cao áp Cobra (~170 µm ở 10 m, 260 bar)
- **Nguồn:** Cold Cut Systems — Research and Method Summary (SP Fire Technology, K14_cobra_droplet.pdf) — **Trang:** tr. 10
- **URL:** https://www.coldcutsystems.com/wp-content/uploads/2022/11/1580208803-research-and-method-summary-170320.pdf

### K4.2. Điều kiện phân loại sương mù nước Water Mist theo phân vị thể tích Dv0.99 (NFPA 750:2019)
- **Công thức:** `Dv0.99 < 1000 µm`
- **Ký hiệu & đơn vị:** Dv0.99: đường kính hạt mà 99% tổng thể tích tích lũy dòng phun có kích thước nhỏ hơn giá trị này (đo trong dải áp suất vận hành danh định của đầu phun)
- **Nguồn:** NFPA 750 (2019 Edition) (K14_nfpa750_watermist.pdf) — **Trang:** tr. 12 (§3.3.4 & §3.3.24)
- **URL:** https://edufire.ir/storage/Library/other/NFPA%20750%20-2019.pdf
