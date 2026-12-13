# Tổng hợp thông số kỹ thuật tính toán chữa cháy (nguồn công khai)

Ngày tổng hợp: **28/11/2026**  
Thư mục kết quả: `D:\AI WORK\web-pccc\nghien-cuu\thong-so-chua-chay\`  
Thư mục tài liệu PDF đã tải: `D:\AI WORK\pccc-tu-lieu\thong-so-chua-chay\` (**57 file PDF**)

---

## 1. Thống kê số dòng theo nhóm (A–G)

| Nhóm | Nội dung | Số dòng `thong_so.csv` | Số công thức `cong_thuc.md` | Bảng tra lớn tách riêng (`bang_*.csv`) |
| :---: | :--- | :---: | :---: | :--- |
| **A** | Vòi chữa cháy & tổn thất áp lực | **22** | 4 | `bang_tcvn4513_bang16_lang_voi.csv` (16 dòng), `bang_ifsta_colorado_ton_that_voi.csv` (16 dòng) |
| **B** | Lăng chữa cháy (A, B, giá, Ru-lô, bọt) | **24** | 5 | `bang_mchs_bang77_luu_luong_lang.csv` (9 dòng), `bang_akron_smooth_bore_flow_reaction.csv` (10 dòng), `bang_en671_1_luu_luong_rulo.csv` (8 dòng) |
| **C** | Bơm và xe chữa cháy | **37** | 4 | `bang_C_bom_va_xe_chua_chay.csv` (23 dòng) |
| **D** | Cường độ phun nước & thời gian dập tắt | **32** | 7 | `bang_cuong_do_phun_nuoc_ru.csv` (68 dòng), `bang_cuong_do_phun_bot_ru.csv` (25 dòng), `bang_cuong_do_phun_tcvn7336.csv` (36 dòng) |
| **E** | Tốc độ cháy lan, bán kính & diện tích | **13** | 3 | `bang_toc_do_chay_lan_ru.csv` (130 dòng) |
| **F** | Ống hút & trụ nước chữa cháy | **17** | 5 | `bang_FG_qcvn06_luu_luong_ngoai_nha_kdc.csv` (15 dòng) |
| **G** | Thời gian triển khai & tốc độ di chuyển | **13** | 2 | `bang_FG_nist_trien_khai_doi_hinh.csv` (24 dòng), `bang_FG_urfu_normativy_psp.csv` (26 dòng) |
| **Tổng** | **7 nhóm A–G** | **158** | **30** | **13 bảng tra lớn (406 dòng)** |

- **Tổng số nguồn công khai đã kiểm chứng (`nguon.csv`):** **77 nguồn** (57 file PDF tải trực tiếp + 20 trang HTML mở trực tiếp bằng `requests`).
- **Tài liệu đã có sẵn, KHÔNG tìm lại:** Tohatsu VC52/72/82, TFT BlitzForce, NIST TN1629, NIST IR7412, FwDV 3.

---

## 2. Nhóm còn trống & điểm cần lưu ý

- **Nhóm trống:** **Không có** (cả 7 nhóm A–G đều có số liệu công khai kèm trang gốc và trích nguyên văn).
- **Khoảng trống nhỏ cần lưu ý khi đưa vào app:**
  - Bảng cường độ phun ($I_{ct}$) và tốc độ cháy lan ($v_l$) của **giáo trình Chiến thuật chữa cháy ĐH PCCC Việt Nam** không có bản công khai (như đã biết từ trước), nên đã lấy đầy đủ từ hệ giáo trình gốc MChS Nga (Học viện PCCC Siberia, Ivanovo, GPS — vốn là hệ nền tảng của giáo trình PCCC VN) kết hợp TCVN 7336:2021, QCVN 06:2022/BXD và chuẩn Anh/Mỹ (NFPA 13, NFA, Iowa State, Grimwood).
  - Số liệu **tốc độ chạy xe chữa cháy trong đô thị Việt Nam** chưa có nghiên cứu khoa học công khai đo đạc thực địa; hiện có mô hình thực nghiệm FDNY (RAND R-1449, >2.000 chuyến) và chuẩn NFPA 1710 / MTAS-1936 để tham chiếu.

---

## 3. Xác nhận / bác bỏ các số ở mục 3.3 `tong-hop-ly-thuyet-lich-su.md`

| Nội dung tại mục 3.3 (chưa có trang nguồn) | Kết luận đối chiếu | Dẫn chứng gốc có trang |
| :--- | :--- | :--- |
| **Lăng B (Φ50):** lưu lượng vách tường 2,5 l/s; tác chiến xe 2,5–5 l/s | **XÁC NHẬN PHÙ HỢP** | TCVN 4513:1988 Điều 3.10 & Bảng 16a (`caselaw.vn`): họng vách tường 2,5 l/s dùng vòi 50 mm, miệng ≥13 mm (dải 2,6–4,0 l/s miệng 13 mm; 2,6–5,6 l/s miệng 16 mm). ГОСТ Р 53331-2009 Bảng 1 (`AB_gost_53331_2009.pdf`, tr. 7): lăng DN50 tia đặc ≥ 2,7 l/s tại 0,4 MPa. Sổ tay МЧС России 2002 Bảng 77–78 (`AB_kursgo_s.pdf`, tr. 88–89): РС-50 miệng 13 mm cho 3,2–4,5 l/s (30–60 m.c.n); ОРТ-50 cho 3,35–5,0 l/s. |
| **Lăng A (Φ65 / DN70):** lưu lượng khoảng 5–10 l/s | **XÁC NHẬN PHÙ HỢP** *(lưu ý Nga ký hiệu DN70 cho vòi 66/77 mm)* | TCVN 4513:1988 Điều 3.7, 3.10 & Bảng 16b: vòi 65/66 mm, miệng 16–19 mm cho 5 l/s; bảng tra 3,4–7,5 l/s (19 mm) và 4,5–9,0 l/s (22 mm). ГОСТ Р 53331-2009 Bảng 1 (`AB_gost_53331_2009.pdf`, tr. 7): DN70 tia đặc ≥ 7,4 l/s tại 0,4 MPa. Sổ tay МЧС России 2002 Bảng 77–78 (`AB_kursgo_s.pdf`, tr. 88): РС-70 miệng 19 mm đạt 6,4–9,0 l/s (30–60 m.c.n) và 7,9–9,8 l/s (4–6 atm). |
| **Áp lực đầu lăng tối thiểu:** 2,5–4 bar (25–40 m.c.n) | **XÁC NHẬN CÓ ĐIỀU KIỆN** | Đúng với **lăng cầm tay chiến đấu cơ động** ngoài hiện trường: ГОСТ Р 53331-2009 (tr. 7–8) thử ở 0,4 MPa (4 bar); Sổ tay МЧС (tr. 87–88) dùng chuẩn 40 m.c.n (dải 30–60 m.c.n); IFSTA (`AB_sutter_ifsta.pdf`, tr. 3) dùng 50 psi (≈ 3,45 bar) cho lăng tia đặc. **Tuy nhiên cao hơn** mức tối thiểu của họng vách tường trong nhà chiều cao tia đặc 6–10 m (TCVN 4513:1988 Bảng 16: chỉ cần 10,0–18,5 m.c.n) và lăng Ru-lô (BS EN 671-1:2012 tr. 10: thử từ 0,2 MPa = 2 bar). |
| **1 xe chữa cháy cơ bản triển khai tối đa 2 lăng A hoặc 4 lăng B** | **XÁC NHẬN CÓ ĐIỀU KIỆN** *(đúng về chiến thuật & biên chế, KHÔNG phải do giới hạn bơm)* | Ở 40 m.c.n, 2 lăng A = 14,8 l/s hoặc 4 lăng B = 14,8 l/s (`C_ru_sibpsa.pdf`, tr. 61) — chỉ chiếm ~37% lưu lượng bơm 40 l/s của АЦ-40 hoặc 23–32% bơm 2.800–3.785 l/phút trên xe VN. Giới hạn thực tế đến từ: (1) **biên chế lăng theo xe** (Ural АЦ-6,0-40 trên `uzst.ru` mang đúng 2 lăng A DN70 + 4 lăng B DN50; Hino FM8JN7A mang 2 lăng D65 + 2 lăng D50 + 2 lăng 400 l/phút); (2) **nhân lực tiểu đội** 6–7 người (4–5 chiến sĩ cầm lăng); (3) **tổn thất đường vòi chính D66** (7,8 m/cuộn 20 m cho 1 lăng A + 2 lăng B, `C_ru_sibpsa.pdf` tr. 54–55) và thời gian cạn téc 5–6 phút khi chưa đấu trụ (`C_ru_uchmao_tactics.pdf` tr. 2). |

---

## 4. Nguồn mâu thuẫn & sai khác giữa các chuẩn (⚠️)

1. ⚠️ **Lỗi in ấn hệ số $S$ vòi 66 mm trong Sổ tay МЧС России 2002 (`AB_kursgo_s.pdf`, tr. 93, Bảng 84):** In nhầm thành `0,35` thay vì `0,035`. Kiểm chứng ngay tại Bảng 85 (tr. 94) cùng sách: tổn thất 1 cuộn vòi 66 mm tráng cao su cho 1 lăng A (7,4 l/s) là 1,9 m.c.n $\Rightarrow S = 1,9 / 7,4^2 \approx 0,035$.
2. ⚠️ **Sai số chiều dài cuộn vòi 20 m:** TCVN 5740:2023 Bảng 2 ghi `20 ± 0,1 m`, trong khi chuẩn gốc ГОСТ Р 51049-2019 Bảng 2 (tr. 8) ghi `20 ± 1 m`. Bản HTML `caselaw.vn` của TCVN 5740:2023 Bảng 4 cũng bị lỗi ký tự `≥` ở cột khối lượng tối đa (bản Nga là `не более` — không vượt quá).
3. ⚠️ **Áp suất phá hủy tối thiểu vòi cỡ 50–65 mm:** TCVN 5740:2023 & ГОСТ Р 51049-2019 yêu cầu $\ge 3,5\text{ MPa}$ (35 bar) cho vòi $P_{lv}=1,6\text{ MPa}$; EN 14540 yêu cầu $\ge 4,5\text{ MPa}$ (45 bar) cho $P_{lv}=1,5\text{ MPa}$; NFPA 1961 (vòi 2 lớp) đạt $\ge 1.200\text{ psi}$ ($\approx 8,27\text{ MPa}$).
4. ⚠️ **Áp suất tham chiếu thử lăng cầm tay:** Nga (ГОСТ Р 53331-2009) thử tại `0,4 MPa` (4 bar); Châu Âu (EN 15182-2) tại `6 bar`; Việt Nam (TCVN 13261:2021) thử tầm phun tia đặc tại `0,69 MPa` ($\approx 100\text{ psi}$); Mỹ (IFSTA) tách riêng tia đặc `50 psi` ($\approx 3,45\text{ bar}$) và phun sương `100 psi` ($\approx 6,9\text{ bar}$).
5. ⚠️ **Đơn vị & áp suất định mức bơm chữa cháy:** NFPA 1901 đo GPM tại `150 psi` (10,3 bar); EN 1028 đo l/phút tại `10 bar`; GOST Nga đo l/s tại `100 m.c.n` (~9,81 bar). Không so sánh trực tiếp lưu lượng nếu không quy đổi áp suất.
6. ⚠️ **Lỗi đơn vị trên web Hiệp Hòa CAFS:** Trang web ghi nhầm chiều dài cuộn vòi phản ứng nhanh là `30mm`, trong khi Catalogue PDF chính hãng (`C_hiephoa_catalog.pdf`, tr. 3) ghi đúng `30 m`. Đã lấy giá trị đúng từ Catalogue PDF.
7. ⚠️ **Thời gian mồi nước phụ thuộc độ cao hút thử nghiệm:** Shibaura thử ở 1 m (2,1–3,6 s), Rosenbauer NH55 ở 3 m (3 s / 100 L), Morita MPDV-90 ở 3 m ($\le 29\text{ s}$), còn xe Nga АЦ-40 & Hino FM8JN7A thử ở 7,5–8 m (20–30 s).
8. ⚠️ **Cường độ phun $I_{тр}$ nhà sản xuất hạng C (категория «В»):** Học viện PCCC Siberia (`DE_sibpsa_pozharnaya_taktika.pdf`, tr. 32) ghi 0,15 (bậc I–II), 0,20 (bậc III), 0,25 (bậc IV–V); Học viện PCCC Ivanovo (`DE_edufire37_t8_sbornik.pdf`, tr. 24) ghi 0,15 (bậc I–III), 0,20 (bậc IV), 0,25 (bậc V).
9. ⚠️ **Đảo dòng cồn (спирты) vs dầu quanh giếng phun:** Học viện Siberia (tr. 34) ghi cồn = `0,2 l/(s·m²)`, dầu quanh giếng = `0,4 l/(s·m²)`; bảng trên `fireman.club` ghi ngược lại (cồn `0,40`, dầu quanh giếng `0,20`). Đã giữ cả hai và ưu tiên bản PDF học viện.
10. ⚠️ **Tốc độ cháy lan $v_л$ giấy cuộn trong kho:** Học viện Siberia (tr. 30) ghi `0,3–0,4 m/phút`; Học viện Ivanovo (tr. 10) ghi `0,2–0,3 m/phút`.
11. ⚠️ **Tốc độ cháy lan khu dân cư nông thôn bậc V (gió mạnh, khô):** Học viện Siberia (tr. 30) ghi `20–25 m/phút`; Học viện Ivanovo (tr. 9) ghi `2,0–2,5 m/phút` (chênh đúng 10 lần — nghi lỗi dấu phẩy thập phân giữa các bản in).
12. ⚠️ **Phương pháp Nga vs Grimwood (Anh) vs NFA (Mỹ):** Với đám cháy văn phòng 100 m², hệ Nga ($I_{тр}=0,06\text{ l/(s·m²)} \Rightarrow 360\text{ l/min}$) sát với Grimwood TFR ($400\text{ l/min}$), trong khi công thức NFA ($L \times W / 3\text{ gpm} \approx 1.350\text{ l/min}$) cao hơn ~3,5 lần vì gộp cả lưu lượng dự phòng/bảo vệ.
13. ⚠️ **Thời gian chữa cháy (1–3 giờ) vs thời gian dập tắt tính toán (10–15 phút):** QCVN 06 / СП 8.13130 (1–3 giờ, kho gỗ hở $\ge 5$ giờ) dùng để tính tổng dung tích bể nước; còn 10–15 phút (giáo trình Nga) là thời gian phun bọt dập tắt chất lỏng cháy; TCVN 7336:2021 quy định 30–60 phút cho sprinkler nước.
14. ⚠️ **Khoảng cách tối thiểu trụ nước tới tường nhà:** QCVN 06:2022/BXD Mục 5.1.4.6 quy định `≥ 1 m`; СП 8.13130.2020 Mục 8.8 (Nga) quy định `≥ 5 m`.
15. ⚠️ **Bán kính phục vụ trụ/nguồn nước ngoài nhà VN:** QCVN 06:2022/BXD gốc (Mục 5.1.4.7 & 5.1.5.9) và TCVN 3890:2023 (Mục 5.4.2.2) quy định `≤ 200 m` (xe bơm), nhưng **Sửa đổi 1:2023 QCVN 06:2022/BXD** đã mở rộng lên `≤ 400 m` (xe bơm) và `≤ 300 m` (máy bơm di động).
16. ⚠️ **Độ sâu ngập tối thiểu trên lưới lọc ống hút:** Alabama Fire College Manual (2013, tr. 49) ghi `≥ 2 ft (0,6 m)`; Sandoval County Fire Dept. Field Notes (2012, tr. 5) ghi `≥ 18 in (0,46 m)`.
17. ⚠️ **Thời gian xuất xe (Turnout time):** Chuẩn huấn luyện ПСП Nga (UrFU 2017) định mức `30–52 s`; NFPA 1710 (Mỹ) quy định `≤ 80 s` (phân vị 90%); đo thực tế ban đêm 00:00–06:00 (Upson & Notarianni 2010, trích trong USFA EFO49426 tr. 13) đạt `158 s` (phân vị 90%).

---

## 5. Kết quả tự kiểm 10 dòng ngẫu nhiên (`thong_so.csv`)

Chọn ngẫu nhiên 10 dòng bằng script `verify_10_rows.py` (`random.seed(20261128)`), mở lại trực tiếp URL (kiểm tra HTTP status) và đối chiếu đúng số trang trên PDF cục bộ hoặc raw HTML:

| STT | Dòng CSV | Nhóm | Thông số | Giá trị | HTTP | Kết quả đối chiếu trang nguồn |
| :-: | :-: | :-: | :--- | :--- | :-: | :--- |
| 1 | 5 | A | Đường kính trong thực tế vòi đẩy (DN40–DN300) | DN40: 38(+2,0); DN50: 51(+2,0); DN65: 66(+2,0)... | 200 | **PASS** — HTML `caselaw.vn`, khớp số `150, 152, 2,0, 2,5` |
| 2 | 16 | A | Hệ số sức kháng $S$ 1 cuộn vòi 20 m | 51mm: 0,15/0,3; 66mm: 0,035/0,077; 77mm: 0,015/0,03... | 200 | **PASS** — `AB_kursgo_s.pdf`, đúng trang 93 (Bảng 84), khớp `0,00046, 0,002, 0,004, 0,015` |
| 3 | 26 | B | Áp suất thử độ bền thủy lực lăng cầm tay (TCVN 13261:2021) | 2,0 MPa (duy trì ≥ 1 phút) | 200 | **PASS** — `AB_vfra_tcvn13261.pdf`, đúng trang 6–7, khớp `2,0, 1` |
| 4 | 31 | B | Thông số lăng phun mưa đa năng (GOST R 53331-2009) | DN38: Q≥1,5 l/s; DN50: Q≥2,0 l/s; DN70: Q≥7,0 l/s... | 200 | **PASS** — `AB_gost_53331_2009.pdf`, đúng trang 7, khớp `0,9, 1,5, 10, 11` |
| 5 | 61 | C | Xe chữa cháy Hyundai HD260 (10 khối Hiệp Hòa) | 9.000 nước + 1.000 foam; bơm 4.731 l/phút | 200 | **PASS** — HTML `hiephoa.com.vn`, khớp `9.000, 1.000, 4.731` |
| 6 | 94 | D | Cường độ phun nước — Gỗ xẻ xếp đống | 0,20–0,45 l/(s·m²) | 200 | **PASS** — `DE_sibpsa_pozharnaya_taktika.pdf`, đúng trang 33, khớp `0,45` |
| 7 | 101 | D | Hệ số giảm cường độ phun (thấm ướt & bảo vệ) | Giảm 2 lần (thấm ướt); giảm 2–4 lần (bảo vệ) | 200 | **PASS** — `DE_edufire37_t8_sbornik.pdf`, đúng trang 23, khớp `2, 4` |
| 8 | 102 | D | Chiều sâu chữa cháy tính toán $h_т$ | 5 m (lăng cầm tay); 10 m (lăng giá) | 200 | **PASS** — `DE_edufire37_t8_sbornik.pdf`, đúng trang 22, khớp `5, 10` |
| 9 | 119 | E | Tốc độ cháy lan $v_л$ — Trường học, bệnh viện | 0,6–1,0 (bậc I–II); 2,0–3,0 (bậc III–IV) | 200 | **PASS** — `DE_sibpsa_pozharnaya_taktika.pdf`, đúng trang 31, khớp `0,6, 1,0, 2,0, 3,0` |
| 10 | 142 | F | Thông số cơ bản trụ nước chữa cháy (TCVN 6379:2024) | $P_{lv}\ge 1$ MPa; $P_{thử}\ge 1,5$ MPa; DN 125; $S\le 1,2\times 10^3$ | 200 | **PASS** — `FG_DuThao_TCVN6379_TruNuocChuaChay.pdf`, đúng trang 4–10, khớp `1, 1,2, 1,5, 110` |

**Tổng kết tự kiểm:** **10/10 PASS** (100% mở được link HTTP 200 và tìm thấy đúng con số tại đúng trang đã ghi).

---

## 6. Tài liệu bỏ qua vì nội bộ

- **Số lượng:** **0 tài liệu** (không gặp tài liệu gắn nhãn "Mật", "Lưu hành nội bộ", "Tài liệu nội bộ" trong quá trình thu thập; không truy cập `D:\Khuê phương tiện` và `D:\NHẬT ANH`).

---

## 7. Trang bị chặn / lỗi kết nối / trả phí (25 URL — đã bỏ qua, không vượt chặn)

| URL | Lý do & hướng xử lý |
| :--- | :--- |
| `https://thuvienphapluat.vn/TCVN/...` (TCVN 5740:2023, 13261:2021, 13418:2022) | HTTP 403 (anti-bot / yêu cầu tài khoản) — thay bằng `caselaw.vn`, `vfra.org`, `thietbipcccbinhduong.com` |
| `https://docs.cntd.ru/document/...` (5 URL GOST & СП) | ConnectTimeoutError — thay bằng PDF/HTML gốc trên `files.stroyinf.ru` |
| `https://www.fireresponse.com.au/wp-content/uploads/2022/04/flow-reach-turbojet-100-psi.pdf` | HTTP 403 — thay bằng 2018 Akron Brass Technical Data PDF trên `media.idexcorp.com` |
| `https://www.fs.usda.gov/t-d/pubs/html/02511318/02511318.htm` | HTTP 403 |
| `https://denver.prelive.opencities.com/.../engineer-formula-reference.pdf` | HTTP 403 |
| `https://manuals.plus/m/...` (2 URL Darley & Hale) | HTTP 403 — thay bằng catalogue gốc từ `darley.com` và `media.idexcorp.com` |
| `https://www.godiva.co.uk/media/pdf/Prima_P1_Aluminium_Pump_Spec_12-2014_Rev2.pdf` | HTTP 404 — thay bằng Prima P1–P2 Manual từ `media.idexcorp.com` |
| `https://tieuchuan.vsqi.gov.vn/tieuchuan/view?sohieu=TCVN+12110%3A2018` | Lỗi chứng chỉ SSL (`CERTIFICATE_VERIFY_FAILED`) |
| `https://www.fireengineering.com/firefighting/update-of-the-fire-flow-formula/` | HTTP 403 Forbidden |
| `https://www.firefighternation.com/training/simple-ways-to-determine-your-fire-flow-requirements/` | HTTP 403 Forbidden |
| `https://mchs.gov.by/upload/iblock/0ef/0ef35663ef9a9f95afedc5433982a3c3.pdf` | HTTP 403 Forbidden |
| `https://base.safework.ru/win/law?doc&nd=33301723&nh=0&ssect=1` | Lỗi chứng chỉ SSL |
| `https://vibonline.com.vn/wp-content/uploads/2023/08/DT-lan-2-Sua-doi-QCVN06.2022BXD_V2_sau-Hoi-thao-BXD.pdf` | Lỗi chứng chỉ SSL — thay bằng bản hợp nhất từ `datafiles.chinhphu.vn` |
| `https://fireman.club/statyi-polzovateley/metodika-provedeniya-pozharno-takticheskix-raschetov/` | Paywall một phần (mục 2–3 yêu cầu thuê bao) — không vượt trả phí, thay bằng PDF Học viện PCCC Ivanovo MChS Nga |
| `https://cyberleninka.ru/article/n/rezultaty-eksperimentalnogo-opredeleniya-gidravlicheskogo-soprotivleniya-naporno-vsasyvayuschego-rukava` | Read timeout (12 s) |
| `https://atapars.com/wp-content/uploads/2021/01/atapars.com-NFPA-291-2007.pdf` | HTTP 403 Forbidden |
| `https://www.dep.state.pa.us/dep/deputate/waterops/redesign/tablesnformulas/Pages/firehydrantcolor.htm` | Connection timeout (25 s) |
| `https://g7.cdnchinhphu.vn/api/download/stream?...` | Lỗi chứng chỉ SSL — thay bằng bảng đối chiếu SĐ 1:2023 của ICCI |

