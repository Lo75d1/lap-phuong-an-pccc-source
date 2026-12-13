# Mẫu PC08, PC09: đầu ra chính của app (28/11/2026)

## Nguồn gốc (công khai)
- Nghị định 105/2025/NĐ-CP, **Phụ lục VIII "Các biểu mẫu"**. File trong kho: `D:\AI WORK\pccc-tu-lieu\cho-vuong-vong6\V56_ND_105_2025_ND_CP.pdf`. File là bản scan, không có chữ, phải xem ảnh.
- **PC08**: Phương án chữa cháy, cứu nạn, cứu hộ của cơ quan Công an (Phòng Cảnh sát PCCC và CNCH lập cho cơ sở). PDF tr.134–148. Ký hiệu sơ đồ ở tr.146–148.
  Tách riêng: `pccc-tu-lieu\mau-pc08-pc09\ND105_PL8_mau_PC08_tr134-148.pdf`.
- **PC09**: Phương án cứu nạn, cứu hộ của cơ quan Công an (tai nạn, sự cố trên địa bàn). PDF tr.149–160. Ký hiệu ở tr.158–160.
  Tách riêng: `…\ND105_PL8_mau_PC09_tr149-160.pdf`.
- Ảnh trang ký hiệu (150 dpi) để vẽ lại SVG: `…\mau-pc08-pc09\ky_hieu_ND105_tr146..148, 158..160.png`.
- **Cần kiểm tra:** Nghị định 347/2026/NĐ-CP (08/9/2026) có Phụ lục VIII biểu mẫu. Chưa biết nó có thay mẫu PC08, PC09 không. Phải mở văn bản gốc (datafiles.chinhphu.vn) trước khi chốt mẫu đi thi.

## Bộ ký hiệu chính thức (tr.147)
Bộ ký hiệu có sẵn đủ các loại xe ní nhắc tới:
- **Xe chữa cháy:** xe chỉ huy CH, xe chữa cháy có téc, xe bơm B, xe trạm bơm TB, CAFS, xe thang, xe nâng.
- **Xe hỗ trợ:** xe cứu nạn cứu hộ CNCH, **xe cứu thương** (dấu chữ thập), **xe cẩu**, **xe máy xúc**, xe máy ủi, xe chở nước H2O, xe chở quân CQ, xe tiếp nhiên liệu XD.
- **Thiết bị:** máy bơm khiêng tay, máy bơm nổi, tàu, xuồng, đệm hơi, thang ba, thang móc, thang dây.
- **Ký hiệu khác:** đèn chiếu sáng, máy hút khói, hướng gió, điểm phát sinh cháy, lối thoát nạn, đường ống V-100 / C-100, trụ nước.

Xe CSGT, xe công an phường, điện lực, cấp nước: mẫu chỉ ghi ở phần "Nhiệm vụ của các lực lượng khác" (mục 7.3: Công an xã, CSGT, Cảnh sát cơ động, điện lực, cấp nước, y tế). Chưa thấy ký hiệu riêng cho các xe này.

## Khung PC08 (theo mẫu) → app làm gì
| Mục mẫu | App |
|---|---|
| Sơ đồ tổng mặt bằng | Bản đồ + xuất ảnh |
| A. Đặc điểm cơ sở: vị trí, tọa độ, giáp ranh 4 phía; giao thông (cổng rộng, cao; đường rộng, cao); nguồn nước (bảng: trữ lượng hoặc lưu lượng, khoảng cách) | Lấy từ chấm điểm + scan OSM + nhập tay; kiểm đường xe theo QCVN 06 (≥ 3,5 m, ≥ 4,5 m) |
| Tính chất nguy hiểm cháy, chất cháy chủ yếu, số người | Chọn loại cơ sở + vật liệu (vòng 1, vòng 4) |
| B.1 Giả định tình huống cháy phức tạp nhất | Ô nhập: giờ, chỗ cháy, nguyên nhân, chất cháy |
| B.2 Tính diện tích đám cháy, diện tích chữa cháy | **Tự tính** (đã có trong `tinh_toan.js`) |
| B.3 Chiến thuật | Chọn: theo diện tích, chu vi, mặt lửa, thể tích |
| B.4 Tính lực lượng, phương tiện | **Tự tính** (phần cần thêm) |
| B.5 Bảng thống kê lực lượng huy động (trực tiếp + hỗ trợ: y tế, điện lực, cấp nước, CSGT…) | Tự lập từ các xe kéo lên bản đồ |
| B.6–7 Nhiệm vụ từng lực lượng, sơ đồ bố trí lực lượng (ký hiệu tr.147) | Sinh câu mẫu từ vị trí xe; sơ đồ = bản đồ + ký hiệu |
| C. Các tình huống khác | Lưu nhiều tình huống trong một phương án |
| Theo dõi thực tập phương án | Bảng nhập tay |

