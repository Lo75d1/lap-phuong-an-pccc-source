#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
JOB-SUA-31: Rà soát hàng loạt mọi món trong kho + các cảnh ghép.
So sánh trực tiếp bản đồ PC08 (veSoDo) vs bản xuất PC08 (veSoDoSVG) bằng Edge (Playwright).
Xuất:
  - lap-phuong-an/app/kiem_xuat_pc08.csv
  - lap-phuong-an/anh-job-sua-31/*.png (ảnh cặp: Bản đồ | Bản xuất)
"""

import csv
import http.server
import io
import json
import os
import socketserver
import sys
import threading
import time
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

APP_DIR = Path(__file__).resolve().parent
ROOT_DIR = APP_DIR.parent
OUT_CSV = APP_DIR / "kiem_xuat_pc08.csv"
OUT_IMG_DIR = ROOT_DIR / "anh-job-sua-31"
OUT_IMG_DIR.mkdir(parents=True, exist_ok=True)


class FastHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(APP_DIR), **kwargs)

    def address_string(self):
        return self.client_address[0]

    def log_message(self, format, *args):
        pass


class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    request_queue_size = 64


def start_server():
    srv = ThreadedHTTPServer(("127.0.0.1", 0), FastHandler)
    port = srv.server_address[1]
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv, port


def make_pair_image(map_png: bytes, svg_png: bytes, title: str, subtitle: str, out_path: Path):
    im_l = Image.open(io.BytesIO(map_png)).convert("RGB")
    im_r = Image.open(io.BytesIO(svg_png)).convert("RGB")
    target_h = 460
    lw = max(1, int(im_l.width * target_h / max(1, im_l.height)))
    rw = max(1, int(im_r.width * target_h / max(1, im_r.height)))
    im_l = im_l.resize((lw, target_h), Image.Resampling.LANCZOS)
    im_r = im_r.resize((rw, target_h), Image.Resampling.LANCZOS)

    hdr_h = 46
    gap = 10
    canvas = Image.new("RGB", (lw + rw + gap + 20, target_h + hdr_h + 14), (248, 250, 252))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle([0, 0, canvas.width, hdr_h], fill=(15, 23, 42))
    try:
        font_b = ImageFont.truetype("arialbd.ttf", 13)
        font_r = ImageFont.truetype("arial.ttf", 12)
    except Exception:
        font_b = font_r = None
    draw.text((12, 6), title, fill=(255, 255, 255), font=font_b)
    draw.text((12, 24), subtitle, fill=(203, 213, 225), font=font_r)
    canvas.paste(im_l, (10, hdr_h + 6))
    canvas.paste(im_r, (10 + lw + gap, hdr_h + 6))
    draw.rectangle([10, hdr_h + 6, 10 + lw, hdr_h + 6 + target_h], outline=(100, 116, 139), width=1)
    draw.rectangle([10 + lw + gap, hdr_h + 6, 10 + lw + gap + rw, hdr_h + 6 + target_h], outline=(100, 116, 139), width=1)
    canvas.save(out_path, format="PNG")


# JavaScript helper injected to build scenes & measure map vs export cleanly
JS_COLLECT_CATALOG = r"""
() => {
  const D = window.THONG_SO || {};
  const HV = window.HinhVe || { DM: { xe: {}, thiet_bi: {}, nguoi: {} } };
  const KH = window.KyHieu || { TU_XE: {}, TU_TB: {}, NGOAI_XE: {}, NGOAI_TB: {} };

  const SPRITE_ONLY_XE = new Set([
    "xe_thang_than", "xe_thang_can", "xe_thang_gio",
    "xuong_bom_phun", "xuong_tren_ro_mooc",
    "ghe_nho", "ghe_nho_chay", "thuyen_may", "thuyen_may_chay",
    "thuyen_khach", "thuyen_khach_chay"
  ]);

  const xeChuaChay = (D.xe || []).map(x => x.ma);
  const xeChuaChaySet = new Set(xeChuaChay);

  const xeHoTro = [];
  const seenXeHT = new Set();
  for (const k of [...Object.keys(HV.DM.xe || {}), ...Object.keys(KH.TU_XE || {}), ...Object.keys(KH.NGOAI_XE || {})]) {
    if (xeChuaChaySet.has(k) || SPRITE_ONLY_XE.has(k) || seenXeHT.has(k)) continue;
    seenXeHT.add(k);
    xeHoTro.push(k);
  }

  const thietBi = [];
  const seenTB = new Set();
  for (const k of [...Object.keys(HV.DM.thiet_bi || {}), ...Object.keys(KH.TU_TB || {}), ...Object.keys(KH.NGOAI_TB || {})]) {
    if (seenTB.has(k)) continue;
    seenTB.add(k);
    thietBi.push(k);
  }

  const phoiHopNguoi = ["y_te", "csgt", "dien_luc", "dan_phong"];
  const nguoi = ["chi_huy", "co_so", "trinh_sat", "tieu_doi"];
  const vatCan = ["xe_lat", "cay_do", "hang_rao", "vat_lieu", "tuong_do"];
  const loaiChay = ["ran", "long", "dien", "khi", "xe", "thuyen"];
  const thuyenCo = ["ghe_nho", "thuyen_may", "thuyen_khach"];

  return {
    xeChuaChay,
    xeHoTro,
    thietBi,
    phoiHopNguoi,
    nguoi,
    vatCan,
    loaiChay,
    thuyenCo,
    KH_TU_XE: KH.TU_XE || {},
    KH_TU_TB: KH.TU_TB || {},
    KH_NGOAI_XE: KH.NGOAI_XE || {},
    KH_NGOAI_TB: KH.NGOAI_TB || {}
  };
}
"""


JS_SETUP_SCENE = r"""
async (cfg) => {
  const A = window.__app;
  const S = A.S();

  // Base center in Hue/Da Nang area with clean synthetic OSM ways + 2 buildings
  const LAT = 16.0678;
  const LNG = 108.2208;
  const dLat = m => m / 111320;
  const dLng = m => m / (111320 * Math.cos(LAT * Math.PI / 180));
  const pt = (dx, dy) => [+(LAT + dLat(dy)).toFixed(7), +(LNG + dLng(dx)).toFixed(7)];

  // Reset state cleanly
  S.ten_pa = cfg.ten || ("Test " + cfg.mon + " " + cfg.ma);
  S.buoc = 3;
  S.t = 0;
  S.lop.so_do = true;
  S.lop.duong = true;
  S.lop.nha = true;
  S.lop.nuoc = true;
  S.lop.duong_xe = true;
  S.lop.mo_nen = false;
  S.chon = null;
  S.pc08_lech = {};
  S.vung = {
    b: [LAT - dLat(65), LNG - dLng(95), LAT + dLat(65), LNG + dLng(95)],
    cat: true,
    loai: "khu_dan_cu"
  };
  S.pc08_vung = [LAT - dLat(58), LNG - dLng(88), LAT + dLat(58), LNG + dLng(88)];
  S.anh_vung = null;

  // Synthetic OSM roads & houses so Overpass is never needed
  S.quet = {
    ways: [
      {
        id: 900001,
        tags: { highway: "secondary", name: "Đường Ngô Quyền", width: "9" },
        geometry: [
          { lat: pt(-95, -24)[0], lon: pt(-95, -24)[1] },
          { lat: pt(95, -24)[0], lon: pt(95, -24)[1] }
        ]
      },
      {
        id: 900002,
        tags: { highway: "residential", name: "Đường Trần Hưng Đạo", width: "6.5" },
        geometry: [
          { lat: pt(-45, -60)[0], lon: pt(-45, -60)[1] },
          { lat: pt(-45, 60)[0], lon: pt(-45, 60)[1] }
        ]
      }
    ],
    nha: [
      [pt(-12, 8), pt(12, 8), pt(12, 26), pt(-12, 26)],
      [pt(24, 10), pt(44, 10), pt(44, 28), pt(24, 28)]
    ],
    duong: [],
    nuoc: [],
    rao_osm: [],
    khuon_vien: [],
    tru: []
  };
  S.duong = [];
  S.duong_tay = [];
  S.duong_bo = {};
  S.nha = [];
  S.nuoc = [];
  S.nuoc_tay = [];
  S.chay = { lat: pt(0, 16)[0], lng: pt(0, 16)[1], co_so: "nha_o_4", loai_chay: "ran", v_chon: "max", v_tay: 1, I_chon: "bang", I_tay: 0.1, goc: 360, huong: 90 };
  S.chay_them = [];
  S.chay_vung = [];
  S.duong_bang = [];
  S.rao = [];
  S.cong = [];
  S.vat_can = [];
  S.cau_dao = [];
  S.kho = [];
  S.thuyen = [];
  S.cuu_nan = [];
  S.nguoi = [];
  S.xe = [];
  S.tuyen = [];
  S.thiet_bi = [];
  S.viec_giao = [];
  S.xuat_phat = null;
  S.xp_them = [];
  S.dong_chay = { v_ms: 0, huong: 90, nhiet_do_c: 24, sau_m: 1.5 };

  let idSeq = 100;
  const nid = () => idSeq++;

  const addXe = (ma, dx, dy, opts) => {
    const p = pt(dx, dy);
    const id = nid();
    const x = Object.assign({
      id, mau: ma, lat: p[0], lng: p[1], huong: 90, t_den: 2,
      nguon: "tec", duong_xe: [pt(-75, -24), pt(dx, -24), p]
    }, opts || {});
    S.xe.push(x);
    return x;
  };
  const addTB = (nhom, ma, dx, dy, opts) => {
    const p = pt(dx, dy);
    const id = nid();
    const tb = Object.assign({
      id, nhom, ma, lat: p[0], lng: p[1], huong: nhom === "xe" ? 90 : 0, t_den: 2
    }, opts || {});
    S.thiet_bi.push(tb);
    return tb;
  };
  const addTuyen = (xeObj, opts) => {
    const p0 = [xeObj.lat, xeObj.lng];
    const p1 = pt(0, 8);
    const id = nid();
    const tu = Object.assign({
      id, xe: xeObj.id, dam: 0, voi: "A66", voi_nhanh: "B51", lang: 13,
      nhanh: 1, diem: [p0, pt((p0[1] - LNG) * 50000, -6), p1]
    }, opts || {});
    S.tuyen.push(tu);
    return tu;
  };

  const kind = cfg.mon;
  const ma = cfg.ma;

  if (kind === "xe_cc") {
    const x = addXe(ma, -22, -24);
    addTuyen(x, { voi: ma === "tohatsu_vc72as" ? "B51" : "A66", diem: [[x.lat, x.lng], pt(-10, -4), pt(-2, 10)] });
  } else if (kind === "xe_ht") {
    const isXuong = ["xuong_cuu_nan", "ca_no", "xuong_hoi"].includes(ma);
    if (isXuong) {
      S.nuoc_tay.push({ id: nid(), diem: [pt(-60, -45), pt(60, -45), pt(60, -28), pt(-60, -28)] });
      addTB("xe", ma, 0, -36, { che_do: "tai_cho", huong: 90 });
    } else if (ma === "xe_thang") {
      const xt = addTB("xe", ma, 24, -18, { huong: 315, duong_xe: [pt(70, -24), pt(24, -24), pt(24, -18)] });
      S.viec_giao.push({ id: nid(), loai_xe: "tb", xe_id: xt.id, loai_viec: "chay", viec_id: 0 });
    } else if (ma === "xe_cho_nuoc" || ma === "xe_tram_bom") {
      const x = addXe("hh_isuzu_fvr_5", -18, -24);
      addTB("xe", ma, -42, -24, { cap_cho: ["xe:" + x.id], duong_xe: [pt(-75, -24), pt(-42, -24)] });
    } else {
      addTB("xe", ma, 26, -24, { duong_xe: [pt(70, -24), pt(26, -24)] });
    }
  } else if (kind === "thiet_bi") {
    addTB("thiet_bi", ma, 18, -8);
  } else if (kind === "phoi_hop") {
    addTB("nguoi", ma, 22, -10);
  } else if (kind === "nguoi") {
    const n = { id: nid(), loai: ma, lat: pt(-20, 4)[0], lng: pt(-20, 4)[1], viec_cs: [] };
    S.nguoi.push(n);
    if (ma === "co_so") {
      const b = addTB("thiet_bi", "binh_bot", -12, 8);
      n.viec_cs.push({ loai: "binh", id: b.id, dam_k: 0 });
    }
  } else if (kind === "vat_can") {
    S.vat_can.push({ id: nid(), loai: ma, lat: pt(-26, -12)[0], lng: pt(-26, -12)[1], huong: 20 });
  } else if (kind === "loai_chay") {
    S.chay.loai_chay = ma;
    S.chay.goc = ma === "long" ? 120 : 360;
    S.chay.huong = 45;
  } else if (kind === "chay_vung") {
    S.chay_vung.push({ id: nid(), loai: "rung", v_gio_ms: ma === "co_gio" ? 4 : 0, huong_gio: 60, diem: [pt(-36, 4), pt(-18, 4), pt(-18, 22), pt(-36, 22)] });
  } else if (kind === "duong_bang") {
    S.duong_bang.push({ id: nid(), co_san: ma === "co_san", rong_m: 10, diem: [pt(-34, -4), pt(28, -4)] });
  } else if (kind === "cau_dao") {
    S.cau_dao.push({ id: nid(), loai: ma, lat: pt(-18, 6)[0], lng: pt(-18, 6)[1] });
  } else if (kind === "kho") {
    S.kho.push({ id: nid(), ten: "Kho PCCC", lat: pt(24, 4)[0], lng: pt(24, 4)[1] });
  } else if (kind === "cong") {
    S.cong.push({ id: nid(), ten: "Cổng 1", bi_khoa: ma === "bi_khoa", lat: pt(-10, -14)[0], lng: pt(-10, -14)[1] });
  } else if (kind === "rao") {
    S.rao.push({ id: nid(), kin: ma === "kin", diem: [pt(-20, 2), pt(20, 2), pt(20, 30), pt(-20, 30)] });
  } else if (kind === "cuu_nan") {
    if (ma === "duoi_nuoc") {
      S.nuoc_tay.push({ id: nid(), diem: [pt(-60, -45), pt(60, -45), pt(60, -28), pt(-60, -28)] });
      S.dong_chay = { v_ms: 0.8, huong: 90, nhiet_do_c: 24, sau_m: 2.0 };
      S.cuu_nan.push({ id: nid(), duoi_nuoc: true, loai_nuoc: "troi", lat: pt(-10, -36)[0], lng: pt(-10, -36)[1] });
    } else {
      S.cuu_nan.push({ id: nid(), duoi_nuoc: false, lat: pt(6, 14)[0], lng: pt(6, 14)[1] });
    }
  } else if (kind === "thuyen") {
    S.nuoc_tay.push({ id: nid(), diem: [pt(-60, -45), pt(60, -45), pt(60, -28), pt(-60, -28)] });
    S.thuyen.push({ id: nid(), co: ma, ten: "Thuyền " + ma, lat: pt(0, -36)[0], lng: pt(0, -36)[1], huong: 90, dang_chay: ma === "thuyen_may" });
  } else if (kind === "xp") {
    S.xuat_phat = pt(-72, -24);
  } else if (kind === "ghep") {
    if (ma === "bon_cap_xe_cc") {
      const x = addXe("hh_isuzu_fvr_5", -14, -24);
      addTuyen(x, { voi: "A66", diem: [[x.lat, x.lng], pt(-8, -4), pt(-2, 10)] });
      addTB("xe", "xe_cho_nuoc", -44, -24, { cap_cho: ["xe:" + x.id], duong_xe: [pt(-75, -24), pt(-44, -24)] });
    } else if (ma === "bon_cap_xe_thang") {
      const xt = addTB("xe", "xe_thang", 22, -18, { huong: 315, duong_xe: [pt(70, -24), pt(22, -18)] });
      S.viec_giao.push({ id: nid(), loai_xe: "tb", xe_id: xt.id, loai_viec: "chay", viec_id: 0 });
      addTB("xe", "xe_cho_nuoc", -12, -24, { cap_cho: ["tb:" + xt.id], duong_xe: [pt(-75, -24), pt(-12, -24)] });
    } else if (ma === "xe_cc_cap_xe_thang") {
      const x = addXe("hh_isuzu_fvr_5", -14, -24);
      addTB("xe", "xe_thang", 22, -18, { xe_cap_id: x.id, duong_xe: [pt(70, -24), pt(22, -18)] });
    } else if (ma === "hai_xe_mo_duong_bang") {
      const db = { id: nid(), co_san: false, kieu: "bang_trang", rong_m: 10, diem: [pt(-34, -4), pt(28, -4)] };
      S.duong_bang.push(db);
      const xe = [addXe("hh_isuzu_fvr_5", -35, -24), addXe("hh_isuzu_fvr_4", 28, -24)];
      xe.forEach(x => S.viec_giao.push({ id: nid(), loai_xe: "xe", xe_id: x.id, loai_viec: "duong_bang", viec_id: db.id }));
    } else if (ma === "bon_lay_tru") {
      const tr = addTB("thiet_bi", "tru_nuoc", -62, -18);
      const x = addXe("hh_isuzu_fvr_5", -10, -24);
      addTuyen(x, { voi: "A66", diem: [[x.lat, x.lng], pt(-4, 10)] });
      addTB("xe", "xe_cho_nuoc", -40, -24, { tru_id: tr.id, cap_cho: ["xe:" + x.id], duong_xe: [pt(-75, -24), pt(-40, -24)] });
    } else if (ma === "xe_hut_ao_ho") {
      const ao = addTB("thiet_bi", "nguon_nuoc", -26, -30);
      const x = addXe("hh_isuzu_fvr_5", -20, -24, { nguon: "tru", tru_id: ao.id });
      addTuyen(x, { voi: "A66", diem: [[x.lat, x.lng], pt(-6, 10)] });
    } else if (ma === "bom_noi_cap_xe") {
      const bn = addTB("thiet_bi", "may_bom_noi", -36, -34);
      const x = addXe("hh_isuzu_fvr_5", -16, -24, { nguon: "tru", tru_id: bn.id });
      addTuyen(x, { voi: "A66", diem: [[x.lat, x.lng], pt(-4, 10)] });
    } else if (ma === "cs_binh_hong_vt") {
      const b = addTB("thiet_bi", "binh_bot", -14, 10);
      const h = addTB("thiet_bi", "hong_vach_tuong", 14, 10);
      S.nguoi.push({ id: nid(), loai: "co_so", lat: pt(-24, 4)[0], lng: pt(-24, 4)[1], viec_cs: [{ loai: "binh", id: b.id, dam_k: 0 }] });
      S.nguoi.push({ id: nid(), loai: "co_so", lat: pt(24, 4)[0], lng: pt(24, 4)[1], viec_cs: [{ loai: "hong_vt", id: h.id, dam_k: 0 }] });
    } else if (ma === "doi_hinh_2b_3l_bot_gia_rulo") {
      const x1 = addXe("hh_isuzu_fvr_5", -40, -24);
      addTuyen(x1, {
        voi: "A66", voi_nhanh: "B51", lang: 13, nhanh: 2,
        diem: [[x1.lat, x1.lng], pt(-32, -8), pt(-24, 0)],
        nhanh_diem: [[pt(-24, 0), pt(-14, 10)], [pt(-24, 0), pt(-10, 4)]]
      });
      const x2 = addXe("hh_isuzu_fvr_4", -12, -24);
      addTuyen(x2, {
        voi: "A66", voi_nhanh: "B51", lang: 13, nhanh: 3,
        diem: [[x2.lat, x2.lng], pt(-8, -4)],
        nhanh_diem: [[pt(-8, -4), pt(-4, 8)], [pt(-8, -4), pt(0, 8)], [pt(-8, -4), pt(4, 8)]]
      });
      const x3 = addXe("hh_isuzu_frr", 16, -24);
      addTuyen(x3, {
        voi: "A66", lang: "bot", nhanh: 1, ba_chac: true, bc_tay: pt(12, -8),
        diem: [[x3.lat, x3.lng], pt(12, -8), pt(6, 10)]
      });
      const x4 = addXe("hh_isuzu_nqr", 42, -24);
      addTuyen(x4, { voi: "A66", lang: 28, nhanh: 1, diem: [[x4.lat, x4.lng], pt(28, -4), pt(12, 10)] });
      addTuyen(x4, { voi: "B51", lang: 13, rulo: true, nhanh: 1, diem: [[x4.lat, x4.lng], pt(34, 4), pt(16, 14)] });
    } else if (ma === "xuong_voi_noi") {
      S.nuoc_tay.push({ id: nid(), diem: [pt(-60, -48), pt(60, -48), pt(60, -28), pt(-60, -28)] });
      const x = addXe("hh_isuzu_fvr_5", -20, -22);
      const xu = addTB("xe", "xuong_cuu_nan", 12, -38, { che_do: "tai_cho", huong: 45 });
      addTuyen(x, {
        voi: "A66", lang: 13, k: 1, ra_xuong: xu.id,
        diem: [[x.lat, x.lng], pt(-12, -28), pt(0, -34), [xu.lat, xu.lng]],
        diem_nuoc: [pt(-12, -28), pt(0, -34), [xu.lat, xu.lng]]
      });
    } else if (ma === "nhieu_dam_chay") {
      S.chay_them.push({ id: nid(), lat: pt(30, 18)[0], lng: pt(30, 18)[1], loai_chay: "long", goc: 120, huong: 45 });
      S.chay_them.push({ id: nid(), lat: pt(-28, 18)[0], lng: pt(-28, 18)[1], loai_chay: "dien", goc: 360, huong: 0 });
      const x1 = addXe("hh_isuzu_fvr_5", -14, -24);
      const x2 = addXe("hh_isuzu_frr", 22, -24);
      addTuyen(x1, { dam: 0, voi: "A66", diem: [[x1.lat, x1.lng], pt(-4, 10)] });
      addTuyen(x2, { dam: 1, voi: "B51", diem: [[x2.lat, x2.lng], pt(26, 10)] });
    } else if (ma === "canh_cua_ni") {
      // Đúng cảnh của ní: xe thang + xe bồn + Ao hồ + xe chỉ huy + cơ sở + bình
      const ao = addTB("thiet_bi", "nguon_nuoc", -34, -26);
      const xt = addTB("xe", "xe_thang", 20, -16, { huong: 315, duong_xe: [pt(72, -24), pt(20, -24), pt(20, -16)] });
      S.viec_giao.push({ id: nid(), loai_xe: "tb", xe_id: xt.id, loai_viec: "chay", viec_id: 0 });
      addTB("xe", "xe_cho_nuoc", -28, -24, { tru_id: ao.id, cap_cho: ["tb:" + xt.id], duong_xe: [pt(-75, -24), pt(-28, -24)] });
      addTB("xe", "xe_chi_huy", 46, -24, { huong: 270, duong_xe: [pt(78, -24), pt(46, -24)] });
      const b = addTB("thiet_bi", "binh_bot", -14, 10);
      S.nguoi.push({ id: nid(), loai: "co_so", lat: pt(-24, 6)[0], lng: pt(-24, 6)[1], viec_cs: [{ loai: "binh", id: b.id, dam_k: 0 }] });
      S.xuat_phat = pt(-75, -24);
    }
  }

  A.map.fitBounds([[S.pc08_vung[0], S.pc08_vung[1]], [S.pc08_vung[2], S.pc08_vung[3]]], { animate: false, padding: [20, 20] });
  A.doi();
  await new Promise(r => setTimeout(r, 120));

  // Count on live map (veSoDo)
  const khMapNodes = document.querySelectorAll(".leaflet-marker-pane .kh-pc08");
  let khBanDo = khMapNodes.length;
  const thuyenMarkers = (S.thuyen || []).length;
  // Count tactical polylines on live map (excluding background roads/water/polygons/white decorative strokes)
  let duongBanDo = 0;
  const mapLayers = A.map._layers || {};
  Object.values(mapLayers).forEach(l => {
    if (l instanceof L.Polyline && !(l instanceof L.Polygon)) {
      const opt = l.options || {};
      // Skip background road/water layers (veNen draws roads in lopDuong with weight >= 4 or color #64748b/#fff/#94a3b8/#cbd5e1/#475569? No: veDuongXe uses #475569 dashed!)
      if (opt.color === "#fff" || opt.color === "#ffffff" || opt.color === "#f1f5f9" || opt.color === "#1e293b") return;
      if (opt.color === "#64748b" || opt.color === "#cbd5e1" || opt.color === "#94a3b8" || opt.color === "#93c5fd") return;
      if (opt.color === "#334155" && !opt.dashArray) return;
      if (opt.color === "#e2e8f0" || opt.color === "#f8fafc" || opt.color === "#e0f2fe") return;
      if (opt.className && /hu-/.test(opt.className)) return;
      // Skip ladder rails/rungs (2-point segments with weight 1.1 or 1.6 on xe_thang)
      const ll = l.getLatLngs ? l.getLatLngs() : [];
      if (opt.color === "#111" && (opt.weight === 1.1 || opt.weight === 1.6) && ll.length === 2 && !opt.dashArray) return;
      duongBanDo++;
    }
  });

  const cgMapRows = [...document.querySelectorAll("#chu-giai .cg-dong")].map(el => el.textContent.trim());
  return { khBanDo, duongBanDo, cgMapRows, thuyenMarkers };
}
"""


JS_MEASURE_EXPORT = r"""
() => {
  const svg = document.querySelector("#pc08-trang svg.pc08-sodo-svg");
  if (!svg) return { ok: false, err: "no svg" };

  // Prefer explicit data-pc08-kieu attributes (after SUA-31 unify), fallback to structural counting (baseline)
  const hasTagged = !!svg.querySelector("[data-pc08-kieu]");
  let khXuat = 0;
  let duongXuat = 0;

  if (hasTagged) {
    khXuat = svg.querySelectorAll('[data-pc08-kieu="ky_hieu"]').length;
    duongXuat = svg.querySelectorAll('[data-pc08-kieu="duong"]').length;
  } else {
    const clipG = svg.querySelector('g[clip-path="url(#pc08-clip)"]');
    if (clipG) {
      // Symbols are direct <g transform="translate(...)"> inside clipG
      khXuat = [...clipG.children].filter(el => el.tagName.toLowerCase() === "g" && (el.getAttribute("transform") || "").startsWith("translate(")).length;
      // Tactical lines are <polyline> inside clipG excluding background roads (roads have stroke-width >= 5 or stroke #64748b/#fff/#94a3b8/#cbd5e1/#111 with width > 6)
      duongXuat = [...clipG.children].filter(el => {
        if (el.tagName.toLowerCase() !== "polyline") return false;
        const st = (el.getAttribute("stroke") || "").toLowerCase();
        const sw = parseFloat(el.getAttribute("stroke-width") || "1");
        if (["#64748b", "#ffffff", "#fff", "#94a3b8", "#cbd5e1"].includes(st)) return false;
        if (sw >= 5) return false; // background road casing/fill (after denTrang #64748b -> #111111)
        if (sw <= 1.05 && el.getAttribute("stroke-dasharray") === "6 6") return false; // road centerline
        return true;
      }).length;
    }
  }

  // Legend rows inside .pc08-chu-giai-box
  const cgBox = svg.querySelector(".pc08-chu-giai-box");
  const cgTexts = [];
  if (cgBox) {
    [...cgBox.querySelectorAll("text")].forEach(t => {
      const txt = (t.textContent || "").trim();
      if (!txt || txt === "BẢNG CHÚ THÍCH" || txt.startsWith("* ký hiệu bổ sung")) return;
      if (txt === "Triển khai đội hình tại chỗ" || txt.startsWith("Cơ động") || txt === "Giai đoạn:") return;
      cgTexts.push(txt);
    });
  }
  const hasTruncated = cgTexts.some(t => t.endsWith("…"));
  return { ok: true, hasTagged, khXuat, duongXuat, cgTexts, hasTruncated };
}
"""


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "full"
    save_imgs = (mode != "fast")

    srv, port = start_server()
    url = f"http://127.0.0.1:{port}/index.html"
    page_errors = []
    console_errors = []
    rows = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel="msedge", headless=True)
            context = browser.new_context(viewport={"width": 1280, "height": 800})
            page = context.new_page()

            # Fulfill external network tiles with 1x1 blank PNG so audit is fast, deterministic & zero fake console errors
            blank_png = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
            def _route_handler(route):
                try:
                    u = route.request.url
                    if u.startswith(f"http://127.0.0.1:{port}") or u.startswith("data:") or u.startswith("blob:"):
                        route.continue_()
                    else:
                        route.fulfill(status=200, content_type="image/png", body=blank_png)
                except Exception:
                    pass
            page.route("**/*", _route_handler)

            page.on("pageerror", lambda err: page_errors.append(str(err)))
            page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)

            page.goto(url, wait_until="domcontentloaded", timeout=30000)
            page.wait_for_function("() => !!(window.__app && window.KyHieu && window.HinhVe && window.THONG_SO)", timeout=20000)

            # Backup localStorage
            ls_backup = page.evaluate("() => localStorage.getItem('lap_phuong_an_v3')")

            # Dismiss splash screen & welcome modal so live map screenshots are unobstructed, and avoid 2.2s offline PMTiles timeout
            page.evaluate("""() => {
              const mc = document.getElementById('man-cho'); if (mc) mc.remove();
              if (window.__app && window.__app.capNhatManMoDau) window.__app.capNhatManMoDau(false);
              if (window.AppModules) window.AppModules.layNhaOpenBuildings = async () => [];
            }""")

            cat = page.evaluate(JS_COLLECT_CATALOG)

            # Build full list of test scenarios dynamically from catalog
            scenarios = []
            for ma in cat["xeChuaChay"]:
                scenarios.append({"mon": "xe_cc", "ma": ma, "ten": f"Xe CC {ma}"})
            for ma in cat["xeHoTro"]:
                scenarios.append({"mon": "xe_ht", "ma": ma, "ten": f"Xe HT {ma}"})
            for ma in cat["thietBi"]:
                scenarios.append({"mon": "thiet_bi", "ma": ma, "ten": f"TB {ma}"})
            for ma in cat["phoiHopNguoi"]:
                scenarios.append({"mon": "phoi_hop", "ma": ma, "ten": f"PH {ma}"})
            for ma in cat["nguoi"]:
                scenarios.append({"mon": "nguoi", "ma": ma, "ten": f"Nguoi {ma}"})
            for ma in cat["vatCan"]:
                scenarios.append({"mon": "vat_can", "ma": ma, "ten": f"VatCan {ma}"})
            for ma in cat["loaiChay"]:
                scenarios.append({"mon": "loai_chay", "ma": ma, "ten": f"Chay {ma}"})
            for ma in ["khong_gio", "co_gio"]:
                scenarios.append({"mon": "chay_vung", "ma": ma, "ten": f"ChayVung {ma}"})
            for ma in ["co_san", "tu_mo"]:
                scenarios.append({"mon": "duong_bang", "ma": ma, "ten": f"DuongBang {ma}"})
            for ma in ["dien", "gas"]:
                scenarios.append({"mon": "cau_dao", "ma": ma, "ten": f"CauDao {ma}"})
            scenarios.append({"mon": "kho", "ma": "kho", "ten": "Kho"})
            for ma in ["mo", "bi_khoa"]:
                scenarios.append({"mon": "cong", "ma": ma, "ten": f"Cong {ma}"})
            for ma in ["ho", "kin"]:
                scenarios.append({"mon": "rao", "ma": ma, "ten": f"Rao {ma}"})
            for ma in ["tren_can", "duoi_nuoc"]:
                scenarios.append({"mon": "cuu_nan", "ma": ma, "ten": f"CuuNan {ma}"})
            for ma in cat["thuyenCo"]:
                scenarios.append({"mon": "thuyen", "ma": ma, "ten": f"Thuyen {ma}"})
            scenarios.append({"mon": "xp", "ma": "xp", "ten": "DiemXP"})

            # Composite scenes
            for ma in [
                "bon_cap_xe_cc",
                "bon_cap_xe_thang",
                "xe_cc_cap_xe_thang",
                "hai_xe_mo_duong_bang",
                "bon_lay_tru",
                "xe_hut_ao_ho",
                "bom_noi_cap_xe",
                "cs_binh_hong_vt",
                "doi_hinh_2b_3l_bot_gia_rulo",
                "xuong_voi_noi",
                "nhieu_dam_chay",
                "canh_cua_ni",
            ]:
                scenarios.append({"mon": "ghep", "ma": ma, "ten": f"Ghep {ma}"})

            print(f"Total scenarios to audit: {len(scenarios)}", flush=True)

            # Clean old images if saving
            if save_imgs:
                for f in OUT_IMG_DIR.glob("*.png"):
                    try:
                        f.unlink()
                    except Exception:
                        pass

            for idx, sc in enumerate(scenarios, 1):
                # Close modal if open
                page.evaluate("() => { const m = document.getElementById('pc08-modal'); if (m) m.hidden = true; }")
                m_res = page.evaluate(JS_SETUP_SCENE, sc)

                map_png = None
                if save_imgs:
                    map_png = page.locator("#canh, #vung-map, .leaflet-container").first.screenshot()

                # Open PC08 preview via direct UI flow (or direct call if exposed)
                has_direct = page.evaluate("() => !!(window.__app && window.__app.moXemTruocPC08)")
                if has_direct:
                    page.evaluate("async () => { await window.__app.moXemTruocPC08(); }")
                else:
                    page.evaluate("() => { const b = document.getElementById('nut-xuat-pc08'); if (b) b.click(); }")
                    page.wait_for_selector("#pc08-vien-ok", timeout=5000)
                    page.evaluate("() => { const b = document.getElementById('pc08-vien-ok'); if (b) b.click(); }")

                page.wait_for_selector("#pc08-trang svg.pc08-sodo-svg", timeout=10000)
                e_res = page.evaluate(JS_MEASURE_EXPORT)

                svg_png = None
                if save_imgs:
                    svg_png = page.locator("#pc08-trang svg.pc08-sodo-svg").screenshot()

                kh_bd = m_res["khBanDo"]
                kh_x = e_res.get("khXuat", 0)
                d_bd = m_res["duongBanDo"]
                d_x = e_res.get("duongXuat", 0)
                cg_list = e_res.get("cgTexts", [])
                cg_str = f"{len(cg_list)}: " + "; ".join(cg_list)

                # Determine if this item is intentionally supplementary-only (ngoai:*) when kemBoSung=false
                is_supp_only = False
                supp_reason = ""
                if sc["mon"] == "xe_ht" and sc["ma"] in cat["KH_NGOAI_XE"]:
                    is_supp_only = True
                    supp_reason = "Ký hiệu bổ sung (*) ẩn khi bỏ tick Ký hiệu bổ sung"
                elif sc["mon"] == "thiet_bi" and sc["ma"] not in cat["KH_TU_TB"]:
                    is_supp_only = True
                    supp_reason = "Ký hiệu bổ sung (*) ẩn khi bỏ tick Ký hiệu bổ sung"
                elif sc["mon"] in ("phoi_hop", "cau_dao", "kho", "cuu_nan"):
                    is_supp_only = True
                    supp_reason = "Ký hiệu bổ sung (*) ẩn khi bỏ tick Ký hiệu bổ sung"
                elif sc["mon"] == "nguoi" and sc["ma"] == "co_so":
                    is_supp_only = True
                    supp_reason = "PCCC cơ sở (CS *) ẩn khi bỏ tick Ký hiệu bổ sung; bình/nét chữa cháy vẫn giữ"
                elif sc["mon"] == "nguoi" and sc["ma"] in ("trinh_sat", "tieu_doi"):
                    is_supp_only = True
                    supp_reason = "Tổ trinh sát / Tiểu đội không vẽ ký hiệu người trên PC08 theo NĐ 105"
                elif sc["mon"] == "thuyen":
                    is_supp_only = True
                    supp_reason = "Thuyền dân sự (*) ẩn ký hiệu bổ sung khi bỏ tick Ký hiệu bổ sung"
                elif sc["mon"] == "ghep" and sc["ma"] in ("cs_binh_hong_vt", "canh_cua_ni"):
                    is_supp_only = True
                    supp_reason = "PCCC cơ sở (CS *) ẩn khi bỏ tick Ký hiệu bổ sung; các ký hiệu NĐ 105 & đường vòi khớp"

                khop = "CO"
                ghi_chu = ""

                if sc["ma"] == "xe_cc_cap_xe_thang" and page.locator(
                    '#pc08-trang svg.pc08-sodo-svg polyline[data-pc08-ma="voi_a"]:not([stroke-dasharray])'
                ).count() != 1:
                    khop = "KHONG"
                    ghi_chu = "Thiếu tuyến Vòi A nét liền từ xe chữa cháy sang xe thang"
                elif sc["ma"] == "xe_cc_cap_xe_thang" and not page.evaluate(r"""() => {
                    const s = document.querySelector("#pc08-trang svg.pc08-sodo-svg");
                    const xe = s.querySelector('g[data-pc08-ma="xe_tec"]');
                    const voi = s.querySelector('polyline[data-pc08-ma="voi_a"]');
                    const tam = xe?.getAttribute("transform")?.match(/translate\(([-\d.]+),([-\d.]+)\)/);
                    const p = voi?.getAttribute("points")?.trim().split(/\s+/)[0]?.split(",").map(Number);
                    return tam && p && Math.hypot(+tam[1] - p[0], +tam[2] - p[1]) <= 1;
                }"""):
                    khop = "KHONG"
                    ghi_chu = "Đầu vòi A lệch khỏi ký hiệu xe cấp nước"
                elif sc["ma"] == "hai_xe_mo_duong_bang" and (
                    set(page.locator('#pc08-trang svg [data-pc08-ma="giao_duong_bang"][data-pc08-kieu="nhan_chu"]').all_text_contents()) != {"Xe 1", "Xe 2"}
                    or page.locator('#pc08-trang svg polyline[data-pc08-ma="giao_duong_bang"][marker-end="url(#pc08-ar-dai)"]').count() != 2
                ):
                    khop = "KHONG"
                    ghi_chu = "Thiếu tên xe hoặc mũi tên chỉ phần dải giao từng xe"
                elif sc["mon"] == "vat_can" and page.locator(
                    '#pc08-trang svg text[data-pc08-ma="vat_can"]'
                ).count() != 1:
                    khop = "KHONG"
                    ghi_chu = "Thiếu tên vật cản tại vị trí trên sơ đồ"
                elif e_res.get("hasTruncated"):
                    khop = "KHONG"
                    ghi_chu = "Chú giải bị cắt chữ (…)"
                elif d_bd != d_x:
                    # Check CS dashed person->equipment line hidden when CS hidden
                    if sc["mon"] == "nguoi" and sc["ma"] == "co_so" and d_bd - d_x == 1 and kh_bd - kh_x == 1:
                        khop = "CO"
                        ghi_chu = supp_reason
                    elif sc["mon"] == "ghep" and sc["ma"] == "cs_binh_hong_vt" and d_bd - d_x == 2 and kh_bd - kh_x == 2:
                        khop = "CO"
                        ghi_chu = supp_reason
                    elif sc["mon"] == "ghep" and sc["ma"] == "canh_cua_ni" and d_bd - d_x == 1 and kh_bd - kh_x == 1:
                        khop = "CO"
                        ghi_chu = supp_reason
                    else:
                        khop = "KHONG"
                        ghi_chu = f"Lệch đường: bản đồ {d_bd} vs xuất {d_x}"
                elif kh_bd != kh_x:
                    if is_supp_only and (kh_bd - kh_x) >= 1 and kh_x >= 1:
                        khop = "CO"
                        ghi_chu = supp_reason
                    elif sc["mon"] == "phoi_hop" and kh_bd == kh_x:
                        khop = "CO"
                        ghi_chu = supp_reason
                    else:
                        khop = "KHONG"
                        ghi_chu = f"Lệch ký hiệu: bản đồ {kh_bd} vs xuất {kh_x}"
                else:
                    if is_supp_only:
                        ghi_chu = supp_reason

                rows.append({
                    "mon": sc["mon"],
                    "ma": sc["ma"],
                    "ky_hieu_ban_do": kh_bd,
                    "ky_hieu_xuat": kh_x,
                    "duong_ban_do": d_bd,
                    "duong_xuat": d_x,
                    "dong_chu_giai": cg_str,
                    "khop": khop,
                    "ghi_chu": ghi_chu,
                })

                if save_imgs and map_png and svg_png:
                    img_name = f"{idx:03d}_{sc['mon']}_{sc['ma']}.png"
                    make_pair_image(
                        map_png,
                        svg_png,
                        f"#{idx:03d} [{khop}] {sc['mon']}:{sc['ma']}",
                        f"KH: map={kh_bd} vs xuat={kh_x} | Duong: map={d_bd} vs xuat={d_x} | {ghi_chu}",
                        OUT_IMG_DIR / img_name,
                    )

            # Extra check 1: canh_cua_ni with kemBoSung=true -> 100% exact match with live map
            page.evaluate("() => { const m = document.getElementById('pc08-modal'); if (m) m.hidden = true; }")
            m_ni = page.evaluate(JS_SETUP_SCENE, {"mon": "ghep", "ma": "canh_cua_ni", "ten": "Canh cua ni (bo sung)"})
            page.evaluate("() => { const b = document.getElementById('nut-xuat-pc08'); if (b) b.click(); }")
            page.wait_for_selector("#pc08-vien-ok", timeout=5000)
            page.evaluate("() => { const b = document.getElementById('pc08-vien-ok'); if (b) b.click(); }")
            page.wait_for_selector("#pc08-trang svg.pc08-sodo-svg", timeout=10000)
            page.locator("#pc08-kem-bs").check()
            page.wait_for_timeout(200)
            e_ni_bs = page.evaluate(JS_MEASURE_EXPORT)
            bs_ok = (e_ni_bs["khXuat"] == m_ni["khBanDo"]) and (e_ni_bs["duongXuat"] == m_ni["duongBanDo"]) and (not e_ni_bs["hasTruncated"])
            print(f"CHECK kemBoSung=true (canh_cua_ni): KH {m_ni['khBanDo']}/{e_ni_bs['khXuat']}, D {m_ni['duongBanDo']}/{e_ni_bs['duongXuat']}, truncated={e_ni_bs['hasTruncated']} -> {'DAT' if bs_ok else 'KHONG'}", flush=True)
            if not bs_ok:
                page_errors.append(f"kemBoSung=true mismatch: KH {m_ni['khBanDo']}/{e_ni_bs['khXuat']}, D {m_ni['duongBanDo']}/{e_ni_bs['duongXuat']}")

            # Extra check 2: Export 4 PDFs (A4 ngang, A4 doc, A3 ngang, A3 doc) from canh_cua_ni and verify 1 page + vector text
            page.locator("#pc08-kem-bs").uncheck()
            page.wait_for_timeout(200)
            svg_html = page.evaluate("() => { const s = document.querySelector('#pc08-trang svg.pc08-sodo-svg'); return s ? s.outerHTML : ''; }")
            pdf_specs = [
                ("A4 landscape", "pdf_a4_ngang.pdf", "A4", True),
                ("A4 portrait", "pdf_a4_doc.pdf", "A4", False),
                ("A3 landscape", "pdf_a3_ngang.pdf", "A3", True),
                ("A3 portrait", "pdf_a3_doc.pdf", "A3", False),
            ]
            import pymupdf
            pdf_page = context.new_page()
            for css_sz, fname, fmt_name, is_land in pdf_specs:
                html_doc = (
                    f'<!doctype html><html lang="vi"><head><meta charset="utf-8">'
                    f'<style>@page{{size:{css_sz};margin:8mm;}}*{{box-sizing:border-box;}}'
                    f'html,body{{margin:0;padding:0;width:100%;height:100%;background:#fff;overflow:hidden;}}'
                    f'body{{display:flex;justify-content:center;align-items:center;}}'
                    f'svg.pc08-sodo-svg{{width:100%;height:100%;display:block;break-inside:avoid;}}</style>'
                    f'</head><body>{svg_html}</body></html>'
                )
                pdf_page.set_content(html_doc, wait_until="load")
                out_pdf = OUT_IMG_DIR / fname
                pdf_page.pdf(path=str(out_pdf), format=fmt_name, landscape=is_land, prefer_css_page_size=True, print_background=True)
                doc = pymupdf.open(str(out_pdf))
                n_pages = len(doc)
                txt = doc[0].get_text() if n_pages else ""
                w_mm = round(doc[0].rect.width * 25.4 / 72, 1) if n_pages else 0
                h_mm = round(doc[0].rect.height * 25.4 / 72, 1) if n_pages else 0
                doc.close()
                vec_ok = ("BẢNG CHÚ THÍCH" in txt) and ("SƠ ĐỒ BỐ TRÍ" in txt) and ("Đường vòi A chữa cháy" in txt)
                ok_pdf = (n_pages == 1) and vec_ok
                print(f"PDF {css_sz}: pages={n_pages}, size={w_mm}x{h_mm}mm, vector_text={'CO' if vec_ok else 'KHONG'} -> {'DAT' if ok_pdf else 'KHONG'}", flush=True)
                if not ok_pdf:
                    page_errors.append(f"PDF {css_sz} failed: pages={n_pages}, vec_ok={vec_ok}")
            pdf_page.close()

            # Restore localStorage
            page.evaluate("(v) => { if (v == null) localStorage.removeItem('lap_phuong_an_v3'); else localStorage.setItem('lap_phuong_an_v3', v); }", ls_backup)
            browser.close()
    finally:
        srv.shutdown()

    with open(OUT_CSV, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=[
            "mon", "ma", "ky_hieu_ban_do", "ky_hieu_xuat",
            "duong_ban_do", "duong_xuat", "dong_chu_giai", "khop", "ghi_chu"
        ])
        w.writeheader()
        w.writerows(rows)

    total = len(rows)
    khong_rows = [r for r in rows if r["khop"] == "KHONG"]
    print(f"DONE: total={total}, CO={total - len(khong_rows)}, KHONG={len(khong_rows)}")
    print(f"page_errors={len(page_errors)}, console_errors={len(console_errors)}")
    if page_errors:
        print("PAGE ERRORS:", page_errors[:5])
    if khong_rows:
        print("Sample KHONG rows:")
        for r in khong_rows[:25]:
            print(f"  {r['mon']}:{r['ma']} -> KH {r['ky_hieu_ban_do']}/{r['ky_hieu_xuat']}, D {r['duong_ban_do']}/{r['duong_xuat']} | {r['ghi_chu']}")

    sys.exit(0 if (len(khong_rows) == 0 and len(page_errors) == 0) else 1)


if __name__ == "__main__":
    main()
