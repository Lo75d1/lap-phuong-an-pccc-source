// Module Cài đặt thông số chi tiết (0425d + 0427c SUA-30: dấu ? cho từng nhóm/ô + khung xem PDF nguồn offline)
// Lưu tự động vào localStorage ("pccc_cai_dat_v1"), áp dụng tức thì vào THONG_SO / MOC_DAU_KB / tốc độ mô phỏng / thoại, hỗ trợ Khôi phục mặc định & Xuất/Nhập JSON.
(function (global) {
  global.AppModules = global.AppModules || {};

  const KHOA_LUU = "pccc_cai_dat_v1";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function saoChep(o) { return JSON.parse(JSON.stringify(o)); }

  // Danh mục tài liệu nguồn cục bộ trong app/tai_lieu/ (khớp app/tai_lieu/DANH_MUC.json, chạy 100% offline)
  const TAI_LIEU = {
    tt37: {
      ten: "Thông tư 37/2025/TT-BCA (Công báo) — Điều 7 khoản 4",
      file: "tai_lieu/TT_37_2025_TT_BCA.pdf",
      trang_mo: 8,
      trang_goc: "tr. 8",
      url_goc: "https://congbao.chinhphu.vn"
    },
    qcvn06: {
      ten: "QCVN 06:2022/BXD (VBHN 92/2026/VBHN-BXD) — Phần 6, Mục 6.2.1",
      file: "tai_lieu/QCVN_06_2022_BXD_VBHN.pdf",
      trang_mo: 101,
      trang_goc: "tr. 101",
      url_goc: "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/10/92-vbhn-bxd.signed.pdf"
    },
    urfu2017: {
      ten: "УрФУ (2017) — Техника выполнения нормативов по ПСП (trích tr. 18–26)",
      file: "tai_lieu/URFU_2017_trich_doi_hinh.pdf",
      trang_mo: 4,
      trang_goc: "tr. 20",
      url_goc: "http://elar.urfu.ru/bitstream/10995/52370/1/978-5-321-02532-1_2017.pdf"
    },
    mchs2002: {
      ten: "М.И. Богданов và cs. (МЧС России, 2002) — Справочник по пожарной технике и тактике (trích tr. 86–96)",
      file: "tai_lieu/MCHS_2002_trich_lang_voi.pdf",
      trang_mo: 4,
      trang_goc: "Bảng 77–78 (tr. 88–89)",
      url_goc: "https://kursgo.ru/doc/Uch%20posobiya/Pozhar/12%20%D0%A1%D0%BF%D1%80%D0%B0%D0%B2%D0%BE%D1%87%D0%BD%D0%B8%D0%BA%20%D0%BF%D0%BE%20%D0%BF%D0%BE%D0%B6%D0%B0%D1%80%D0%BD%D0%BE%D0%B9%20%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B5%20%D0%B8%20%D1%82%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B5.pdf"
    },
    mchs2002_b84: {
      ten: "М.И. Богданов và cs. (МЧС России, 2002) — Справочник по пожарной технике и тактике (trích tr. 86–96)",
      file: "tai_lieu/MCHS_2002_trich_lang_voi.pdf",
      trang_mo: 9,
      trang_goc: "Bảng 84 (tr. 93)",
      url_goc: "https://kursgo.ru/doc/Uch%20posobiya/Pozhar/12%20%D0%A1%D0%BF%D1%80%D0%B0%D0%B2%D0%BE%D1%87%D0%BD%D0%B8%D0%BA%20%D0%BF%D0%BE%20%D0%BF%D0%BE%D0%B6%D0%B0%D1%80%D0%BD%D0%BE%D0%B9%20%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B5%20%D0%B8%20%D1%82%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B5.pdf"
    },
    strelov: {
      ten: "Стрелов А.В. — Расчет основных показателей тактических возможностей",
      file: "tai_lieu/Strelov_tactics.pdf",
      trang_mo: 2,
      trang_goc: "tr. 2",
      url_goc: "https://uchmao.ru/system/files/images/nauka/raschet_osnovnyh_pokazateley_harakterizuyushchih_takticheskie_vozmozhnosti_pozharnyh_podrazdeleniy_pri_tushenii_pozhara_v_zdaniyah_povyshennoy_etazhnosti.pdf"
    },
    sibpsa: {
      ten: "Сибирская ПСА ГПС МЧС России — Методические рекомендации «Пожарная тактика» (trích)",
      file: "tai_lieu/Sibpsa_taktika_trich.pdf",
      trang_mo: 2,
      trang_goc: "tr. 1–5",
      url_goc: "https://sibpsa.ru/docs/20.05.01/%D0%9C%D0%B5%D1%82%D0%BE%D0%B4%20%D0%BC%D0%B0%D1%82%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D1%8B/%D0%9C%D0%A0%20%D0%9F%D0%BE%D0%B6%D0%B0%D1%80%D0%BD%D0%B0%D1%8F%20%D1%82%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B0.pdf"
    }
  };

  // Giải thích sơ đồ minh họa của từng nhóm (nút ? trên tiêu đề nhóm)
  const HOI_NHOM = {
    trien_khai: "Sơ đồ chuỗi 6 bước từ lúc xe dừng hẳn đến khi tia nước phun ra khỏi đầu lăng. Đổi bất kỳ ô giây nào bên dưới, con số trên từng ô màu và tổng thời gian triển khai ở góc phải sẽ tự tính lại ngay.",
    xe_duong: "Sơ đồ mô tả hành trình xe chữa cháy từ đội tới hiện trường: xuất xe → chạy trên đường (tự kiểm bề rộng đường tối thiểu) → đỗ cách đám cháy khoảng an toàn. Khi đổi số bên dưới, sơ đồ cập nhật tức thì.",
    thuy_luc: "Sơ đồ đường thủy lực từ máy bơm trên xe qua đường vòi (có hệ số dự phòng cuộn vòi) tới đầu lăng cầm tay hoặc lăng giá. Số cột áp và lưu lượng phun trên sơ đồ phản ánh đúng giá trị bạn đang đặt.",
    mo_phong: "Sơ đồ 3 giai đoạn của đám cháy (Cháy lan → Khống chế → Đã dập tắt) kèm tốc độ phát mặc định và trạng thái thoại trên đầu chiến sĩ khi chạy Bước 4."
  };

  function docMacDinhTuHeThong(ctx) {
    const D = global.THONG_SO || {};
    const ts = (D.trien_khai && D.trien_khai.tham_so) || {};
    const H = D.hang || {};
    const lang = Array.isArray(D.lang) ? D.lang : [];
    const n13 = lang.find(l => l.ma === "N13");
    const n19 = lang.find(l => l.ma === "N19");
    const lay = (obj, k, def) => (obj && obj[k] && obj[k].gia_tri != null ? obj[k].gia_tri : def);
    return {
      // Tab 1: Triển khai đội hình
      muc_mac_dinh: lay(ts, "muc_mac_dinh", "gioi"),
      he_so_toc_do_tk: +lay(ts, "he_so_toc_do_tk", 1.0),
      kip_mac_dinh: +lay(ts, "kip_mac_dinh", 6),
      t_xuong_xe_s: +lay(ts, "t_xuong_xe_s", 3),
      t_lay_voi_s: +lay(ts, "t_lay_voi_s", 4),
      t_noi_chac_ba_s: +lay(ts, "t_noi_chac_ba_s", 6),
      t_ra_lang_s: +lay(ts, "t_ra_lang_s", 4),
      t_cho_nuoc_s: +lay(ts, "t_cho_nuoc_s", 6),
      t_deo_scba_s: +lay(ts, "t_deo_scba_s", 15),
      v_di_bo_voi_ms: +lay(ts, "v_di_bo_voi_ms", 2.5),
      v_rai_voi_b_ms: +lay(ts, "v_rai_voi_b_ms", 6),
      // Tab 2: Xe & Đường đi
      toc_do_xe: +lay(H, "toc_do_xe", 30),
      t_xuat_xe: +lay(H, "t_xuat_xe", 1.5),
      gian_cach_xe: +lay(H, "gian_cach_xe", 0.5),
      do_xe_cach_lua: +lay(H, "do_xe_cach_lua", 15),
      duong_xe_cc_toi_thieu: +lay(H, "duong_xe_cc_toi_thieu", 3.5),
      // Tab 3: Thủy lực & Lăng vòi
      H_bom_mac_dinh: +lay(H, "H_bom_mac_dinh", 100),
      H_lang_cam_tay: +lay(H, "H_lang_cam_tay", 40),
      H_lang_gia: +lay(H, "H_lang_gia", 60),
      he_so_tuyen: +lay(H, "he_so_tuyen", 1.2),
      Q_lang_n13: (n13 && Array.isArray(n13.Q) && n13.Q[1] != null) ? +n13.Q[1] : 3.7,
      Q_lang_n19: (n19 && Array.isArray(n19.Q) && n19.Q[1] != null) ? +n19.Q[1] : 7.4,
      Q_lang_bot: 5.7,
      // Tab 4: Đám cháy & Mô phỏng
      t_dap_tat_sau_kc_phut: (ctx && ctx.MOC_DAU_KB && ctx.MOC_DAU_KB.t_dap_tat_sau_kc_phut != null) ? +ctx.MOC_DAU_KB.t_dap_tat_sau_kc_phut : 2.0,
      toc_do_mac_dinh: 3,
      thoai_mac_dinh: true,
      co_nguoi: 1.3, // 0426cl2: ní chốt 09/12 "mặc định 1,3 lần, người hơi nhỏ khó nhìn"
      co_vat_the: 1.0, // 0426x: cỡ vật thể trên bản đồ (xe, xuồng, thiết bị, cổng, vật cản, trụ nước)
    };
  }

  const TABS = [
    {
      id: "trien_khai", ten: "Triển khai đội hình",
      muc: [
        {
          k: "muc_mac_dinh", ten: "Mức thành thạo đội hình", loai: "select",
          opt: [["gioi", "Giỏi (nhanh chuẩn)"], ["kha", "Khá"], ["dat", "Đạt"]],
          la_gi: "Mức xếp loại định mức huấn luyện rải vòi chữa cháy của tiểu đội (Giỏi / Khá / Đạt).",
          anh_huong: "Thời gian triển khai đội hình và phút ra nước đầu tiên của mỗi lăng.",
          mac_dinh_chu: "Giỏi (nhanh chuẩn)",
          nguon: "urfu2017",
          trich: "УрФУ (2017), tr. 20: định mức rải 3 cuộn vòi D77 — Giỏi 45 s, Khá 50 s, Đạt 55 s."
        },
        {
          k: "he_so_toc_do_tk", ten: "Hệ số tốc độ triển khai", dv: "×", min: 0.5, max: 1.5, step: 0.05,
          la_gi: "Hệ số nhân điều chỉnh nhanh/chậm toàn bộ các bước rải vòi và lắp lăng.",
          anh_huong: "Tổng thời gian triển khai đội hình của tất cả các xe chữa cháy.",
          mac_dinh_chu: "1,0×", gia_dinh: true
        },
        {
          k: "kip_mac_dinh", ten: "Số chiến sĩ mặc định / xe", dv: "người", min: 2, max: 8, step: 1,
          la_gi: "Quân số mặc định trên mỗi xe chữa cháy mới thả ra bản đồ (Chỉ huy, Lái xe, Số 1–4).",
          anh_huong: "Tốc độ rải vòi, khả năng chia nhiều lăng và số người vừa chữa cháy vừa cứu nạn.",
          mac_dinh_chu: "6 người", gia_dinh: true
        },
        {
          k: "v_rai_voi_b_ms", ten: "Tốc độ rải vòi B", dv: "m/s", min: 1, max: 6, step: 0.1,
          la_gi: "Tốc độ cố định khi rải vòi B, tính theo chiều dài thực trên bản đồ.",
          anh_huong: "Vòi B cuộn, vòi B gấp và các nhánh B tách từ ba chạc, kể cả sau khi thu lăng A.",
          mac_dinh_chu: "6 m/s", gia_dinh: true
        },
        {
          k: "v_di_bo_voi_ms", ten: "Tốc độ chạy/rải vòi", dv: "m/s", min: 1.0, max: 5.0, step: 0.1,
          la_gi: "Tốc độ di chuyển bộ của chiến sĩ khi chạy mang cuộn vòi và rải vòi trên hiện trường.",
          anh_huong: "Thời gian rải tuyến vòi dài và thời gian chạy cắt cầu dao / cứu nạn.",
          mac_dinh_chu: "2,5 m/s", gia_dinh: true
        },
        {
          k: "t_xuong_xe_s", ten: "Mở cửa xuống xe", dv: "giây", min: 1, max: 20, step: 1,
          la_gi: "Khoảng thời gian từ lúc xe dừng hẳn tại vị trí đỗ đến khi chiến sĩ bước xuống mặt đất.",
          anh_huong: "Mốc bắt đầu toàn bộ các thao tác triển khai của kíp xe.",
          mac_dinh_chu: "3 giây", gia_dinh: true
        },
        {
          k: "t_lay_voi_s", ten: "Mở khoang lấy vòi/lăng", dv: "giây", min: 1, max: 20, step: 1,
          la_gi: "Thời gian mở cửa khoang xe lấy cuộn vòi, ba chạc và lăng phun.",
          anh_huong: "Thời gian triển khai trước khi bắt đầu chạy rải vòi.",
          mac_dinh_chu: "4 giây", gia_dinh: true
        },
        {
          k: "t_noi_chac_ba_s", ten: "Đặt & nối chạc ba", dv: "giây", min: 2, max: 30, step: 1,
          la_gi: "Thời gian đặt bộ chạc ba ở cuối đường vòi chính và khớp nối các đầu vòi nhánh.",
          anh_huong: "Thời gian ra nước của các đội hình dùng ba chạc (2 lăng B, A + 2B).",
          mac_dinh_chu: "6 giây", gia_dinh: true
        },
        {
          k: "t_ra_lang_s", ten: "Lắp lăng vào đầu vòi", dv: "giây", min: 1, max: 20, step: 1,
          la_gi: "Thời gian khớp nối đầu lăng vào cuộn vòi cuối và vào tư thế cầm lăng hướng về đám cháy.",
          anh_huong: "Mốc sẵn sàng nhận nước của từng lăng phun.",
          mac_dinh_chu: "4 giây", gia_dinh: true
        },
        {
          k: "t_cho_nuoc_s", ten: "Mở bơm & nước tới lăng", dv: "giây", min: 2, max: 30, step: 1,
          la_gi: "Thời gian lái xe đóng bơm, tăng áp và nước điền đầy tuyến vòi tới miệng lăng.",
          anh_huong: "Thời điểm tia nước bắt đầu phun vào đám cháy và bắt đầu tiêu thụ nước téc.",
          mac_dinh_chu: "6 giây", gia_dinh: true
        },
        {
          k: "t_deo_scba_s", ten: "Đeo mặt nạ cách ly (SCBA)", dv: "giây", min: 5, max: 45, step: 1,
          la_gi: "Thời gian chiến sĩ đeo bình thở và kiểm tra kín mặt nạ cách ly trước khi vào vùng khói độc.",
          anh_huong: "Cộng thêm vào thời gian triển khai khi xe bật tùy chọn Kíp đeo mặt nạ SCBA.",
          mac_dinh_chu: "15 giây", gia_dinh: true
        },
      ]
    },
    {
      id: "xe_duong", ten: "Xe & Đường đi",
      muc: [
        {
          k: "toc_do_xe", ten: "Tốc độ xe trung bình", dv: "km/h", min: 10, max: 80, step: 1,
          la_gi: "Tốc độ cơ động trung bình của xe chữa cháy từ vị trí xuất phát đến điểm đỗ gần hiện trường.",
          anh_huong: "Phút xe tới hiện trường (t_đến) và diện tích đám cháy lan trước khi có nước.",
          mac_dinh_chu: "30 km/h",
          nguon: "sibpsa",
          trich: "Сибирская ПСА ГПС МЧС России (Пожарная тактика): tốc độ trung bình tính toán cơ động xe chữa cháy trong đô thị."
        },
        {
          k: "t_xuat_xe", ten: "Thời gian xuất xe", dv: "phút", min: 0.2, max: 5, step: 0.1,
          la_gi: "Thời gian từ khi có lệnh báo động đến khi xe chữa cháy nổ máy rời khỏi đơn vị.",
          anh_huong: "Cộng thẳng vào phút xe tới hiện trường của mọi xe tính tự động.",
          mac_dinh_chu: "1,5 phút (90 giây)",
          nguon: "tt37",
          trich: "Thông tư 37/2025/TT-BCA, Điều 7 khoản 4: thời gian xuất xe chữa cháy không quá 90 giây (1,5 phút)."
        },
        {
          k: "gian_cach_xe", ten: "Giãn cách giữa các xe", dv: "phút", min: 0.1, max: 3, step: 0.1,
          la_gi: "Độ trễ thời gian xuất phát giữa xe đi sau so với xe đi trước trong cùng đội hình.",
          anh_huong: "Thứ tự và giờ tới hiện trường của Xe 2, Xe 3…",
          mac_dinh_chu: "0,5 phút", gia_dinh: true
        },
        {
          k: "do_xe_cach_lua", ten: "Khoảng cách đỗ xe an toàn", dv: "m", min: 5, max: 50, step: 1,
          la_gi: "Khoảng cách tối thiểu từ vị trí xe tự đỗ tới tâm đám cháy để tránh bức xạ nhiệt và sập đổ.",
          anh_huong: "Điểm dừng tự động của xe và chiều dài tuyến vòi cần rải.",
          mac_dinh_chu: "15 m", gia_dinh: true
        },
        {
          k: "duong_xe_cc_toi_thieu", ten: "Bề rộng đường tối thiểu", dv: "m", min: 2.5, max: 6, step: 0.1,
          la_gi: "Bề rộng thông thủy tối thiểu của mặt đường để xe chữa cháy tiêu chuẩn đi lọt vào hiện trường.",
          anh_huong: "Quyết định xe có vào được kiệt/hẻm hay phải dừng ngoài đường lớn kéo vòi bộ.",
          mac_dinh_chu: "3,5 m",
          nguon: "qcvn06",
          trich: "QCVN 06:2022/BXD (VBHN), Mục 6.2.1: chiều rộng thông thủy của mặt đường cho xe chữa cháy không nhỏ hơn 3,5 m."
        },
      ]
    },
    {
      id: "thuy_luc", ten: "Thủy lực & Lăng vòi",
      muc: [
        {
          k: "H_bom_mac_dinh", ten: "Áp lực bơm mặc định", dv: "m", min: 50, max: 150, step: 5,
          la_gi: "Cột áp công tác tính toán tại họng đẩy máy bơm xe chữa cháy (tính bằng mét cột nước).",
          anh_huong: "Tầm vươn tuyến vòi tối đa và cảnh báo vượt áp khi kéo vòi quá dài.",
          mac_dinh_chu: "100 m cột nước",
          nguon: "strelov",
          trich: "Стрелов А.В.: cột áp tính toán tiêu chuẩn trên máy bơm chữa cháy H_b = 100 m cột nước."
        },
        {
          k: "H_lang_cam_tay", ten: "Cột áp lăng cầm tay", dv: "m", min: 20, max: 70, step: 5,
          la_gi: "Cột áp làm việc yêu cầu ngay tại đầu lăng B (N13) hoặc lăng A (N19) cầm tay.",
          anh_huong: "Lưu lượng phun thực tế Q và áp lực bơm cần thiết trên đường vòi.",
          mac_dinh_chu: "40 m cột nước (0,4 MPa)",
          nguon: "mchs2002",
          trich: "Справочник по пожарной технике и тактике (МЧС России, 2002), Bảng 78 (tr. 88): chế độ làm việc tiêu chuẩn lăng cầm tay ở áp suất 4 atm (40 m)."
        },
        {
          k: "H_lang_gia", ten: "Cột áp lăng giá", dv: "m", min: 30, max: 100, step: 5,
          la_gi: "Cột áp làm việc yêu cầu tại đầu lăng giá (lăng cố định trên nóc xe hoặc giá di động).",
          anh_huong: "Lưu lượng phun và áp lực bơm yêu cầu cho đội hình lăng giá.",
          mac_dinh_chu: "60 m cột nước (0,6 MPa)",
          nguon: "mchs2002",
          trich: "Справочник по пожарной технике и тактике (МЧС России, 2002), tr. 88–89: áp suất làm việc tiêu chuẩn lăng giá 6 atm (60 m)."
        },
        {
          k: "he_so_tuyen", ten: "Hệ số dự phòng đường vòi", dv: "×", min: 1.0, max: 1.5, step: 0.05,
          la_gi: "Hệ số nhân chiều dài thẳng để bù độ uốn lượn, tránh chướng ngại vật khi rải vòi thực tế: n = làm tròn lên(k × L / 20).",
          anh_huong: "Số cuộn vòi 20 m cần rải và tổn thất cột áp dọc đường vòi.",
          mac_dinh_chu: "1,2×",
          nguon: "mchs2002_b84",
          trich: "Справочник по пожарной технике и тактике (МЧС России, 2002), tr. 93: công thức tính số cuộn vòi và tổn thất áp h = n·S·Q²."
        },
        {
          k: "Q_lang_n13", ten: "Lưu lượng lăng B (40 m)", dv: "L/s", min: 2.0, max: 6.0, step: 0.1,
          la_gi: "Lưu lượng nước phun ra của 1 lăng B cầm tay đường kính miệng 13 mm (RS-50 / N13) ở cột áp 40 m.",
          anh_huong: "Tổng lưu lượng phun vào lửa, thời điểm khống chế đám cháy và tốc độ cạn nước téc.",
          mac_dinh_chu: "3,7 L/s",
          nguon: "mchs2002",
          trich: "Таблица 78 (tr. 88): РС-50 (сплошная струя, давление 4 атм) = 3,7 л/с."
        },
        {
          k: "Q_lang_n19", ten: "Lưu lượng lăng A (40 m)", dv: "L/s", min: 4.0, max: 12.0, step: 0.1,
          la_gi: "Lưu lượng nước phun ra của 1 lăng A cầm tay đường kính miệng 19 mm (RS-70 / N19) ở cột áp 40 m.",
          anh_huong: "Tổng lưu lượng phun của đội hình 1–2 lăng A và thời gian hết nước téc.",
          mac_dinh_chu: "7,4 L/s",
          nguon: "mchs2002",
          trich: "Bảng 78 MCHS 2002 (tr. 88) & ГОСТ Р 53331-2009 Bảng 1: DN 70 (đầu lăng 19 mm) tại 0,4 MPa đạt ≥ 7,4 л/с."
        },
        {
          k: "Q_lang_bot", ten: "Lưu lượng lăng bọt LPB-600", dv: "L/s", min: 3.0, max: 10.0, step: 0.1,
          la_gi: "Lưu lượng dung dịch tạo bọt (nước + chất tạo bọt 6%) của 1 lăng bọt LPB-600 / ГПС-600 ở áp 0,4–0,6 MPa.",
          anh_huong: "Diện tích phủ bọt dập đám cháy xăng dầu và tốc độ tiêu thụ nước téc khi chọn chế độ Phun bọt.",
          mac_dinh_chu: "5,7 L/s (≈ 6 L/s dung dịch)",
          nguon: "mchs2002",
          trich: "Справочник МЧС 2002, Bảng 68 (tr. 78): ГПС-600 hoạt động ở 0,4–0,6 MPa, lưu lượng ~5,64 L/s nước + 0,36 L/s chất tạo bọt."
        },
      ]
    },
    {
      id: "mo_phong", ten: "Đám cháy & Mô phỏng",
      muc: [
        {
          k: "t_dap_tat_sau_kc_phut", ten: "Thời gian dập tắt sau khống chế", dv: "phút", min: 0.5, max: 10, step: 0.5,
          la_gi: "Khoảng thời gian phun làm mát và dập tàn từ mốc khống chế (Q_phun ≥ Q_cần) đến khi dập tắt hoàn toàn.",
          anh_huong: "Thời điểm đám cháy chuyển trạng thái 'Đã dập tắt' và ngừng tiêu thụ nước trên biểu đồ.",
          mac_dinh_chu: "2,0 phút", gia_dinh: true
        },
        {
          k: "toc_do_mac_dinh", ten: "Tốc độ phát mặc định", loai: "select",
          opt: [["1", "1× (giây thật)"], ["3", "3× (vừa mắt)"], ["10", "10× (nhanh gọn)"], ["20", "20× (nhanh)"], ["30", "30× (tua nhanh)"]],
          la_gi: "Tốc độ chạy đồng hồ mô phỏng chọn sẵn khi bạn bấm Bắt đầu sang Bước 4.",
          anh_huong: "Tốc độ xem trực quan của diễn tập (không làm thay đổi kết quả tính thủy lực).",
          mac_dinh_chu: "3× (vừa mắt)", gia_dinh: true
        },
        {
          k: "co_nguoi", ten: "Cỡ hình người trên bản đồ", dv: "×", min: 0.6, max: 2.5, step: 0.1,
          la_gi: "Hệ số phóng to / thu nhỏ biểu tượng chiến sĩ, lực lượng cơ sở và nạn nhân trên bản đồ.",
          anh_huong: "Kích thước hiển thị hình người ở Bước 2–3 và khi chạy diễn tập Bước 4.",
          mac_dinh_chu: "1,3×", gia_dinh: true
        },
        {
          k: "co_vat_the", ten: "Cỡ vật thể trên bản đồ", dv: "×", min: 0.5, max: 2.0, step: 0.1,
          la_gi: "Hệ số phóng to / thu nhỏ xe chữa cháy, xe chuyên dụng, xuồng, trụ nước, cổng và vật cản.",
          anh_huong: "Kích thước hiển thị phương tiện và thiết bị ở cả Bước 2–3 lẫn Bước 4.",
          mac_dinh_chu: "1,0×", gia_dinh: true
        },
        {
          k: "thoai_mac_dinh", ten: "Bật bong bóng thoại trên đầu chiến sĩ", loai: "checkbox",
          la_gi: "Hiển thị khẩu lệnh ngắn (2–3 chữ như 'Triển khai!', 'Ra nước!') trên đầu chiến sĩ lúc diễn tập.",
          anh_huong: "Trạng thái bật/tắt mặc định của nút Thoại ở thanh đáy Bước 4.",
          mac_dinh_chu: "Đang bật", gia_dinh: true
        },
      ]
    }
  ];

  // Khung xem PDF tài liệu nguồn ngay trong app (chạy 100% offline, cả trên trình duyệt lẫn exe)
  let pdfModal = null;
  function moTaiLieuPdf(tlKey, trangOverride) {
    const tl = TAI_LIEU[tlKey];
    if (!tl) return;
    const trang = trangOverride || tl.trang_mo || 1;
    const urlPdf = `${tl.file}#page=${trang}`;
    if (!pdfModal) {
      pdfModal = document.createElement("div");
      pdfModal.id = "cd-pdf-modal";
      pdfModal.hidden = true;
      pdfModal.innerHTML = `
        <div class="cd-pdf-hop" role="dialog" aria-modal="true" aria-label="Xem tài liệu nguồn PCCC">
          <div class="cd-pdf-dau">
            <div class="cd-pdf-tieu"><b id="cd-pdf-ten"></b><small id="cd-pdf-url"></small></div>
            <div class="cd-pdf-nut">
              <a id="cd-pdf-tab" class="cd-nut" target="_blank" rel="noopener">Mở tab mới ↗</a>
              <button type="button" class="cd-dong" id="cd-pdf-dong" title="Đóng (Esc)">✕</button>
            </div>
          </div>
          <iframe id="cd-pdf-frame" class="cd-pdf-frame" title="Nội dung tài liệu PDF"></iframe>
        </div>
      `;
      document.body.appendChild(pdfModal);
      const dongPdf = () => {
        if (!pdfModal) return;
        pdfModal.hidden = true;
        const fr = pdfModal.querySelector("#cd-pdf-frame");
        if (fr) fr.src = "about:blank";
      };
      pdfModal.addEventListener("click", e => { if (e.target === pdfModal) dongPdf(); });
      pdfModal.querySelector("#cd-pdf-dong").onclick = dongPdf;
      document.addEventListener("keydown", e => {
        if (e.key === "Escape" && pdfModal && !pdfModal.hidden) { e.stopPropagation(); dongPdf(); }
      }, true);
    }
    pdfModal.querySelector("#cd-pdf-ten").textContent = `${tl.ten} (${tl.trang_goc})`;
    pdfModal.querySelector("#cd-pdf-url").textContent = `Bản gốc: ${tl.url_goc}`;
    pdfModal.querySelector("#cd-pdf-tab").href = urlPdf;
    const fr = pdfModal.querySelector("#cd-pdf-frame");
    fr.src = urlPdf;
    pdfModal.hidden = false;
  }

  function dungTheHoi(f) {
    const tl = f.nguon ? TAI_LIEU[f.nguon] : null;
    const nguonHtml = tl
      ? `<b>${esc(f.mac_dinh_chu || "")}</b> — ${esc(tl.ten)} (${esc(tl.trang_goc)})`
      : `<b>${esc(f.mac_dinh_chu || "")}</b> · <span class="cd-gd-badge">giả định</span> <small>(chưa có nguồn quy chuẩn chính thức trong bảng CSV)</small>`;
    const trichHtml = f.trich ? `<div class="cd-hoi-dong"><b>Trích:</b> <em>“${esc(f.trich)}”</em></div>` : "";
    const nutPdfHtml = tl
      ? `<div class="cd-hoi-chan"><button type="button" class="cd-nut-tl" data-mo-tl="${esc(f.nguon)}">📄 Mở tài liệu (${esc(tl.trang_goc)})</button><span class="cd-hoi-url">Bản gốc: ${esc(tl.url_goc)}</span></div>`
      : "";
    return `
      <div class="cd-hoi-dong"><b>Là gì:</b> ${esc(f.la_gi || "")}</div>
      <div class="cd-hoi-dong"><b>Ảnh hưởng tới:</b> ${esc(f.anh_huong || "")}</div>
      <div class="cd-hoi-dong"><b>Mặc định &amp; nguồn:</b> ${nguonHtml}</div>
      ${trichHtml}
      ${nutPdfHtml}
    `;
  }

  global.AppModules.taoCaiDat = function taoCaiDat(ctx) {
    const macDinh = docMacDinhTuHeThong(ctx);
    let hienTai = saoChep(macDinh);
    let modal = null;
    let hoiDangMo = null; // key ô hoặc "nhom:<id>" đang mở thẻ ?

    function apDungVaoHeThong(cfg, tuKhoiDong) {
      const D = global.THONG_SO;
      if (D && D.trien_khai && D.trien_khai.tham_so) {
        const ts = D.trien_khai.tham_so;
        const ganTS = (k, v) => { if (!ts[k]) ts[k] = { gia_tri: v, gia_dinh: true }; else ts[k].gia_tri = v; };
        ganTS("muc_mac_dinh", cfg.muc_mac_dinh || "gioi");
        ganTS("he_so_toc_do_tk", Math.max(0.5, Math.min(1.5, +cfg.he_so_toc_do_tk || 1.0)));
        ganTS("kip_mac_dinh", Math.max(2, Math.min(8, Math.round(+cfg.kip_mac_dinh || 6))));
        ganTS("t_xuong_xe_s", Math.max(1, +cfg.t_xuong_xe_s || 3));
        ganTS("t_lay_voi_s", Math.max(1, +cfg.t_lay_voi_s || 4));
        ganTS("t_noi_chac_ba_s", Math.max(1, +cfg.t_noi_chac_ba_s || 6));
        ganTS("t_ra_lang_s", Math.max(1, +cfg.t_ra_lang_s || 4));
        ganTS("t_cho_nuoc_s", Math.max(1, +cfg.t_cho_nuoc_s || 6));
        ganTS("t_deo_scba_s", Math.max(5, +cfg.t_deo_scba_s || 15));
        ganTS("v_di_bo_voi_ms", Math.max(0.8, +cfg.v_di_bo_voi_ms || 2.5));
        ganTS("v_rai_voi_b_ms", Math.max(1, Math.min(6, +cfg.v_rai_voi_b_ms || macDinh.v_rai_voi_b_ms)));
      }
      if (D && D.hang) {
        const ganH = (k, v) => { if (D.hang[k]) D.hang[k].gia_tri = v; };
        ganH("toc_do_xe", Math.max(5, +cfg.toc_do_xe || 30));
        ganH("t_xuat_xe", Math.max(0.1, +cfg.t_xuat_xe || 1.5));
        ganH("gian_cach_xe", Math.max(0.05, +cfg.gian_cach_xe || 0.5));
        ganH("do_xe_cach_lua", Math.max(3, +cfg.do_xe_cach_lua || 15));
        ganH("duong_xe_cc_toi_thieu", Math.max(2.0, +cfg.duong_xe_cc_toi_thieu || 3.5));
        ganH("H_bom_mac_dinh", Math.max(30, +cfg.H_bom_mac_dinh || 100));
        ganH("H_lang_cam_tay", Math.max(15, +cfg.H_lang_cam_tay || 40));
        ganH("H_lang_gia", Math.max(20, +cfg.H_lang_gia || 60));
        ganH("he_so_tuyen", Math.max(1.0, +cfg.he_so_tuyen || 1.2));
      }
      if (D && Array.isArray(D.lang)) {
        const capQ = (ma, q40) => {
          const l = D.lang.find(x => x.ma === ma);
          if (!l || !Array.isArray(l.Q) || l.Q.length < 3 || !q40) return;
          const goc = l.Q[1] || q40;
          const ty = q40 / goc;
          l.Q = l.Q.map((v, i) => i === 1 ? Math.round(q40 * 100) / 100 : Math.round(v * ty * 100) / 100);
        };
        capQ("N13", +cfg.Q_lang_n13);
        capQ("N19", +cfg.Q_lang_n19);
      }
      if (ctx && ctx.MOC_DAU_KB) {
        ctx.MOC_DAU_KB.t_dap_tat_sau_kc_phut = Math.max(0.2, +cfg.t_dap_tat_sau_kc_phut || 2.0);
      }
      if (ctx && typeof ctx.datTocDo === "function" && cfg.toc_do_mac_dinh) {
        ctx.datTocDo(+cfg.toc_do_mac_dinh);
      }
      global.CO_NGUOI = Math.max(0.6, Math.min(2.5, +cfg.co_nguoi || 1.3));
      global.CO_VAT_THE = Math.max(0.5, Math.min(2.0, +cfg.co_vat_the || 1.0));
      if (ctx && typeof ctx.datThoai === "function") {
        ctx.datThoai(!!cfg.thoai_mac_dinh);
      }
      if (!tuKhoiDong && ctx && typeof ctx.apDungLai === "function") {
        ctx.apDungLai();
      }
    }

    function napTuBoNho() {
      try {
        const raw = global.localStorage && global.localStorage.getItem(KHOA_LUU);
        if (!raw) return;
        const daLuu = JSON.parse(raw);
        if (daLuu && typeof daLuu === "object") {
          hienTai = Object.assign(saoChep(macDinh), daLuu);
          if (!daLuu.phien_ban_voi_b && +daLuu.v_rai_voi_b_ms === 3) {
            hienTai.v_rai_voi_b_ms = macDinh.v_rai_voi_b_ms;
            luuVaoBoNho(hienTai);
          }
          apDungVaoHeThong(hienTai, true);
        }
      } catch (_) {}
    }

    function luuVaoBoNho(cfg) {
      try {
        if (global.localStorage) global.localStorage.setItem(KHOA_LUU, JSON.stringify({ ...cfg, phien_ban_voi_b: 2 }));
      } catch (_) {}
    }

    function damBaoModal() {
      if (modal) return modal;
      modal = document.createElement("div");
      modal.id = "cd-modal";
      modal.hidden = true;
      modal.innerHTML = `
        <div class="cd-hop" role="dialog" aria-modal="true" aria-label="Cài đặt thông số chi tiết">
          <div class="cd-dau">
            <div>
              <h2>⚙ Cài đặt thông số chi tiết</h2>
              <small>Bấm nút <b>?</b> cạnh từng mục hoặc từng ô để xem giải thích, nguồn trích dẫn và mở tài liệu gốc offline.</small>
            </div>
            <button type="button" class="cd-dong" id="cd-dong" title="Đóng">✕</button>
          </div>
          <div class="cd-than" id="cd-than"></div>
          <div class="cd-chan">
            <div class="cd-chan-trai">
              <button type="button" class="cd-nut" id="cd-mac-dinh" title="Đặt lại toàn bộ thông số về mặc định gốc">↺ Khôi phục mặc định</button>
              <button type="button" class="cd-nut" id="cd-xuat">Xuất JSON</button>
              <button type="button" class="cd-nut" onclick="window.moCongDong&&window.moCongDong()" title="Mã QR nhóm Zalo và trang tải về">👥 Cộng đồng</button>
              <label class="cd-nut" style="cursor:pointer">Nhập JSON<input type="file" id="cd-nhap" accept=".json" hidden></label>
            </div>
            <div class="cd-chan-phai">
              <button type="button" class="cd-nut" id="cd-huy">Hủy</button>
              <button type="button" class="cd-nut pri" id="cd-luu">Lưu &amp; áp dụng</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      modal.addEventListener("click", e => { if (e.target === modal) dong(); });
      modal.querySelector("#cd-dong").onclick = dong;
      modal.querySelector("#cd-huy").onclick = dong;
      modal.querySelector("#cd-luu").onclick = () => {
        thuThapDangMo();
        hienTai = saoChep(nhapTam);
        luuVaoBoNho(hienTai);
        apDungVaoHeThong(hienTai, false);
        dong();
        if (ctx && ctx.nhac) ctx.nhac("Đã lưu và áp dụng cài đặt thông số chi tiết!", 3000);
      };
      modal.querySelector("#cd-mac-dinh").onclick = () => {
        nhapTam = saoChep(macDinh);
        veNoiDung();
        if (ctx && ctx.nhac) ctx.nhac("Đã đặt lại thông số mặc định. Bấm 'Lưu & áp dụng' để chốt.", 3500);
      };
      modal.querySelector("#cd-xuat").onclick = () => {
        thuThapDangMo();
        const blob = new Blob([JSON.stringify(nhapTam, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "cai_dat_pccc.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        if (global.AppModules && global.AppModules.baoLuuFile) global.AppModules.baoLuuFile("cai_dat_pccc.json", "Cài đặt thông số");
      };
      modal.querySelector("#cd-nhap").onchange = async e => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        try {
          const obj = JSON.parse(await f.text());
          nhapTam = Object.assign(saoChep(macDinh), obj);
          veNoiDung();
          if (ctx && ctx.nhac) ctx.nhac("Đã nạp file cấu hình. Bấm 'Lưu & áp dụng' để sử dụng.", 3500);
        } catch (_) {
          if (ctx && ctx.nhac) ctx.nhac("⚠ File cấu hình JSON không hợp lệ.", 3500);
        }
        e.target.value = "";
      };
      return modal;
    }

    let nhapTam = saoChep(hienTai);

    function thuThapDangMo() {
      if (!modal) return;
      modal.querySelectorAll("[data-cd-k]").forEach(el => {
        const k = el.dataset.cdK;
        if (el.type === "checkbox") nhapTam[k] = !!el.checked;
        else if (el.tagName === "SELECT") nhapTam[k] = el.dataset.cdNum === "1" ? +el.value : el.value;
        else {
          let v = el.value === "" ? NaN : +el.value;
          if (!isFinite(v)) v = +nhapTam[k];
          const mn = el.min !== "" ? +el.min : -Infinity, mx = el.max !== "" ? +el.max : Infinity;
          v = Math.min(mx, Math.max(mn, v));
          if (isFinite(v)) { nhapTam[k] = v; el.value = v; }
        }
      });
    }

    function veMinhHoaNhom(id, cfg) {
      if (id === "trien_khai") {
        const hs = +cfg.he_so_toc_do_tk || 1;
        const tong = Math.round(((+cfg.t_xuong_xe_s || 3) + (+cfg.t_lay_voi_s || 4) + (+cfg.t_noi_chac_ba_s || 6) + (+cfg.t_ra_lang_s || 4) + (+cfg.t_cho_nuoc_s || 6)) / hs + 20 / (+cfg.v_rai_voi_b_ms || macDinh.v_rai_voi_b_ms));
        return `<svg viewBox="0 0 740 74" class="cd-svg" aria-hidden="true">
          <rect x="0" y="0" width="740" height="74" rx="8" fill="#f8fafc" stroke="#e2e8f0"/>
          <g font-family="Segoe UI,Arial,sans-serif" font-size="11" fill="#0f172a">
            <rect x="12" y="18" width="96" height="36" rx="6" fill="#dbeafe" stroke="#3b82f6"/><text x="60" y="34" text-anchor="middle" font-weight="700">1. Xuống xe</text><text x="60" y="48" text-anchor="middle" fill="#1d4ed8">${cfg.t_xuong_xe_s}s</text>
            <path d="M108 36 L124 36" stroke="#64748b" stroke-width="1.6" marker-end="url(#cd-arr)"/>
            <rect x="126" y="18" width="96" height="36" rx="6" fill="#e0e7ff" stroke="#6366f1"/><text x="174" y="34" text-anchor="middle" font-weight="700">2. Lấy vòi</text><text x="174" y="48" text-anchor="middle" fill="#4338ca">${cfg.t_lay_voi_s}s</text>
            <path d="M222 36 L238 36" stroke="#64748b" stroke-width="1.6"/>
            <rect x="240" y="18" width="106" height="36" rx="6" fill="#fef3c7" stroke="#f59e0b"/><text x="293" y="34" text-anchor="middle" font-weight="700">3. Rải vòi B</text><text x="293" y="48" text-anchor="middle" fill="#b45309">20 m · ${cfg.v_rai_voi_b_ms} m/s</text>
            <path d="M346 36 L362 36" stroke="#64748b" stroke-width="1.6"/>
            <rect x="364" y="18" width="96" height="36" rx="6" fill="#fce7f3" stroke="#ec4899"/><text x="412" y="34" text-anchor="middle" font-weight="700">4. Chạc ba</text><text x="412" y="48" text-anchor="middle" fill="#be185d">${cfg.t_noi_chac_ba_s}s</text>
            <path d="M460 36 L476 36" stroke="#64748b" stroke-width="1.6"/>
            <rect x="478" y="18" width="96" height="36" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="526" y="34" text-anchor="middle" font-weight="700">5. Ra lăng</text><text x="526" y="48" text-anchor="middle" fill="#15803d">${cfg.t_ra_lang_s}s + ${cfg.t_cho_nuoc_s}s</text>
            <path d="M574 36 L590 36" stroke="#64748b" stroke-width="1.6"/>
            <rect x="592" y="14" width="136" height="44" rx="7" fill="#047857"/><text x="660" y="33" text-anchor="middle" font-weight="700" fill="#fff">💧 Phun nước!</text><text x="660" y="49" text-anchor="middle" fill="#d1fae5">~${tong}s (SCBA +${cfg.t_deo_scba_s}s)</text>
          </g>
        </svg>`;
      }
      if (id === "xe_duong") {
        return `<svg viewBox="0 0 740 72" class="cd-svg" aria-hidden="true">
          <rect x="0" y="0" width="740" height="72" rx="8" fill="#f8fafc" stroke="#e2e8f0"/>
          <rect x="20" y="34" width="700" height="22" rx="4" fill="#cbd5e1"/>
          <line x1="20" y1="45" x2="720" y2="45" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="8 6"/>
          <g font-family="Segoe UI,Arial,sans-serif" font-size="11" fill="#0f172a">
            <rect x="26" y="10" width="138" height="22" rx="5" fill="#fee2e2" stroke="#ef4444"/><text x="95" y="25" text-anchor="middle" font-weight="700" fill="#b91c1c">Xuất xe: ${cfg.t_xuat_xe} phút</text>
            <rect x="184" y="10" width="184" height="22" rx="5" fill="#dbeafe" stroke="#2563eb"/><text x="276" y="25" text-anchor="middle" font-weight="700" fill="#1e40af">Chạy ${cfg.toc_do_xe} km/h · Đường ≥ ${cfg.duong_xe_cc_toi_thieu} m</text>
            <rect x="388" y="10" width="152" height="22" rx="5" fill="#fef3c7" stroke="#f59e0b"/><text x="464" y="25" text-anchor="middle" font-weight="700" fill="#b45309">Giãn cách +${cfg.gian_cach_xe}' / xe</text>
            <rect x="560" y="10" width="158" height="22" rx="5" fill="#dcfce7" stroke="#16a34a"/><text x="639" y="25" text-anchor="middle" font-weight="700" fill="#166534">Đỗ cách lửa ≥ ${cfg.do_xe_cach_lua} m</text>
          </g>
        </svg>`;
      }
      if (id === "thuy_luc") {
        return `<svg viewBox="0 0 740 72" class="cd-svg" aria-hidden="true">
          <rect x="0" y="0" width="740" height="72" rx="8" fill="#f8fafc" stroke="#e2e8f0"/>
          <g font-family="Segoe UI,Arial,sans-serif" font-size="11" fill="#0f172a">
            <rect x="18" y="16" width="136" height="40" rx="7" fill="#fee2e2" stroke="#dc2626"/><text x="86" y="33" text-anchor="middle" font-weight="700" fill="#991b1b">🚒 Bơm xe</text><text x="86" y="48" text-anchor="middle" fill="#b91c1c">Áp H = ${cfg.H_bom_mac_dinh} m</text>
            <line x1="154" y1="36" x2="360" y2="36" stroke="#2563eb" stroke-width="5" stroke-linecap="round"/>
            <rect x="194" y="10" width="136" height="20" rx="4" fill="#eff6ff" stroke="#93c5fd"/><text x="262" y="24" text-anchor="middle" font-size="10.5" fill="#1d4ed8">Dự phòng vòi ×${cfg.he_so_tuyen}</text>
            <circle cx="366" cy="36" r="8" fill="#1d4ed8"/><text x="366" y="40" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">Y</text>
            <line x1="374" y1="32" x2="494" y2="20" stroke="#0ea5e9" stroke-width="3.5"/>
            <line x1="374" y1="40" x2="494" y2="52" stroke="#0ea5e9" stroke-width="3.5"/>
            <rect x="498" y="7" width="224" height="26" rx="5" fill="#e0f2fe" stroke="#0284c7"/><text x="610" y="24" text-anchor="middle" font-weight="700" fill="#0369a1">Lăng B (${cfg.H_lang_cam_tay}m): ${cfg.Q_lang_n13} L/s · A: ${cfg.Q_lang_n19} L/s</text>
            <rect x="498" y="39" width="224" height="26" rx="5" fill="#fef3c7" stroke="#d97706"/><text x="610" y="56" text-anchor="middle" font-weight="700" fill="#92400e">Lăng giá nóc/di động: áp ${cfg.H_lang_gia} m</text>
          </g>
        </svg>`;
      }
      return `<svg viewBox="0 0 740 70" class="cd-svg" aria-hidden="true">
        <rect x="0" y="0" width="740" height="70" rx="8" fill="#f8fafc" stroke="#e2e8f0"/>
        <g font-family="Segoe UI,Arial,sans-serif" font-size="11" fill="#0f172a">
          <rect x="18" y="22" width="170" height="26" rx="6" fill="#fecaca" stroke="#ef4444"/><text x="103" y="39" text-anchor="middle" font-size="11.5" font-weight="700" fill="#991b1b">1. Cháy lan</text>
          <rect x="196" y="22" width="195" height="26" rx="6" fill="#bbf7d0" stroke="#16a34a"/><text x="293" y="39" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">2. Khống chế → +${cfg.t_dap_tat_sau_kc_phut} phút</text>
          <rect x="399" y="22" width="130" height="26" rx="6" fill="#e2e8f0" stroke="#64748b"/><text x="464" y="39" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">3. Đã dập tắt</text>
          <rect x="546" y="15" width="178" height="40" rx="7" fill="#fff" stroke="#047857"/><text x="635" y="32" text-anchor="middle" font-size="11" font-weight="700" fill="#047857">Phát mặc định: ${cfg.toc_do_mac_dinh}×</text><text x="635" y="47" text-anchor="middle" font-size="10.5" fill="#475569">Thoại trên đầu: ${cfg.thoai_mac_dinh ? "Đang bật" : "Đang tắt"}</text>
        </g>
      </svg>`;
    }

    function dongTheHoi() {
      hoiDangMo = null;
      if (!modal) return;
      modal.querySelectorAll(".cd-hoi-the").forEach(el => { el.hidden = true; });
      modal.querySelectorAll(".cd-hoi-btn.dang").forEach(b => b.classList.remove("dang"));
    }

    function toggleHoi(key, btnEl, cardEl) {
      if (hoiDangMo === key) {
        dongTheHoi();
        return;
      }
      dongTheHoi();
      hoiDangMo = key;
      if (btnEl) btnEl.classList.add("dang");
      if (cardEl) cardEl.hidden = false;
    }

    function veNoiDung() {
      const m = damBaoModal();
      const thanEl = m.querySelector("#cd-than");
      hoiDangMo = null;
      thanEl.innerHTML = (global.AppGiaoDien ? global.AppGiaoDien.htmlChon() : "") + TABS.map((tab, idx) => `
        <section class="cd-nhom" data-nhom="${tab.id}">
          <div class="cd-nhom-dau">
            <div class="cd-nhom-ten">${idx + 1}. ${esc(tab.ten)}</div>
            <button type="button" class="cd-hoi-btn" data-cd-hoi-nhom="${tab.id}" aria-label="Giải thích nhóm ${esc(tab.ten)}">?</button>
          </div>
          <div class="cd-hoi-the cd-hoi-nhom" id="cd-hoi-nhom-${tab.id}" hidden>
            <div class="cd-hoi-dong"><b>Cách đọc sơ đồ minh họa:</b> ${esc(HOI_NHOM[tab.id] || "")}</div>
          </div>
          <div class="cd-minh-hoa" data-mh="${tab.id}">${veMinhHoaNhom(tab.id, nhapTam)}</div>
          <div class="cd-luoi">${tab.muc.map(f => {
            const v = nhapTam[f.k];
            const btnHoi = `<button type="button" class="cd-hoi-btn" data-cd-hoi="${f.k}" aria-label="Giải thích ${esc(f.ten)}">?</button>`;
            const cardHoi = `<div class="cd-hoi-the" id="cd-hoi-${f.k}" hidden>${dungTheHoi(f)}</div>`;
            if (f.loai === "checkbox") {
              return `<div class="cd-o-wrap">
                <div class="cd-o cd-check">
                  <div class="cd-o-lbl"><label for="cd-${f.k}">${esc(f.ten)}</label>${btnHoi}</div>
                  <input id="cd-${f.k}" type="checkbox" data-cd-k="${f.k}" ${v ? "checked" : ""}>
                </div>
                ${cardHoi}
              </div>`;
            }
            if (f.loai === "select") {
              const isNum = typeof macDinh[f.k] === "number" ? "1" : "0";
              return `<div class="cd-o-wrap">
                <div class="cd-o">
                  <div class="cd-o-lbl"><label for="cd-${f.k}"><span>${esc(f.ten)}</span></label>${btnHoi}</div>
                  <select id="cd-${f.k}" data-cd-k="${f.k}" data-cd-num="${isNum}">
                    ${f.opt.map(([val, nhan]) => `<option value="${esc(val)}" ${String(v) === String(val) ? "selected" : ""}>${esc(nhan)}</option>`).join("")}
                  </select>
                </div>
                ${cardHoi}
              </div>`;
            }
            return `<div class="cd-o-wrap">
              <div class="cd-o">
                <div class="cd-o-lbl"><label for="cd-${f.k}"><span>${esc(f.ten)}</span>${f.dv ? `<span class="cd-dv">${esc(f.dv)}</span>` : ""}</label>${btnHoi}</div>
                <input id="cd-${f.k}" type="number" data-cd-k="${f.k}" value="${v}" min="${f.min}" max="${f.max}" step="${f.step}">
              </div>
              ${cardHoi}
            </div>`;
          }).join("")}</div>
        </section>
      `).join("");

      // Gắn sự kiện nút ? từng nhóm
      thanEl.querySelectorAll("[data-cd-hoi-nhom]").forEach(btn => {
        btn.onclick = () => {
          const id = btn.dataset.cdHoiNhom;
          toggleHoi("nhom:" + id, btn, thanEl.querySelector(`#cd-hoi-nhom-${id}`));
        };
      });
      // Gắn sự kiện nút ? từng ô
      thanEl.querySelectorAll("[data-cd-hoi]").forEach(btn => {
        btn.onclick = () => {
          const k = btn.dataset.cdHoi;
          toggleHoi(k, btn, thanEl.querySelector(`#cd-hoi-${k}`));
        };
      });
      // Gắn nút Mở tài liệu PDF offline
      thanEl.querySelectorAll("[data-mo-tl]").forEach(btn => {
        btn.onclick = () => moTaiLieuPdf(btn.dataset.moTl);
      });

      // Cập nhật sơ đồ minh họa trực tiếp ngay khi người dùng gõ đổi số!
      if (global.AppGiaoDien) global.AppGiaoDien.ganSuKien(thanEl);
      thanEl.querySelectorAll("[data-cd-k]").forEach(el => {
        const cap = () => {
          thuThapDangMo();
          TABS.forEach(t => {
            const box = thanEl.querySelector(`[data-mh="${t.id}"]`);
            if (box) box.innerHTML = veMinhHoaNhom(t.id, nhapTam);
          });
        };
        el.addEventListener("input", cap);
        el.addEventListener("change", cap);
      });
    }

    function mo() {
      nhapTam = saoChep(hienTai);
      veNoiDung();
      damBaoModal().hidden = false;
    }

    function dong() {
      dongTheHoi();
      if (modal) modal.hidden = true;
    }

    // Esc: nếu đang mở thẻ ? thì đóng thẻ ? trước; nếu không thì đóng hộp Cài đặt
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && modal && !modal.hidden) {
        if (pdfModal && !pdfModal.hidden) return;
        e.stopPropagation();
        if (hoiDangMo) dongTheHoi();
        else dong();
      }
    }, true);

    napTuBoNho();

    return { mo, dong, lay: () => saoChep(hienTai), macDinh: () => saoChep(macDinh), moTaiLieuPdf };
  };
})(window);
