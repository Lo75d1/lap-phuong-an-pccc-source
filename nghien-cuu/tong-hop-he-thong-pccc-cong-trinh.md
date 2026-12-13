# Tổng hợp hệ thống, sản phẩm PCCC trong nhà và công trình

> Ngày tổng hợp: 20/11/2026. Tài liệu phục vụ đánh giá chuyên môn trước khi biên soạn phần "phòng cháy" của hệ thống môn học PCCC và CNCH và làm dữ liệu đầu vào chọn thiết bị dựng mô hình 3D. Không sử dụng bài viết cũ dẫn Luật PCCC 2001, Nghị định 136/2020/NĐ-CP, Thông tư 150/2020/TT-BCA hay QCVN 06:2021/BXD.
> Lưu ý trùng lặp: Kích thước trụ nước (TCVN 6379:2024), ống tụt (TCVN 8523:2010), đệm hơi (TCVN 8522:2010) xem [buoc-1-anh-va-mo-hinh-3d.md](file:///E:/web-pccc/nghien-cuu/buoc-1-anh-va-mo-hinh-3d.md). Bình chữa cháy xách tay, xe đẩy và bọt không chứa PFAS của lực lượng xem `tong-hop-phuong-tien-the-gioi.md`.

---

## Tóm tắt nhanh
- **Nhóm nhiều sản phẩm, thông số rõ:** Nhóm A (báo cháy), Nhóm B (sprinkler, van, bếp ăn), Nhóm C (khí sạch, sol khí), Nhóm D (bơm, họng tiếp nước, ống CPVC), Nhóm G (van chặn lửa, keo chống cháy, sơn chống cháy, quạt hút khói).
- **Nhóm còn mỏng dữ liệu công khai:** Nhóm E (bộ phương tiện chuẩn hóa theo mẫu riêng cho nhà ở riêng lẻ kết hợp kinh doanh chưa có quy chuẩn đóng gói cố định từ một hãng duy nhất), Nhóm F phần "chuồng cọp" có cửa mở thoát nạn (chủ yếu là giải pháp gia công cơ khí tại chỗ, không có model chuẩn hãng), Nhóm H phần di tích Huế (mới có bài tổng hợp giải pháp cho Kinh thành Huế, chưa có hồ sơ công khai chi tiết từng model đã lắp tại Đại Nội).
- **Hãng có nhà phân phối / hiện diện tại Việt Nam (đã có link nguồn):** Hochiki, Horing Lih, Notifier (Honeywell), Siemens, Apollo, VESDA (Xtralis/Honeywell), Tyco (Johnson Controls), Viking, Reliable, Amerex, Kidde, Fike, Stat-X, FirePro, Pentax, Ebara, Grundfos, Lubrizol BlazeMaster, Nikawa, Hilti, Jotun, Bosch, Bridgehill.
- **Hãng sản xuất, lắp ráp trong nước (đã có link nguồn):** 83MEC (Công ty Cơ khí 83 - Bộ Quốc Phòng), SafeFire, GSafe (GEIC), Paragon, Rạng Đông, Lecmax, TOMECO.
- **Thiết bị có nhắc file BIM / CAD công khai trên trang dẫn:** Reliable F1FR56 (Revit File / CAD Drawings trên trang hãng), BlazeMaster CPVC (Download BIM files trên `blazemaster.com`), Systemair AXC(F) (Axial Fans Configurator). Các cổng trung gian như `bimobject.com` chặn đọc tự động (lỗi 403) nên không tải trực tiếp được qua script.
- **10 nguồn đáng giá nhất:**
  1. Cục Cảnh sát PCCC và CNCH (`https://canhsatpccc.gov.vn/vi`) — nguồn chính thống về văn bản, quy chuẩn, nghiệp vụ.
  2. Cổng tra cứu kiểm định PCCC (`https://tracuu.canhsatpccc.gov.vn/`) — tra cứu tem và giấy chứng nhận kiểm định.
  3. Công báo Chính phủ - VBHN 92/2026/VBHN-TT-BXD (`https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-92-2026-vbhn-tt-bxd-470817.htm`) — văn bản hợp nhất QCVN 06:2022/BXD mới nhất.
  4. Văn bản Chính phủ - NĐ 347/2026/NĐ-CP (`https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/9/347_2026_nd-cp_08092026_7-signed.signed.pdf`) — sửa đổi NĐ 105/2025/NĐ-CP.
  5. Công báo Chính phủ - TT 36/2025/TT-BCA (`https://congbao.chinhphu.vn/van-ban/thong-tu-so-36-2025-tt-bca-44981.htm`) — hướng dẫn Luật 55/2024 và NĐ 105/2025.
  6. Hochiki Asia Pacific (`https://www.hochikiasiapacific.com/soc-24vn`) — trang thông số HTML mở đọc trực tiếp (thay cho PDF `SOC-24VN_01-2018.pdf` không đọc được chữ tự động).
  7. Horing Lih (`https://www.horinglih.com/en/product/detail/10001286`) — thông số kỹ thuật chính hãng Đài Loan phổ biến tại VN.
  8. Apollo Fire Detectors (`https://apollo-fire.co.uk/products/xp95/detector/55000-600apo-xp95-optical-smoke-detector/`) — thông số chi tiết đầu báo XP95.
  9. 83MEC Bộ Quốc Phòng (`https://83mec.com/thiet-bi-pccc-bo-quoc-phong/hong-tiep-nuoc-chua-chay4cua/`) — thông số thiết bị cơ khí PCCC sản xuất tại Việt Nam.
  10. Hilti Việt Nam (`https://www.hilti.vn/en/c/CLS_FIRESTOP_PROTECTION_7131/CLS_FIRESTOP_SEALANTS_SPRAY_7131/r361`) — có cả thông số kỹ thuật và giá niêm yết công khai VND.

---

## Bảng tổng quan

| Nhóm | Tên (tiếng Việt / tên gốc) | Hãng | Model | Thông số chính | Kích thước (mm) | Tiêu chuẩn, chứng nhận | Bắt buộc cho loại nhà nào | Giá tham khảo (tiền tệ, trang) | Có ở VN | Có file BIM/CAD |
|---|---|---|---|---|---|---|---|---|---|---|
| A | Đầu báo khói quang thường / Conventional Photoelectric Smoke Detector | Hochiki | SOC-24VN | 8–35,0 VDC, chờ 59 µA, báo max 150 mA | Không có trên trang HTML (PDF không đọc được) | UL | Nhà xưởng, cao tầng, thương mại, karaoke (QCVN 06, 10) | 655.000 VND (kèm đế NS4-100, [pccctb.com](https://pccctb.com/dau-bao-khoi-quang-kem-de-hochiki-soc-24vn/)) | Có ([pccctb.com](https://pccctb.com/dau-bao-khoi-quang-kem-de-hochiki-soc-24vn/)) | Chưa thấy |
| A | Đầu báo khói quang địa chỉ / Addressable Smoke Detector | Horing Lih | QA01 | 26 VDC, chờ 850 µA, báo 6 mA | Ø102 × 48 | EN 54 | Nhà cao tầng, TTTM, khách sạn, bệnh viện | 615.000 VND ([pccctb.com](https://pccctb.com/dau-bao-khoi-dia-chi-horing-qa-01/)) | Có ([pccctb.com](https://pccctb.com/dau-bao-khoi-dia-chi-horing-qa-01/)) | Chưa thấy |
| A | Đầu báo khói quang thường / Conventional Smoke Detector | Horing Lih | AH-0311 | 12–30 VDC, chờ dưới 40 µA | Ø102 × 49 | EN 54 | Nhà xưởng, kho, nhà trọ, cơ sở kinh doanh | 215.000–270.000 VND ([pccchuongduong.vn](https://pccchuongduong.vn/dau-bao-khoi-horing-ah-0311/)) | Có ([pccchuongduong.vn](https://pccchuongduong.vn/dau-bao-khoi-horing-ah-0311/)) | Chưa thấy |
| A | Tủ trung tâm báo cháy thường / Conventional FACP | Horing Lih | AHC-871 | 5–80+ kênh, 24 VDC | 550×450×130 (5-10L) | UL, EN | Nhà xưởng, kho nhỏ, nhà nghỉ, karaoke | Không có giá công khai trên trang hãng | Có ([pccchuongduong.vn](https://pccchuongduong.vn/trung-tam-bao-chay-horing-ahc-871/)) | Chưa thấy |
| A | Đầu báo khói quang địa chỉ / Intelligent Smoke Detector | Notifier | FSP-951 | Giao thức FlashScan, 15–32 VDC | Ø102–156 × 51 | UL 268 | Nhà cao tầng, TTTM, sân bay, bệnh viện | Không có giá công khai | Có ([pcccphuoclong.vn](https://pcccphuoclong.vn/san-pham/dau-bao-chay-khoi-loai-dia-chi-de-fsp-951/)) | Chưa thấy link mở trực tiếp |
| A | Đầu báo khói quang địa chỉ / Optical Smoke Detector | Apollo | XP95 (55000-600APO) | -20°C đến +60°C, tán xạ ánh sáng | Ø100 × 42 | EN 54-7, LPCB | Tòa nhà thương mại, khách sạn, hành lang | Không có giá công khai | Có ([nhatnam.com.vn](https://www.nhatnam.com.vn/san-pham/bao-chay-dia-chi-apollo/dau-bao-chay-dia-chi-apollo/dau-bao-nhiet-xp95.html?p=3)) | Chưa thấy |
| A | Đầu báo khói quang địa chỉ / Optical Smoke Detector | Siemens | FDO241 | Công nghệ ASA, địa chỉ FDnet | Ø100 × 45,7–54,6 | EN 54-7, VdS, LPCB | Nhà cao tầng, trung tâm dữ liệu, bệnh viện | Không có giá công khai | Có ([siemensfire.vn](https://siemensfire.vn/fdt241-dau-bao-nhiet-loai-thuong-siemens)) | Chưa thấy |
| A | Đầu báo khói hút mẫu / Aspirating Smoke Detector | Xtralis (VESDA) | VESDA-E VEU | 18–30 VDC, vùng phủ tới 6.500 m², IP40 | 350 × 225 × 135 | FM, VdS, CE, UKCA | Kho cao tầng, phòng máy chủ, bảo tàng, di tích | Không có giá công khai | Có ([dncvina.com](https://dncvina.com/vi/san-pham/vesda-e-vep-a10-p-95)) | Chưa thấy link mở trực tiếp |
| A | Đầu báo khói tia chiếu / Projected Beam Smoke Detector | Hochiki | SPC-24 | Tầm chiếu 10–100 m, 19–33 VDC | 5,5" × 3,2" × 4,0" (~140 × 81 × 102) | FM Approval | Nhà xưởng, kho trần cao, sảnh lớn | Không có giá công khai | Có ([pcccanbinh.com.vn](https://pcccanbinh.com.vn/tong-quan-khi-su-dung-dau-bao-khoi-beam-hochiki-spc-24-183-26.html)) | Chưa thấy |
| A | Đầu báo khói không dây liên động / Wireless Smoke Detector | SafeFire | HM2SA-1W (HM2SA-W) | Cảm biến quang hồng ngoại | Chưa xác nhận kích thước mm | Có kiểm định PCCC (theo đại lý) | Nhà ở kết hợp kinh doanh, chung cư mini | 810.000 VND ([safe365.vn](https://safe365.vn/gia-thiet-bi-bao-chay-safefire-moi-nhat-2025/)) | Có ([safe365.vn](https://safe365.vn/gia-thiet-bi-bao-chay-safefire-moi-nhat-2025/)) | Chưa thấy |
| A | Thiết bị truyền tin báo cháy / Fire Alarm Communicator | GSafe (GEIC) | G6 | 24 VDC, pin 5000 mAh, 4G + LAN | 100 × 105 × 30 | QCVN 117/86:BTTTT | Cơ sở thuộc diện quản lý PCCC (NĐ 105/2025) | 5.000.000 VND chưa VAT ([gsafe.com.vn](https://gsafe.com.vn/products/fire_transmitter/7)) | Có ([gsafe.com.vn](https://gsafe.com.vn/products/fire_transmitter/7)) | Chưa thấy |
| B | Đầu phun Sprinkler phản ứng nhanh / Quick Response | Tyco | TY-FRB (TY3131/TY3231) | K=5.6 (80,6), ren 1/2" NPT, bóng 3 mm | Dài ~57,2 mm | UL, FM, LPCB | Văn phòng, khách sạn, TTTM, chung cư | Không có giá công khai | Có ([binhan.vn](https://binhan.vn/chung-nhan-chinh-hang-tyco)) | Chưa thấy link mở trực tiếp |
| B | Đầu phun Sprinkler phản ứng nhanh / Quick Response | Viking | VK300 | K=5.6 (80.6), 12 bar, bóng 3 mm | Dài ~56 mm | UL, FM | Chung cư, thương mại, văn phòng | Không có giá công khai | Có ([baodongbaochay.com](https://baodongbaochay.com/vk300-dau-phun-chua-chay-viking-phan-ung-nhanh-k5-6)) | Chưa thấy |
| B | Đầu phun Sprinkler phản ứng nhanh / Quick Response | Reliable | F1FR56 | K=5.6 (80) | Theo CAD/Revit | UL, FM | Tòa nhà thương mại, chung cư, kho nhẹ | Không có giá công khai | Có ([haithinh.net](https://haithinh.net/san-pham/reliable)) | Có (Revit File trên trang hãng) |
| B | Van báo động ướt / Alarm Check Valve | Tyco | AV-1-300 | DN65–DN200, áp 20,7 bar | Theo kết nối GxG/FxF | UL, FM | Hệ thống sprinkler ướt nhà cao tầng, xưởng | Không có giá công khai | Có ([binhan.vn](https://binhan.vn/chung-nhan-chinh-hang-tyco)) | Chưa thấy link mở trực tiếp |
| B | Van xả tràn / Deluge Valve | Tyco | DV-5A | DN40–DN200, áp 1,4–20,7 bar | Dài 425 mm (DN100), 569 mm (DN150) | UL, FM, VdS, LPCB | Hệ thống drencher, màn nước ngăn cháy, kho xăng | Không có giá công khai | Có ([binhan.vn](https://binhan.vn/chung-nhan-chinh-hang-tyco)) | Chưa thấy link mở trực tiếp |
| B | Hệ thống chữa cháy bếp hóa chất ướt / Wet Chemical | Amerex | KP Series | 14,2 L (3,75 gal), áp 16,5 bar (240 psi) | Không có trên PDF | UL 300, NFPA 17A | Bếp ăn công nghiệp nhà hàng, khách sạn, TTTM | Không có giá công khai | Có ([chuachaybep.com](https://chuachaybep.com/he-thong-chua-chay-nha-bep-cong-nghiep-amerex-kp/)) | Chưa thấy |
| C | Hệ thống khí sạch FK-5-1-12 / Clean Agent | Siemens / Kidde | Sinorix 1230 / Kidde ECS | Nạp FK-5-1-12, áp 500 psi (Kidde ECS) | Ø406 × 1.483 (bình 350 lb) | UL, ULC, FM | Phòng server, trung tâm dữ liệu, trạm biến áp kín | Không có giá công khai | Có ([vietnet.net.vn](https://vietnet.net.vn/nha-phan-phoi-kidde-chinh-thuc-tai-viet-nam/)) | Chưa thấy |
| C | Hệ thống khí sạch HFC-125 / Clean Agent | Fike | ECARO-25 | Áp 24,8 bar (360 psig) | Theo dung tích bình | UL, FM | Phòng máy chủ, tủ điện, phòng lưu trữ | Không có giá công khai | Có ([autoprocess.jon-jul.com](https://autoprocess.jon-jul.com/fike-vietnam/)) | Chưa thấy |
| C | Bình sol khí cố định / Aerosol Generator | Stat-X | 15E–2500E | 15–2.500 g chất rắn | Theo từng mã | UL, UL-EU, MED | Tủ điện, trạm biến áp, BESS, trạm sạc kín | Không có giá công khai | Có ([vietnet.net.vn](https://vietnet.net.vn/stat-x/)) | Chưa thấy |
| C | Bình sol khí cố định / Aerosol Generator | FirePro | FP-200S | Chất rắn FPC | Theo trang hãng | LPCB | Tủ điện, kho pin lithium, phòng kỹ thuật | Không có giá công khai | Có ([topfirevn.com](https://topfirevn.com/topfire-viet-nam-dai-ly-phan-phoi-sol-khi-firepro-hochiki-tai-viet-nam)) | Chưa thấy |
| D | Bơm chữa cháy ly tâm / Centrifugal Fire Pump | Pentax | CM 65-200C | 15 kW (20 HP), họng 80/65 mm | Theo trang bán | EN 733 | Trạm bơm cấp nước chữa cháy tòa nhà, xưởng | Không có giá công khai trên trang dẫn | Có ([pentaxitaly.com](http://pentaxitaly.com/pentax-cm-65-200c.html)) | Chưa thấy |
| D | Bơm chữa cháy ly tâm trục ngang / End Suction Pump | Ebara | FSA Series | Áp tới 16 bar, 2,2–335 kW | Theo công suất | JIS / DIN | Hệ thống cấp nước chữa cháy vách tường, sprinkler | Không có giá công khai | Có ([quangphuocpe.vn](https://quangphuocpe.vn/may-bom-ebara-model-fsa.html)) | Chưa thấy |
| D | Bơm chữa cháy đạt chuẩn EN 12845 | Grundfos | NKF Series | Nhiều dải công suất (NKF 65-200..150-400) | Theo catalog | EN 12845, VdS | Công trình lớn yêu cầu chuẩn quốc tế | Không có giá công khai | Có ([tinthanhid.com](https://tinthanhid.com/dai-ly-grundfos-chinh-hang-tai-viet-nam/)) | Chưa thấy |
| D | Họng tiếp nước chữa cháy 4 cửa / Fire Dept Connection | 83MEC (BQP) | HTN.BQP.02 | Gang đúc, PN10–16, cửa ra 57 mm | 285 × 270 × 140 | TCVN 5739-1993 | Nhà cao tầng, xưởng, TTTM (lắp ngoài tường) | 2.079.000 VND ([thietbipccc.net](https://thietbipccc.net/danh-muc/hong-tiep-nuoc-pccc/)) | Có ([83mec.com](https://83mec.com/thiet-bi-pccc-bo-quoc-phong/hong-tiep-nuoc-chua-chay4cua/)) | Chưa thấy |
| D | Ống nhựa chống cháy CPVC / CPVC Fire Pipe | Lubrizol | BlazeMaster CPVC | Dùng cho nguy cơ cháy nhẹ NFPA 13 | Theo đường kính DN | UL, FM, NFPA 13 | Chung cư, khách sạn, văn phòng, bệnh viện | Không có giá công khai | Có ([vfpiping.com](https://vfpiping.com/)) | Có (Download BIM files trên trang hãng) |
| E | Bình cầu chữa cháy tự động / Auto Powder Ball | TQ / VN | XZFTB6 | 6 kg bột, nổ ở 68°C | Không có trên trang bán | Có tem/BB kiểm định (theo người bán) | Kho nhỏ, bếp, khu vực để xe, phòng điện | 300.000 VND (giá gốc 600.000đ, [binhchuachayphatdat.com](https://binhchuachayphatdat.com/san-pham-pccc/binh-chua-chay-gia-re/binh-cau-chua-chay-tu-dong-6kg-xzftb6.html)) | Có ([binhchuachayphatdat.com](https://binhchuachayphatdat.com/san-pham-pccc/binh-chua-chay-gia-re/binh-cau-chua-chay-tu-dong-6kg-xzftb6.html)) | Chưa thấy |
| F | Đèn LED Exit 1 mặt / Exit Sign | Paragon | PEXF13SC-G2 | 3W, pin Ni-Cd 1,2V 1000mAh, 3 giờ | 365 × 22 × 145 | Tiêu chuẩn phòng nổ (theo trang bán) | Hành lang, lối thoát nạn chung cư, kinh doanh | 382.200 VND (giá gốc 546.000đ, [anlacphat.com](https://anlacphat.com/den-thoat-hiem-pexf23sc-paragon/)) | Có ([anlacphat.com](https://anlacphat.com/den-thoat-hiem-pexf23sc-paragon/)) | Chưa thấy |
| F | Đèn LED Exit chỉ dẫn / Exit Sign | Rạng Đông | D CD01 2W | 2W, pin 3.6V 800mAh, ≥3 giờ | 370 × 25 × 180/202 | TCVN 7722-1:2009 / IEC 60598-1 | Mọi công trình công cộng, nhà kinh doanh | 599.200 VND ([anlacphat.com](https://anlacphat.com/den-chi-dan-thoat-hiem-d-cd01-phong-chay-chua-chay-rang-dong/)); 544.560 VND ([hoangphatlighting.vn](https://hoangphatlighting.vn/den-led-chi-dan-cd01-40x20-2-2w-pccc-2-mat-rang-dong-26886-15.html)) | Có ([rangdong.com.vn](https://rangdong.com.vn/den-led-exit-chi-dan-1-mat-cd01-2-2w-pccc-pr2034.html)) | Chưa thấy |
| F | Đèn LED sự cố khẩn cấp / Emergency Light | Rạng Đông | D KC01 2W | Pin Ni-Cd 3,6V 800mAh, ≥3 giờ | 265 × 50 × 258 | TCVN 7722-1:2009 / IEC 60598-1 | Hành lang, cầu thang thoát nạn | 650.000 VND đề xuất ([rangdong.com.vn](https://rangdong.com.vn/den-led-khan-cap-kc01-2w-pr1369.html)); 265.000 VND ([vinte.vn](https://vinte.vn/den-su-co-khan-cap-rangdong-dkc01.htm)) | Có ([rangdong.com.vn](https://rangdong.com.vn/den-led-khan-cap-kc01-2w-pr1369.html)) | Chưa thấy |
| F | Bộ dây thoát hiểm tự động / Slow Descent Device | Nikawa | KDD-3F..30F | Tải trọng tối đa 150 kg, cáp chịu nhiệt | Theo tầng (3–33 tầng) | Kiểm định Cục PCCC (theo trang hãng) | Nhà ống, chung cư mini, căn hộ cao tầng | Không có giá niêm yết cố định trên trang | Có ([nikawa.vn](https://nikawa.vn/bo-day-thoat-hiem-tu-dong.html)) | Chưa thấy |
| F | Mặt nạ lọc độc thoát nạn / Smoke Escape Hood | TQ / VN | TZL30 | Lọc khí độc CO/HCN/HCl >30 phút, 97% | 210 × 140 × 111 (hộp), 820 g | Chưa thấy ghi chuẩn trên trang | Nhà ở kết hợp kinh doanh, khách sạn, chung cư | Không có giá hiển thị tĩnh trên trang | Có ([garan.vn](https://garan.vn/products/mat-na-tzl30-loc-khoi-pccc)) | Chưa thấy |
| G | Cửa thép chống cháy / Steel Fire Door | Lecmax / Galaxy | EI60 / EI90 | Cửa thép chống cháy EI60, EI90 | Sản xuất theo công trình | Quy định PCCC VN | Buồng thang bộ, hành lang, phòng kỹ thuật | 2.700.000–3.300.000 VND/m² (Galaxy & Hisung, [nhatminhdoor.com](https://nhatminhdoor.com/bao-gia-cua-thep-chong-chay/)) | Có ([lecmax.com](https://www.lecmax.com/vi/tin-tuc/tin-thi-truong/cua-thep-chong-chay-20242409.html)) | Chưa thấy |
| G | Van chặn lửa vuông / Fire Damper | Việt Nam / Nhập | FD / MFD | Đóng ở 70–75°C (cầu chì/motor) | 300×300 đến 1000×1000 | EN 1366-2, UL 555 | Đường ống gió xuyên tường/sàn ngăn cháy | Từ 950.000–5.200.000+ VND ([vietphat.com](https://vietphat.com/bao-gia-van-chan-lua-vuong-moi-nhat)) | Có ([vietphat.com](https://vietphat.com/bao-gia-van-chan-lua-vuong-moi-nhat)) | Chưa thấy |
| G | Keo chống cháy lan / Firestop Acrylic Sealant | Hilti | CP 606 | Nhiệt độ thi công 2–40°C | Theo trang hãng | UL, ASTM (theo danh mục) | Khe co giãn, lỗ xuyên cáp/ống qua tường sàn | Từ 180.000 VND ([hilti.vn](https://www.hilti.vn/en/c/CLS_FIRESTOP_PROTECTION_7131/CLS_FIRESTOP_SEALANTS_SPRAY_7131/r361)) | Có ([hilti.vn](https://www.hilti.vn/en/c/CLS_FIRESTOP_PROTECTION_7131/CLS_FIRESTOP_SEALANTS_SPRAY_7131/r361)) | Chưa thấy |
| G | Sơn chống cháy kết cấu thép / Intumescent Paint | Jotun | SteelMaster 1200WF | Gốc nước (Acrylic), chống cháy kết cấu thép | Theo độ dày màng sơn | BS 476-20/21, EN 13381-8, GB 14907:2018 | Nhà xưởng, khung thép công trình công nghiệp | Không có giá công khai | Có ([jotun.com](https://www.jotun.com/vn-vi/products-and-services/products/steelmaster-1200wf)) | Chưa thấy |
| G | Quạt hướng trục hút khói PCCC / Smoke Extract Fan | Systemair | AXC(F) | Chịu nhiệt 400°C/120 phút | Theo Configurator | EN 12101-3 | Hút khói tầng hầm, hành lang, nhà xưởng | Không có giá công khai | Chưa thấy tin | Có (Configurator) |
| G | Quạt hướng trục hút khói PCCC / Smoke Extract Fan | TOMECO | AFA.POG | 900–60.000 m³/h, chịu 300°C/2h, 0,15–30 kW | Cánh Ø315–1600 | F250, F300 | Hút khói hành lang, tầng hầm, tăng áp cầu thang | Không có giá công khai | Có ([tomeco.vn](https://tomeco.vn/san-pham/quat-huong-truc-noi-ong-thong-gio-hut-khoi-afa-pog)) | Chưa thấy |
| H | Camera AI phát hiện cháy/khói / Video Fire Detection | Bosch | AVIOTEC 8000i IR | 4MP Starlight X, IR tới 80 m, IP67 | Theo trang bán | VdS, CMIM | Nhà xưởng trần cao, bảo tàng, kho bãi | Không có giá công khai | Có ([kps.com.vn](https://kps.com.vn/en/tin-tuc/boschs-aviotec-duoc-vds-chung-nhan-cong-nghe-phat-hien-chay-tich-hop-tren-camera-giam-sat-132.html)) | Chưa thấy |
| H | Camera nhiệt phát hiện cháy / Thermal Hybrid Camera | Dahua | TPC-SD2241-T | Độ nhạy nhiệt NETD ≤40 mK@f/1.0 | Theo trang sản phẩm | Tiêu chuẩn hãng | Bãi đỗ xe, kho ngoài trời, trạm biến áp | Không có giá công khai | Chưa thấy tin | Chưa thấy |
| H | Chăn chống cháy xe điện / EV Fire Blanket | Bridgehill | Car Pro X | Chịu nhiệt tới 2.500°C | Phủ xe ô tô | Chứng nhận châu Âu (theo nhà phân phối) | Bãi đỗ xe điện, trạm sạc, tầng hầm | Không có giá công khai | Có ([hungdaico.com](https://hungdaico.com/san-pham/chan-chong-chay/)) | Chưa thấy |

---

## Trang bán hàng

| Trang | Nước | Loại (hãng / phân phối / sàn) | Bán nhóm nào | Có giá công khai | Bán cho ai | Tiền tệ | Link | Ngày mở |
|---|---|---|---|---|---|---|---|---|
| Hilti Việt Nam | Việt Nam | Hãng (bán trực tiếp) | G (keo/vật liệu chống cháy) | Có | Doanh nghiệp, nhà thầu | VND | https://www.hilti.vn/en/c/CLS_FIRESTOP_PROTECTION_7131/CLS_FIRESTOP_SEALANTS_SPRAY_7131/r361 | 20/11/2026 |
| PCCC TB | Việt Nam | Phân phối | A (đầu báo Hochiki, Horing) | Có | Cá nhân, doanh nghiệp | VND | https://pccctb.com/dau-bao-khoi-quang-kem-de-hochiki-soc-24vn/ | 20/11/2026 |
| PCCC Hướng Dương | Việt Nam | Phân phối | A (đầu báo, tủ Horing) | Có | Cá nhân, doanh nghiệp | VND | https://pccchuongduong.vn/dau-bao-khoi-horing-ah-0311/ | 20/11/2026 |
| Thiết bị PCCC (.net) | Việt Nam | Phân phối | C, D, E, F | Có | Cá nhân, doanh nghiệp | VND | https://thietbipccc.net/danh-muc/hong-tiep-nuoc-pccc/ | 20/11/2026 |
| An Lạc Phát | Việt Nam | Phân phối | F (đèn sự cố, Exit) | Có | Cá nhân, nhà thầu | VND | https://anlacphat.com/den-thoat-hiem-pexf23sc-paragon/ | 20/11/2026 |
| Vinte | Việt Nam | Phân phối | F (đèn sự cố Rạng Đông) | Có | Cá nhân, nhà thầu | VND | https://vinte.vn/den-su-co-khan-cap-rangdong-dkc01.htm | 20/11/2026 |
| Hoàng Phát Lighting | Việt Nam | Phân phối | F (đèn Exit Rạng Đông) | Có | Cá nhân, nhà thầu | VND | https://hoangphatlighting.vn/den-led-chi-dan-cd01-40x20-2-2w-pccc-2-mat-rang-dong-26886-15.html | 20/11/2026 |
| Bình Chữa Cháy Phát Đạt | Việt Nam | Phân phối | A, B, D, E, F | Có | Cá nhân, doanh nghiệp | VND | https://binhchuachayphatdat.com/san-pham-pccc/binh-chua-chay-gia-re/binh-cau-chua-chay-tu-dong-6kg-xzftb6.html | 20/11/2026 |
| Bảo hộ Garan | Việt Nam | Phân phối | F (mặt nạ, thang dây) | Không thấy giá tĩnh | Cá nhân, doanh nghiệp | — | https://garan.vn/products/mat-na-tzl30-loc-khoi-pccc | 20/11/2026 |
| Safe365 | Việt Nam | Phân phối | A (báo cháy không dây) | Có (theo bài giá) | Cá nhân, hộ kinh doanh | VND | https://safe365.vn/gia-thiet-bi-bao-chay-safefire-moi-nhat-2025/ | 20/11/2026 |
| GSafe (GEIC) | Việt Nam | Hãng sản xuất trong nước | A (truyền tin báo cháy) | Có | Cơ sở, doanh nghiệp | VND | https://gsafe.com.vn/products/fire_transmitter/7 | 20/11/2026 |
| 83MEC (Bộ Quốc Phòng) | Việt Nam | Hãng sản xuất trong nước | D, E | Không (liên hệ báo giá) | Dự án, đại lý | — | https://83mec.com/thiet-bi-pccc-bo-quoc-phong/hong-tiep-nuoc-chua-chay4cua/ | 20/11/2026 |
| Rạng Đông | Việt Nam | Hãng sản xuất trong nước | F (đèn sự cố, Exit) | Có (giá đề xuất) | Cá nhân, đại lý, dự án | VND | https://rangdong.com.vn/den-led-khan-cap-kc01-2w-pr1369.html | 20/11/2026 |
| Nhật Minh Door | Việt Nam | Phân phối / Thi công | G (cửa thép chống cháy) | Có (báo giá tham khảo) | Nhà thầu, dự án | VND | https://nhatminhdoor.com/bao-gia-cua-thep-chong-chay/ | 20/11/2026 |
| Việt Phát | Việt Nam | Hãng / Phân phối HVAC | G (van chặn lửa) | Có (báo giá tham khảo) | Nhà thầu HVAC/PCCC | VND | https://vietphat.com/bao-gia-van-chan-lua-vuong-moi-nhat | 20/11/2026 |
| Hưng Đại | Việt Nam | Phân phối | H (chăn chống cháy xe điện) | Không (liên hệ) | Bãi xe, trạm sạc, DN | — | https://hungdaico.com/san-pham/chan-chong-chay/ | 20/11/2026 |
| Nikawa Việt Nam | Việt Nam | Hãng / Phân phối | F (dây hạ chậm) | Không thấy giá trên trang danh mục | Cá nhân, chung cư | — | https://nikawa.vn/bo-day-thoat-hiem-tu-dong.html | 20/11/2026 |
| Made-in-China / Alibaba | Quốc tế (TQ) | Sàn thương mại B2B | A, B, C, D | Không đọc được tự động (403) | Doanh nghiệp nhập khẩu | USD | https://www.made-in-china.com/products-search/hot-china-products/Fire_Water_Sprinkler_Price.html | 20/11/2026 |

---

## 0. Khung pháp lý và tiêu chuẩn

### Loại nhà nào phải lắp hệ thống nào
*Căn cứ chính: Luật PCCC và CNCH 55/2024/QH15 (hiệu lực 01/7/2025), Nghị định 105/2025/NĐ-CP (sửa đổi bởi Nghị định 347/2026/NĐ-CP), QCVN 06:2022/BXD + Sửa đổi 1:2023 (VBHN 92/2026/VBHN-TT-BXD), QCVN 10:2025/BCA (ban hành kèm Thông tư 103/2025/TT-BCA, hiệu lực 30/12/2025), TCVN 3890:2023.*

| Loại nhà, công trình | Báo cháy | Chữa cháy tự động | Họng nước vách tường | Chiếu sáng sự cố, chỉ dẫn | Hút khói | Phương tiện ban đầu | Căn cứ (văn bản, điều, mục) |
|---|---|---|---|---|---|---|---|
| Nhà ở riêng lẻ (thuần túy) | Không bắt buộc hệ tập trung; khuyến khích đầu báo độc lập | Không bắt buộc | Không bắt buộc | Không bắt buộc | Không bắt buộc | Khuyến khích bình xách tay, dụng cụ phá dỡ, mặt nạ | QCVN 10:2025/BCA; TCVN 13967:2024 Mục 9 |
| Nhà ở kết hợp sản xuất, kinh doanh | Đầu báo độc lập hoặc hệ thống tùy diện tích kinh doanh (từ 30–70% hoặc >70% sàn) | Tùy quy mô, công năng, diện tích hàng dễ cháy theo Phụ lục A | Tùy quy mô chiều cao/khối tích theo Phụ lục A | Bắt buộc tại khu vực kinh doanh và lối thoát nạn | Tùy hầm/gian phòng kín không thông gió | Bắt buộc bình xách tay; >=3 tầng/hàng dễ cháy thêm dụng cụ phá dỡ, mặt nạ | QCVN 10:2025/BCA (Phụ lục A); QCVN 06:2022/BXD |
| Chung cư | Bắt buộc (theo chiều cao, khối tích) | Bắt buộc (nhà cao tầng, tầng hầm xe >=200 m²) | Bắt buộc (theo chiều cao/khối tích) | Bắt buộc tại hành lang, cầu thang, sảnh | Bắt buộc hành lang/sảnh nhà >28 m, tầng hầm | Bắt buộc bình xách tay, họng, phương tiện theo Phụ lục | QCVN 06:2022/BXD (92/2026/VBHN-TT-BXD); QCVN 10:2025/BCA; TCVN 3890:2023 |
| Chung cư mini (nhà nhiều tầng, nhiều căn hộ) | Bắt buộc / đầu báo liên động tùy quy mô tầng & khối tích | Tùy quy mô theo Phụ lục A QCVN 10 & Chỉ thị 19 | Tùy quy mô tầng/khối tích | Bắt buộc tại cầu thang, hành lang thoát nạn | Bắt buộc nếu có tầng hầm kín hoặc hành lang dài >15 m | Bắt buộc bình xách tay, lối thoát nạn thứ 2, mặt nạ | QCVN 10:2025/BCA; QCVN 06:2022/BXD |
| Karaoke, quán bar, vũ trường | Bắt buộc (hệ tự động liên động cắt điện âm thanh) | Bắt buộc (theo quy mô diện tích/tầng) | Bắt buộc (theo quy mô) | Bắt buộc | Bắt buộc cho phòng tập trung >=50 người / không thông gió | Bắt buộc bình xách tay, mặt nạ lọc độc | QCVN 06:2022/BXD; QCVN 10:2025/BCA; NĐ 105/2025/NĐ-CP Phụ lục I, II |
| Chợ, trung tâm thương mại | Bắt buộc | Bắt buộc (TTTM, khu vực > ngưỡng diện tích) | Bắt buộc | Bắt buộc | Bắt buộc khu thương mại >800 m², phòng kín | Bắt buộc bình xách tay (bán kính <=25 m) | QCVN 06:2022/BXD; QCVN 10:2025/BCA |
| Kho, nhà xưởng | Bắt buộc (theo hạng nguy hiểm cháy nổ và diện tích) | Bắt buộc (theo diện tích, hạng A, B, C) | Bắt buộc (theo khối tích/diện tích) | Bắt buộc tại lối thoát nạn | Bắt buộc gian phòng >200 m² có sprinkler / không thông gió | Bắt buộc bình xách tay, xe đẩy (kho lớn) | QCVN 06:2022/BXD; QCVN 10:2025/BCA; TCVN 3890:2023 |
| Nhà cao tầng (>28 m / >50 m) | Bắt buộc toàn nhà (địa chỉ, truyền tin) | Bắt buộc toàn nhà | Bắt buộc toàn nhà | Bắt buộc toàn tuyến thoát nạn | Bắt buộc hút khói hành lang, sảnh và tăng áp buồng thang | Bắt buộc bình xách tay mỗi tầng | QCVN 06:2022/BXD (92/2026/VBHN-TT-BXD); TCVN 3890:2023 |
| Bãi đỗ xe (tầng hầm / nhiều tầng) | Bắt buộc | Bắt buộc (tầng hầm xe >=200 m²) | Bắt buộc | Bắt buộc | Bắt buộc tầng hầm, bán hầm để xe | Bắt buộc bình xách tay | QCVN 06:2022/BXD; QCVN 10:2025/BCA |
| Trạm sạc xe điện (trong nhà/hầm) | Bắt buộc báo cháy sớm, ngắt điện khẩn cấp EPO | Bắt buộc (sprinkler / water mist / sol khí tùy không gian kín) | Bắt buộc nếu nằm trong công trình có họng nước | Bắt buộc | Bắt buộc nếu đặt trong tầng hầm kín | Bình chuyên dụng pin Lithium / chăn dập cháy EV (khuyến nghị) | **CẦN XÁC NHẬN** (quy định cụ thể cho trạm sạc theo quy chuẩn riêng đang cập nhật) |
| Di tích lịch sử, nhà gỗ cổ | Báo cháy không dây / hút mẫu sớm (giảm xâm lấn) | Phun sương áp lực cao / khí sạch (hạn chế hư hại gỗ) | Họng nước ngoài nhà / trụ nước bảo vệ | Đèn thoát nạn hài hòa kiến trúc | Tùy không gian kín (bảo tàng, nhà trưng bày) | Bình xách tay ngụy trang/bố trí hợp lý | **CẦN XÁC NHẬN** (áp dụng giải pháp đặc thù bảo tồn di sản) |

### Kiểm định, giấy phép lưu thông
- **Chuyển đổi cơ chế từ 01/7/2026:** Theo Điều 46 khoản 1 và Điều 23 Nghị định 105/2025/NĐ-CP (đã được sửa đổi, bổ sung bởi Nghị định 347/2026/NĐ-CP hiệu lực 15/9/2026), việc cấp Giấy chứng nhận kiểm định và dán tem kiểm định phương tiện PCCC chấm dứt sau hết ngày **30/6/2026**. Từ **01/7/2026**, toàn bộ phương tiện thuộc **Phụ lục V Nghị định 105/2025/NĐ-CP** phải có **Giấy phép lưu thông** trước khi đưa ra thị trường (thay thế cho cả tem kiểm định và công bố hợp chuẩn, hợp quy; số giấy phép và cơ quan cấp được thể hiện trên nhãn hàng hóa, dùng Mẫu PC20).
- **Danh mục bắt buộc (Phụ lục V NĐ 105/2025/NĐ-CP):** Máy bơm chữa cháy; vòi, lăng, đầu nối, trụ nước, bình chữa cháy; chất chữa cháy (bột, khí, bọt, gốc nước); thiết bị báo cháy (tủ trung tâm, đầu báo, chuông, đèn, nút ấn); thiết bị hệ thống chữa cháy cố định (van báo động, van tràn ngập, đầu phun, bình khí/sol khí, ống phi kim loại); đèn chiếu sáng sự cố, đèn chỉ dẫn thoát nạn; mặt nạ lọc độc, mặt nạ phòng độc cách ly; vật liệu ngăn cháy/chống cháy, cửa/vách/màn/rèm ngăn cháy.
- **Link tra cứu & văn bản:**
  - Tra cứu tem & giấy chứng nhận kiểm định (hệ thống của Cục C07): https://tracuu.canhsatpccc.gov.vn/ (mở thật: HTTP 200).
  - Cổng dịch vụ công Bộ Công an (nộp và tra cứu hồ sơ Giấy phép lưu thông): https://dichvucong.bocongan.gov.vn/.
  - Nghị định 347/2026/NĐ-CP bản gốc: https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/9/347_2026_nd-cp_08092026_7-signed.signed.pdf (HTTP 200).
  - Thông tư 36/2025/TT-BCA: https://congbao.chinhphu.vn/van-ban/thong-tu-so-36-2025-tt-bca-44981.htm (HTTP 200).
  - Giải thích chuyển đổi tem kiểm định sang giấy phép lưu thông: https://vanphujsc.vn/giay-phep-luu-thong-may-bom-chua-chay-tu-01-7-2026/ (HTTP 200).

### Bảng tiêu chuẩn

| Số hiệu và năm | Tên | Áp dụng cho nhóm | Còn hiệu lực / đã thay bằng | Link |
|---|---|---|---|---|
| QCVN 06:2022/BXD + SĐ 1:2023 (VBHN 92/2026/VBHN-TT-BXD) | An toàn cháy cho nhà và công trình | Toàn bộ (A–G) | Còn hiệu lực (VBHN ngày 28/9/2026) | https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-92-2026-vbhn-tt-bxd-470817.htm |
| QCVN 10:2025/BCA (TT 103/2025/TT-BCA) | Trang bị, bố trí phương tiện PCCC và CNCH cho nhà và công trình | A, B, D, E, F | Còn hiệu lực (từ 30/12/2025) | https://canhsatpccc.gov.vn/vi |
| TCVN 3890:2023 | Phương tiện PCCC cho nhà và công trình - Trang bị, bố trí | A–G | Còn hiệu lực (thay TCVN 3890:2009) | Tham chiếu `RA-SOAT-2026-11.md` |
| TCVN 5738:2021 | Hệ thống báo cháy tự động - Yêu cầu kỹ thuật | A | Còn hiệu lực (thay TCVN 5738:2001) | Tham chiếu kết quả tra cứu TCVN |
| TCVN 7568 (nhiều phần) | Hệ thống báo cháy (theo bộ ISO 7240) | A | Còn hiệu lực | Tham chiếu kết quả tra cứu TCVN |
| TCVN 7336:2021 | Hệ thống chữa cháy tự động bằng nước, bọt - Thiết kế & lắp đặt | B | Còn hiệu lực (thay TCVN 7336:2003) | Tham chiếu kết quả tra cứu TCVN |
| TCVN 6305 (nhiều phần) | Hệ thống sprinkler tự động (theo ISO 6182) | B | Còn hiệu lực | Tham chiếu kết quả tra cứu TCVN |
| TCVN 7161-1:2022 | Hệ thống chữa cháy bằng khí - Tính chất vật lý và thiết kế | C | Còn hiệu lực (thay TCVN 7161-1:2009) | Tham chiếu kết quả tra cứu TCVN |
| TCVN 13456:2022 | Phương tiện chiếu sáng sự cố và chỉ dẫn thoát nạn | F | Còn hiệu lực | Tham chiếu kết quả tra cứu TCVN |
| TCVN 9383:2012 | Thử nghiệm khả năng chịu lửa - Cửa đi và cửa chắn ngăn cháy | G | Còn hiệu lực | Tham chiếu kết quả tra cứu TCVN |
| TCVN 5687:2024 | Thông gió và điều hòa không khí - Yêu cầu thiết kế (có hút khói) | G | Còn hiệu lực (thay TCVN 5687:2010) | Tham chiếu kết quả tra cứu TCVN |
| NFPA 72 (2025) | National Fire Alarm and Signaling Code | A | Còn hiệu lực (bản 2025) | https://www.nfpa.org (tra cứu qua search_web) |
| NFPA 13 (2025) | Standard for the Installation of Sprinkler Systems | B | Còn hiệu lực (bản 2025) | https://www.nfpa.org |
| NFPA 14 (2024) | Standard for the Installation of Standpipe and Hose Systems | D | Còn hiệu lực (bản 2024) | https://www.nfpa.org |
| NFPA 20 (2025) | Standard for the Installation of Stationary Pumps for Fire Protection | D | Còn hiệu lực (bản 2025) | https://www.nfpa.org |
| NFPA 2001 (2025) | Standard on Clean Agent Fire Extinguishing Systems | C | Còn hiệu lực (bản 2025) | https://www.nfpa.org |
| NFPA 80 (2025) | Standard for Fire Doors and Other Opening Protectives | G | Còn hiệu lực (bản 2025) | https://www.nfpa.org |
| NFPA 101 (2027) | Life Safety Code | F, G | Bản mới 2027 | Tham chiếu kết quả tra cứu NFPA |
| EN 54 (nhiều phần) | Fire Detection and Fire Alarm Systems | A | Còn hiệu lực | Tiêu chuẩn châu Âu |
| EN 12845 | Fixed Firefighting Systems - Automatic Sprinkler Systems | B, D | Còn hiệu lực | Tiêu chuẩn châu Âu |
| EN 671 (-1, -2) | Fixed Firefighting Systems - Hose Systems | D | Còn hiệu lực | Tiêu chuẩn châu Âu |
| EN 1838 | Lighting Applications - Emergency Lighting | F | Còn hiệu lực | Tiêu chuẩn châu Âu |
| EN 12101 (-2, -3) | Smoke and Heat Control Systems | G | Còn hiệu lực | Tiêu chuẩn châu Âu |
| EN 1634 (-1, -3) | Fire Resistance and Smoke Control Tests for Door Assemblies | G | Còn hiệu lực | Tiêu chuẩn châu Âu |
| Chứng nhận UL / FM / VdS / LPCB | Tổ chức thử nghiệm & chứng nhận độc lập (Mỹ: UL, FM Approvals; Đức: VdS; Anh: LPCB). Sản phẩm bán ở VN thuộc phân khúc dự án cao cấp (Hochiki, Tyco, Viking, Grundfos, Stat-X, FirePro) thường ghi rõ **UL Listed / FM Approved** hoặc **LPCB / VdS**. | Toàn bộ | Đang áp dụng rộng rãi | Tra cứu trực tiếp UL, FM, VdS, LPCB |

---

## A. Hệ thống báo cháy

### Đầu báo khói quang thường — Hochiki SOC-24VN
- **Tên gốc:** Conventional Photoelectric Smoke Detector
- **Nhóm con:** Đầu báo khói (quang điện)
- **Nguyên lý hoạt động:** Sử dụng đi-ốt phát hồng ngoại (GaAIAs) và buồng quang học phát hiện khói tán xạ.
- **Thông số chính:** Điện áp danh định 24 VDC; dải điện áp làm việc 8–35,0 VDC (tối đa 42 VDC); dòng chờ 59 µA @ 24 VDC; dòng tăng áp tối đa 160 µA @ 24 VDC; dòng báo động tối đa 150 mA @ 24 VDC; vận tốc gió 0–4.000 fpm; độ ẩm tối đa 95% RH không ngưng tụ; hệ thường (conventional). *(Ghi chú: file PDF `SOC-24VN_01-2018.pdf` của Hochiki America bị mã hóa font nên không đọc được chữ tự động — "PDF không đọc được"; các số `0°C đến 49°C`, `Ø102 × 48 mm`, `~136 g` trước đây đã bị xóa vì không thấy trên trang HTML).*
- **Kích thước, trọng lượng:** Chưa xác nhận được trên trang HTML (PDF `SOC-24VN_01-2018.pdf` không đọc được chữ tự động).
- **Tiêu chuẩn, chứng nhận:** UL Approved (theo trang hãng). Tại VN phải có Giấy phép lưu thông (từ 01/7/2026) hoặc tem kiểm định cũ trước mốc này.
- **Bắt buộc cho loại nhà nào (căn cứ):** Nhà xưởng, kho, nhà cao tầng, thương mại, karaoke theo QCVN 06:2022/BXD và QCVN 10:2025/BCA.
- **Ở Việt Nam:** Có bán tại đại lý PCCC Việt Nam, ví dụ [PCCC TB](https://pccctb.com/dau-bao-khoi-quang-kem-de-hochiki-soc-24vn/).
- **Giá tham khảo:** 655.000 VND/cái (kèm đế NS4-100, xem ngày 20/11/2026 tại [PCCC TB](https://pccctb.com/dau-bao-khoi-quang-kem-de-hochiki-soc-24vn/)).
- **Dùng cho phần nào của môn học:** Phòng cháy, kiểm tra an toàn PCCC.
- **Dữ liệu dựng 3D:** PDF `SOC-24VN_01-2018.pdf` không đọc được chữ tự động; file BIM/CAD công khai: chưa thấy.
- **Nguồn:** [Hochiki Asia Pacific — SOC-24VN](https://www.hochikiasiapacific.com/soc-24vn), [PCCC TB](https://pccctb.com/dau-bao-khoi-quang-kem-de-hochiki-soc-24vn/) — loại nguồn: nhà sản xuất & doanh nghiệp phân phối; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (trang HTML hãng mở đọc trực tiếp HTTP 200, mọi số giữ lại đã đối chiếu khớp).

### Đầu báo khói quang địa chỉ — Horing Lih QA01
- **Tên gốc:** Addressable Photoelectric Smoke Detector
- **Nhóm con:** Đầu báo khói (địa chỉ)
- **Nguyên lý hoạt động:** Cảm biến quang điện phát hiện khói tán xạ và truyền tín hiệu địa chỉ (cài bằng công tắc nhị phân Binary) về tủ trung tâm.
- **Thông số chính:** Điện áp DC 26V; dòng chờ 850 µA; dòng báo 6 mA; nhiệt độ môi trường 0°C ~ +50°C; loại địa chỉ.
- **Kích thước, trọng lượng:** Ø102 mm × Cao 48 mm; nặng 130 g.
- **Tiêu chuẩn, chứng nhận:** Tuân thủ EN 54; có phân phối tại Việt Nam.
- **Bắt buộc cho loại nhà nào (căn cứ):** Tòa nhà văn phòng, chung cư, TTTM theo QCVN 06:2022/BXD, TCVN 5738:2021.
- **Ở Việt Nam:** Có bán qua đại lý PCCC Việt Nam, ví dụ [PCCC TB](https://pccctb.com/dau-bao-khoi-dia-chi-horing-qa-01/).
- **Giá tham khảo:** 615.000 VND/cái (bản có tem kiểm định, xem ngày 20/11/2026 tại [PCCC TB](https://pccctb.com/dau-bao-khoi-dia-chi-horing-qa-01/)).
- **Dùng cho phần nào của môn học:** Phòng cháy, kiểm tra an toàn PCCC.
- **Dữ liệu dựng 3D:** Trang sản phẩm hãng [Horing Lih QA01](https://www.horinglih.com/en/product/detail/10001286); file BIM/CAD: chưa thấy.
- **Nguồn:** [Horing Lih Industrial Co., Ltd.](https://www.horinglih.com/en/product/detail/10001286), [PCCC TB](https://pccctb.com/dau-bao-khoi-dia-chi-horing-qa-01/) — loại nguồn: nhà sản xuất & doanh nghiệp phân phối; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (trang hãng HTTP 200, khớp từng số).

### Đầu báo khói quang thường — Horing Lih AH-0311
- **Tên gốc:** Conventional Multi-Purpose Smoke Detector
- **Nhóm con:** Đầu báo khói (hệ thường)
- **Nguyên lý hoạt động:** Cảm biến quang điện phát hiện khói, hỗ trợ cấu hình 2 dây, 3 dây hoặc 4 dây có rơ-le.
- **Thông số chính:** Điện áp 12–30 VDC; dòng chờ dưới 40 µA @ 24 VDC; dòng báo 30–40 mA @ 24 VDC (tùy bản -2/-3/-4); nhiệt độ -10°C ~ +55°C.
- **Kích thước, trọng lượng:** Ø102 mm × Cao 49 mm; nặng 155–170 g (155 g bản 2 dây, 157 g bản 3 dây, 165 g bản 4 dây, 168–170 g bản resettable).
- **Tiêu chuẩn, chứng nhận:** Tuân thủ EN 54.
- **Bắt buộc cho loại nhà nào (căn cứ):** Nhà xưởng, nhà nghỉ, chung cư mini, cơ sở kinh doanh theo QCVN 10:2025/BCA.
- **Ở Việt Nam:** Có bán tại đại lý PCCC Việt Nam, ví dụ [PCCC Hướng Dương](https://pccchuongduong.vn/dau-bao-khoi-horing-ah-0311/).
- **Giá tham khảo:** 215.000 VND (AH-0311-2), 240.000 VND (AH-0311-3), 270.000 VND (AH-0311-4) tại [PCCC Hướng Dương](https://pccchuongduong.vn/dau-bao-khoi-horing-ah-0311/).
- **Dùng cho phần nào của môn học:** Phòng cháy, kiểm tra an toàn PCCC.
- **Dữ liệu dựng 3D:** Datasheet PDF hãng: [AH-0311 PDF](https://www.horinglih.com/backend/?p_action_name=get-file&id=10006183); file BIM/CAD: chưa thấy.
- **Nguồn:** [Horing Lih PDF](https://www.horinglih.com/backend/?p_action_name=get-file&id=10006183), [PCCC Hướng Dương](https://pccchuongduong.vn/dau-bao-khoi-horing-ah-0311/) — loại nguồn: nhà sản xuất & doanh nghiệp phân phối; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (PDF chính hãng HTTP 200, đã mở đọc và đối chiếu khớp).

### Tủ trung tâm báo cháy thường — Horing Lih AHC-871
- **Tên gốc:** Conventional Fire Alarm Control Panel
- **Nhóm con:** Trung tâm báo cháy loại thường
- **Nguyên lý hoạt động:** Tiếp nhận tín hiệu từ các kênh (zone) đầu báo, kích hoạt chuông/đèn và tích hợp tính năng tích lũy (accumulation) chống báo giả.
- **Thông số chính:** Từ 5 kênh đến 80 kênh (5L~10L đến 65L~80L, hoặc tủ đứng S.D/S.W/D.D); nguồn dự phòng 24 VDC; vỏ thép dày 1,6 mm.
- **Kích thước, trọng lượng:** Tủ 5–10 kênh: 550 × 450 × 130 mm; tủ 15–20 kênh: 560 × 450 × 140 mm; tủ 25–30 kênh: 800 × 470 × 150 mm.
- **Tiêu chuẩn, chứng nhận:** Sản xuất theo tiêu chuẩn UL và EN (theo catalog hãng); thuộc danh mục phải có Giấy phép lưu thông (Phụ lục V NĐ 105/2025).
- **Bắt buộc cho loại nhà nào (căn cứ):** Công trình quy mô vừa/nhỏ yêu cầu hệ báo cháy tự động theo QCVN 06:2022/BXD, QCVN 10:2025/BCA.
- **Ở Việt Nam:** Có bán qua đại lý PCCC Việt Nam, ví dụ [PCCC Hướng Dương](https://pccchuongduong.vn/trung-tam-bao-chay-horing-ahc-871/).
- **Giá tham khảo:** Không có giá công khai trên trang hãng.
- **Dùng cho phần nào của môn học:** Phòng cháy, kiểm tra an toàn PCCC.
- **Dữ liệu dựng 3D:** Catalog PDF hãng: [AHC-871 PDF](https://www.horinglih.com/backend/?p_action_name=get-file&id=10007405); file BIM/CAD: chưa thấy.
- **Nguồn:** [Horing Lih AHC-871 PDF](https://www.horinglih.com/backend/?p_action_name=get-file&id=10007405) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (PDF chính hãng HTTP 200, khớp bảng kích thước).

### Đầu báo khói quang địa chỉ — Notifier FSP-951
- **Tên gốc:** Intelligent Plug-In Photoelectric Smoke Detector
- **Nhóm con:** Đầu báo khói (địa chỉ)
- **Nguyên lý hoạt động:** Buồng quang học cảm biến khói kết hợp giao thức số FlashScan truyền dữ liệu chính xác địa chỉ về tủ trung tâm.
- **Thông số chính:** Địa chỉ hóa bằng công tắc xoay 01–159; điện áp làm việc 15–32 VDC trên mạch SLC.
- **Kích thước, trọng lượng:** Cao 51 mm × Ø102 mm (đế B501) hoặc Ø156 mm (đế B300-6).
- **Tiêu chuẩn, chứng nhận:** UL 268.
- **Bắt buộc cho loại nhà nào (căn cứ):** Nhà cao tầng, TTTM, bệnh viện, sân bay theo QCVN 06:2022/BXD.
- **Ở Việt Nam:** Có phân phối qua doanh nghiệp PCCC tại VN, ví dụ [PCCC Phước Long](https://pcccphuoclong.vn/san-pham/dau-bao-chay-khoi-loai-dia-chi-de-fsp-951/).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy, kiểm tra an toàn PCCC.
- **Dữ liệu dựng 3D:** Datasheet PDF: [Notifier FSP-951 PDF](https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/literature-and-specs/datasheets/notifier-us/hon-ba-fire-dn-60977.pdf); file BIM/CAD: chưa thấy link tải mở trực tiếp.
- **Nguồn:** [Honeywell Notifier PDF](https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/literature-and-specs/datasheets/notifier-us/hon-ba-fire-dn-60977.pdf) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (PDF chính hãng HTTP 200).

### Đầu báo khói quang địa chỉ — Apollo XP95 (55000-600APO)
- **Tên gốc:** XP95 Optical Smoke Detector
- **Nhóm con:** Đầu báo khói (địa chỉ)
- **Nguyên lý hoạt động:** Buồng quang học nằm ngang với LED hồng ngoại và cảm biến bố trí hướng tâm, đo ánh sáng tán xạ thuận từ hạt khói.
- **Thông số chính:** Loại địa chỉ; dải nhiệt -20°C đến +60°C; vỏ polycarbonate.
- **Kích thước, trọng lượng:** Ø100 mm × Cao 42 mm; nặng 105 g.
- **Tiêu chuẩn, chứng nhận:** EN 54-7, LPCB.
- **Bắt buộc cho loại nhà nào (căn cứ):** Khách sạn, văn phòng, hành lang thoát nạn tòa nhà theo QCVN 06:2022/BXD.
- **Ở Việt Nam:** Phân phối chính thức dòng Apollo XP95 tại VN qua [Nhật Nam](https://www.nhatnam.com.vn/san-pham/bao-chay-dia-chi-apollo/dau-bao-chay-dia-chi-apollo/dau-bao-nhiet-xp95.html?p=3).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy.
- **Dữ liệu dựng 3D:** Trang hãng: [Apollo XP95](https://apollo-fire.co.uk/products/xp95/detector/55000-600apo-xp95-optical-smoke-detector/); file BIM/CAD: chưa thấy.
- **Nguồn:** [Apollo Fire Detectors](https://apollo-fire.co.uk/products/xp95/detector/55000-600apo-xp95-optical-smoke-detector/) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (trang hãng HTTP 200, khớp từng số).

### Đầu báo khói quang địa chỉ — Siemens FDO241
- **Tên gốc:** Sinteso S-LINE Addressable Optical Smoke Detector
- **Nhóm con:** Đầu báo khói (địa chỉ)
- **Nguyên lý hoạt động:** Đầu báo quang học tán xạ ánh sáng kết hợp thuật toán ASA (Advanced Signal Analysis) giảm báo giả.
- **Thông số chính:** Địa chỉ hóa trên đường truyền FDnet; dải nhiệt -25°C đến +70°C; vận tốc gió cho phép 1–20 m/s.
- **Kích thước, trọng lượng:** Ø100 mm × Cao 45,7 mm (với đế FDB222) hoặc 54,6 mm (với đế FDB221).
- **Tiêu chuẩn, chứng nhận:** EN 54-7, VdS, LPCB.
- **Bắt buộc cho loại nhà nào (căn cứ):** Nhà cao tầng, trung tâm dữ liệu, bệnh viện theo QCVN 06:2022/BXD.
- **Ở Việt Nam:** Có đại lý dòng Siemens Sinteso S-LINE tại VN, ví dụ [SiemensFire VN](https://siemensfire.vn/fdt241-dau-bao-nhiet-loai-thuong-siemens).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy.
- **Dữ liệu dựng 3D:** Datasheet PDF Siemens (`007005_ad_en`): [Siemens FDO241 / FDOOT241 PDF](https://files.kempstoncontrols.com/files/a0d9c7eae70ae0d074c14b1d202dab0b/FDOOT241-A.pdf); file BIM/CAD: chưa thấy.
- **Nguồn:** [Datasheet Siemens 007005_ad_en (qua Kempston Controls)](https://files.kempstoncontrols.com/files/a0d9c7eae70ae0d074c14b1d202dab0b/FDOOT241-A.pdf) — loại nguồn: datasheet chính hãng; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (PDF datasheet chính hãng HTTP 200, thay cho link JS động trước đây).

### Đầu báo khói hút mẫu — Xtralis VESDA-E VEU
- **Tên gốc:** Aspirating Smoke Detector
- **Nhóm con:** Đầu báo khói hút mẫu (cảnh báo rất sớm)
- **Nguyên lý hoạt động:** Bơm hút liên tục mẫu không khí qua mạng ống lấy mẫu về buồng cảm biến công nghệ Flair để phát hiện khói ở nồng độ cực thấp trước khi cháy bùng phát.
- **Thông số chính:** 18–30 VDC (danh định 24 VDC); vùng bảo vệ tối đa 6.500 m²; cấp bảo vệ IP40.
- **Kích thước, trọng lượng:** 350 × 225 × 135 mm; nặng 4,83 kg (VEU-A00) đến 4,9 kg (VEU-A10).
- **Tiêu chuẩn, chứng nhận:** FM, VdS, CE, UKCA, CSFM, ActivFire, CCC (theo datasheet).
- **Bắt buộc cho loại nhà nào (căn cứ):** Kho cao tầng, phòng máy chủ, bảo tàng, di tích kiến trúc gỗ cổ theo giải pháp đặc thù / TCVN 5738:2021.
- **Ở Việt Nam:** Phân phối dòng VESDA-E tại VN qua [D&C VINA](https://dncvina.com/vi/san-pham/vesda-e-vep-a10-p-95).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy, bảo vệ di tích/công trình đặc thù.
- **Dữ liệu dựng 3D:** Datasheet PDF hãng: [VESDA-E VEU PDF (Honeywell)](https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/literature-and-specs/datasheets/specification_301.pdf); file BIM/CAD: chưa thấy link tải mở trực tiếp.
- **Nguồn:** [Honeywell / Xtralis VESDA-E VEU PDF](https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/literature-and-specs/datasheets/specification_301.pdf) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (PDF chính hãng HTTP 200; đã thay link cũ vốn trỏ nhầm sang VESDA VLP).

### Đầu báo khói tia chiếu — Hochiki SPC-24
- **Tên gốc:** Projected Beam Smoke Detector
- **Nhóm con:** Đầu báo khói tia chiếu (beam)
- **Nguyên lý hoạt động:** Gồm bộ phát và bộ thu tách rời; khi khói cắt ngang chùm tia hồng ngoại làm suy giảm cường độ sáng vượt ngưỡng cài đặt, bộ thu phát tín hiệu báo cháy.
- **Thông số chính:** Điện áp danh định 24 VDC (dải làm việc 19–33 VDC); tầm chiếu 10–100 m (theo tài liệu phân phối VN); nhiệt độ lắp đặt 32°F–100°F.
- **Kích thước, trọng lượng:** 5,5" Cao × 3,2" Rộng × 4,0" Sâu (~140 × 81 × 102 mm, mỗi đầu phát/thu).
- **Tiêu chuẩn, chứng nhận:** FM Approval (theo datasheet FM của Hochiki America).
- **Bắt buộc cho loại nhà nào (căn cứ):** Nhà xưởng, kho hàng trần cao, nhà thi đấu, sảnh thông tầng theo TCVN 5738:2021.
- **Ở Việt Nam:** Có phân phối tại VN qua [PCCC An Bình](https://pcccanbinh.com.vn/tong-quan-khi-su-dung-dau-bao-khoi-beam-hochiki-spc-24-183-26.html) và [Nhật Nam (Hochiki Fire VN)](http://hochiki-fire.vn/en/product/hochiki-conventional-fire-alarm-system/smoke-detector/hochiki-beam-detector-spc-24.html).
- **Giá tham khảo:** Không có giá công khai trên trang dẫn.
- **Dùng cho phần nào của môn học:** Phòng cháy.
- **Dữ liệu dựng 3D:** Trang thông số: [Hochiki Fire VN — SPC-24](http://hochiki-fire.vn/en/product/hochiki-conventional-fire-alarm-system/smoke-detector/hochiki-beam-detector-spc-24.html); file BIM/CAD: chưa thấy.
- **Nguồn:** [Hochiki Fire VN](http://hochiki-fire.vn/en/product/hochiki-conventional-fire-alarm-system/smoke-detector/hochiki-beam-detector-spc-24.html), [Hochiki America FM Approval PDF](https://www.hochikiamerica.com/img/product/description/SPC-24%20-%20FM%20Approval.pdf), [PCCC An Bình](https://pcccanbinh.com.vn/tong-quan-khi-su-dung-dau-bao-khoi-beam-hochiki-spc-24-183-26.html) — loại nguồn: nhà phân phối & tài liệu hãng; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (trang HTML và PDF HTTP 200).

### Đầu báo khói không dây liên động — SafeFire HM2SA-1W
- **Tên gốc:** Wireless Interconnected Photoelectric Smoke Detector
- **Nhóm con:** Báo cháy không dây / đầu báo độc lập
- **Nguyên lý hoạt động:** Cảm biến khói quang hồng ngoại liên động không dây.
- **Thông số chính:** Cảm biến quang hồng ngoại; kết nối không dây (trên bảng giá đại lý ghi mã `HM2SA-W`).
- **Kích thước, trọng lượng:** Chưa xác nhận kích thước mm chính xác.
- **Tiêu chuẩn, chứng nhận:** Có kiểm định PCCC (theo công bố của đại lý [Safe365](https://safe365.vn/gia-thiet-bi-bao-chay-safefire-moi-nhat-2025/)).
- **Bắt buộc cho loại nhà nào (căn cứ):** Nhà ở riêng lẻ kết hợp sản xuất kinh doanh, nhà trọ, chung cư mini theo QCVN 10:2025/BCA.
- **Ở Việt Nam:** Phân phối tại VN qua [Safe365](https://safe365.vn/gia-thiet-bi-bao-chay-safefire-moi-nhat-2025/).
- **Giá tham khảo:** 810.000 VND/cái (ghi mã `HM2SA-W` trên bài báo giá 2025 tại [Safe365](https://safe365.vn/gia-thiet-bi-bao-chay-safefire-moi-nhat-2025/)).
- **Dùng cho phần nào của môn học:** Phòng cháy, tuyên truyền an toàn PCCC nhà ở kết hợp kinh doanh.
- **Dữ liệu dựng 3D:** Chưa thấy file BIM/CAD.
- **Nguồn:** [Safe365](https://safe365.vn/gia-thiet-bi-bao-chay-safefire-moi-nhat-2025/) — loại nguồn: doanh nghiệp; ngày mở: 20/11/2026.
- **Độ tin cậy:** Trung bình (nguồn doanh nghiệp bán hàng, cần đối chiếu thêm catalog gốc SafeFire).

### Thiết bị truyền tin báo cháy — GSafe G6
- **Tên gốc:** Fire Alarm Communication Device
- **Nhóm con:** Thiết bị truyền tin báo cháy về cơ quan Công an
- **Nguyên lý hoạt động:** Kết nối với tủ trung tâm báo cháy tại cơ sở, nhận tín hiệu cháy/lỗi và truyền đồng thời qua 4G và mạng LAN về Trung tâm chỉ huy 114, CSDL PCCC và gọi/nhắn tin tự động cho chủ cơ sở.
- **Thông số chính:** Nguồn 24 VDC; pin dự phòng Lithium 3,7V–5000 mAh; công suất <5W; 5 ngõ vào, 1 ngõ ra điều khiển; đường truyền kép 4G + Ethernet.
- **Kích thước, trọng lượng:** ~100 × 105 × 30 mm; nặng ~300 g.
- **Tiêu chuẩn, chứng nhận:** QCVN 117:2020/BTTTT, QCVN 86:2019/BTTTT (theo công bố GSafe).
- **Bắt buộc cho loại nhà nào (căn cứ):** Các cơ sở thuộc diện quản lý PCCC phải kết nối CSDL PCCC và truyền tin báo cháy theo Luật 55/2024/QH15 và Nghị định 105/2025/NĐ-CP.
- **Ở Việt Nam:** Sản phẩm của GSafe / GEIC (VN) công bố trực tiếp tại [GSafe G6](https://gsafe.com.vn/products/fire_transmitter/7).
- **Giá tham khảo:** 5.000.000 VND/thiết bị (giá chưa bao gồm VAT, xem ngày 20/11/2026 tại [GSafe](https://gsafe.com.vn/products/fire_transmitter/7)).
- **Dùng cho phần nào của môn học:** Phòng cháy, tiếp nhận xử lý tin báo cháy (TT 37/2025/TT-BCA).
- **Dữ liệu dựng 3D:** Trang giới thiệu hãng: [GSafe G6](https://gsafe.com.vn/en/news/gsafe-g6-tong-quan-thong-so-ky-thuat-ung-dung); file BIM/CAD: chưa thấy.
- **Nguồn:** [GSafe News](https://gsafe.com.vn/en/news/gsafe-g6-tong-quan-thong-so-ky-thuat-ung-dung), [GSafe Product G6](https://gsafe.com.vn/products/fire_transmitter/7) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (trang hãng HTTP 200, khớp thông số và giá).

*(Ghi chú thêm cho Nhóm A: Các thiết bị khác như đầu báo lửa Hochiki DRD-E, cáp báo nhiệt tuyến tính Protectowire PHSC, đầu báo tia chiếu Fireray 5000 và module điều khiển Hochiki DCP-SOM-A cũng gặp trong công trình công nghiệp nhưng chưa đưa thành mục có link nguồn riêng trong tài liệu này).*

---

## B. Chữa cháy tự động bằng nước, bọt

### Quy chuẩn màu ống thủy tinh đầu phun Sprinkler (tham chiếu chung)
- **Cam:** 57°C (135°F) — môi trường thường.
- **Đỏ:** 68°C (155°F) — phổ biến nhất cho nhà ở, văn phòng, thương mại.
- **Vàng:** 79°C (175°F) — khu vực nhiệt độ cao hơn bình thường.
- **Xanh lá:** 93°C (200°F) — phòng máy, bếp.
- **Xanh dương:** 141°C (286°F) — lò hơi, khu vực nhiệt độ rất cao.

### Đầu phun Sprinkler phản ứng nhanh — Tyco TY-FRB (TY3131 / TY3231)
- **Tên gốc:** Quick Response Upright / Pendent Sprinkler
- **Nhóm con:** Đầu phun sprinkler (hướng lên / hướng xuống / âm trần)
- **Nguyên lý hoạt động:** Ống thủy tinh 3 mm chứa chất lỏng giãn nở nhiệt; khi nhiệt độ đạt ngưỡng tác động, ống vỡ làm nút chặn bung ra, nước phun qua tấm dẫn hướng (deflector) bao phủ đám cháy.
- **Thông số chính:** Hệ số K=5.6 US (80,6 L/phút/bar^0.5); cỡ ren 1/2" NPT; phản ứng nhanh (Quick Response). Các biến thể khác có K=2.8, 4.2, 8.0.
- **Kích thước, trọng lượng:** Chiều dài tổng ~57,2 mm (2-1/4").
- **Tiêu chuẩn, chứng nhận:** UL, C-UL, FM, LPCB, NYC Approved (datasheet TFP171).
- **Bắt buộc cho loại nhà nào (căn cứ):** Chung cư, văn phòng, TTTM, khách sạn, nhà xưởng theo QCVN 06:2022/BXD và TCVN 7336:2021.
- **Ở Việt Nam:** Có đại lý chính thức Tyco tại Việt Nam: [Công ty TNHH Thương Mại Bình An](https://binhan.vn/chung-nhan-chinh-hang-tyco).
- **Giá tham khảo:** Không có giá công khai trên trang hãng.
- **Dùng cho phần nào của môn học:** Phòng cháy, chữa cháy, kiểm tra an toàn PCCC.
- **Dữ liệu dựng 3D:** Datasheet PDF hãng: [Tyco TY-FRB TFP171 PDF](https://firesystemsproducts.com.au/media/specs/sprinklers/TFP171.pdf); file BIM/CAD: chưa thấy link tải mở trực tiếp.
- **Nguồn:** [Tyco Fire / Johnson Controls TFP171 PDF](https://firesystemsproducts.com.au/media/specs/sprinklers/TFP171.pdf) — loại nguồn: datasheet nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (PDF datasheet TFP171 HTTP 200; đã thay link cũ vốn trỏ nhầm sang TFP682).

### Đầu phun Sprinkler phản ứng nhanh — Viking VK300
- **Tên gốc:** Microfast Quick Response Upright Sprinkler
- **Nhóm con:** Đầu phun sprinkler
- **Nguyên lý hoạt động:** Bóng thủy tinh 3 mm vỡ khi đạt ngưỡng nhiệt thiết kế, xả nước dập cháy tức thời.
- **Thông số chính:** K=5.6 US (80.6 metric); ren 1/2" NPT (15 mm BSP); áp suất làm việc tối đa 12 bar (175 psi).
- **Kích thước, trọng lượng:** Chiều dài tổng ~56 mm.
- **Tiêu chuẩn, chứng nhận:** UL, FM.
- **Bắt buộc cho loại nhà nào (căn cứ):** Công trình dân dụng, thương mại, nhà cao tầng theo QCVN 06:2022/BXD, TCVN 7336:2021.
- **Ở Việt Nam:** Có bán tại doanh nghiệp PCCC Việt Nam, ví dụ [Báo động báo cháy](https://baodongbaochay.com/vk300-dau-phun-chua-chay-viking-phan-ung-nhanh-k5-6).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy, chữa cháy.
- **Dữ liệu dựng 3D:** Datasheet PDF hãng: [Viking VK300 PDF](https://www.vikinggroupinc.com/sites/default/files/databook/current_tds/052114.pdf).
- **Nguồn:** [Viking Group PDF](https://www.vikinggroupinc.com/sites/default/files/databook/current_tds/052114.pdf) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (PDF hãng HTTP 200).

### Đầu phun Sprinkler phản ứng nhanh — Reliable F1FR56
- **Tên gốc:** F1FR56 Series Quick Response Sprinklers
- **Nhóm con:** Đầu phun sprinkler (hướng lên, hướng xuống, gắn tường, âm trần)
- **Nguyên lý hoạt động:** Đầu phun phản ứng nhanh, có các kiểu hướng lên, hướng xuống, gắn tường và âm trần.
- **Thông số chính:** K=5.6 US (80 metric). *(Các thông số `ren 1/2" NPT`, `12 bar`, `bóng 3 mm` không hiển thị trực tiếp trên trang HTML tóm tắt, cần xem Bulletin 074 trên trang).*
- **Kích thước, trọng lượng:** Có file CAD Drawings và Revit File trên trang hãng.
- **Tiêu chuẩn, chứng nhận:** UL, FM, UKCA.
- **Bắt buộc cho loại nhà nào (căn cứ):** Chung cư, văn phòng, TTTM theo TCVN 7336:2021.
- **Ở Việt Nam:** Có phân phối thiết bị Reliable tại VN qua [Hải Thịnh](https://haithinh.net/san-pham/reliable).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy, chữa cháy.
- **Dữ liệu dựng 3D:** Trang hãng: [Reliable F1FR56](https://www.reliablesprinkler.com/product/f1fr56-series-quick-response-sprinklers/) (có mục CAD Drawings và Revit File).
- **Nguồn:** [Reliable Sprinkler](https://www.reliablesprinkler.com/product/f1fr56-series-quick-response-sprinklers/) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026 (mở qua curl HTTP 200).
- **Độ tin cậy:** Cao (trang hãng HTTP 200).

### Van báo động ướt & Van xả tràn — Tyco AV-1-300 & DV-5A
- **Tên gốc:** Alarm Check Valve (AV-1-300) / Deluge Valve (DV-5A)
- **Nhóm con:** Van báo động hệ ướt / Van xả tràn màn nước (drencher)
- **Nguyên lý hoạt động:** AV-1-300 là van báo động hệ ướt; DV-5A là van điều khiển nước tự động cho hệ thống xả tràn/tác động trước.
- **Thông số chính:** AV-1-300: cỡ DN65, DN100, DN150, DN200, áp suất làm việc 300 psi (20,7 bar). DV-5A: cỡ DN40–DN200 (1-1/2" – 8"), áp suất làm việc 20–300 psi (1,4–20,7 bar).
- **Kích thước, trọng lượng:** AV-1-300 nặng 17,2–25,9 kg (DN100) và 26,3–38,1 kg (DN150) tùy kết nối GxG/FxF; DV-5A chiều dài lắp đặt 425 mm (DN100) / 569 mm (DN150). *(Đã xóa trọng lượng `~17,2–19,5 kg` của DV-5A vì không thấy trong TFP1321).*
- **Tiêu chuẩn, chứng nhận:** UL, C-UL, FM (AV-1-300); UL, C-UL, FM, VdS, LPCB (DV-5A).
- **Bắt buộc cho loại nhà nào (căn cứ):** Mọi công trình có hệ sprinkler (AV-1-300) và công trình có màn nước ngăn cháy, kho xăng dầu, sân khấu (DV-5A) theo QCVN 06:2022/BXD, TCVN 7336:2021.
- **Ở Việt Nam:** Có đại lý chính thức Tyco tại VN: [Công ty TNHH Thương Mại Bình An](https://binhan.vn/chung-nhan-chinh-hang-tyco).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy, chữa cháy, kiểm tra vận hành trạm van.
- **Dữ liệu dựng 3D:** Datasheet PDF AV-1-300: [Tyco AV-1-300 TFP910 PDF](https://docs.johnsoncontrols.com/tycofire/api/khub/documents/1BlAbiphbAgwMOTfSiHCug/content); Datasheet PDF DV-5A: [Tyco DV-5A TFP1321 PDF](https://naffire.com/wp-content/uploads/2025/05/DV-5A-Automatic-Water-Control-Valve-Deluge-Electric-Actuation.pdf).
- **Nguồn:** [Tyco TFP910 PDF](https://docs.johnsoncontrols.com/tycofire/api/khub/documents/1BlAbiphbAgwMOTfSiHCug/content), [Tyco TFP1321 PDF](https://naffire.com/wp-content/uploads/2025/05/DV-5A-Automatic-Water-Control-Valve-Deluge-Electric-Actuation.pdf) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (cả 2 PDF hãng HTTP 200).

### Hệ thống chữa cháy bếp ăn công nghiệp — Amerex KP Series
- **Tên gốc:** Commercial Kitchen Wet Chemical Fire Suppression System
- **Nhóm con:** Chữa cháy bếp ăn công nghiệp (hóa chất ướt)
- **Nguyên lý hoạt động:** Hệ thống chữa cháy hóa chất ướt đóng áp sẵn với mạng đường ống đầu phun cố định bảo vệ khu vực bếp ăn thương mại.
- **Thông số chính:** Áp suất làm việc 240 psi (1.655 kPa / ~16,5 bar); bình nạp sẵn 3,75 gal (14,2 L) hóa chất lỏng Amerex KP. *(Đã xóa các mã/số `KP250`, `KP275`, `KP600`, `9,5–22,7 L`, `Ø229 × 600 mm`, `25,06 kg` vì không có trên PDF đã dẫn).*
- **Kích thước, trọng lượng:** Chưa có kích thước mm trên PDF đã dẫn.
- **Tiêu chuẩn, chứng nhận:** UL 300, ULC, NFPA 17A.
- **Bắt buộc cho loại nhà nào (căn cứ):** Bếp ăn công nghiệp nhà hàng, khách sạn, TTTM, trường học, bệnh viện theo QCVN 06:2022/BXD và TCVN 3890:2023.
- **Ở Việt Nam:** Có đơn vị cung cấp, lắp đặt tại VN: [Chữa cháy bếp / An Ninh](https://chuachaybep.com/he-thong-chua-chay-nha-bep-cong-nghiep-amerex-kp/).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy, chữa cháy.
- **Dữ liệu dựng 3D:** Tài liệu kỹ thuật PDF: [Amerex KP Spec PDF](https://fsequip.au/files/systems/amerex_kp_consultant_spec.pdf).
- **Nguồn:** [FS Equip / Amerex PDF](https://fsequip.au/files/systems/amerex_kp_consultant_spec.pdf) — loại nguồn: tài liệu kỹ thuật/nhà phân phối; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (PDF HTTP 200, đã đối chiếu khớp).

---

## C. Chữa cháy bằng khí, bột, sol khí

### Hệ thống chữa cháy khí sạch FK-5-1-12 — Siemens Sinorix 1230 / Kidde ECS
- **Tên gốc:** Clean Agent Fire Suppression System (FK-5-1-12)
- **Nhóm con:** Chữa cháy bằng khí sạch
- **Nguyên lý hoạt động:** Khí chữa cháy FK-5-1-12 nén bằng nitơ ở áp suất cao (ví dụ dòng Kidde ECS 500 psi), không dẫn điện, không để lại cặn, bảo vệ thiết bị điện tử và phòng kín.
- **Thông số chính:** Sử dụng chất chữa cháy FK-5-1-12; hệ Kidde ECS áp suất 500 psi; bình chứa ví dụ loại 350 lb (mã `45-550351-001`). *(Đã xóa các số `25–42 bar`, `4,2–5,9%`, `≤10 giây`, `8–180 L`, `106 L`, `147 L` vì không có trên 2 PDF đã dẫn; riêng Siemens Sinorix 1230 chưa có datasheet mở đọc trực tiếp nên chỉ giữ thông tin khớp từ Kidde ECS).*
- **Kích thước, trọng lượng:** Bình Kidde ECS 350 lb: Ø406 mm (16.00 in.) × Cao 1.483 mm (58.38 in.).
- **Tiêu chuẩn, chứng nhận:** UL Listed, ULC Listed, FM Approved (theo datasheet Kidde ECS).
- **Bắt buộc cho loại nhà nào (căn cứ):** Phòng máy chủ, trung tâm dữ liệu, phòng điện trung thế, bảo tàng, kho lưu trữ tài liệu quý theo TCVN 3890:2023 và TCVN 7161.
- **Ở Việt Nam:** Có nhà phân phối chính thức Kidde tại VN: [Viet Net](https://vietnet.net.vn/nha-phan-phoi-kidde-chinh-thuc-tai-viet-nam/).
- **Giá tham khảo:** Không có giá công khai. *(Đã xóa dòng giá hàng TQ trên Alibaba vì sàn chặn đọc 403 và không có link).*
- **Dùng cho phần nào của môn học:** Phòng cháy, chữa cháy.
- **Dữ liệu dựng 3D:** Datasheet PDF Kidde ECS: [Kidde ECS Agent PDF](https://www.suppression.com/uploads/pdf/suppression-kidde-novec/2018---novec-ecs-500-psi-agent.pdf) và [Kidde ECS Cylinder PDF](https://www.suppression.com/uploads/pdf/suppression-kidde-novec/2018---500-psi-350lb-cylinder.pdf); file BIM: chưa thấy.
- **Nguồn:** [Kidde ECS 500 psi Agent PDF (K-45-0500)](https://www.suppression.com/uploads/pdf/suppression-kidde-novec/2018---novec-ecs-500-psi-agent.pdf), [Kidde ECS Cylinder PDF (K-45-0504)](https://www.suppression.com/uploads/pdf/suppression-kidde-novec/2018---500-psi-350lb-cylinder.pdf) — loại nguồn: datasheet nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao cho Kidde ECS (2 PDF HTTP 200); riêng Siemens Sinorix 1230 chưa có link datasheet mở trực tiếp.

### Hệ thống chữa cháy khí sạch HFC-125 — Fike ECARO-25
- **Tên gốc:** Clean Agent Fire Suppression System (HFC-125)
- **Nhóm con:** Chữa cháy bằng khí sạch
- **Nguyên lý hoạt động:** Dùng van màng nổ nhanh Impulse Valve giải phóng khí sạch HFC-125 nén bằng nitơ khô ở 24,8 bar vào không gian kín cần bảo vệ.
- **Thông số chính:** Áp suất 24,8 bar @ 21°C (360 psig @ 70°F); mật độ nạp 400–897 kg/m³ (25–56 lbs/ft³).
- **Kích thước, trọng lượng:** Bình chứa thép sơn theo các cỡ dung tích trên datasheet Fike IV.1.05.01 (trang 1–3).
- **Tiêu chuẩn, chứng nhận:** UL, FM, ISO 9001:2015 (cơ sở sản xuất).
- **Bắt buộc cho loại nhà nào (căn cứ):** Phòng server, tủ điện, phòng thiết bị viễn thông.
- **Ở Việt Nam:** Có đơn vị phân phối giải pháp Fike tại VN: [Jon Jul / Fike Vietnam](https://autoprocess.jon-jul.com/fike-vietnam/).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy, chữa cháy.
- **Dữ liệu dựng 3D:** Datasheet PDF hãng: [Fike ECARO-25 PDF](https://my.fike.com/_fike_docs/Fire_Suppression/Chemical_Agent/ECARO-25/Data_Sheets/IV10501.pdf).
- **Nguồn:** [Fike PDF](https://my.fike.com/_fike_docs/Fire_Suppression/Chemical_Agent/ECARO-25/Data_Sheets/IV10501.pdf) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (PDF hãng HTTP 200).

### Thiết bị chữa cháy Sol khí cố định — Stat-X (15E – 2500E) & FirePro (FP-200S)
- **Tên gốc:** Condensed Aerosol Fire Suppression Generator
- **Nhóm con:** Sol khí (aerosol) chữa cháy; chữa cháy tủ điện, pin lithium/BESS
- **Nguyên lý hoạt động:** Kích hoạt bằng điện hoặc nhiệt tạo sol khí dập cháy không cần đường ống áp suất.
- **Thông số chính:** Stat-X Electrical Units gồm 12 mã từ 15E (15 g) đến 2500E (2.500 g chất rắn), vỏ thép không gỉ ren 3/4" NPT; FirePro FP-200S dùng hợp chất rắn FPC. *(Đã xóa thời gian xả `7–36 giây` và kích thước/trọng lượng chi tiết của `100E/500E/2500E/FP-1200S` vì không hiển thị trên 2 trang HTML đã dẫn).*
- **Kích thước, trọng lượng:** Theo từng mã trên bảng thông số riêng của hãng.
- **Tiêu chuẩn, chứng nhận:** Stat-X: UL, ULC (UL 2775), UL-EU, MED; FirePro: LPCB.
- **Bắt buộc cho loại nhà nào (căn cứ):** Tủ điện, trạm biến áp, trạm BTS, phòng lưu trữ pin lithium (BESS), trạm sạc kín.
- **Ở Việt Nam:** Stat-X phân phối chính hãng qua [Viet Net](https://vietnet.net.vn/stat-x/); FirePro phân phối qua [Topfire Việt Nam](https://topfirevn.com/topfire-viet-nam-dai-ly-phan-phoi-sol-khi-firepro-hochiki-tai-viet-nam).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy, chữa cháy công nghệ mới.
- **Dữ liệu dựng 3D:** Trang hãng: [Stat-X Electrical Units](https://www.statx.com/product/stat-x-fixed-system-electrical-units/) và [FirePro FP-200S](https://www.fireprouk.com/products/firepro-fire-extinguishing-generator-fp-200s).
- **Nguồn:** [Stat-X](https://www.statx.com/product/stat-x-fixed-system-electrical-units/), [FirePro UK](https://www.fireprouk.com/products/firepro-fire-extinguishing-generator-fp-200s) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026 (Stat-X mở qua curl HTTP 200).
- **Độ tin cậy:** Cao (cả hai trang hãng HTTP 200).

### Hạn chế chất chữa cháy PFAS, Halon và HFC-227ea
- **Halon (1301, 1211):** Đã ngừng sản xuất toàn cầu theo Nghị định thư Montreal do phá hủy tầng ozone.
- **HFC-227ea (FM-200):** Dù không phá hủy tầng ozone nhưng có chỉ số GWP (tiềm năng nóng lên toàn cầu) rất cao, đang bị cắt giảm dần theo Bản sửa đổi Kigali (Nghị định thư Montreal) và quy định F-gas của EU; xu hướng chuyển sang FK-5-1-12, khí trơ (IG-541/IG-55), sol khí hoặc phun sương áp lực cao.
- **Chất tạo bọt chứa PFAS (AFFF):** Bị hạn chế/cấm dần tại EU, Mỹ do tồn lưu bền vững trong môi trường ("hóa chất vĩnh cửu"), chuyển sang bọt không chứa flo (F3) — chi tiết bọt F3 xem `tong-hop-phuong-tien-the-gioi.md`.

---

## D. Cấp nước chữa cháy trong nhà và ngoài nhà

### Bơm chữa cháy ly tâm trục ngang — Pentax CM 65-200C
- **Tên gốc:** EN 733 Monobloc Centrifugal Pump
- **Nhóm con:** Bơm chữa cháy cố định (điện)
- **Nguyên lý hoạt động:** Bơm ly tâm dẫn động trực tiếp bởi động cơ điện, hút nước từ bể dự trữ đẩy lên mạng đường ống chữa cháy.
- **Thông số chính:** Công suất 15 kW (20 HP); họng hút DN80 / họng xả DN65. *(Các số `132–144 m³/h`, `40–62 m`, `750–920×330–420×405–450 mm`, `120–153 kg` chưa đối chiếu được trên trang đã dẫn nên không giữ trong mục này).*
- **Kích thước, trọng lượng:** Chưa thấy bảng kích thước chi tiết trên trang đã dẫn.
- **Tiêu chuẩn, chứng nhận:** EN 733. Thuộc Phụ lục V NĐ 105/2025 phải có Giấy phép lưu thông.
- **Bắt buộc cho loại nhà nào (căn cứ):** Chung cư, nhà cao tầng, nhà xưởng, kho, TTTM có hệ thống chữa cháy nước theo QCVN 06:2022/BXD và TCVN 7336:2021.
- **Ở Việt Nam:** Có trang bán hàng tại Hà Nội: [Pentax Italy (Trường Chinh, Hà Nội)](http://pentaxitaly.com/pentax-cm-65-200c.html).
- **Giá tham khảo:** Không có giá công khai trên trang dẫn.
- **Dùng cho phần nào của môn học:** Phòng cháy, chữa cháy, kiểm tra trạm bơm.
- **Dữ liệu dựng 3D:** Trang sản phẩm: [Pentax CM 65-200C](http://pentaxitaly.com/pentax-cm-65-200c.html); file BIM/CAD: chưa thấy.
- **Nguồn:** [Pentax Italy VN](http://pentaxitaly.com/pentax-cm-65-200c.html) — loại nguồn: nhà phân phối tại VN; ngày mở: 20/11/2026.
- **Độ tin cậy:** Trung bình-cao (HTTP 200).

### Bơm chữa cháy ly tâm trục ngang — Ebara FSA & Grundfos NKF
- **Tên gốc:** End Suction Volute Pump (Ebara FSA) / Firefighting End-Suction Pump (Grundfos NKF)
- **Nhóm con:** Bơm chữa cháy cố định (điện / lắp ghép đầu diesel)
- **Nguyên lý hoạt động:** Bơm ly tâm tháo lắp sau (Back-Pull-Out), truyền động qua khớp nối trục linh hoạt với động cơ điện hoặc động cơ diesel.
- **Thông số chính:** Ebara FSA: áp suất làm việc tới 16 bar, dải công suất 2,2–335 kW, lưu lượng tới 22 m³/phút. Grundfos NKF: gồm các model từ NKF 65-200 đến NKF 150-400. *(Đã xóa các số `50–300+ m³/h`, `30–150+ m`, `11–55+ kW`, `~1.000–1.400 mm`, `~346–500+ kg` của Grundfos NKF vì không thấy trong catalog PDF VdS đã dẫn).*
- **Kích thước, trọng lượng:** Theo từng model trong catalog Ebara FSA và Grundfos NKF.
- **Tiêu chuẩn, chứng nhận:** Ebara FSA theo mặt bích JIS/DIN; Grundfos NKF đạt chuẩn EN 12845, VdS.
- **Bắt buộc cho loại nhà nào (căn cứ):** Trạm bơm chữa cháy tòa nhà cao tầng, nhà máy lớn theo QCVN 06:2022/BXD, TCVN 7336:2021.
- **Ở Việt Nam:** Ebara có đại lý chính thức tại VN ([Quang Phước](https://quangphuocpe.vn/may-bom-ebara-model-fsa.html), [Bơm Văn Phú](https://vanphujsc.vn/giay-phep-luu-thong-may-bom-chua-chay-tu-01-7-2026/)); Grundfos có đại lý chính hãng tại VN ([Tín Thành](https://tinthanhid.com/dai-ly-grundfos-chinh-hang-tai-viet-nam/)).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy, chữa cháy.
- **Dữ liệu dựng 3D:** Catalog PDF: [Ebara FSA PDF](https://ebarapumps.vn/wp-content/uploads/2017/11/Catalogue-Ebara-FSA.pdf) và [Grundfos Fire NKF PDF](https://api.grundfos.com/literature/Grundfosliterature-5564659.pdf).
- **Nguồn:** [Catalogue Ebara FSA PDF](https://ebarapumps.vn/wp-content/uploads/2017/11/Catalogue-Ebara-FSA.pdf), [Grundfos Fire NKF PDF](https://api.grundfos.com/literature/Grundfosliterature-5564659.pdf) — loại nguồn: nhà phân phối & nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (cả 2 PDF HTTP 200).

### Họng tiếp nước chữa cháy 4 cửa — 83MEC (Bộ Quốc Phòng) HTN.BQP.02
- **Tên gốc:** 4-Way Fire Department Connection
- **Nhóm con:** Họng tiếp nước cho xe chữa cháy
- **Nguyên lý hoạt động:** Lắp bên ngoài công trình, cho phép xe chữa cháy kết nối bơm bổ sung nước áp lực vào hệ thống đường ống chữa cháy.
- **Thông số chính:** Áp suất làm việc PN10–PN16; mặt bích liên kết D220 (đường kính tâm lỗ bulông 180 mm, lỗ bulông 18 mm); đường kính trong cửa ra 57 mm.
- **Kích thước, trọng lượng:** 285 × 270 × 140 mm; nặng 12 kg.
- **Tiêu chuẩn, chứng nhận:** TCVN 5739-1993 (theo công bố trên trang 83MEC).
- **Bắt buộc cho loại nhà nào (căn cứ):** Nhà cao tầng, TTTM, nhà xưởng có hệ thống cấp nước chữa cháy trong nhà theo QCVN 06:2022/BXD và TCVN 3890:2023.
- **Ở Việt Nam:** Sản xuất tại Việt Nam bởi [83MEC (Bộ Quốc Phòng)](https://83mec.com/thiet-bi-pccc-bo-quoc-phong/hong-tiep-nuoc-chua-chay4cua/), bán qua [thietbipccc.net](https://thietbipccc.net/danh-muc/hong-tiep-nuoc-pccc/).
- **Giá tham khảo:** 2.079.000 VND/bộ (loại 4 cửa 83MEC trên [thietbipccc.net](https://thietbipccc.net/danh-muc/hong-tiep-nuoc-pccc/)); loại 2 cửa 83MEC giá 1.385.000 VND/bộ (xem ngày 20/11/2026).
- **Dùng cho phần nào của môn học:** Chữa cháy, triển khai tiếp nước xe chữa cháy.
- **Dữ liệu dựng 3D:** Trang hãng có thông số kích thước: [83MEC Họng tiếp nước 4 cửa](https://83mec.com/thiet-bi-pccc-bo-quoc-phong/hong-tiep-nuoc-chua-chay4cua/).
- **Nguồn:** [83MEC](https://83mec.com/thiet-bi-pccc-bo-quoc-phong/hong-tiep-nuoc-chua-chay4cua/), [Thiết bị PCCC](https://thietbipccc.net/danh-muc/hong-tiep-nuoc-pccc/) — loại nguồn: nhà sản xuất trong nước & doanh nghiệp; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (cả 2 trang HTTP 200).

### Ống nhựa chống cháy CPVC — Lubrizol BlazeMaster CPVC
- **Tên gốc:** BlazeMaster CPVC Fire Protection Piping System
- **Nhóm con:** Ống dùng cho hệ thống chữa cháy
- **Nguyên lý hoạt động:** Hệ thống ống và phụ kiện nhựa CPVC dùng cho hệ thống chữa cháy sprinkler tự động, không bị ăn mòn vi sinh (MIC) và nhẹ hơn ống thép.
- **Thông số chính:** Dùng cho hệ thống NFPA 13 Light Hazard (nguy cơ cháy nhẹ) và NFPA 13R/13D; có chương trình tương thích hóa chất FBC™ System Compatible Program.
- **Kích thước, trọng lượng:** Theo đường kính danh nghĩa hệ inch/mm trong tài liệu thiết kế hãng.
- **Tiêu chuẩn, chứng nhận:** UL Listed, FM Approved (theo trang hãng).
- **Bắt buộc cho loại nhà nào (căn cứ):** Chung cư, khách sạn, bệnh viện, văn phòng (khu vực nguy cơ cháy nhẹ) theo thiết kế được thẩm duyệt.
- **Ở Việt Nam:** Có đơn vị cung cấp/sản xuất theo tiêu chuẩn Lubrizol tại VN: [VF Piping](https://vfpiping.com/).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy.
- **Dữ liệu dựng 3D:** Có mục Download BIM files trên trang [BlazeMaster Specification](https://www.blazemaster.com/eu/specification).
- **Nguồn:** [BlazeMaster NFPA 13 Light Hazard](https://www.blazemaster.com/en-us/nfpa-13-light-hazard), [BlazeMaster Specification](https://www.blazemaster.com/eu/specification) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026 (đã thay link trang chủ trước đây).
- **Độ tin cậy:** Cao (trang sản phẩm/thông số hãng HTTP 200).

*(Ghi chú thêm cho Nhóm D: Tủ chữa cháy vách tường phổ biến tại VN nhưng chưa đưa thành mục có link nguồn riêng trong tài liệu này. Trụ nước chữa cháy theo TCVN 6379:2024 đã có kích thước chi tiết trong `buoc-1-anh-va-mo-hinh-3d.md`.)*

---

## E. Phương tiện chữa cháy ban đầu theo QCVN 10:2025/BCA

### Quy định bố trí theo QCVN 10:2025/BCA
- **Bán kính bảo vệ bình chữa cháy xách tay:** Tối đa **25 m** (đã xác nhận trong `RA-SOAT-2026-11.md`).
- **Điểm mới:** Bãi bỏ quy định bắt buộc dự trữ thêm 10% số lượng bình chữa cháy như quy định cũ.
- **Bình chữa cháy xách tay & xe đẩy:** Không gom lại vì đã có trong `tong-hop-phuong-tien-the-gioi.md` (xem `tong-hop-phuong-tien-the-gioi.md`).

### Bình cầu chữa cháy tự động — XZFTB6
- **Tên gốc:** Automatic Hanging Dry Powder Fire Extinguisher
- **Nhóm con:** Bình treo tự động
- **Nguyên lý hoạt động:** Treo trên trần bằng móc treo chuyên dụng; khi nhiệt độ tăng trên 68°C, van chốt tự động mở phun bột dập tắt đám cháy.
- **Thông số chính:** Nạp 6 kg bột (chữa cháy đám cháy chất rắn A, chất lỏng B...); ngưỡng kích hoạt trên 68°C. *(Đã xóa `XZFTB8`, `8 kg`, `1–1,5 m`, `Ø280–305 × 250–320 mm`, `~7,5–8 kg`, `~9,5–10 kg` vì không có trên trang sản phẩm XZFTB6 đã dẫn).*
- **Kích thước, trọng lượng:** Chưa có kích thước mm trên trang bán hàng đã dẫn.
- **Tiêu chuẩn, chứng nhận:** Có tem kiểm định và biên bản kiểm định PCCC, CO-CQ (theo công bố của người bán [Phát Đạt](https://binhchuachayphatdat.com/san-pham-pccc/binh-chua-chay-gia-re/binh-cau-chua-chay-tu-dong-6kg-xzftb6.html)).
- **Bắt buộc cho loại nhà nào (căn cứ):** Kho nhỏ, phòng máy phát, bếp, nhà xe hộ gia đình/cơ sở kinh doanh theo phương án trang bị QCVN 10:2025/BCA.
- **Ở Việt Nam:** Có bán tại doanh nghiệp PCCC Việt Nam: [Bình Chữa Cháy Phát Đạt](https://binhchuachayphatdat.com/san-pham-pccc/binh-chua-chay-gia-re/binh-cau-chua-chay-tu-dong-6kg-xzftb6.html).
- **Giá tham khảo:** 300.000 VND (giá khuyến mãi -50%, giá gốc 600.000 VND trên [Bình Chữa Cháy Phát Đạt](https://binhchuachayphatdat.com/san-pham-pccc/binh-chua-chay-gia-re/binh-cau-chua-chay-tu-dong-6kg-xzftb6.html)).
- **Dùng cho phần nào của môn học:** Phòng cháy, chữa cháy ban đầu.
- **Dữ liệu dựng 3D:** Ảnh sản phẩm tại trang bán hàng; file BIM/CAD: chưa thấy.
- **Nguồn:** [Bình Chữa Cháy Phát Đạt](https://binhchuachayphatdat.com/san-pham-pccc/binh-chua-chay-gia-re/binh-cau-chua-chay-tu-dong-6kg-xzftb6.html) — loại nguồn: doanh nghiệp; ngày mở: 20/11/2026.
- **Độ tin cậy:** Trung bình (thông số do người bán công bố, chưa đối chiếu datasheet gốc nhà sản xuất).

### Chăn chữa cháy, bình mini và bộ phương tiện nhà ở riêng lẻ / kinh doanh
- **Chăn chữa cháy & bình chữa cháy mini:** Phổ biến trên thị trường cho hộ gia đình, bếp ăn, ô tô nhưng chưa đưa thành mục có link nguồn giá/kích thước riêng trong tài liệu này.
- **Bộ phương tiện cho nhà ở riêng lẻ & nhà ở kết hợp kinh doanh:** Theo QCVN 10:2025/BCA gồm bình chữa cháy xách tay + (với nhà >=3 tầng hoặc hàng dễ cháy) bộ dụng cụ phá dỡ thô sơ (búa, rìu, xà beng, kìm cộng lực), mặt nạ lọc độc thoát nạn và đèn sự cố/biển chỉ dẫn tại khu vực kinh doanh. **CẦN XÁC NHẬN** quy chuẩn đóng gói bộ chuẩn theo từng địa phương.

---

## F. Thoát nạn, chiếu sáng, chỉ dẫn

### Đèn LED Exit chỉ dẫn 1 mặt — Paragon PEXF13SC-G2
- **Tên gốc:** LED Emergency Exit Sign
- **Nhóm con:** Đèn chỉ dẫn thoát nạn
- **Nguyên lý hoạt động:** Chiếu sáng liên tục, chuyển sang nguồn pin dự phòng Ni-Cd khi mất điện lưới để chỉ dẫn hướng thoát nạn.
- **Thông số chính:** Công suất 3W; nguồn AC 220–240V/50Hz; pin Ni-Cd 1,2V 1000mAh; cấp bảo vệ IP20; thời lượng pin 3 giờ. *(Đã xóa `~0,7 kg`, `~20 giờ`, `TCVN 13456:2022` vì không thấy trên trang An Lạc Phát đã dẫn).*
- **Kích thước, trọng lượng:** 365 × 22 × 145 mm.
- **Tiêu chuẩn, chứng nhận:** Có tiêu chuẩn phòng nổ (theo mô tả trên trang bán [An Lạc Phát](https://anlacphat.com/den-thoat-hiem-pexf23sc-paragon/)).
- **Bắt buộc cho loại nhà nào (căn cứ):** Chung cư, TTTM, karaoke, nhà xưởng, khu vực kinh doanh của nhà ở kết hợp kinh doanh theo QCVN 06:2022/BXD và QCVN 10:2025/BCA.
- **Ở Việt Nam:** Phân phối tại VN qua [An Lạc Phát](https://anlacphat.com/den-thoat-hiem-pexf23sc-paragon/).
- **Giá tham khảo:** 382.200 VND (giá khuyến mãi -30%, giá gốc 546.000 VND tại [An Lạc Phát](https://anlacphat.com/den-thoat-hiem-pexf23sc-paragon/)).
- **Dùng cho phần nào của môn học:** Thoát nạn, kiểm tra an toàn PCCC.
- **Dữ liệu dựng 3D:** Ảnh sản phẩm tại trang đại lý; file BIM/CAD: chưa thấy.
- **Nguồn:** [An Lạc Phát](https://anlacphat.com/den-thoat-hiem-pexf23sc-paragon/) — loại nguồn: doanh nghiệp phân phối; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (trang đại lý HTTP 200, đã đối chiếu khớp từng số).

### Đèn LED khẩn cấp & Đèn Exit — Rạng Đông D KC01 2W & D CD01 2W
- **Tên gốc:** LED Emergency Light (D KC01) / LED Exit Sign (D CD01)
- **Nhóm con:** Đèn chiếu sáng sự cố & đèn chỉ dẫn thoát nạn
- **Nguyên lý hoạt động:** Tự động bật sáng bằng pin dự phòng Ni-Cd khi mất nguồn điện chính, đảm bảo chiếu sáng/chỉ dẫn trên đường thoát nạn.
- **Thông số chính:** Công suất 2W (hoặc bản 2,2W cho D CD01); pin Ni-Cd 3,6V 800mAh; thời gian chiếu sáng dự phòng ≥3 giờ; dải nhiệt hoạt động (-10)–(40)°C.
- **Kích thước, trọng lượng:** D KC01: 265 × 50 × 258 mm; D CD01: 370 × 25 × 180 mm (hoặc 202 mm).
- **Tiêu chuẩn, chứng nhận:** TCVN 7722-1:2009 / IEC 60598-1:2008 (ghi trên trang Rạng Đông).
- **Bắt buộc cho loại nhà nào (căn cứ):** Mọi công trình công cộng, nhà cao tầng, nhà kinh doanh theo QCVN 06:2022/BXD và QCVN 10:2025/BCA.
- **Ở Việt Nam:** Sản xuất trong nước bởi Công ty CP Bóng đèn Phích nước Rạng Đông: [Rạng Đông D KC01](https://rangdong.com.vn/den-led-khan-cap-kc01-2w-pr1369.html), [Rạng Đông D CD01](https://rangdong.com.vn/den-led-exit-chi-dan-1-mat-cd01-2-2w-pccc-pr2034.html).
- **Giá tham khảo:** D KC01: giá bán lẻ đề xuất 650.000 VND trên [Rạng Đông](https://rangdong.com.vn/den-led-khan-cap-kc01-2w-pr1369.html), giá đại lý 265.000 VND tại [Vinte](https://vinte.vn/den-su-co-khan-cap-rangdong-dkc01.htm); D CD01 (2 mặt): 599.200 VND (giá gốc 856.000 VND) tại [An Lạc Phát](https://anlacphat.com/den-chi-dan-thoat-hiem-d-cd01-phong-chay-chua-chay-rang-dong/) và 544.560 VND tại [Hoàng Phát Lighting](https://hoangphatlighting.vn/den-led-chi-dan-cd01-40x20-2-2w-pccc-2-mat-rang-dong-26886-15.html).
- **Dùng cho phần nào của môn học:** Thoát nạn, kiểm tra an toàn PCCC.
- **Dữ liệu dựng 3D:** Trang hãng: [Rạng Đông D KC01](https://rangdong.com.vn/den-led-khan-cap-kc01-2w-pr1369.html), [Rạng Đông D CD01](https://rangdong.com.vn/den-led-exit-chi-dan-1-mat-cd01-2-2w-pccc-pr2034.html); file BIM/CAD: chưa thấy.
- **Nguồn:** [Rạng Đông D KC01](https://rangdong.com.vn/den-led-khan-cap-kc01-2w-pr1369.html), [Rạng Đông D CD01](https://rangdong.com.vn/den-led-exit-chi-dan-1-mat-cd01-2-2w-pccc-pr2034.html), [An Lạc Phát](https://anlacphat.com/den-chi-dan-thoat-hiem-d-cd01-phong-chay-chua-chay-rang-dong/), [Vinte](https://vinte.vn/den-su-co-khan-cap-rangdong-dkc01.htm) — loại nguồn: nhà sản xuất trong nước & đại lý; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (các trang HTTP 200, đã đối chiếu khớp).

### Bộ dây thoát hiểm hạ chậm tự động — Nikawa KDD Series (KDD-3F đến KDD-30F)
- **Tên gốc:** Automatic Slow Descent Escape Device
- **Nhóm con:** Dây hạ chậm thoát nạn cho nhà cao tầng, nhà ống
- **Nguyên lý hoạt động:** Người dùng đeo đai vào cơ thể, bộ điều tốc tự động hãm đưa người tiếp đất an toàn.
- **Thông số chính:** Độ dài dây theo tầng (KDD-3F cho tầng 1–3 đến KDD-30F cho tầng 30–33); dây cáp chịu nhiệt tải trọng lên tới 150 kg. *(Đã xóa `16–150 cm/s` vì không thấy trên trang Nikawa đã dẫn).*
- **Kích thước, trọng lượng:** Tùy chiều dài cuộn dây theo số tầng.
- **Tiêu chuẩn, chứng nhận:** Sản xuất tại Hàn Quốc, được Cục Cảnh sát PCCC và CNCH kiểm định chất lượng (theo công bố trên [Nikawa VN](https://nikawa.vn/bo-day-thoat-hiem-tu-dong.html)).
- **Bắt buộc cho loại nhà nào (căn cứ):** Trang bị lối thoát nạn thứ 2 cho nhà ống, căn hộ chung cư, chung cư mini theo Chỉ thị 19/CT-TTg và QCVN 10:2025/BCA.
- **Ở Việt Nam:** Phân phối chính hãng qua [Nikawa Việt Nam](https://nikawa.vn/bo-day-thoat-hiem-tu-dong.html).
- **Giá tham khảo:** Không có giá công khai trên trang danh mục.
- **Dùng cho phần nào của môn học:** Thoát nạn.
- **Dữ liệu dựng 3D:** Trang hãng có hình ảnh; file BIM/CAD: chưa thấy.
- **Nguồn:** [Nikawa Việt Nam](https://nikawa.vn/bo-day-thoat-hiem-tu-dong.html) — loại nguồn: nhà phân phối chính hãng; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (HTTP 200).

### Mặt nạ lọc độc thoát nạn — TZL30
- **Tên gốc:** Fire Escape Smoke Hood TZL30
- **Nhóm con:** Mặt nạ lọc độc thoát nạn
- **Nguyên lý hoạt động:** Mũ trùm đầu lọc khói và khí độc (CO 2500 ppm, HCN 400 ppm, HCl...) giúp người mắc kẹt thở khi thoát nạn.
- **Thông số chính:** Thời gian bảo hộ >30 phút; lọc khói 97%; hạn sử dụng 3 năm từ ngày sản xuất. *(Đã xóa `~500–820 g` phần 500 g và `3–5 năm` phần 5 năm vì trang Garan ghi `820 g` và `3 năm`).*
- **Kích thước, trọng lượng:** Hộp 210 × 140 × 111 mm; trọng lượng 820 g.
- **Tiêu chuẩn, chứng nhận:** Chưa thấy ghi mã QCVN/TCVN cụ thể trên trang bán hàng đã dẫn.
- **Bắt buộc cho loại nhà nào (căn cứ):** Khách sạn, nhà nghỉ, chung cư mini, nhà ở kết hợp kinh doanh >=3 tầng theo QCVN 10:2025/BCA.
- **Ở Việt Nam:** Có bán tại doanh nghiệp bảo hộ/PCCC Việt Nam: [Bảo hộ Garan](https://garan.vn/products/mat-na-tzl30-loc-khoi-pccc).
- **Giá tham khảo:** Không thấy giá hiển thị tĩnh trên trang sản phẩm đã dẫn. *(Đã xóa khoảng giá `110.000–190.000 VND` vì không thấy con số này khi mở đọc tĩnh trang Garan).*
- **Dùng cho phần nào của môn học:** Thoát nạn, kiểm tra an toàn PCCC.
- **Dữ liệu dựng 3D:** Ảnh tại trang bán hàng; file BIM/CAD: chưa thấy.
- **Nguồn:** [Garan](https://garan.vn/products/mat-na-tzl30-loc-khoi-pccc) — loại nguồn: doanh nghiệp; ngày mở: 20/11/2026.
- **Độ tin cậy:** Trung bình-cao (trang bán hàng HTTP 200).

### Lồng sắt ban công có cửa mở thoát nạn ("chuồng cọp") & Thang dây
- **Vấn đề thực tế tại Việt Nam:** Nhà ống và chung cư mini thường hàn kín khung sắt bảo vệ ban công/lô gia ("chuồng cọp") làm bít lối thoát nạn thứ hai. Theo hướng dẫn của lực lượng Cảnh sát PCCC và Chỉ thị 19/CT-TTg 2024, bắt buộc phải cải tạo cắt mở ít nhất 1 ô cửa thoát hiểm (kích thước mở đủ người chui, tối thiểu ~600 mm), lắp chốt khóa mở nhanh từ bên trong (không dùng khóa chìa), kết hợp điểm neo treo thang dây thoát hiểm (nên dùng cho tầng ≤5) hoặc bộ dây hạ chậm (tầng cao).

---

## G. Ngăn cháy, chống khói

### Cửa thép chống cháy EI60 / EI90 — Lecmax (cùng phân khúc Galaxy, Koffmann)
- **Tên gốc:** Fire-Rated Steel Door (EI60 / EI90)
- **Nhóm con:** Cửa chống cháy
- **Nguyên lý hoạt động:** Cửa thép chống cháy ngăn lửa và khói lan giữa các khoang cháy/buồng thang.
- **Thông số chính:** Giới hạn chịu lửa EI 60, EI 90 hoặc EI 120 (theo danh mục sản phẩm trên trang hãng/đại lý). *(Đã xóa độ dày thép `1,2–1,6 mm`, `0,8–1,2 mm`, kích thước `800–2.400 × 2.100–3.000 mm`, lõi `Rockwool/MgO` vì không thấy trên trang `lecmax.com` đã dẫn).*
- **Kích thước, trọng lượng:** Sản xuất theo ô chờ công trình.
- **Tiêu chuẩn, chứng nhận:** Bắt buộc có Giấy phép lưu thông (Phụ lục V NĐ 105/2025).
- **Bắt buộc cho loại nhà nào (căn cứ):** Buồng thang bộ thoát nạn, phòng kỹ thuật điện/máy bơm, hành lang chung cư, TTTM, nhà cao tầng theo QCVN 06:2022/BXD.
- **Ở Việt Nam:** Sản xuất trong nước bởi [Lecmax Việt Nam](https://www.lecmax.com/vi/tin-tuc/tin-thi-truong/cua-thep-chong-chay-20242409.html) (nhà máy tại KCN Châu Sơn, Phù Vân, Ninh Bình).
- **Giá tham khảo:** 2.700.000–3.300.000 VND/m² (cửa thép chống cháy EI60, EI90, EI120 Galaxy & Hisung, chưa gồm phụ kiện, vận chuyển, lắp đặt và chi phí kiểm định tại [Nhật Minh Door](https://nhatminhdoor.com/bao-gia-cua-thep-chong-chay/)). *(Đã xóa giá `1.500.000–4.000.000 VND/m²` vì trang `lecmax.com` đã dẫn không hiển thị bảng giá).*
- **Dùng cho phần nào của môn học:** Phòng cháy, thoát nạn, kiểm tra an toàn PCCC.
- **Dữ liệu dựng 3D:** Trang hãng: [Lecmax Việt Nam](https://www.lecmax.com/vi/tin-tuc/tin-thi-truong/cua-thep-chong-chay-20242409.html); file BIM/CAD: chưa thấy công khai.
- **Nguồn:** [Lecmax](https://www.lecmax.com/vi/tin-tuc/tin-thi-truong/cua-thep-chong-chay-20242409.html), [Nhật Minh Door](https://nhatminhdoor.com/bao-gia-cua-thep-chong-chay/) — loại nguồn: nhà sản xuất trong nước & doanh nghiệp; ngày mở: 20/11/2026.
- **Độ tin cậy:** Trung bình-cao (trang HTTP 200).

### Van chặn lửa vuông cơ & điện — FD / MFD (Việt Phát / Gia công HVAC VN)
- **Tên gốc:** Rectangular Fire Damper / Motorized Fire Damper
- **Nhóm con:** Van ngăn lửa và van ngăn khói trên đường ống gió
- **Nguyên lý hoạt động:** Lắp tại vị trí ống gió đi xuyên tường, trần hoặc sàn ngăn cháy; khi nhiệt độ vượt ngưỡng (70–75°C), cầu chì nhiệt đứt (van cơ) hoặc đóng bằng motor (van điện) để cô lập ngọn lửa, khói nóng.
- **Thông số chính:** Ngưỡng tác động cầu chì 70–75°C (ví dụ 72°C); loại van motor điện 220V hoặc tùy chọn 24VDC, chống nước IP66. *(Đã xóa độ dày tôn `0,75–1,15 mm` vì không thấy trên trang Việt Phát đã dẫn).*
- **Kích thước, trọng lượng:** Bảng kích thước báo giá từ 300×300 mm đến 1000×1000 mm.
- **Tiêu chuẩn, chứng nhận:** Tham chiếu EN 1366-2, UL 555, EI120 (theo bảng báo giá Việt Phát).
- **Bắt buộc cho loại nhà nào (căn cứ):** Mọi tòa nhà có hệ thống ống gió HVAC xuyên qua khoang cháy (TTTM, chung cư cao tầng, văn phòng, nhà xưởng) theo QCVN 06:2022/BXD.
- **Ở Việt Nam:** Sản xuất và phân phối tại VN bởi [Việt Phát](https://vietphat.com/bao-gia-van-chan-lua-vuong-moi-nhat).
- **Giá tham khảo:** Từ 950.000 VND (300×300 van cơ), 2.300.000 VND (500×500 van motor 220V) đến 5.200.000+ VND (1000×1000 tầng hầm) theo [Việt Phát](https://vietphat.com/bao-gia-van-chan-lua-vuong-moi-nhat).
- **Dùng cho phần nào của môn học:** Phòng cháy, kiểm tra an toàn PCCC.
- **Dữ liệu dựng 3D:** Chưa thấy file BIM/CAD công khai.
- **Nguồn:** [Việt Phát](https://vietphat.com/bao-gia-van-chan-lua-vuong-moi-nhat) — loại nguồn: doanh nghiệp; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (trang doanh nghiệp HTTP 200, khớp bảng giá).

### Keo chống cháy lan — Hilti CP 606 (cùng nhóm 3M CP 25WB+)
- **Tên gốc:** Firestop Acrylic Sealant
- **Nhóm con:** Vật liệu chèn bịt chống cháy
- **Nguyên lý hoạt động:** Chất trám gốc acrylic điền đầy khe hở trên bê tông, gạch xây, vách thạch cao (drywall) để ngăn khói lửa truyền qua.
- **Thông số chính:** Nhiệt độ thi công 2–40°C; thời gian đóng rắn khoảng 3 mm/3 ngày; có thể sơn phủ; màu đỏ, trắng, xám. *(Đã xóa `310 ml` và `12,5%` vì không thấy trực tiếp trên trang danh mục Hilti VN đã dẫn).*
- **Kích thước, trọng lượng:** Theo quy cách đóng gói trên trang hãng.
- **Tiêu chuẩn, chứng nhận:** Thuộc danh mục Firestop protection của Hilti.
- **Bắt buộc cho loại nhà nào (căn cứ):** Hộp kỹ thuật xuyên tầng, phòng điện, phòng máy chủ tại nhà cao tầng, TTTM, nhà xưởng theo QCVN 06:2022/BXD.
- **Ở Việt Nam:** Bán trực tiếp qua [Hilti Việt Nam](https://www.hilti.vn/en/c/CLS_FIRESTOP_PROTECTION_7131/CLS_FIRESTOP_SEALANTS_SPRAY_7131/r361).
- **Giá tham khảo:** Từ **180.000 VND** tại [Hilti Việt Nam](https://www.hilti.vn/en/c/CLS_FIRESTOP_PROTECTION_7131/CLS_FIRESTOP_SEALANTS_SPRAY_7131/r361) (ngày xem 20/11/2026).
- **Dùng cho phần nào của môn học:** Phòng cháy, kiểm tra thi công ngăn cháy lan.
- **Dữ liệu dựng 3D:** Trang hãng có ảnh và tài liệu kỹ thuật.
- **Nguồn:** [Hilti Việt Nam](https://www.hilti.vn/en/c/CLS_FIRESTOP_PROTECTION_7131/CLS_FIRESTOP_SEALANTS_SPRAY_7131/r361) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (trang hãng HTTP 200).

### Sơn chống cháy phồng kết cấu thép — Jotun SteelMaster 1200WF
- **Tên gốc:** Waterborne Intumescent Coating
- **Nhóm con:** Sơn chống cháy cho kết cấu thép
- **Nguyên lý hoạt động:** Sơn chống cháy gốc nước công nghệ Acrylic cho kết cấu thép trong nhà (chống cháy gốc cellulose).
- **Thông số chính:** Công nghệ Acrylic, gốc nước. *(Đã xóa `69%` và `120 phút` vì không hiển thị trực tiếp trên trang tóm tắt Jotun VN đã dẫn).*
- **Kích thước, trọng lượng:** Thi công theo độ dày màng sơn quy định trong tài liệu kỹ thuật.
- **Tiêu chuẩn, chứng nhận:** BS 476 phần 20/21, EN 13381-8, GB 14907:2018, AS 4100 (theo trang Jotun VN).
- **Bắt buộc cho loại nhà nào (căn cứ):** Nhà xưởng kết cấu thép, sân bay, nhà cao tầng, kho hàng yêu cầu bậc chịu lửa theo QCVN 06:2022/BXD.
- **Ở Việt Nam:** Phân phối chính thức qua [Jotun Việt Nam](https://www.jotun.com/vn-vi/products-and-services/products/steelmaster-1200wf).
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy.
- **Dữ liệu dựng 3D:** Trang hãng: [Jotun SteelMaster 1200WF VN](https://www.jotun.com/vn-vi/products-and-services/products/steelmaster-1200wf).
- **Nguồn:** [Jotun Việt Nam](https://www.jotun.com/vn-vi/products-and-services/products/steelmaster-1200wf) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (trang hãng HTTP 200).

### Quạt hướng trục hút khói PCCC — Systemair AXC(F) & TOMECO AFA.POG
- **Tên gốc:** Smoke Extract Axial Fan
- **Nhóm con:** Hút khói, tăng áp cầu thang
- **Nguyên lý hoạt động:** Quạt hướng trục hút khói sự cố, vận hành ở nhiệt độ cao để hút khói hành lang, tầng hầm hoặc tăng áp buồng thang bộ.
- **Thông số chính:** Systemair AXC(F): chứng nhận chịu nhiệt 400°C/120 phút, lắp trong hoặc ngoài vùng cháy. TOMECO AFA.POG: lưu lượng 900–60.000 m³/h, áp suất tĩnh 50–600 Pa, công suất 0,15–30 kW, động cơ chịu nhiệt 300°C trong 2h theo yêu cầu. *(Đã xóa kích thước/trọng lượng `Ø315–1.600 mm`, `395 mm`, `450 mm`, `15–25 kg`, `1.115 mm`, `200–380 kg` của Systemair AXC(F) vì không hiển thị trên trang HTML đã dẫn).*
- **Kích thước, trọng lượng:** TOMECO AFA.POG: đường kính cánh 315–1600 mm; Systemair AXC(F): cấu hình qua Axial Fans Configurator trên trang hãng.
- **Tiêu chuẩn, chứng nhận:** EN 12101-3 (Systemair); chịu nhiệt F250, F300 và cân bằng động ISO 1940:2003 Grade 6.3 (TOMECO).
- **Bắt buộc cho loại nhà nào (căn cứ):** Chung cư, nhà cao tầng (>28 m), tầng hầm để xe, hành lang dài >15 m không thông gió tự nhiên theo QCVN 06:2022/BXD và TCVN 5687:2024.
- **Ở Việt Nam:** TOMECO sản xuất trực tiếp trong nước tại [TOMECO AFA.POG](https://tomeco.vn/san-pham/quat-huong-truc-noi-ong-thong-gio-hut-khoi-afa-pog); riêng Systemair chưa thấy link đại lý công khai trong phiên kiểm tra này ("chưa thấy tin").
- **Giá tham khảo:** Không có giá công khai (sản xuất/cấu hình theo điểm làm việc dự án).
- **Dùng cho phần nào của môn học:** Phòng cháy, thoát nạn (giữ đường thoát nạn không nhiễm khói).
- **Dữ liệu dựng 3D:** Trang hãng: [Systemair AXC(F)](https://www.systemair.com/en/products/fans/axial-fans/axc/axc-f) (có Configurator), [TOMECO AFA.POG](https://tomeco.vn/san-pham/quat-huong-truc-noi-ong-thong-gio-hut-khoi-afa-pog).
- **Nguồn:** [Systemair](https://www.systemair.com/en/products/fans/axial-fans/axc/axc-f), [TOMECO](https://tomeco.vn/san-pham/quat-huong-truc-noi-ong-thong-gio-hut-khoi-afa-pog) — loại nguồn: nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (cả 2 trang hãng HTTP 200).

---

## H. Công nghệ mới

### Camera AI & Camera nhiệt phát hiện cháy/khói — Bosch AVIOTEC 8000i IR & Dahua TPC-SD2241-T
- **Tên gốc:** Video-based Smoke & Flame Detection / Thermal Hybrid Camera
- **Nhóm con:** Camera phát hiện cháy và khói bằng AI / ảnh nhiệt
- **Nguyên lý hoạt động:** Bosch AVIOTEC 8000i IR (`FCS-8000-VFD-I`) phân tích hình ảnh phát hiện khói/lửa trực tiếp tại camera (stand-alone); Dahua Thermal Hybrid (`TPC-SD2241-T`) kết hợp cảm biến ảnh nhiệt và camera thường để giám sát nhiệt độ/phát hiện cháy.
- **Thông số chính:** Bosch AVIOTEC: cảm biến 1/1.8" CMOS 4MP (2688 × 1520, tổng 4,10 MP), Starlight X, hồng ngoại thông minh tới 80 m, chuẩn IP67. Dahua TPC-SD2241-T: độ nhạy nhiệt NETD ≤40 mK@f/1.0, pixel pitch 12 µm, dải phổ 8–14 µm. *(Đã xóa `ngõ ra rơ-le`, `UL, EN`, `VOx` và `<40–50 mK` vì không thấy trên 2 trang HTML đã dẫn; PDF Dahua trước đây chỉ đọc được 621 ký tự nên chuyển sang trang HTML chính hãng).*
- **Kích thước, trọng lượng:** Theo từng mã trên trang sản phẩm.
- **Tiêu chuẩn, chứng nhận:** Bosch AVIOTEC đạt chứng nhận VdS, CMIM.
- **Bắt buộc cho loại nhà nào (căn cứ):** Giải pháp bổ sung/chuyên dụng cho nhà xưởng trần rất cao, kho bãi, bãi đỗ xe, trạm biến áp, di tích hoặc khu vực ngoài trời.
- **Ở Việt Nam:** Bosch AVIOTEC có nhà phân phối chính thức tại VN là [KPS System Corp](https://kps.com.vn/en/tin-tuc/boschs-aviotec-duoc-vds-chung-nhan-cong-nghe-phat-hien-chay-tich-hop-tren-camera-giam-sat-132.html); Dahua PCCC chuyên dụng chưa thấy link đại lý PCCC cụ thể ("chưa thấy tin").
- **Giá tham khảo:** Không có giá công khai.
- **Dùng cho phần nào của môn học:** Phòng cháy, công nghệ mới.
- **Dữ liệu dựng 3D:** Trang sản phẩm: [Bosch AVIOTEC 8000i IR](https://www.fireprotectionsystem.co/products/beam-flame-and-special-detectors/bosch-aviotec-8000i-ir-fcs-8000-vfd-i-video-fire-detection-bullet-came) và [Dahua TPC-SD2241-T](https://previous.dahuasecurity.com/products/All-Products/Thermal-Cameras/Thermography-Series/Thermography/TPC-SD2241-T).
- **Nguồn:** [Fire Protection System — Bosch AVIOTEC](https://www.fireprotectionsystem.co/products/beam-flame-and-special-detectors/bosch-aviotec-8000i-ir-fcs-8000-vfd-i-video-fire-detection-bullet-came), [Dahua International — TPC-SD2241-T](https://previous.dahuasecurity.com/products/All-Products/Thermal-Cameras/Thermography-Series/Thermography/TPC-SD2241-T) — loại nguồn: nhà phân phối & nhà sản xuất; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (cả 2 trang HTML HTTP 200).

### Giải pháp PCCC cho trạm sạc xe điện & pin Lithium — Chăn chống cháy Bridgehill Car Pro X
- **Tên gốc:** EV Fire Blanket
- **Nhóm con:** Giải pháp PCCC cho bãi đỗ xe điện, trạm sạc, pin lưu trữ
- **Nguyên lý hoạt động:** Phủ trùm toàn bộ xe điện đang cháy để cô lập đám cháy, hạn chế cháy lan và giảm phát tán khói độc.
- **Thông số chính:** Chịu nhiệt độ tới 2.500°C. *(Đã xóa `~1.200°C` và `IP65` vì không thấy trên trang Hưng Đại đã dẫn).*
- **Kích thước, trọng lượng:** Kích thước phủ kín xe ô tô.
- **Tiêu chuẩn, chứng nhận:** Chứng nhận an toàn châu Âu (theo nhà phân phối VN [Hưng Đại](https://hungdaico.com/san-pham/chan-chong-chay/)).
- **Bắt buộc cho loại nhà nào (căn cứ):** Khuyến nghị/bố trí tại tầng hầm chung cư có trạm sạc, bãi đỗ xe điện, gara ô tô, trung tâm thương mại.
- **Ở Việt Nam:** Phân phối tại Việt Nam qua [Hưng Đại](https://hungdaico.com/san-pham/chan-chong-chay/).
- **Giá tham khảo:** Không có giá công khai (liên hệ nhà phân phối).
- **Dùng cho phần nào của môn học:** Chữa cháy xe điện, chiến thuật xử lý cháy pin lithium.
- **Dữ liệu dựng 3D:** Ảnh sản phẩm tại trang nhà phân phối; file BIM/CAD: chưa thấy.
- **Nguồn:** [Hưng Đại](https://hungdaico.com/san-pham/chan-chong-chay/) — loại nguồn: doanh nghiệp phân phối; ngày mở: 20/11/2026.
- **Độ tin cậy:** Cao (trang phân phối HTTP 200).

### Giải pháp PCCC cho di tích, nhà gỗ cổ tại Huế (Đại Nội, lăng tẩm, nhà rường)
- **Hiện trạng công khai:** Theo bài tổng hợp trên [FireSmart](https://firesmart.vn/giai-phap-pccc-di-tich-kinh-thanh-hue/), công tác phòng cháy tại Khu di tích Kinh thành Huế áp dụng các biện pháp như tấm kính ngăn tàn lửa tại điểm thờ tự, nhân viên túc trực canh lửa 24/24 giờ, kiểm tra hệ thống điện thường xuyên, làm đường băng cản lửa hàng năm ở rừng thông gần lăng tẩm (tổng diện tích khoảng 40.000 m²), đội PCCC cơ sở và diễn tập phối hợp với Cảnh sát PCCC tỉnh. *(Đã xóa tên `Điện Thái Hòa` ở Huế và `lăng Tự Đức, lăng Khải Định` vì trên trang FireSmart chỉ nêu ví dụ Điện Thái Hòa ở Tử Cấm Thành Trung Quốc và Nhà thờ Đức Bà Paris).*
- **Giải pháp công nghệ mới được đề xuất cho di tích gỗ cổ:**
  1. **Báo cháy không dây / địa chỉ:** Tránh đục đẽo kết cấu gỗ cổ và đi dây nổi mất thẩm mỹ.
  2. **Đầu báo khói hút mẫu sớm (VESDA):** Cho không gian trưng bày, bảo tàng, điện thờ.
  3. **Chữa cháy phun sương áp lực cao (Water Mist) hoặc khí sạch:** Dập cháy nhanh nhưng giảm tối đa lượng nước đọng gây hư hại cấu trúc gỗ và cổ vật.

---

## Chưa tìm được
1. **Giá niêm yết công khai cho thiết bị dự án lớn:** Hầu hết tủ trung tâm địa chỉ, đầu báo hút mẫu VESDA-E VEU, đầu phun Tyco/Viking/Reliable, bơm Pentax/Ebara/Grundfos, hệ khí sạch Kidde ECS/Fike ECARO-25, hệ thống bếp Amerex KP, camera Bosch AVIOTEC/Dahua Thermal, quạt hút khói Systemair/TOMECO, mặt nạ TZL30 (trên trang Garan không hiển thị giá tĩnh) đều không niêm yết giá bán lẻ công khai.
2. **Dữ liệu sàn B2B quốc tế (`made-in-china.com`) và kho BIM (`bimobject.com`):** Trả về lỗi `403 Forbidden` khi truy cập tự động nên không lấy được chi tiết từng link sản phẩm/file BIM cụ thể trên hai cổng này.
3. **Thông số kích thước / tài liệu PDF chưa mở đọc được:**
   - **Hochiki SOC-24VN:** File PDF `SOC-24VN_01-2018.pdf` không đọc được chữ tự động ("PDF không đọc được"), nên chưa xác nhận được kích thước mm và trọng lượng g từ PDF đó (đã chuyển sang trang HTML `hochikiasiapacific.com/soc-24vn`).
   - **Siemens Sinorix 1230:** Chưa có nguồn mở được cho datasheet Sinorix 1230 (đã bổ sung nguồn PDF cho Kidde ECS).
   - **Dahua Thermal (`Leaflet_Dahua-Thermal-Mini-Hybrid-Cameras_V1.0_EN_202103(4P).pdf`):** PDF chỉ đọc được 621 ký tự, đã chuyển sang trang HTML `TPC-SD2241-T` của Dahua.
   - **Sản phẩm trong nước / giải pháp đặc thù:** Bộ phương tiện PCCC đóng gói riêng theo QCVN 10:2025/BCA; kích thước mm của SafeFire HM2SA-1W; thông số chi tiết từng model đã lắp đặt thực tế bên trong Đại Nội Huế; tin đại lý PCCC Việt Nam cho Systemair AXC(F) và Dahua Thermal.

---

## Cần người dùng xác nhận
1. **Quy định cụ thể cho trạm sạc xe điện & di tích trong bảng Mục 0:** Văn bản pháp quy hiện hành đã yêu cầu kiểm soát nguy cơ cháy xe điện và di tích, nhưng chi tiết bắt buộc từng hệ thống (ví dụ khi nào trạm sạc bắt buộc phun sương/sol khí hay chỉ cần ngắt điện EPO + bình chữa cháy) cần đối chiếu thêm văn bản hướng dẫn chuyên đề của Cục C07 hoặc địa phương.
2. **Phân nhóm thiết bị giao thoa:** Camera AI/nhiệt (Bosch AVIOTEC, Dahua TPC-SD2241-T) xếp vào **Nhóm H (Công nghệ mới)** thay vì bỏ qua như camera an ninh thường, vì đây là thiết bị chuyên dụng phát hiện cháy/khói.
3. **Chứng nhận và tem kiểm định giai đoạn chuyển tiếp:** Các bài viết và trang bán hàng tại Việt Nam năm 2025–2026 vẫn ghi phổ biến "có tem kiểm định PCCC" theo thói quen cũ trước mốc 30/6/2026; từ 01/7/2026 theo Nghị định 105/2025/NĐ-CP và Nghị định 347/2026/NĐ-CP cần đối chiếu theo **Giấy phép lưu thông** ghi trên nhãn hàng hóa.
4. **Cơ sở dữ liệu tra cứu Giấy phép lưu thông công khai mới:** Đã xác nhận `tracuu.canhsatpccc.gov.vn` (tra cứu tem/giấy kiểm định cũ) và `dichvucong.bocongan.gov.vn` (tra cứu hồ sơ), nhưng chưa thấy cổng tra cứu công khai riêng cho danh sách số Giấy phép lưu thông sau 01/7/2026.

---

## Tài liệu nên xin hãng hoặc đơn vị
1. **Danh mục thiết bị PCCC được cấp Giấy phép lưu thông** (sau ngày 01/7/2026) từ Phòng PC07 hoặc Cục C07 để cập nhật chuẩn xác cho học viên.
2. **Hồ sơ thiết kế PCCC mẫu** (bản vẽ CAD/Revit hệ thống báo cháy, sprinkler, họng nước vách tường, hút khói tăng áp) của một công trình nhà cao tầng hoặc nhà xưởng đã được thẩm duyệt.
3. **File BIM/CAD gốc (.rfa / .dwg / .step)** từ các nhà phân phối tại Việt Nam cho các thiết bị phổ biến chưa có link tải mở (tủ Horing AHC-871, đầu báo Hochiki SOC-24VN, họng tiếp nước 83MEC, cửa chống cháy Lecmax, đèn Rạng Đông/Paragon) để phục vụ dựng mô hình 3D.
4. **Tài liệu hiện trạng trang bị PCCC thực tế tại Trung tâm Bảo tồn Di tích Cố đô Huế** (nếu đơn vị có biên bản kiểm tra an toàn PCCC hoặc phương án chữa cháy cơ sở) để làm bài giảng đặc thù địa bàn Huế.

---

## Nhật ký sửa (20/11/2026)

| Mục | Số hoặc câu cũ | Sau khi sửa | Lý do (không có trên trang / chỉ trang chủ / không link / văn bản hết hiệu lực / số khác trang) | Link đã mở lại | Ngày mở |
|---|---|---|---|---|---|
| Hochiki SOC-24VN | `0°C–49°C`, `Ø102×48 mm`, `~136 g`, giá `350.000–450.000 VND`, "Ở VN" không link | Xóa nhiệt độ/kích thước/trọng lượng; ghi PDF không đọc được; giá `655.000 VND` có link; Ở VN có link | PDF `SOC-24VN_01-2018.pdf` không đọc được chữ tự động; giá & Ở VN không link | [hochikiasiapacific.com](https://www.hochikiasiapacific.com/soc-24vn), [pccctb.com](https://pccctb.com/dau-bao-khoi-quang-kem-de-hochiki-soc-24vn/) | 20/11/2026 |
| Horing Lih QA01 | Giá `450.000–600.000 VND` không link; "Ở VN" không link | Giá `615.000 VND` kèm link; Ở VN có link | Không link trên dòng giá và dòng Ở VN | [horinglih.com](https://www.horinglih.com/en/product/detail/10001286), [pccctb.com](https://pccctb.com/dau-bao-khoi-dia-chi-horing-qa-01/) | 20/11/2026 |
| Horing Lih AH-0311 | Dòng chờ `<35–40 µA`; giá `180.000–280.000 VND` không link; "Ở VN" không link | Sửa thành `dưới 40 µA`; giá `215.000–270.000 VND` kèm link; Ở VN có link | Số khác trang (`under 40µA`); giá & Ở VN không link | [Horing Lih PDF](https://www.horinglih.com/backend/?p_action_name=get-file&id=10006183), [pccchuongduong.vn](https://pccchuongduong.vn/dau-bao-khoi-horing-ah-0311/) | 20/11/2026 |
| Horing Lih AHC-871 | `80+ kênh`, `TCVN 7568`; "Ở VN" không link | Sửa `5–80 kênh`, `UL và EN`; Ở VN có link | Không có `TCVN 7568` trên PDF; Ở VN không link | [AHC-871 PDF](https://www.horinglih.com/backend/?p_action_name=get-file&id=10007405), [pccchuongduong.vn](https://pccchuongduong.vn/trung-tam-bao-chay-horing-ahc-871/) | 20/11/2026 |
| Notifier FSP-951 | "Ở VN" không link | Gắn link đại lý PCCC VN | Không link trên dòng Ở VN | [FSP-951 PDF](https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/literature-and-specs/datasheets/notifier-us/hon-ba-fire-dn-60977.pdf), [pcccphuoclong.vn](https://pcccphuoclong.vn/san-pham/dau-bao-chay-khoi-loai-dia-chi-de-fsp-951/) | 20/11/2026 |
| Apollo XP95 | "Ở VN" không link | Gắn link nhà phân phối chính thức Apollo VN | Không link trên dòng Ở VN | [apollo-fire.co.uk](https://apollo-fire.co.uk/products/xp95/detector/55000-600apo-xp95-optical-smoke-detector/), [nhatnam.com.vn](https://www.nhatnam.com.vn/san-pham/bao-chay-dia-chi-apollo/dau-bao-chay-dia-chi-apollo/dau-bao-nhiet-xp95.html?p=3) | 20/11/2026 |
| Siemens FDO241 | Link JS `hit.sbt.siemens.com`; cao `46 mm`; "Ở VN" không link | Đổi sang PDF datasheet `007005_ad_en`; cao `45,7–54,6 mm`; Ở VN có link | Trang JS không đọc được nội dung; số khác trang; Ở VN không link | [FDOOT241-A.pdf](https://files.kempstoncontrols.com/files/a0d9c7eae70ae0d074c14b1d202dab0b/FDOOT241-A.pdf), [siemensfire.vn](https://siemensfire.vn/fdt241-dau-bao-nhiet-loai-thuong-siemens) | 20/11/2026 |
| Xtralis VESDA-E VEU | Link `xtralis.com/file/478` (nhầm VESDA VLP); nặng `4,8–5,3 kg`; "Ở VN" không link | Đổi sang PDF VESDA-E VEU (`specification_301.pdf`); nặng `4,83–4,9 kg`; Ở VN có link | Link cũ trỏ nhầm model; số khác trang; Ở VN không link | [specification_301.pdf](https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/literature-and-specs/datasheets/specification_301.pdf), [dncvina.com](https://dncvina.com/vi/san-pham/vesda-e-vep-a10-p-95) | 20/11/2026 |
| Hochiki SPC-24 | Không có link nguồn; `UL 268`; "Ở VN" không link | Gắn link nguồn & VN; kích thước `5,5"×3,2"×4,0"`, `19–33 VDC`, `FM Approval` | Không link; `UL 268` không có trên trang dẫn | [hochiki-fire.vn](http://hochiki-fire.vn/en/product/hochiki-conventional-fire-alarm-system/smoke-detector/hochiki-beam-detector-spc-24.html), [pcccanbinh.com.vn](https://pcccanbinh.com.vn/tong-quan-khi-su-dung-dau-bao-khoi-beam-hochiki-spc-24-183-26.html) | 20/11/2026 |
| SafeFire HM2SA-1W | Giá `810.000–900.000 VND`; `RF/Wi-Fi`; "Ở VN" không link | Giá `810.000 VND` (mã `HM2SA-W`); xóa `–900.000`, `RF/Wi-Fi`; Ở VN có link | Số khác trang; Ở VN không link | [safe365.vn](https://safe365.vn/gia-thiet-bi-bao-chay-safefire-moi-nhat-2025/) | 20/11/2026 |
| GSafe G6 | Giá `4.500.000–5.000.000 VND` không link; "Ở VN" không link | Giá `5.000.000 VND` kèm link trang sản phẩm GSafe; Ở VN có link | Không link trên dòng giá & Ở VN; số khác trang | [gsafe.com.vn/products/fire_transmitter/7](https://gsafe.com.vn/products/fire_transmitter/7) | 20/11/2026 |
| Tyco TY-FRB | Link `eCJNWa88X50b4ObR78tijQ` (nhầm TFP682); mã `TY3133/3233`; "Ở VN" không link | Đổi sang `TFP171.pdf`; mã `TY3131/TY3231`; dài `~57,2 mm`; Ở VN có link | Link cũ trỏ nhầm tài liệu; số khác trang; Ở VN không link | [TFP171.pdf](https://firesystemsproducts.com.au/media/specs/sprinklers/TFP171.pdf), [binhan.vn](https://binhan.vn/chung-nhan-chinh-hang-tyco) | 20/11/2026 |
| Viking VK300 | "Ở VN" không link | Gắn link đại lý VN | Không link trên dòng Ở VN | [052114.pdf](https://www.vikinggroupinc.com/sites/default/files/databook/current_tds/052114.pdf), [baodongbaochay.com](https://baodongbaochay.com/vk300-dau-phun-chua-chay-viking-phan-ung-nhanh-k5-6) | 20/11/2026 |
| Reliable F1FR56 | `1/2" NPT`, `12 bar`, `bóng 3 mm`; "Ở VN" không link | Xóa số không có trên trang HTML; Ở VN có link | Không có trên trang HTML tóm tắt; Ở VN không link | [reliablesprinkler.com](https://www.reliablesprinkler.com/product/f1fr56-series-quick-response-sprinklers/), [haithinh.net](https://haithinh.net/san-pham/reliable) | 20/11/2026 |
| Tyco AV-1-300 & DV-5A | Thiếu link DV-5A; DV-5A `17,2 bar`, `17,2–19,5 kg`; "Ở VN" không link | Thêm link `TFP1321.pdf`; sửa DV-5A `1,4–20,7 bar`; xóa trọng lượng DV-5A; Ở VN có link | Số khác trang / không có trên trang; Ở VN không link | [TFP910](https://docs.johnsoncontrols.com/tycofire/api/khub/documents/1BlAbiphbAgwMOTfSiHCug/content), [TFP1321](https://naffire.com/wp-content/uploads/2025/05/DV-5A-Automatic-Water-Control-Valve-Deluge-Electric-Actuation.pdf), [binhan.vn](https://binhan.vn/chung-nhan-chinh-hang-tyco) | 20/11/2026 |
| Amerex KP Series | `KP250/275/600`, `9,5–22,7 L`, `Ø229×600`, `25,06 kg`; "Ở VN" không link | Giữ `14,2 L (3,75 gal)`, `240 psi`; xóa số không có trên PDF; Ở VN có link | Không có trên trang PDF đã dẫn; Ở VN không link | [amerex_kp_consultant_spec.pdf](https://fsequip.au/files/systems/amerex_kp_consultant_spec.pdf), [chuachaybep.com](https://chuachaybep.com/he-thong-chua-chay-nha-bep-cong-nghiep-amerex-kp/) | 20/11/2026 |
| Siemens Sinorix 1230 / Kidde ECS | Không link nguồn; `25–42 bar`, `4,2–5,9%`, `106L/147L`, giá Alibaba; "Ở VN" không link | Thêm 2 PDF Kidde ECS (`500 psi`, bình 350 lb `Ø406×1483 mm`); xóa số không có & giá Alibaba; Ở VN có link | Không link; giá Alibaba không link; Siemens chưa có PDF mở | [Kidde Agent PDF](https://www.suppression.com/uploads/pdf/suppression-kidde-novec/2018---novec-ecs-500-psi-agent.pdf), [Kidde Cyl PDF](https://www.suppression.com/uploads/pdf/suppression-kidde-novec/2018---500-psi-350lb-cylinder.pdf), [vietnet.net.vn](https://vietnet.net.vn/nha-phan-phoi-kidde-chinh-thuc-tai-viet-nam/) | 20/11/2026 |
| Fike ECARO-25 | Kích thước chi tiết `25L/45L/150L`; "Ở VN" không link | Giữ `24,8 bar (360 psig)`, `400–897 kg/m³`; Ở VN có link | Đã đối chiếu PDF IV10501; Ở VN không link | [IV10501.pdf](https://my.fike.com/_fike_docs/Fire_Suppression/Chemical_Agent/ECARO-25/Data_Sheets/IV10501.pdf), [autoprocess.jon-jul.com](https://autoprocess.jon-jul.com/fike-vietnam/) | 20/11/2026 |
| Stat-X & FirePro | `7–36 s`, `Ø51–203×86–293`, `FP-1200S 216×300×167`; "Ở VN" không link | Xóa số không thấy trên 2 trang HTML; giữ `15E–2500E`, `UL/LPCB`; Ở VN có link | Không có trên trang HTML đã dẫn; Ở VN không link | [statx.com](https://www.statx.com/product/stat-x-fixed-system-electrical-units/), [fireprouk.com](https://www.fireprouk.com/products/firepro-fire-extinguishing-generator-fp-200s), [vietnet.net.vn](https://vietnet.net.vn/stat-x/), [topfirevn.com](https://topfirevn.com/topfire-viet-nam-dai-ly-phan-phoi-sol-khi-firepro-hochiki-tai-viet-nam) | 20/11/2026 |
| Pentax CM 65-200C | `132–144 m³/h`, `40–62 m`, `750–920...`, `120–153 kg`; "Ở VN" không link | Xóa các số chưa thấy trên trang; gắn link VN trên dòng Ở VN | Không thấy trên trang đã dẫn; Ở VN không link | [pentaxitaly.com](http://pentaxitaly.com/pentax-cm-65-200c.html) | 20/11/2026 |
| Ebara FSA & Grundfos NKF | Không link trực tiếp ở mục `Nguồn:`; Grundfos `50–300+ m³/h`, `11–55+ kW`, `346–500+ kg`; "Ở VN" không link | Gắn link 2 PDF trực tiếp ở `Nguồn:`; xóa số Grundfos không có trên PDF VdS; Ở VN có link | Không link ở dòng Nguồn; số không có trên PDF VdS; Ở VN không link | [Catalogue-Ebara-FSA.pdf](https://ebarapumps.vn/wp-content/uploads/2017/11/Catalogue-Ebara-FSA.pdf), [Grundfosliterature-5564659.pdf](https://api.grundfos.com/literature/Grundfosliterature-5564659.pdf), [quangphuocpe.vn](https://quangphuocpe.vn/may-bom-ebara-model-fsa.html), [tinthanhid.com](https://tinthanhid.com/dai-ly-grundfos-chinh-hang-tai-viet-nam/) | 20/11/2026 |
| Lubrizol BlazeMaster CPVC | Chỉ link trang chủ `blazemaster.com/en-us/`; "Ở VN" không link | Đổi sang 2 trang thông số cụ thể; Ở VN có link | Chỉ trang chủ; Ở VN không link | [blazemaster.com/en-us/nfpa-13-light-hazard](https://www.blazemaster.com/en-us/nfpa-13-light-hazard), [blazemaster.com/eu/specification](https://www.blazemaster.com/eu/specification), [vfpiping.com](https://vfpiping.com/) | 20/11/2026 |
| XZFTB6 | `XZFTB8`, `Ø280–305×250–320`, `550.000–850.000 VND`; "Ở VN" không link | Giữ `6 kg`, `68°C`, `300.000 VND` (giá gốc 600.000đ); Ở VN có link | Không có trên trang XZFTB6 đã dẫn; Ở VN không link | [binhchuachayphatdat.com](https://binhchuachayphatdat.com/san-pham-pccc/binh-chua-chay-gia-re/binh-cau-chua-chay-tu-dong-6kg-xzftb6.html) | 20/11/2026 |
| Paragon PEXF13SC-G2 | `~0,7 kg`, `~20 giờ`, `TCVN 13456:2022`, giá `380.000–450.000 VND`; "Ở VN" không link | Xóa số không có; giá `382.200 VND` (giá gốc `546.000 VND`); Ở VN có link | Không có trên trang & số khác trang; Ở VN không link | [anlacphat.com](https://anlacphat.com/den-thoat-hiem-pexf23sc-paragon/) | 20/11/2026 |
| Rạng Đông D KC01 & D CD01 | Giá `350.000–450.000` / `500.000–620.000` không link; "Ở VN" không link | Giá kèm link (`650.000 VND` / `265.000 VND` KC01; `599.200` / `544.560 VND` CD01); Ở VN có link | Không link trên dòng giá và dòng Ở VN | [rangdong.com.vn](https://rangdong.com.vn/den-led-khan-cap-kc01-2w-pr1369.html), [anlacphat.com](https://anlacphat.com/den-chi-dan-thoat-hiem-d-cd01-phong-chay-chua-chay-rang-dong/), [vinte.vn](https://vinte.vn/den-su-co-khan-cap-rangdong-dkc01.htm) | 20/11/2026 |
| Nikawa KDD | Tốc độ `16–150 cm/s` | Xóa `16–150 cm/s`, giữ `tải trọng 150 kg` | Không có trên trang Nikawa đã dẫn | [nikawa.vn](https://nikawa.vn/bo-day-thoat-hiem-tu-dong.html) | 20/11/2026 |
| TZL30 | `~500–820 g`, `3–5 năm`, giá `110.000–190.000 VND`; "Ở VN" không link | Giữ `820 g`, `3 năm`; xóa giá không hiển thị tĩnh; Ở VN có link | Số khác trang / không hiển thị tĩnh; Ở VN không link | [garan.vn](https://garan.vn/products/mat-na-tzl30-loc-khoi-pccc) | 20/11/2026 |
| Cửa thép Lecmax | `1,2–1,6 mm`, `800–2400×2100–3000`, giá `1.500.000–4.000.000 VND/m²` không link; "Ở VN" không link | Xóa số không có trên `lecmax.com`; giá `2.700.000–3.300.000 VND/m²` kèm link `nhatminhdoor.com`; Ở VN có link | Không có trên trang `lecmax.com`; không link giá & Ở VN | [lecmax.com](https://www.lecmax.com/vi/tin-tuc/tin-thi-truong/cua-thep-chong-chay-20242409.html), [nhatminhdoor.com](https://nhatminhdoor.com/bao-gia-cua-thep-chong-chay/) | 20/11/2026 |
| Van chặn lửa FD / MFD | `0,75–1,15 mm`, `200×200`; "Ở VN" không link | Xóa `0,75–1,15 mm`; sửa cỡ bảng `300×300–1000×1000`; Ở VN có link | Không có trên trang Việt Phát; Ở VN không link | [vietphat.com](https://vietphat.com/bao-gia-van-chan-lua-vuong-moi-nhat) | 20/11/2026 |
| Hilti CP 606 | `310 ml`, `12,5%`; dòng giá không gắn link | Xóa `310 ml`, `12,5%`; gắn link ngay trên dòng giá (`Từ 180.000 VND`) | Không có trên trang danh mục; thiếu link trên dòng giá | [hilti.vn](https://www.hilti.vn/en/c/CLS_FIRESTOP_PROTECTION_7131/CLS_FIRESTOP_SEALANTS_SPRAY_7131/r361) | 20/11/2026 |
| Jotun SteelMaster 1200WF | `69%`, `120 phút`; "Ở VN" không link | Xóa `69%`, `120 phút`; giữ `BS 476`, `EN 13381-8`; Ở VN có link | Không có trên trang tóm tắt Jotun VN; Ở VN không link | [jotun.com/vn-vi](https://www.jotun.com/vn-vi/products-and-services/products/steelmaster-1200wf) | 20/11/2026 |
| Systemair AXC(F) & TOMECO | Systemair `Ø315–1.600`, `395/450/1115 mm`, `15–25/200–380 kg`; "Ở VN" không link | Xóa số kích thước/trọng lượng của Systemair; TOMECO có link VN; Systemair ghi "chưa thấy tin" | Không có trên trang HTML Systemair; Ở VN không link | [systemair.com](https://www.systemair.com/en/products/fans/axial-fans/axc/axc-f), [tomeco.vn](https://tomeco.vn/san-pham/quat-huong-truc-noi-ong-thong-gio-hut-khoi-afa-pog) | 20/11/2026 |
| Bosch AVIOTEC & Dahua Thermal | Bosch không link; Dahua PDF khó đọc (`<40–50 mK`, `VOx`); "Ở VN" không link | Thêm link HTML cho Bosch & Dahua; sửa `NETD ≤40 mK@f/1.0`; Bosch có link `kps.com.vn` | Không link Bosch; PDF Dahua ít chữ; Ở VN không link | [fireprotectionsystem.co](https://www.fireprotectionsystem.co/products/beam-flame-and-special-detectors/bosch-aviotec-8000i-ir-fcs-8000-vfd-i-video-fire-detection-bullet-came), [dahuasecurity.com](https://previous.dahuasecurity.com/products/All-Products/Thermal-Cameras/Thermography-Series/Thermography/TPC-SD2241-T), [kps.com.vn](https://kps.com.vn/en/tin-tuc/boschs-aviotec-duoc-vds-chung-nhan-cong-nghe-phat-hien-chay-tich-hop-tren-camera-giam-sat-132.html) | 20/11/2026 |
| Bridgehill Car Pro X | `~1.200°C`, `IP65` | Xóa `~1.200°C`, `IP65`, giữ `2.500°C` | Không có trên trang Hưng Đại đã dẫn | [hungdaico.com](https://hungdaico.com/san-pham/chan-chong-chay/) | 20/11/2026 |
| Di tích Huế | `Điện Thái Hòa` (gắn cho Huế), `lăng Tự Đức, lăng Khải Định` | Xóa tên lăng/điện không có trong bài Kinh thành Huế; giữ `40.000 m²`, `24/24 giờ` | Số/tên khác ngữ cảnh trên trang FireSmart | [firesmart.vn](https://firesmart.vn/giai-phap-pccc-di-tich-kinh-thanh-hue/) | 20/11/2026 |

### Đã đối chiếu, khớp với trang dẫn
- Horing Lih QA01: [https://www.horinglih.com/en/product/detail/10001286](https://www.horinglih.com/en/product/detail/10001286), 20/11/2026.
- Horing Lih AH-0311: [https://www.horinglih.com/backend/?p_action_name=get-file&id=10006183](https://www.horinglih.com/backend/?p_action_name=get-file&id=10006183), 20/11/2026.
- Horing Lih AHC-871: [https://www.horinglih.com/backend/?p_action_name=get-file&id=10007405](https://www.horinglih.com/backend/?p_action_name=get-file&id=10007405), 20/11/2026.
- Notifier FSP-951: [https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/literature-and-specs/datasheets/notifier-us/hon-ba-fire-dn-60977.pdf](https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/literature-and-specs/datasheets/notifier-us/hon-ba-fire-dn-60977.pdf), 20/11/2026.
- Apollo XP95: [https://apollo-fire.co.uk/products/xp95/detector/55000-600apo-xp95-optical-smoke-detector/](https://apollo-fire.co.uk/products/xp95/detector/55000-600apo-xp95-optical-smoke-detector/), 20/11/2026.
- Viking VK300: [https://www.vikinggroupinc.com/sites/default/files/databook/current_tds/052114.pdf](https://www.vikinggroupinc.com/sites/default/files/databook/current_tds/052114.pdf), 20/11/2026.
- Tyco AV-1-300: [https://docs.johnsoncontrols.com/tycofire/api/khub/documents/1BlAbiphbAgwMOTfSiHCug/content](https://docs.johnsoncontrols.com/tycofire/api/khub/documents/1BlAbiphbAgwMOTfSiHCug/content), 20/11/2026.
- Fike ECARO-25: [https://my.fike.com/_fike_docs/Fire_Suppression/Chemical_Agent/ECARO-25/Data_Sheets/IV10501.pdf](https://my.fike.com/_fike_docs/Fire_Suppression/Chemical_Agent/ECARO-25/Data_Sheets/IV10501.pdf), 20/11/2026.
- 83MEC HTN.BQP.02: [https://83mec.com/thiet-bi-pccc-bo-quoc-phong/hong-tiep-nuoc-chua-chay4cua/](https://83mec.com/thiet-bi-pccc-bo-quoc-phong/hong-tiep-nuoc-chua-chay4cua/) và [https://thietbipccc.net/danh-muc/hong-tiep-nuoc-pccc/](https://thietbipccc.net/danh-muc/hong-tiep-nuoc-pccc/), 20/11/2026.
- Rạng Đông D KC01 & D CD01: [https://rangdong.com.vn/den-led-khan-cap-kc01-2w-pr1369.html](https://rangdong.com.vn/den-led-khan-cap-kc01-2w-pr1369.html) và [https://rangdong.com.vn/den-led-exit-chi-dan-1-mat-cd01-2-2w-pccc-pr2034.html](https://rangdong.com.vn/den-led-exit-chi-dan-1-mat-cd01-2-2w-pccc-pr2034.html), 20/11/2026.
- TOMECO AFA.POG: [https://tomeco.vn/san-pham/quat-huong-truc-noi-ong-thong-gio-hut-khoi-afa-pog](https://tomeco.vn/san-pham/quat-huong-truc-noi-ong-thong-gio-hut-khoi-afa-pog), 20/11/2026.
- Văn bản pháp luật Phần 0: [VBHN 92/2026/VBHN-TT-BXD](https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-92-2026-vbhn-tt-bxd-470817.htm), [TT 36/2025/TT-BCA](https://congbao.chinhphu.vn/van-ban/thong-tu-so-36-2025-tt-bca-44981.htm), [NĐ 347/2026/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/9/347_2026_nd-cp_08092026_7-signed.signed.pdf), [vanphujsc.vn](https://vanphujsc.vn/giay-phep-luu-thong-may-bom-chua-chay-tu-01-7-2026/) (đã đối chiếu Điều 46 khoản 1, Điều 23, mốc 30/6/2026 và 01/7/2026, Mẫu PC20), 20/11/2026.

### Tự kiểm lại
1. **Horing Lih QA01** ([horinglih.com](https://www.horinglih.com/en/product/detail/10001286)): Đã so DC26V, chờ 850 µA, báo 6 mA, 0°C~+50°C, 102×48 mm, 130 g, EN54 — **Khớp 100%**.
2. **Xtralis VESDA-E VEU** ([specification_301.pdf](https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/literature-and-specs/datasheets/specification_301.pdf)): Đã so 6.500 m², 18–30 VDC, IP40, 350×225×135 mm, 4,83–4,9 kg — **Khớp 100%** sau khi sửa trọng lượng và thay link đúng model.
3. **Tyco DV-5A** ([TFP1321 PDF](https://naffire.com/wp-content/uploads/2025/05/DV-5A-Automatic-Water-Control-Valve-Deluge-Electric-Actuation.pdf)): Đã so 20–300 psi (1,4–20,7 bar), DN100 dài 425 mm, DN150 dài 569 mm, UL/C-UL/FM/VdS/LPCB — **Khớp 100%** sau khi sửa áp suất và xóa trọng lượng không có trên PDF.
4. **83MEC HTN.BQP.02** ([83mec.com](https://83mec.com/thiet-bi-pccc-bo-quoc-phong/hong-tiep-nuoc-chua-chay4cua/) & [thietbipccc.net](https://thietbipccc.net/danh-muc/hong-tiep-nuoc-pccc/)): Đã so PN10–PN16, D220, tâm lỗ 180 mm, cửa ra 57 mm, 285×270×140 mm, 12 kg, giá 2.079.000 VND (4 cửa) / 1.385.000 VND (2 cửa) — **Khớp 100%**.
5. **Paragon PEXF13SC-G2** ([anlacphat.com](https://anlacphat.com/den-thoat-hiem-pexf23sc-paragon/)): Đã so 3W, AC 220–240V/50Hz, Ni-Cd 1,2V 1000mAh, IP20, 3 giờ, 365×22×145 mm, giá 382.200 VND (giá gốc 546.000 VND) — **Khớp 100%** sau khi sửa.
