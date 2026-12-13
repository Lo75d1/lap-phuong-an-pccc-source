import csv
import json
import random
import re
from collections import Counter
from pathlib import Path

import pymupdf
import requests

V4_DIR = Path(r"D:\AI WORK\web-pccc\nghien-cuu\thong-so-chua-chay\vong4")
PDF_V4_DIR = Path(r"D:\AI WORK\pccc-tu-lieu\thong-so-chua-chay\vong4")
PDF_V1_DIR = Path(r"D:\AI WORK\pccc-tu-lieu\thong-so-chua-chay")
PDF_V3_DIR = Path(r"D:\AI WORK\pccc-tu-lieu\thong-so-chua-chay\vong3")

PARTS = ["_part_L125.json", "_part_L3.json", "_part_L4.json"]
VALID_LOAI = {
    "tcvn",
    "qcvn",
    "bai_bao",
    "luan_van",
    "tieu_chuan_ngoai",
    "so_tay_ngoai",
    "nha_san_xuat",
    "khac",
}
SINGLE_NUM_RE = re.compile(r"^-?\d+(?:[.,]\d+)?$")

all_ts = []
all_ct = []
all_ng = []
all_tk = []
all_chan = []
all_noibo = []
all_mt = []

for fname in PARTS:
    p = V4_DIR / fname
    with p.open("r", encoding="utf-8") as f:
        d = json.load(f)
    print(f"Loaded {fname}: thong_so={len(d.get('thong_so', []))}, cong_thuc={len(d.get('cong_thuc', []))}, nguon={len(d.get('nguon', []))}")
    all_ts.extend(d.get("thong_so", []))
    all_ct.extend(d.get("cong_thuc", []))
    all_ng.extend(d.get("nguon", []))
    all_tk.extend(d.get("tu_khoa_da_thu", []))
    all_chan.extend(d.get("trang_bi_chan", []))
    all_noibo.extend(d.get("bo_qua_noi_bo", []))
    all_mt.extend(d.get("ghi_chu_mau_thuan", []))

order_map = {"L1": 0, "L2": 1, "L3": 2, "L4": 3, "L5": 4}
all_ts.sort(key=lambda r: order_map.get(str(r.get("nhom", "")).strip(), 9))

ts_cols = [
    "nhom",
    "model",
    "thong_so",
    "gia_tri",
    "don_vi",
    "dieu_kien",
    "nguon_ten",
    "loai_nguon",
    "quoc_gia",
    "url",
    "trang",
    "trich_nguyen_van",
    "ghi_chu",
]

bad_num = []
bad_loai = []
missing_req = []
for idx, r in enumerate(all_ts, 1):
    gv = str(r.get("gia_tri", "")).strip()
    if not SINGLE_NUM_RE.match(gv):
        bad_num.append((idx, r.get("nhom"), r.get("model"), gv))
    ln = str(r.get("loai_nguon", "")).strip()
    if ln not in VALID_LOAI:
        bad_loai.append((idx, ln))
    for k in ("nhom", "model", "thong_so", "gia_tri", "don_vi", "url", "trang", "trich_nguyen_van"):
        if not str(r.get(k, "")).strip():
            missing_req.append((idx, k, r.get("thong_so")))

print("Non-single-number gia_tri:", len(bad_num), bad_num[:10])
print("Bad loai_nguon:", bad_loai[:10])
print("Missing required fields:", len(missing_req), missing_req[:10])