---

## 8. Từ khóa đã thử (66 từ khóa)

- **Nhóm A & B:** `"TCVN 5740" vòi đẩy chữa cháy`, `"TCVN 13261" OR "TCVN 13418" lăng chữa cháy`, `"ГОСТ Р 51049" рукава пожарные напорные`, `"ГОСТ Р 53331" стволы пожарные ручные РС-50 РС-70 РСК-50`, `"сопротивление одного рукава" "0,015" OR "0,13" справочник РТП`, `"NFPA 1961" fire hose service test pressure`, `fire hose friction loss coefficient C "FL = C Q2 L" "29.7" IFSTA`, `"EN 15182" OR "EN 14540" OR "EN 671" fire hose nozzle`, `"ГПС-600" OR "ЛС-С40" OR "ЛС-С20" ствол лафетный`, `"Akron Brass" OR "Elkhart Brass" OR "POK" fire nozzle catalog`, `"TCVN 4513" OR "TCVN 2622" "lưu lượng" "2,5 l/s" "lăng"`, `site:files.stroyinf.ru "ГОСТ Р 51049" OR "ГОСТ Р 53331"`, `site:caselaw.vn "TCVN 5740" OR "TCVN 13261" OR "TCVN 13418"`.
- **Nhóm C:** `"Rosenbauer" "NH35" OR "NH55" pump datasheet`, `"Godiva" "Prima" fire pump datasheet`, `"Darley" OR "Hale" midship fire pump "Qmax" OR "LSP"`, `"Morita" fire pump "ME-5" OR "A-2"`, `"Shibaura" fire pump "P572" OR "TF"`, `site:hiephoa.com.vn "xe chữa cháy"`, `"xe chữa cháy" "Hino" "FG8JJ7A" OR "FM8JN7A"`, `"xe chữa cháy" "Isuzu" "FVR" OR "NQR"`, `"xe chữa cháy" "Hyundai" "HD120" OR "HD260"`, `"TCVN 13316" OR "TCVN 12110" "xe chữa cháy"`, `"АЦ-40" OR "АЦ-6,0-40" пожарная автоцистерна "ствол А" "ствол Б"`, `"тактические возможности" "АЦ-40"`.
- **Nhóm D & E:** `"Справочник руководителя тушения пожара" Теребнев / Повзик "интенсивность подачи" "линейная скорость"`, `"требуемая интенсивность подачи" "линейная скорость распространения горения" таблица`, `"СП 8.13130.2020" "продолжительность тушения пожара"`, `"National Fire Academy" "Needed Fire Flow" "Iowa State" formula`, `"firefighting water" "application rate" Grimwood OR Sardqvist`, `site:fireman.club "интенсивность подачи" "линейная скорость"`, `site:sibpsa.ru OR site:edufire37.ru OR site:academygps.ru "линейная скорость распространения" "интенсивность подачи"`, `"QCVN 06:2022/BXD" "thời gian chữa cháy"`, `"TCVN 7336:2021" "Bảng 1" "cường độ phun"`, `"расчетное время тушения" "10 мин" OR "15 мин"`, `"NFPA 13" "design density" "Light Hazard" "Ordinary Hazard"`.
- **Nhóm F & G:** `"NIST Technical Note 1661" nvlpubs.nist.gov`, `"NIST Technical Note 1797" nvlpubs.nist.gov`, `"QCVN 06:2022/BXD" "trụ cấp nước chữa cháy" "áp suất tự do"`, `"Sửa đổi 1:2023 QCVN 06:2022/BXD" "trụ"`, `"TCVN 6379" OR "TCVN 3890:2023" "trụ nước chữa cháy"`, `"СП 8.13130.2020" "пожарных гидрантов"`, `site:files.stroyinf.ru "5398-76" OR "53253-2009"`, `"всасывающих рукавов" "сопротивление" "высота всасывания"`, `"Нормативы по пожарно-строевой" "боевое развертывание" МЧС России`, `"NFPA 1710" "turnout time" "travel time"`, `"NFPA 291" "hydrant" "20 psi"`, `"suction hose" "maximum lift" "friction loss" fire pump`, `site:rand.org "travel time" "fire" Kolesar Walker`, `"firefighter" "stair climbing speed" OR "walking speed" SCBA`.
