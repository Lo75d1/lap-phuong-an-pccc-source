import csv
import json
import os
import random
import re
import sys
from collections import Counter
from pathlib import Path

BASE_DIR = Path(r"D:\AI WORK\web-pccc\nghien-cuu\thong-so-chua-chay")
PDF_DIR = Path(r"D:\AI WORK\pccc-tu-lieu\thong-so-chua-chay")

PARTS = ["_part_AB.json", "_part_C.json", "_part_DE.json", "_part_FG.json"]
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

all_thong_so = []
all_cong_thuc = []
all_nguon = []
all_tu_khoa = []
all_bi_chan = []
all_noi_bo = []
all_mau_thuan = []
all_muc_3_3 = []

for fname in PARTS:
    p = BASE_DIR / fname
    with p.open("r", encoding="utf-8") as f:
        data = json.load(f)
    print(f"Loaded {fname}: thong_so={len(data.get('thong_so', []))}, cong_thuc={len(data.get('cong_thuc', []))}, nguon={len(data.get('nguon', []))}")
    all_thong_so.extend(data.get("thong_so", []))
    all_cong_thuc.extend(data.get("cong_thuc", []))
    all_nguon.extend(data.get("nguon", []))
    all_tu_khoa.extend(data.get("tu_khoa_da_thu", []))
    all_bi_chan.extend(data.get("trang_bi_chan", []))
    all_noi_bo.extend(data.get("bo_qua_noi_bo", []))
    all_mau_thuan.extend(data.get("ghi_chu_mau_thuan", []))
    all_muc_3_3.extend(data.get("xac_nhan_muc_3_3", []))

