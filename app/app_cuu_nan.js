// Module tách từ app.js: Cứu nạn, lịch cứu nạn, vị trí nạn nhân, vẽ nạn nhân & thẻ cứu nạn.
(function (g) {
  "use strict";
  g.AppModules = g.AppModules || {};
  g.AppModules.taoCuuNan = function (ctx) {
    const {
      T, DD, V_DI, TAC_DUNG_TB, TB_KEM_VIEC, lopVe, map,
      fmt, esc, GD, chon, dauThe, tenNganXeViec,
      hoiNhanh, giaoViecChoXe, bayXe, datCheDo, chonMon, ghiLichSu, nhac, doi,
      thoatCheDoGiaoViec, datT,
      dsDam, damGan, banKinhVungChay, kc, huong, diem, dai, diemDoc,
      vongQuanhLua, duongQuaCong, tSanSangTB, apMocVaChongChong,
      vongCanhBao, gan, hinhTinh, dangChon,
      dsNuocHienHanh, bamMepNuoc, laXuong, duongNuoc, viTriXuongTai, lichKipXuong
    } = ctx;

  // 0419c (JOB-SUA-22 Đợt 3): Kiểm tra điểm nằm trên mặt nước & đọc thông số dòng chảy (mặc định đứng yên v_ms = 0)
  function diemTrongNuoc(p) {
    if (!p || !DD || !DD.trongDaGiac || !dsNuocHienHanh) return false;
    return dsNuocHienHanh().some(poly => poly && poly.length >= 3 && DD.trongDaGiac(p, poly));
  }
  // 0419t: Kiểm tra đoạn thẳng a -> b có cắt qua mặt nước hay không (tránh chiến sĩ nhảy sang bờ bên kia sông!)
  function doanCatNuoc(a, b) {
    if (!a || !b) return false;
    for (let i = 1; i <= 9; i++) {
      const f = i / 10;
      if (diemTrongNuoc([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])) return true;
    }
    return false;
  }
  function mepBoCungPhia(pGoc, pMucTieu) {
    if (!bamMepNuoc) return pGoc;
    const bmMuc = pMucTieu ? bamMepNuoc(pMucTieu, 500) : null;
    if (bmMuc && bmMuc.p && !doanCatNuoc(pGoc, bmMuc.p)) return bmMuc.p;
    const bmGoc = bamMepNuoc(pGoc, 400);
    return bmGoc && bmGoc.p ? bmGoc.p : pGoc;
  }
  function dongChayHienHanh() {
    const dc = (ctx.S && ctx.S.dong_chay) || {};
    return {
      v_ms: Math.max(0, +dc.v_ms || 0),
      huong: isFinite(+dc.huong) ? +dc.huong : 90,
      nhiet_do_c: isFinite(+dc.nhiet_do_c) ? +dc.nhiet_do_c : 24,
      sau_m: isFinite(+dc.sau_m) ? Math.max(0.1, +dc.sau_m) : 1.5,
    };
  }

  function bangCuuNan(c) {
    const coXeCuu = ctx.S.xe.length > 0 || (ctx.S.thiet_bi || []).some(t => t.ma === "xe_cnch" || t.ma === "xe_cuu_thuong" || t.ma === "xe_thang" || t.ma === "xe_cho_nuoc" || t.ma === "y_te" || (laXuong && laXuong(t)));
    const laNuoc = !!(c.duoi_nuoc || diemTrongNuoc([c.lat, c.lng]));
    if (!coXeCuu && !laNuoc) {
      return dauThe("🧑 Nạn nhân") + `<p class="goi-y">Chưa có lực lượng cứu hộ (Bước 3). Khi thêm xe chữa cháy, xe CNCH, xe thang hoặc y tế, máy sẽ tính phương án tiếp cận và đưa nạn nhân ra ngoài.</p><p>Kéo biểu tượng nạn nhân để dời vị trí.</p>`;
    }
    const kh = ctx.KQ.keHoach && ctx.KQ.keHoach[c.xe], l = lichCuuNan(c), v = viTriCuuNan(c, ctx.S.t);
    const TEN_VAI = { chi_huy: "Chỉ huy xe", lai_xe: "Lái xe", so_1: "Số 1", so_2: "Số 2", so_3: "Số 3", so_4: "Số 4", trinh_sat: "Trinh sát" };
    const dsTbCn = [["", "— không kèm —"]].concat(TB_KEM_VIEC.filter(m => window.HinhVe && HinhVe.DM.thiet_bi[m]).map(m => [m, HinhVe.DM.thiet_bi[m].ten]));
    if (laNuoc && T.LOAI_NN_NUOC && T.CACH_CUU_NUOC) {
      const dc = dongChayHienHanh();
      const bm = bamMepNuoc ? bamMepNuoc([c.lat, c.lng], 500) : null;
      const kcBo = bm ? bm.d : 25;
      const dsXuongVaCN = (ctx.S.thiet_bi || []).filter(t => t.nhom === "xe" && ((laXuong && laXuong(t)) || t.ma === "xe_cnch"));
      const goiY = T.goiYCachCuuNuoc({ kc_bo_m: kcBo, co_xuong: dsXuongVaCN.some(t => laXuong && laXuong(t)), loai_nn: c.loai_nuoc || "choi_voi" });
      const cb = T.canhBaoAnToanNuoc(dc);
      const tenDonVi = c.tb_cuu != null ? tenNganXeViec("tb", c.tb_cuu) : (c.xe != null ? `Xe ${ctx.S.xe.findIndex(x => x.id === c.xe) + 1}` : null);
      const tenCachNgan = { voi_sao: "1. Với sào", nem_phao: "2. Ném phao / dây", cheo_xuong: "3. Chèo xuồng", boi_ra: "4. Bơi ra cứu" };
      const tomTatDC = `${dc.v_ms > 0 ? `chảy ${fmt(dc.v_ms, 1)} m/s (${dc.huong}°)` : "đứng yên"} · ${dc.nhiet_do_c}°C · sâu ${fmt(dc.sau_m, 1)} m`;
      let hn = dauThe("🌊 Cứu nạn dưới nước")
        + `<div class="dong"><label>Đơn vị cứu</label><b>${tenDonVi ? esc(tenDonVi) : '<span style="color:#b45309">Chưa giao (Bước 3 → chọn xe/xuồng)</span>'}</b></div>`
        + `<div class="dong"><label>Tình trạng</label>${chon(Object.entries(T.LOAI_NN_NUOC).map(([k, o]) => [k, o.ten]), c.loai_nuoc || "choi_voi", `data-cn="${c.id}" data-f="loai_nuoc"`)}</div>`
        + `<div class="dong"><label>Cách cứu</label>${chon(Object.entries(T.CACH_CUU_NUOC).map(([k, o]) => [k, tenCachNgan[k] || o.ten]), c.cach_nuoc || goiY, `data-cn="${c.id}" data-f="cach_nuoc"`)}</div>`
        + `<div class="dong"><label>Đưa trên bờ</label>${chon(Object.entries(CACH_CUU).map(([k, o]) => [k, o.ten]), c.cach || "khieng", `data-cn="${c.id}" data-f="cach"`)}</div>`
        + `<p class="goi-y">Cách bờ ~<b>${fmt(kcBo, 1)} m</b> → gợi ý an toàn nhất: <b>${esc(tenCachNgan[goiY] || T.CACH_CUU_NUOC[goiY].ten)}</b> (Với–Ném–Chèo–Bơi · ${esc(T.CUU_NUOC_HANG.nguon_thu_tu)}).</p>`
        + `<details style="margin:6px 0"><summary style="cursor:pointer;font-size:12px;font-weight:600;color:#334155">🌊 Dòng chảy & An toàn: ${esc(tomTatDC)}</summary>`
        + `<div style="margin-top:6px"><div class="dong"><label>Tốc độ dòng (m/s)</label><input type="number" min="0" max="5" step="0.1" value="${dc.v_ms}" data-dc="v_ms" style="width:68px"></div>`
        + `<div class="dong"><label>Hướng dòng (°)</label><input type="number" min="0" max="359" step="15" value="${dc.huong}" data-dc="huong" style="width:68px"></div>`
        + `<div class="dong"><label>Nhiệt độ nước (°C)</label><input type="number" min="0" max="35" step="1" value="${dc.nhiet_do_c}" data-dc="nhiet_do_c" style="width:68px"></div>`
        + `<div class="dong"><label>Độ sâu (m)</label><input type="number" min="0.2" max="10" step="0.2" value="${dc.sau_m}" data-dc="sau_m" style="width:68px"></div>`
        + `<p class="${cb.haThanNhiet.muc === "cuc_nguy" || cb.haThanNhiet.muc === "cao" ? "canh" : "goi-y"}"><b>Hạ thân nhiệt (${dc.nhiet_do_c}°C):</b> kiệt sức/bất tỉnh ${esc(cb.haThanNhiet.kiet_suc)}, sống sót ${esc(cb.haThanNhiet.song_sot)} (${esc(cb.haThanNhiet.nguon)}).</p>`
        + `<p class="${cb.loiNuoc.muc === "cuc_nguy" || cb.loiNuoc.muc === "cao" ? "canh" : "goi-y"}"><b>Dòng lũ (HR = ${fmt(cb.loiNuoc.hr, 2)}):</b> ${esc(cb.loiNuoc.nhan)} (${esc(cb.loiNuoc.nguon)}).</p></div></details>`;
      if (l) {
        const tenBG = l.ct ? (l.ct.ma === "y_te" ? "tổ Y tế" : "xe 115") : "tập kết bờ";
        const dongChuyen = (l.cach_nuoc === "cheo_xuong" && l.cho_nn)
          ? `<tr><td>Chuyến xuồng</td><td><b>Chuyến ${l.chuyen_so || 1}</b> · gom ${l.so_nn_chuyen || 1}/${l.cho_nn} chỗ (sức chở ${l.suc_cho} − kíp ${l.so_kip_xuong})</td></tr>`
          : "";
        hn += `<h3>Lịch cứu đuối & bàn giao bờ</h3><table class="kq">
          ${dongChuyen}
          <tr><td>Bắt đầu tiếp cận</td><td>phút ${fmt(l.t0)}</td></tr>
          <tr><td>Tiếp cận nạn nhân</td><td>phút ${fmt(l.t1)}</td></tr>
          <tr><td>Đưa lên bờ (bến gần nhất)</td><td>phút ${fmt(l.tBo != null ? l.tBo : l.t2)}</td></tr>
          <tr><td>Bàn giao ${tenBG}</td><td>phút ${fmt(l.t3)}</td></tr></table>`;
      }
      return hn;
    }
    let h = dauThe("🚑 Cứu nạn") + (c.tb_cuu != null ? `<div class="dong"><label>Đơn vị cứu</label><b>${esc(tenNganXeViec("tb", c.tb_cuu))}</b></div>` : "") + `
      <div class="dong"><label>Người của xe</label>${chon([["", "— chưa chọn —"]].concat(ctx.S.xe.map((x, i) => [x.id, "Xe " + (i + 1)])), c.xe != null ? c.xe : "", `data-cn="${c.id}" data-f="xe"`)}</div>
      <div class="dong"><label>Cách đưa ra</label>${chon(Object.entries(CACH_CUU).map(([k, o]) => [k, o.ten]), c.cach, `data-cn="${c.id}" data-f="cach"`)}</div>
      <div class="dong"><label>Kèm thiết bị</label>${chon(dsTbCn, c.thiet_bi || "", `data-cn="${c.id}" data-f="thiet_bi"`)}</div>
      <h3>Chọn người đi cứu</h3>`;
    if (kh) h += kh.nguoi.map(n => `<label style="display:block"><input type="checkbox" data-cn="${c.id}" data-so="${n.so}" ${c.nguoi.map(Number).includes(n.so) ? "checked" : ""}> ${n.so}. ${TEN_VAI[n.vai] || n.vai}</label>`).join("");
    if (l && c.nguoi.length < l.cach.can) h += `<p class="canh">${l.cach.ten} cần ${l.cach.can} người, đang chọn ${c.nguoi.length}.</p>`;
    if (l) h += `<h3>Lịch</h3><table class="kq"><tr><td>Bắt đầu đi cứu</td><td>phút ${fmt(l.t0)}</td></tr><tr><td>Tới nạn nhân (${fmt(l.d, 0)} m)</td><td>phút ${fmt(l.t1)}</td></tr>
      <tr><td>Sơ cứu xong</td><td>phút ${fmt(l.t2)}</td></tr><tr><td>Đưa ra tới xe</td><td>phút ${fmt(l.t3)}</td></tr></table>
      <p class="goi-y">${v && v.viec ? "Phút " + fmt(ctx.S.t) + ": " + esc(v.viec) + ". " : ""}Đi bộ ${CN_GD.v_di} m/s, mang nạn nhân ${l.cach.v} m/s, sơ cứu ${CN_GD.t_so_cuu} phút ${GD("Tốc độ đi, mang nạn nhân và thời gian sơ cứu là số tự đặt, chưa có nguồn.")}. Kéo hình nạn nhân để dời chỗ.</p>`;
    return h;
  }

  function hoiNanNhan(p, ev, xeMac, epNuoc) {
    // 0419c + 0419g: Thả bằng ô "Nạn nhân đuối nước" (epNuoc) hoặc thả trên mặt nước -> mở hộp chọn Tình trạng dưới nước + Cách cứu (Với – Ném – Chèo – Bơi)
    if ((epNuoc || diemTrongNuoc(p)) && T.LOAI_NN_NUOC && T.CACH_CUU_NUOC) {
      const bm = bamMepNuoc ? bamMepNuoc(p, 500) : null;
      const kcBo = bm ? bm.d : 25;
      const coXuong = (ctx.S.thiet_bi || []).some(t => t.nhom === "xe" && laXuong && laXuong(t));
      const goiY = T.goiYCachCuuNuoc({ kc_bo_m: kcBo, co_xuong: coXuong, loai_nn: "choi_voi" });
      const imgLoai = { choi_voi: "hinh/nguoi/nan_nhan_duoi_nuoc_1.png", bam_vat_noi: "hinh/nguoi/nan_nhan_bam_vat_noi.png", noi_bat_dong: "hinh/nguoi/nan_nhan_noi_bat_tinh.png", chim: "hinh/nguoi/nan_nhan_noi_bat_tinh.png" };
      const imgCach = { voi_sao: "hinh/nguoi/chien_si_nem_day_1.png", nem_phao: "hinh/nguoi/chien_si_nem_phao_1.png", cheo_xuong: "hinh/xe/xuong_cuu_nan.png", boi_ra: "hinh/nguoi/chien_si_boi_1.png" };
      hoiNhanh(ev, `🌊 Nạn nhân dưới nước (cách bờ ~${fmt(kcBo, 0)} m) — chọn cách cứu`, [
        { k: "loai_nuoc", t: "Tình trạng dưới nước", mac: "choi_voi", o: Object.entries(T.LOAI_NN_NUOC).map(([k, o]) => ({ v: k, t: o.ten, img: imgLoai[k], phu: o.mo_ta })) },
        { k: "cach_nuoc", t: "Cách cứu (thứ tự an toàn)", mac: goiY, o: Object.entries(T.CACH_CUU_NUOC).map(([k, o]) => ({ v: k, t: o.ten, img: imgCach[k], phu: o.khi })) },
      ], c => {
        const cn = {
          id: ctx.nextDem(), xe: xeMac != null ? +xeMac : null, tb_cuu: null,
          lat: p[0], lng: p[1], nguoi: xeMac != null ? [3, 4] : [], cach: "khieng",
          duoi_nuoc: true, loai_nuoc: c.loai_nuoc || "choi_voi", cach_nuoc: c.cach_nuoc || goiY,
        };
        ctx.S.cuu_nan.push(cn);
        if (xeMac != null) giaoViecChoXe("xe", +xeMac, "nan_nhan", cn.id, true);
        bayXe(); datCheDo("chon"); chonMon("cuu_nan", cn.id); ghiLichSu();
        nhac(`🌊 Đã đặt nạn nhân dưới nước (${T.CACH_CUU_NUOC[cn.cach_nuoc].ten}).`, 4500);
      });
      return;
    }
    // 03/12 (Việc 2): Thả nạn nhân ở bước 2 chỉ hỏi cách đưa ra (khiêng, cõng, dìu, cáng); xe cứu chọn ở bước 3b
    const coDem = (ctx.S.thiet_bi || []).some(t => t.ma === "dem_hoi");
    const dsCach = Object.entries(CACH_CUU).filter(([k]) => k !== "nhay_dem" || coDem);
    hoiNhanh(ev, "🚑 Nạn nhân ở đây — đưa ra cách nào?", [
      { k: "cach", t: "Cách đưa ra", mac: coDem ? "nhay_dem" : "khieng", o: dsCach.map(([k, o]) => ({ v: k, t: o.ten, img: k === "nhay_dem" ? "hinh/o2d/dem_hoi.svg" : `hinh/o2d/cn_${k}.svg`, phu: o.khi })) },
    ], c => {
      const cach = c.cach || "khieng", can = CACH_CUU[cach].can;
      const cn = { id: ctx.nextDem(), xe: xeMac != null ? +xeMac : null, tb_cuu: null, lat: p[0], lng: p[1], nguoi: xeMac != null ? [3, 4].slice(0, can) : [], cach };
      ctx.S.cuu_nan.push(cn);
      if (xeMac != null) giaoViecChoXe("xe", +xeMac, "nan_nhan", cn.id, true);
      bayXe(); datCheDo("chon"); chonMon("cuu_nan", cn.id); ghiLichSu();
      if (cn.xe == null && cn.tb_cuu == null) nhac("Đã đặt nạn nhân (chưa ai nhận — sang Bước 3b để giao xe cứu).", 4500);
    });
  }


  const CACH_CUU = {
    khieng: { ten: "Khiêng (2 người)", v: 1.2, can: 2, khi: "bất tỉnh, người nặng" },
    cong: { ten: "Cõng (1 người)", v: 1.1, can: 1, khi: "không tự đi được, người nhẹ" },
    diu: { ten: "Dìu (1 người)", v: 1.0, can: 1, khi: "còn tự đi được, choáng" },
    cang: { ten: "Cáng (4 người)", v: 1.2, can: 4, khi: "nghi chấn thương cột sống, gãy xương" },
    nhay_dem: { ten: "Nhảy đệm hơi", v: 2.0, can: 2, khi: "nạn nhân trên cao (tầng 2–5, ≤ 16 m) khi có đệm hơi" },
  };
  // Cứu nạn: tốc độ chạy tiếp cận 2,5 m/s (đồng bộ V_DI), mang nạn nhân 1,0–1,2 m/s, sơ cứu 3 s (0,05', giả định)
  const CN_GD = { v_di: 2.5, t_bat_dau: 0.1, t_so_cuu: 3 / 60, t_cuu_thuong: 0.5 }; // m/s, phút — giả định
  // 04/12 (ní: "nhấn vào là hiện rõ việc ở đây cụ thể"): bấm ô việc -> hộp chi tiết ngay dưới hàng người
  const LAM_GI = { phun: "Cầm lăng phun nước vào đám cháy", phu_lang: "Đứng sau số 1, giữ vòi, phụ lăng", rai_voi: "Mang cuộn vòi rải từ xe tới vị trí lăng, nối khớp", truc_voi: "Trực ở đường vòi: cuộn dự trữ, sửa / thay vòi khi xì", lay_nuoc: "Lấy nước từ trụ / nguồn nước cấp cho xe", bom: "Trực bảng bơm sau xe, giữ áp lực cho lăng", chi_huy: "Quan sát, trinh sát đám cháy, ra lệnh cho kíp", cuu_nan: "Tiếp cận nạn nhân, sơ cứu nhanh, đưa ra chỗ an toàn", cat_dien: "Chạy tới tủ điện / van gas cắt nguồn", vat_can: "Dọn vật cản mở lối", canh_gioi: "Cảnh giới, giữ lối vào", bot: "Cấp chất tạo bọt cho lăng", cho: "Đứng cạnh xe chờ lệnh chỉ huy" };
  function moChiTietViec(oEl) {
    const row = oEl.closest(".kip-row"); if (!row) return;
    const cu = row.nextElementSibling && row.nextElementSibling.classList.contains("ct-viec") ? row.nextElementSibling : null;
    document.querySelectorAll(".viec-o.dang-xem").forEach(x => x.classList.remove("dang-xem"));
    document.querySelectorAll(".ct-viec").forEach(x => x.remove());
    if (cu && cu.dataset.o === oEl.dataset.viecO) return; // bấm lại ô đang mở thì đóng
    let d = {}; try { d = JSON.parse(oEl.dataset.ctViec); } catch (er) { return; }
    const ma = (oEl.dataset.viecO || "").split("|")[1];
    const moTa = (d.mo_ta || []).filter(Boolean);
    const lamGi = moTa.length ? moTa.map(t => t.charAt(0).toUpperCase() + t.slice(1)).join("; ") : (LAM_GI[ma] || d.ten);
    const box = document.createElement("div");
    box.className = "ct-viec"; box.dataset.o = oEl.dataset.viecO;
    box.innerHTML = `<div class="ct-dau">${d.icon || ""} <b>${esc(d.ng)}</b> · ${esc(d.ten)}<button type="button" class="ct-dong" title="Đóng">✕</button></div>`
      + `<div class="ct-dong-1"><span>Làm gì</span><b>${esc(lamGi)}</b></div>`
      + (LAM_GI[ma] && moTa.length && lamGi.length < 24 ? `<div class="ct-dong-1"><span>Nghĩa là</span><i>${esc(LAM_GI[ma])}</i></div>` : "")
      + `<div class="ct-dong-1"><span>Cùng với</span><b>${d.cung && d.cung.length ? esc(d.cung.join(", ")) : "làm một mình"}</b></div>`
      + `<div class="ct-dong-1"><span>Khi nào</span><b>phút ${fmt(d.t0, 1)} → ${d.t1 >= 59 ? "hết diễn biến" : "phút " + fmt(d.t1, 1)}</b></div>`
      + `<div class="ct-nut">${oEl.dataset.nhayP ? `<button type="button" data-ct-xem="ban_do">📍 Chỉ chỗ trên bản đồ</button>` : ""}<button type="button" data-ct-xem="phut">▶ Xem lúc làm</button></div>`;
    row.after(box); oEl.classList.add("dang-xem");
    box.querySelector(".ct-dong").onclick = ev => { ev.stopPropagation(); box.remove(); oEl.classList.remove("dang-xem"); };
    box.querySelectorAll("[data-ct-xem]").forEach(b => b.onclick = ev => {
      ev.stopPropagation();
      const [la, lo] = (oEl.dataset.nhayP || "").split(",").map(Number);
      if (b.dataset.ctXem === "ban_do") { if (isFinite(la)) { map.panTo([la, lo]); const c = L.circleMarker([la, lo], { radius: 18, color: "#facc15", weight: 4, fill: false, className: "nhap-nhay-dich" }).addTo(map); setTimeout(() => map.removeLayer(c), 2600); } return; }
      if (isFinite(la)) map.panTo([la, lo]);
      if (ctx.S.buoc !== 4) { if (document.body.classList.contains("dang-giao-viec")) thoatCheDoGiaoViec(); ctx.S.buoc = 4; }
      datT(+oEl.dataset.nhayT);
    });
  }
  // 04/12 (ní: "số 1, 2 đang phun rồi sao còn cứu nạn"): kíp tính theo thời gian — người đang cầm/phụ lăng không đi cứu nạn.
  function nguoiDangPhun(x) {
    let kh = null; try { kh = x && ctx.KQ && ctx.KQ.keHoach && ctx.KQ.keHoach[x.id]; } catch (e) { kh = null; } // KQ chưa khởi tạo lúc nạp trang
    const ban = new Set();
    const coTuyen = x && ctx.S.tuyen.some(t => t.xe === x.id);
    if (!coTuyen) { /* 04/12: bỏ việc chữa cháy -> Số 1–4 rảnh hết */ }
    else if (kh && kh.lich) kh.lich.forEach(e => { if (/phun|cầm lăng|hỗ trợ lăng|hỗ trợ cầm lăng|điều khiển lăng/.test((e.viec || "").toLowerCase())) ban.add(+e.nguoi); });
    else { ban.add(3); ban.add(4); }
    ban.add(1); ban.add(2); // số thứ tự kíp xe: 1 = chỉ huy, 2 = lái xe, 3 = Số 1, 4 = Số 2, 5 = Số 3, 6 = Số 4 — chỉ huy, lái xe không đi cứu nạn
    return ban;
  }
  function chonNguoiCuuNan(x, can, uuTien) {
    const ban = nguoiDangPhun(x);
    const kipMax = Math.max(6, Math.min(10, (x && +x.kip) || 6));
    // 0418j: Ưu tiên rút người đang rảnh/thêm (7..kipMax) trước, rồi mới tới Số 4 (6), Số 3 (5), Số 2 (4), Số 1 (3)
    const themDs = []; for (let k = kipMax; k >= 7; k--) themDs.push(k);
    const ung = [...new Set([uuTien, ...themDs, 6, 5, 4, 3].filter(v => v != null && v >= 3 && v <= kipMax))];
    const ranh = ung.filter(v => !ban.has(v));
    return (ranh.length ? ranh : [6, 5]).slice(0, Math.max(1, Math.min(2, can || 2)));
  }
  let _cnSigCu = "", _cnCache = new Map();
  function _cnSig() {
    const dc = (ctx.S && ctx.S.dong_chay) || {};
    return [
      (ctx.S.cuu_nan || []).map(q => `${q.id}:${q.lat.toFixed(5)},${q.lng.toFixed(5)},${q.xe},${q.tb_cuu},${q.cach},${q.cach_nuoc},${q.loai_nuoc},${q.duoi_nuoc ? 1 : 0},${(q.nguoi || []).join("-")},${q._t_som || 0}`).join(";"),
      (ctx.S.xe || []).map(x => `${x.id}:${x.lat.toFixed(5)},${x.lng.toFixed(5)},${x.t_den}`).join(";"),
      (ctx.S.thiet_bi || []).filter(t => t.nhom === "xe" || t.ma === "y_te" || t.ma === "dem_hoi" || t.ma === "thang_3" || t.ma === "quat_hut_khoi")
        .map(t => `${t.id}:${t.ma}:${t.lat.toFixed(5)},${t.lng.toFixed(5)},${t.t_den},${t.che_do_xuong || ""},${t.t_ha_xong || 0},${t.dieu_dong_tu ? t.dieu_dong_tu.loai + ":" + t.dieu_dong_tu.id + ":" + t.dieu_dong_tu.so : ""}`).join(";"),
      `${dc.v_ms || 0},${dc.huong || 90}`,
      (ctx.S.cuu_nan || []).map(c => ctx.thietBiCuuNan(c.id).map(l =>
        [l.t.id, l.tSS, l.tHet, l.den.join(","), l.n.id].join(":")).join(";")).join("|"),
      (ctx.S.thiet_bi || []).filter(t => ["quat_hut_khoi", "xe_hut_khoi"].includes(t.ma)).map(t =>
        [t.id, t.huong, t.goc_tb, t.tam_tb, t.p_ngam_tb, tSanSangTB(t), ctx.lichXeTiepCan(t)[0]?.pD].join(":")).join(";"),
      (ctx.S.thiet_bi || []).filter(t => ctx.xeTuXuLy(t)).map(t =>
        ctx.lichXeTiepCan(t).map(l => [l.g.id, l.toi, l.den.join(",")].join(":")).join(";")).join("|"),
      (ctx.S.nuoc_tay || []).map(n => `${n.thay_osm ? 1 : 0}:${(n.diem || []).map(p => `${p[0].toFixed(4)},${p[1].toFixed(4)}`).join(",")}`).join(";"),
      `${ctx.S.chay ? ctx.S.chay.lat.toFixed(4) + "," + ctx.S.chay.lng.toFixed(4) : ""}|${(ctx.S.rao || []).length}|${(ctx.S.cong || []).length}|${(ctx.S.thuyen || []).length}|${(ctx.S.quet && ctx.S.quet.nuoc ? ctx.S.quet.nuoc.length : 0)}`
    ].join("|");
  }
  function lichCuuNan(c) {
    if (!c) return null;
    const sig = _cnSig();
    if (sig !== _cnSigCu) { _cnSigCu = sig; _cnCache.clear(); }
    if (_cnCache.has(c.id)) return _cnCache.get(c.id);
    const res = _lichCuuNanTinh(c);
    _cnCache.set(c.id, res);
    return res;
  }
  function _lichCuuNanTinh(c) {
    const dungCu = ctx.thietBiCuuNan(c.id);
    const cuuBo = dungCu.filter(l => l.cuuNuoc).sort((a, b) => a.cuuNuoc.tBo - b.cuuNuoc.tBo)[0];
    if (cuuBo) {
      const { t1, tBo, pCham, dc, troi } = cuuBo.cuuNuoc;
      const pBo = cuuBo.den, duongDi = cuuBo.a.concat(cuuBo.b.slice(1));
      const t2 = tBo + CN_GD.t_so_cuu;
      return { xe: cuuBo.xuat, dich: pBo, nn: [c.lat, c.lng], duongDi, duongVe: [pBo, pBo], t0: cuuBo.t0,
        tToiBo: cuuBo.tSS, t1, tBo, t2, t3: t2, d: dai(duongDi), cach: CACH_CUU.khieng, thu_tu: 1,
        duoi_nuoc: true, loai_nuoc: c.loai_nuoc || "choi_voi", cach_nuoc: cuuBo.cfg.cach,
        pBo, pCham, duongDiNuoc: [pBo, pCham], duongVeNuoc: [pCham, pBo], dc, troi, dungCu: cuuBo.t.ma };
    }
    // 03/12: Đa nhiệm theo thời gian — cùng 1 xe (CNCH/cứu thương/chữa cháy) cứu nhiều nạn nhân thì tự nối đuôi tuần tự theo thời gian!
    const tb = c.tb_cuu != null ? (ctx.S.thiet_bi || []).find(v => v.id === c.tb_cuu) : null;
    const x = !tb && c.xe != null ? ctx.S.xe.find(v => v.id === c.xe) : null;
    const goc = tb || x; if (!goc) return null;
    const xeTrucTiep = !!(tb && ctx.xeTuXuLy(tb));
    const diemDon = (t, id) => ctx.lichXeTiepCan(t)
      .find(l => l.g.loai_viec === "nan_nhan" && String(l.g.viec_id) === String(id));
    if (xeTrucTiep && !diemDon(tb, c.id)) return null;
    const khoaTo = q => q.tb_cuu != null ? ("tb:" + q.tb_cuu) : (q.xe != null ? ("xe:" + q.xe + ":" + (q.nguoi || []).map(Number).sort().join(",")) : ""); // 04/12: mỗi tổ cứu xong nạn nhân này mới tới nạn nhân kế
    const khoaDonVi = khoaTo(c);
    // 04/12 (ní: "nạn nhân tự di chuyển"): tổ nào có chung người (vd cõng [6] và khiêng [6,5]) thì phải làm nối đuôi, không chạy song song
    const cungNguoi = (p_, q_) => p_.xe != null && q_.xe != null && p_.tb_cuu == null && q_.tb_cuu == null && p_.xe === q_.xe && (p_.nguoi || []).some(so => (q_.nguoi || []).map(Number).includes(+so));
    let cumCN = [c];
    for (let doi_ = true; doi_;) { doi_ = false; (ctx.S.cuu_nan || []).forEach(q => { if (!cumCN.includes(q) && cumCN.some(r => cungNguoi(r, q))) { cumCN.push(q); doi_ = true; } }); }
    const cungDonVi = (ctx.S.cuu_nan || []).filter(q => khoaTo(q) === khoaDonVi || cumCN.includes(q));
    const ctXe = (ctx.S.thiet_bi || []).filter(v => v.nhom === "xe" && v.ma === "xe_cuu_thuong");
    const ctDs = ctXe.length ? ctXe : (ctx.S.thiet_bi || []).filter(v => v.nhom === "nguoi" && v.ma === "y_te");
    let tRanh = (+goc.t_den || 0) + CN_GD.t_bat_dau;
    let pXuat = [goc.lat, goc.lng];
    // 0422e: Xuồng cứu nạn gom nhiều nạn nhân trong 1 chuyến theo sức chở còn lại (suc_cho - soKip) rồi mới quay về bờ (đủ chỗ thì gom hết 1 chuyến; vượt sức chở thì chia nhiều chuyến)
    if (tb && laXuong && laXuong(tb) && (c.duoi_nuoc || diemTrongNuoc([c.lat, c.lng])) && T.CUU_NUOC_HANG) {
      const lkXuN = lichKipXuong ? lichKipXuong(tb) : null;
      if (!lkXuN) return null;
      const dsCheo = cungDonVi.filter(q => (q.duoi_nuoc || diemTrongNuoc([q.lat, q.lng])) && (q.cach_nuoc || "cheo_xuong") === "cheo_xuong");
      if (dsCheo.some(q => q.id === c.id)) {
        const dc = dongChayHienHanh();
        const sucCho = (T.XUONG_THONG_SO && T.XUONG_THONG_SO[tb.ma] && +T.XUONG_THONG_SO[tb.ma].suc_cho) || 8;
        const soKip = lkXuN.so || 2;
        const choNN = Math.max(1, sucCho - soKip);
        const vX = T.tocDoXuongMs ? T.tocDoXuongMs(tb.ma) : 3.86;
        const pBoMac = lkXuN.pBo || mepBoCungPhia(lkXuN.pSrc || pXuat, [c.lat, c.lng]);
        let pStartTrip = pBoMac;
        let tStartTrip = Math.max(lkXuN.tLenXuong, +tb.t_den || 0) + 0.05;
        let conLai = dsCheo.slice(), chuyenSo = 0;
        while (conLai.length) {
          chuyenSo++;
          // Chọn tối đa choNN nạn nhân gần nhất nối tiếp nhau trong 1 chuyến
          const trip = [];
          let pTam = pStartTrip;
          while (trip.length < choNN && conLai.length) {
            conLai.sort((a, b) => kc(pTam, [a.lat, a.lng]) - kc(pTam, [b.lat, b.lng]));
            const nxt = conLai.shift();
            trip.push(nxt);
            pTam = [nxt.lat, nxt.lng];
          }
          const segs = [];
          let pCur = pStartTrip, tCur = tStartTrip;
          for (let m = 0; m < trip.length; m++) {
            const q = trip[m], nnQ = [q.lat, q.lng];
            const loaiInfo = (T.LOAI_NN_NUOC && T.LOAI_NN_NUOC[q.loai_nuoc]) || { troi: true };
            const bd = T.tinhBuDong({ tu: pCur, nn0: nnQ, tBatDau: tCur, vPhuongTienMs: vX, dongChay: dc, troi: loaiInfo.troi });
            const pCham = bd.p_cham;
            const duongDiN = duongNuoc ? duongNuoc(pCur, pCham) : [pCur, pCham];
            const LdiN = dai(duongDiN);
            const tCham = tCur + Math.max(0.05, LdiN / vX / 60);
            const tVot = tCham + 0.25; // +15 s vớt nạn nhân lên xuồng (giả định)
            segs.push({ q, nn: nnQ, loaiInfo, duongDi: duongDiN, LdiN, tA: tCur, tCham, tVot, pCham });
            pCur = pCham; tCur = tVot;
          }
          const ctChuyen = ctDs.slice().sort((a, b) => kc(pCur, [a.lat, a.lng]) - kc(pCur, [b.lat, b.lng]))[0];
          const pBoVe = ctChuyen ? mepBoCungPhia([ctChuyen.lat, ctChuyen.lng], pCur) : pBoMac;
          const duongVeChuyen = duongNuoc ? duongNuoc(pCur, pBoVe) : [pCur, pBoVe];
          const tBoChuyen = tCur + Math.max(0.05, dai(duongVeChuyen) / vX / 60);
          const idxC = segs.findIndex(s => s.q.id === c.id);
          if (idxC >= 0) {
            const sC = segs[idxC];
            const cachBo = CACH_CUU[sC.q.cach] || CACH_CUU.khieng;
            const pDichN = ctChuyen ? [ctChuyen.lat, ctChuyen.lng] : pBoVe;
            const duongVeBo = ctChuyen ? (DD ? (duongQuaCong(pBoVe, pDichN, true) || [pBoVe, pDichN]) : [pBoVe, pDichN]) : [pBoVe, pBoVe];
            const t2N = tBoChuyen + CN_GD.t_so_cuu;
            const t3N = t2N + (ctChuyen ? dai(duongVeBo) / cachBo.v / 60 : 0);
            // Hành trình trên xuồng từ lúc vớt nạn nhân này (tCham) -> vớt tiếp các nạn nhân còn lại trong chuyến -> về bờ (tBoChuyen)
            const hanhTrinhVe = [{ tA: sC.tCham, tB: sC.tVot, duong: [sC.pCham, sC.pCham], viec: "cứu đuối: vớt nạn nhân lên xuồng" }];
            for (let k = idxC + 1; k < segs.length; k++) {
              hanhTrinhVe.push({ tA: segs[k].tA, tB: segs[k].tCham, duong: segs[k].duongDi, viec: `cứu đuối: gom nạn nhân ${k + 1}/${segs.length} lên xuồng` });
              hanhTrinhVe.push({ tA: segs[k].tCham, tB: segs[k].tVot, duong: [segs[k].pCham, segs[k].pCham], viec: "cứu đuối: vớt nạn nhân lên xuồng" });
            }
            hanhTrinhVe.push({ tA: tCur, tB: tBoChuyen, duong: duongVeChuyen, viec: `cứu đuối: xuồng đưa ${segs.length} nạn nhân vào bờ` });
            return {
              xe: pXuat, dich: pDichN, ct: ctChuyen, tb, nn: sC.nn,
              duongDi: [pStartTrip, pStartTrip], duongVe: duongVeBo,
              t0: sC.tA, tToiBo: sC.tA, t1: sC.tCham, tBo: tBoChuyen, t2: t2N, t3: t3N,
              d: sC.LdiN, cach: cachBo, thu_tu: idxC + 1, duoi_nuoc: true,
              loai_nuoc: sC.q.loai_nuoc || "choi_voi", cach_nuoc: "cheo_xuong",
              pBo: pBoVe, pCham: sC.pCham, duongDiNuoc: sC.duongDi, duongVeNuoc: duongVeChuyen,
              hanh_trinh_ve: hanhTrinhVe, dc, troi: sC.loaiInfo.troi,
              suc_cho: sucCho, so_kip_xuong: soKip, cho_nn: choNN, chuyen_so: chuyenSo, so_nn_chuyen: segs.length
            };
          }
          pStartTrip = pBoVe;
          tStartTrip = tBoChuyen + 0.25; // +15 s đưa nạn nhân lên bờ rồi quay ra chuyến kế tiếp (giả định)
        }
      }
    }
    for (let i = 0; i < cungDonVi.length; i++) {
      const q = cungDonVi[i];
      const nn = [q.lat, q.lng];
      if (xeTrucTiep) {
        const tiepCan = diemDon(tb, q.id);
        if (!tiepCan) continue;
        pXuat = tiepCan.den;
        tRanh = Math.max(i ? tRanh : 0, tiepCan.toi);
      }
      const ct = ctDs.slice().sort((a, b) => kc(nn, [a.lat, a.lng]) - kc(nn, [b.lat, b.lng]))[0];
      const tDuKien = Math.max(tRanh, +q._t_som || 0);
      // 0419c (JOB-SUA-22 Đợt 3): Lịch cứu nạn dưới nước (Với–Ném–Chèo–Bơi + trôi dòng chảy + bù dòng + bàn giao lên bờ -> xe 115)
      if ((q.duoi_nuoc || diemTrongNuoc(nn)) && T.CUU_NUOC_HANG) {
        const dc = dongChayHienHanh();
        const loaiInfo = (T.LOAI_NN_NUOC && T.LOAI_NN_NUOC[q.loai_nuoc]) || { troi: true };
        const lkXuN = (tb && laXuong && laXuong(tb) && lichKipXuong) ? lichKipXuong(tb) : null;
        if (tb && laXuong && laXuong(tb) && !lkXuN) {
          if (q.id === c.id) return null;
          continue;
        }
        const pNeoBo = (lkXuN && lkXuN.pSrc) ? lkXuN.pSrc : pXuat;
        const pBo = (lkXuN && lkXuN.pBo) ? lkXuN.pBo : mepBoCungPhia(pNeoBo, nn);
        const kcBo = kc(pBo, nn);
        const cachN = q.cach_nuoc || T.goiYCachCuuNuoc({ kc_bo_m: kcBo, co_xuong: !!(tb && laXuong && laXuong(tb)), loai_nn: q.loai_nuoc });
        const cachBo = CACH_CUU[q.cach] || CACH_CUU.khieng;
        const t0N = lkXuN ? Math.max(Math.max(lkXuN.tLenXuong, +tb.t_den || 0) + 0.05, tRanh) : tDuKien;
        let tToiBo = t0N, t1N = t0N, tBo = t0N, pCham = nn;
        let duongDiBo = [pXuat, pBo], duongDiNuoc = null, duongVeNuoc = null;
        if (cachN === "cheo_xuong") {
          const pStartX = (tb && laXuong && laXuong(tb)) ? (lkXuN && lkXuN.pBo && i === 0 ? lkXuN.pBo : [tb.lat, tb.lng]) : pBo;
          const vX = T.tocDoXuongMs ? T.tocDoXuongMs(tb ? tb.ma : "xuong_cuu_nan") : 3.86;
          const bd = T.tinhBuDong({ tu: pStartX, nn0: nn, tBatDau: t0N, vPhuongTienMs: vX, dongChay: dc, troi: loaiInfo.troi });
          pCham = bd.p_cham;
          duongDiNuoc = duongNuoc ? duongNuoc(pStartX, pCham) : [pStartX, pCham];
          const LdiN = dai(duongDiNuoc);
          t1N = t0N + Math.max(0.05, LdiN / vX / 60);
          // 0420m: Xuồng đưa nạn nhân về bờ có xe 115 (nếu có) hoặc đúng bến bờ của xe nguồn lkXuN.pBo (không chạy lạc sang bờ đối diện/chỉ huy!)
          const pBoVe = ct ? mepBoCungPhia([ct.lat, ct.lng], pCham) : (lkXuN && lkXuN.pBo ? lkXuN.pBo : pBo);
          duongVeNuoc = duongNuoc ? duongNuoc(pCham, pBoVe) : [pCham, pBoVe];
          tBo = t1N + 0.25 + dai(duongVeNuoc) / vX / 60; // +15 s kéo nạn nhân lên xuồng (giả định)
          duongDiBo = [pStartX, pStartX];
          tToiBo = t0N;
          const pDichN = ct ? [ct.lat, ct.lng] : pBoVe;
          const duongVeBo = ct ? (DD ? (duongQuaCong(pBoVe, pDichN, true) || [pBoVe, pDichN]) : [pBoVe, pDichN]) : [pBoVe, pBoVe];
          const t2N = tBo + CN_GD.t_so_cuu;
          const t3N = t2N + (ct ? dai(duongVeBo) / cachBo.v / 60 : 0);
          if (q.id === c.id) {
            return { xe: pXuat, dich: pDichN, ct, tb, nn, duongDi: duongDiBo, duongVe: duongVeBo, t0: t0N, tToiBo, t1: t1N, tBo, t2: t2N, t3: t3N, d: LdiN, cach: cachBo, thu_tu: i + 1, duoi_nuoc: true, loai_nuoc: q.loai_nuoc || "choi_voi", cach_nuoc: cachN, pBo: pBoVe, pCham, duongDiNuoc, duongVeNuoc, dc, troi: loaiInfo.troi };
          }
          tRanh = t3N + 0.08; pXuat = pDichN; continue;
        } else {
          duongDiBo = DD ? (duongQuaCong(pXuat, pBo, true) || [pXuat, pBo]) : [pXuat, pBo];
          const dDiBo = dai(duongDiBo);
          tToiBo = t0N + dDiBo / CN_GD.v_di / 60;
          if (cachN === "boi_ra") {
            const bd = T.tinhBuDong({ tu: pBo, nn0: nn, tBatDau: tToiBo, vPhuongTienMs: T.CUU_NUOC_HANG.v_boi_cuu_ms, dongChay: dc, troi: loaiInfo.troi });
            pCham = bd.p_cham;
            duongDiNuoc = [pBo, pCham];
            t1N = tToiBo + Math.max(0.05, bd.dt_phut);
            const pBoVe = ct ? mepBoCungPhia([ct.lat, ct.lng], pCham) : pBo;
            duongVeNuoc = [pCham, pBoVe];
            tBo = t1N + 0.15 + kc(pCham, pBoVe) / T.CUU_NUOC_HANG.v_keo_boi_ms / 60;
            const pDichN = ct ? [ct.lat, ct.lng] : pBoVe;
            const duongVeBo = ct ? (DD ? (duongQuaCong(pBoVe, pDichN, true) || [pBoVe, pDichN]) : [pBoVe, pDichN]) : [pBoVe, pBoVe];
            const t2N = tBo + CN_GD.t_so_cuu;
            const t3N = t2N + (ct ? dai(duongVeBo) / cachBo.v / 60 : 0);
            if (q.id === c.id) {
              return { xe: pXuat, dich: pDichN, ct, tb, nn, duongDi: duongDiBo, duongVe: duongVeBo, t0: t0N, tToiBo, t1: t1N, tBo, t2: t2N, t3: t3N, d: dDiBo, cach: cachBo, thu_tu: i + 1, duoi_nuoc: true, loai_nuoc: q.loai_nuoc || "choi_voi", cach_nuoc: cachN, pBo: pBoVe, pCham, duongDiNuoc, duongVeNuoc, dc, troi: loaiInfo.troi };
            }
            tRanh = t3N + 0.08; pXuat = pDichN; continue;
          } else {
            // voi_sao / nem_phao: đứng trên bờ pBo, ném/với rồi kéo thẳng vào bờ
            pCham = loaiInfo.troi ? T.viTriTroi(nn, tToiBo, dc) : nn;
            t1N = tToiBo + T.CUU_NUOC_HANG.t_nem_phut;
            tBo = t1N + kc(pCham, pBo) / T.CUU_NUOC_HANG.v_keo_day_ms / 60;
            const pDichN = ct ? [ct.lat, ct.lng] : pBo;
            const duongVeBo = ct ? (DD ? (duongQuaCong(pBo, pDichN, true) || [pBo, pDichN]) : [pBo, pDichN]) : [pBo, pBo];
            const t2N = tBo + CN_GD.t_so_cuu;
            const t3N = t2N + (ct ? dai(duongVeBo) / cachBo.v / 60 : 0);
            if (q.id === c.id) {
              return { xe: pXuat, dich: pDichN, ct, tb, nn, duongDi: duongDiBo, duongVe: duongVeBo, t0: t0N, tToiBo, t1: t1N, tBo, t2: t2N, t3: t3N, d: dDiBo, cach: cachBo, thu_tu: i + 1, duoi_nuoc: true, loai_nuoc: q.loai_nuoc || "choi_voi", cach_nuoc: cachN, pBo, pCham, duongDiNuoc: [pBo, pCham], duongVeNuoc: [pCham, pBo], dc, troi: loaiInfo.troi };
            }
            tRanh = t3N + 0.08; pXuat = pDichN; continue;
          }
        }
      }
      // 04/12 (ní): đưa nạn nhân ra xa vùng ngoài (xe cứu thương hoặc bãi tập kết an toàn ngoài >= 2× vùng nguy hiểm + 8 m, ưu tiên phía cổng/hướng thoát — giả định)
      let pDich = ct ? (diemDon(ct, q.id)?.den || [ct.lat, ct.lng]) : xeTrucTiep ? pXuat.slice() : [goc.lat, goc.lng];
      if (!ct && dsDam().length) {
        const dG = dsDam()[damGan(pDich)];
        const C_ = [dG.lat, dG.lng], rAnToanNgoai = Math.max(banKinhVungChay(dG, tDuKien) * 2 + 8, (+ctx.S.cach_lua || 15) + 10);
        if (kc(pDich, C_) < rAnToanNgoai) {
          const pHuong = ctx.S.xuat_phat || (ctx.S.cong[0] ? [ctx.S.cong[0].lat, ctx.S.cong[0].lng] : pDich);
          const hRa = kc(C_, pHuong) > 1 ? huong(C_, pHuong) : huong(C_, pDich);
          pDich = diem(C_[0], C_[1], rAnToanNgoai, hRa);
        } else {
          // Đẩy lùi thêm 6 m ra phía ngoài lưng xe để nạn nhân nằm tách hẳn vùng tác chiến (giả định)
          pDich = diem(pDich[0], pDich[1], 6, huong(C_, pDich));
        }
      }
      // 04/12: đường đi cứu cố định theo phút xuất phát (không đổi theo thanh thời gian) + men rìa vùng an toàn quanh lửa
      const duongDi_ = vongQuanhLua(DD ? (duongQuaCong(pXuat, nn, true) || [pXuat, nn]) : [pXuat, nn], tDuKien);
      const duongVe_ = vongQuanhLua(DD ? (duongQuaCong(nn, pDich, true) || [nn, pDich]) : [nn, pDich], tDuKien);
      const dDi = dai(duongDi_), dVe = dai(duongVe_), cach = CACH_CUU[q.cach] || CACH_CUU.khieng;
      const doCuu = ctx.thietBiCuuNan(q.id);
      const tDoCuu = Math.max(0, ...doCuu.filter(l => ["cang", "day_cuu_nan"].includes(l.t.ma)).map(l => l.tSS));
      const t0Goc = Math.max(tRanh, +q._t_som || 0, tDoCuu); // 04/12: chữa cháy trước thì rải vòi xong mới đi cứu
      const demGan = q.cach === "nhay_dem" && TAC_DUNG_TB.dem_hoi ? (ctx.S.thiet_bi || []).filter(tb => tb.ma === "dem_hoi" && kc([tb.lat, tb.lng], nn) <= TAC_DUNG_TB.dem_hoi.tam_m).sort((a, b) => kc([a.lat, a.lng], nn) - kc([b.lat, b.lng], nn))[0] : null;
      const coThang = TAC_DUNG_TB.thang_3 && (ctx.S.thiet_bi || []).some(tb => tb.ma === "thang_3" && kc([tb.lat, tb.lng], nn) <= TAC_DUNG_TB.thang_3.tam_m && tSanSangTB(tb) <= t0Goc + 0.5);
      const coQuat = TAC_DUNG_TB.quat_hut_khoi && (ctx.S.thiet_bi || []).some(tb =>
        ["quat_hut_khoi", "xe_hut_khoi"].includes(tb.ma) && ctx.quatPhu(tb, nn, t0Goc + 0.5));
      const kqCN = T.tinhHieuQuaCuuNanTB({ t0: t0Goc, dDi, dVe, vDi: CN_GD.v_di, vVe: cach.v, tSoCuu: CN_GD.t_so_cuu, nhayDem: !!demGan, tDemSanSang: demGan ? tSanSangTB(demGan) : null, coThang, coQuat });
      const t0 = kqCN.t0, t1 = kqCN.t1, t2 = kqCN.t2, t3 = kqCN.t3;
      if (q.id === c.id) {
        return { xe: pXuat, dich: pDich, ct, tb, nn, duongDi: duongDi_, duongVe: duongVe_, t0, t1, t2, t3, d: dDi, cach, thu_tu: i + 1 };
      }
      tRanh = t3 + 0.08; // bàn giao nhanh ~5 giây (giả định) rồi quay lại cứu nạn nhân kế tiếp
      pXuat = pDich;
    }
    return null;
  }
  // 03/12/2026 (người dùng: "người cứu nạn phải đi tới nạn nhân rồi mới làm"; "thiếu người cứu thì cảnh báo trước khi bắt đầu"):
  // có đủ người cứu thật không: xe CNCH có số 1, số 2; xe chữa cháy phải có đúng các số được giao trong kíp.
  function nguoiCuuThieu(c) {
    if (ctx.thietBiCuuNan(c.id).some(l => l.cuuNuoc)) return null;
    if (c.tb_cuu != null) return (ctx.S.thiet_bi || []).some(t => t.id === c.tb_cuu) ? null : "xe cứu nạn đã bị xóa";
    if (c.xe == null) return "chưa có xe nào nhận cứu (thêm xe cứu nạn hoặc xe chữa cháy)";
    const x = ctx.S.xe.find(v => v.id === c.xe); if (!x) return "xe được giao đã bị xóa";
    if (c._het_nguoi) return `đội hình xe ${ctx.S.xe.indexOf(x) + 1} dùng hết người cầm / phụ lăng — không còn người rảnh cứu nạn (tăng kíp, chọn bài ít lăng hơn hoặc giao xe khác)`;
    const kh = ctx.KQ && ctx.KQ.keHoach && ctx.KQ.keHoach[x.id]; if (!kh) return null;
    const can = (CACH_CUU[c.cach] || CACH_CUU.khieng).can, co = (c.nguoi || []).filter(so => kh.nguoi.some(n => n.so === so));
    if (co.length < can) return `xe ${ctx.S.xe.indexOf(x) + 1} chỉ có ${kh.nguoi.length} người, không còn đủ ${can} người để ${(CACH_CUU[c.cach] || CACH_CUU.khieng).ten.toLowerCase()}`;
    return null;
  }
  function viTriCuuNan(c, t) {
    const l = lichCuuNan(c);
    if (!l) {
      // Nạn nhân dưới nước chưa có đơn vị nhận vẫn trôi theo dòng chảy nếu v_ms > 0!
      if ((c.duoi_nuoc || diemTrongNuoc([c.lat, c.lng])) && T.viTriTroi) {
        const dc = dongChayHienHanh();
        const troi = !(c.loai_nuoc === "chim");
        return { nguoi: null, nn: troi ? T.viTriTroi([c.lat, c.lng], t, dc) : [c.lat, c.lng], viec: "chờ cứu nạn dưới nước", duoi_nuoc: true };
      }
      return null;
    }
    if (nguoiCuuThieu(c)) {
      const pN = l.duoi_nuoc && l.troi && T.viTriTroi ? T.viTriTroi(l.nn, t, l.dc) : l.nn;
      return { nguoi: null, nn: pN, viec: "chờ người cứu" }; // không có người tới thì nạn nhân không tự di chuyển
    }
    if (l.duoi_nuoc) {
      const pTroiNow = l.troi && T.viTriTroi ? T.viTriTroi(l.nn, Math.min(t, l.t1), l.dc) : l.nn;
      if (t < l.t0) return { nguoi: null, nn: l.troi && T.viTriTroi ? T.viTriTroi(l.nn, t, l.dc) : l.nn, viec: "" };
      if (l.cach_nuoc === "cheo_xuong") {
        if (t < l.t1) {
          const f = (t - l.t0) / Math.max(1e-6, l.t1 - l.t0);
          const Ln = dai(l.duongDiNuoc), p = diemDoc(l.duongDiNuoc, f * Ln);
          return { gd: "di", nguoi: p, nn: pTroiNow, viec: "cứu đuối: xuồng tiếp cận nạn nhân", huong: Math.round(huong(p, l.pCham)), tren_nuoc: true };
        }
        if (t < l.tBo) {
          if (Array.isArray(l.hanh_trinh_ve) && l.hanh_trinh_ve.length) {
            const seg = l.hanh_trinh_ve.find(s => t <= s.tB + 1e-9) || l.hanh_trinh_ve[l.hanh_trinh_ve.length - 1];
            const Ln = dai(seg.duong);
            const f = (t - seg.tA) / Math.max(1e-6, seg.tB - seg.tA);
            const p = Ln > 0.05 ? diemDoc(seg.duong, Math.max(0, Math.min(1, f)) * Ln) : seg.duong[0];
            const pCuoi = seg.duong[seg.duong.length - 1];
            const hSeg = kc(p, pCuoi) > 0.1 ? Math.round(huong(p, pCuoi)) : Math.round(huong(p, l.pBo));
            return { gd: "ve", nguoi: p, nn: p, viec: seg.viec || "cứu đuối: xuồng đưa nạn nhân vào bờ", huong: hSeg, tren_nuoc: true };
          }
          const f = (t - l.t1) / Math.max(1e-6, l.tBo - l.t1);
          const Ln = dai(l.duongVeNuoc), p = diemDoc(l.duongVeNuoc, f * Ln);
          return { gd: "ve", nguoi: p, nn: p, viec: "cứu đuối: xuồng đưa nạn nhân vào bờ", huong: Math.round(huong(p, l.pBo)), tren_nuoc: true };
        }
      } else {
        if (t < l.tToiBo) {
          const f = (t - l.t0) / Math.max(1e-6, l.tToiBo - l.t0);
          const p = diemDoc(l.duongDi, f * l.d);
          return { gd: "di", nguoi: p, nn: pTroiNow, viec: "cứu đuối: tới mép bờ", huong: Math.round(huong(p, l.pBo)) };
        }
        if (t < l.t1) {
          if (l.cach_nuoc === "boi_ra") {
            const f = (t - l.tToiBo) / Math.max(1e-6, l.t1 - l.tToiBo);
            const p = [l.pBo[0] + (l.pCham[0] - l.pBo[0]) * f, l.pBo[1] + (l.pCham[1] - l.pBo[1]) * f];
            return { gd: "di", nguoi: p, nn: pTroiNow, viec: "cứu đuối: bơi ra tiếp cận", huong: Math.round(huong(p, l.pCham)), tren_nuoc: true };
          }
          // 0420f (ní): phao/sào phải BAY ra rồi mới tới người — f_nem 0→1 trong pha ném
          const fNem = (t - l.tToiBo) / Math.max(1e-6, l.t1 - l.tToiBo);
          return { gd: "di", nguoi: l.pBo, nn: pTroiNow, day_keo: [l.pBo, pTroiNow], f_nem: Math.max(0, Math.min(1, fNem)), viec: l.cach_nuoc === "voi_sao" ? "cứu đuối: với sào từ bờ" : "cứu đuối: ném phao / túi dây", huong: Math.round(huong(l.pBo, pTroiNow)) };
        }
        if (t < l.tBo) {
          const f = (t - l.t1) / Math.max(1e-6, l.tBo - l.t1);
          const p = [l.pCham[0] + (l.pBo[0] - l.pCham[0]) * f, l.pCham[1] + (l.pBo[1] - l.pCham[1]) * f];
          if (l.cach_nuoc === "boi_ra") {
            return { gd: "ve", nguoi: diem(p[0], p[1], 0.6, (huong(l.pCham, l.pBo) + 90) % 360), nn: p, viec: "cứu đuối: kéo bơi nạn nhân vào bờ", huong: Math.round(huong(l.pCham, l.pBo)), tren_nuoc: true };
          }
          return { gd: "ve", nguoi: l.pBo, nn: p, day_keo: [l.pBo, p], viec: "cứu đuối: kéo nạn nhân vào bờ", huong: Math.round(huong(l.pBo, p)) };
        }
      }
      if (t < l.t2) return { gd: "so_cuu", nguoi: l.pBo, nn: l.pBo, viec: "cứu đuối: sơ cứu trên bờ", huong: Math.round(huong(l.pBo, l.dich)) };
      if (t < l.t3) {
        const f = (t - l.t2) / Math.max(1e-6, l.t3 - l.t2);
        const Lve = dai(l.duongVe), p = diemDoc(l.duongVe, f * Lve);
        const hVe = Math.round(huong(l.pBo, l.dich));
        return { gd: "ve", nguoi: diem(p[0], p[1], 0.55, (hVe + 90) % 360), nn: p, viec: "cứu nạn: đưa ra " + (l.ct ? (l.ct.ma === "y_te" ? "tổ Y tế" : "xe 115") : "tập kết bờ"), huong: hVe };
      }
      if (l.ct) {
        if (l.ct.ma === "y_te") return { gd: "xong", nguoi: null, nn: l.dich, viec: "Y tế sơ cứu tại bờ" };
        const tXong = l.t3 + CN_GD.t_cuu_thuong;
        if (t < tXong) return { gd: "xong", nguoi: diem(l.dich[0], l.dich[1], 2.5, 90), nn: diem(l.dich[0], l.dich[1], 1.5, 90), viec: "sơ cứu trên xe 115", huong: Math.round(huong(diem(l.dich[0], l.dich[1], 2.5, 90), l.dich)) };
        return { gd: "xong", nguoi: null, nn: null, viec: "đã chuyển viện" };
      }
      return { gd: "xong", nguoi: null, nn: l.pBo, viec: "cứu đuối: đã đưa lên bờ an toàn" };
    }
    if (t < l.t0) return { nguoi: null, nn: l.nn, viec: "" };
    if (t < l.t1) {
      const f = (t - l.t0) / Math.max(1e-6, l.t1 - l.t0);
      const p = diemDoc(l.duongDi, f * l.d);
      const pSau = diemDoc(l.duongDi, Math.min(l.d, f * l.d + 0.5));
      return { gd: "di", nguoi: p, nn: l.nn, viec: "cứu nạn: tới nạn nhân", huong: kc(p, pSau) > 0.05 ? Math.round(huong(p, pSau)) : Math.round(huong(p, l.nn)) };
    }
    if (t < l.t2) return { gd: "so_cuu", nguoi: l.nn, nn: l.nn, viec: "cứu nạn: sơ cứu", huong: Math.round(huong(l.xe, l.nn)) };
    if (t < l.t3) {
      const f = (t - l.t2) / Math.max(1e-6, l.t3 - l.t2);
      const Lve = dai(l.duongVe);
      const p = diemDoc(l.duongVe, f * Lve);
      const pSau = diemDoc(l.duongVe, Math.min(Lve, f * Lve + 0.5));
      const hVe = kc(p, pSau) > 0.05 ? Math.round(huong(p, pSau)) : Math.round(huong(p, l.dich));
      // JOB-SUA-21 (3.1): gd="ve" = đang đưa ra. 0417j: người mang lệch 0,55 m như trước SUA-21; chỉ ẩn nạn nhân khi cõng/dìu có người mang trong cảnh (xem veNanNhan)
      return { gd: "ve", nguoi: diem(p[0], p[1], 0.55, (hVe + 90) % 360), nn: p, viec: "cứu nạn: " + l.cach.ten.toLowerCase().replace(/ \(.*/, "") + (l.ct ? " ra xe cứu thương" : " ra xe"), huong: hVe };
    }
    if (l.ct) {
      if (l.ct.ma === "y_te") return { gd: "xong", nguoi: null, nn: l.dich, viec: "Y tế sơ cứu tại hiện trường" };
      const tXong = l.t3 + CN_GD.t_cuu_thuong;
      if (t < tXong) return { gd: "xong", nguoi: diem(l.dich[0], l.dich[1], 2.5, 90), nn: diem(l.dich[0], l.dich[1], 1.5, 90), viec: "sơ cứu trên xe 115", huong: Math.round(huong(diem(l.dich[0], l.dich[1], 2.5, 90), l.dich)) };
      // 04/12 (ní): bàn giao xong xe cứu thương -> chiến sĩ quay về đứng cạnh xe mình
      const dVeXe = kc(l.dich, l.xe), tVeXe = dVeXe > 3 ? dVeXe / V_DI / 60 : 0;
      if (tVeXe > 0.01 && t < tXong + tVeXe) {
        const fV = (t - tXong) / tVeXe;
        const pV = [l.dich[0] + (l.xe[0] - l.dich[0]) * fV, l.dich[1] + (l.xe[1] - l.dich[1]) * fV];
        return { gd: "xong", nguoi: pV, nn: null, viec: "cứu nạn xong, về xe", huong: Math.round(huong(l.dich, l.xe)) };
      }
      return { gd: "xong", nguoi: null, nn: null, viec: "đã chuyển viện" };
    }
    // 04/12 (ní): đưa nạn nhân ra xe xong (~9 giây bàn giao, giả định) -> nhả chiến sĩ về đứng gọn cạnh xe chờ lệnh
    if (t < l.t3 + 0.15) return { gd: "xong", nguoi: diem(l.dich[0], l.dich[1], 3, 90), nn: diem(l.dich[0], l.dich[1], 4, 90), viec: "cứu nạn: đã đưa ra", huong: Math.round(huong(diem(l.dich[0], l.dich[1], 3, 90), l.dich)) };
    return { gd: "xong", nguoi: null, nn: diem(l.dich[0], l.dich[1], 4, 90), viec: "cứu nạn: đã đưa ra" };
  }
  // 0417k: lúc + chỗ viTriCuuNan nhả người cứu (nguoi thành null) — khớp đúng các nhánh ở trên
  function raCuuNan(l) {
    if (l.ct) { const d = kc(l.dich, l.xe); return { tRa: l.t3 + CN_GD.t_cuu_thuong + (d > 3 ? d / V_DI / 60 : 0), pRa: l.xe }; }
    return { tRa: l.t3 + 0.15, pRa: diem(l.dich[0], l.dich[1], 3, 90) };
  }
  // 0417k: phút người cứu đi bộ (thẳng, V_DI) về tới chỗ pVe cạnh xe sau khi nhả
  function tXongCuuNan(l, pVe) { const r = raCuuNan(l); return r.tRa + kc(r.pRa, pVe) / V_DI / 60; }
  // 0417g (ní: "chỉnh vị trí thì chỉnh nguyên cả đoạn"): kéo người lúc đang đứng làm 1 việc thì chỗ mới áp cho
  // CẢ đoạn việc đó [t, t_het] (tới nơi đã đứng đúng chỗ mới), đi vào/ra đoạn thì men dần trong tr phút (đi bộ V_DI).

  function apCuuNan(canh) {
    (ctx.S.cuu_nan || []).forEach(c => {
      const v = viTriCuuNan(c, ctx.S.t); if (!v || !v.nguoi) return;
      const tenTb = c.thiet_bi && window.HinhVe && HinhVe.DM.thiet_bi[c.thiet_bi] ? ` (${HinhVe.DM.thiet_bi[c.thiet_bi].ten})` : "";
      (c.nguoi || []).forEach((so, i) => {
        const n = canh.nguoi.find(m => m.id === c.xe * 100 + +so);
        if (!n) return;
        if (v.tren_nuoc && c.cach_nuoc === "boi_ra") {
          // 0419y: Tách 2 chiến sĩ bơi song song 2 bên vuông góc hướng bơi (~1,8 m); khi kéo về, người 2 bơi hộ tống không vẽ đúp nạn nhân
          const hBoi = v.huong != null ? v.huong : 0;
          const gocNgang = (hBoi + (i % 2 === 0 ? 90 : 270)) % 360;
          const lech = c.nguoi.length > 1 ? 0.9 : 0;
          n.vi_tri = lech ? diem(v.nguoi[0], v.nguoi[1], lech, gocNgang) : [v.nguoi[0], v.nguoi[1]];
          n.dang_lam = (v.gd === "ve" && i > 0) ? "cứu đuối: bơi hộ tống vào bờ" : (v.viec + tenTb);
          n.huong = hBoi;
        } else {
          n.vi_tri = diem(v.nguoi[0], v.nguoi[1], 0.7 * i, 90);
          n.dang_lam = v.viec + tenTb;
          if (v.huong != null) n.huong = v.huong;
        }
      });
    });
    return apMocVaChongChong(canh);
  }
  // Thiết bị lấy từ xe hoặc từ kho: chiến sĩ mang tới chỗ đặt theo đường né tường (1,5 m/s, giả định), tới nơi mới hiện thiết bị.

  function anNanNhanKhiMang(c, v) {
    if (ctx.S.lop.so_do || ctx.S.lop.an_nguoi || (window.HinhVe && HinhVe.bat2D)) return false;
    if (v && /kéo bơi/i.test(v.viec || "")) {
      return !!(ctx.canhCuoi && ctx.canhCuoi.nguoi && ctx.canhCuoi.nguoi.some(ng => ng && ng.vai !== "nan_nhan" && ng.vi_tri && /kéo bơi/i.test(ng.dang_lam || "") && kc(ng.vi_tri, v.nn) < 3.5));
    }
    if (c.cach !== "cong" && c.cach !== "diu") return false;
    const re = c.cach === "cong" ? /cõng/i : /dìu/i;
    return !!(ctx.canhCuoi && ctx.canhCuoi.nguoi && ctx.canhCuoi.nguoi.some(ng => ng && ng.vai !== "nan_nhan" && ng.vi_tri && re.test(ng.dang_lam || "") && kc(ng.vi_tri, v.nn) < 3));
  }
  function veNanNhan(canhChay) {
    (ctx.S.cuu_nan || []).forEach(c => {
      const v = canhChay ? viTriCuuNan(c, ctx.S.t) : null;
      if (canhChay && v && v.nn === null) return; // đã lên xe 115 chuyển viện
      if (canhChay && v && v.gd === "ve" && anNanNhanKhiMang(c, v)) return; // JOB-SUA-21 (3.1) + 0417j: hình người cõng/dìu đã vẽ sẵn nạn nhân
      const p = v ? v.nn : [c.lat, c.lng];
      const laNuoc = !!(c.duoi_nuoc || diemTrongNuoc([c.lat, c.lng]));
      if (laNuoc) {
        // 0419c: Vệt trôi dòng chảy (chỉ hình, không chữ trên bản đồ) & dây kéo phao/sào khi đang cứu
        const dc = dongChayHienHanh();
        if (dc.v_ms > 0 && c.loai_nuoc !== "chim" && T.viTriTroi) {
          const pCuoiTroi = T.viTriTroi([c.lat, c.lng], canhChay ? Math.max(0.5, ctx.S.t) : 2.0, dc);
          L.polyline([[c.lat, c.lng], pCuoiTroi], { color: "#0ea5e9", weight: 2.5, dashArray: "4 6", opacity: 0.85, interactive: false }).addTo(lopVe);
          L.circleMarker(pCuoiTroi, { radius: 4, color: "#0284c7", weight: 1.5, fillColor: "#7dd3fc", fillOpacity: 0.9, interactive: false }).addTo(lopVe);
        }
        if (c.loai_nuoc === "chim") {
          L.circle(p, { radius: 6, color: "#0369a1", weight: 2, dashArray: "4 4", fillColor: "#38bdf8", fillOpacity: 0.14, interactive: false }).addTo(lopVe);
        }
        if (canhChay && v && v.day_keo) {
          // 0420f (ní): phao bay theo đường cong từ tay chiến sĩ ra, rơi trúng rồi ôm vào người nạn nhân; sào thò dần ra.
          const lich = lichCuuNan(c);
          const laSao = (lich?.cach_nuoc || c.cach_nuoc) === "voi_sao";
          const pA = v.day_keo[0], pN = v.day_keo[1];
          const fN = v.f_nem == null ? 1 : v.f_nem;
          // pha ném: 0–0,3 lấy đà (phao trên tay), 0,3–0,75 bay, 0,75–1 nạn nhân bám phao (giả định chia nhịp để xem)
          const fBay = laSao ? Math.min(1, fN / 0.6) : Math.max(0, Math.min(1, (fN - 0.3) / 0.45));
          const dAN = kc(pA, pN), hAN = huong(pA, pN);
          const pDau = diem(pA[0], pA[1], dAN * fBay, hAN); // đầu phao/sào hiện tại
          const daToi = fBay >= 1;
          if (laSao) {
            L.polyline([pA, pDau], { color: "#f59e0b", weight: 4, opacity: 0.95, lineCap: "round", interactive: false }).addTo(lopVe);
          } else {
            // dây chùng: bay thì dây theo sau phao, tới rồi thì dây căng từ bờ tới người
            L.polyline([pA, pDau], { color: "#f97316", weight: 3, dashArray: daToi ? null : "6 4", opacity: 0.95, interactive: false }).addTo(lopVe);
            // bay: phao cao dần rồi hạ (cung parabol) — to lên ở giữa đường như đang bay cao
            const cao = daToi ? 0 : Math.sin(Math.PI * fBay);
            const sz = Math.round(daToi ? 40 : 24 + 14 * cao);
            const pVe = daToi ? pN : diem(pDau[0], pDau[1], dAN * 0.25 * cao, 0); // nhích lên phía bắc mô phỏng độ cao
            if (fBay > 0 || fN < 0.3) {
              const quay = daToi ? 0 : Math.round(fBay * 540);
              L.marker(fBay > 0 ? pVe : pA, {
                interactive: false, zIndexOffset: daToi ? 790 : 860, // tới rồi nằm DƯỚI hình nạn nhân = người ôm phao
                icon: L.divIcon({ className: "", iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2], html: `<img src="hinh/thiet_bi/phao_tron.png?v=dot5" alt="" style="width:${sz}px;height:${sz}px;object-fit:contain;transform:rotate(${quay}deg);filter:drop-shadow(0 ${daToi ? 1 : 3 + 6 * cao}px ${daToi ? 2 : 4}px rgba(0,0,0,.45))">` }),
              }).addTo(lopVe);
            }
          }
          if (laSao) {
            L.marker(pDau, {
              interactive: false, zIndexOffset: 840,
              icon: L.divIcon({ className: "", iconSize: [28, 28], iconAnchor: [14, 14], html: `<img src="hinh/thiet_bi/sao_cuu_ho.png?v=dot5" alt="" style="width:28px;height:28px;object-fit:contain;transform:rotate(${Math.round(hAN)}deg);filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))">` }),
            }).addTo(lopVe);
          }
        }
        // 0419s + 0419y: Vệt sóng chữ V nhỏ phía sau từng chiến sĩ đang bơi ra cứu
        if (canhChay && v && v.tren_nuoc && c.cach_nuoc === "boi_ra" && v.nguoi && v.huong != null) {
          const hSau = (v.huong + 180) % 360;
          const nBoi = Math.max(1, (c.nguoi || []).length);
          for (let ib = 0; ib < nBoi; ib++) {
            const lech = nBoi > 1 ? 0.9 : 0;
            const gocN = (v.huong + (ib % 2 === 0 ? 90 : 270)) % 360;
            const pB = lech ? diem(v.nguoi[0], v.nguoi[1], lech, gocN) : v.nguoi;
            const pTrai = diem(pB[0], pB[1], 3.4, (hSau + 24) % 360);
            const pPhai = diem(pB[0], pB[1], 3.4, (hSau - 24 + 360) % 360);
            L.polyline([pTrai, pB, pPhai], { color: "#e0f2fe", weight: 2.2, opacity: 0.85, dashArray: "3 4", interactive: false }).addTo(lopVe);
          }
        }
      }
      const chuaCoNguoi = c.xe == null && c.tb_cuu == null;
      if (chuaCoNguoi || (canhChay && v && v.gd !== "xong")) vongCanhBao(p, laNuoc ? "#0284c7" : (chuaCoNguoi ? "#ef4444" : "#f97316"), 15);
      const nhanNN = laNuoc ? ("Nạn nhân dưới nước" + (T.LOAI_NN_NUOC && T.LOAI_NN_NUOC[c.loai_nuoc] ? " · " + T.LOAI_NN_NUOC[c.loai_nuoc].ten : "")) : "Nạn nhân";
      let icNN = hinhTinh("nguoi", "nan_nhan", 0, dangChon("cuu_nan", c.id));
      if (laNuoc && !ctx.S.lop.so_do && !(window.HinhVe && HinhVe.bat2D)) {
        const imgN = c.loai_nuoc === "bam_vat_noi" ? "hinh/nguoi/nan_nhan_bam_vat_noi.png?v=dot5"
          : (c.loai_nuoc === "noi_bat_dong" || c.loai_nuoc === "chim") ? "hinh/nguoi/nan_nhan_noi_bat_tinh.png?v=dot5"
          : "hinh/nguoi/nan_nhan_duoi_nuoc_1.png?v=dot5";
        icNN = L.divIcon({ className: dangChon("cuu_nan", c.id) ? "chon-mk" : "", iconSize: [30, 30], iconAnchor: [15, 15], html: `<img src="${imgN}" alt="" style="width:30px;height:30px;object-fit:contain;filter:drop-shadow(0 0 2px #fff)">` });
      }
      const mk = gan(L.marker(p, { draggable: !canhChay, icon: icNN, zIndexOffset: 800 }), "cuu_nan", c.id, nhanNN);
      if (!canhChay) mk.on("dragend", e => { const q = e.target.getLatLng(); c.lat = q.lat; c.lng = q.lng; c.duoi_nuoc = diemTrongNuoc([c.lat, c.lng]); doi(); });
      mk.addTo(lopVe);
    });
  }

  // Trang bị cơ bản mặc định trên từng xe hỗ trợ (01/12: bổ sung đủ mọi loại xe để tự phục vụ mô phỏng; kho hiện trường bổ sung sau)

    return {
      CACH_CUU, CN_GD, mepBoCungPhia, nguoiDangPhun, chonNguoiCuuNan, lichCuuNan,
      nguoiCuuThieu, viTriCuuNan, raCuuNan, tXongCuuNan, apCuuNan,
      anNanNhanKhiMang, veNanNhan, hoiNanNhan, bangCuuNan
    };
  };
})(window);
