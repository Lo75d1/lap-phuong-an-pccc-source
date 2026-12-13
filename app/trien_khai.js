(function (goc) {
  'use strict';

  const BAN_KINH = 6371000;
  const RAD = Math.PI / 180;
  const VAI = {
    chi_huy: ['Chỉ huy', '#facc15'], lai_xe: ['Lái xe', '#94a3b8'],
    so_1: ['Số 1', '#fb923c'], so_2: ['Số 2', '#fb923c'],
    so_3: ['Số 3', '#fb923c'], so_4: ['Số 4', '#fb923c'],
    trinh_sat: ['Trinh sát', '#c084fc'],
    y_te: ['Y tế', '#38bdf8'], csgt: ['CSGT', '#eab308'],
    dien_luc: ['Điện lực', '#f97316'], dan_phong: ['Dân phòng', '#64748b'], bien_phong: ['Bộ đội Biên phòng', '#15803d'], kiem_lam: ['Kiểm lâm', '#166534'],
    canh_gioi: ['Cảnh giới', '#f59e0b'], kho: ['Hậu cần kho', '#10b981']
  };
  const MAU = { toi: '#17242e', trang: '#fff', voi: '#369eff', nuoc: '#7ddcff' };
  let dem = 0;

  function dich(diem, met, huong) {
    const v = diem[0] * RAD;
    const buoc = met / BAN_KINH;
    const g = huong * RAD;
    const vi = Math.asin(Math.sin(v) * Math.cos(buoc) + Math.cos(v) * Math.sin(buoc) * Math.cos(g));
    const kinh = Math.atan2(Math.sin(g) * Math.sin(buoc) * Math.cos(v), Math.cos(buoc) - Math.sin(v) * Math.sin(vi));
    return [vi / RAD, diem[1] + kinh / RAD];
  }

  function huong(a, b) {
    const v1 = a[0] * RAD;
    const v2 = b[0] * RAD;
    const k = (b[1] - a[1]) * RAD;
    return Math.atan2(Math.sin(k) * Math.cos(v2), Math.cos(v1) * Math.sin(v2) - Math.sin(v1) * Math.cos(v2) * Math.cos(k)) / RAD;
  }

  function quat(tam, r, gocMo, truc, soDoan) {
    const diem = Array.from({ length: soDoan + 1 }, (_, i) =>
      dich(tam, r, truc - gocMo / 2 + gocMo * i / soDoan));
    return gocMo < 360 ? [tam, ...diem] : diem;
  }

  function catVoi(map, diem, met) {
    // Trừ lần lượt chiều dài từng đoạn để giữ các góc gấp của tuyến.
    const daRai = [diem[0]];
    let con = Math.max(0, met);
    let truc = 0;
    for (let i = 1; i < diem.length; i++) {
      const a = diem[i - 1];
      const b = diem[i];
      const canh = map.distance(a, b);
      if (canh === 0) continue;
      if (con <= 0.001) return { daRai, truc, xong: false };
      truc = huong(a, b);
      if (con < canh - 0.001) {
        daRai.push(dich(a, con, truc));
        return { daRai, truc, xong: false };
      }
      daRai.push(b);
      con -= canh;
    }
    return { daRai, truc, xong: daRai.length > 1 };
  }

  // Đoạn vòi từ mét a tới mét b dọc polyline (để vẽ nhiều cuộn đang rải cùng lúc)
  function catDoanVoi(map, diem, a, b) {
    const ra = []; let acc = 0;
    for (let i = 1; i < diem.length; i++) {
      const p = diem[i - 1], q = diem[i], l = map.distance(p, q); if (l === 0) continue;
      const s0 = acc, s1 = acc + l; acc = s1;
      if (s1 < a || s0 > b) continue;
      const tr = huong(p, q);
      if (!ra.length) ra.push(a > s0 ? dich(p, a - s0, tr) : p);
      if (b < s1) { ra.push(dich(p, b - s0, tr)); break; }
      ra.push(q);
    }
    return ra;
  }

  function dom(ten) {
    return goc.document.createElement(ten);
  }

  function vongSo(mau, vien) {
    const nut = dom('span');
    nut.style.cssText = 'position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);' +
      'box-sizing:border-box;border-radius:50%;white-space:nowrap;font:700 9px/1 system-ui,sans-serif;' +
      'color:#101923;border:1px solid ' + vien + ';background:' + mau;
    return nut;
  }

  const TI_LE = 1.5; // phóng to vật thể ~1.5x cho dễ nhìn trên bản đồ (01/12/2026)
  const tiLeVatThe = () => { const k = +goc.CO_VAT_THE; return TI_LE * (k > 0 ? Math.max(0.5, Math.min(2.0, k)) : 1); };

  // 05/12 Claude: số khung từng bộ hoạt ảnh người (ảnh ChatGPT đợt 4, app/hinh/nguoi/<bộ>_<n>.png)
  // 0417o: Điều hòa hệ số phóng khung chạy cho đồng nhất với khung đứng, không phình to quá cỡ xe
  const PHONG_KHUNG = { chien_si_chay: 1.16, co_so_chay: 1.15, vac_cuon: 1.15, keo_voi: 1.24, cong: 1.18, diu: 1.15, khieng_cang: 1.16, chien_si_boi: 1.55, chien_si_keo_nan_nhan: 1.75, chien_si_nem_phao: 1.25, chien_si_nem_day: 1.25, chien_si_mo_bang: 1.18, chien_si_cuon_voi: 1.16, chien_si_noi_voi: 1.16, chien_si_bang_uot: 1.16, chien_si_ha_xuong: 1.18 };
  const KHUNG_NGUOI = { chien_si_chay: 6, vac_cuon: 6, keo_voi: 4, cam_lang: 4, ho_tro_lang: 4, khieng_cang: 4, cong: 4, diu: 4, so_cuu: 4, chi_huy: 4, lai_xe: 4, phun_binh: 4, co_so_chay: 6, co_so_phun: 4, nan_nhan_vay: 4, chien_si_boi: 4, chien_si_keo_nan_nhan: 4, chien_si_nem_phao: 4, chien_si_nem_day: 3, nan_nhan_duoi_nuoc: 4, chien_si_mo_bang: 4, chien_si_cuon_voi: 4, chien_si_noi_voi: 2, chien_si_bang_uot: 2, chien_si_ha_xuong: 3 };
  // 0419x: Lazy preload theo từng bộ hoạt ảnh khi thật sự dùng (tránh bắn ~80 request PNG nghẽn mở trang!)
  const _daNapBo = new Set();
  function napBoKhung(bo) {
    if (!goc.Image || !bo || !KHUNG_NGUOI[bo] || _daNapBo.has(bo)) return;
    _daNapBo.add(bo);
    for (let k = 1; k <= KHUNG_NGUOI[bo]; k++) { const im = new goc.Image(); im.src = `hinh/nguoi/${bo}_${k}.png`; }
  }

  class CanhVe {
    constructor(map, zIndex) {
      this.map = map;
      this.L = goc.L;
      const tienTo = 'trien-khai-' + ++dem;
      const pane = map.createPane(tienTo);
      pane.style.zIndex = String(zIndex);
      const thuTu = ['lua', 'tuyen', 'xe', 'nguoi'];
      // Lớp vừa hiện lại vẫn nằm dưới đúng đối tượng ở phía trước.
      this.panes = Object.fromEntries(thuTu.map((ten, i) => {
        const tenPane = tienTo + '-' + ten;
        map.createPane(tenPane, pane).style.zIndex = String(i + 1);
        return [ten, tenPane];
      }));
      this.renderer = Object.fromEntries(thuTu.slice(0, 3).map(ten => [ten, this.L.svg({ pane: this.panes[ten] })]));
      this.nhom = Object.fromEntries(thuTu.map(ten => [ten, this.L.layerGroup().addTo(map)]));
      this.kho = { xe: new Map(), tuyen: new Map(), nguoi: new Map() };
      this.suKien = { chon: new Set(), menu: new Set(), keo_nguoi: new Set() };
      this.giamDong = goc.matchMedia?.('(prefers-reduced-motion: reduce)');
      this.lua = null;
      this.khung = null;
      this.lanTruoc = -Infinity;
      // 0417l: Lớp Canvas duy nhất vẽ hạt lửa, khói trôi theo gió và bụi tia nước mượt 60fps
      this.fxCv = dom('canvas');
      this.fxCv.className = 'tk-fx-canvas';
      this.fxCv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:465;';
      map.getContainer().appendChild(this.fxCv);
      this.fxCtx = this.fxCv.getContext('2d');

      this.chayKhung = this.chayKhung.bind(this);
      this.doiChuyenDong = this.doiChuyenDong.bind(this);
      const doiZoom = () => {
        this.kho.nguoi.forEach(m => this.coNguoi(m));
        this.kho.tuyen.forEach(m => this.coTiaAnh(m));
      };
      map.on('zoomend', doiZoom);
      this.giamDong?.addEventListener('change', this.doiChuyenDong);
      map.once('unload', () => {
        this.xoa();
        if (this.fxCv && this.fxCv.parentNode) this.fxCv.parentNode.removeChild(this.fxCv);
        map.off('zoomend', doiZoom);
        this.giamDong?.removeEventListener('change', this.doiChuyenDong);
      });
    }

    gan(layer, loai, id) {
      layer.on('click', () => this.suKien.chon.forEach(fn => fn({ loai, id })));
      layer.on('contextmenu', e => {
        const { clientX, clientY } = e.originalEvent;
        e.originalEvent.preventDefault();
        this.suKien.menu.forEach(fn => fn({ loai, id, x: clientX, y: clientY }));
      });
      return layer;
    }

    path(ten, kieu, options, id) {
      const layer = this.L[kieu]([], { renderer: this.renderer[ten], pane: this.panes[ten], bubblingMouseEvents: false, ...options });
      return id === undefined ? layer : this.gan(layer, ten, id);
    }

    hien(ten, layer, co) {
      const gr = this.nhom[ten];
      if (Boolean(co) === gr.hasLayer(layer)) return false;
      if (co) gr.addLayer(layer);
      else gr.removeLayer(layer);
      return Boolean(co);
    }

    marker(ten, nut, id, zIndexOffset) {
      const icon = this.L.divIcon({ html: nut, className: '', iconSize: [0, 0], iconAnchor: [0, 0] });
      return this.gan(this.L.marker([0, 0], { icon, pane: this.panes[ten], zIndexOffset, keyboard: false }), ten, id);
    }

    taoXe(id) {
      const doPhu = { interactive: false, weight: 0 };
      const so = vongSo('#f5f9fd', MAU.toi);
      so.style.width = so.style.height = Math.round(14 * TI_LE) + 'px';
      so.style.fontSize = Math.round(9 * TI_LE) + 'px';
      const chon = this.path('xe', 'polygon', { interactive: false, fill: false });
      return {
        vet: [0, 1].map(() => this.path('xe', 'polygon', doPhu)), chon,
        than: this.path('xe', 'polygon', {}, id),
        trangTri: ['#ff645b', '#253d4a', '#562a30', '#d4dbe2', '#d4dbe2', '#9aa9b5', '#9aa9b5', '#9aa9b5', '#36b8ff', '#ff303c']
          .map(fillColor => this.path('xe', 'polygon', { ...doPhu, fillColor })),
        so, nhan: this.marker('xe', so, id, 200)
      };
    }

    // Hình chi tiết từ thư viện HinhVe (PNG ChatGPT vẽ, chưa có thì SVG tạm). Claude thêm 28/11/2026.
    hinhXe(m, d) {
      const HV = goc.HinhVe;
      if (!HV || !d.ma || !HV.DM.xe[d.ma]) return null;
      const tlVT = tiLeVatThe();
      if (!m.hinh || m.hinhMa !== d.ma || m.hinhTiLe !== tlVT) {
        if (m.hinh) m.hinh.xoa();
        m.hinh = HV.datLenBanDo(this.map, 'xe', d.ma, d.vi_tri, d.huong, { lop: this.nhom.xe, z: 100, ti_le: tlVT, toi_thieu_px: Math.round(6 * tlVT) });
        m.hinhMa = d.ma;
        m.hinhTiLe = tlVT;
        this.gan(m.hinh.marker, 'xe', d.id);
      }
      return m.hinh;
    }

    veXe(m, d, luaCanh) {
      const alpha = d.mo ? 0.35 : 1;
      const anh = this.hinhXe(m, d);
      if (anh) {
        const co = d.hien !== false;
        anh.datViTri(d.vi_tri); anh.datHuong(d.huong || 0); anh.datMo(alpha);
        anh.the.style.filter = d.het_nuoc ? 'drop-shadow(0 0 3px #ff3540)' : (d.sang ? 'drop-shadow(0 0 3px #fff)' : '');
        this.hien('xe', anh.marker, co);
        [m.than, m.chon, ...m.vet, ...m.trangTri].forEach(l => this.hien('xe', l, false));
        // Lăng giá trên nóc xe chữa cháy: xoay về phía lửa khi xe phun bằng lăng giá (mọi xe CC phun nóc đều hiện)
        const HV = goc.HinhVe;
        const tlVT = tiLeVatThe();
        if (HV && d.ma && (d.ma.startsWith('hh_isuzu_') || d.lang_gia_phun) && HV.DM.xe.lang_gia) {
          const posLG = dich(d.vi_tri, (d.dai_m || 7) * 0.14 * tlVT, d.huong || 0);
          const mucTieu = d.lang_gia_muc_tieu || luaCanh?.tam;
          const gocLG = d.lang_gia_phun && mucTieu ? huong(posLG, mucTieu) : (d.huong || 0);
          if (!m.langGia || m.langGiaTiLe !== tlVT) { if (m.langGia) m.langGia.xoa(); m.langGia = HV.datLenBanDo(this.map, 'xe', 'lang_gia', posLG, gocLG, { lop: this.nhom.xe, z: 140, ti_le: tlVT, toi_thieu_px: 5, toi_da_px: Math.round(20 * tlVT / TI_LE) }); m.langGiaTiLe = tlVT; }
          m.langGia.datViTri(posLG); m.langGia.datHuong(gocLG); m.langGia.datMo(alpha);
          this.hien('xe', m.langGia.marker, co);
        } else if (m.langGia) {
          this.hien('xe', m.langGia.marker, false);
        }
        m.so.textContent = String(d.so ?? '');
        m.so.style.boxShadow = d.sang ? '0 0 0 2px white' : '';
        const nhan = dich(d.vi_tri, Math.hypot(.46 * d.rong_m * tlVT, .45 * d.dai_m * tlVT), (d.huong || 0) + Math.atan2(.46 * d.rong_m, -.45 * d.dai_m) / RAD);
        m.nhan.setLatLng(nhan).setOpacity(alpha);
        this.hien('xe', m.nhan, co);
        return;
      }
      // Các đỉnh được mô tả theo tỉ lệ ngang/dọc rồi đổi sang mét và góc la bàn.
      const tlVT2 = tiLeVatThe();
      const toaDo = ([ngang, doc]) => {
        const ngangMet = ngang * d.rong_m * tlVT2;
        const docMet = doc * d.dai_m * tlVT2;
        return dich(d.vi_tri, Math.hypot(ngangMet, docMet), d.huong + Math.atan2(ngangMet, docMet) / RAD);
      };
      const hop = (x1, y1, x2, y2) => [[x1, y1], [x1, y2], [x2, y2], [x2, y1]].map(toaDo);
      const than = [[-.5, -.5], [-.5, .38], [-.4, .5], [.4, .5], [.5, .38], [.5, -.5]].map(toaDo);
      const hinh = [[-.43, .13, .43, .39], [-.34, .33, .34, .43], [-.39, -.39, .39, .08],
        [-.23, -.40, -.17, .07], [.17, -.40, .23, .07], [-.17, -.31, .17, -.28],
        [-.17, -.19, .17, -.16], [-.17, -.07, .17, -.04], [-.31, .20, -.02, .25], [.02, .20, .31, .25]];
      const co = d.hien !== false;
      m.alpha = alpha;
      m.hetNuoc = co && d.het_nuoc;
      m.vet.forEach((layer, i) => {
        layer.setLatLngs(hop(-.33 + i * .18, -.89 - i * .16, .13 + i * .18, -.37))
          .setStyle({ fillColor: '#c4d0d9', fillOpacity: .24 * alpha });
        if (this.hien('xe', layer, co && d.dang_chay)) layer.bringToBack();
      });
      m.chon.setLatLngs(than).setStyle({ color: MAU.trang, weight: 6, opacity: alpha });
      if (this.hien('xe', m.chon, co && d.sang)) m.chon.bringToBack();
      m.than.setLatLngs(than).setStyle({ color: m.hetNuoc ? '#ff3540' : MAU.toi,
        weight: m.hetNuoc ? 2.5 : 1.5, opacity: alpha, fillColor: '#ad2329', fillOpacity: alpha });
      this.hien('xe', m.than, co);
      m.trangTri.forEach((layer, i) => {
        layer.setLatLngs(hop(...hinh[i])).setStyle({ fillOpacity: alpha });
        this.hien('xe', layer, co);
      });
      m.so.textContent = String(d.so ?? '');
      m.so.style.boxShadow = d.sang ? '0 0 0 2px white' : '';
      m.nhan.setLatLng(toaDo([.46, -.45])).setOpacity(alpha);
      this.hien('xe', m.nhan, co);
    }

    taoTuyen(id) {
      const phu = { interactive: false };
      const ngon = this.path('tuyen', 'polygon', phu);
      const hat = [0, 1, 2, 3].map(() => this.path('tuyen', 'polyline', { ...phu, color: '#d9f8ff', weight: 1.4 * TI_LE }));
      const vien = this.path('tuyen', 'polyline', { ...phu, color: MAU.trang });
      const voi = this.path('tuyen', 'polyline', { color: MAU.voi, lineCap: 'round', lineJoin: 'round' }, id);
      const chay = this.path('tuyen', 'polyline', { ...phu, color: '#e0f7ff', dashArray: '8 12', lineCap: 'round' });
      const y = this.path('tuyen', 'polyline', { color: '#d5f1ff', weight: 2.5 * TI_LE }, id);
      const dau = this.gan(this.L.circleMarker([0, 0], { renderer: this.renderer.tuyen, pane: this.panes.tuyen,
        bubblingMouseEvents: false, radius: 5 * TI_LE, weight: 1.5, fillOpacity: 1 }), 'tuyen', id);
      // Biểu tượng cuộn vòi đang rải ở đầu đoạn vòi chưa rải xong
      const voCuon = dom('div');
      const szCuon = Math.round(18 * TI_LE);
      voCuon.style.cssText = `width:${szCuon}px;height:${szCuon}px;transform:translate(-50%,-50%);pointer-events:none;`;
      voCuon.innerHTML = '<img src="hinh/thiet_bi/cuon_voi.png" style="width:100%;height:100%;display:block;object-fit:contain" data-fb-an="1">';
      const cuonRai = this.L.marker([0, 0], {
        icon: this.L.divIcon({ html: voCuon, className: '', iconSize: [0, 0], iconAnchor: [0, 0] }),
        pane: this.panes.tuyen, interactive: false, keyboard: false, zIndexOffset: 80
      });
      // Ảnh tia nước (hinh/hieu_ung/tia_nuoc.png) và vệt nước (vet_nuoc.png)
      const voTia = dom('div');
      voTia.style.cssText = 'position:absolute;left:0;top:0;transform-origin:50% 100%;pointer-events:none;';
      const imgTia = dom('img');
      imgTia.src = 'hinh/hieu_ung/tia_nuoc.png';
      imgTia.style.cssText = 'width:100%;height:100%;display:block;object-fit:fill;';
      imgTia.onerror = () => { voTia.style.display = 'none'; };
      voTia.appendChild(imgTia);
      const tiaAnh = this.L.marker([0, 0], {
        icon: this.L.divIcon({ html: voTia, className: '', iconSize: [0, 0], iconAnchor: [0, 0] }),
        pane: this.panes.tuyen, interactive: false, keyboard: false, zIndexOffset: 50
      });
      const vetNuoc = this.L.imageOverlay('hinh/hieu_ung/vet_nuoc.png', [[0, 0], [0, 0]], {
        pane: this.panes.lua, interactive: false, opacity: 0.55
      });
      return { ngon, hat, vien, voi, chay, y, dau, cuonRai, voTia, tiaAnh, vetNuoc, daPhun: false };
    }

    // Tạo độ uốn nhẹ tự nhiên cho đường vòi lúc đang rải (chưa có áp nước); khi phun nước thì căng thẳng ra.
    uonVoi(ds, dangRai) {
      if (!dangRai || ds.length < 2) return ds;
      const ra = [ds[0]];
      for (let i = 1; i < ds.length; i++) {
        const a = ds[i - 1], b = ds[i], d = this.map.distance(a, b);
        if (d < 3) { ra.push(b); continue; }
        const nBuoc = Math.min(12, Math.max(2, Math.floor(d / 3.5)));
        const tr = huong(a, b);
        for (let k = 1; k < nBuoc; k++) {
          const f = k / nBuoc;
          const p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
          const lech = 0; // 30/11/2026: bỏ lượn khi đang rải — người dùng muốn vòi thẳng gọn
          ra.push(dich(p, lech, tr + 90));
        }
        ra.push(b);
      }
      return ra;
    }

    coTiaAnh(m) {
      if (!m.tia || !m.voTia) return;
      const { tam, r, truc, alpha } = m.tia;
      const p1 = this.map.project(tam), p2 = this.map.project(dich(tam, 1, 90));
      const pxm = Math.max(0.5, p1.distanceTo(p2));
      const h = Math.max(18, r * pxm), w = Math.max(10, h * 0.42);
      m.voTia.style.width = w + 'px';
      m.voTia.style.height = h + 'px';
      m.voTia.style.opacity = String(alpha * (m.tia.toi ? 0.92 : 0.62));
      m.voTia.style.transform = `translate(${-w / 2}px, ${-h}px) rotate(${truc}deg)`;
    }

    nhanhVoi(cuoi, truc, so, met) {
      return Array.from({ length: so }, (_, i) => [cuoi, dich(cuoi, met, truc + (i - (so - 1) / 2) * 70)]);
    }

    veTuyen(m, d, luaCanh) {
      const alpha = d.mo ? .35 : 1;
      const coDiem = d.diem.length > 0;
      const gioiHan = Math.min(d.da_rai_m, d.dai_m ?? Infinity);
      let cat = coDiem ? catVoi(this.map, d.diem, gioiHan) : { daRai: [], xong: false };
      let doan = null; // Claude 28/11/2026: rải theo giáo trình — nhiều cuộn rải cùng lúc ở nhiều chỗ (d.doan_rai = [[m0, m1], ...])
      if (coDiem && Array.isArray(d.doan_rai)) {
        doan = d.doan_rai.map(([a, b]) => catDoanVoi(this.map, d.diem, a, b)).filter(x => x.length > 1);
        const n = d.diem.length;
        cat = { daRai: doan.flat(), truc: n > 1 ? huong(d.diem[n - 2], d.diem[n - 1]) : 0, xong: Boolean(d.rai_xong) };
        if (cat.xong) cat.daRai.push(d.diem[n - 1]);
      }
      const cuoi = doan ? (cat.xong ? d.diem.at(-1) : (d.dau_rai && d.dau_rai[0]) || cat.daRai.at(-1)) : cat.daRai.at(-1);
      const coVoi = cat.daRai.length > 1;
      const dangRai = coVoi && !cat.xong && !d.phun;
      const coY = cat.xong && d.nhanh > 0;
      const thanVoi = doan ? doan.map(x => this.uonVoi(x, dangRai)) : [this.uonVoi(cat.daRai, dangRai)];
      const duong = [...thanVoi, ...(coY && d.nhanh_hien ? this.nhanhVoi(cuoi, cat.truc, d.nhanh, 8) : [])];
      const baseW = (d.loai_voi === 'B51' ? 3.5 : 5.5) * TI_LE;
      const weight = (d.phun || d.co_nuoc_chay) ? baseW + 1.5 : baseW;
      m.phun = Boolean((d.phun || d.co_nuoc_chay) && (coVoi || d.tren_xe));
      const laBot = Boolean(d.la_bot);
      // Nhiều điểm cháy: tuyến có lua_tam thì phun về điểm cháy đó (app gán điểm gần đầu lăng nhất)
      const tamLua = d.lua_tam || luaCanh?.tam;
      const rTia = d.tia_den && d.dau ? Math.min(d.R, Math.max(0.5, this.map.distance(d.dau, d.tia_den))) : d.R;
      m.tia = d.phun && (coVoi || d.tren_xe) && d.dau && tamLua && rTia > 0 ?
        { tam: d.dau, r: rTia, truc: huong(d.dau, tamLua), alpha, toi: Boolean(d.toi), la_bot: laBot } : null;
      if (m.tia) {
        const { tam, r, truc } = m.tia;
        m.daPhun = true;
        if (laBot) {
          m.ngon.setLatLngs(quat(tam, r, 32, truc, 12)).setStyle({ color: d.toi ? '#99f6e4' : '#fb923c',
            opacity: alpha * (d.toi ? .55 : .75), fillColor: '#ffffff', fillOpacity: alpha * (d.toi ? .36 : .22), weight: 1.2 });
          if (m.voTia) m.voTia.style.filter = 'brightness(1.38) saturate(0.2) contrast(1.1)';
        } else {
          m.ngon.setLatLngs(quat(tam, r, 28, truc, 12)).setStyle({ color: d.toi ? MAU.nuoc : '#fb923c',
            opacity: alpha * (d.toi ? .32 : .75), fillColor: MAU.nuoc, fillOpacity: alpha * (d.toi ? .10 : .08), weight: 1 });
          if (m.voTia) m.voTia.style.filter = '';
        }
        m.tiaAnh.setLatLng(tam);
        this.coTiaAnh(m);
        // Vệt nước tại điểm tia rơi xuống (phun bọt dùng thảm bọt trắng trên Canvas thay cho vệt nước xanh)
        if (!laBot) {
          const kcLua = this.map.distance(tam, tamLua);
          const diemRoi = dich(tam, Math.min(r, kcLua), truc);
          const rVet = Math.max(2.5, Math.min(6, r * 0.22));
          const sw = dich(dich(diemRoi, rVet, 180), rVet, 270), ne = dich(dich(diemRoi, rVet, 0), rVet, 90);
          m.vetNuoc.setBounds([sw, ne]).setOpacity(0.55 * alpha);
        }
      }
      if (this.hien('tuyen', m.ngon, m.tia)) m.ngon.bringToBack();
      this.hien('tuyen', m.tiaAnh, Boolean(m.tia));
      this.hien('lua', m.vetNuoc, !laBot && Boolean(m.tia || m.daPhun));
      m.hat.forEach(layer => this.hien('tuyen', layer, false)); // 0420c: Bụi nước vẽ trên 1 Canvas duy nhất (veHatCanvas), tắt vòng SVG circleMarker thừa gây nặng khi phun nước
      m.vien.setLatLngs(duong).setStyle({ weight: weight + 4, opacity: alpha });
      if (this.hien('tuyen', m.vien, coVoi && d.sang)) m.vien.bringToBack();
      m.voi.setLatLngs(duong).setStyle({ color: laBot ? (m.phun ? '#0d9488' : '#2dd4bf') : (m.phun ? '#1d7cf2' : '#4fa3ff'), weight, opacity: alpha });
      this.hien('tuyen', m.voi, coVoi);
      m.chay.setLatLngs(duong).setStyle({ color: laBot ? '#ffffff' : '#e0f7ff', weight: Math.max(1.5, weight - 2.2), opacity: alpha * .95 });
      this.hien('tuyen', m.chay, m.phun);
      if (m.cuonRai) {
        if (dangRai && cuoi) m.cuonRai.setLatLng(cuoi);
        this.hien('tuyen', m.cuonRai, Boolean(dangRai && cuoi));
      }
      // Claude 30/11/2026: bài 1 lăng có ba chạc / Ezectơ giữa đường (d.ba_chac) thì vẽ ký hiệu ở đó khi đã rải qua
      const yTai = coY ? cuoi : (d.ba_chac && coVoi && (cat.xong || d.phun) ? d.ba_chac : null), yTruc = coY ? cat.truc : (d.ba_chac_truc || 0);
      if (yTai) {
        m.y.setLatLngs([[dich(yTai, 1.2, yTruc + 180), yTai], ...this.nhanhVoi(yTai, yTruc, 2, 1.2)])
          .setStyle({ opacity: alpha });
      }
      this.hien('tuyen', m.y, Boolean(yTai));
      if (coVoi || m.tia) {
        m.dau.setLatLng(m.tia ? d.dau : cuoi).setStyle({ color: d.sang ? MAU.trang : MAU.toi, opacity: alpha,
          fillColor: laBot ? '#f0fdfa' : (m.tia ? '#cbf4ff' : '#9bccff'), fillOpacity: alpha, weight: d.sang ? 2 : 1 });
      }
      this.hien('tuyen', m.dau, Boolean(coVoi || m.tia));
    }

    taoNguoi(id) {
      const cham = vongSo('#fb923c', MAU.toi);
      const tooltip = dom('span');
      const layer = this.marker('nguoi', cham, id, 1000).bindTooltip(tooltip, { direction: 'top', offset: [0, -7] });
      // Tạo nhãn hành động MỘT LẦN duy nhất theo từng người (tránh tạo lặp gây nhãn ma lưu vết trên bản đồ)
      const nhanHd = dom('div');
      nhanHd.className = 'nhan-hd-npc';
      const nhanLayer = this.L.marker([0, 0], {
        icon: this.L.divIcon({ html: nhanHd, className: '', iconSize: [0, 0], iconAnchor: [0, -Math.round(18 * TI_LE)] }),
        pane: this.panes.nguoi, interactive: false, keyboard: false, zIndexOffset: 980
      });
      const tiaBinh = this.path('tuyen', 'polygon', { interactive: false, color: '#f8fafc', weight: 1, fillColor: '#f1f5f9', fillOpacity: 0.72 });
      return { cham, tooltip, layer, nhanHd, nhanLayer, tiaBinh };
    }

    coNguoi(m) {
      const viTri = m.layer.getLatLng();
      const px = this.map.project(viTri).distanceTo(this.map.project(dich([viTri.lat, viTri.lng], .8 * TI_LE, 90)));
      m.cham.style.width = m.cham.style.height = Math.max(Math.round(8 * TI_LE), px) + 'px';
      m.cham.style.fontSize = Math.max(8, Math.min(16, px * .64)) + 'px';
    }

    dangDungCho(d) {
      return d.truc_thiet_bi || /^(?:trực bảo vệ đường băng|chờ lệnh|chờ việc|giữ vị trí|đã xong|đã mở dải)/i.test(d.dang_lam || '');
    }

    // Chọn hình người theo việc đang làm (đủ 18 vai — JOB-SUA-14 Mục 2 & 7).
    maHinhNguoi(d) {
      const v = d.dang_lam || '';
      if (d.vai === 'nan_nhan') return 'nan_nhan';
      if (d.vai === 'khieng_cang' || /khiêng cáng/i.test(v)) return 'khieng_cang';
      if (d.vai === 'chi_huy') return 'chi_huy';
      if (d.vai === 'trinh_sat') return 'trinh_sat';
      if (d.vai === 'co_so') return 'co_so'; // 04/12 Claude: PCCC cơ sở có hình riêng
      if (d.vai === 'dan_thuong') return 'dan_thuong';
      if (['y_te', 'csgt', 'dien_luc', 'dan_phong', 'bien_phong', 'kiem_lam', 'canh_gioi'].includes(d.vai)) return d.vai;
      if (this.dangDungCho(d)) return d.co_scba ? 'binh_tho' : 'chien_si';
      if (/kéo nạn nhân.*xuồng|vớt nạn nhân.*xuồng|gom nạn nhân.*xuồng|lên xuồng.*cứu/i.test(v)) return 'chien_si_tren_xuong_keo';
      if (/hạ xuồng/i.test(v) && !/chờ hạ/i.test(v)) return 'chien_si_ha_xuong';
      const trenXuong = (d.tren_gio && /xuồng|ca nô/i.test(v + ' ' + (d.ten_xe || ''))) || (/xuồng|ca nô/i.test(v) && !/chạy trên bờ|chờ hạ/i.test(v));
      if (trenXuong) {
        if (/phun|cầm lăng|ra lăng|lăng/i.test(v)) return 'chien_si_xuong_lang';
        if (/lái|chạy xuồng/i.test(v)) return 'chien_si_lai_xuong';
      }
      if (/băng ướt|phun ẩm|tưới ẩm/i.test(v)) return 'chien_si_bang_uot';
      if (/^(mở đường băng|phát dọn|dọn.*băng|củng cố.*băng)/i.test(v)) return 'chien_si_mo_bang';
      if (/thu hồi cuộn vòi|thu hồi vòi|cuộn vòi|thu dọn vòi/i.test(v)) return 'chien_si_cuon_voi';
      if (/nối thêm cuộn vòi|nối mở rộng|chờ nối|nối đầu nối|nối vòi/i.test(v)) return 'chien_si_noi_voi';
      if (/sơ cứu/i.test(v) && !/hỗ trợ sơ cứu|bảo đảm/i.test(v)) return 'so_cuu'; // 05/12: "bảo đảm… hỗ trợ sơ cứu" không phải đang sơ cứu nạn nhân (hình so_cuu có người nằm)
      if (d.co_scba || /mặt nạ|bình thở|SCBA|khí thở/i.test(v)) return 'binh_tho';
      if (/phun|hỗ trợ lăng/i.test(v)) return 'cam_lang';
      if (/rải|trông đường vòi/i.test(v)) return 'keo_voi';
      if (/lấy vòi|mang |kho/i.test(v)) return 'vac_cuon';
      if (/bơm|mâm xoay|vận hành|trực xe/i.test(v)) return 'lai_xe';
      return 'chien_si';
    }

    // 05/12 Claude (ní: "hoạt ảnh tương tác, chủ yếu là người"): lật khung ảnh thật đợt 4 (hinh/nguoi/<bộ>_<n>.png), ~8 khung/giây.
    // Đang di chuyển -> bộ chạy theo vai; đứng làm việc -> bộ động tác (phun, chỉ huy, trực bơm, sơ cứu); còn lại hình tĩnh cũ.
    // Trả về true nếu người đang đi (để quay mặt theo hướng đi).
    latKhung(m, d, ma) {
      const img = m.hinh && m.hinh.the && m.hinh.the.querySelector('img'); if (!img) return false;
      const p = d.vi_tri, q = m.viTriTruoc, bay = performance.now();
      m.viTriTruoc = p ? [p[0], p[1]] : null;
      if (p && q && (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1])) > 2e-7) { m.lucDi = bay; m.huongDi = huong(q, p); }
      if (this.dangDungCho(d)) m.lucDi = null;
      const dangDi = Boolean(m.lucDi && bay - m.lucDi < 450);
      const v = d.dang_lam || '';
      let bo = null;
      const dangBoiRa = /bơi ra|bơi hộ tống/i.test(v), dangKeoBoi = /kéo bơi/i.test(v), dangNemPhao = /ném phao/i.test(v), dangVoiSao = /với sào|kéo nạn nhân vào bờ/i.test(v);
      if (ma === 'nan_nhan') bo = null;
      else if (dangKeoBoi) bo = 'chien_si_keo_nan_nhan';
      else if (dangBoiRa) bo = 'chien_si_boi';
      else if (ma === 'chien_si_mo_bang' || ma === 'chien_si_cuon_voi' || ma === 'chien_si_noi_voi' || ma === 'chien_si_bang_uot' || ma === 'chien_si_ha_xuong') bo = ma;
      else if (dangDi) {
        if (ma === 'co_so') bo = 'co_so_chay';
        else if (ma === 'vac_cuon' || ma === 'keo_voi' || ma === 'khieng_cang') bo = ma;
        else if (/cõng/i.test(v)) bo = 'cong';
        else if (/dìu/i.test(v)) bo = 'diu';
        else if (['chien_si', 'cam_lang', 'lai_xe', 'chi_huy', 'trinh_sat', 'binh_tho', 'so_cuu'].includes(ma)) bo = 'chien_si_chay';
      }
      // 0417j + 0419r: đứng yên khi cõng/dìu/bơi/kéo bơi/ném phao/với sào -> giữ đúng dáng hoạt ảnh
      let boTinh = null;
      if (!bo && ma !== 'nan_nhan' && !['vac_cuon', 'keo_voi', 'khieng_cang'].includes(ma)) {
        if (dangKeoBoi) boTinh = 'chien_si_keo_nan_nhan';
        else if (dangBoiRa) boTinh = 'chien_si_boi';
        else if (dangNemPhao) boTinh = 'chien_si_nem_phao';
        else if (dangVoiSao) boTinh = 'chien_si_nem_day';
        else if (/cõng/i.test(v)) boTinh = 'cong';
        else if (/dìu/i.test(v)) boTinh = 'diu';
      }
      // 05/12 (ní: "đứng lại rồi thì đừng dùng icon động, nhìn hề"): đứng yên = 1 hình tĩnh, chỉ lật khung khi đang đi
      let src;
      if (bo) { napBoKhung(bo); src = `hinh/nguoi/${bo}_${1 + Math.floor(bay / 125) % KHUNG_NGUOI[bo]}.png`; }
      else if (boTinh) src = `hinh/nguoi/${boTinh}_1.png`;
      else if (ma === 'co_so' && (d.phun_binh || /phun|dập/i.test(v))) src = 'hinh/nguoi/co_so_phun_1.png';
      else if (d.phun_binh) src = 'hinh/nguoi/phun_binh_1.png';
      else if (ma === 'cam_lang' && (d.vai === 'so_2' || /hỗ trợ lăng/i.test(v))) src = 'hinh/nguoi/ho_tro_lang_1.png';
      else src = `hinh/nguoi/${ma}.png?v=dot4`;
      if (m.srcKhung !== src) {
        img.src = src; m.srcKhung = src;
        // 05/12 (ní: "người chạy nhỏ hơn người đứng"): khung chạy vẽ cả người nên nhỏ hơn hình đứng cận cảnh -> phóng bù (đo theo bề ngang mũ)
        const boTl = bo || boTinh; // 0417j + 0419r: khung tĩnh cõng/dìu/bơi cùng cỡ phóng với khung lật
        const tl = boTl ? (PHONG_KHUNG[boTl] || 1) : 1;
        // chien_si_boi vẽ nằm ngang quay phải (+90°), xoay -90° để đầu hướng đúng phía trước theo huongNguoi
        const gocBu = (boTl === 'chien_si_boi') ? ' rotate(-90deg)' : '';
        img.style.transform = (tl !== 1 ? `scale(${tl})` : '') + gocBu;
        m._khongXoay = (boTl === 'chien_si_nem_phao' || boTl === 'chien_si_nem_day');
      }
      return dangDi;
    }

    veNguoi(m, d, lua) {
      const HV = goc.HinhVe;
      if (HV) {
        const ma = this.maHinhNguoi(d);
        if (!m.hinh || m.hinhMa !== ma) {
          if (m.hinh) m.hinh.xoa();
          // 0417o: Đồng nhất tỉ lệ người với xe & vật thể ở mọi mức zoom (zoom xa gọn ~16-20 px vẫn nhìn rõ, không đè cả thân xe)
          m.hinh = HV.datLenBanDo(this.map, 'nguoi', ma, d.vi_tri, 0, { lop: this.nhom.nguoi, z: 950, toi_thieu_px: 16, toi_da_px: 44, ti_le: 1.35 * TI_LE, keo: Boolean(d.keo) });
          m.hinhMa = ma;
          this.gan(m.hinh.marker, 'nguoi', d.id);
          m.hinh.marker.on('dragstart', () => { m.dangKeo = true; });
          m.hinh.marker.on('dragend', e => {
            m.dangKeo = false;
            const p = e.target.getLatLng();
            this.suKien.keo_nguoi.forEach(fn => fn({ id: d.id, lat: p.lat, lng: p.lng, vi_tri: [p.lat, p.lng] }));
          });
          const [tenV] = VAI[d.vai] || [d.vai || ''];
          const b2n = HV.tra2D ? HV.tra2D('nguoi', ma) : null;
          const tipOff = (b2n && b2n.nhin === 'ngang') ? [0, -Math.round(b2n.h * 0.92)] : [0, -Math.round(14 * TI_LE)];
          m.hinh.marker.bindTooltip(m.tooltip, { direction: 'top', offset: tipOff });
          m.tenV = tenV;
        }
        if (m.hinh.marker.dragging) {
          if (d.keo) m.hinh.marker.dragging.enable();
          else m.hinh.marker.dragging.disable();
        }
        m.hinh.the.style.cursor = d.keo ? 'grab' : '';
        const dangDi = HV.bat2D ? false : this.latKhung(m, d, ma); // 05/12 Claude: hoạt ảnh người đợt 4
        const huongNguoi = d.huong != null ? d.huong
          : (dangDi && m.huongDi != null ? m.huongDi
          : (lua && lua.tam && /phun|lăng|chữa cháy|trinh sát đám cháy|bình/i.test(d.dang_lam || '') ? huong(d.vi_tri, lua.tam) : 0));
        if (!m.dangKeo) m.hinh.datViTri(d.vi_tri);
        m.hinh.datHuong(m._khongXoay ? 0 : huongNguoi); m.hinh.datMo(d.mo ? .35 : 1);
        let dungCu = m.hinh.the.querySelector('.tk-dung-cu-cam');
        if (d.thiet_bi_cam) {
          if (!dungCu) {
            dungCu = document.createElement('img');
            dungCu.className = 'tk-dung-cu-cam';
            dungCu.alt = '';
            dungCu.style.cssText = 'position:absolute;width:18px;height:18px;inset:0 0 auto auto;object-fit:contain;pointer-events:none';
            m.hinh.the.append(dungCu);
          }
          if (dungCu.dataset.ma !== d.thiet_bi_cam) {
            dungCu.dataset.ma = d.thiet_bi_cam;
            const anh = HV.bat2D && HV.tra2D ? HV.tra2D('thiet_bi', d.thiet_bi_cam) : null;
            dungCu.src = anh?.src || 'hinh/thiet_bi/' + d.thiet_bi_cam + '.png';
            dungCu.onerror = () => dungCu.remove();
          }
        } else if (dungCu) dungCu.remove();
        // 0417j: "hô xong" — chỉ huy có vầng sáng xanh lá (không chữ) ngay sau mốc dập tắt
        m.hinh.the.style.filter = d.keo ? 'drop-shadow(0 0 4px #2563eb)' : d.ho_xong ? 'drop-shadow(0 0 6px #22c55e) drop-shadow(0 0 3px #16a34a)' : (d.sang ? 'drop-shadow(0 0 4px #fff) drop-shadow(0 0 2px #2b6cb0)' : '');
        const tienToXe = d.ten_xe ? d.ten_xe + ' · ' : (d.xe > 0 ? 'Xe ' + d.xe + ' · ' : '');
        m.tooltip.textContent = tienToXe + (m.tenV || '') + (d.dang_lam ? ' · ' + d.dang_lam : '') + (d.keo ? ' (kéo để chỉnh vị trí)' : '');
        this.hien('nguoi', m.hinh.marker, true);
        if (m.tiaBinh) {
          const dichBinh = d.dich_phun_binh || lua?.tam;
          const coPhunBinh = Boolean(d.phun_binh && dichBinh);
          if (coPhunBinh) {
            const gPhun = huong(d.vi_tri, dichBinh);
            const rPhun = Math.min(7, Math.max(2.5, this.map.distance(d.vi_tri, dichBinh) * 0.78));
            m.tiaBinh.setLatLngs(quat(d.vi_tri, rPhun, 24, gPhun, 8)).setStyle({ fillOpacity: d.mo ? .2 : .72, opacity: d.mo ? .2 : .85 });
          }
          this.hien('tuyen', m.tiaBinh, coPhunBinh);
        }
        if (m.nhanLayer) {
          // Phần B: Trên bản đồ mặc định KHÔNG hiện nhãn chữ cố định (như "Phun nước", "Rải vòi") — chỉ xem qua tooltip khi rê chuột
          this.hien('nguoi', m.nhanLayer, false);
        }
        this.hien('nguoi', m.layer, false);
        return;
      }
      const [ten, mau] = VAI[d.vai] || [d.vai || '', '#f8ad66'];
      m.cham.textContent = String(d.so ?? '');
      m.cham.style.background = mau;
      m.cham.style.borderColor = d.vai === 'chi_huy' ? '#dc263b' : MAU.toi;
      m.cham.style.boxShadow = d.sang ? '0 0 0 2px white' : '';
      m.tooltip.textContent = d.dang_lam ? ten + ' · ' + d.dang_lam : ten;
      m.layer.setLatLng(d.vi_tri).setOpacity(d.mo ? .35 : 1);
      this.coNguoi(m);
      this.hien('nguoi', m.layer, true);
    }

    khungAnh(tam, r) {
      const sw = dich(dich(tam, r, 180), r, 270);
      const ne = dich(dich(tam, r, 0), r, 90);
      return [sw, ne];
    }

    veLua(d) {
      if (!d?.tam || !(d.L > 0)) {
        if (this.lua) {
          [this.lua.layer, this.lua.anhLua, this.lua.anhKhoi, this.lua.anhTro].forEach(l => l && this.hien('lua', l, false));
        }
        this.lua = null;
        return;
      }
      const now = goc.performance.now();
      if (!this.lua) {
        const b0 = this.khungAnh(d.tam, Math.max(1.5, d.L));
        this.lua = {
          layer: this.path('lua', 'polygon', { interactive: false, weight: 2 }),
          anhTro: this.L.imageOverlay('hinh/hieu_ung/tro_tan.png', b0, { pane: this.panes.lua, interactive: false, opacity: 0 }),
          anhLua: this.L.imageOverlay('hinh/hieu_ung/lua_1.png', b0, { pane: this.panes.lua, interactive: false, opacity: 0.9 }),
          anhKhoi: this.L.imageOverlay('hinh/hieu_ung/khoi_1.png', b0, { pane: this.panes.lua, interactive: false, opacity: 0.65 }),
          khungLua: 0, khungKhoi: 0, batDau: now - 1100
        };
      } else if (d.khong_che && !this.lua.d?.khong_che) {
        this.lua.batDau = now;
      }
      const hinhCu = this.lua.d;
      this.lua.d = { ...d, tam: [...d.tam] };
      if (!hinhCu || d.L !== hinhCu.L || d.goc !== hinhCu.goc || d.huong !== hinhCu.huong ||
          d.tam[0] !== hinhCu.tam[0] || d.tam[1] !== hinhCu.tam[1]) {
        if (!d.an_vong) this.lua.layer.setLatLngs(quat(d.tam, d.L, d.goc ?? 360, d.huong ?? 0, 48));
        const rAnh = Math.max(1.5, d.L * 1.15);
        const bLua = this.khungAnh(d.tam, rAnh);
        this.lua.anhLua.setBounds(bLua);
        this.lua.anhTro.setBounds(bLua);
      }
      // Claude 30/11/2026: màu lửa, khói theo loại đám cháy (xăng dầu, xe: khói đen dày; điện: ánh xanh; khí: lửa sáng, ít khói)
      const LOC = { long: ['saturate(1.35) contrast(1.1)', 'brightness(.28) contrast(1.4)'], xe: ['saturate(1.2)', 'brightness(.38) contrast(1.3)'],
        dien: ['hue-rotate(185deg) saturate(1.7) brightness(1.2)', 'brightness(.75)'], khi: ['hue-rotate(-12deg) saturate(1.6) brightness(1.3)', 'opacity(.45)'] }[d.loai] || ['', ''];
      const eL = this.lua.anhLua.getElement && this.lua.anhLua.getElement(), eK = this.lua.anhKhoi.getElement && this.lua.anhKhoi.getElement();
      if (eL && eL.style.filter !== LOC[0]) eL.style.filter = LOC[0];
      if (eK && eK.style.filter !== LOC[1]) eK.style.filter = LOC[1];
      this.hien('lua', this.lua.anhTro, !d.chi_khoi);
      this.hien('lua', this.lua.layer, !d.an_vong && !d.chi_khoi);
      this.hien('lua', this.lua.anhLua, !d.chi_khoi);
      this.hien('lua', this.lua.anhKhoi, true);
      this.hieuUngLua(now);
    }

    hieuUngLua(now) {
      const { d, layer, anhLua, anhKhoi, anhTro, batDau } = this.lua;
      const giam = this.giamDong?.matches;
      const p = d.khong_che ? (giam ? 1 : Math.max(0, Math.min(1, (now - batDau) / 1000))) : 0;
      const mau = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(',')})`;
      const rung = d.khong_che || giam ? 0 : Math.sin(now / 105) * .24;
      if (!d.chi_khoi) {
        layer.setStyle({ color: mau([255, 89, 45], [151, 158, 166]), fillColor: mau([255, 122, 38], [125, 134, 144]),
          weight: 2 + rung, opacity: .85 - p * .35, fillOpacity: .22 - p * .12 });
      }
      // Đổi khung lua_1..4 (~6 lần/giây) và khoi_1..3 lệch hướng gió (mặc định đông bắc 45°, giả định)
      if (!giam) {
        if (!d.chi_khoi) {
          const kL = Math.floor(now / 165) % 4;
          if (kL !== this.lua.khungLua) { this.lua.khungLua = kL; anhLua.setUrl(`hinh/hieu_ung/lua_${kL + 1}.png`); }
        }
        const kK = Math.floor(now / 420) % 3;
        if (kK !== this.lua.khungKhoi) { this.lua.khungKhoi = kK; anhKhoi.setUrl(`hinh/hieu_ung/khoi_${kK + 1}.png`); }
      }
      const gocGio = d.huong_gio != null ? d.huong_gio : 45; // đông bắc (giả định khi chưa có gió)
      const lech = Math.max(2, d.L * 0.85) + (giam ? 0 : Math.sin(now / 900) * Math.max(0.4, d.L * 0.15));
      const tamKhoi = dich(d.tam, lech, gocGio);
      anhKhoi.setBounds(this.khungAnh(tamKhoi, Math.max(2.5, d.L * (d.loai === 'long' || d.loai === 'xe' ? 2 : 1.45))));
      if (d.chi_khoi) {
        anhLua.setOpacity(0);
        anhTro.setOpacity(0);
        anhKhoi.setOpacity(d.dap_tat ? 0.06 : Math.max(0.14, 0.38 - p * 0.20));
        return !giam && !d.dap_tat;
      }
      if (d.dap_tat) {
        layer.setStyle({ color: '#979ea6', fillColor: '#7d8690', weight: 1.5, opacity: 0.35, fillOpacity: 0.08 });
        anhLua.setOpacity(0);
        anhKhoi.setOpacity(0.10);
        anhTro.setOpacity(0.80);
        return false;
      }
      anhLua.setOpacity(Math.max(0, (1 - p) * 0.92));
      anhKhoi.setOpacity(Math.max(0.18, 0.65 - p * 0.35));
      anhTro.setOpacity(p * 0.78);
      return d.khong_che ? p < 1 || !giam : !giam;
    }

    hatNuoc(m, now) {
      const { tam, r, truc, alpha } = m.tia;
      m.hat.forEach((layer, i) => {
        const p = (now / 740 + i / m.hat.length) % 1;
        const g = truc + (i - 1.5) * 7;
        layer.setLatLngs([dich(tam, r * p, g), dich(tam, r * Math.min(1, p + .10), g)])
          .setStyle({ opacity: alpha * (1 - p) * .9 });
      });
    }

    // 0417l: Vẽ hạt lửa bay, khói trôi theo hướng gió & bụi tia nước trên 1 Canvas duy nhất (tắt khi ở chế độ sơ đồ PC08)
    veHatCanvas(now) {
      const cv = this.fxCv, g = this.fxCtx;
      if (!cv || !g) return false;
      const sz = this.map.getSize();
      if (cv.width !== sz.x || cv.height !== sz.y) { cv.width = sz.x; cv.height = sz.y; }
      g.clearRect(0, 0, cv.width, cv.height);
      if (goc.document?.body?.classList.contains('so-do') || this.giamDong?.matches) return false;
      let coHieuUng = false;
      const tSec = now / 1000;
      const pRef = this.map.getCenter();
      const pxPerM = Math.max(0.5, this.map.latLngToContainerPoint(pRef).distanceTo(this.map.latLngToContainerPoint(dich([pRef.lat, pRef.lng], 10, 90))) / 10);

      // 1. Khói trôi theo hướng gió & tia lửa bay lên từ từng đám cháy
      (this.luaDs || []).forEach((o, idxL) => {
        if (!o || !o.d || !o.d.tam || !(o.d.L > 0)) return;
        const d = o.d;
        const pt = this.map.latLngToContainerPoint(d.tam);
        const rPx = Math.max(10, Math.min(140, d.L * pxPerM));
        const gocGioRad = ((d.huong_gio != null ? d.huong_gio : 45) - 90) * RAD;
        const gx = Math.cos(gocGioRad), gy = Math.sin(gocGioRad);
        const mauKhoi = (d.loai === 'long' || d.loai === 'xe') ? '24,28,34' : '72,82,94';
        const soKhoi = d.dap_tat ? 2 : (d.khong_che ? 3 : 5);
        const opKhoi = d.dap_tat ? 0.14 : (d.khong_che ? 0.24 : 0.38);
        for (let i = 0; i < soKhoi; i++) {
          const phase = (tSec * 0.28 + i / soKhoi + idxL * 0.17) % 1;
          const dist = (0.35 + phase * 2.4) * rPx;
          const sway = Math.sin(tSec * 1.4 + i * 2.1) * rPx * 0.25 * phase;
          const x = pt.x + gx * dist - gy * sway;
          const y = pt.y + gy * dist + gx * sway;
          const rad = rPx * (0.45 + phase * 0.95);
          const a = Math.sin(phase * Math.PI) * opKhoi;
          const grad = g.createRadialGradient(x, y, rad * 0.12, x, y, rad);
          grad.addColorStop(0, `rgba(${mauKhoi},${a.toFixed(3)})`);
          grad.addColorStop(1, `rgba(${mauKhoi},0)`);
          g.fillStyle = grad;
          g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
        }
        if (!d.dap_tat) {
          const soTia = d.khong_che ? 4 : 8;
          for (let i = 0; i < soTia; i++) {
            const phase = (tSec * 0.85 + i * 0.618 + idxL * 0.23) % 1;
            const ang0 = (i * 137.5) * RAD;
            const r0 = rPx * 0.55 * Math.sqrt((i % 7 + 1) / 7);
            const x = pt.x + Math.cos(ang0) * r0 + gx * phase * rPx * 0.95 + Math.sin(tSec * 5 + i) * 3;
            const y = pt.y + Math.sin(ang0) * r0 + gy * phase * rPx * 0.95 - phase * 14;
            const a = (1 - phase) * (d.khong_che ? 0.55 : 0.9);
            g.fillStyle = phase < 0.4 ? `rgba(255,240,150,${a.toFixed(2)})` : `rgba(255,120,30,${a.toFixed(2)})`;
            g.beginPath(); g.arc(x, y, Math.max(1.3, (1 - phase) * 2.8), 0, Math.PI * 2); g.fill();
          }
        }
        coHieuUng = true;
      });

      // 2. Bụi nước áp lực cao vs Bọt tuyết trắng mịn dọc từng lăng đang phun
      this.kho.tuyen.forEach((m, idxT) => {
        if (!m.tia) return;
        const { tam, r, truc, alpha, toi, la_bot: laBot } = m.tia;
        const p0 = this.map.latLngToContainerPoint(tam);
        const p1 = this.map.latLngToContainerPoint(dich(tam, r, truc));
        const dx = p1.x - p0.x, dy = p1.y - p0.y;
        const nx = -dy, ny = dx, len = Math.max(1, Math.hypot(dx, dy));
        const ux = nx / len, uy = ny / len;
        if (laBot) {
          // Cụm bọt trắng kem dày đặc bay ra theo tia lăng bọt + thảm bọt trắng phủ mặt cháy
          for (let i = 0; i < 16; i++) {
            const p = (tSec * 1.35 + i / 16 + (Number(idxT) || 0) * 0.13) % 1;
            const spread = (Math.sin(i * 3.9 + tSec * 2.2) * 0.65) * Math.min(24, len * 0.22) * p;
            const x = p0.x + dx * p + ux * spread;
            const y = p0.y + dy * p + uy * spread;
            const a = (1 - p * 0.35) * alpha * 0.92;
            const rad = 2.6 + p * 4.8;
            g.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
            g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
            g.strokeStyle = `rgba(153,246,228,${(a * 0.55).toFixed(2)})`;
            g.lineWidth = 1; g.stroke();
          }
          const rFoam = Math.max(11, Math.min(34, len * 0.28));
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2 + tSec * 0.3;
            const fx = p1.x + Math.cos(ang) * rFoam * 0.38;
            const fy = p1.y + Math.sin(ang) * rFoam * 0.38;
            const rf = rFoam * (0.42 + 0.12 * Math.sin(tSec * 2 + k));
            const fg = g.createRadialGradient(fx, fy, 1, fx, fy, rf);
            fg.addColorStop(0, `rgba(255,255,255,${(0.72 * alpha).toFixed(2)})`);
            fg.addColorStop(0.7, `rgba(240,253,250,${(0.45 * alpha).toFixed(2)})`);
            fg.addColorStop(1, 'rgba(240,253,250,0)');
            g.fillStyle = fg;
            g.beginPath(); g.arc(fx, fy, rf, 0, Math.PI * 2); g.fill();
          }
        } else {
          for (let i = 0; i < 8; i++) {
            const p = (tSec * 1.9 + i / 8 + (Number(idxT) || 0) * 0.13) % 1;
            const spread = (Math.sin(i * 4.7 + tSec * 3) * 0.5) * Math.min(18, len * 0.14) * p;
            const x = p0.x + dx * p + ux * spread;
            const y = p0.y + dy * p + uy * spread;
            const a = (1 - p * 0.65) * alpha * 0.85;
            g.fillStyle = toi ? `rgba(215,248,255,${a.toFixed(2)})` : `rgba(255,210,150,${a.toFixed(2)})`;
            g.beginPath(); g.arc(x, y, 1.4 + p * 1.8, 0, Math.PI * 2); g.fill();
          }
          // Đám sương mịn tại điểm rơi tia nước
          const rMist = Math.max(7, Math.min(26, len * 0.18));
          const mist = g.createRadialGradient(p1.x, p1.y, 1, p1.x, p1.y, rMist);
          mist.addColorStop(0, `rgba(224,247,255,${(0.42 * alpha).toFixed(2)})`);
          mist.addColorStop(1, 'rgba(224,247,255,0)');
          g.fillStyle = mist;
          g.beginPath(); g.arc(p1.x, p1.y, rMist, 0, Math.PI * 2); g.fill();
        }
        coHieuUng = true;
      });
      return coHieuUng;
    }

    hieuUng(now) {
      let tiep = false;
      (this.luaDs || []).forEach(o => { if (o) { this.lua = o; tiep = this.hieuUngLua(now) || tiep; } });
      this.lua = (this.luaDs || [])[0] || null;
      if (this.giamDong?.matches) return false;
      this.kho.xe.forEach(m => {
        if (!m.hetNuoc) return;
        m.than.setStyle({ opacity: m.alpha * (.77 + .23 * Math.sin(now / 220)) });
        tiep = true;
      });
      this.kho.tuyen.forEach(m => {
        if (m.phun) {
          const net = m.chay.getElement();
          if (net) net.style.strokeDashoffset = String(-(now / 26) % 20);
          tiep = true;
        }
        if (m.tia) tiep = true;
      });
      tiep = this.veHatCanvas(now) || tiep;
      return tiep;
    }

    chayKhung(now) {
      // Hiệu ứng dùng thời gian thực (20fps khớp nhịp mô phỏng 50ms để giảm tải GPU/CPU).
      this.khung = null;
      if (now - this.lanTruoc < 50) {
        this.khung = goc.requestAnimationFrame(this.chayKhung);
        return;
      }
      this.lanTruoc = now;
      if (this.hieuUng(now)) {
        this.khung = goc.requestAnimationFrame(this.chayKhung);
      }
    }

    dongBo(ten, danhSach, taoLop, capNhat) {
      const tap = new Set();
      danhSach.forEach(d => {
        tap.add(d.id);
        if (!this.kho[ten].has(d.id)) this.kho[ten].set(d.id, taoLop.call(this, d.id));
        capNhat.call(this, this.kho[ten].get(d.id), d);
      });
      this.kho[ten].forEach((m, id) => {
        if (tap.has(id)) return;
        Object.values(m).flat().forEach(lop => {
          if (lop instanceof this.L.Layer) this.hien(ten, lop, false);
        });
        if (m.hinh) m.hinh.xoa();
        if (m.langGia) m.langGia.xoa();
        if (m.nhanLayer) this.hien('nguoi', m.nhanLayer, false);
        if (m.tiaBinh) this.hien('tuyen', m.tiaBinh, false);
        if (m.cuonRai) this.hien('tuyen', m.cuonRai, false);
        if (m.vetNuoc) this.hien('lua', m.vetNuoc, false);
        this.kho[ten].delete(id);
      });
    }

    ve(canh) {
      // Nhiều điểm cháy: canh.lua_ds (mỗi điểm một bộ lửa, khói, tro); một điểm thì như cũ canh.lua
      const dsLua = canh.lua_ds && canh.lua_ds.length ? canh.lua_ds : [canh.lua];
      this.luaDs = this.luaDs || [];
      const n = Math.max(dsLua.length, this.luaDs.length);
      for (let k = 0; k < n; k++) { this.lua = this.luaDs[k] || null; this.veLua(dsLua[k]); this.luaDs[k] = this.lua; }
      this.luaDs.length = dsLua.length;
      this.lua = this.luaDs[0] || null;
      this.dongBo('tuyen', canh.tuyen ?? [], this.taoTuyen, (m, d) => this.veTuyen(m, d, canh.lua));
      this.dongBo('xe', canh.xe ?? [], this.taoXe, (m, d) => this.veXe(m, d, canh.lua));
      this.dongBo('nguoi', canh.nguoi ?? [], this.taoNguoi, (m, d) => this.veNguoi(m, d, canh.lua));
      if (this.khung === null) this.khung = goc.requestAnimationFrame(this.chayKhung);
    }

    xoa() {
      if (this.khung !== null) goc.cancelAnimationFrame(this.khung);
      this.khung = null;
      this.lua = null;
      this.luaDs = [];
      if (this.fxCtx && this.fxCv) this.fxCtx.clearRect(0, 0, this.fxCv.width, this.fxCv.height);
      Object.values(this.kho).forEach(k => k.forEach(m => { if (m.hinh) m.hinh.xoa(); if (m.langGia) m.langGia.xoa(); }));
      Object.values(this.nhom).forEach(gr => gr.clearLayers());
      Object.values(this.kho).forEach(m => m.clear());
    }

    doiChuyenDong() {
      this.kho.tuyen.forEach(m => {
        m.hat.forEach(layer => this.hien('tuyen', layer, false));
        const net = m.chay.getElement();
        if (net) net.style.strokeDashoffset = '';
      });
      this.kho.xe.forEach(m => { if (m.hetNuoc) m.than.setStyle({ opacity: m.alpha }); });
      if (this.khung === null) this.khung = goc.requestAnimationFrame(this.chayKhung);
    }

    on(ten, fn) {
      this.suKien[ten].add(fn);
      return () => this.suKien[ten].delete(fn);
    }
  }

  function tao(map, { zIndex = 450 } = {}) {
    const canh = new CanhVe(map, zIndex);
    return { ve: canh.ve.bind(canh), xoa: canh.xoa.bind(canh), on: canh.on.bind(canh) };
  }

  const TrienKhai = { tao };
  if (typeof window !== 'undefined') window.TrienKhai = TrienKhai;
  if (typeof module !== 'undefined' && module.exports) module.exports = TrienKhai;
})(typeof window !== 'undefined' ? window : globalThis);