# Write vong4/thong_so.csv (UTF-8-SIG)
ts_path = V4_DIR / "thong_so.csv"
with ts_path.open("w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=ts_cols, extrasaction="ignore")
    w.writeheader()
    for r in all_ts:
        clean_r = {c: str(r.get(c, "")).replace("\r\n", " ").replace("\n", " ").strip() for c in ts_cols}
        w.writerow(clean_r)

# Resolve da_tai & deduplicate nguon
def resolve_pdf(dt_raw):
    dt = str(dt_raw or "").strip()
    if not dt or dt.lower().startswith("html"):
        return ""
    p = Path(dt)
    if p.exists():
        return str(p)
    # try stripping parenthetical note
    base = re.sub(r"\s*\(.*?\)\s*", "", dt).strip()
    bname = Path(base).name
    for d in (PDF_V4_DIR, PDF_V1_DIR, PDF_V3_DIR):
        if (d / bname).exists():
            return str(d / bname)
    return ""

ng_cols = ["url", "tieu_de", "loai_nguon", "ngay_xem", "da_tai", "ghi_chu_giay_phep"]
seen_u = {}
dedup_ng = []
url_to_pdf = {}
for n in all_ng:
    u = str(n.get("url", "")).strip()
    if not u:
        continue
    dt = resolve_pdf(n.get("da_tai", ""))
    if u in seen_u:
        if not seen_u[u]["da_tai"] and dt:
            seen_u[u]["da_tai"] = dt
            url_to_pdf[u] = dt
        continue
    clean_n = {c: str(n.get(c, "")).replace("\r\n", " ").replace("\n", " ").strip() for c in ng_cols}
    clean_n["da_tai"] = dt
    if not clean_n["ngay_xem"]:
        clean_n["ngay_xem"] = "2026-11-28"
    seen_u[u] = clean_n
    dedup_ng.append(clean_n)
    if dt:
        url_to_pdf[u] = dt

ng_path = V4_DIR / "nguon.csv"
with ng_path.open("w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=ng_cols)
    w.writeheader()
    w.writerows(dedup_ng)

# Write vong4/cong_thuc.md
ct_by_g = {}
for ct in all_ct:
    g = str(ct.get("nhom", "L")).strip()
    ct_by_g.setdefault(g, []).append(ct)

g_titles = {
    "L1": "Nhóm L1 — Tốc độ cháy khối lượng chất rắn",
    "L2": "Nhóm L2 — Nhiệt trị & Hiệu chỉnh độ ẩm",
    "L3": "Nhóm L3 — Công suất tỏa nhiệt (HRR), Phát triển t² & Tải trọng cháy",
    "L4": "Nhóm L4 — Đường cháy tiêu chuẩn (ISO 834, Hydrocarbon, External) & Nhiệt độ đám cháy",
    "L5": "Nhóm L5 — Hiệu suất sinh khói (soot) & khí CO",
}
ct_lines = [
    "# Tổng hợp công thức vật liệu cháy, HRR & nhiệt độ đám cháy — Vòng 4 (Nhóm L1–L5)",
    "",
    f"Tổng cộng: **{len(all_ct)} công thức**, ngày 28/11/2026.",
    "",
]
for g in ["L1", "L2", "L3", "L4", "L5"]:
    items = ct_by_g.get(g, [])
    if not items:
        continue
    ct_lines.append(f"## {g_titles.get(g, g)}")
    ct_lines.append("")
    for i, ct in enumerate(items, 1):
        ct_lines.append(f"### {g}.{i}. {str(ct.get('ten', '')).strip()}")
        ct_lines.append(f"- **Công thức:** `{str(ct.get('cong_thuc', '')).strip()}`")
        ct_lines.append(f"- **Ký hiệu & đơn vị:** {str(ct.get('ky_hieu', '')).strip()}")
        ct_lines.append(f"- **Nguồn:** {str(ct.get('nguon', '')).strip()} — **Trang:** {str(ct.get('trang', '')).strip()}")
        ct_lines.append(f"- **URL:** {str(ct.get('url', '')).strip()}")
        ct_lines.append("")

(V4_DIR / "cong_thuc.md").write_text("\n".join(ct_lines), encoding="utf-8")

# Build Priority Materials Matrix (vật liệu ưu tiên x L1..L5)
PRIORITY_MATERIALS = [
    ("Gỗ (thông, gỗ cứng)", ["gỗ", "wood", "pine", "oak", "fir", "spruce", "ash", "blackbutt", "timber", "pallet", "crib"]),
    ("Ván ép / MDF / Ván dăm", ["ván ép", "plywood", "mdf", "ván dăm", "particle", "hardboard", "osb", "fiberboard"]),
    ("Giấy / Bìa carton", ["giấy", "paper", "bìa", "carton", "cardboard", "sách", "book"]),
    ("Vải bông (Cotton)", ["vải bông", "cotton", "bông"]),
    ("Vải tổng hợp (Polyester/Nylon/Len)", ["tổng hợp", "polyester", "nylon", "len", "wool", "acrylic", "vải"]),
    ("Mút xốp PU (Polyurethane)", ["mút", "pu", "polyurethane", "pir"]),
    ("Nhựa PE (Polyethylene)", [" pe", "pe ", "(pe)", "polyethylene", "hdpe", "xlpe"]),
    ("Nhựa PP (Polypropylene)", [" pp", "pp ", "(pp)", "polypropylene"]),
    ("Nhựa PVC", ["pvc", "polyvinyl"]),
    ("Nhựa PS / Xốp EPS", ["ps", "polystyrene", "eps", "xps", "hips", "xốp"]),
    ("Cao su / Lốp xe", ["cao su", "rubber", "lốp", "tire", "tyre", "sbr", "epdm"]),
    ("Xăng (Gasoline)", ["xăng", "gasoline", "petrol", "бензин"]),
    ("Dầu diesel", ["diesel", "dầu đốt", "fuel oil"]),
    ("LPG (Gas propan/butan)", ["lpg", "propan", "butan", "gas"]),
    ("Xe máy", ["xe máy", "scooter", "motorcycle"]),
    ("Ô tô (xăng / EV)", ["ô tô", "car", "sedan", "minivan", "bev", "icev", "hybrid", "vehicle"]),
    ("Pin Lithium-ion / Xe đạp điện", ["pin", "lithium", "li-ion", "e-scooter", "xe đạp điện", "xe máy điện", "lfp", "nmc", "lto", "lmo"]),
    ("Hàng hóa ki-ốt / chợ / thương mại", ["ki-ốt", "chợ", "thương mại", "cửa hàng", "shopping", "shop", "retail", "hàng hóa"]),
    ("Đồ đạc phòng ngủ / khách (sofa, nệm, giường, tủ)", ["sofa", "nệm", "mattress", "giường", "bed", "tủ", "kệ", "bàn", "ghế", "đồ đạc", "nhà ở", "dwelling", "residential", "thảm", "gối"]),
]

matrix = {}
for mat_name, kws in PRIORITY_MATERIALS:
    row_m = {}
    for g in ["L1", "L2", "L3", "L4", "L5"]:
        cnt = 0
        for r in all_ts:
            if r["nhom"] != g:
                continue
            blob = f" {r['model']} {r['thong_so']} {r['dieu_kien']} ".lower()
            if any(kw in blob for kw in kws):
                cnt += 1
        row_m[g] = cnt
    matrix[mat_name] = row_m

print("\n=== PRIORITY MATERIALS MATRIX (counts) ===")
for mat_name, row_m in matrix.items():
    print(f"{mat_name:48s} | L1={row_m['L1']:2d} L2={row_m['L2']:2d} L3={row_m['L3']:2d} L4={row_m['L4']:2d} L5={row_m['L5']:2d}")

counts = Counter(str(r.get("nhom", "")).strip() for r in all_ts)
print("\n=== VONG 4 COUNTS ===")
for g in ["L1", "L2", "L3", "L4", "L5"]:
    print(f"Group {g}: {counts.get(g, 0)}")
print("TOTAL thong_so:", len(all_ts))
print("TOTAL cong_thuc:", len(all_ct))
print("TOTAL nguon (dedup):", len(dedup_ng), "| with local PDF:", sum(1 for n in dedup_ng if n["da_tai"]))
print("TOTAL new PDFs in vong4/:", len(list(PDF_V4_DIR.glob("*.pdf"))))

# 10-row random self-verification
with ts_path.open("r", encoding="utf-8-sig") as f:
    ts_rows = list(csv.DictReader(f))

random.seed(202611284)
indices = sorted(random.sample(range(len(ts_rows)), 10))
headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
verify_results = []

print("\n=== RANDOM 10-ROW VERIFICATION ===")
for idx in indices:
    row = ts_rows[idx]
    csv_line = idx + 2
    url = row["url"].strip()
    trang = row["trang"].strip()
    gv = row["gia_tri"].strip()
    pdf_path = url_to_pdf.get(url, "")

    variants = {gv, gv.replace(".", ","), gv.replace(",", ".")}
    try:
        fv = float(gv.replace(",", "."))
        if fv.is_integer():
            iv = int(fv)
            variants.add(str(iv))
            if iv >= 1000:
                variants.add(f"{iv:,}")
                variants.add(f"{iv:,}".replace(",", "."))
                variants.add(f"{iv:,}".replace(",", " "))
        else:
            variants.add(str(fv))
            variants.add(str(fv).replace(".", ","))
    except ValueError:
        pass

    http_status = "LOCAL"
    html_text = ""
    if url.startswith("http"):
        try:
            resp = requests.get(url, headers=headers, timeout=15, stream=True)
            http_status = resp.status_code
            ctype = resp.headers.get("Content-Type", "").lower()
            if not pdf_path and "pdf" not in ctype and http_status == 200:
                html_text = resp.text
            resp.close()
        except Exception as e:
            http_status = f"ERR:{type(e).__name__}"

    verified = False
    detail = ""
    if pdf_path and Path(pdf_path).exists():
        doc = pymupdf.open(pdf_path)
        pnums = [int(x) for x in re.findall(r"\d+", trang)]
        pcheck = {pn for pn in pnums if 1 <= pn <= len(doc)}
        exact_txt = ""
        for pn in sorted(pcheck):
            exact_txt += f"\n[P{pn}]\n" + doc[pn - 1].get_text("text")
        matched = [v for v in variants if v in exact_txt]
        if matched:
            verified = True
            detail = f"PDF ({Path(pdf_path).name}), đúng trang {sorted(pcheck)}, khớp '{matched[0]}'"
        else:
            if len(exact_txt.strip()) < 60:
                detail = f"PDF ({Path(pdf_path).name}) trang {sorted(pcheck)} dạng ảnh scan"
            else:
                detail = f"PDF ({Path(pdf_path).name}) không thấy trực tiếp {sorted(variants)[:3]} ở trang {sorted(pcheck)}"
        doc.close()
    elif html_text:
        matched = [v for v in variants if v in html_text]
        if matched:
            verified = True
            detail = f"HTML HTTP {http_status}, khớp '{matched[0]}'"
        else:
            detail = f"HTML HTTP {http_status}, không thấy trực tiếp {sorted(variants)[:3]}"
    else:
        detail = f"Không có PDF cục bộ, HTTP={http_status}"

    res = {
        "csv_line": csv_line,
        "nhom": row["nhom"],
        "model": row["model"],
        "thong_so": row["thong_so"],
        "gia_tri": gv,
        "don_vi": row["don_vi"],
        "trang": trang,
        "url": url,
        "http_status": http_status,
        "verified": verified,
        "detail": detail,
    }
    verify_results.append(res)
    print(f"[{'PASS' if verified else 'CHECK'}] L{csv_line} ({row['nhom']}) {row['model']} | {row['thong_so']} = {gv} {row['don_vi']} | HTTP={http_status} | {detail}")

meta = {
    "counts": dict(counts),
    "total_thong_so": len(all_ts),
    "total_cong_thuc": len(all_ct),
    "total_nguon": len(dedup_ng),
    "matrix": matrix,
    "tu_khoa_da_thu": list(dict.fromkeys(all_tk)),
    "trang_bi_chan": all_chan,
    "bo_qua_noi_bo": all_noibo,
    "ghi_chu_mau_thuan": all_mt,
    "verify_10": verify_results,
}
(V4_DIR / "_meta_v4.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
