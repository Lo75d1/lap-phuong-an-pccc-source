(function (global) {
  "use strict";
  const KHOA = "lpa_hd_chuot_v1";
  const XE = '#ben [data-nhom-xe="0"][draggable="true"]';
  const CHAY = '#ben [data-mon="chay"]';
  const TRU = '#ben [data-mon="tru"]';
  const HIEN_TRUONG = '#buoc [data-muc="ht"]';
  const DOI_XE = '#buoc [data-buoc="3"]';
  const MAP = "#ban-do";
  const HINH = `<svg class="hc-chuot" viewBox="0 0 120 120" aria-hidden="true">
    <rect x="25" y="8" width="66" height="100" rx="28" fill="var(--mat2)" stroke="currentColor" stroke-width="3"/>
    <path class="hc-trai" d="M28 48V35a24 24 0 0 1 28-24v37Z"/>
    <path class="hc-phai" d="M88 48V35a24 24 0 0 0-28-24v37Z"/>
    <path d="M25 49h66M58 9v40" fill="none" stroke="currentColor" stroke-width="2"/>
    <rect class="hc-lan" x="53" y="18" width="10" height="21" rx="5" stroke="currentColor" stroke-width="2"/>
    <path class="hc-keo" d="M75 84h39m-10-9 10 9-10 9" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

  global.AppModules = global.AppModules || {};
  global.AppModules.taoHdChuot = function ({ map, getS, chuanBi, cheDo }) {
    const $ = sel => document.querySelector(sel);
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KHOA)) || {}; } catch {}
    let step = Number.isInteger(saved.step) && saved.step >= 0 && saved.step < 14 ? saved.step : 0;
    let loiMoi = !saved.daMoi;
    let daBatDau = !!saved.daBatDau;
    let active = false, waiting = 0, loop = 0, base = {}, zoomWheel = false, tapDone = false;
    const guide = document.createElement("aside");
    guide.id = "hd-chuot";
    guide.hidden = true;
    guide.setAttribute("aria-label", "Hướng dẫn bằng chuột");
    guide.innerHTML = `<b class="hc-so"></b>${HINH}<kbd class="hc-phim" hidden>Ctrl+Z</kbd>
      <p class="hc-cau" aria-live="polite"></p><span class="hc-dat" role="status"></span>
      <button type="button" data-hc="double" class="hc-tap" hidden>Thử nhấp đúp ở đây</button>
      <div class="hc-nut"><button type="button" data-hc="back">‹ Lùi</button><button type="button" data-hc="next">Tiếp ›</button></div>
      <button type="button" data-hc="close" class="hc-dong">Thoát hướng dẫn</button>`;
    $("#than-pc").appendChild(guide);
    const mark = document.createElement("div");
    mark.id = "hc-vong";
    mark.hidden = true;
    mark.setAttribute("aria-hidden", "true");
    document.body.appendChild(mark);
    const arrow = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    arrow.id = "hc-mui";
    arrow.setAttribute("aria-hidden", "true");
    arrow.style.display = "none";
    arrow.innerHTML = '<path d="" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/><path d="" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    document.body.appendChild(arrow);
    const invite = document.createElement("aside");
    invite.id = "hc-moi";
    invite.innerHTML = '<b>Lần đầu dùng? Học chuột 2 phút</b><div class="hc-nut"><button type="button" data-hc="start">Bắt đầu</button><button type="button" data-hc="later">Để sau</button></div>';
    document.body.appendChild(invite);

    function showResume() {
      invite.hidden = false;
      invite.dataset.resume = "1";
      invite.querySelector("b").textContent = "Tiếp tục hướng dẫn bằng chuột";
      invite.querySelector('[data-hc="start"]').textContent = "Tiếp tục";
    }
    invite.hidden = !loiMoi;
    if (daBatDau) showResume();

    const visible = sel => {
      const el = $(sel);
      return el && el.getClientRects().length && !el.closest("[hidden]") && getComputedStyle(el).visibility !== "hidden" ? el : null;
    };
    const count = a => a?.length || 0;
    const scope = sel => visible(sel) ? sel : null;
    const shown = (sel, fallback) => scope(sel) || fallback;
    const linked = S => S.xe.some(x => x.nguon === "tru" && x.tru_id != null);
    const objects = S => count(S.xe) + count(S.thiet_bi) + count(S.nguoi) + count(S.cuu_nan) + count(S.chay_them) + Number(!!S.chay);
    const pan = (obj, r = 29) => obj && { lat: obj.lat, lng: obj.lng, r };
    const line = (text, target, mode = "left", drag = false) => ({ text, target, mode, drag });
    const openFire = () => visible('#hoi [data-hoi-k="lc"]');
    const find = '#o-tim-nhanh .tk-input';
    const selectTruck = S => pan(S.xe.find(x => x.id === S.chon?.id) || S.xe[0]);
    const hasJob = S => count(S.viec_giao) > base.jobs || S.xe.some(x => count(x.tuyen) > (base.lines.get(x.id) || 0));
    const assigning = () => document.body.classList.contains("dang-giao-viec");

    const steps = [
      { show: () => line("Lăn con lăn để phóng to bản đồ.", MAP, "wheel") },
      { show: () => line("Giữ chuột trái, kéo để di chuyển bản đồ.", MAP, "drag") },
      { show: () => visible("[data-tk-dia-chi]") ? line("Bấm vào địa chỉ trong danh sách gợi ý.", "[data-tk-dia-chi]") : line("Bấm ô tìm ở trên và gõ địa chỉ.", find) },
      { show: S => {
        if (visible("#lop-xu-ly")) return line("Chờ app cắt ảnh và quét bản đồ.", "#lop-xu-ly .xl-hop", "none");
        if (visible("#b-xac-nhan-cat")) return line("Bấm Xác nhận cắt vùng.", "#b-xac-nhan-cat");
        if (visible("#b-sang-2") && S.vung?.cat) return line("Bấm Sang bước 2 để tiếp tục.", "#b-sang-2");
        if (cheDo() === "cat") return line("Giữ chuột trái, kéo khung trên bản đồ.", MAP, "drag");
        if (visible("#b-cat-vung")) return line("Bấm Chọn khung cắt vùng.", "#b-cat-vung");
        if (S.vung?.cat) return line("Vùng làm việc đã được cắt.", MAP, "none");
        return visible("#nut-sua-vung") ? line("Bấm Sửa vùng bản đồ.", "#nut-sua-vung") : line("Bấm Tệp để mở mục sửa vùng.", "#nut-tep");
      }, done: S => S.vung?.cat && S.buoc !== 1 && !visible("#lop-xu-ly"), present: S => S.vung?.cat && S.buoc !== 1 },
      { show: () => openFire() ? line("Bấm chọn loại cháy.", '#hoi [data-hoi-k="lc"]') : visible(CHAY) ? line("Giữ trái, kéo ô Đám cháy vào bản đồ.", CHAY, "drag", true) : line("Bấm Hiện trường để thấy ô Đám cháy.", HIEN_TRUONG),
        done: S => Number(!!S.chay) + count(S.chay_them) > base.fires && !openFire() },
      { show: () => visible(TRU) ? line("Giữ trái, kéo ô Trụ nước vào bản đồ.", TRU, "drag", true) : line("Bấm Hiện trường để thấy ô Trụ nước.", HIEN_TRUONG),
        done: S => count(S.thiet_bi) > base.equipment },
      { show: () => visible(XE) ? line("Giữ trái, kéo ô Xe chữa cháy vào bản đồ.", XE, "drag", true) : line("Bấm LL chiến đấu để mở ô xe.", DOI_XE),
        done: S => S.xe.length > base.trucks, present: S => S.xe.length > 0 },
      { show: S => line("Bấm chuột trái vào xe trên bản đồ.", selectTruck(S) || MAP),
        done: S => base.selected && S.chon?.loai === "xe" && visible("#the") },
      { show: S => {
        if (visible('#hoi [data-hoi-ok]')) return line("Chọn đội hình, rồi bấm Xong.", shown('#hoi [data-hoi-k="dh"].dang', '#hoi [data-hoi-ok]'));
        if (assigning() && hasJob(S)) return line("Bấm Xong để đóng bảng giao việc.", shown("[data-ogc-xong]", "#nut-thoat-giao"));
        if (cheDo() === "giao_viec" || assigning()) return line("Bấm vào đám cháy để giao việc.", pan(S.chay) || MAP);
        if (visible('#the [data-bat-giao-xe]')) return line("Bấm Triển khai công việc trong thẻ xe.", '#the [data-bat-giao-xe]');
        return line("Bấm xe để mở thẻ và giao việc.", selectTruck(S) || MAP);
      }, done: S => hasJob(S) && !assigning() },
      { show: S => visible('#the [data-tru-cap]:not(:disabled)') ? line("Bấm Trụ trong mục Nguồn nước của xe.", '#the [data-tru-cap]:not(:disabled)') : line("Bấm lại xe để mở mục Nguồn nước.", selectTruck(S) || MAP),
        done: S => linked(S) && !base.linked, present: linked },
      { show: S => {
        const nutXoa = "#the .the-chan .nut-nguy-hiem";
        if (S.chay && S.chon?.loai !== "chay") return line("Bấm chuột phải vào đám cháy.", pan(S.chay), "right");
        if (visible(nutXoa)) return line("Bấm Xóa trong thẻ của món đang chọn.", nutXoa);
        return line("Bấm xe để mở thẻ có nút Xóa.", selectTruck(S) || MAP);
      },
        done: S => objects(S) < base.objects },
      { show: () => line("Nhấn Ctrl+Z để lấy lại món vừa xóa.", shown('[data-cong-cu="hoan_tac"]', MAP), "keyboard"),
        done: S => objects(S) > base.objects },
      { show: () => visible('#canh-bao-truoc [data-cb="chay"]') ? line("Đọc cảnh báo, rồi bấm Vẫn chạy.", '#canh-bao-truoc [data-cb="chay"]') : document.body.classList.contains("xem")
        ? base.timeline ? line("Bấm Thoát để về bản đồ.", "#nut-thoat-xem") : line("Giữ trái, kéo thanh thời gian để tua.", "#o-t", "drag")
        : line("Bấm Bắt đầu để xem diễn tập.", "#nut-bat-dau"),
        done: () => base.viewed && !document.body.classList.contains("xem") },
      { show: () => visible("#pc08-vien-ok") ? line("Bấm Xem trước để mở sơ đồ xuất.", "#pc08-vien-ok") : visible("#nut-xuat-pc08") ? line("Bấm Xuất sơ đồ bố trí lực lượng.", "#nut-xuat-pc08") : line("Bấm Xuất ở góc trên bên phải.", "#nut-xuat-chung"),
        done: () => visible("#pc08-modal") },
    ];

    function write() {
      try { localStorage.setItem(KHOA, JSON.stringify({ daMoi: !loiMoi, daBatDau, step })); } catch {}
    }
    function clearMarks() { mark.hidden = true; arrow.style.display = "none"; }
    function rect(target) {
      if (typeof target === "string") {
        const el = visible(target);
        if (!el) return null;
        const b = el.getBoundingClientRect();
        if (target === MAP) return { left: b.left + .43*b.width - 31, top: b.top + .52*b.height - 31, width: 62, height: 62 };
        if (b.bottom < 0 || b.top > innerHeight) return null;
        const scroller = el.closest("#the .the-than, #ben");
        if (scroller) {
          const sr = scroller.getBoundingClientRect();
          if (b.bottom < sr.top || b.top > sr.bottom) el.scrollIntoView({ block: "nearest" });
        }
        return b.width && b.height ? b : null;
      }
      if (!target) return null;
      const b = $(MAP).getBoundingClientRect();
      const p = map.latLngToContainerPoint([target.lat, target.lng]);
      if (p.x < 5 || p.x > b.width - 5 || p.y < 5 || p.y > b.height - 5) return null;
      return { left: b.left+p.x-target.r, top:b.top+p.y-target.r, width:2*target.r, height:2*target.r };
    }
    function paint() {
      if (!active || waiting || step >= steps.length) return;
      if (visible("#cd-modal") || visible("#hd-modal") || visible("#ai-modal")) return clearMarks();
      const S = getS();
      if (document.body.classList.contains("xem")) base.viewed = true;
      const phase = steps[step];
      if (phase.present?.(S) && base.existing) return finish(true);
      if (phase.done?.(S)) return finish();
      const { text, target, mode, drag } = phase.show(S);
      guide.dataset.mode = step === 0 && tapDone ? "double" : mode;
      guide.querySelector(".hc-phim").hidden = mode !== "keyboard";
      const p = guide.querySelector(".hc-cau");
      if (p.textContent !== text) p.textContent = text;
      const b = rect(target);
      if (!b) return clearMarks();
      mark.hidden = false;
      mark.style.cssText = `left:${b.left-3}px;top:${b.top-3}px;width:${b.width+6}px;height:${b.height+6}px;`;
      arrow.style.display = drag ? "block" : "none";
      if (!drag) return;
      const dest = rect(MAP), x = b.left+b.width+6, y = b.top+b.height/2;
      const dx = dest.left+dest.width/2-35, dy = dest.top+dest.height/2;
      const path = arrow.querySelectorAll("path");
      path[0].setAttribute("d", `M${x},${y} Q${(x+dx)/2},${y} ${dx},${dy}`);
      path[1].setAttribute("d", `M${dx-13},${dy-7} L${dx},${dy} L${dx-12},${dy+7}`);
    }
    function goto(n) {
      clearTimeout(waiting); waiting = 0;
      step = Math.max(0, Math.min(steps.length, n));
      write();
      const S = getS();
      base = { trucks: S.xe.length, fires: Number(!!S.chay) + count(S.chay_them), equipment: count(S.thiet_bi),
        jobs: count(S.viec_giao), lines: new Map(S.xe.map(x => [x.id, count(x.tuyen)])), linked: linked(S), objects: objects(S),
        existing: !!steps[step]?.present?.(S), selected: false, viewed: false, timeline: false };
      zoomWheel = false;
      tapDone = false;
      guide.dataset.step = String(step+1);
      const tap = guide.querySelector(".hc-tap");
      tap.hidden = step !== 0;
      tap.textContent = "Thử nhấp đúp ở đây";
      guide.querySelector(".hc-so").textContent = step === steps.length ? "Hoàn tất hướng dẫn" : `Bước ${step+1}/${steps.length}`;
      guide.querySelector(".hc-dat").textContent = "";
      guide.querySelector('[data-hc="back"]').disabled = step === 0;
      guide.querySelector('[data-hc="next"]').textContent = step === steps.length ? "Đóng" : "Tiếp ›";
      if (step === steps.length) {
        guide.dataset.mode = "none";
        guide.querySelector(".hc-phim").hidden = true;
        guide.querySelector(".hc-cau").textContent = "Đã xem hết các thao tác cơ bản.";
        clearMarks();
        return;
      }
      paint();
    }
    function finish(existing) {
      if (!active || waiting) return;
      guide.querySelector(".hc-dat").textContent = existing ? "✓ Đã có" : "✓ Đã làm đúng";
      clearMarks();
      waiting = setTimeout(() => goto(step+1), 600);
    }
    function hideInvite() { loiMoi = false; invite.hidden = true; write(); }
    function mo() {
      if (active) return guide.querySelector('[data-hc="next"]').focus();
      daBatDau = true;
      hideInvite();
      active = true;
      chuanBi();
      document.body.classList.add("dang-hoc-chuot");
      guide.hidden = false;
      goto(step === steps.length ? 0 : step);
      loop = setInterval(paint, 110);
    }
    function dong() {
      if (!active) return;
      active = false;
      clearInterval(loop); clearTimeout(waiting); waiting = 0;
      guide.hidden = true;
      document.body.classList.remove("dang-hoc-chuot");
      clearMarks();
      write();
      showResume();
    }
    guide.addEventListener("click", e => {
      const action = e.target.closest("[data-hc]")?.dataset.hc;
      if (action === "close" || (action === "next" && step === steps.length)) dong();
      else if (action === "next") goto(step+1);
      else if (action === "back") goto(step-1);
    });
    guide.querySelector(".hc-tap").addEventListener("dblclick", e => {
      tapDone = true;
      guide.dataset.mode = "double";
      e.currentTarget.textContent = "✓ Đã nhấp đúp";
    });
    invite.addEventListener("click", e => {
      const action = e.target.closest("[data-hc]")?.dataset.hc;
      if (action === "start") mo();
      if (action === "later") hideInvite();
    });
    document.addEventListener("keydown", e => {
      if (active && e.key === "Escape" && !visible("#pc08-modal")) {
        e.preventDefault(); e.stopImmediatePropagation(); dong();
      }
    }, true);
    document.addEventListener("click", e => {
      if (!active) return;
      if (step === 7 && e.target.closest(MAP)) base.selected = true;
    }, true);
    document.addEventListener("input", e => {
      if (active && step === 12 && e.target.id === "o-t") base.timeline = true;
    });
    map.getContainer().addEventListener("wheel", () => { if (active && step === 0) zoomWheel = true; }, { passive: true });
    map.on("zoomend", () => { if (step === 0 && zoomWheel) finish(); });
    map.on("dragend", () => { if (step === 1) finish(); });
    return { mo, dangHoc: () => active, dangMoi: () => loiMoi, daBatDau: () => daBatDau,
      daChonDiaChi: () => { if (step === 2) finish(); } };
  };
})(window);
