# Biên bản kiểm kết quả Anti, thông số vòng 5: CNCH và an toàn hiện trường (Claude, 28/11/2026)

## Đếm
- `thong_so.csv`: 580 dòng, 13 cột. Mỗi ô đúng một số (580/580), không ô trống.
- Theo nhóm: M1 185, M2 50, M3 14, M4 46, M5 49, M6 98, M7 9, N1 17, N2 45, N3 27, N4 40.
- 93 nguồn, 64 có file tải về. Bảng: `bang_M2_vung_lam_viec_xe_thang.csv` (24 dòng), `bang_M6_erg_khoang_cach_cach_ly.csv` (21 dòng, 16 hóa chất).
- M1 còn 7 model chưa có số (liệt kê trong README của Anti).

## Đối chiếu độc lập
Dùng script `kiem_v2.py` của Claude (để ở scratchpad), mở đúng trang PDF ghi (±1 trang).

| Nhóm | Khớp | Nghi lệch | Trang scan | Không có PDF |
|---|---|---|---|---|
| M1 | 107 | 17 | 0 | 61 |
| M2 | 27 | 4 | 3 | 16 |
| M3 | 5 | 0 | 0 | 9 |
| M4 | 45 | 1 | 0 | 0 |
| M5 | 12 | 0 | 4 | 33 |
| M6 | 98 | 0 | 0 | 0 |
| M7 | 0 | 0 | 0 | 9 |
| N1 | 17 | 0 | 0 | 0 |
| N2 | 45 | 0 | 0 | 0 |
| N3 | 25 | 2 | 0 | 0 |
| N4 | 38 | 2 | 0 | 0 |

Tổng: 419 dòng khớp trên 445 dòng có PDF.

Coi tay các dòng nghi lệch: **tất cả đúng.** Script báo lệch vì:
- Coltri MCH 16 (dòng 52–56): chữ trong PDF bị mã hóa thành ký tự toàn khổ. Đọc ra vẫn đúng: "charging rate of 9 CFM (265 L/min)", "15 Litre cylinder… 200 bar in 8 minutes", "330 Bar".
- Magirus M55L (dòng 187–190): số nằm trong hình biểu đồ vùng làm việc, PDF tr.11. Claude xem hình: 18,1 m (300 kg) / 19,1 / 20,1 / 21,1 / 22,0 / 23,0 m (1080 kg). Khớp.
- NIST wood collapse (dòng 538–539, PDF tr.24): sách ghi "16 ¾ min and 17 ½ min", Anti đổi thành 16,75 và 17,5 phút. Khớp.
- Dräger PSS 7000 (dòng 547, tr.9): "> 1,000". NFPA 1981 (dòng 567): 2216 psi báo ở 33% là 730. Khớp.
- ERG 2024 (bảng M6, PDF tr.292): H2S UN1053 cách ly 30 m; ngày 0,1 / đêm 0,5 km; rò lớn 400 m, 2,4 / 6,3 km. Khớp.

Chưa coi tay: khoảng 15 dòng nghi lệch còn lại của M1, M2 (đèn Terex, Nardi, L&W, Savox, Pelican…); 196 dòng nguồn HTML.

## Nhận xét
- Đủ để app có phần CNCH: vùng làm việc xe thang (xe có với tới người kẹt không), đệm nhảy, vòng cách ly hóa chất theo ERG, thời gian bình khí thở, ngưỡng bức xạ nhiệt (đứng cách lửa bao xa), thời gian sập mái.
- Số y khoa ("giờ vàng", sống sót dưới nước) và ngưỡng bức xạ là số nước ngoài, app ghi "tham khảo".
- Bình thở N4 có công thức thời gian làm việc: thay số giả định khi tính chiến sĩ vào trong.
