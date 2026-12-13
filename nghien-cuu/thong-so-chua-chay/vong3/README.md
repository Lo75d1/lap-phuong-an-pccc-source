# Tổng hợp thông số kỹ thuật phun sương, phun điểm & làm mát khói — Vòng 3 (Nhóm K1–K4)

Ngày tổng hợp: **28/11/2026**  
Thư mục kết quả: `D:\AI WORK\web-pccc\nghien-cuu\thong-so-chua-chay\vong3\` *(không chỉnh sửa file vòng 1, vòng 2)*  
Thư mục PDF mới tải: `D:\AI WORK\pccc-tu-lieu\thong-so-chua-chay\vong3\` (**17 file PDF mới**)

---

## 1. Thống kê số dòng theo nhóm (K1–K4)

| Nhóm | Nội dung | Số dòng `thong_so.csv` | Quy chuẩn 1 số/ô | Số công thức `cong_thuc.md` |
| :---: | :--- | :---: | :---: | :---: |
| **K1** | Phun sương (góc nón, tầm phun theo góc/áp suất, cỡ hạt, phần nước bốc hơi) | **76** | 76/76 (100%) | 2 |
| **K2** | Phun điểm (3D Gas Cooling, Short/Long Pulse, Penciling, Painting, giới hạn áp dụng) | **52** | 52/52 (100%) | 0 |
| **K3** | Công thức & thông số vật lý làm mát khói (nhiệt hấp thụ, giãn nở hơi nước, bay hơi giọt) | **47** | 47/47 (100%) | 8 |
| **K4** | Phun sương áp lực cao (UHP, Cold Cut Cobra, FogNail, NFPA 750, Nga ТРВ) | **67** | 67/67 (100%) | 1 |
| **Tổng** | **Nhóm K (K1–K4)** | **242** | **242/242 (100%)** | **11** |

- **Tổng số nguồn công khai đã kiểm chứng (`vong3/nguon.csv`):** **29 nguồn** (17 PDF mới tải + 7 PDF sẵn có từ kho/vòng 1 + 5 trang HTML mở trực tiếp).
- **Mục còn trống:** **Không có** (cả 4 tiểu nhóm K1–K4 đều có đầy đủ thông số gốc kèm trang PDF/HTML và trích nguyên văn).
- **Kiểm tra cấu trúc tự động:** 0 dòng gộp nhiều số vào 1 ô (`Non-single-number gia_tri: 0`); 0 ô thiếu cột bắt buộc.

---

## 2. Nguồn mâu thuẫn & sai khác giữa các chuẩn (⚠️)

1. ⚠️ **Cold Cut Cobra — lưu lượng danh định:** Tài liệu tổng hợp nghiên cứu (*Research & Method Summary*) ghi lưu lượng danh định `~60 l/min`, trong khi datasheet kỹ thuật C 360 / C 360 HLS ghi tối đa `58 l/min` (`15,5 US gpm`); phiên bản nhỏ hơn C 330 P ghi tối đa `28 l/min`.
2. ⚠️ **FogNail — áp suất & lưu lượng theo phiên bản:** Hướng dẫn SFGN-Fognail-GmbH (Đức, `CN_04_FogNail_UserGuide.pdf`) khuyến nghị áp suất làm việc `~7 bar (102 psi)`; bản Low Pressure Fognail của Waterfog AB (Thụy Điển) ghi `70 l/min` ở 8 bar và `91 l/min` ở 12 bar (đường kính thân `17 mm`, áp tối đa `20 bar`).
3. ⚠️ **Ngưỡng định nghĩa cỡ hạt sương mịn (water mist / ТРВ):** NFPA 750 (Mỹ) quy định $D_{v0.99} < 1.000\ \mu\text{m}$; СП 5.13130.2009 (Nga) quy định đường kính trung bình hạt $\le 150\ \mu\text{m}$.
4. ⚠️ **Nhiệt ẩn hóa hơi của nước ở 100°C:** Särdqvist (2002, tr. 35) dùng `2.260 kJ/kg`; Grimwood/Barnett (2005/2020, tr. 24) dùng `2.257 kJ/kg` (chênh 0,13% do làm tròn).
5. ⚠️ **Nhiệt dung riêng hơi nước khi quá nhiệt:** Särdqvist (2002, tr. 35 Bảng 2.1) ghi `2,0 kJ/(kg·K)` ở 700°C; trong khi Ví dụ 3 của Grimwood (tr. 25, trích Barnett) tính bước 100→300°C dùng hệ số `4,090 kJ/kg` dẫn tới tổng `3.418 kJ/kg` — có khả năng nhầm lẫn hệ số gần $c_p$ nước lỏng trong ví dụ gốc.
6. ⚠️ **Góc nón phun cho 3D Gas Cooling:** Trường phái CFBT-BE (Karel Lambert) và Dräger khuyến nghị `40°–60°` cho xung ngắn (Short Pulse) và `~30°` cho xung dài (Long Pulse); quy trình Hà Lan (NIPV Manschap A 2018) chuẩn hóa `10°–30°` cho xung dài 3 s và `30°` cho xung ngắn 1 s; thử nghiệm NIST BFRL (1998) cho kết quả tối ưu ở `60°–75°` khi phun từ trần xuống.
7. ⚠️ **Hiệu quả giữa 3D Pulse Method và Arc Method (US Flow & Move):** Thực nghiệm NIPV (2021) trong hành lang 20 m cho thấy Arc Method hạ nhiệt lớp khói mạnh và nhanh hơn 3D Pulse Method (ví dụ LP 250: giảm 184°C so với 115°C ở độ cao 2,2 m), nhưng tiêu thụ lượng nước gấp ~3–4 lần (`275 L` so với `70 L`).

---

## 3. Kết quả tự kiểm 10 dòng ngẫu nhiên (`vong3/thong_so.csv`)

Chọn ngẫu nhiên 10 dòng bằng `merge_and_verify_v3.py` (`random.seed(202611283)`), mở lại link trực tiếp và đối chiếu đúng trang trên PDF cục bộ / HTML (với trang scan không có text layer của Särdqvist đã render ảnh trang 158 kiểm tra bằng mắt):

| STT | Dòng CSV | Nhóm | Model | Thông số | Giá trị | HTTP | Kết quả đối chiếu trang nguồn |
| :-: | :-: | :-: | :--- | :--- | :---: | :-: | :--- |
| 1 | 34 | K1 | Elkhart Brass Select-O-Flow CSW-L (300 gpm) | Tầm phun hiệu quả tia sương rộng 90° ở 100 psi | `71 ft` | 520* | **PASS (PDF cục bộ)** — `AB_elkhart_tech.pdf`, đúng tr. 1, khớp `71` *(máy chủ elkhartbrass.com báo Cloudflare 520 lúc kiểm lại)* |
| 2 | 93 | K2 | 3D Gas Cooling (Long Pulse — NIPV) | Góc nâng phun tối thiểu | `30 độ` | 200 | **PASS** — `K23_nipv_water_goes_up_in_smoke.pdf`, đúng tr. 77, khớp `30` |
| 3 | 99 | K2 | 3D Gas Cooling (Temperature Check — NIPV) | Đường kính vùng phun kiểm tra nhiệt độ trần tối đa | `1.5 m` | 200 | **PASS** — `K23_nipv_water_goes_up_in_smoke.pdf`, đúng tr. 83, khớp `1.5` |
| 4 | 100 | K2 | 3D Pulse Method (HP 119 l/min — NIPV) | Lưu lượng lăng áp suất cao đo thực tế | `119 L/min` | 200 | **PASS** — `K23_nipv_water_goes_up_in_smoke.pdf`, đúng tr. 19, khớp `119` |
| 5 | 118 | K2 | 3D Gas Cooling (Short Pulse — CFBT-BE) | Góc nón phun tối đa | `60 độ` | 200 | **PASS** — HTML `belgianfiresafety.com`, khớp `60` |
| 6 | 122 | K2 | 3D Gas Cooling (Long Pulse — CFBT-BE) | Góc nón phun xung dài | `30 độ` | 200 | **PASS** — HTML `belgianfiresafety.com`, khớp `30` |
| 7 | 149 | K3 | Năng lực làm mát khói (Särdqvist) | Thể tích khói nóng làm mát được trên 1 kg nước (600°C → 100°C) | `11.2 m³/kg` | 200 | **PASS (kiểm ảnh trang scan)** — `DE_sardqvist_water_extinguishing_agents.pdf`, đúng tr. 156 (PDF tr. 158): công thức ghi rõ `= 11.2 m³/kg` |
| 8 | 184 | K4 | FogNail Low Pressure (Waterfog AB) | Đường kính thân đinh / lỗ đục | `17 mm` | 200 | **PASS** — HTML `commandcompetence.com`, khớp `17` |
| 9 | 200 | K4 | Cold Cut Cobra (SP Fire Technology) | Vận tốc ngang hạt nước ở khoảng cách 15 m | `5 m/s` | 200 | **PASS** — `K14_cobra_droplet.pdf`, đúng tr. 9 (Bảng 3), khớp `5` |
| 10 | 217 | K4 | Rosenbauer UHPS / UHPS SKID | Lưu lượng phun nước | `38 l/min` | 200 | **PASS** — `K14_rosenbauer_uhps_skid.pdf`, đúng tr. 1, khớp `38` |

**Tổng kết tự kiểm:** **10/10 PASS** (9/10 link trực tiếp HTTP 200, 1 link `elkhartbrass.com` tạm lỗi Cloudflare 520 nhưng khớp đúng tr. 1 trên bản PDF đã tải từ vòng 1; 10/10 khớp chính xác con số trên đúng trang đã ghi).

---

## 4. Tài liệu bỏ qua vì nội bộ

- **Số lượng:** **0 tài liệu** (không gặp tài liệu "Mật", "Lưu hành nội bộ", "Tài liệu nội bộ"; không truy cập `D:\Khuê phương tiện` và `D:\NHẬT ANH`).

---

## 5. Trang bị chặn / lỗi kết nối (7 URL — đã bỏ qua, không vượt chặn)

| URL | Lý do |
| :--- | :--- |
| `https://fognail.com/` | RemoteDisconnected (máy chủ đóng kết nối trực tiếp) |
| `https://www.fireresponse.com.au/wp-content/uploads/2022/04/flow-reach-turbojet-100-psi.pdf` | HTTP 403 Forbidden |
| `https://iffmag.com/ultra-high-pressure-new-old-tool-fighting-fire/` | HTTP 403 Forbidden |
| `https://www.fireengineering.com/fire-safety/ultra-high-pressure-firefighting-technology/` | HTTP 403 Forbidden |
| `https://commandcompetence.com/sitemap.xml` | Mod_Security HTTP 406 Not Acceptable |
| `https://nparc.cisti-icist.nrc-cnrc.gc.ca/eng/view/object/?id=85a3c03b-ad6b-4e4f-bf10-3885f8664157` | DNS không phân giải tên miền cũ (đã trích bảng gốc NRC RR-124 từ Grimwood tr. 13–14) |
| `https://ulri.figshare.com/articles/report/Impact_of_Fire_Attack_.../28084874?file=51360443` | HTTP 202 (JS/anti-bot challenge của Figshare) — đã tải trực tiếp báo cáo UL FSRI từ CloudFront chính thức của `fsri.org` |
