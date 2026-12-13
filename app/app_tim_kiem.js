// 0427s37 (JOB-SUA-37): Ô tìm kiếm nhanh ở giữa trên (món trong phương án / thêm món / địa chỉ; Ctrl+K & /)
(function (W) {
  W.AppModules = W.AppModules || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const boDau = s => String(s == null ? "" : s)
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/Đ/g, "D")
    .toLowerCase().trim();

  const BO_QUA_DM = new Set([
    "xe_thang_than", "xe_thang_can", "xe_thang_gio", "xuong_bom_phun", "xuong_tren_ro_mooc",
    "ghe_nho", "ghe_nho_chay", "thuyen_may", "thuyen_may_chay", "thuyen_khach", "thuyen_khach_chay",
    "khieng_cang", "so_cuu", "chien_si", "chi_huy", "cam_lang", "binh_tho", "lai_xe", "trinh_sat"
  ]);

  function hinhNho(ma, fbUrl, emoji) {
    if (!ma) return `<span class="tk-em" aria-hidden="true">${emoji || "🔍"}</span>`;
    const m = esc(ma);
    const fb = fbUrl ? ` data-fb-src="${esc(fbUrl)}"` : "";
    return `<img class="tk-ic" src="hinh/o2d/${m}.svg" alt="" draggable="false" data-fb-png="hinh/o/${m}.png"${fb} data-fb-an="1">`;
  }
  function tamDaGiac(pts) {
    if (!Array.isArray(pts) || !pts.length) return null;
    let la = 0, ln = 0, n = 0;
    pts.forEach(p => { if (Array.isArray(p) && p.length >= 2) { la += +p[0]; ln += +p[1]; n++; } });
    return n ? [la / n, ln / n] : null;
  }

  W.AppModules.taoTimKiem = function (ctx) {
    const map = ctx.map;
    let wrap = document.getElementById("o-tim-nhanh");
    if (wrap) return { mo: () => { const ip = wrap.querySelector("input"); if (ip) ip.focus(); } };

    wrap = document.createElement("div");
    wrap.id = "o-tim-nhanh";
    wrap.innerHTML = `
      <div class="tk-khung">
        <span class="tk-kinh" aria-hidden="true">🔍</span>
        <input type="text" class="tk-input" placeholder="Tìm món, thêm thiết bị, địa chỉ…" autocomplete="off" spellcheck="false" aria-label="Tìm kiếm trong phương án, thêm món hoặc địa chỉ">
        <button type="button" class="tk-xoa" title="Xóa" aria-label="Xóa" hidden>✕</button>
        <kbd class="tk-phim">Ctrl+K</kbd>
      </div>
      <div class="tk-goi-y" hidden role="listbox"></div>`;

    // Đặt vào giữa thanh tiêu đề nếu chạy exe (Tauri) và chừa hai vùng kéo .tt-keo hai bên; còn lại đặt giữa trên #vung-map
    function ganViTri() {
      const bar = document.getElementById("thanh-tren");
      const laTauri = document.body.classList.contains("tauri-app") || !!(W.__TAURI__ && W.__TAURI__.window);
      if (laTauri && bar && !bar.hidden) {
        if (wrap.parentElement !== bar) {
          const keo = bar.querySelector(".tt-keo");
          const phai = bar.querySelector(".tt-phai");
          if (keo) {
            // Đảm bảo có 2 vùng kéo đối xứng hai bên ô tìm để luôn kéo cửa sổ dễ dàng
            let keo2 = bar.querySelector(".tt-keo-phai");
            if (!keo2) {
              keo2 = document.createElement("div");
              keo2.className = "tt-keo tt-keo-phai";
              keo2.setAttribute("data-tauri-drag-region", "");
            }
            bar.insertBefore(wrap, keo.nextSibling);
            bar.insertBefore(keo2, phai || null);
          } else {
            bar.insertBefore(wrap, phai || null);
          }
          wrap.classList.add("trong-tt");
        }
      } else {
        const vm = document.getElementById("vung-map") || document.getElementById("canh") || document.body;
        if (wrap.parentElement !== vm) {
          vm.appendChild(wrap);
          wrap.classList.remove("trong-tt");
        }
      }
    }
    ganViTri();
    if (typeof L !== "undefined" && L.DomEvent) {
      L.DomEvent.disableClickPropagation(wrap);
      L.DomEvent.disableScrollPropagation(wrap);
    }

    const inputEl = wrap.querySelector(".tk-input");
    const xoaBtn = wrap.querySelector(".tk-xoa");
    const boxEl = wrap.querySelector(".tk-goi-y");
    let dsKetQua = [];
    let chonIdx = -1;
    let henDiaChi = null;
    let lanDiaChi = 0;
    let diaChiDs = [];
    let diaChiTrangThai = ""; // "" | "dang" | "loi"

    function layDanhSachTrongPA() {
      const S = ctx.S || {};
      const DM = (W.HinhVe && W.HinhVe.DM) || { xe: {}, thiet_bi: {}, nguoi: {} };
      const dsXeTS = (W.THONG_SO && W.THONG_SO.xe) || [];
      const out = [];
      if (S.chay) out.push({ nhom: "pa", loai: "chay", id: 1, lat: S.chay.lat, lng: S.chay.lng, ma: "dam_chay", fb: "hinh/o/dam_chay.png", em: "🔥", ten: "Đám cháy 1", phu: "Điểm cháy chính" });
      (S.chay_them || []).forEach((c, i) => out.push({ nhom: "pa", loai: "chay_them", id: c.id, lat: c.lat, lng: c.lng, ma: "dam_chay", fb: "hinh/o/dam_chay.png", em: "🔥", ten: `Đám cháy ${i + 2}`, phu: "Điểm cháy phụ" }));
      (S.chay_vung || []).forEach((v, i) => { const p = tamDaGiac(v.pts || v.d); if (p) out.push({ nhom: "pa", loai: "chay_vung", id: v.id, lat: p[0], lng: p[1], ma: "chay_vung", fb: "", em: "🔥", ten: v.ten || `Cháy vùng ${i + 1}`, phu: "Vùng cháy / cháy rừng" }); });
      (S.cuu_nan || []).forEach((n, i) => out.push({ nhom: "pa", loai: "cuu_nan", id: n.id, lat: n.lat, lng: n.lng, ma: n.duoi_nuoc ? "nan_nhan_duoi_nuoc" : "nan_nhan", fb: "hinh/o/nan_nhan.png", em: "🧍", ten: `Nạn nhân ${i + 1}`, phu: n.duoi_nuoc ? "Cứu nạn dưới nước" : "Cứu nạn trên cạn" }));
      (S.cau_dao || []).forEach((cd, i) => out.push({ nhom: "pa", loai: "cau_dao", id: cd.id, lat: cd.lat, lng: cd.lng, ma: cd.loai === "gas" ? "van_gas" : "tu_dien", fb: "", em: cd.loai === "gas" ? "🔧" : "⚡", ten: (cd.loai === "gas" ? "Van khóa gas " : "Cầu dao ") + (i + 1), phu: "Cắt nguồn nguy hiểm" }));
      (S.vat_can || []).forEach((vc, i) => out.push({ nhom: "pa", loai: "vat_can", id: vc.id, lat: vc.lat, lng: vc.lng, ma: "vat_can", fb: "hinh/o/vat_can.png", em: "🚧", ten: vc.ten || `Vật cản ${i + 1}`, phu: "Vật cản" }));
      (S.xe || []).forEach((x, i) => {
        const m = dsXeTS.find(q => q.ma === x.mau);
        const laKT = !!(m && m.khieng_tay);
        const tenMau = m ? (m.ten_ngan || m.ten || x.mau) : x.mau;
        out.push({ nhom: "pa", loai: "xe", id: x.id, lat: x.lat, lng: x.lng, ma: x.mau, fb: `hinh/xe/${x.mau}.png`, em: "🚒", ten: laKT ? `Bơm khiêng tay (${tenMau})` : `Xe ${i + 1} · ${tenMau}`, phu: laKT ? "Máy bơm chữa cháy" : "Xe chữa cháy" });
      });
      (S.thiet_bi || []).forEach(t => {
        const nh = t.nhom || "thiet_bi";
        const d = DM[nh] && DM[nh][t.ma];
        const ten = (d && d.ten) || t.ma;
        const fb = nh === "xe" ? `hinh/xe/${t.ma}.png` : (nh === "nguoi" ? `hinh/nguoi/${t.ma}.png` : `hinh/thiet_bi/${t.ma}.png`);
        out.push({ nhom: "pa", loai: "tb", id: t.id, lat: t.lat, lng: t.lng, ma: t.ma, fb, em: nh === "xe" ? "🚐" : nh === "nguoi" ? "🤝" : "🧰", ten, phu: nh === "xe" ? "Xe hỗ trợ / xuồng" : nh === "nguoi" ? "Lực lượng phối hợp" : "Thiết bị" });
      });
      (S.nguoi || []).forEach((g, i) => out.push({ nhom: "pa", loai: "nguoi", id: g.id, lat: g.lat, lng: g.lng, ma: "co_so", fb: "hinh/o/co_so.png", em: "👷", ten: `PCCC cơ sở ${i + 1}`, phu: `${g.so || 1} người` }));
      (S.kho || []).forEach((k, i) => out.push({ nhom: "pa", loai: "kho", id: k.id, lat: k.lat, lng: k.lng, ma: "thiet_bi", fb: "hinh/o/thiet_bi.png", em: "🧰", ten: k.ten || `Kho trang bị ${i + 1}`, phu: "Bãi tập kết" }));
      (S.cong || []).forEach((g, i) => out.push({ nhom: "pa", loai: "cong", id: g.id, lat: g.lat, lng: g.lng, ma: "cong", fb: "hinh/o/cong.png", em: "🚪", ten: `Cổng ${i + 1}`, phu: g.bi_khoa ? "Đang khóa" : "Lối vào" }));
      (S.duong_bang || []).forEach((db, i) => { const p = tamDaGiac(db.pts || db.d); if (p) out.push({ nhom: "pa", loai: "duong_bang", id: db.id, lat: p[0], lng: p[1], ma: "duong_bang", fb: "", em: "🪓", ten: `Đường băng ${i + 1}`, phu: "Đường băng cản lửa" }); });
      (S.thuyen || []).forEach((th, i) => out.push({ nhom: "pa", loai: "thuyen", id: th.id, lat: th.lat, lng: th.lng, ma: "thuyen", fb: "", em: "⛵", ten: `Thuyền neo ${i + 1}`, phu: "Trên mặt nước" }));
      if (Array.isArray(S.xuat_phat) && S.xuat_phat.length >= 2) {
        out.push({ nhom: "pa", loai: "xp", id: 1, lat: S.xuat_phat[0], lng: S.xuat_phat[1], ma: "huong_xe_vao", fb: "hinh/o/huong_xe_vao.png", em: "🚩", ten: "Điểm xuất phát", phu: "Hướng xe vào" });
      }
      return out;
    }

    function layDanhMucThem() {
      const DM = (W.HinhVe && W.HinhVe.DM) || { xe: {}, thiet_bi: {}, nguoi: {} };
      const dsXeTS = (W.THONG_SO && W.THONG_SO.xe) || [];
      const ccSet = new Set(dsXeTS.map(x => x.ma));
      const out = [];
      dsXeTS.forEach(x => out.push({ nhom: "them", monKey: "xe:" + x.ma, ma: x.ma, fb: `hinh/xe/${x.ma}.png`, em: "🚒", ten: x.khieng_tay ? `Bơm khiêng tay (${x.ten_ngan || x.ten})` : (x.ten || x.ma), phu: "Xe chữa cháy / bơm" }));
      Object.entries(DM.xe || {}).forEach(([k, v]) => {
        if (ccSet.has(k) || BO_QUA_DM.has(k)) return;
        out.push({ nhom: "them", monKey: "tb:xe/" + k, ma: k, fb: `hinh/xe/${k}.png`, em: "🚐", ten: v.ten || k, phu: "Xe hỗ trợ / xuồng" });
      });
      Object.entries(DM.nguoi || {}).forEach(([k, v]) => {
        if (BO_QUA_DM.has(k)) return;
        out.push({ nhom: "them", monKey: "tb:nguoi/" + k, ma: k, fb: `hinh/nguoi/${k}.png`, em: "🤝", ten: v.ten || k, phu: "Lực lượng phối hợp" });
      });
      Object.entries(DM.thiet_bi || {}).forEach(([k, v]) => {
        if (BO_QUA_DM.has(k)) return;
        out.push({ nhom: "them", monKey: "tb:" + k, ma: k, fb: `hinh/thiet_bi/${k}.png`, em: "🧰", ten: v.ten || k, phu: "Thiết bị" });
      });
      [
        { monKey: "chay", ma: "dam_chay", ten: "Đám cháy", phu: "Hiện trường" },
        { monKey: "chay_vung", ma: "chay_vung", ten: "Cháy vùng / cháy rừng", phu: "Hiện trường" },
        { monKey: "cuu_nan", ma: "nan_nhan", ten: "Nạn nhân", phu: "Hiện trường" },
        { monKey: "cuu_nan_nuoc", ma: "nan_nhan_duoi_nuoc", ten: "Nạn nhân đuối nước", phu: "Hiện trường" },
        { monKey: "cau_dao", ma: "tu_dien", ten: "Cầu dao / Van gas", phu: "Hiện trường" },
        { monKey: "vat_can", ma: "vat_can", ten: "Vật cản", phu: "Hiện trường" },
        { monKey: "nguoi", ma: "co_so", ten: "PCCC cơ sở", phu: "Lực lượng cơ sở" },
        { monKey: "cong", ma: "cong", ten: "Cổng / lối vào", phu: "Hạ tầng" },
        { monKey: "rao", ma: "tuong_rao", ten: "Tường rào", phu: "Hạ tầng" },
        { monKey: "duong_bang", ma: "duong_bang", ten: "Đường băng cản lửa", phu: "Hạ tầng" },
        { monKey: "duong_tay", ma: "duong_tay", ten: "Đường vẽ tay", phu: "Hạ tầng" },
        { monKey: "xp", ma: "huong_xe_vao", ten: "Điểm xuất phát", phu: "Hạ tầng" },
      ].forEach(it => out.push({ nhom: "them", monKey: it.monKey, ma: it.ma, fb: "", em: "📍", ten: it.ten, phu: it.phu }));
      return out;
    }

    function khop(item, qNorm) {
      if (!qNorm) return true;
      const hay = boDau(`${item.ten || ""} ${item.phu || ""} ${item.ma || ""}`);
      return qNorm.split(/\s+/).every(t => hay.includes(t));
    }

    function veKetQua() {
      const qRaw = inputEl.value.trim();
      const qNorm = boDau(qRaw);
      const cheDoXem = document.body.classList.contains("xem");
      xoaBtn.hidden = !qRaw;

      const kqPA = layDanhSachTrongPA().filter(it => khop(it, qNorm)).slice(0, 8);
      const kqThem = (!cheDoXem && qNorm) ? layDanhMucThem().filter(it => khop(it, qNorm)).slice(0, 8) : [];
      const kqDC = (!cheDoXem && qRaw.length >= 2) ? diaChiDs.slice(0, 5) : [];

      dsKetQua = [];
      let html = "";
      const themNhom = (tieuDe, arr, renderItem) => {
        if (!arr.length) return;
        html += `<div class="tk-nhom-td">${esc(tieuDe)}</div>`;
        arr.forEach(it => {
          const idx = dsKetQua.length;
          dsKetQua.push(it);
          html += renderItem(it, idx);
        });
      };

      themNhom("Trong phương án", kqPA, (it, idx) =>
        `<button type="button" class="tk-muc" data-tk-idx="${idx}" role="option">${hinhNho(it.ma, it.fb, it.em)}<span class="tk-text"><b>${esc(it.ten)}</b><small>${esc(it.phu)}</small></span></button>`
      );
      themNhom("Thêm món", kqThem, (it, idx) =>
        `<button type="button" class="tk-muc" data-tk-idx="${idx}" role="option">${hinhNho(it.ma, it.fb, it.em)}<span class="tk-text"><b>${esc(it.ten)}</b><small>＋ Đặt lên bản đồ · ${esc(it.phu)}</small></span></button>`
      );
      if (!cheDoXem && qRaw.length >= 2) {
        if (kqDC.length) {
          themNhom("Địa chỉ", kqDC, (it, idx) =>
            `<button type="button" class="tk-muc" data-tk-idx="${idx}" data-tk-dia-chi role="option"><span class="tk-em" aria-hidden="true">📍</span><span class="tk-text"><b>${esc(it.ten || it.label || "")}</b>${it.phu ? `<small>${esc(it.phu)}</small>` : ""}</span></button>`
          );
        } else if (diaChiTrangThai === "dang") {
          html += `<div class="tk-nhom-td">Địa chỉ</div><div class="tk-tb">Đang tìm địa chỉ…</div>`;
        } else if (diaChiTrangThai === "loi") {
          html += `<div class="tk-nhom-td">Địa chỉ</div><div class="tk-tb">Không tìm thấy địa chỉ (hoặc đang ngoại tuyến).</div>`;
        }
      }

      if (!html) {
        html = `<div class="tk-tb">${qRaw ? "Không có kết quả phù hợp." : (cheDoXem ? "Chưa có món nào trong phương án." : "Gõ tên xe, thiết bị, lực lượng hoặc địa chỉ…")}</div>`;
      }
      boxEl.innerHTML = html;
      boxEl.hidden = false;
      chonIdx = dsKetQua.length ? 0 : -1;
      capNhatChonIdx();
    }

    function capNhatChonIdx() {
      boxEl.querySelectorAll(".tk-muc").forEach((el, i) => {
        el.classList.toggle("dang", i === chonIdx);
        if (i === chonIdx) el.scrollIntoView({ block: "nearest" });
      });
    }

    function dongHop() {
      boxEl.hidden = true;
      chonIdx = -1;
    }

    async function kichHoat(it) {
      if (!it) return;
      dongHop();
      if (it.nhom === "pa") {
        if (it.lat != null && it.lng != null) map.setView([it.lat, it.lng], Math.max(map.getZoom(), 19), { animate: true });
        if (ctx.chonMon) ctx.chonMon(it.loai, it.id);
        return;
      }
      if (it.nhom === "them") {
        if (ctx.datCheDo) ctx.datCheDo(it.monKey);
        if (ctx.nhac) ctx.nhac(`Bấm lên bản đồ để đặt ${it.ten}.`, 3500);
        return;
      }
      if (it.nhom === "dia_chi") {
        // Bay tới địa chỉ nhưng KHÔNG tự đổi vùng đã cắt
        try {
          if (!Number.isFinite(it.lat) || !Number.isFinite(it.lng)) it = await ctx.toaDoDiaChi?.(it);
        } catch { it = null; }
        if (!it || !Number.isFinite(it.lat) || !Number.isFinite(it.lng)) {
          ctx.nhac?.("Chưa lấy được vị trí địa chỉ.");
          return;
        }
        map.setView([it.lat, it.lng], 18, { animate: true });
        if (ctx.nhac) ctx.nhac(`📍 ${it.label || it.ten}`, 3500);
        ctx.daChonDiaChi?.();
      }
    }

    function goiTimDiaChi(q) {
      clearTimeout(henDiaChi);
      diaChiDs = [];
      diaChiTrangThai = "";
      if (document.body.classList.contains("xem") || q.length < 2 || typeof ctx.taiGoiYDiaChi !== "function") return;
      diaChiTrangThai = "dang";
      const lan = ++lanDiaChi;
      henDiaChi = setTimeout(async () => {
        try {
          const ds = await ctx.taiGoiYDiaChi(q);
          if (lan !== lanDiaChi || inputEl.value.trim() !== q) return;
          diaChiDs = (ds || []).map(d => Object.assign({ nhom: "dia_chi" }, d));
          diaChiTrangThai = diaChiDs.length ? "" : "loi";
          if (!boxEl.hidden) veKetQua();
        } catch (_) {
          if (lan === lanDiaChi && inputEl.value.trim() === q) {
            diaChiTrangThai = "loi";
            if (!boxEl.hidden) veKetQua();
          }
        }
      }, 280);
    }

    inputEl.addEventListener("focus", () => {
      veKetQua();
    });
    inputEl.addEventListener("input", () => {
      const q = inputEl.value.trim();
      goiTimDiaChi(q);
      veKetQua();
    });
    xoaBtn.addEventListener("click", () => {
      inputEl.value = "";
      diaChiDs = []; diaChiTrangThai = "";
      inputEl.focus();
      veKetQua();
    });
    inputEl.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") {
        if (!dsKetQua.length) return;
        e.preventDefault();
        chonIdx = (chonIdx + 1) % dsKetQua.length;
        capNhatChonIdx();
        return;
      }
      if (e.key === "ArrowUp") {
        if (!dsKetQua.length) return;
        e.preventDefault();
        chonIdx = (chonIdx - 1 + dsKetQua.length) % dsKetQua.length;
        capNhatChonIdx();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        dongHop();
        inputEl.blur();
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (chonIdx >= 0 && dsKetQua[chonIdx]) { kichHoat(dsKetQua[chonIdx]); return; }
        if (dsKetQua.length) { kichHoat(dsKetQua[0]); return; }
        const q = inputEl.value.trim();
        if (q.length >= 2 && !document.body.classList.contains("xem") && typeof ctx.taiGoiYDiaChi === "function") {
          ctx.taiGoiYDiaChi(q).then(ds => {
            if (ds && ds[0]) kichHoat(Object.assign({ nhom: "dia_chi" }, ds[0]));
          }).catch(() => {});
        }
      }
    });
    boxEl.addEventListener("mousedown", e => {
      const btn = e.target.closest(".tk-muc");
      if (!btn) return;
      e.preventDefault();
      const it = dsKetQua[+btn.dataset.tkIdx];
      kichHoat(it);
    });
    document.addEventListener("click", e => {
      if (!e.target.closest("#o-tim-nhanh")) dongHop();
    });
    document.addEventListener("keydown", e => {
      const tag = (e.target && e.target.tagName) || "";
      const dangGo = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "k") {
        e.preventDefault();
        ganViTri();
        inputEl.focus();
        inputEl.select();
        veKetQua();
        return;
      }
      if (!dangGo && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === "/") {
        e.preventDefault();
        ganViTri();
        inputEl.focus();
        inputEl.select();
        veKetQua();
      }
    });

    // Đồng bộ lại vị trí nếu app_thanh_tren.js bật .tauri-app sau
    setTimeout(ganViTri, 120);
    return {
      ganViTri,
      mo: () => { ganViTri(); inputEl.focus(); inputEl.select(); veKetQua(); }
    };
  };
})(window);
