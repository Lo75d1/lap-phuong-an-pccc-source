# Biên bản kiểm kết quả Anti, thông số vòng 2 (Claude, 28/11/2026)

## Đếm
- `thong_so.csv`: 485 dòng, 13 cột, có cột `model`. Không ô nào trống ở url, trang, trich_nguyen_van, gia_tri, model.
- **Mỗi ô đúng một số** (485/485), đạt yêu cầu.
- Theo nhóm: I 133, H 213, J 139.
- **Thiếu nhóm K** (phun sương, phun điểm). Lệnh đã có nhóm K, nhưng Anti chỉ làm I, H, J. Lệnh riêng cho K: `../../../YEU-CAU-ANTIGRAVITY-THONG-SO-THUY-LUC-VONG-3-PHUN-SUONG.md`.
- 3 bảng tra nhóm I. Nguồn: 63, trong đó 55 nguồn có file tải về (51 PDF mới ở `pccc-tu-lieu/thong-so-chua-chay/vong2/`).

## Đối chiếu độc lập
Claude tự viết script `kiem_v2.py` (để ở scratchpad), không dùng script của Anti. Script mở đúng trang PDF đã ghi (±1 trang) rồi tìm con số.

| Nhóm | Khớp | Nghi lệch | Trang scan | Không có PDF |
|---|---|---|---|---|
| H | 186 | 18 | 0 | 9 |
| I | 103 | 10 | 0 | 20 |
| J | 79 | 17 | 11 | 32 |

Coi tay các dòng nghi lệch: tất cả đều đúng. Script báo lệch chỉ vì cách viết số:
- **Dòng 12** (Справочник МЧС 2002, PDF tr.101, Bảng 91): vòi 77 mm, 2 lăng B, áp 100 m cho 120 cuộn. Chữ trong PDF bị tách thành "12 0".
- **Dòng 15** (PDF tr.103, Bảng 93): trạm bơm ПНС-110, vòi 150 mm, 2 lăng giá 28 mm, áp 90 m cho 242 cuộn. Khớp.
- **Dòng 335–338** (NIST TN1661, tr.47, Bảng 6): thời gian cứu nạn nhân 12:47 / 9:03 / 9:10 / 8:57. Anti đổi ra giây đúng (767 / 543 / 550 / 537).
- **Dòng 348–360** (Magirus AirCore TAF35, tr.2):
  - lưu lượng 4.700 l/phút ở 16 bar, 4.000 l/phút ở 13 bar;
  - phun sương 1.500 l/phút;
  - lưu lượng gió 60.000 / 105.000 m³/h;
  - khối lượng 3.900 kg.
  Khớp.
- **Bảng `bang_I_khoang_cach_bom_tiep_suc_nga.csv`** (363 dòng): coi mẫu vòi 66 mm và 77 mm ở áp 50 m, ra 23 và 53 cuộn. Khớp Bảng 91.

Chưa coi tay: khoảng 30 dòng nghi lệch còn lại (quạt Rosenbauer, Ramfan, đệm Vetter, drone DJI, Ziegler…), và 61 dòng nguồn HTML.

## Nhận xét
- Truyền nước (I) đủ cho app:
  - bảng khoảng cách bơm tiếp sức của Nga;
  - công thức con thoi theo NFPA 1142 / Nga / Đức;
  - độ cao hút theo nhiệt độ nước;
  - bể bạt gấp;
  - số xe trên một trụ.
- ⚠️ Áp đầu vào tối thiểu ở bơm nhận khác nhau theo nước: Nga 1,0 bar, Mỹ 1,38 bar, Đức 1,5 bar. App để chọn theo hệ, ghi rõ nguồn.
- Nhóm H: 43 model có số, 13 model chưa có. Nhóm J: 24 model có số, 11 mục chưa có (danh sách trong `README.md`).
- Thời gian phá cửa, cắt xe có số thí nghiệm (NIST TN1661, bài BMJ EMJ 2015). Đây là số thí nghiệm của nước ngoài, app phải ghi "tham khảo".
