// Module Bong bóng thoại ngắn 2–3 chữ tông trắng hiện ngay trên đầu nhân vật ở Bước 4 (0425a -> 0425c)
// Tách hoàn toàn khỏi app.js. Neo chặt theo mốc thời gian thật (tDen -> Rải vòi -> tPhun Ra nước -> Phun nước -> Khống chế -> Dập tắt) để kéo tua tay hay sửa thời gian tay không bao giờ bị lệch thứ tự.
(function (global) {
  global.AppModules = global.AppModules || {};

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  function mocXe(xeId, ctx) {
    const xe = (ctx.S && ctx.S.xe || []).find(x => String(x.id) === String(xeId));
    const tDen = xe ? (+xe.t_den || 0) : 0;
    const dsTu = (ctx.KQ && Array.isArray(ctx.KQ.tuyen) ? ctx.KQ.tuyen : []).filter(t => String(t.xe) === String(xeId) && t.t_phun != null);
    const tPhun = dsTu.length ? Math.min(...dsTu.map(t => +t.t_phun)) : null;
    return { tDen, tPhun };
  }

  function rutGonThoai(ng, tPhut, ctx) {
    const v = String((ng && (ng.dang_lam || ng.viec)) || "");
    const vai = ng && ng.vai;
    const mp = ctx.KQ && ctx.KQ.mp ? ctx.KQ.mp : null;
    const { tDen, tPhun } = mocXe(ng && ng.xe, ctx);

    // 1. Mốc khống chế & dập tắt (chỉ huy hô đúng lúc)
    if (mp && mp.tKC != null) {
      const tSau = (ctx.MOC_DAU_KB && ctx.MOC_DAU_KB.t_dap_tat_sau_kc_phut != null) ? +ctx.MOC_DAU_KB.t_dap_tat_sau_kc_phut : 2.0;
      const tDT = mp.tKC + tSau;
      if (vai === "chi_huy" && tPhut >= tDT && tPhut <= tDT + 0.55) return "Dập tắt!";
      if (vai === "chi_huy" && tPhut >= mp.tKC && tPhut <= mp.tKC + 0.45) return "Khống chế!";
    }

    // 2. Chỉ huy: chỉ hô "Triển khai!" lúc vừa tới & bắt đầu triển khai (tuyệt đối không hô sau khi đã ra nước)
    // 0427s34 (JOB-SUA-34): Hô ngắn 1 lần lúc đổi đội hình giữa chừng ("Cắt lăng B!", "Lắp thêm lăng!")
    if (mp && Array.isArray(mp.su_kien_doi_dh) && mp.su_kien_doi_dh.length && ng && (vai === "chi_huy" || vai === "so_1" || vai === "so_2")) {
      const skD = mp.su_kien_doi_dh.find(sk => String(sk.xe) === String(ng.xe) && tPhut >= sk.t0 - 0.02 && tPhut <= sk.t1 + 0.2);
      if (skD && skD.cau_ho) return skD.cau_ho;
    }
    if (vai === "chi_huy") {
      const hanTK = tPhun != null ? Math.min(tDen + 0.38, Math.max(tDen + 0.12, tPhun - 0.15)) : (tDen + 0.38);
      if (tPhut >= tDen && tPhut <= hanTK && !/chờ việc|chờ lệnh/i.test(v)) return "Triển khai!";
      return null;
    }

    // 3. Lái xe: chỉ hô "Ra nước!" đúng khoảnh khắc mở bơm chuẩn bị phun -> vừa phun
    if (vai === "lai_xe") {
      if (tPhun != null && tPhut >= tPhun - 0.18 && tPhut <= tPhun + 0.16 && /bơm|ra nước|cấp nước|hút nước/i.test(v)) {
        return "Ra nước!";
      }
      return null;
    }

    if (ctx.xeKhongNuoc && ng && ctx.xeKhongNuoc(ng.xe) && /phun|ra nước|bơm/i.test(v)) return null; // 0427cl14: bơm khiêng tay chưa có nước thì không hô phun
    // 4. Chiến sĩ lăng thủ: hô "Phun nước!" / "Phun bọt!" đúng lúc bắt đầu phun (không kéo dài cả trận)
    if (/phun bọt/i.test(v)) {
      if (tPhun == null || (tPhut >= tPhun - 0.02 && tPhut <= tPhun + 0.34)) return "Phun bọt!";
      return null;
    }
    if (/phun lăng|phun nước|phun vào|lăng giá/i.test(v)) {
      if (tPhun == null || (tPhut >= tPhun - 0.02 && tPhut <= tPhun + 0.34)) return "Phun nước!";
      return null;
    }

    // 5. Các động tác hữu hạn theo đúng pha đang diễn ra
    if (/mặt nạ|SCBA|bình thở/i.test(v)) return "Đeo mặt nạ!";
    if (/rải vòi|kéo vòi|rải cuộn/i.test(v) && (tPhun == null || tPhut < tPhun)) return "Rải vòi!";
    if (/nối vòi|mở rộng/i.test(v)) return "Nối vòi!";
    if (/thu hồi|thu vòi/i.test(v)) return "Thu vòi!";
    if (/bơm/i.test(v) && /khiêng|bưng|hạ|mang|đặt|ra nguồn/i.test(v)) return "Triển khai bơm!"; // 0427cl15 (ní): khiêng bơm không phải cứu nạn
    if (/cứu nạn|khiêng|cõng|dìu|đưa nạn nhân/i.test(v)) return "Cứu nạn!";
    if (/cắt điện|cầu dao/i.test(v)) return "Cắt điện!";
    if (/khóa van|gas/i.test(v)) return "Khóa gas!";
    if (/dẫn đường/i.test(v)) return "Theo tôi!";
    if (/dập mép|dập lửa.*rừng|dập cháy vùng|dập thủ công/i.test(v)) return "Dập mép lửa!";
    if (/đường băng|phát dọn|củng cố.*băng|đốt chặn/i.test(v)) return (vai === "bien_phong" || vai === "kiem_lam") ? "Mở đường băng!" : "Mở băng!";
    if (/dọn.*cản|phá khóa|xử lý vật cản/i.test(v)) return "Dọn cản!";
    return null;
  }

  // 0426j (ní: "lời thoại hiện 1 lần thôi sao hiện nhiều lần"): mỗi người + mỗi câu chỉ hiện 1 LẦN, lúc vừa bắt đầu động tác,
  // giữ THOAI_GIU_PHUT phút mô phỏng rồi tắt (dù người đó còn làm tiếp). Bong bóng bám theo người bằng setLatLng,
  // không xóa-vẽ lại mỗi khung (trước đây mỗi lần người nhích là dựng lại -> hiệu ứng bật lên chạy lại liên tục).
  const THOAI_GIU_PHUT = 0.25; // ~15 s mô phỏng — nhịp xem, giả định

  global.AppModules.taoThoai = function taoThoai(ctx) {
    const { map, layCanh } = ctx;
    const L = global.L;
    let bat = true;
    let lop = null;
    const tDau = new Map();   // "idNg|chu" -> phút mô phỏng lần đầu câu đó bật
    const dangVe = new Map(); // "idNg|chu" -> marker đang hiện
    let tTruoc = null;

    function xoaLop() {
      if (lop) lop.clearLayers();
      dangVe.clear();
    }

    function capNhat(tPhut) {
      if (!map || !L) return;
      if (!lop) lop = L.layerGroup().addTo(map);
      if (!bat || ctx.S.buoc !== 4 || tPhut < 0) {
        xoaLop();
        tDau.clear(); tTruoc = null;
        return;
      }
      // tua ngược: quên các câu bật sau mốc mới để tua lại vẫn thấy hô đúng lúc
      if (tTruoc != null && tPhut < tTruoc) tDau.forEach((t0, k) => { if (t0 > tPhut) tDau.delete(k); });
      tTruoc = tPhut;

      const canh = typeof layCanh === "function" ? layCanh() : null;
      const dsNg = (canh && Array.isArray(canh.nguoi)) ? canh.nguoi : [];

      const hien = new Map();
      const daDungChu = new Set(); // tránh nhiều người cùng xe hiện trùng 1 câu chồng nhau
      dsNg.forEach((ng, idx) => {
        const pos = ng && (ng.vi_tri || ng.p);
        if (!pos || ng.an) return;
        const chu = rutGonThoai(ng, tPhut, ctx);
        if (!chu) return;
        const idNg = ng.id != null ? String(ng.id) : `${ng.xe || "x"}_${ng.so || idx}`;
        const k = idNg + "|" + chu;
        if (!tDau.has(k)) tDau.set(k, tPhut);
        if (tPhut - tDau.get(k) > THOAI_GIU_PHUT) return; // đã hô rồi -> không hô lại
        const nhomKey = `${ng.xe || "x"}|${chu}`;
        if (daDungChu.has(nhomKey)) return;
        daDungChu.add(nhomKey);
        hien.set(k, { pos, chu });
      });

      dangVe.forEach((mk, k) => { if (!hien.has(k)) { lop.removeLayer(mk); dangVe.delete(k); } });
      hien.forEach((o, k) => {
        const mk = dangVe.get(k);
        if (mk) { mk.setLatLng(o.pos); return; }
        dangVe.set(k, L.marker(o.pos, {
          interactive: false,
          keyboard: false,
          zIndexOffset: 920,
          icon: L.divIcon({
            className: "thoai-bb-wrap",
            iconSize: [0, 0],
            iconAnchor: [0, 0],
            html: `<div class="thoai-bb">${esc(o.chu)}</div>`
          })
        }).addTo(lop));
      });
    }

    function batTat() {
      bat = !bat;
      capNhat(ctx.S.t || 0);
      return bat;
    }

    function dangBat() { return bat; }

    return { capNhat, batTat, dangBat };
  };
})(window);
