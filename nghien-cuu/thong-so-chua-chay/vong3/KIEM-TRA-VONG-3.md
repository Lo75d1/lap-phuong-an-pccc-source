# Biên bản kiểm kết quả Anti, vòng 3: phun sương, phun điểm (Claude, 28/11/2026)

## Đếm
- `thong_so.csv`: 242 dòng (K1 76, K2 52, K3 47, K4 67), mỗi ô một số. 29 nguồn, 17 PDF mới.

## Đối chiếu độc lập (script `kiem_v34.py` + `vong2nd.py`, scratchpad; mở đúng trang PDF ±1)
| Nhóm | Khớp tự động | Nghi lệch | Trang scan | Không có PDF (HTML) |
|---|---|---|---|---|
| K1 | 63 | 13 | 0 | 0 |
| K2 | 40 | 3 | 0 | 9 |
| K3 | 21 | 10 | 16 | 0 |
| K4 | 47 | 2 | 0 | 18 |

Lần 2 (tìm chuỗi số có dấu phân cách nghìn) gỡ thêm 12 dòng. Còn 16 dòng, Claude coi tay, **tất cả đúng**:
- GOST R 53331-2009 tr.7 Bảng 2: góc nón tia phun sương DN 38/50/70/áp cao = 30°/40°/40°/30° (xem ảnh trang, chữ PDF bị OCR hỏng).
- Grimwood 2020 tr.14 Bảng 3 (NRC RR-124): bảng là hình. Xem ảnh: 300 µm 2,4/1,2/0,78/0,6/0,48 s ở ΔT 200/400/600/800/1000; 1000 µm 8,0/1,6 s; 100 µm 600°C 0,26 s. Khớp. "0.2–0.4mm" → 200/400 µm; "half a second" → 0,5 s: khớp.
- Cobra droplet tr.9 Bảng 2: số bị tách chữ số ("16 0 17 0 19 6") = 160/170/196 µm ở 260 bar. Khớp.
- UL FSRI: "30 degree fog" ở PDF tr.404 (dòng ghi cả tr.369 và 404). Khớp.
- NIPV "halfway" → 50%: là quy đổi lời văn, chấp nhận, app ghi "khoảng".
- Elkhart CSW: số có trên bảng, script gộp nhầm số trong bảng.

Chưa coi tay: 27 dòng nguồn HTML; 16 dòng trang scan Särdqvist (Anti đã xem ảnh 1 trang).

## Nhận xét
- Đủ để app có phun sương / phun điểm: góc nón, tầm phun theo góc, thời gian xung, lượng nước mỗi xung, công thức làm mát khói (2,6 MJ/kg nước, 11,2 m³ khói/kg).
- Phần lớn là số nước ngoài (EU, Mỹ, Hà Lan, Thụy Điển): app ghi "tham khảo". Số chuẩn Nga GOST dùng làm mặc định cho lăng.
- Anti đã ghi 7 chỗ các nguồn khác nhau (README mục 2), giữ nguyên.
