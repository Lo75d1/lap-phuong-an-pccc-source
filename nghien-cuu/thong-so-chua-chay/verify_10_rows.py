import csv
import json
import random
import re
from pathlib import Path

import pymupdf
import requests

BASE_DIR = Path(r"D:\AI WORK\web-pccc\nghien-cuu\thong-so-chua-chay")

# 1. Clean da_tai in nguon.csv (only keep existing local paths, else empty string)
ng_path = BASE_DIR / "nguon.csv"
with ng_path.open("r", encoding="utf-8-sig") as f:
    nguon_rows = list(csv.DictReader(f))

url_to_pdf = {}
for r in nguon_rows:
    dt = r.get("da_tai", "").strip()
    if dt and Path(dt).exists():
        url_to_pdf[r["url"].strip()] = dt
    else:
        r["da_tai"] = ""

with ng_path.open("w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["url", "tieu_de", "loai_nguon", "ngay_xem", "da_tai", "ghi_chu_giay_phep"])
    w.writeheader()
    w.writerows(nguon_rows)

# 2. Load thong_so.csv and pick 10 random rows
ts_path = BASE_DIR / "thong_so.csv"
with ts_path.open("r", encoding="utf-8-sig") as f:
    ts_rows = list(csv.DictReader(f))

random.seed(20261128)
indices = sorted(random.sample(range(len(ts_rows)), 10))

headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
results = []

for idx in indices:
    row = ts_rows[idx]
    csv_line = idx + 2  # 1-indexed with header
    url = row["url"].strip()
    trang = row["trang"].strip()
    gia_tri = row["gia_tri"].strip()
    trich = row["trich_nguyen_van"].strip()
    pdf_path = url_to_pdf.get(url, "")

    # Extract key numeric tokens from gia_tri
    nums = re.findall(r"\d+(?:[.,]\d+)?", gia_tri)
    num_variants = set()
    for n in nums:
        num_variants.add(n)
        num_variants.add(n.replace(",", "."))
        num_variants.add(n.replace(".", ","))

    # Check live URL reachability
    http_status = None
    html_text = ""
    try:
        resp = requests.get(url, headers=headers, timeout=15, stream=True)
        http_status = resp.status_code
        ctype = resp.headers.get("Content-Type", "").lower()
        if not pdf_path and "pdf" not in ctype and http_status == 200:
            html_text = resp.text
        resp.close()
    except Exception as e:
        http_status = f"ERR: {type(e).__name__}"

    page_found = False
    match_detail = ""

    if pdf_path and Path(pdf_path).exists():
        doc = pymupdf.open(pdf_path)
        # Parse page numbers from trang
        page_nums = [int(x) for x in re.findall(r"\d+", trang)]
        # Also test +/- 2 pages around if PDF logical page != physical page
        pages_to_check = set()
        for pn in page_nums:
            if 1 <= pn <= len(doc):
                pages_to_check.add(pn)
        if not pages_to_check:
            pages_to_check = set(range(1, min(len(doc) + 1, 10)))

        # First check exact pages
        exact_text = ""
        for pn in sorted(pages_to_check):
            exact_text += f"\n--- PAGE {pn} ---\n" + doc[pn - 1].get_text("text")

        matched_nums = [v for v in num_variants if v in exact_text]
        if matched_nums:
            page_found = True
            match_detail = f"PDF ({Path(pdf_path).name}), đúng trang {sorted(pages_to_check)}, khớp số: {sorted(set(matched_nums))[:4]}"
        else:
            # Check if scanned PDF (empty text)
            if len(exact_text.strip()) < 80:
                match_detail = f"PDF ({Path(pdf_path).name}) trang {sorted(pages_to_check)} dạng ảnh scan (không có text layer, cần kiểm bằng ảnh)"
            else:
                # Search whole PDF to see if page offset exists
                found_other = []
                for pno in range(len(doc)):
                    t = doc[pno].get_text("text")
                    if any(v in t for v in num_variants):
                        found_other.append(pno + 1)
                match_detail = f"PDF ({Path(pdf_path).name}) không khớp trực tiếp trang {sorted(pages_to_check)}; thấy số ở trang {found_other[:5]}"
        doc.close()
    elif html_text:
        matched_nums = [v for v in num_variants if v in html_text]
        if matched_nums:
            page_found = True
            match_detail = f"HTML HTTP {http_status}, khớp số: {sorted(set(matched_nums))[:4]}"
        else:
            match_detail = f"HTML HTTP {http_status}, không thấy trực tiếp số {list(num_variants)[:3]} trong raw HTML"
    else:
        match_detail = f"Không có PDF cục bộ và HTTP={http_status}"

    res = {
        "csv_line": csv_line,
        "nhom": row["nhom"],
        "thong_so": row["thong_so"],
        "gia_tri": gia_tri,
        "don_vi": row["don_vi"],
        "nguon_ten": row["nguon_ten"],
        "trang": trang,
        "url": url,
        "http_status": http_status,
        "verified": page_found,
        "detail": match_detail,
    }
    results.append(res)
    status_str = "PASS" if page_found else "CHECK"
    print(f"[{status_str}] Line {csv_line} ({row['nhom']}) | {row['thong_so']} = {gia_tri} | HTTP={http_status} | {match_detail}")

(BASE_DIR / "_verify_10.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
