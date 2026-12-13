# Tổng hợp thông số Cứu nạn cứu hộ & An toàn hiện trường — Vòng 5 (M1–M7, N1–N4)

Ngày tổng hợp: **28/11/2026**  
Thư mục kết quả: `D:\AI WORK\web-pccc\nghien-cuu\thong-so-chua-chay\vong5\` *(không chỉnh sửa file vòng 1–4)*  
Thư mục PDF mới tải: `D:\AI WORK\pccc-tu-lieu\thong-so-chua-chay\vong5\` (**61 file PDF mới**)

---

## 1. Thống kê số dòng theo nhóm (M1–M7, N1–N4)

| Nhóm | Nội dung | Số dòng `thong_so.csv` | Quy chuẩn 1 số/ô | Số công thức `cong_thuc.md` | Bảng tra tách riêng (`bang_*.csv`) |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **M1** | Phương tiện CNCH chưa có số (máy nạp khí, xuồng/ca nô, xe CNCH, đèn, máy dò) | **185** | 185/185 (100%) | 0 | — |
| **M2** | Cứu người trên cao (vùng làm việc xe thang, đệm nhảy, thang móc, dây cứu nạn) | **50** | 50/50 (100%) | 0 | `bang_M2_vung_lam_viec_xe_thang.csv` (24 dòng) |
| **M3** | Cứu nạn giao thông (WRC, ROI RTC, Nutbeam 2022, giờ vàng / 10 phút bạch kim) | **14** | 14/14 (100%) | 0 | — |
| **M4** | Sông nước & lặn (USCG nhiệt độ nước, DEFRA dòng chảy, NOAA bình lặn) | **46** | 46/46 (100%) | 4 | — |
| **M5** | Sập đổ & không gian hạn chế (động đất/INSARAG, OSHA/QCVN 34:2018 ngưỡng khí) | **49** | 49/49 (100%) | 0 | — |
| **M6** | Hóa chất nguy hiểm (ERG 2024 Table 1/3/Guides, mã UN, 9 nhóm nguy hiểm) | **98** | 98/98 (100%) | 2 | `bang_M6_erg_khoang_cach_cach_ly.csv` (21 dòng) |
| **M7** | Phân loại nạn nhân hàng loạt (START, JumpSTART, SALT) | **9** | 9/9 (100%) | 0 | — |
| **N1** | Gió (tăng tốc độ cháy lan, giảm tầm phun ngược gió) | **17** | 17/17 (100%) | 0 | — |
| **N2** | Bức xạ nhiệt (ngưỡng chịu đựng, bắt cháy gỗ, vỡ kính, công thức khoảng cách) | **45** | 45/45 (100%) | 5 | — |
| **N3** | Sập đổ kết cấu (thép EN 1993-1-2, kèo thép không bọc, giàn gỗ nhẹ, độ võng) | **27** | 27/27 (100%) | 2 | — |
| **N4** | Bình khí thở SCBA (EN 137, NFPA 1981, Dräger, MSA, Interspiro, AP-2000) | **40** | 40/40 (100%) | 1 | — |
| **Tổng** | **11 nhóm M1–M7 & N1–N4** | **580** | **580/580 (100%)** | **14** | **2 bảng tra lớn (45 dòng)** |

- **Tổng số nguồn công khai đã kiểm chứng (`vong5/nguon.csv`):** **93 nguồn** (64 nguồn có PDF cục bộ, trong đó **61 PDF mới tải** + 29 nguồn HTML/API công khai).
- **Kiểm tra cấu trúc tự động:** 0 dòng gộp nhiều số vào 1 ô (`Non-single-number gia_tri: 0`); 0 ô thiếu cột bắt buộc.

---

## 2. Thống kê model có số / chưa có số của Nhóm M1

- **Có số liệu công khai:** **54 model / biến thể** (phủ đủ 5 phân nhóm chưa có số trong `trang_bi_toan_quoc_theo_nhom_hang.csv`):
  - *Máy nạp khí sạch (24 biến thể):* BAUER (Junior II / II-B / II-E, Oceanus / -B / -E, Mariner 200 / -B / -E, Mariner 320 / -B / -E), NARDI (Atlantic G100 / P100/1, Pacific P27 / PG27), Lenhardt & Wagner (LW 225 E, LW 320 B MC), Coltri (MCH 6 EM, MCH 16 ET Compact), Paramina (Mistral M6 / M6-BZ / M8 / M8-BZ, Typhoon Open 15E / 18E).
  - *Tàu, xuồng, ca nô & động cơ thủy (10):* Yamaha (F40, 85AETL), Mercury (FourStroke 50hp EFI), Suzuki (DF30A, DF100B), SeaBright (430P, 460R2H), Xuồng cứu nạn Z189 (ST-450, ST-660 bản 60 HP, ST-660 bản 85 CV).
  - *Xe CNCH & cẩu (4):* Rosenbauer Heavy Rescue Vehicle (SRF/RW), Morita Rescue Truck MRT-1, Hyundai HD170 (xe cơ sở CNCH), Kanglim KS1256G-II (cẩu xe CNCH).
  - *Đèn, tháp đèn chiếu sáng (12):* Terex (RL4 Metal Halide, RL4 LED Gas), Pelican (9430 RALS, 9490 RALS), Fireco (Partner Medium / Light Ø90 / Standard Ø115, LZ 200W LED / 400W LED), Generac (MLT6SM).
  - *Thiết bị dò tìm, đo (4):* Leader Search MS 2, Savox Delsar LifeDetector LD3, Savox SearchCam 3000, Dräger X-am 2500.
- **Chưa có số liệu công khai mở được (7 model):**
  1. `MATAR` (Máy dò tìm — không tìm thấy datasheet kỹ thuật công khai)
  2. `Seabright 460P` (mã 460P không còn trên danh mục chính hãng SeaBright Marine; đã trích thay thế SeaBright 430P và 460R2H)
  3. `Xuồng cứu nạn ST-540` (không có bảng thông số kỹ thuật công khai từ nhà đóng tàu; đã trích ST-450 và ST-660)
  4. `MAN TGM 18.240 / Rosenbauer HLF cấu hình riêng` (tùy biến theo đơn hàng; đã trích Rosenbauer SRF/RW)
  5. `Hyundai EN3` (xe CNCH đóng thân riêng theo dự án, không có datasheet công khai; đã trích xe cơ sở Hyundai HD170)
  6. `EMPL Rescue Vehicle RW` (trang chính hãng ghi *"Capacities as required"* tùy cấu hình đặt hàng)
  7. `Coltri MCH 13` (đã trích MCH 6 EM và MCH 16 ET Compact từ PDF chính hãng)

---

## 3. Nguồn mâu thuẫn & sai khác giữa các chuẩn (⚠️)

1. ⚠️ **Coltri MCH 6 EM (`M1_coltri_mch6.pdf`):** mô tả tr. 1 ghi thời gian nạp bình 10 L từ 0–200 bar khoảng `25 phút`, nhưng bảng Specification tr. 2 ghi `20 phút`; bảng dữ liệu trích theo bảng Specification (`20 phút`).
2. ⚠️ **Terex RL4 (`M1_terex_rl4.pdf`):** mục Measurements tr. 1 & 4 ghi chiều cao cột đèn `7,13 m (23,4 ft)`, trong khi hình kích thước tr. 3 ghi `6,75 m (22,2 ft)` (đo tới đỉnh đèn vs đỉnh cột).
3. ⚠️ **Xuồng cứu nạn ST-660 (Nhà máy Z189):** bản lắp máy 60 HP dài `6,60 m`, chở `10 người`, tốc độ `23 hải lý/h`; bản cải tiến 85 CV dài `6,72 m`, chở `12 người`, tốc độ `30 hải lý/h` (đã tách thành 2 model).
4. ⚠️ **USCG Cold Water Survival (dải 21–26,7 °C):** TAMUG OSP Manual (tr. 86) ghi thời gian kiệt sức/bất tỉnh `2–12 giờ`, một số ấn bản USCG khác ghi `3–12 giờ`.
5. ⚠️ **Tải trọng giỏ xe thang Rosenbauer Metz L32A-XS:** brochure Metz 2014 (tr. 6) ghi `450 kg`, bản giỏ HR-500 MF đời sau (vòng 2) nâng lên `500 kg (5 người)`.
6. ⚠️ **ERG 2024 Table 1 vs Table 3:** 5 hóa chất độc phổ biến (UN 1005 $NH_3$, UN 1017 $Cl_2$, UN 1050 $HCl$, UN 1052 $HF$, UN 1079 $SO_2$) ở mức rò rỉ lớn dẫn chiếu sang Table 3 theo loại bồn chứa & 3 cấp tốc độ gió; giá trị `11.0+ km` được ghi `11.0` trong `gia_tri` kèm chú thích dấu `+` ở `ghi_chu`.
7. ⚠️ **Tỷ lệ sống sót nạn nhân vùi lấp sau động đất:** khác nhau mạnh theo kết cấu nhà & khí hậu (ví dụ mốc 72 giờ / ngày 3: `33,7%` ở Đường Sơn 1976 vs `21,85%` ở Hanshin–Kobe 1995; đã tách rõ 2 bộ dữ liệu).
8. ⚠️ **Mức tiêu thụ khí thở chuẩn tính thời gian SCBA:** chuẩn Nga cũ dùng `30 L/phút` (Приказ МЧС mới nâng lên `40 L/phút`), châu Âu (EN 137 / Dräger) & Mỹ (NIOSH / NFPA 1981) dùng `40 L/phút`; khi tác chiến nặng thực tế có thể lên `85–100+ L/phút` (bình 45 phút chỉ còn ~18 phút).
9. ⚠️ **Ngưỡng còi báo hết khí SCBA:** châu Âu (EN 137) quy định áp suất cố định `55 ± 5 bar` (~18–20% bình 300 bar); Mỹ (NFPA 1981 bản 2013/2018) quy định EOSTI ở `33%` áp suất định mức (`1.500 psi` cho bình `4.500 psi`).
10. ⚠️ **Ngưỡng bức xạ bắt cháy gỗ:** NUREG-1805 ghi tối thiểu `10 kW/m²`, World Bank / BS 5908 ghi `12,5 kW/m²` (có mồi) & `25 kW/m²` (tự cháy), TNO 1992 ghi `15 kW/m²`.
11. ⚠️ **Nhiệt độ tới hạn thép kết cấu:** Mỹ (NIST TN 1681) dùng `538 °C` (cột) và `593 °C` (dầm); châu Âu hay nêu `550 °C`; EN 1993-1-2 tính theo bảng hệ số suy giảm $k_{y,\theta}$ (`500 °C` còn `0,78`; `600 °C` còn `0,47`).

---

## 4. Kết quả tự kiểm 10 dòng ngẫu nhiên (`vong5/thong_so.csv`)

Chọn ngẫu nhiên 10 dòng bằng `merge_and_verify_v5.py` (`random.seed(202611285)`), mở lại link trực tiếp và đối chiếu đúng trang trên PDF cục bộ / HTML:

| STT | Dòng CSV | Nhóm | Model | Thông số | Giá trị | HTTP | Kết quả đối chiếu trang nguồn |
| :-: | :-: | :-: | :--- | :--- | :---: | :-: | :--- |
| 1 | 26 | M1 | NARDI Atlantic G100 | Áp suất nạp tối đa | `330 bar` | 200 | **PASS** — `M1_nardi_atlantic.pdf`, đúng tr. 1, khớp `330` |
| 2 | 50 | M1 | Coltri MCH 6 EM | Công suất động cơ điện 1 pha | `2.2 kW` | 200 | **PASS** — `M1_coltri_mch6.pdf`, đúng tr. 2, khớp `2.2` |
| 3 | 62 | M1 | Paramina Mistral M8-BZ | Công suất động cơ xăng | `4.1 kW` | 200 | **PASS** — HTML `paramina-compressors.com`, khớp `4,1` |
| 4 | 109 | M1 | Xuồng cứu nạn ST-660 (Z189) | Tốc độ tối đa | `23 hải lý/h` | 200 | **PASS** — HTML `nbtex.ninhbinh.gov.vn`, khớp `23` |
| 5 | 128 | M1 | Hyundai HD170 (Xe cơ sở CNCH) | Tổng khối lượng toàn bộ tối đa (Max GVW) | `18800 kg` | 200 | **PASS** — `M1_hyundai_hd170.pdf`, đúng tr. 1, khớp `18.800` |
| 6 | 177 | M1 | Savox SearchCam 3000 | Chiều dài thanh camera tối đa | `5.66 m` | 200 | **PASS** — HTML `savox.com`, khớp `5.66` |
| 7 | 242 | M3 | ROI RTC Challenge Handbook | Mốc kết thúc khảo sát 360° & tiếp cận y tế | `2 phút` | 200 | **PASS** — `M234_roi_rtc_handbook.pdf`, đúng tr. 27–28, khớp `2` |
| 8 | 382 | M6 | Axit sunfuric bốc khói (UN 1831 — ERG 2024) | Khoảng cách bảo vệ xuôi gió ban ngày (rò rỉ nhỏ) | `0.4 km` | 200 | **PASS** — `M567_ERG2024_TransportCanada.pdf`, đúng tr. 301, khớp `0.4` |
| 9 | 403 | M6 | Clo (UN 1017 — ERG 2024) | Khoảng cách bảo vệ ban ngày gió vừa (toa xe bồn) | `6.3 km` | 200 | **PASS** — `M567_ERG2024_TransportCanada.pdf`, đúng tr. 343, khớp `6.3` |
| 10 | 444 | M7 | START Triage (Người lớn) | Số nhóm phân loại màu | `4 nhóm` | 200 | **PASS** — HTML `pmc.ncbi.nlm.nih.gov` (PMC3148628), khớp `4` |

**Tổng kết tự kiểm:** **10/10 PASS** (100% mở được link HTTP 200 và khớp chính xác con số trên đúng trang đã ghi).

---

## 5. Tài liệu bỏ qua vì nội bộ

- **Số lượng:** **0 tài liệu** (không gặp tài liệu "Mật", "Lưu hành nội bộ", "Tài liệu nội bộ"; không truy cập `D:\Khuê phương tiện` và `D:\NHẬT ANH`).

---

## 6. Trang bị chặn / lỗi kết nối (17 URL — đã bỏ qua, không vượt chặn)

- `pelican.com`, `draeger.com`, `mercurymarine.com`, `phmsa.dot.gov`, `cdc.gov/niosh/npg`, `remm.hhs.gov`, `thuvienphapluat.vn`, `arr.ga.gov.au`, `navraus.org`, `device.report`, `multimedia.3m.com`, `mchs.gov.by`: HTTP 403 Forbidden / WAF (tất cả nguồn trọng yếu đều đã thay thế bằng bản chính thức hợp lệ như Transport Canada ERG 2024, `datafiles.chinhphu.vn` QCVN 34:2018, OSHA Annotated PEL, NOAA CAMEO, EuropePMC/PMC).
- `dco.uscg.mil` (Akamai Access Denied), `pmc.ncbi.nlm.nih.gov/articles/PMC10824223/` (HTML reCAPTCHA — đã dùng API mở EuropePMC), `elkhartbrass.com` (HTTP 520), `captainandyskenya.com` (HTTP 406), `allgosts.ru` (không trả thẳng PDF).
