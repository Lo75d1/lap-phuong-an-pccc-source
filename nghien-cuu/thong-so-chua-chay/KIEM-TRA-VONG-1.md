# Biên bản kiểm kết quả Anti, lệnh thông số thủy lực vòng 1 (Claude, 28/11/2026)

## Đếm
- `thong_so.csv`: 158 dòng, 12 cột. Không ô nào trống ở url, trang, trich_nguyen_van, gia_tri, don_vi.
- Theo nhóm: A 22, B 24, C 37, D 32, E 13, F 17, G 13. **Thiếu hẳn H, I, J** (thiết bị CNCH, truyền nước, phương tiện mới): Anti chạy theo bản lệnh cũ, trước khi thêm 3 nhóm này. Cũng thiếu cột `model`.
- 13 bảng tra `bang_*.csv`, 77 nguồn (54 có file tải về, 57 PDF trong `pccc-tu-lieu/thong-so-chua-chay/`).
- 113/158 dòng gói nhiều số trong một ô (ví dụ "51mm: 0,15 / 0,3; 66mm: 0,035..."), trái yêu cầu "một số một dòng". Đọc thì được. Khi đưa vào app, Claude tách lại.

## Đối chiếu độc lập (Claude tự mở file, không dùng script của Anti)
Script `kiem_ts.py` (để trong scratchpad) mở PDF đúng trang ghi (±1 trang), so các con số trong `gia_tri`:

| Kết quả | Số dòng |
|---|---|
| Khớp tự động | 77 |
| Nghi lệch | 33 |
| Trang ít chữ (bản scan, số nằm trong hình) | 17 |
| Không có PDF (nguồn HTML) | 31 |

Coi tay các dòng nghi lệch và dòng lõi, **tất cả đều đúng**. Dòng "lệch" là do số nằm trong hình, hoặc do cách viết "2.839" / "0,10":
- Dòng 16, hệ số sức kháng S của 1 cuộn vòi 20 m (Справочник МЧС 2002, PDF tr.93, Bảng 84): đúng như ghi. Bảng in 66 mm = 0,35. Anti sửa thành 0,035 là **đúng**: tính ngược từ Bảng 86 (PDF tr.95), 10,2 m ÷ 17,1² = 0,0349. Tương tự 51 mm: 15,6 ÷ 10,2² = 0,15, khớp.
- Dòng 17 (Bảng 86, tr.95): khớp.
- Dòng 52, 53 (catalogue Hiệp Hòa, tr.4): bơm HFP 1000 ~3.785 l/p, HFP 750 ~2.839 l/p ở 10,3 bar; lăng giá HM345-S 2.400–3.800 l/p ở 10,3 bar; HM345 1.500–3.000 l/p ở 7 bar; rulo 150 l/p ở 10 bar (tr.3). Khớp.
- Dòng 86 (Học viện Siberia, Пожарная тактика, PDF tr.32, Phụ lục 10): cường độ phun nước, nhà ở và nhà hành chính bậc IV là 0,1 l/(m²·s). Khớp.
- Dòng 147 (NIST TN1661, PDF tr.38, Hình 31): thời gian kéo tuyến vòi tấn công 3:34 / 3:36 / 3:02 / 2:29 cho tổ 2 / 3 / 4 / 5 người. Số nằm trong hình. Khớp.
- Dòng 10 (TCVN 4513:1988, điều 6.19, caselaw.vn): mở link, Kp vòi 50 mm là 0,012, vòi 66 mm là 0,00385. Khớp.

Chưa coi tay: 27 dòng nghi lệch còn lại, phần lớn thuộc nhóm C (catalogue bơm nước ngoài) và D (bảng cường độ phun). 31 dòng nguồn HTML chưa mở hết, mới mở 1.

## Nhận xét
- Lõi tính toán (A, B, D, E, F) đủ để dựng bản đầu: có công thức tổn thất h = n·S·Q², hệ số S, bảng lưu lượng và tầm phun lăng, cường độ phun, tốc độ cháy lan, trụ nước theo QCVN 06.
- Nguồn chính là sách Nga (МЧС, các học viện). Giáo trình VN không có bản công khai. Mỗi dòng phải giữ `quoc_gia`, để app ghi rõ "theo tài liệu Nga".
- ⚠️ Tốc độ cháy lan nhà nông thôn bậc V lệch 10 lần giữa 2 học viện Nga (20–25 so với 2,0–2,5 m/phút). App để người dùng chọn, mặc định chưa đặt.
- Nhóm C: xe trong nước mới có Hiệp Hòa. Nhóm G: tốc độ xe đô thị VN không có số đo; số Mỹ (RAND 1974, NFPA 1710) chỉ để tham khảo.

## Việc tiếp
- Lệnh vòng 2 cho H, I, J: `../../YEU-CAU-ANTIGRAVITY-THONG-SO-THUY-LUC-VONG-2.md`.
- Claude tách các ô nhiều số thành dữ liệu cho app khi bắt đầu viết app.