## Chuỗi tính trong mẫu (cách ghi đang dùng thực tế)
Đánh số theo một bản PC08 đã điền người dùng tìm được (file người dùng giữ, **không chép vào dự án**: có tên, số điện thoại cơ sở thật):
1. Thời gian cháy tự do: T = T_báo cháy + T_xuất xe + T_đi đường + T_triển khai. T_đi đường = 60·L/v_xe (phút).
2. Bán kính cháy lan: R = 0,5·v·T1 + v·T2, với T1 = 10 phút, T2 = T − 10 (khớp công thức Ivanovo đã có).
3. Hình dạng đám cháy: tròn, nửa tròn, góc, chữ nhật, theo vị trí phát sinh và kích thước nhà.
4. Diện tích đám cháy: F = π·R² (tròn); 0,5·π·R² (nửa tròn).
5. Diện tích chữa cháy: F_cc = π·h·(2R − h) (tròn); 0,5·π·h·(2R − h) (nửa tròn); h = 5 m lăng cầm tay.
6. Lưu lượng chữa cháy: Q = F_cc · I.
7. Số lăng chữa cháy: N_l = Q / q_lăng, làm tròn lên.
8. Số xe chữa cháy: N_xe = N_l / (số lăng một xe), làm tròn lên.
9. Lưu lượng làm mát: Q_lm = 0,5·Q (mẫu này lấy 0,5).
10. Số lăng làm mát: Q_lm / q_lăng B.
11. Số xe làm mát.
12. Số tiểu đội = tổng số xe.
13. Số CBCS = số tiểu đội × 6.
14. Thêm xe trạm bơm, truyền nước (+1 tiểu đội).
15. Thêm xe CNCH (+1 tiểu đội).
16. Tổng lực lượng, phương tiện.

Còn để trống trong mẫu (app làm thêm được): 3.3 lượng nước, chất chữa cháy cần thiết; xe téc, xe cứu thương, xe thông tin chiếu sáng.

## Lỗi thấy trong bản mẫu đã điền (app phải tránh)
- Ghi vận tốc cháy lan "1 (m/s)", đúng phải là **m/phút**.
- Cùng một bài nhưng F_cc ghi 109,9 rồi tính tiếp bằng 109,09.
- Số lăng một xe lúc lấy 2, lúc lấy 4, không nói rõ.
- Có chỗ T2 lấy thời gian của xe chi viện (18 phút) mà không ghi rõ.

Vì vậy app hiện từng bước có số, đơn vị và nguồn, để người duyệt dò được.

## Hệ số mẫu dùng mà chưa có nguồn trong kho
Các hệ số sau cần tìm nguồn VN hoặc ghi "giả định":
- I = 0,1 l/(s·m²) cho kho giày dép;
- q lăng A = 7 l/s, lăng B = 3,5 l/s;
- làm mát bằng 0,5·Q;
- 6 CBCS mỗi tiểu đội;
- v_xe.

Dữ liệu kho hiện có: lăng theo Bảng 77 (vòng 1). Dặn Anti tìm thêm "tài liệu hướng dẫn nghiệp vụ" công khai, hoặc xin đơn vị.
