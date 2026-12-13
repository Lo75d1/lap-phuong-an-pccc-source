# Tổng hợp thông số kỹ thuật tính toán chữa cháy — Vòng 2 (Nhóm I, H, J)

Ngày tổng hợp: **28/11/2026**  
Thư mục kết quả: `D:\AI WORK\web-pccc\nghien-cuu\thong-so-chua-chay\vong2\` *(không chỉnh sửa file vòng 1 ở thư mục cha)*  
Thư mục PDF mới tải: `D:\AI WORK\pccc-tu-lieu\thong-so-chua-chay\vong2\` (**51 file PDF mới**)

---

## 1. Thống kê số dòng theo nhóm (I, H, J)

| Nhóm | Nội dung | Số dòng `thong_so.csv` | Quy chuẩn 1 số/ô | Số công thức `cong_thuc.md` | Bảng tra lớn tách riêng (`bang_*.csv`) |
| :---: | :--- | :---: | :---: | :---: | :--- |
| **I** | Truyền nước / Tiếp nước (ưu tiên) | **133** | 133/133 (100%) | 9 | `bang_I_khoang_cach_bom_tiep_suc_nga.csv` (363 dòng), `bang_I_chieu_cao_hut_nhiet_do_nga.csv` (6 dòng), `bang_I_be_bat_gap_husky.csv` (10 dòng) |
| **H** | Thiết bị CNCH & thí nghiệm phá cửa/cắt xe | **213** | 213/213 (100%) | 1 | — |
| **J** | Phương tiện mới (robot, thang, CAFS, ARFF, drone) | **139** | 139/139 (100%) | 0 | — |
| **Tổng** | **3 nhóm I, H, J** | **485** | **485/485 (100%)** | **10** | **3 bảng tra lớn (379 dòng)** |

- **Tổng số nguồn công khai đã kiểm chứng (`vong2/nguon.csv`):** **63 nguồn** (51 PDF mới tải + 8 PDF sẵn có trong kho `pccc-tu-lieu` + 4 nguồn HTML/API mở trực tiếp).
- **Kiểm tra cấu trúc tự động:** 0 dòng gộp nhiều số vào 1 ô (`Non-single-number gia_tri: 0`); 0 ô thiếu cột bắt buộc (`nhom, model, thong_so, gia_tri, don_vi, url, trang, trich_nguyen_van`).

---

## 2. Thống kê model có số / chưa có số (Nhóm H & Nhóm J)

### Nhóm H — Thiết bị CNCH
- **Có số liệu công khai:** **43 model / nhóm thực nghiệm** (phủ đủ 7 tiểu nhóm trong `trang_bi_toan_quoc_theo_nhom_hang.csv` + thí nghiệm phá cửa/cắt xe):
  - *Cưa xích:* STIHL MS 180, Husqvarna 353, Husqvarna 365, Makita EA3503S
  - *Máy cắt bê tông / kim loại:* STIHL TS 420, STIHL TS 700, STIHL TS 800, Husqvarna K 760 Cut-N-Break, Husqvarna K 770, Husqvarna K 770 Rescue, Husqvarna K 970, Husqvarna K 970 Rescue, Makita EK6101
  - *Banh, cắt, kích thủy lực:* Holmatro CU 5050 i, Holmatro SP 5240, Holmatro SR 20 PC 2 CORE, Resqtec MIDI GXR120 MTO, LUKAS S 120, LUKAS S 700 E, LUKAS SP 310, LUKAS R 420, LUKAS P 650 SG, Weber Rescue V 50 S
  - *Khoan, đục phá:* Bosch GSH 16-28, Bosch GSH 16-30, Makita HR5212C, STIHL BT 45
  - *Quạt thổi, hút khói & động cơ kéo quạt:* Rosenbauer FANERGY V22, Rosenbauer FANERGY E22, RAMFAN EX50Li, Honda GX160, Honda GX200
  - *Máy phát điện & động cơ:* Elemax SH7600EX, Rosenbauer RS 14, Rosenbauer RS 9, Pramac ES8000, Koshin GV-7000S, Honda GX270, Honda GX390
  - *Đệm hơi cứu người:* Vetter SP 16, Vetter SP 25
  - *Thực nghiệm công bố:* Thí nghiệm phá cửa (NIST TN 1661), Thí nghiệm cắt xe cứu người (BMJ *Emergency Medicine Journal* 2014/2015)
- **Chưa có số liệu công khai mở được (13 model):**
  1. `STIHL MS 382`
  2. `STIHL MS 660`
  3. `Weber Rescue RSX 200-107`
  4. `Weber Rescue SP 49`
  5. `Resqtec FX4 / G4S`
  6. `LUKAS SP 333 E`
  7. `Elemax SH11000`
  8. `Endress ESE 304`
  9. `Leader MT260`
  10. `Super Vac` *(chưa ghi mã model cụ thể trong danh mục)*
  11. `Genstar ES5000`
  12. `Senix CSG58-M`
  13. `Dinglee SC357 E2`

### Nhóm J — Phương tiện mới
- **Có số liệu công khai:** **24 model** (phủ đủ 6 phân nhóm):
  - *Robot chữa cháy & xe hỗ trợ:* Magirus AirCore TAF35, Angatec TEC800, NAFFCO NF-RIV
  - *Xe thang / xe nâng / xe cẩu:* Morita MLK4-30, Morita MLL4-30, Morita MLL6-56, Vema 323 TFL, Magirus M32L-AS, Magirus M55L, Everdigm ERL33C, Everdigm ERL33CT, Everdigm ERL53C, Rosenbauer L32A-XS, Klaas K700
  - *Xe CAFS:* Ziegler ZI-CAFS-V900
  - *Xe chữa cháy sân bay (ARFF):* Rosenbauer Panther 6x6, Ziegler Z6
  - *Xe trạm bơm / xe hút khói:* EMPL NP 8000, EMPL NP 10.000, Mitsubishi Fuso Canter TF7.5 *(xe cơ sở)*
  - *UAV / Drone trinh sát & chữa cháy:* DJI Mavic 3, DJI Mavic 3T, DJI Matrice 30T, DJI Matrice 350 RTK
- **Chưa có số liệu công khai mở được (11 mục):**
  1. `Camiva 24m (EPA 24 / EPAS 24)` — không có datasheet PDF công khai trực tiếp từ hãng (đã sáp nhập Iveco-Magirus)
  2. `ENPLUS Xe hút khói (MGV L80E16)` — trang `en3.co.kr` render JS rỗng phía server, không có PDF công khai
  3. `Hino NAFFCORIV-2500` — không có datasheet riêng biến thể RIV-2500 (đã lấy tham chiếu `NAFFCO NF-RIV`)
  4. `Mitsubishi Fuso Canter TF7.5 (cụm quạt hút khói lắp chuyên dùng)` — đã có thông số xe cơ sở, chưa có catalogue cụm quạt
  5. `Real Robotics Inc` — không tìm thấy datasheet kỹ thuật công khai
  6. `ITM (Robot chữa cháy)` — không tìm thấy datasheet thương mại công khai
  7. `3HP (Robot chữa cháy)` — danh mục không ghi đủ tên hãng và mã model
  8. `Isuzu 4JB1` — 4JB1 là mã động cơ diesel, không có mã model thang
  9. `Hino Xe cẩu sức nâng 6.600/2,5m` — không ghi hãng và mã model cần cẩu
  10. Các dòng xe thang không ghi mã model cụ thể trong danh mục (`Iveco`, `Daewoo`, `Gimaex`, `Hyundai Kanglim`, `Renault 32m/45m`, `Duplex`, `Maxim`, `Metz`, `Pierce`, `Saurus`, `Sutphen`, `UD Trucks`)
  11. Các dòng xe trạm bơm / hút khói không ghi mã model cụ thể (`Isuzu`, `Daewoo`, `Steyr`, `Rosenbauer`, `Camiva`, `Fuso`, `Gimaex`, `HC3CA`, `Hino`, `Nissan`)

---

## 3. Nguồn mâu thuẫn & sai khác giữa các chuẩn (⚠️)

1. ⚠️ **Áp suất đầu vào tối thiểu tại họng hút bơm nhận (bơm tiếp sức nối tiếp):** Nga МЧС = `10 m.c.n` (~1,0 bar); Mỹ (San Diego / IFSTA) = `20 psi` (~1,38 bar); Đức (HLFS / FwDV) = `1,5 bar` (~15 m.c.n).
2. ⚠️ **Độ ngập nước tối thiểu trên giỏ hút khi hút sông hồ:** NFPA 1142 Mục 8.5.1 & Alabama Manual = `≥ 2 ft (0,6 m)`; Sandoval County Field Notes = `≥ 18 in (0,46 m)`; bơm thủy lực công suất lớn WF-Z NRW (IdF NRW) yêu cầu độ sâu nước `≥ 0,75 m` (ưu tiên `1,0 m`).
3. ⚠️ **Thời gian triển khai tuyến 2.000 m của WF-Z NRW (AB-HFS):** Mục 3 (tr. 7) ghi dự kiến chung `60 phút`; Phụ lục 4 (tr. 20) ghi tối thiểu `30 phút` trong điều kiện thuận lợi.
4. ⚠️ **Cách tính dự phòng chở nước con thoi:** Nga (SIBPSA) cộng cố định `A = 1 xe` (≤ 4 km) hoặc `A = 2 xe` (> 4 km); Mỹ (NFPA 1142) chiết khấu hệ số hiệu dụng `k = 0,9` cho xe xả trọng lực; Đức (HLFS) làm tròn lên từ tổng chu kỳ gồm thời gian thao tác `t_Rüst = 8 phút`.
5. ⚠️ **Husqvarna K 770 bản 14 inch:** tài liệu châu Âu (Mateco/Husqvarna EU) ghi độ sâu cắt tối đa `125 mm`, khối lượng `10,1 kg`; catalogue Mỹ ghi `5 in (127 mm)`, khối lượng `9,8 kg`.
6. ⚠️ **Honda GX200:** Honda Pocket Guide (tr. 36) ghi công suất thực `4,3 kW (5,8 HP)` tại 3.600 vòng/phút; một số tài liệu cũ ghi `4,1 kW (5,5 HP)`.
7. ⚠️ **Holmatro CU 5050 i / SP 5240 / SR 20 PC 2 CORE:** datasheet chính hãng từ SyncForce dùng hệ Anh–Mỹ (`psi, in, lbf, lb, oz`); đã giữ nguyên số gốc ở cột `gia_tri` và ghi quy đổi SI ở `ghi_chu`.
8. ⚠️ **STIHL TS 420:** tài liệu Úc (KEPCO) ghi khối lượng khô `9,9 kg`; một số tài liệu Mỹ ghi `9,6 kg (21,2 lbs)`.
9. ⚠️ **Magirus M32L-AS (`J_magirus_m32las.pdf`):** đoạn giới thiệu tr. 1 ghi khớp gập đầu thang `4,7 m`, trong khi bảng Concept (tr. 1) và Standard Equipment (tr. 2) ghi `4,9 m`.
10. ⚠️ **Magirus AirCore TAF35:** tài liệu đại lý Vatropromet (tr. 1) có đoạn mô tả chung dòng AirCore ghi `3.500 l/min` (cấu hình S15/M25), nhưng bảng thông số đúng mẫu TAF35 ở tr. 2 và datasheet gốc Magirus (tr. 2) đều ghi thống nhất `0–4.700 l/min` tại 16 bar (`4.000 l/min` tại 13 bar).
11. ⚠️ **Rosenbauer Panther 6x6:** dung tích téc nước thay đổi theo cấu hình đặt hàng sân bay (`11.400–12.000 lít` bản tiêu chuẩn HRET; `12.500 lít` nước + `1.600 lít` bọt trên bản Angloco 2017 đã trích dẫn).

---

## 4. Kết quả tự kiểm 10 dòng ngẫu nhiên (`vong2/thong_so.csv`)

Chọn ngẫu nhiên 10 dòng bằng `merge_and_verify_v2.py` (`random.seed(202611282)`), mở lại trực tiếp URL và đối chiếu đúng số trang trên PDF cục bộ hoặc HTML:

| STT | Dòng CSV | Nhóm | Model | Thông số | Giá trị | HTTP | Kết quả đối chiếu trang nguồn |
| :-: | :-: | :-: | :--- | :--- | :---: | :-: | :--- |
| 1 | 24 | I | Bơm tiếp sức nối tiếp (Đức, vòi B 75 mm) | Tổn thất ma sát mỗi 100 m vòi B tại 1.200 l/min | `2.0 bar/100m` | 200 | **PASS** — `I_de_hessen_loeschwasser.pdf`, đúng tr. 9 (Bảng 2), khớp `2,0` |
| 2 | 66 | I | Bể bạt gấp Husky 3000 gal | Dung tích danh định bể bạt gấp | `3000 US gal` | 200 | **PASS** — HTML `huskyportable.com`, khớp `3,000` |
| 3 | 79 | I | Chở nước con thoi (NFPA 1142) | Hằng số thời gian tăng/giảm tốc mỗi lượt chạy | `0.65 phút` | 200 | **PASS** — `I_usfa_nfpa1142_2.pdf`, đúng tr. 22, khớp `0.65` |
| 4 | 171 | H | STIHL TS 800 | Đường kính lưỡi cắt | `400 mm` | 200 | **PASS** — `H_STIHL_TS700_official.pdf`, đúng tr. 36, khớp `400` |
| 5 | 266 | H | STIHL BT 45 | Dung tích xi-lanh | `27.2 cm³` | 200 | **PASS** — `H_STIHL_BT45.pdf`, đúng tr. 21, khớp `27.2` |
| 6 | 267 | H | STIHL BT 45 | Công suất động cơ | `0.8 kW` | 200 | **PASS** — `H_STIHL_BT45.pdf`, đúng tr. 21, khớp `0.8` |
| 7 | 291 | H | Elemax SH7600EX | Công suất phát định mức | `5.6 kVA` | 200 | **PASS** — `H_Elemax_thienhoaan.pdf`, đúng tr. 1, khớp `5.6` |
| 8 | 299 | H | Rosenbauer RS 14 | Khối lượng vận hành | `144 kg` | 200 | **PASS** — `H_Rosenbauer_RS14.pdf`, đúng tr. 11, khớp `144` |
| 9 | 341 | H | Thí nghiệm cắt xe | Thời gian trung vị hoàn tất cắt phá đưa nạn nhân ra ngoài | `22 phút` | 200 | **PASS** — EuropePMC API (PMID 24005643), khớp `22` |
| 10 | 405 | J | Magirus M55L | Dung tích téc nước | `1000 lít` | 200 | **PASS** — `J_magirus_m55l.pdf`, đúng tr. 22, khớp `1000` |

**Tổng kết tự kiểm:** **10/10 PASS** (100% mở được link HTTP 200 và khớp chính xác con số trên đúng trang đã ghi).

---

## 5. Tài liệu bỏ qua vì nội bộ

- **Số lượng:** **0 tài liệu** (không gặp tài liệu gắn nhãn "Mật", "Lưu hành nội bộ", "Tài liệu nội bộ"; không truy cập `D:\Khuê phương tiện` và `D:\NHẬT ANH`).

---

## 6. Trang bị chặn / lỗi kết nối / yêu cầu đăng nhập (14 URL — đã bỏ qua, không vượt chặn)

| URL | Lý do |
| :--- | :--- |
| `https://www.pial.org/wp-content/uploads/2018/07/RequirementsWaterHaulingCredit.pdf` | HTTP 403 Forbidden |
| `https://www.nwcg.gov/course/ffm/squirt-water/firefighter-math-35-drafting-guidelines` | HTTP 403 Forbidden |
| `https://www.fireengineering.com/firefighting/resource-management-for-high-capacity-water-shuttles/` | HTTP 403 Forbidden |
| `https://www.lincolncountync.gov/DocumentCenter/View/7636` | Connection timed out (25 s) |
| `https://feuerwehr-lernbar.bayern/downloads/` | Yêu cầu đăng nhập tài khoản Feuerwehr-Account |
| `https://www.gamat.si/media/attachment/file/g/a/gamat_ramfan_ex50li.pdf` | HTTP 403 Forbidden |
| `https://www.outilonline.com/catalog/bosch/notice_GSH16-28_GSH16-30_Bosch.pdf` | HTTP 403 Forbidden |
| `https://www.ptrescue.com.au/wp-content/uploads/2023/11/LUKAS-Hydraulic-Spreaders.pdf` | ConnectTimeoutError (20 s) |
| `http://www.elemax.jp/pdf/Elemax_General2014.pdf` | ConnectTimeoutError (12 s) |
| `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=24005643,24743587` | NCBI Access Denied — thay bằng EuropePMC REST API công khai |
| `https://link.springer.com/content/pdf/10.1186/s13049-024-01312-z.pdf` | Trang kiểm tra trình duyệt (anti-bot) |
| `https://www.gkv.dk/wp-content/uploads/Ziegler-CAFS-AFT-01-400L.pdf` | HTTP 454 (chặn bot/WAF) |
| `https://www.en3.co.kr/en/spcview?no=39&part_no=1&start=1` | HTML rỗng/JS-only (795 bytes) |
| `https://www.bluemont.com.au/` | RemoteDisconnected khi tải qua `requests` |
