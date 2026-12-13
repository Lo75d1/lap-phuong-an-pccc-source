# Biên bản kiểm kết quả Anti, vòng 4: vật liệu cháy, vận tốc cháy, nhiệt độ cháy (Claude, 28/11/2026)

## Đếm
- `thong_so.csv`: 519 dòng (L1 28, L2 114, L3 134, L4 146, L5 97), mỗi ô một số.

## Đối chiếu độc lập (mở đúng trang PDF ±1)
| Nhóm | Khớp tự động | Nghi lệch | Không có PDF |
|---|---|---|---|
| L1 | 24 | 4 | 0 |
| L2 | 81 | 33 | 0 |
| L3 | 68 | 57 | 9 |
| L4 | 131 | 15 | 0 |
| L5 | 97 | 0 | 0 |

Lần 2 (chuỗi số có phân cách nghìn, vd "46,000") gỡ thêm 51 dòng (NUREG-1805 bảng nhiệt trị, GOST 30247, Eurocode). Còn 58 dòng, Claude coi tay, **số đều đúng, chỉ trang ghi chưa chuẩn**:
- NIST TN 2303 (52 dòng sofa, nệm, gối…): Anti ghi "PDF tr.31–32 & 41–42"; số HRR đỉnh, THR nằm ở bảng PDF tr.41–42 (vd Sofa A Test 29: 1984 kW, 811 MJ; Sofa B Test 36: 5153 kW, 1412 MJ), khối lượng ở tr.32. Khớp.
- CTIF/RISE xe điện: THR 5,0/6,1/5,7/5,9/5,2/6,7 GJ ở PDF tr.4 (Anti ghi "tr.2–4"). Khớp.
- Học viện ГПС (Бобков 2010) PDF tr.95 Bảng 2: "Этрол ацетилцеллюлозный 0,015". Khớp.

## Nhận xét
- Đủ để app tính: tốc độ cháy khối lượng, nhiệt trị, HRR các đồ vật (sofa, nệm, xe máy, ô tô điện), đường cong nhiệt độ ISO 834 / ГОСТ 30247, ngưỡng flashover, nhiệt độ bắt cháy.
- Số NIST, NUREG, Eurocode là nước ngoài: ghi "tham khảo". Số Nga (Бобков, ГОСТ) khớp với cách tính vòng 1.
