// Module Hướng dẫn sử dụng (Video MP4 30fps, 7 nhóm — 18 bài) + Kho tài liệu tra cứu PCCC (0426l)
// Tách hoàn toàn khỏi app.js. Không đụng lap_phuong_an_v3 khi lưu trạng thái bài đã xem.
(function (global) {
  global.AppModules = global.AppModules || {};

  const VER = "0426m";
  const KHOA_DA_XEM = "pccc_bai_da_xem_v1";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  const NHOM_HD = [
    { id: "vung", ten: "1. Phương án & vùng" },
    { id: "ht", ten: "2. Hiện trường" },
    { id: "cs", ten: "3. LL cơ sở" },
    { id: "cd", ten: "4. LL chiến đấu" },
    { id: "dt", ten: "5. Diễn tập" },
    { id: "xuat", ten: "6. Xuất & cài đặt" },
    { id: "ai", ten: "7. Trợ lý AI" }
  ];

  const BAI_HOC = [
    {
      so: 1, nhom: "vung",
      ten: "Đặt tên, tìm địa chỉ & khoanh vùng",
      tom: "Khởi tạo khung vàng và làm nét ảnh nền",
      tu_khoa: "đặt tên tìm địa chỉ khoanh vùng khung vàng làm nét ảnh vệ tinh cắt vùng",
      video: "huong_dan/bai_01.mp4", poster: "huong_dan/bai_01_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Gõ địa chỉ cơ sở vào ô tìm kiếm ở màn mở đầu rồi chọn gợi ý / nhấn Enter (hoặc bấm logo app → Tìm địa chỉ).",
        "Ở bảng trái Bước 1 (hoặc bấm logo app → ✂ Sửa vùng bản đồ…), bấm nút ✂ Chọn khung cắt vùng rồi kéo khung vàng ôm trọn cơ sở và trục đường xe tiếp cận.",
        "Bấm ✓ Xác nhận cắt vùng để ứng dụng quét nhà, đường giao thông và mặt nước.",
        "Cần tăng nét ảnh vùng cắt thì vào lại logo app → ✂ Sửa vùng bản đồ… → ✨ Làm nét ảnh 2× / AI; gõ tên phương án ngay trong menu logo app."
      ],
      meo: "Khung vàng là vùng chuẩn dùng chung cho cả xuất Sơ đồ bố trí lực lượng, phương tiện và xuất Video toàn cảnh."
    },
    {
      so: 2, nhom: "vung",
      ten: "Lưu, mở, làm mới · Hoàn tác & Xóa món",
      tom: "Quản lý hồ sơ JSON và thanh công cụ sửa nhanh",
      tu_khoa: "lưu mở làm mới json hoàn tác làm lại ctrl+z ctrl+y xóa món chọn vùng",
      video: "huong_dan/bai_02.mp4", poster: "huong_dan/bai_02_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Bấm logo app góc trên trái để mở menu Tệp: Lưu phương án (.json), Mở phương án hoặc Làm phương án mới.",
        "Trên thanh công cụ cột trái: bấm mũi tên Hoàn tác (Ctrl+Z) hoặc Làm lại (Ctrl+Y) khi thao tác nhầm.",
        "Dùng công cụ Chọn hoặc Kéo chọn vùng để bôi nhiều đối tượng, rồi bấm nút Thùng rác (Del) để xóa."
      ],
      meo: "Mọi chỉnh sửa đều tự lưu tạm trên máy; nên xuất thêm file .json để lưu hồ sơ lâu dài."
    },
    {
      so: 3, nhom: "ht",
      ten: "Đám cháy, thêm điểm cháy & Cháy vùng",
      tom: "Đặt đám cháy điểm, chọn chất cháy và khoanh cháy rừng",
      tu_khoa: "đám cháy chất cháy rắn lỏng khí điện thêm điểm cháy cháy vùng cháy rừng bãi rộng",
      video: "huong_dan/bai_03.mp4", poster: "huong_dan/bai_03_poster.jpg",
      demo: "chay_rung", xem: false,
      buoc: [
        "Chọn mục Hiện trường → kéo thả Đám cháy ra bản đồ, sau đó chọn loại chất cháy (rắn, lỏng, khí, điện).",
        "Muốn mô phỏng cháy nhiều điểm: kéo thả thêm Đám cháy thứ 2, thứ 3 vào vị trí khác.",
        "Với cháy rừng hoặc bãi rộng: chọn Cháy vùng, bấm từng đỉnh bao quanh vùng cháy rồi nhấn Enter để khép kín."
      ],
      meo: "Cháy xăng dầu (lỏng) cần lăng phun bọt; nước thường sẽ không khống chế được."
    },
    {
      so: 4, nhom: "ht",
      ten: "Nạn nhân trên cạn & Nạn nhân đuối nước",
      tom: "Bố trí người bị nạn và chọn phương án cứu hộ",
      tu_khoa: "nạn nhân trên cạn dìu cõng khiêng cáng đệm hơi đuối nước sào phao xuồng bơi cứu",
      video: "huong_dan/bai_04.mp4", poster: "huong_dan/bai_04_poster.jpg",
      demo: "duoi_nuoc", xem: false,
      buoc: [
        "Kéo thả Nạn nhân (trên cạn) vào vị trí mắc kẹt rồi chọn 1 trong 4 cách đưa ra: Khiêng, Cõng, Dìu hoặc Cáng.",
        "Với tình huống sông/hồ: kéo thả Nạn nhân đuối nước lên mặt nước.",
        "Chọn cách cứu theo thứ tự an toàn: Với sào → Ném phao → Xuồng/Ca nô → Bơi cứu."
      ],
      meo: "Bấm vào nạn nhân trên bản đồ để đổi lại tình trạng hoặc gán cho xe/xuồng phụ trách."
    },
    {
      so: 5, nhom: "ht",
      ten: "Vật cản & Cầu dao điện / Van gas",
      tom: "Đặt chướng ngại vật và điểm cần cắt nguồn trước khi phun",
      tu_khoa: "vật cản xe lật cửa cuốn sập đổ cầu dao điện van gas cắt nguồn",
      video: "huong_dan/bai_05.mp4", poster: "huong_dan/bai_05_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Trong mục Hiện trường, rê chuột vào ô Vật cản để chọn loại (xe lật, cửa cuốn, cây đổ, sập đổ…) rồi kéo thả ra bản đồ.",
        "Rê vào ô Cầu dao / gas để chọn tủ điện hoặc van gas và đặt đúng vị trí ngắt nguồn.",
        "Khi có đám cháy điện hoặc khí gas, lực lượng sẽ tự động cử người tới cắt nguồn trước khi phun nước."
      ],
      meo: "Đặt vật cản đúng lối hẹp giúp phần mềm tính chính xác việc xe phải dừng xa và rải thêm vòi."
    },
    {
      so: 6, nhom: "ht",
      ten: "Đường đi, tường rào, cổng, hướng vào & trụ nước",
      tom: "Hoàn thiện hạ tầng lối vào và trụ nước chữa cháy",
      tu_khoa: "vẽ đường đi tường rào cổng vào hướng xe vào điểm xuất phát trụ nước hạ tầng",
      video: "huong_dan/bai_06.mp4", poster: "huong_dan/bai_06_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Mở mục Hạ tầng ở cột trái: chọn Tường rào, bấm các điểm góc rồi nhấn Enter để vẽ hàng rào.",
        "Kéo thả Cổng vào đặt lên tường rào để xe và đường vòi đi qua được (bấm cổng để chỉnh bề rộng).",
        "Kéo thả Hướng xe vào ở đầu đường tiếp cận và đặt Trụ nước gần trục giao thông.",
        "Nếu bản đồ thiếu hẻm nội bộ, dùng Vẽ đường đi chấm các điểm rồi nhấn Enter."
      ],
      meo: "Xe chữa cháy đỗ trong bán kính ≤ 60 m quanh trụ nước có thể nối vòi A lấy nước liên tục."
    },
    {
      so: 7, nhom: "ht",
      ten: "Mặt nước, dải ngăn cháy & Thuyền neo cháy",
      tom: "Vẽ ao hồ sông, đường băng cản lửa và tình huống cháy thuyền",
      tu_khoa: "mặt nước ao hồ sông sửa mép dải ngăn cháy băng trắng phun ẩm thuyền neo cháy chiếc này",
      video: "huong_dan/bai_07.mp4", poster: "huong_dan/bai_07_poster.jpg",
      demo: "chay_rung", xem: false,
      buoc: [
        "Trong mục Hạ tầng, bấm ô Mặt nước rồi chấm các điểm khoanh vùng ao/hồ/sông, nhấn Enter để xong; bấm vào mép để kéo sửa.",
        "Bấm ô Dải ngăn cháy rồi chấm các điểm tạo tuyến đường băng trắng hoặc phun ẩm chặn hướng cháy lan, nhấn Enter để xong.",
        "Đặt điểm hút Ao / Hồ / Sông sát bờ (≤ 8 m) cho xe hoặc máy bơm hút nước.",
        "Ở mục Hiện trường, kéo thả Thuyền / ghe lên mặt nước, bấm mở thẻ và chọn Cháy chiếc này để tạo cháy thuyền."
      ],
      meo: "Đường băng chưa có sẵn sẽ khiến kíp chiến sĩ phát dọn xong rồi mới phun nước dập lửa."
    },
    {
      so: 8, nhom: "cs",
      ten: "PCCC cơ sở, họng vách tường & bình chữa cháy",
      tom: "Bố trí lực lượng và phương tiện xử lý ban đầu tại cơ sở",
      tu_khoa: "ll cơ sở pccc cơ sở họng vách tường tủ vòi bình bột bình co2 tại chỗ",
      video: "huong_dan/bai_08.mp4", poster: "huong_dan/bai_08_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Chọn mục LL cơ sở ở cột trái.",
        "Kéo thả PCCC cơ sở vào khu vực trực của cơ sở để xử lý ban đầu trước khi xe chuyên nghiệp tới.",
        "Đặt Họng vách tường (tủ vòi D50), Bình bột hoặc Bình CO2 gần khu vực có nguy cơ cháy."
      ],
      meo: "Lực lượng cơ sở có bình bột/CO2 có thể khống chế đám cháy mới phát sinh ngay những phút đầu."
    },
    {
      so: 9, nhom: "cs",
      ten: "Bơm khiêng tay, bơm nổi (3 chế độ), kho & dụng cụ",
      tom: "Trang bị máy bơm cơ động, kho tập kết và 7 dụng cụ tại chỗ",
      tu_khoa: "bơm khiêng tay tohatsu máy bơm nổi 3 chế độ kho trang bị thang ba đèn cáng dây cọc kìm cắt cưa xích",
      video: "huong_dan/bai_09.mp4", poster: "huong_dan/bai_09_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Trong LL cơ sở, kéo thả Bơm khiêng tay (Tohatsu VC72AS) hoặc Máy bơm nổi đặt sát bờ nước.",
        "Bấm vào Máy bơm nổi trên bản đồ để chọn 1 trong 3 chế độ (phun trực tiếp, tiếp nước xe, cấp tuyến).",
        "Kéo thả Kho trang bị để tạo bãi tập kết và đặt các dụng cụ lẻ: thang ba, đèn chiếu sáng, cáng, dây, cọc cảnh giới, kìm cắt, cưa xích."
      ],
      meo: "Cuộn bảng LL cơ sở xuống dưới để thấy đủ cả 7 dụng cụ tại chỗ."
    },
    {
      so: 10, nhom: "cd",
      ten: "Thêm xe, đổi loại xe, điểm xuất phát & thứ tự vào",
      tom: "Điều động xe chữa cháy và sắp xếp thứ tự tiếp cận",
      tu_khoa: "ll chiến đấu thêm xe đổi loại xe điểm xuất phát thứ tự xe vào fvr nqr",
      video: "huong_dan/bai_10.mp4", poster: "huong_dan/bai_10_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Chọn mục LL chiến đấu ở cột trái, rê vào nhóm Xe chữa cháy để chọn đúng mẫu xe rồi kéo thả lên đường.",
        "Thả thêm xe thứ 2, thứ 3; cuộn xuống mục Thứ tự xe vào và bấm nút ↑ / ↓ để đổi thứ tự đến hiện trường.",
        "Bấm vào tên xe trong danh sách (hoặc bấm đúp xe trên bản đồ) để mở thẻ đổi mẫu xe, giờ đến và điểm xuất phát."
      ],
      meo: "Xe mới thả sẽ ở trạng thái chờ lệnh và chỉ bung đội hình sau khi bạn giao việc."
    },
    {
      so: 11, nhom: "cd",
      ten: "Giao việc, bỏ việc & bật mặt nạ cách ly SCBA",
      tom: "Phân công mục tiêu cho xe và trang bị bình thở vào vùng khói",
      tu_khoa: "giao việc bỏ việc menu tròn mặt nạ cách ly scba bình thở vào lửa",
      video: "huong_dan/bai_11.mp4", poster: "huong_dan/bai_11_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Mở thẻ Xe chữa cháy → bấm ô Triển khai công việc rồi bấm mục tiêu trực tiếp trên bản đồ.",
        "Bấm vào đám cháy hoặc nạn nhân cần xử lý; trong hộp chọn đội hình, tích chọn Đeo mặt nạ cách ly SCBA nếu có khói độc.",
        "Chỉ kíp chiến sĩ trực tiếp áp sát lửa/vào vùng khói mới đeo bình thở SCBA (lái xe, trực vòi không đeo).",
        "Muốn phân công lại, bấm dấu ✕ cạnh từng việc trong thẻ xe hoặc nút Bỏ hết việc đã giao."
      ],
      meo: "Mặc định SCBA đang tắt; bạn có thể bật/tắt nhanh ngay trên thẻ xe bất cứ lúc nào."
    },
    {
      so: 12, nhom: "cd",
      ten: "Đội hình vòi, kéo khớp nối chỉnh tuyến & lăng giá",
      tom: "Đổi đội hình 2 lăng B, 1 lăng A, lăng giá và chỉnh vị trí lăng",
      tu_khoa: "đội hình vòi ba chạc chạc ba kéo khớp nối chỉnh tuyến nhánh lăng a lăng b lăng giá phun bọt",
      video: "huong_dan/bai_12.mp4", poster: "huong_dan/bai_12_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Mở thẻ Xe chữa cháy → chọn nhanh đội hình (2 lăng B chạc ba, 1 lăng A, 2 lăng A, Lăng giá nóc xe, Phun bọt…).",
        "Trên bản đồ, kéo trực tiếp chốt Ba chạc hoặc Đầu lăng tới vị trí góc phun thuận lợi.",
        "Phần mềm tự tính lại chiều dài vòi, số cuộn 20 m, tổn thất áp và lưu lượng phun tức thì."
      ],
      meo: "Kéo đầu lăng ra sát mép vùng cháy để tia nước phun trúng mục tiêu mà chiến sĩ vẫn an toàn."
    },
    {
      so: 13, nhom: "cd",
      ten: "Lấy nước trụ / ao hồ, xe bồn tiếp nước & Xe thang",
      tom: "Bảo đảm cấp nước liên tục và bố trí xe thang cứu chữa tầng cao",
      tu_khoa: "lấy nước trụ nước ao hồ xe bồn xe chở nước tiếp nước xe thang tầng cao",
      video: "huong_dan/bai_13.mp4", poster: "huong_dan/bai_13_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Đặt Trụ nước (≤ 60 m) hoặc điểm hút Ao/Hồ (≤ 8 m) gần xe chữa cháy.",
        "Mở thẻ Xe chữa cháy → mục Nguồn nước → bấm chọn Trụ nước / Ao hồ để nối vòi tiếp nước liên tục.",
        "Khi xa nguồn nước, thả thêm Xe chở nước (xe bồn) để tiếp nước cho xe chính.",
        "Với nhà cao tầng, kéo thả Xe thang từ mục LL chiến đấu rồi giao việc phun cao hoặc cứu nạn trên cao."
      ],
      meo: "Nếu thẻ xe báo hết téc trước mốc khống chế, hãy nối thêm trụ nước hoặc điều xe chở nước."
    },
    {
      so: 14, nhom: "cd",
      ten: "Xuồng cứu nạn (điều động kíp, vòi nổi) & Xe 115 / phối hợp",
      tom: "Triển khai xuồng trên sông hồ và lực lượng phối hợp hiện trường",
      tu_khoa: "xuồng cứu nạn tại chỗ kéo đến điều động kíp lên xuồng vòi nổi xe 115 y tế csgt điện lực phối hợp",
      video: "huong_dan/bai_14.mp4", poster: "huong_dan/bai_14_poster.jpg",
      demo: "duoi_nuoc", xem: false,
      buoc: [
        "Trong LL chiến đấu → nhóm Đơn vị chiến đấu dưới nước, kéo thả Xuồng cứu nạn (tại chỗ hoặc xe kéo đến) ra mặt nước.",
        "Mở thẻ Xuồng → chọn Điều động chiến sĩ từ xe trên bờ lên xuồng (bắt buộc để xuồng có kíp vận hành).",
        "Khi chữa cháy thuyền trên sông, có thể rải Vòi nổi từ bờ ra xuồng hoặc đặt bơm chữa cháy trên xuồng.",
        "Rê vào ô Phối hợp để thả thêm Xe cứu thương 115, CSGT, Điện lực hỗ trợ hiện trường."
      ],
      meo: "Nếu quên điều động chiến sĩ lên xuồng, app sẽ nhắc ngay trong bảng cảnh báo trước khi diễn tập."
    },
    {
      so: 15, nhom: "dt",
      ten: "Diễn tập — Phát/dừng, tua & chỉnh mốc kiểu CapCut",
      tom: "Điều khiển thời gian diễn tập và kéo sửa lịch triển khai trực tiếp",
      tu_khoa: "diễn tập bắt đầu dừng tua thời gian tốc độ capcut dải thời gian chế độ chạy 60 phút",
      video: "huong_dan/bai_15.mp4", poster: "huong_dan/bai_15_poster.jpg",
      demo: "nha_dan", xem: true,
      buoc: [
        "Bấm nút Bắt đầu (góc trên phải) để vào chế độ xem diễn tập.",
        "Dùng nút Phát / Dừng (phím Space), chọn tốc độ (1× đến 30×) hoặc kéo thanh trượt thời gian để tua.",
        "Bấm nút Dải thời gian (CapCut) ở góc dưới phải: kéo ngang thanh xe để đổi giờ tới, kéo mép phải thanh 'triển khai đội hình' để chỉnh thời lượng.",
        "Bấm nút Chế độ chạy để chuyển giữa 'Chạy hết diễn biến' và 'Chạy tới 60:00'."
      ],
      meo: "Chỉnh mốc trên dải CapCut sẽ tự động cập nhật lại giờ có nước và mốc khống chế đám cháy."
    },
    {
      so: 16, nhom: "dt",
      ten: "Ẩn người, Thoại (hô 1 lần), Biểu đồ nước & cảnh báo",
      tom: "Theo dõi lời thoại gọn gàng, lưu lượng nước và cảnh báo thiếu lực lượng",
      tu_khoa: "ẩn hiện người thoại lời thoại hô 1 lần biểu đồ nước lưu lượng cảnh báo thiếu người thiếu nước",
      video: "huong_dan/bai_16.mp4", poster: "huong_dan/bai_16_poster.jpg",
      demo: "nha_dan", xem: true,
      buoc: [
        "Ở thanh đáy Bước 4, bấm nút Biểu đồ nước để xem đường nước cần (đỏ) so với nước phun (xanh); bấm thẳng lên biểu đồ để tua tới phút đó.",
        "Bấm nút Thoại để bật/tắt bong bóng khẩu lệnh — mỗi chiến sĩ hô đúng 1 lần khi vào nhiệm vụ, không lặp rối mắt.",
        "Bấm nút Ẩn/hiện người khi muốn quan sát rõ đường vòi và vùng cháy lan.",
        "Nếu trước khi diễn tập hiện hộp Cảnh báo thiếu người / thiếu nước, bấm vào từng dòng để quay lại sửa đúng chỗ."
      ],
      meo: "Đường xanh vượt lên trên đường đỏ trên biểu đồ chính là mốc khống chế đám cháy."
    },
    {
      so: 17, nhom: "xuat",
      ten: "Xuất sơ đồ bố trí lực lượng, phương tiện, Xuất video khung vàng · Cài đặt & lớp",
      tom: "Xuất hồ sơ đúng Nghị định 105/2025, quay video và chỉnh thông số",
      tu_khoa: "xuất sơ đồ pc08 nghị định 105/2025 xuất video khung vàng cắt cận bám xe cài đặt thông số 2d lớp bản đồ",
      video: "huong_dan/bai_17.mp4", poster: "huong_dan/bai_17_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Bấm nút Xuất (cột phải) → chọn Xuất sơ đồ bố trí lực lượng, phương tiện (chữa cháy, cứu nạn, cứu hộ — theo NĐ 105/2025) để căn viền và Xuất PDF, Tải PNG hoặc In.",
        "Chọn Xuất video diễn tập để ghi video 1 bấm với 3 góc quay: Toàn cảnh khung vàng, Cắt cận 16:9 hoặc Bám theo 1 xe.",
        "Bấm nút Cài đặt (góc dưới trái) để chỉnh tốc độ triển khai, áp lực bơm, lưu lượng lăng kèm 4 sơ đồ SVG tự cập nhật.",
        "Dùng cụm Lớp bản đồ ở cột phải để bật/tắt ảnh vệ tinh, nhà, đường, vòng tầm phun ở chế độ 2D."
      ],
      meo: "Mọi thay đổi trong Cài đặt có thể bấm Khôi phục mặc định bất cứ lúc nào."
    },
    {
      so: 18, nhom: "ai",
      ten: "Trợ lý AI — Lệnh offline, dán JSON & bật cổng MCP",
      tom: "Ra lệnh tiếng Việt trực tiếp hoặc nối Claude / Codex qua MCP",
      tu_khoa: "trợ lý ai lệnh tiếng việt offline dán json chép mẫu lệnh cổng mcp claude codex cai-mcp.ps1",
      video: "huong_dan/bai_18.mp4", poster: "huong_dan/bai_18_poster.jpg",
      demo: "nha_dan", xem: false,
      buoc: [
        "Bấm nút Trợ lý (cột trái): gõ thẳng lệnh tiếng Việt chạy offline như 'bật SCBA xe 1', 'đổi đội hình xe 1 sang 1 lăng A', 'thêm trụ nước'.",
        "Cách 2 (hỏi AI trên web): sang tab Dán JSON → bấm Chép mẫu lệnh cho AI → dán sang ChatGPT/Claude/Gemini → dán khối JSON trả về và bấm Áp dụng.",
        "Cách 3 (nối MCP tự động): chạy tệp mcp\\cai-mcp.ps1 (chuột phải → Run with PowerShell), sau đó mở tab Cổng MCP và tích bật Cầu nối MCP.",
        "Thấy chấm xanh 'Đã nối MCP' là có thể nhắn trực tiếp bên Claude / Codex để AI tự đọc và chỉnh sửa bản đồ (sai thì nhấn Ctrl+Z)."
      ],
      meo: "Xem thêm hướng dẫn đầy đủ và bảng gỡ rối tại file HUONG-DAN-NOI-AI.md trong thư mục app."
    }
  ];

  // Gợi ý tại chỗ cho người mới — chỉ bật 1 lần ngay cạnh nút người dùng vừa chạm lần đầu
  const HINTS_TAI_CHO = [
    { sel: '[data-mon="chay"]', tieu: "Đặt đám cháy", mo: "Kéo thả thẻ này thẳng ra bản đồ (hoặc bấm rồi chấm lên điểm cháy). Sau khi đặt, bấm vào đám cháy để đổi loại chất cháy.", bai: 2 },
    { sel: '[data-mon="chay_vung"]', tieu: "Vẽ vùng cháy rừng / bãi rộng", mo: "Bấm liên tiếp nhiều điểm bao quanh vùng cháy, sau đó bấm Hoàn thành (Enter).", bai: 2 },
    { sel: '[data-mon="nan_nhan_nuoc"]', tieu: "Đặt nạn nhân đuối nước", mo: "Thả lên khu vực sông/hồ rồi chọn cách cứu theo thứ tự an toàn (Với sào → Ném phao → Xuồng/Ca nô → Bơi cứu).", bai: 3 },
    { sel: '[data-mon="duong_bang"]', tieu: "Vẽ dải ngăn cháy", mo: "Bấm các điểm tạo tuyến đường băng trắng / phun ẩm chặn hướng lửa lan, xong bấm Enter.", bai: 6 },
    { sel: '[data-mon="rao"]', tieu: "Vẽ tường rào", mo: "Bấm từng góc tường rào rồi bấm Enter. Nhớ đặt thêm Cổng vào để xe và vòi đi qua được.", bai: 5 },
    { sel: '[data-mon="xe"]', tieu: "Đặt xe chữa cháy", mo: "Kéo thả xe lên mặt đường rồi giao việc để xe bung đội hình. Bấm vào xe để bật SCBA hoặc đổi đội hình.", bai: 9 },
    { sel: '#nut-capcut', tieu: "Chỉnh mốc thời gian kiểu CapCut", mo: "Kéo giữa thanh màu của Xe để đổi giờ xe tới; kéo mép phải thanh 'triển khai đội hình' để chỉnh nhanh/chậm trực tiếp.", bai: 14 }
  ];

  const TOUR_STEPS = [
    { sel: "#nut-tep", tieu: "Bước 1/6 · Menu Phương án (Logo app)", mo: "Nơi đặt tên phương án, tìm địa chỉ nhanh, sửa lại khung vàng bản đồ, lưu hoặc mở file phương án (.json)." },
    { sel: "#buoc", tieu: "Bước 2/6 · Menu công cụ bên trái", mo: "Chứa 4 nhóm chính theo đúng trình tự làm việc: Hạ tầng → Hiện trường → LL cơ sở → LL chiến đấu." },
    { sel: "#ben", tieu: "Bước 3/6 · Bảng chọn đối tượng", mo: "Chọn đám cháy, nạn nhân, xe chữa cháy, tường rào, trụ nước... rồi bấm hoặc kéo thả trực tiếp ra bản đồ." },
    { sel: "#cot-phai", tieu: "Bước 4/6 · Menu điều khiển bên phải", mo: "Bấm Bắt đầu để chạy mô phỏng diễn tập, bấm Xuất để xuất sơ đồ bố trí lực lượng hoặc Video, và bật/tắt lớp bản đồ." },
    { sel: "#nut-tro-ly-ai", tieu: "Bước 5/6 · Trợ lý PCCC & Cổng MCP", mo: "Gõ lệnh tiếng Việt để app tự sửa trực tiếp trên bản đồ (bật SCBA, thêm trụ nước, đổi đội hình...) hoặc nối Claude / Codex qua Cổng MCP." },
    { sel: "#nut-cai-dat", tieu: "Bước 6/6 · Cài đặt thông số chi tiết", mo: "Tùy chỉnh tốc độ triển khai đội hình, tốc độ xe, áp lực bơm, lưu lượng lăng và lưu thành cấu hình dùng chung." }
  ];

  const TEN_CT = {
    ton_that: "Tổn thất cột áp đường vòi",
    so_cuon: "Số cuộn vòi cần thiết",
    luu_luong_lang: "Lưu lượng lăng phun",
    thoi_gian_tec: "Thời gian phun hết téc nước",
    ban_kinh_chay: "Quãng đường cháy lan",
    dien_tich_chay: "Diện tích đám cháy",
    dien_tich_dap: "Diện tích dập cháy theo chiều sâu lăng",
    luu_luong_can: "Lưu lượng nước cần thiết chữa cháy",
    so_lang_can: "Số lăng phun cần thiết",
    chac_ba: "Cân bằng thủy lực tuyến có ba chạc",
    cu_ly_tiep_suc: "Cự ly tiếp sức tối đa giữa hai xe",
    so_xe_tiep_suc: "Số xe chữa cháy tiếp sức",
    so_xe_cho_nuoc: "Số xe chở nước con thoi"
  };

  const DEMOS = {
    nha_dan: {
      ten_pa: "Demo 1 — Cháy nhà dân (2 lăng B + SCBA)",
      buoc: 2, muc: "ht",
      ban_do: { tam: [16.4637, 107.5909], zoom: 18 },
      vung: { b: [16.4630, 107.5898, 16.4644, 107.5920], loai: "khu_dan_cu" },
      chay: { lat: 16.46375, lng: 107.59125, co_so: "nha_o_1_3", loai: "chat_ran", v_chon: "max", hinh: "tron" },
      cuu_nan: [{ id: 101, lat: 16.46392, lng: 107.59112, trang_thai: "tinh", cach: "diu", xe: 2, nguoi: [4] }],
      xe: [
        { id: 1, mau: "hh_isuzu_fvr_5", lat: 16.46368, lng: 107.59055, huong: 82, t_den: 0.5, nguon: "tec", kip: 6, doi_hinh: "2b", dung_scba: true },
        { id: 2, mau: "hh_isuzu_nqr", lat: 16.46396, lng: 107.59062, huong: 88, t_den: 0.6, nguon: "tec", kip: 6, dung_scba: true }
      ],
      tuyen: [{ id: 201, xe: 1, diem: [[16.46368, 107.59055], [16.46372, 107.59088]], voi: "B51", lang: 13, nhanh: 2, n_nhanh: 2, voi_nhanh: "B51", dz: 0, che_do: "chuan", t_trien_khai: 0.8 }],
      viec_giao: [{ id: 301, loai_xe: "xe", xe_id: 1, loai_viec: "chay", viec_id: 0, thu_tu: 1 }, { id: 302, loai_xe: "xe", xe_id: 2, loai_viec: "cuu_nan", viec_id: 101, thu_tu: 1 }]
    },
    duoi_nuoc: {
      ten_pa: "Demo 2 — Cứu nạn dưới nước (Xuồng cứu nạn)",
      buoc: 2, muc: "ht",
      ban_do: { tam: [16.4675, 107.5855], zoom: 18 },
      vung: { b: [16.4666, 107.5842, 16.4684, 107.5868], loai: "song_ho" },
      nuoc_tay: [{ id: 401, loai: "song", diem: [[16.4671, 107.5845], [16.4681, 107.5845], [16.4681, 107.5865], [16.4671, 107.5865]] }],
      cuu_nan: [{ id: 102, lat: 16.46765, lng: 107.58585, duoi_nuoc: true, tinh_trang: "choi_voi", cach_nuoc: "cheo_xuong", tb_cuu: 501 }],
      thiet_bi: [{ id: 501, nhom: "xe", ma: "xuong_cuu_nan", ten: "Xuồng cứu nạn ST-450", lat: 16.46735, lng: 107.58495, huong: 75, t_den: 0.5, dieu_dong_tu: { loai: "xe", id: 2, so: 2 } }],
      xe: [{ id: 2, mau: "hh_isuzu_nqr", lat: 16.46700, lng: 107.58495, huong: 90, t_den: 0.5, nguon: "tec", kip: 6 }],
      viec_giao: [{ id: 303, loai_xe: "tb", xe_id: 501, loai_viec: "cuu_nan", viec_id: 102, thu_tu: 1 }]
    },
    chay_rung: {
      ten_pa: "Demo 3 — Cháy rừng / Bãi rộng & Dải ngăn cháy",
      buoc: 2, muc: "ht",
      ban_do: { tam: [16.4580, 107.5810], zoom: 17 },
      vung: { b: [16.4566, 107.5790, 16.4594, 107.5830], loai: "rung" },
      chay_vung: [{ id: 601, ten: "Đám cháy rừng đồi thông", loai: "rung_thong", diem: [[16.4577, 107.5812], [16.4584, 107.5812], [16.4584, 107.5822], [16.4577, 107.5822]] }],
      duong_bang: [{ id: 701, kieu: "bang_trang", co_san: false, rong_m: 4, diem: [[16.4574, 107.5809], [16.4587, 107.5809]] }],
      xe: [{ id: 3, mau: "hh_isuzu_fvr_5", lat: 16.4580, lng: 107.5801, huong: 90, t_den: 0.5, nguon: "tec", kip: 6, doi_hinh: "2b" }],
      tuyen: [{ id: 203, xe: 3, diem: [[16.4580, 107.5801], [16.4580, 107.5808]], voi: "B51", lang: 13, nhanh: 2, n_nhanh: 2, voi_nhanh: "B51", dz: 0, che_do: "chuan", t_trien_khai: 0.8 }],
      viec_giao: [{ id: 304, loai_xe: "xe", xe_id: 3, loai_viec: "duong_bang", viec_id: 701, thu_tu: 1 }, { id: 305, loai_xe: "xe", xe_id: 3, loai_viec: "chay_vung", viec_id: 601, thu_tu: 2 }]
    }
  };

  function fmtSec(s) {
    const t = Math.max(0, Math.floor(s || 0));
    const m = Math.floor(t / 60), r = t % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  global.AppModules.taoHuongDan = function taoHuongDan(ctx) {
    let modal = null;
    let tourOverlay = null;
    let coachEl = null;
    let cheDoChinh = "huong_dan"; // "huong_dan" | "tai_lieu"
    let baiDang = 0;
    let tuKhoaBai = "";
    let mucTL = "cong_thuc";
    let tuKhoa = "";
    let tourIdx = 0;
    let anCoach = false;

    const baiDaXem = new Set();
    try {
      const rawX = global.localStorage && global.localStorage.getItem(KHOA_DA_XEM);
      if (rawX) JSON.parse(rawX).forEach(v => baiDaXem.add(+v));
    } catch {}
    function luuBaiDaXem() {
      try { if (global.localStorage) global.localStorage.setItem(KHOA_DA_XEM, JSON.stringify([...baiDaXem])); } catch {}
    }

    try { anCoach = !!(global.localStorage && global.localStorage.getItem("pccc_an_goi_y_v1") === "1"); } catch {}
    const daXemTip = new Set();
    try {
      const rawTip = global.localStorage && global.localStorage.getItem("pccc_da_xem_tip_v1");
      if (rawTip) JSON.parse(rawTip).forEach(k => daXemTip.add(k));
    } catch {}
    function luuDaXemTip() {
      try { if (global.localStorage) global.localStorage.setItem("pccc_da_xem_tip_v1", JSON.stringify([...daXemTip])); } catch {}
    }

    function chayDemo(key, vaoXem) {
      const d = DEMOS[key];
      if (!d || typeof ctx.napDemo !== "function") return;
      dong();
      ctx.napDemo(JSON.parse(JSON.stringify(d)));
      if (!vaoXem) {
        setTimeout(() => {
          if (document.body.classList.contains("xem")) {
            const tx = document.getElementById("nut-thoat-xem");
            if (tx) tx.click();
          }
        }, 280);
      }
      if (ctx.nhac) ctx.nhac(`Đã nạp cảnh mẫu: ${d.ten_pa}`, 4200);
    }

    function damBaoModal() {
      if (modal) return modal;
      modal = document.createElement("div");
      modal.id = "hd-modal";
      modal.hidden = true;
      modal.innerHTML = `
        <div class="hd-hop" role="dialog" aria-modal="true" aria-label="Hướng dẫn sử dụng và Kho tài liệu tra cứu">
          <div class="hd-dau">
            <div class="hd-dau-trai">
              <div class="hd-mode-sw">
                <button type="button" class="hd-sw-btn" data-mode="huong_dan">Hướng dẫn thao tác</button>
                <button type="button" class="hd-sw-btn" data-mode="tai_lieu">Kho tài liệu tra cứu</button>
              </div>
              <button type="button" class="hd-btn-tour" id="hd-bat-tour">Tham quan giao diện (6 bước)</button>
              <button type="button" class="hd-btn-reset-ob" id="hd-reset-ob" title="Bật lại hướng dẫn tự động khi vào từng bước lần đầu">↺ Bật lại h.dẫn bước</button>
            </div>
            <button type="button" class="hd-dong" id="hd-dong" title="Đóng">✕</button>
          </div>
          <div class="hd-demo-bar">
            <span>Thử nhanh cảnh mẫu:</span>
            <button type="button" class="hd-demo-btn" data-demo="nha_dan">Cháy nhà dân + SCBA</button>
            <button type="button" class="hd-demo-btn" data-demo="duoi_nuoc">Cứu nạn dưới nước</button>
            <button type="button" class="hd-demo-btn" data-demo="chay_rung">Cháy rừng &amp; Dải ngăn cháy</button>
          </div>
          <div class="hd-body" id="hd-body"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener("click", e => { if (e.target === modal) dong(); });
      modal.querySelector("#hd-dong").onclick = dong;
      modal.querySelector("#hd-bat-tour").onclick = () => { dong(); batDauThamQuan(); };
      const btnResetOb = modal.querySelector("#hd-reset-ob");
      if (btnResetOb) btnResetOb.onclick = () => {
        hdBuocCfg = { tat: false, da_xem: {} };
        luuHdBuoc();
        dong();
        setTimeout(() => kiemTraHuongDanBuoc(true), 250);
        if (ctx.nhac) ctx.nhac("Đã bật lại hướng dẫn tự động cho từng bước!", 3000);
      };
      modal.querySelectorAll(".hd-sw-btn").forEach(btn => {
        btn.onclick = () => { cheDoChinh = btn.dataset.mode; veNoiDung(); };
      });
      modal.querySelectorAll(".hd-demo-btn").forEach(btn => {
        btn.onclick = () => chayDemo(btn.dataset.demo, true);
      });
      return modal;
    }

    function veKhoTaiLieuHtml() {
      const D = global.DU_LIEU || {};
      const KH = global.KY_HIEU || {};
      const q = tuKhoa.trim().toLowerCase();
      const khop = s => !q || String(s || "").toLowerCase().includes(q);
      const tenNguon = ma => (D.nguon && D.nguon[ma] ? D.nguon[ma].ten : ma || "");

      let noi = "";
      if (mucTL === "cong_thuc") {
        const ds = Object.entries(D.cong_thuc || {}).filter(([k, v]) => khop(TEN_CT[k] || k) || khop(v.bt) || khop(tenNguon(v.nguon)));
        noi = ds.length ? `<div class="tl-ds">${ds.map(([k, v]) => `
          <div class="tl-the">
            <div class="tl-the-dau"><b>${esc(TEN_CT[k] || k)}</b><span>${esc(tenNguon(v.nguon))}${v.trang ? " · tr." + v.trang : ""}</span></div>
            <div class="tl-ct">${esc(v.bt)}</div>
            ${v.ghi_chu ? `<small>${esc(v.ghi_chu)}</small>` : ""}
          </div>`).join("")}</div>` : `<p class="tl-trong">Không tìm thấy công thức phù hợp.</p>`;
      } else if (mucTL === "ky_hieu") {
        const ds = Object.entries(KH).filter(([k, v]) => khop(v.ten) || khop(k) || khop("mục " + v.muc + " mẫu pc08 105/2025"));
        noi = ds.length ? `<div class="tl-kh-luoi">${ds.map(([k, v]) => `
          <div class="tl-kh-o">
            <div class="tl-kh-svg">${typeof v.s === "function" ? v.s() : ""}</div>
            <b>${esc(v.ten)}</b>
            <small>${v.muc ? "Mục " + v.muc + " · Mẫu PC08" : "Ký hiệu quy ước"}</small>
          </div>`).join("")}</div>` : `<p class="tl-trong">Không tìm thấy ký hiệu phù hợp.</p>`;
      } else if (mucTL === "thiet_bi") {
        const voi = (D.voi || []).filter(v => khop(v.ten) || khop(v.ma));
        const lang = (D.lang || []).filter(l => khop(l.ten) || khop(l.ma));
        const xeTh = D.xe_thang;
        const hienScba = khop("scba mặt nạ cách ly bình thở không khí nén drager");
        const parts = [];
        if (voi.length) parts.push(`<h4 class="tl-sub">1. Vòi chữa cháy</h4><table class="tl-bang"><thead><tr><th>Mã</th><th>Tên vòi</th><th>Đường kính</th><th>Sức cản S</th><th>Thể tích / cuộn 20 m</th></tr></thead><tbody>${voi.map(v => `<tr><td><b>${esc(v.ma)}</b></td><td>${esc(v.ten)}</td><td>Ø${v.d} mm</td><td>${v.S}</td><td>${v.the_tich_l} L</td></tr>`).join("")}</tbody></table>`);
        if (lang.length) parts.push(`<h4 class="tl-sub">2. Lăng phun (MCHS 2002 tr.88)</h4><table class="tl-bang"><thead><tr><th>Mã</th><th>Tên lăng</th><th>Q ở 30/40/60 m (L/s)</th><th>Tầm phun R (m)</th></tr></thead><tbody>${lang.map(l => `<tr><td><b>${esc(l.ma)}</b></td><td>${esc(l.ten)}</td><td>${(l.Q || []).join(" / ")}</td><td>${(l.R || []).join(" / ")}</td></tr>`).join("")}</tbody></table>`);
        if (xeTh && khop(xeTh.ten + " xe thang")) parts.push(`<h4 class="tl-sub">3. Xe thang tiêu chuẩn</h4><div class="tl-the"><b>${esc(xeTh.ten)}</b><small>Chiều cao tối đa: ${xeTh.chieu_cao_max_m} m · Sàn giỏ: ${xeTh.chieu_cao_san_gio_m} m · Tải giỏ: ${xeTh.tai_gio_kg} kg (${xeTh.so_nguoi_gio} người) · Bề rộng chân chống: ${xeTh.be_rong_chan_chong_m} m</small></div>`);
        if (hienScba) parts.push(`<h4 class="tl-sub">4. Mặt nạ cách ly (SCBA)</h4><div class="tl-the"><b>Bộ thiết bị thở bình khí nén (SCBA)</b><small>Trang bị tiêu chuẩn 4 bộ/xe chữa cháy. Chỉ kíp chiến sĩ trực tiếp vào vùng khói/lửa đeo; thời gian đeo bổ sung mặc định ~15 s (tùy chỉnh được trong Cài đặt).</small></div>`);
        noi = parts.length ? parts.join("") : `<p class="tl-trong">Không tìm thấy thiết bị phù hợp.</p>`;
      } else if (mucTL === "co_so") {
        const ds = (D.co_so || []).filter(c => khop(c.ten) || khop(c.ma));
        noi = ds.length ? `<table class="tl-bang"><thead><tr><th>Loại cơ sở / chất cháy</th><th>Cường độ phun I (L/s·m²)</th><th>Tốc độ cháy lan v (m/phút)</th></tr></thead><tbody>
          ${ds.map(c => `<tr><td><b>${esc(c.ten)}</b></td><td>${c.I}</td><td>${Array.isArray(c.v) ? c.v.join(" – ") : c.v}</td></tr>`).join("")}
        </tbody></table>` : `<p class="tl-trong">Không tìm thấy loại cơ sở phù hợp.</p>`;
      } else {
        const vb = [
          { ten: "Luật Phòng cháy, chữa cháy và cứu nạn, cứu hộ số 55/2024/QH15", ghi: "Hiệu lực từ 01/07/2025", url: "https://chinhphu.vn" },
          { ten: "Nghị định số 105/2025/NĐ-CP (Phụ lục VIII — Mẫu PC06, PC07, PC08)", ghi: "Quy định chi tiết thi hành Luật PCCC & CNCH; bảng ký hiệu Sơ đồ bố trí lực lượng, phương tiện chữa cháy", url: "https://congbao.chinhphu.vn" },
          { ten: "TCVN 5040:1990 (ISO 6790)", ghi: "Thiết bị PCCC — Ký hiệu hình vẽ dùng trên sơ đồ phòng cháy", url: "" }
        ].concat(Object.values(D.nguon || {}).map(n => ({ ten: n.ten, ghi: n.file ? "Tài liệu đối chiếu kỹ thuật" : "", url: n.url || "" })))
          .filter(x => khop(x.ten) || khop(x.ghi));
        noi = vb.length ? `<div class="tl-ds">${vb.map(x => `
          <div class="tl-the">
            <b>${esc(x.ten)}</b>
            ${x.ghi ? `<small>${esc(x.ghi)}</small>` : ""}
            ${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.url)}</a>` : ""}
          </div>`).join("")}</div>` : `<p class="tl-trong">Không tìm thấy văn bản/nguồn phù hợp.</p>`;
      }

      const mucs = [
        ["cong_thuc", "Công thức tính toán"],
        ["ky_hieu", "Ký hiệu sơ đồ (Mẫu PC08)"],
        ["thiet_bi", "Lăng, vòi & xe"],
        ["co_so", "Cơ sở & cháy lan"],
        ["nguon", "Văn bản & nguồn gốc"]
      ];
      return `
        <div class="tl-wrap">
          <div class="tl-top">
            <input id="tl-tim" type="search" value="${esc(tuKhoa)}" placeholder="Tìm nhanh công thức, ký hiệu, lăng vòi, quy chuẩn...">
            <div class="tl-pills">
              ${mucs.map(([id, nhan]) => `<button type="button" class="tl-pill ${mucTL === id ? "chon" : ""}" data-tl="${id}">${nhan}</button>`).join("")}
            </div>
          </div>
          <div class="tl-cuon">${noi}</div>
        </div>
      `;
    }

    function veNoiDung() {
      const m = damBaoModal();
      m.querySelectorAll(".hd-sw-btn").forEach(btn => {
        btn.classList.toggle("chon", btn.dataset.mode === cheDoChinh);
      });
      const body = m.querySelector("#hd-body");

      if (cheDoChinh === "tai_lieu") {
        body.innerHTML = veKhoTaiLieuHtml();
        const inp = body.querySelector("#tl-tim");
        if (inp) {
          inp.oninput = () => {
            tuKhoa = inp.value;
            const pos = inp.selectionStart;
            veNoiDung();
            const inp2 = modal.querySelector("#tl-tim");
            if (inp2) { inp2.focus(); inp2.setSelectionRange(pos, pos); }
          };
        }
        body.querySelectorAll(".tl-pill").forEach(p => {
          p.onclick = () => { mucTL = p.dataset.tl; veNoiDung(); };
        });
        return;
      }

      const b = BAI_HOC[baiDang] || BAI_HOC[0];
      baiDaXem.add(b.so);
      luuBaiDaXem();

      const q = tuKhoaBai.trim().toLowerCase();
      const khopBai = it => !q || (it.ten + " " + it.tom + " " + (it.tu_khoa || "") + " " + it.buoc.join(" ")).toLowerCase().includes(q);

      let dsHtml = "";
      let tongKhop = 0;
      NHOM_HD.forEach(nh => {
        const items = BAI_HOC.map((it, idx) => ({ it, idx })).filter(({ it }) => it.nhom === nh.id && khopBai(it));
        if (!items.length) return;
        tongKhop += items.length;
        dsHtml += `<div class="hd-nhom-tieu">${esc(nh.ten)}</div>`;
        dsHtml += items.map(({ it, idx }) => {
          const daXem = baiDaXem.has(it.so);
          return `
            <button type="button" class="hd-bai-btn ${idx === baiDang ? "chon" : ""} ${daXem ? "da-xem" : ""}" data-bai="${idx}">
              <span class="hd-bai-so">${daXem ? "✓" : it.so}</span>
              <span><b>${esc(it.ten)}</b><small>${esc(it.tom)}</small></span>
            </button>
          `;
        }).join("");
      });
      if (!tongKhop) dsHtml = `<p class="tl-trong" style="padding:12px 6px;">Không tìm thấy bài phù hợp với "${esc(tuKhoaBai)}".</p>`;

      body.innerHTML = `
        <div class="hd-than">
          <div class="hd-cot-trai" id="hd-ds">
            ${ctx.moHdChuot ? '<button type="button" id="hd-mo-chuot" class="hd-bai-btn">Hướng dẫn cơ bản (bằng chuột)</button>' : ""}
            <div class="hd-tim-wrap">
              <input id="hd-tim-bai" type="search" value="${esc(tuKhoaBai)}" placeholder="Tìm thao tác (trụ nước, xuồng, SCBA, sơ đồ…)">
              <div class="hd-tien-do">
                <span>Đã xem ${baiDaXem.size}/${BAI_HOC.length} bài</span>
                <span>7 nhóm thao tác</span>
              </div>
            </div>
            ${dsHtml}
          </div>
          <div class="hd-cot-phai" id="hd-ct">
            <div class="hd-bai-dau">
              <h3>Bài ${b.so}. ${esc(b.ten)}</h3>
              <button type="button" class="hd-lam-thu" id="hd-lam-thu">▶ Làm thử</button>
            </div>
            <div class="hd-video-khung">
              <video id="hd-vid" autoplay muted loop playsinline poster="${b.poster}?v=${VER}">
                <source src="${b.video}?v=${VER}" type="video/mp4">
              </video>
            </div>
            <div class="hd-vid-bar">
              <button type="button" class="hd-vid-play" id="hd-vid-play" title="Phát / Tạm dừng">⏸</button>
              <input id="hd-vid-seek" type="range" min="0" max="100" step="0.1" value="0" aria-label="Tua video hướng dẫn">
              <span id="hd-vid-time">00:00 / 00:00</span>
            </div>
            <ol class="hd-buoc-list">
              ${b.buoc.map(s => `<li>${esc(s)}</li>`).join("")}
            </ol>
            <div class="hd-meo"><b>Mẹo:</b> ${esc(b.meo)}</div>
          </div>
        </div>
      `;

      const inpBai = body.querySelector("#hd-tim-bai");
      if (inpBai) {
        inpBai.oninput = () => {
          tuKhoaBai = inpBai.value;
          const pos = inpBai.selectionStart;
          veNoiDung();
          const inp2 = modal.querySelector("#hd-tim-bai");
          if (inp2) { inp2.focus(); inp2.setSelectionRange(pos, pos); }
        };
      }
      body.querySelectorAll(".hd-bai-btn").forEach(btn => {
        btn.onclick = () => { baiDang = +btn.dataset.bai; veNoiDung(); };
      });
      const btnLamThu = body.querySelector("#hd-lam-thu");
      if (btnLamThu) btnLamThu.onclick = () => chayDemo(b.demo || "nha_dan", !!b.xem);

      // Điều khiển video ⏸ / ▶ và thanh tua
      const vid = body.querySelector("#hd-vid");
      const btnPlay = body.querySelector("#hd-vid-play");
      const seek = body.querySelector("#hd-vid-seek");
      const timeEl = body.querySelector("#hd-vid-time");
      if (vid && btnPlay && seek && timeEl) {
        const capNhat = () => {
          const d = isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 0;
          const c = vid.currentTime || 0;
          if (d > 0) seek.value = String((c / d) * 100);
          timeEl.textContent = `${fmtSec(c)} / ${fmtSec(d)}`;
          btnPlay.textContent = vid.paused ? "▶" : "⏸";
        };
        vid.addEventListener("loadedmetadata", capNhat);
        vid.addEventListener("timeupdate", capNhat);
        vid.addEventListener("play", capNhat);
        vid.addEventListener("pause", capNhat);
        btnPlay.onclick = () => { if (vid.paused) vid.play().catch(() => {}); else vid.pause(); };
        seek.oninput = () => {
          if (isFinite(vid.duration) && vid.duration > 0) {
            vid.currentTime = (parseFloat(seek.value) / 100) * vid.duration;
          }
        };
      }
    }

    // 0427a: Hướng dẫn video tự động nhúng trước từng bước / từng mục lần đầu (mỗi chặng chỉ hiện 1 lần, có nút tắt)
    const KHOA_HD_BUOC = "pccc_hd_buoc_v1";
    const HD_THEO_BUOC = {
      b1: { tag: "Bước 1 · Khởi tạo", tieu: "Tìm địa chỉ & Cắt vùng làm việc", baiIdx: 0 },
      b2_ha_tang: { tag: "Hạ tầng", tieu: "Vẽ tường rào, cổng vào & đường đi", baiIdx: 5 },
      b2_ht: { tag: "Hiện trường", tieu: "Đặt đám cháy, nạn nhân & vật cản", baiIdx: 2 },
      b2_cs: { tag: "PCCC cơ sở", tieu: "Bố trí lực lượng & phương tiện tại chỗ", baiIdx: 7 },
      b3: { tag: "LL chiến đấu", tieu: "Thêm xe chữa cháy, giao việc & SCBA", baiIdx: 9 },
      b4: { tag: "Diễn tập", tieu: "Phát/dừng, tua & chỉnh mốc CapCut", baiIdx: 14 }
    };
    let hdBuocCfg = { tat: false, da_xem: {} };
    try {
      const rawOb = global.localStorage && global.localStorage.getItem(KHOA_HD_BUOC);
      if (rawOb) {
        const p = JSON.parse(rawOb);
        if (p && typeof p === "object") hdBuocCfg = { tat: !!p.tat, da_xem: (p.da_xem && typeof p.da_xem === "object") ? p.da_xem : {}, da_hien: !!p.da_hien || Object.keys(p.da_xem || {}).length > 0 };
      }
    } catch {}
    function luuHdBuoc() {
      try { if (global.localStorage) global.localStorage.setItem(KHOA_HD_BUOC, JSON.stringify(hdBuocCfg)); } catch {}
    }
    let obEl = null, obKeyDang = null;
    function dongOb(danhDauKey) {
      if (danhDauKey) { hdBuocCfg.da_xem[danhDauKey] = true; luuHdBuoc(); }
      if (obEl) {
        const v = obEl.querySelector("video");
        if (v) { try { v.pause(); } catch {} }
        obEl.hidden = true;
      }
      obKeyDang = null;
    }
    // 0427cl2 (Claude soát 0427b): nút ✕ ghi "Đóng (Esc)" mà chưa bắt phím -> Esc đóng + ghi đã xem
    document.addEventListener("keydown", e => {
      if (e.key !== "Escape" || !obEl || obEl.hidden) return;
      e.stopPropagation(); e.preventDefault(); dongOb(obKeyDang);
    }, true);
    function xacDinhChangHienTai() {
      const S = ctx.S || {};
      if (document.body.classList.contains("xem") || S.buoc === 4) return "b4";
      if (S.buoc === 1) return "b1";
      if (S.buoc === 3) return "b3";
      if (S.buoc === 2) {
        if (S.muc2 === "ha_tang") return "b2_ha_tang";
        if (S.muc2 === "cs") return "b2_cs";
        return "b2_ht";
      }
      return null;
    }
    function coModalDangMo() {
      const ids = ["man-mo-dau", "hd-modal", "ai-modal", "cd-modal", "pc08-modal"];
      return ids.some(id => { const el = document.getElementById(id); return el && !el.hidden; });
    }
    function kiemTraHuongDanBuoc(force) {
      if (ctx.tamAnVideo?.()) { if (obEl && !obEl.hidden) dongOb(null); return; }
      if (!force && ctx.boTuBatVideo?.()) return;
      if (hdBuocCfg.tat) { if (obEl) obEl.hidden = true; return; }
      if (coModalDangMo()) {
        if (obEl && !obEl.hidden) dongOb(null);
        return;
      }
      const key = xacDinhChangHienTai();
      if (!key || !HD_THEO_BUOC[key]) return;
      if (!force && hdBuocCfg.da_xem[key]) return;
      if (!force && hdBuocCfg.da_hien) return; // 0427cl5 (ní chê nhảy liên tục): cả app chỉ tự bật 1 lần đầu, các mục sau xem qua nút "Xem video"
      if (obEl && !obEl.hidden && obKeyDang === key) return;

      const info = HD_THEO_BUOC[key];
      const bai = BAI_HOC[info.baiIdx];
      if (!bai) return;
      obKeyDang = key;
      if (!obEl) {
        obEl = document.createElement("aside");
        obEl.id = "hd-buoc-lan-dau";
        obEl.setAttribute("aria-label", "Hướng dẫn nhanh cho bước hiện tại");
        document.body.appendChild(obEl);
      }
      const buocNgan = (bai.buoc || []).slice(0, 3);
      obEl.innerHTML = `
        <div class="hd-ob-hop" role="dialog" aria-modal="true" aria-label="${esc(info.tieu)}">
          <div class="hd-ob-dau">
            <span class="hd-ob-tag">${esc(info.tag)}</span>
            <b class="hd-ob-tieu">${esc(info.tieu)}</b>
            <button type="button" class="hd-ob-x" id="hd-ob-x" title="Đóng (Esc)">✕</button>
          </div>
          <div class="hd-ob-vid-wrap">
            <video class="hd-ob-vid" src="${esc(bai.video)}?v=${VER}" poster="${esc(bai.poster)}?v=${VER}" muted autoplay loop controls playsinline preload="metadata"></video>
          </div>
          <ol class="hd-ob-buoc">${buocNgan.map(t => `<li>${esc(t)}</li>`).join("")}</ol>
          <div class="hd-ob-chan">
            <button type="button" class="hd-ob-tat" id="hd-ob-tat">Tắt tự hiện các bước sau</button>
            <button type="button" class="hd-ob-xem" id="hd-ob-xem">Mở toàn bộ 18 bài hướng dẫn</button>
            <button type="button" class="hd-ob-ok" id="hd-ob-ok">Đã hiểu, bắt đầu làm ▶</button>
          </div>
        </div>
      `;
      obEl.hidden = false;
      if (!hdBuocCfg.da_hien) { hdBuocCfg.da_hien = true; luuHdBuoc(); }
      obEl.onclick = e => { if (e.target === obEl) dongOb(key); };
      obEl.querySelector("#hd-ob-x").onclick = () => dongOb(key);
      obEl.querySelector("#hd-ob-ok").onclick = () => dongOb(key);
      obEl.querySelector("#hd-ob-xem").onclick = () => { dongOb(key); mo(info.baiIdx, "huong_dan"); };
      obEl.querySelector("#hd-ob-tat").onclick = () => {
        hdBuocCfg.tat = true;
        hdBuocCfg.da_xem[key] = true;
        luuHdBuoc();
        dongOb(null);
        if (ctx.nhac) ctx.nhac("Đã tắt hướng dẫn tự động. Bấm H.dẫn → ↺ Bật lại nếu cần xem lại.", 3500);
      };
    }

    // Thanh gợi ý trực tiếp từng bước (chỉ đường ngay trên bản đồ cho người mới)
    function capNhatCoach() {
      kiemTraHuongDanBuoc(false);
      if (ctx.tamAnVideo?.() || anCoach || document.body.classList.contains("xem") || document.body.classList.contains("dang-cat-vung")) {
        if (coachEl) coachEl.hidden = true;
        return;
      }
      const mmd = document.getElementById("man-mo-dau");
      if (mmd && !mmd.hidden) { if (coachEl) coachEl.hidden = true; return; }
      const S = ctx.S || {};
      const coViec = !!(S.chay || (S.chay_vung && S.chay_vung.length) || (S.cuu_nan && S.cuu_nan.length));
      const coXe = !!((S.xe && S.xe.length) || (S.thiet_bi && S.thiet_bi.some(t => t.nhom === "xe")));

      let buoc = "", loi = "", bai = 2;
      if (!coViec) {
        buoc = "Bước 1"; loi = "Mở mục Hiện trường (cột trái) rồi kéo thả Đám cháy hoặc Nạn nhân ra bản đồ."; bai = 2;
      } else if (!coXe) {
        buoc = "Bước 2"; loi = "Mở mục LL chiến đấu (cột trái) rồi kéo thả Xe chữa cháy hoặc Xuồng cứu nạn lên bản đồ."; bai = 9;
      } else {
        buoc = "Sẵn sàng"; loi = "Kéo chốt đầu lăng/ba chạc để chỉnh đội hình, hoặc bấm Bắt đầu (góc trên phải) để chạy diễn tập."; bai = 14;
      }

      if (!coachEl) {
        coachEl = document.createElement("div");
        coachEl.id = "hd-coach";
        document.body.appendChild(coachEl);
      }
      coachEl.hidden = false;
      coachEl.innerHTML = `
        <span class="hd-coach-tag">${esc(buoc)}</span>
        <span class="hd-coach-txt">${esc(loi)}</span>
        <button type="button" class="hd-coach-xem" id="hd-coach-xem">Xem video</button>
        <button type="button" class="hd-coach-x" id="hd-coach-x" title="Ẩn thanh gợi ý">✕</button>
      `;
      coachEl.querySelector("#hd-coach-xem").onclick = () => mo(bai, "huong_dan");
      coachEl.querySelector("#hd-coach-x").onclick = () => {
        anCoach = true;
        try { if (global.localStorage) global.localStorage.setItem("pccc_an_goi_y_v1", "1"); } catch {}
        coachEl.hidden = true;
      };
    }
    setInterval(capNhatCoach, 1200);
    setTimeout(capNhatCoach, 800);

    // Gợi ý nhỏ tại chỗ cho từng nút khi bấm lần đầu
    let hintEl = null;
    function dongHintTaiCho() { if (hintEl) hintEl.hidden = true; }
    function hienHintTaiCho(h, targetEl) {
      if (anCoach || !targetEl) return;
      if (!hintEl) {
        hintEl = document.createElement("div");
        hintEl.id = "hd-hint-pop";
        document.body.appendChild(hintEl);
      }
      hintEl.innerHTML = `
        <div class="hd-hp-dau"><b>${esc(h.tieu)}</b><button type="button" id="hd-hp-x" title="Đóng">✕</button></div>
        <p>${esc(h.mo)}</p>
        <div class="hd-hp-chan">
          <button type="button" id="hd-hp-xem">Xem video</button>
          <button type="button" class="pri" id="hd-hp-ok">Đã hiểu</button>
        </div>
      `;
      const r = targetEl.getBoundingClientRect();
      const pw = 290, ph = 136;
      const trongDuoi = !!(targetEl.closest && targetEl.closest("#duoi"));
      let left, top;
      if (trongDuoi) {
        left = Math.max(10, Math.min(window.innerWidth - pw - 10, r.left - pw / 2 + r.width / 2));
        top = Math.max(10, r.top - ph - 16);
      } else {
        left = r.right + 12;
        if (left + pw > window.innerWidth - 10) left = r.left - pw - 12;
        if (left < 10) left = Math.max(10, Math.min(window.innerWidth - pw - 10, r.left));
        top = r.top;
        if (top + ph > window.innerHeight - 10) top = Math.max(10, window.innerHeight - ph - 10);
      }
      hintEl.style.left = left + "px";
      hintEl.style.top = top + "px";
      hintEl.hidden = false;
      const danhDau = () => { daXemTip.add(h.sel); luuDaXemTip(); dongHintTaiCho(); };
      hintEl.querySelector("#hd-hp-x").onclick = danhDau;
      hintEl.querySelector("#hd-hp-ok").onclick = danhDau;
      hintEl.querySelector("#hd-hp-xem").onclick = () => { danhDau(); mo(h.bai, "huong_dan"); };
    }
    document.addEventListener("click", e => {
      if (e.target.closest?.("#hd-mo-chuot")) { dong(); ctx.moHdChuot?.(); return; }
      if (ctx.tamAnVideo?.()) return;
      if (modal && !modal.hidden) return;
      if (hintEl && !hintEl.hidden && hintEl.contains(e.target)) return;
      if (hintEl && !hintEl.hidden) dongHintTaiCho();
      for (const h of HINTS_TAI_CHO) {
        if (daXemTip.has(h.sel)) continue;
        const el = e.target && e.target.closest ? e.target.closest(h.sel) : null;
        if (el) { setTimeout(() => hienHintTaiCho(h, el), 80); return; }
      }
    }, true);

    // Từ điển giải thích thuật ngữ chuyên môn khi rê chuột dừng ~450 ms (không chặn thao tác)
    const TU_DIEN_RE = [
      [/scba|mặt nạ cách ly|bình thở/i, "Mặt nạ cách ly (SCBA)", "Bộ thiết bị thở bình khí nén đeo sau lưng, giúp chiến sĩ tác chiến an toàn trong môi trường nhiều khói đặc và khí độc (mỗi xe chữa cháy thường mang sẵn 4 bộ)."],
      [/ll chiến đấu|lực lượng chiến đấu/i, "Lực lượng chiến đấu (Cảnh sát PCCC & CNCH)", "Lực lượng chuyên nghiệp gồm xe chữa cháy, xe thang, xe CNCH, xuồng cứu nạn và kíp chiến sĩ triển khai đội hình chữa cháy, cứu nạn tại hiện trường."],
      [/ll cơ sở|lực lượng cơ sở/i, "Lực lượng PCCC cơ sở", "Đội PCCC tại chỗ của cơ sở xử lý ban đầu bằng bình chữa cháy, họng nước vách tường, cắt điện/van gas và hướng dẫn thoát nạn trước khi xe chuyên nghiệp tới."],
      [/chạc ba|ba chạc/i, "Ba chạc (chạc ba chia nước)", "Khớp chia chữ Y nối cuối đường vòi chính (thường vòi A) để tách ra 2 hoặc 3 nhánh vòi B phun đồng thời vào đám cháy."],
      [/lăng b\b|b51|\bn13\b/i, "Lăng B / Vòi B (Ø51 mm)", "Đường vòi chữa cháy gọn nhẹ đường kính 51 mm nối với lăng cầm tay miệng 13 mm (N13); lưu lượng chuẩn ~3,7 L/s ở cột áp 40 m, rất cơ động khi chữa cháy nhà dân."],
      [/lăng a\b|a66|a77|\bn19\b/i, "Lăng A / Vòi A (Ø66–77 mm)", "Đường vòi cỡ lớn đường kính 66–77 mm dùng làm đường chính hoặc lắp lăng A miệng 19 mm (N19); lưu lượng chuẩn ~7,4 L/s ở cột áp 40 m cho đám cháy lớn."],
      [/lăng giá/i, "Lăng giá (lăng cố định / nóc xe)", "Lăng phun lưu lượng lớn gắn trên nóc xe hoặc đặt trên giá đỡ, cần cột áp đầu lăng ~60 m, tầm phun xa để khống chế đám cháy lớn hoặc nhà cao tầng."],
      [/cột áp|áp lực bơm|áp đầu lăng/i, "Cột áp (mét cột nước)", "Áp lực nước quy đổi theo chiều cao cột nước (10 m ≈ 1 atm ≈ 1 bar). Bơm xe thường cấp tới 100 m; đầu lăng cầm tay chuẩn cần 40 m."],
      [/hệ số dự phòng|hệ số tuyến/i, "Hệ số dự phòng đường vòi (k = 1,2)", "Do vòi rải thực tế phải vòng qua vật cản, góc cua nên số cuộn 20 m được nhân hệ số 1,2 (theo sổ tay MCHS 2002 tr.95)."],
      [/tổn thất/i, "Tổn thất cột áp đường vòi", "Độ sụt áp do ma sát khi nước chảy qua vòi (h = n · S · Q²). Đường vòi càng dài hoặc lưu lượng càng lớn thì tổn thất càng cao."],
      [/dải ngăn cháy|băng trắng|phun ẩm/i, "Dải ngăn cháy (băng trắng / phun ẩm)", "Tuyến phát dọn sạch vật liệu cháy (băng trắng) hoặc phun nước làm ẩm chặn trước đầu gió để ngăn đám cháy rừng / bãi rộng lan tiếp."],
      [/khống chế/i, "Mốc khống chế đám cháy", "Thời điểm tổng lưu lượng nước phun vào lửa lớn hơn hoặc bằng lưu lượng cần thiết (Q_phun ≥ Q_cần), đám cháy ngừng lan rộng và bắt đầu thu hẹp."],
      [/mẫu pc08|pc08|105\/2025/i, "Mẫu số PC08 — Nghị định 105/2025/NĐ-CP", "Biểu mẫu Phương án chữa cháy, cứu nạn, cứu hộ của cơ quan Công an (Phụ lục VIII, NĐ 105/2025/NĐ-CP hiệu lực từ 01/07/2025), quy định bảng ký hiệu thống nhất cho Sơ đồ bố trí lực lượng, phương tiện."],
      [/mức thành thạo|urfu/i, "Mức thành thạo đội hình (URFU)", "Định mức thời gian triển khai rải vòi theo giáo trình nghiệp vụ PCCC (Giỏi / Khá / Đạt). Chọn 'Giỏi' cho nhịp triển khai nhanh gọn sát thực tế."],
      [/reach|throw|row|\bgo\b|với sào|ném phao/i, "Thứ tự an toàn cứu đuối (Reach–Throw–Row–Go)", "Nguyên tắc ưu tiên an toàn cho chiến sĩ: 1. Với sào từ bờ (≤ 4 m) → 2. Ném phao/túi dây (4–15 m) → 3. Tiếp cận bằng xuồng/ca nô (> 15 m) → 4. Bơi ra cứu (phương án cuối)."],
      [/cường độ phun|\bl\/s·m²/i, "Cường độ phun chữa cháy (I)", "Lượng nước phun cần thiết trên 1 m² diện tích cháy trong 1 giây (L/s·m²), tùy loại cơ sở và chất cháy theo sổ tay nghiệp vụ."]
    ];
    let hoverTip = null, hoverTimer = null, hoverTarget = null;
    function anHoverTip() {
      if (hoverTimer) { clearTimeout(hoverTimer); hoverTimer = null; }
      hoverTarget = null;
      if (hoverTip) hoverTip.hidden = true;
    }
    function timThuatNgu(el) {
      if (!el || el.nodeType !== 1) return null;
      const cand = el.closest && el.closest("button, label, .o-mon, .cd-row, .tl-the, .hoi-btn, th, .hd-bai-btn");
      if (!cand) return null;
      const txt = (cand.textContent || "").trim();
      if (!txt || txt.length > 180) return null;
      for (const [re, tieu, mo] of TU_DIEN_RE) {
        if (re.test(txt)) return { cand, tieu, mo };
      }
      return null;
    }
    document.addEventListener("mouseover", e => {
      const m = timThuatNgu(e.target);
      if (!m) { if (hoverTarget) anHoverTip(); return; }
      if (hoverTarget === m.cand) return;
      anHoverTip();
      hoverTarget = m.cand;
      hoverTimer = setTimeout(() => {
        if (!hoverTarget || !document.body.contains(hoverTarget)) return;
        if (!hoverTip) {
          hoverTip = document.createElement("div");
          hoverTip.id = "hd-hover-tip";
          document.body.appendChild(hoverTip);
        }
        hoverTip.innerHTML = `<b>${esc(m.tieu)}</b><p>${esc(m.mo)}</p>`;
        const r = hoverTarget.getBoundingClientRect();
        const tw = 295;
        let left = r.left + r.width / 2 - tw / 2;
        left = Math.max(10, Math.min(window.innerWidth - tw - 10, left));
        let top = r.bottom + 8;
        if (top + 110 > window.innerHeight) top = Math.max(10, r.top - 108);
        hoverTip.style.left = left + "px";
        hoverTip.style.top = top + "px";
        hoverTip.hidden = false;
      }, 450);
    });
    document.addEventListener("mouseout", e => {
      if (hoverTarget && (!e.relatedTarget || !hoverTarget.contains(e.relatedTarget))) anHoverTip();
    });
    document.addEventListener("mousedown", anHoverTip, true);
    document.addEventListener("wheel", anHoverTip, { passive: true });

    function mo(chiSo, cheDo) {
      if (anCoach) {
        anCoach = false;
        try { if (global.localStorage) global.localStorage.removeItem("pccc_an_goi_y_v1"); } catch {}
        capNhatCoach();
      }
      if (cheDo) cheDoChinh = cheDo;
      if (chiSo != null) baiDang = Math.max(0, Math.min(BAI_HOC.length - 1, chiSo));
      veNoiDung();
      damBaoModal().hidden = false;
    }

    function dong() {
      if (modal) {
        const v = modal.querySelector("#hd-vid");
        if (v) try { v.pause(); } catch {}
        modal.hidden = true;
      }
    }

    function damBaoTour() {
      if (tourOverlay) return tourOverlay;
      tourOverlay = document.createElement("div");
      tourOverlay.id = "hd-tour-overlay";
      tourOverlay.hidden = true;
      tourOverlay.innerHTML = `
        <div id="hd-spot"></div>
        <div id="hd-tour-card">
          <div class="hd-tc-buoc" id="hd-tc-buoc"></div>
          <h4 id="hd-tc-tieu"></h4>
          <p id="hd-tc-mo"></p>
          <div class="hd-tc-chan">
            <button type="button" id="hd-tc-dong">Đóng</button>
            <div style="display:flex;gap:6px;">
              <button type="button" id="hd-tc-truoc">← Trước</button>
              <button type="button" class="pri" id="hd-tc-sau">Tiếp →</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(tourOverlay);
      tourOverlay.querySelector("#hd-tc-dong").onclick = dungThamQuan;
      tourOverlay.querySelector("#hd-tc-truoc").onclick = () => { if (tourIdx > 0) { tourIdx--; veBuocTour(); } };
      tourOverlay.querySelector("#hd-tc-sau").onclick = () => {
        if (tourIdx < TOUR_STEPS.length - 1) { tourIdx++; veBuocTour(); }
        else dungThamQuan();
      };
      return tourOverlay;
    }

    function veBuocTour() {
      const ov = damBaoTour();
      const st = TOUR_STEPS[tourIdx];
      const target = document.querySelector(st.sel);
      const spot = ov.querySelector("#hd-spot");
      const card = ov.querySelector("#hd-tour-card");

      let r = { left: window.innerWidth / 2 - 120, top: window.innerHeight / 2 - 60, width: 240, height: 120, right: window.innerWidth / 2 + 120, bottom: window.innerHeight / 2 + 60 };
      if (target) {
        const br = target.getBoundingClientRect();
        if (br.width > 0 && br.height > 0) r = br;
      }
      const pad = 6;
      spot.style.left = Math.max(2, r.left - pad) + "px";
      spot.style.top = Math.max(2, r.top - pad) + "px";
      spot.style.width = (r.width + pad * 2) + "px";
      spot.style.height = (r.height + pad * 2) + "px";

      const cw = 320, ch = 155;
      let left = r.right + 16;
      if (left + cw > window.innerWidth - 12) left = r.left - cw - 16;
      if (left < 12) left = Math.max(12, Math.min(window.innerWidth - cw - 12, r.left));
      let top = r.top;
      if (top + ch > window.innerHeight - 12) top = Math.max(12, window.innerHeight - ch - 12);
      card.style.left = left + "px";
      card.style.top = top + "px";

      ov.querySelector("#hd-tc-buoc").textContent = `Tham quan giao diện · ${tourIdx + 1}/${TOUR_STEPS.length}`;
      ov.querySelector("#hd-tc-tieu").textContent = st.tieu;
      ov.querySelector("#hd-tc-mo").textContent = st.mo;
      ov.querySelector("#hd-tc-truoc").disabled = tourIdx === 0;
      ov.querySelector("#hd-tc-sau").textContent = tourIdx === TOUR_STEPS.length - 1 ? "Hoàn tất ✓" : "Tiếp →";
    }

    function batDauThamQuan() {
      tourIdx = 0;
      damBaoTour().hidden = false;
      veBuocTour();
    }

    function dungThamQuan() { if (tourOverlay) tourOverlay.hidden = true; }

    function tamDungChuot() {
      dong(); dongOb(null); dongHintTaiCho(); anHoverTip(); dungThamQuan();
      if (coachEl) coachEl.hidden = true;
    }
    return { mo, dong, batDauThamQuan, dungThamQuan, tamDungChuot };
  };
})(window);
