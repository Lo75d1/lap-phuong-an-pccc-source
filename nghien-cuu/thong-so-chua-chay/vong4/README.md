# Tổng hợp thông số vật liệu cháy, tốc độ cháy, HRR & nhiệt độ — Vòng 4 (Nhóm L1–L5)

Ngày tổng hợp: **28/11/2026**  
Thư mục kết quả: `D:\AI WORK\web-pccc\nghien-cuu\thong-so-chua-chay\vong4\` *(không chỉnh sửa file vòng 1, 2, 3)*  
Thư mục PDF mới tải: `D:\AI WORK\pccc-tu-lieu\thong-so-chua-chay\vong4\` (**27 file PDF mới**)

---

## 1. Thống kê số dòng theo nhóm (L1–L5)

| Nhóm | Nội dung | Số dòng `thong_so.csv` | Quy chuẩn 1 số/ô | Số công thức `cong_thuc.md` |
| :---: | :--- | :---: | :---: | :---: |
| **L1** | Tốc độ cháy khối lượng chất rắn (`kg/(m²·s)` / `kg/(m²·phút)`) | **28** | 28/28 (100%) | 2 |
| **L2** | Nhiệt trị (`MJ/kg`) | **114** | 114/114 (100%) | 2 |
| **L3** | Công suất tỏa nhiệt HRR, hệ số phát triển $t^2$, mật độ tải trọng cháy | **134** | 134/134 (100%) | 7 |
| **L4** | Đường cháy chuẩn (ISO 834, Hydrocarbon, External), nhiệt độ đám cháy/ngọn lửa, Flashover, bắt cháy gỗ/MDF/pin | **146** | 146/146 (100%) | 6 |
| **L5** | Hiệu suất sinh khói (`soot yield`) & khí CO (`CO yield`) | **97** | 97/97 (100%) | 2 |
| **Tổng** | **Nhóm L (L1–L5)** | **519** | **519/519 (100%)** | **19** |

- **Tổng số nguồn công khai đã kiểm chứng (`vong4/nguon.csv`):** **29 nguồn** (27 nguồn có PDF cục bộ + 2 trang HTML/báo cáo mở trực tiếp).
- **Kiểm tra cấu trúc tự động:** 0 dòng gộp nhiều số vào 1 ô (`Non-single-number gia_tri: 0`); 0 ô thiếu cột bắt buộc (`nhom, model, thong_so, gia_tri, don_vi, url, trang, trich_nguyen_van`).

---

## 2. Ma trận vật liệu ưu tiên × (L1, L2, L3, L4, L5)

*(Ghi chú: ký hiệu **✓ (số dòng)** = có trong `vong4/thong_so.csv`; **✓ (kho B14–16)** = đã có sẵn trong `AB_kursgo_s.pdf` Bảng 14–16 nên không chép lại theo lệnh; **—** = chưa có số công khai trực tiếp)*

| Vật liệu / Đồ vật ưu tiên | L1 (Tốc độ cháy rắn) | L2 (Nhiệt trị) | L3 (HRR / tải trọng) | L4 (Nhiệt độ / bắt cháy) | L5 (Khói / CO) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Gỗ (thông, gỗ cứng)** | ✓ (4) | ✓ (26) | ✓ (1) | ✓ (39) | ✓ (19) |
| **Ván ép / MDF / Ván dăm** | ✓ (1) | ✓ (7) | — | ✓ (22) | ✓ (5) |
| **Giấy / Bìa carton** | ✓ (2) | ✓ (5) | ✓ (2) | ✓ (5) + kho B15 | ✓ (4) |
| **Vải bông (Cotton)** | ✓ (2) | ✓ (2) | — | ✓ (1) + kho B15 | — |
| **Vải tổng hợp (Polyester/Nylon/Len)** | ✓ (7) | ✓ (19) | ✓ (5) | ✓ (6) + kho B15 | ✓ (31) |
| **Mút xốp PU (Polyurethane)** | — | ✓ (11) | ✓ (11) | ✓ (5) + kho B15 | ✓ (15) |
| **Nhựa PE (Polyethylene)** | ✓ (6) | ✓ (7) | — | ✓ (45) + kho B15 | ✓ (10) |
| **Nhựa PP (Polypropylene)** | ✓ (2) | ✓ (4) | ✓ (2) | ✓ (kho B15) | ✓ (3) |
| **Nhựa PVC** | ✓ (2) | ✓ (4) | — | ✓ (kho B15) | ✓ (5) |
| **Nhựa PS / Xốp EPS** | ✓ (3) | ✓ (18) | — | ✓ (13) + kho B15 | ✓ (27) |
| **Cao su / Lốp xe** | ✓ (5) | ✓ (15) | ✓ (1) | ✓ (3) + kho B15 | ✓ (16) |
| **Xăng (Gasoline)** | *(lỏng: kho B16)* | ✓ (3) | ✓ (8) | ✓ (1) + kho B14 | — |
| **Dầu diesel** | *(lỏng: kho B16)* | ✓ (5) | ✓ (1) | ✓ (kho B14) | ✓ (2) |
| **LPG (Gas propan/butan)** | *(khí: kho B14)* | ✓ (9) | — | ✓ (1) + kho B14 | ✓ (2) |
| **Xe máy (Scooter/Motorcycle)** | *(đồ vật ghép)* | *(đồ vật ghép)* | ✓ (9) | — | — |
| **Ô tô (xăng / EV)** | *(đồ vật ghép)* | ✓ (12) | ✓ (15) | ✓ (14) | ✓ (4) |
| **Pin Lithium-ion / Xe đạp điện** | *(hệ pin)* | ✓ (9) | ✓ (16) | ✓ (13) | — |
| **Hàng hóa ki-ốt / chợ / thương mại** | *(hỗn hợp)* | *(hỗn hợp)* | ✓ (5) | — | — |
| **Đồ đạc phòng ngủ / khách (sofa, nệm, giường, tủ)** | *(đồ vật ghép)* | ✓ (12) | ✓ (61) | ✓ (6) | ✓ (21) |

- **Vật liệu ưu tiên còn trống đáng chú ý:**
  - **L1 (tốc độ cháy khối lượng theo diện tích):** Mút xốp PU đơn thuần chưa có số riêng ở dạng bảng mở (nhưng đã có đầy đủ Peak HRR & THR của sofa/nệm mút PU trong L3 từ NIST TN 2303).
  - **L5 (soot/CO yield):** Vải bông, xăng và pin Lithium-ion chưa có giá trị chuẩn hóa công khai trực tiếp trong các bảng đã tải (đã có dầu diesel, LPG, gỗ, PU, PE, PP, PVC, PS, cao su, đồ nội thất).

---

## 3. Nguồn mâu thuẫn & sai khác giữa các chuẩn (⚠️)

1. ⚠️ **Tốc độ cháy khối lượng gỗ (L1):** nguồn Nga МЧС (`DE_academygps`, tr. 95) ghi `0,014 kg/(m²·s)` cho gỗ thành phẩm ($W=8–10\%$), NUREG-1805 Problem J-18 ghi `0,01082 kg/(m²·s)` cho ván ép trơn, còn NUREG-1805 Table 3-4 ghi `0,055 kg/(m²·s)` (giá trị bảo thủ cao cho cấu hình cháy mạnh).
2. ⚠️ **Nhiệt trị gỗ (L2):** Nga МЧС ghi `13,8 MJ/kg` (độ ẩm 8–10%); NUREG-1805 ghi `13,0–15,0 MJ/kg`; EN 1991-1-2 Table E.3 ghi `17,5 MJ/kg` (gỗ khô tuyệt đối — khi hiệu chỉnh độ ẩm 12% bằng Eq. E.4 còn `~15,1 MJ/kg`).
3. ⚠️ **Polystyrene (L2, L5):** PS nguyên chất có nhiệt trị `39,7–40,7 MJ/kg` (NUREG-1805, EN 1991-1-2, МЧС), còn HIPS và xốp XPS thương mại có phụ gia chống cháy trong thí nghiệm toàn phần NIST TN 2282 đo được `23,3–30,3 MJ/kg`; `y_s` dao động `0,134–0,210 g/g`.
4. ⚠️ **Hiệu suất sinh khói mút xốp PU (L5):** mẫu nhỏ (NUREG-1805 Table 18-3) ghi `0,188 kg/kg` (mút mềm) và `0,118 kg/kg` (mút cứng); trong khi thí nghiệm toàn phần đồ nội thất bọc vải/khung gỗ (NIST TN 2303) cho `y_s` tổng thể thấp hơn (`0,014–0,038 kg/kg`).
5. ⚠️ **Mốc công suất chuẩn đám cháy $t^2$ (L3):** EN 1991-1-2 Annex E.4 dùng mốc `1.000 kW` (1 MW) cho $t_\alpha = 600/300/150/75\text{ s}$ ($\alpha = 0,00278 / 0,0111 / 0,0444 / 0,1778\text{ kW/s}^2$), trong khi NIST CFAST (TN 1889v2) & NFPA 92/204 dùng mốc `1.054–1.055 kW` (1.000 Btu/s) ($\alpha = 0,00293 / 0,0117 / 0,0469 / 0,1876\text{ kW/s}^2$), chênh ~5,4%.
6. ⚠️ **Peak HRR nệm (Mattress, L3):** phụ thuộc cực mạnh vào lớp bọc chống cháy (FR sock 16 CFR 1633) và chăn ga — cùng mẫu Mattress C trong NIST TN 2303: thử chuẩn chỉ `34,1 kW`, có chăn ga đạt `4.563 kW`, tháo FR sock đạt `7.148 kW`.
7. ⚠️ **Peak HRR ô tô con (L3):** NIST FCD 2024 đo sedan bình xăng rỗng `5.039 kW`, hybrid `8.527 kW`, minivan `11.312 kW`; báo cáo INERIS & RISE kết luận Peak HRR và THR của xe điện (BEV) và xe xăng/dầu (ICEV) cùng phân khúc tương đương nhau (`6–9 MW`, `5,0–6,7 GJ`).
8. ⚠️ **Đường cháy Hydrocarbon trong EU JRC Handbook 1 (L4):** trang 55 ghi chú tiệm cận `1.080 °C` (nhầm giữa biên độ `1.080` và tổng $20 + 1080 = 1.100^\circ\text{C}$ theo EN 1991-1-2 Mục 3.2.3).
9. ⚠️ **Lỗi in ấn trong NUREG-1805 Table 3-6 (L4):** trang 163 có lỗi chuyển đổi K/°C ở cột nhiệt độ ngọn lửa đoạn nhiệt (ví dụ Propane ghi `1554 K (2117 °C)`) — đã loại bỏ Table 3-6, chỉ trích Table 3-5 đã kiểm chứng.
10. ⚠️ **Nhiệt độ bắt cháy có mồi ($T_{ig}$) gỗ & ván nhân tạo (L4):** phụ thuộc phương pháp thử (Cone Calorimeter / LIFT): gỗ thông sấy khô `349–350 °C` (Janssens 1991), ván MDF `361 °C` (Cleary & Quintiere 1991), ván ép thường `390 °C` (NUREG-1805 Table 6-5).

---

## 4. Kết quả tự kiểm 10 dòng ngẫu nhiên (`vong4/thong_so.csv`)

Chọn ngẫu nhiên 10 dòng bằng `merge_and_verify_v4.py` (`random.seed(202611284)`), mở lại link trực tiếp và đối chiếu đúng trang trên PDF cục bộ / HTML:

| STT | Dòng CSV | Nhóm | Vật liệu / Model | Thông số | Giá trị | HTTP | Kết quả đối chiếu trang nguồn |
| :-: | :-: | :-: | :--- | :--- | :---: | :-: | :--- |
| 1 | 26 | L1 | Cáp điện PE, Nylon / PVC, Nylon | Tốc độ cháy khối lượng chất rắn | `0.0034 kg/(m²·s)` | 200 | **PASS** — `L125_nureg1805_final_2004.pdf`, đúng tr. 154 (Table 3-4), khớp `0.0034` |
| 2 | 207 | L3 | Sofa B có ghế dài chaise (Test 41) | Tổng nhiệt lượng tỏa ra (THR) | `1413 MJ` | 200 | **PASS** — `L3_NIST_TN_2303_Residential_Office_Items.pdf`, đúng tr. 32/42, khớp `1413` |
| 3 | 261 | L3 | Xe máy điện (E-scooter, 1,2 kWh) | Thời gian đạt đỉnh HRR pha thoát nhiệt pin | `13 s` | 200 | **PASS** — HTML `fsri.org`, khớp `13` |
| 4 | 274 | L3 | Ô tô điện nhỏ (NMC 24 kWh, Test 6) | Tổng nhiệt lượng tỏa ra (THR) | `6.7 GJ` | 200 | **PASS** — `L3_CTIF_EV_Fire.pdf`, đúng tr. 2–4, khớp `6.7` |
| 5 | 279 | L4 | Đường cháy chuẩn ISO 834 (ГОСТ 30247) | Độ tăng nhiệt độ lò chuẩn tại 10 phút | `659 °C` | 200 | **PASS** — `L4_stroyinf_gost30247.pdf`, đúng tr. 7 (Bảng 1), khớp `659` |
| 6 | 368 | L4 | Ván dăm (Particle Board) | Nhiệt độ bắt cháy bề mặt có mồi $T_{ig}$ | `405 °C` | 200 | **PASS** — `L4_iafss_mdf_ignition.pdf`, đúng tr. 7 (Table 1), khớp `405` |
| 7 | 406 | L4 | Tấm thạch cao chống cháy (12,7 mm) | Nhiệt độ bắt cháy bề mặt có mồi $T_{ig}$ | `510 °C` | 200 | **PASS** — `L125_nureg1805_final_2004.pdf`, đúng tr. 268–269, khớp `510` |
| 8 | 456 | L5 | Pallet gỗ (Wood Pallet) | Hiệu suất sinh khói $y_s$ | `0.0033 kg/kg` | 200 | **PASS** — `L125_fds_validation_guide.pdf`, đúng tr. 156, khớp `0.0033` |
| 9 | 473 | L5 | Xốp Polystyrene đùn (XPS foam) | Hiệu suất sinh khí CO $y_{CO}$ | `0.089 g/g` | 200 | **PASS** — `L125_nist_tn2282.pdf`, đúng tr. 142 (Table 9), khớp `0.089` |
| 10 | 518 | L5 | Kệ sách gỗ công nghiệp (+ 1 gối) | Hiệu suất sinh khói $y_s$ | `0.016 kg/kg` | 200 | **PASS** — `L125_nist_tn2303_residential_items.pdf`, đúng tr. 46 (Table 8), khớp `0.016` |

**Tổng kết tự kiểm:** **10/10 PASS** (100% mở được link HTTP 200 và khớp chính xác con số trên đúng trang đã ghi).

---

## 5. Tài liệu bỏ qua vì bản quyền / đã có sẵn / nội bộ

- **Tài liệu mật / lưu hành nội bộ:** **0 tài liệu** (không truy cập `D:\Khuê phương tiện` và `D:\NHẬT ANH`).
- **Sách bản quyền không tải bản lậu:** *SFPE Handbook of Fire Protection Engineering* trên Scribd / Studylib (bỏ qua theo quy định).
- **Không lặp lại dữ liệu đã có ở kho:** `AB_kursgo_s.pdf` Bảng 14–16 (nhiệt độ bắt cháy 46 chất rắn và tốc độ cháy khối lượng chất lỏng).

---

## 6. Trang bị chặn / lỗi kết nối (12 URL — đã bỏ qua, không vượt chặn)

| URL | Lý do |
| :--- | :--- |
| `https://www.nrc.gov/docs/ML1235/ML12354A066.pdf` | HTTP 403 Forbidden (NUREG-1934) |
| `https://www.nrc.gov/docs/ML0432/ML043290751.pdf` | HTTP 403 Forbidden (đã thay bằng NUREG-1805 Final ML043290075 & NIST TN 1889v2) |
| `http://publication.pravo.gov.ru/File/GetFile/0001202303210005?type=pdf` | HTTP 404 Not Found |
| `https://www.garant.ru/products/ipo/prime/doc/406364177/` | HTTP 404 / chặn IP ngoài Nga |
| `https://fire.nist.gov/bfrlpubs/fire03/PDF/f03005.pdf` | Trả về HTML chuyển hướng thay vì PDF |
| `https://www.diva-portal.org/smash/get/diva2:1317419/FULLTEXT02.pdf` | Connection timed out (60 s) — thay bằng RISE Fire Safety Journal 2023 & EuroFSA 2024 |
| `https://www.mdpi.com/2571-6255/9/8/359` | HTTP 403 Forbidden — thay bằng UL FSRI 2022 |
| `https://unece.org/sites/default/files/2025-06/UN-SCETDG-66-INF42e_1.pdf` | HTTP 403 Forbidden |
| `https://www.fire.tc.faa.gov/pdf/TC-16-37.pdf` | HTTP 503 Service Unavailable |
| `https://research.fs.usda.gov/download/treesearch/7146.pdf` | HTTP 403 Forbidden |
| `https://pubs.rsc.org/en/content/articlepdf/2014/ra/c3ra45748f` | HTTP 403 Forbidden |
| `https://downloads.regulations.gov/PHMSA-2022-0085-0035/attachment_10.pdf` | HTTP 403 Forbidden |