# Normalize & validate thong_so
ts_cols = [
    "nhom",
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

bad_loai = []
missing_req = []
for idx, row in enumerate(all_thong_so, 1):
    ln = str(row.get("loai_nguon", "")).strip()
    if ln not in VALID_LOAI:
        bad_loai.append((idx, ln))
    for k in ("nhom", "thong_so", "gia_tri", "url", "trang", "trich_nguyen_van"):
        if not str(row.get(k, "")).strip():
            missing_req.append((idx, k, row.get("thong_so")))

print("Bad loai_nguon:", bad_loai)
print("Missing required fields:", missing_req)

# Sort thong_so by nhom A..G preserving original order within group
all_thong_so.sort(key=lambda r: str(r.get("nhom", "")).strip())

# Write thong_so.csv (UTF-8-SIG)
ts_path = BASE_DIR / "thong_so.csv"
with ts_path.open("w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=ts_cols, extrasaction="ignore")
    w.writeheader()
    for row in all_thong_so:
        clean_row = {c: str(row.get(c, "")).replace("\r\n", " ").replace("\n", " ").strip() for c in ts_cols}
        w.writerow(clean_row)

# Deduplicate nguon by URL
nguon_cols = ["url", "tieu_de", "loai_nguon", "ngay_xem", "da_tai", "ghi_chu_giay_phep"]
seen_urls = {}
dedup_nguon = []
for n in all_nguon:
    u = str(n.get("url", "")).strip()
    if not u:
        continue
    if u in seen_urls:
        # prefer entry with non-empty da_tai
        prev = seen_urls[u]
        if not prev.get("da_tai") and n.get("da_tai"):
            prev["da_tai"] = n.get("da_tai")
        continue
    clean_n = {c: str(n.get(c, "")).replace("\r\n", " ").replace("\n", " ").strip() for c in nguon_cols}
    if not clean_n["ngay_xem"]:
        clean_n["ngay_xem"] = "2026-11-28"
    seen_urls[u] = clean_n
    dedup_nguon.append(clean_n)

# Verify da_tai files exist
missing_files = []
for n in dedup_nguon:
    dt = n["da_tai"]
    if dt:
        if not Path(dt).exists():
            missing_files.append((n["tieu_de"], dt))
print("Missing downloaded files referenced in nguon.csv:", missing_files)

# Write nguon.csv (UTF-8-SIG)
ng_path = BASE_DIR / "nguon.csv"
with ng_path.open("w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=nguon_cols)
    w.writeheader()
    w.writerows(dedup_nguon)

# Write cong_thuc.md
ct_by_group = {}
for ct in all_cong_thuc:
    g = str(ct.get("nhom", "Khác")).strip()
    ct_by_group.setdefault(g, []).append(ct)

group_names = {
    "A": "Nhóm A — Vòi chữa cháy & Tổn thất áp lực",
    "B": "Nhóm B — Lăng chữa cháy (Lưu lượng & Phản lực)",
    "C": "Nhóm C — Bơm & Xe chữa cháy",
    "D": "Nhóm D — Cường độ phun & Lưu lượng chữa cháy cần thiết",
    "E": "Nhóm E — Tốc độ cháy lan, Bán kính & Diện tích đám cháy",
    "F": "Nhóm F — Ống hút & Trụ nước chữa cháy",
    "G": "Nhóm G — Thời gian triển khai & Di chuyển",
}

ct_lines = [
    "# Tổng hợp công thức tính toán chữa cháy",
    "",
    f"Tổng cộng: **{len(all_cong_thuc)} công thức** trích trực tiếp từ các tiêu chuẩn, sổ tay và nghiên cứu công khai (ngày 28/11/2026).",
    "",
]
for g in ["A", "B", "C", "D", "E", "F", "G"]:
    items = ct_by_group.get(g, [])
    if not items:
        continue
    ct_lines.append(f"## {group_names.get(g, g)}")
    ct_lines.append("")
    for i, ct in enumerate(items, 1):
        ten = str(ct.get("ten", "")).strip()
        cf = str(ct.get("cong_thuc", "")).strip()
        kh = str(ct.get("ky_hieu", "")).strip()
        ng = str(ct.get("nguon", "")).strip()
        url = str(ct.get("url", "")).strip()
        tr = str(ct.get("trang", "")).strip()
        ct_lines.append(f"### {g}.{i}. {ten}")
        ct_lines.append(f"- **Công thức:** `{cf}`")
        ct_lines.append(f"- **Ký hiệu & đơn vị:** {kh}")
        ct_lines.append(f"- **Nguồn:** {ng} — **Trang:** {tr}")
        ct_lines.append(f"- **URL:** {url}")
        ct_lines.append("")

(BASE_DIR / "cong_thuc.md").write_text("\n".join(ct_lines), encoding="utf-8")

# Print counts & metadata summary for README generation
counts = Counter(str(r.get("nhom", "")).strip() for r in all_thong_so)
print("\n=== COUNTS BY GROUP ===")
for g in ["A", "B", "C", "D", "E", "F", "G"]:
    print(f"Group {g}: {counts.get(g, 0)}")
print(f"TOTAL thong_so: {len(all_thong_so)}")
print(f"TOTAL cong_thuc: {len(all_cong_thuc)}")
print(f"TOTAL nguon (dedup): {len(dedup_nguon)}")
print(f"TOTAL PDFs in {PDF_DIR}: {len(list(PDF_DIR.glob('*.pdf')))}")
print(f"TOTAL bang_*.csv: {len(list(BASE_DIR.glob('bang_*.csv')))}")
for b in sorted(BASE_DIR.glob("bang_*.csv")):
    with b.open("r", encoding="utf-8-sig") as bf:
        nrows = sum(1 for _ in bf) - 1
    print(f"  - {b.name}: {nrows} rows")

# Save aggregated metadata JSON temporarily to inspect mau_thuan, muc_3_3, bi_chan, noi_bo, tu_khoa
meta_summary = {
    "counts": dict(counts),
    "total_thong_so": len(all_thong_so),
    "total_cong_thuc": len(all_cong_thuc),
    "total_nguon": len(dedup_nguon),
    "tu_khoa_da_thu": list(dict.fromkeys(all_tu_khoa)),
    "trang_bi_chan": all_bi_chan,
    "bo_qua_noi_bo": all_noi_bo,
    "ghi_chu_mau_thuan": all_mau_thuan,
    "xac_nhan_muc_3_3": all_muc_3_3,
}
(BASE_DIR / "_meta_summary.json").write_text(
    json.dumps(meta_summary, ensure_ascii=False, indent=2), encoding="utf-8"
)
print("\nSaved _meta_summary.json successfully.")
