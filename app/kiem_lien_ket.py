#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
0427cl22 — Bộ kiểm LIÊN KẾT từng món (ní: "quy tắc phải đảm bảo phần backend").
Thêm xe / thiết bị / lực lượng mới là phải nối vào nhiều chỗ. Bộ này tự lấy danh mục món từ app
(THONG_SO.xe, HinhVe.DM) rồi với TỪNG món thử thật trên Edge:

  BẮT BUỘC (phần chạy — thiếu là KHÔNG ĐẠT):
    dat   : thả món lên bản đồ (datMon) không lỗi, món có trong S
    the   : bấm chọn mở được thẻ, không lỗi
    viec  : (xe hỗ trợ, lực lượng phối hợp) nhận được ít nhất 1 loại việc + có nhiệm vụ gợi ý
    pc08  : có ký hiệu PC08 (TU_XE / NGOAI_XE / TU_TB / NGOAI_TB / PH_MAP)
    chay  : chạy diễn tập phút 2 và 6 không lỗi
    xoa   : xóa được, không còn trong S, không lỗi
  NHẮC (hình — thiếu chỉ cảnh báo, làm sau cũng được):
    hinh  : có ô hình (hinh/o2d/ma.svg|png hoặc hinh/o/ma.png)

Món cũ đã thiếu từ trước ghi trong NGOAI_LE (để món MỚI thiếu là bị bắt ngay).
Chạy:  python kiem_lien_ket.py        -> in bảng + dòng cuối "Tất cả ĐẠT" hoặc "KHÔNG ĐẠT"
"""
import http.server, json, re, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

APP = Path(__file__).resolve().parent

# Món cũ thiếu sẵn (ma -> các bước được miễn). Món mới KHÔNG được thêm vào đây; phải nối đủ.
NGOAI_LE = {
    # xe hỗ trợ có chức năng riêng (chỉ huy, cấp nước, chiếu sáng, chở người…) chứ không nhận việc chữa cháy/cứu nạn/đường băng
    "lang_gia": ["viec"], "xe_chi_huy": ["viec"], "xe_cuu_thuong": ["viec"], "xe_cho_nuoc": ["viec"], "xe_tram_bom": ["viec"],
    "xe_chieu_sang": ["viec"], "xe_hut_khoi": ["viec"],
    # CSGT / Điện lực nhận việc qua vật cản (đám đông, ô tô) và cầu dao — bộ kiểm chưa thử 2 loại việc này
    "xe_csgt": ["viec"], "mo_to_csgt": ["viec"], "xe_dien_luc": ["viec"],
    # cảnh giới: sơ đồ PC08 vẽ bằng ký hiệu chung "PH|tên"
    "canh_gioi": ["pc08"],
}

# Hình trang trí / mảnh ghép không thả riêng được
BO_QUA = {"xe_thang_than", "xe_thang_can", "xe_thang_gio", "xuong_bom_phun", "xuong_tren_ro_mooc",
          "ghe_nho", "ghe_nho_chay", "thuyen_may", "thuyen_may_chay", "thuyen_khach", "thuyen_khach_chay",
          "khieng_cang", "so_cuu", "chien_si", "chi_huy", "cam_lang", "binh_tho", "lai_xe", "trinh_sat"}


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(APP), **k)
    def log_message(s, *a): pass


class Srv(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True; allow_reuse_address = True


def ds_phoi_hop():
    """Danh sách lực lượng phối hợp lấy đúng từ ô bung Phối hợp trong app.js (dsNg)."""
    s = (APP / "app.js").read_text(encoding="utf-8")
    m = re.search(r"const dsNg = \[(.*?)\];?\n", s)
    return re.findall(r'\["(\w+)"', m.group(1)) if m else []


def ph_map():
    s = (APP / "app_hinh_so_do.js").read_text(encoding="utf-8")
    m = re.search(r"const PH_MAP = \{(.*?)\};", s, re.S)
    return set(re.findall(r"(\w+)\s*:", m.group(1))) if m else set()


JS_DS = r"""() => {
  const D = window.THONG_SO, DM = window.HinhVe.DM;
  const cc = D.xe.map(x => x.ma), ccS = new Set(cc);
  return { cc, ht: Object.keys(DM.xe).filter(k => !ccS.has(k)), tb: Object.keys(DM.thiet_bi), ng: Object.keys(DM.nguoi) };
}"""

JS_THU = r"""async (o) => {
  const a = window.__app, K = a.kiemLK, S = a.S(), kq = {}, loi = [];
  const bat = (ten, f) => { try { const r = f(); kq[ten] = r === false ? "THIẾU" : "ok"; } catch (e) { kq[ten] = "LỖI: " + String(e).slice(0, 120); } };
  const c = a.map.getCenter(), p = [c.lat + 0.00008, c.lng + 0.00008];
  const truocXe = S.xe.length, truocTb = (S.thiet_bi || []).length;
  let obj = null, loai = null;
  bat("dat", () => {
    K.datMon(o.key, p);
    document.querySelectorAll("#hoi, #bay").forEach(e => e.hidden = true);
    if (o.nhom === "cc") { obj = S.xe[S.xe.length - 1]; loai = "xe"; return S.xe.length > truocXe && obj.mau === o.ma; }
    obj = S.thiet_bi[S.thiet_bi.length - 1]; loai = "tb"; return S.thiet_bi.length > truocTb && obj.ma === o.ma;
  });
  if (!obj || kq.dat !== "ok") return kq;
  bat("the", () => { a.chonMon(loai, obj.id); const t = document.getElementById("the"); return !!t && !t.hidden && t.innerText.trim().length > 5; });
  if (o.nhom === "ht" || o.nhom === "ng") {
    bat("viec", () => ["chay", "chay_vung", "cuu_nan", "duong_bang"].some(v => { const r = K.xeLamDuocViec("tb", obj, v, null); return r && r.ok; })
      || (window.__app.kiemLK.NHIEM_VU_GOI_Y[o.ma] || []).length > 0);
  }
  if (o.nhom === "ng") bat("goi_y", () => (K.NHIEM_VU_GOI_Y[o.ma] || []).length > 0);
  bat("pc08", () => { const KH = window.KyHieu, ma = loai === "xe" ? obj.mau : o.ma;
    return !!(KH.TU_XE[ma] || KH.NGOAI_XE[ma] || KH.TU_TB[ma] || KH.NGOAI_TB[ma] || o.ph.includes(ma)); });
  bat("chay", () => { a.vaoCheDoXem && a.vaoCheDoXem(); for (const t of [2, 6]) { a.S().t = t; a.doi(); } a.thoatXem && a.thoatXem(); return true; });
  bat("xoa", () => { const S2 = a.S(); K.xoaMon(loai, obj.id); const con = loai === "xe" ? S2.xe.some(v => v.id === obj.id) : (S2.thiet_bi || []).some(v => v.id === obj.id); a.doi(); return !con; });
  const hinh = [`hinh/o2d/${o.ma}.svg`, `hinh/o2d/${o.ma}.png`, `hinh/o/${o.ma}.png`];
  let co = false; for (const u of hinh) { const r = await fetch(u, { method: "HEAD" }); if (r.ok) { co = true; break; } }
  kq.hinh = co ? "ok" : "THIẾU";
  return kq;
}"""

BAT_BUOC = ["dat", "the", "viec", "goi_y", "pc08", "chay", "xoa"]


def main():
    srv = Srv(("127.0.0.1", 0), H); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    ph = sorted(ph_map())
    rong = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
    rot, nhac, dong = [], [], []
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="msedge", headless=True)
        pg = b.new_context(viewport={"width": 1400, "height": 850}).new_page()
        pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith(f"http://127.0.0.1:{port}") or r.request.url.startswith(("data:", "blob:")) else r.fulfill(status=200, content_type="image/png", body=rong))
        loi_trang = []
        pg.on("pageerror", lambda e: loi_trang.append(str(e)))
        pg.add_init_script("localStorage.setItem('pccc_hd_buoc_v1', JSON.stringify({tat:true,da_xem:{},da_hien:true}));localStorage.removeItem('lap_phuong_an_v3')")
        pg.goto(f"http://127.0.0.1:{port}/index.html")
        pg.wait_for_function("() => !!(window.__app && window.__app.kiemLK && window.KyHieu && window.HinhVe)", timeout=20000)
        pg.evaluate("() => { const m = document.getElementById('man-cho'); if (m) m.remove(); const d = document.getElementById('man-mo-dau'); if (d) d.hidden = true; if (window.AppModules) window.AppModules.layNhaOpenBuildings = async () => []; }")
        # cảnh nền: 1 đám cháy + 1 xe chữa cháy để chạy diễn tập có việc
        pg.evaluate("() => { const a = window.__app, c = a.map.getCenter(); a.kiemLK.datMon('chay', [c.lat, c.lng]); a.kiemLK.datMon('xe:' + window.THONG_SO.xe[0].ma, [c.lat - 0.0002, c.lng - 0.0002]); document.querySelectorAll('#hoi,#bay').forEach(e => e.hidden = true); }")
        ds = pg.evaluate(JS_DS)
        thieu_dm = [m for m in ds_phoi_hop() if m not in ds["ng"]]
        mon = [("cc", m, "xe:" + m) for m in ds["cc"]] + [("ht", m, "tb:xe/" + m) for m in ds["ht"] if m not in BO_QUA] \
            + [("tb", m, "tb:" + m) for m in ds["tb"] if m not in BO_QUA] + [("ng", m, "tb:nguoi/" + m) for m in ds_phoi_hop()]
        for nhom, ma, key in mon:
            n0 = len(loi_trang)
            kq = pg.evaluate(JS_THU, {"nhom": nhom, "ma": ma, "key": key, "ph": ph})
            if len(loi_trang) > n0: kq["loi_trang"] = "LỖI: " + loi_trang[-1][:120]
            mien = set(NGOAI_LE.get(ma, []))
            hong = [k for k in BAT_BUOC + ["loi_trang"] if k in kq and kq[k] != "ok" and k not in mien]
            if hong: rot.append((nhom, ma, {k: kq[k] for k in hong}))
            if kq.get("hinh") != "ok": nhac.append(ma)
            dong.append((nhom, ma, kq))
        b.close()
    srv.shutdown()
    for m in thieu_dm: rot.append(("ng", m, {"hinh_ve.DM.nguoi": "THIẾU (có trong ô Phối hợp mà chưa khai danh mục)"}))
    print(f"Đã thử {len(dong)} món (cc = xe chữa cháy, ht = xe hỗ trợ, tb = thiết bị, ng = lực lượng).")
    for nhom, ma, h in rot: print(f"  KHÔNG ĐẠT  [{nhom}] {ma}: " + "; ".join(f"{k} {v}" for k, v in h.items()))
    if nhac: print("  Nhắc (thiếu ô hình, làm sau được): " + ", ".join(nhac))
    if "--json" in sys.argv: print(json.dumps(dong, ensure_ascii=False))
    print("Tất cả ĐẠT" if not rot else f"KHÔNG ĐẠT: {len(rot)} món thiếu liên kết")
    sys.exit(1 if rot else 0)


if __name__ == "__main__":
    main()
