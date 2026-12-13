"""Đối chiếu số liệu lịch sử với PDF nguồn và xuất bản xem thử.

Chạy từ repo với python -X utf8 tools/tao_du_lieu_tham_khao.py.
Kết quả nằm trong du-lieu/ket-qua. Bộ thông số đang dùng ở app/du_lieu.js.
"""
import csv, json, re, sys
from pathlib import Path

import pymupdf

GOC = Path(__file__).resolve().parents[1]
PDF = GOC / "du-lieu" / "pdf-nguon"
TL = PDF / "thong-so-chua-chay"
NC = GOC / "nghien-cuu" / "thong-so-chua-chay"
KET_QUA = GOC / "du-lieu" / "ket-qua"

NGUON = {
    "mchs2002": dict(ten="Справочник по пожарной технике и тактике (МЧС Nga, 2002)", file="AB_kursgo_s.pdf",
                     url="https://kursgo.ru/doc/Uch%20posobiya/Pozhar/12%20%D0%A1%D0%BF%D1%80%D0%B0%D0%B2%D0%BE%D1%87%D0%BD%D0%B8%D0%BA%20%D0%BF%D0%BE%20%D0%BF%D0%BE%D0%B6%D0%B0%D1%80%D0%BD%D0%BE%D0%B9%20%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B5%20%D0%B8%20%D1%82%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B5.pdf"),
    "sibpsa": dict(ten="Пожарная тактика, Học viện PCCC Siberia (МЧС Nga)", file="DE_sibpsa_pozharnaya_taktika.pdf",
                   url="https://sibpsa.ru/docs/38.03.04/%D0%9C%D0%B5%D1%82%D0%BE%D0%B4%20%D0%BC%D0%B0%D1%82%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D1%8B/%D0%9C%D0%A0_%D0%9F%D0%BE%D0%B6%D0%B0%D1%80%D0%BD%D0%B0%D1%8F%20%D1%82%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B0.pdf"),
    "ivanovo": dict(ten="Организация пожаротушения: практикум, Học viện PCCC Ivanovo (МЧС Nga, 2020)", file="DE_edufire37_t8_sbornik.pdf",
                    url="https://new.edufire37.ru/document/t-8.pdf"),
    "strelov": dict(ten="Strelov A.V., Расчет основных показателей тактических возможностей", file="C_ru_uchmao_tactics.pdf",
                    url="https://uchmao.ru/system/files/images/nauka/raschet_osnovnyh_pokazateley_harakterizuyushchih_takticheskie_vozmozhnosti_pozharnyh_podrazdeleniy_pri_tushenii_pozhara_v_zdaniyah_povyshennoy_etazhnosti.pdf"),
    "hiephoa": dict(ten="Catalogue xe chữa cháy Hiệp Hòa", file="C_hiephoa_catalog.pdf", url="https://www.hiephoa.com.vn"),
    "tohatsu": dict(ten="HDSD Tohatsu VC52AS/VC72AS/VC82ASE", file=None, url=""),
    "tt37": dict(ten="Thông tư 37/2025/TT-BCA (Công báo), Điều 7 khoản 4", file="../cho-vuong-vong6/V56_TT_37_2025_TT_BCA.pdf",
                 url="https://congbao.chinhphu.vn"),
    "qcvn06": dict(ten="QCVN 06:2022/BXD (văn bản hợp nhất), Phần 6 đường cho xe chữa cháy", file="DE_qcvn_06_2022_vbhn_chinhphu.pdf",
                   url="https://chinhphu.vn"),
    "sibpsa_bt": dict(ten="Сибирская ПСА ГПС МЧС России — Пожарная тактика (bài toán chở nước)", file="C_ru_sibpsa.pdf",
                      url="https://sibpsa.ru/docs/38.03.04/%D0%9C%D0%B5%D1%82%D0%BE%D0%B4%20%D0%BC%D0%B0%D1%82%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D1%8B/%D0%9C%D0%A0_%D0%9F%D0%BE%D0%B6%D0%B0%D1%80%D0%BD%D0%B0%D1%8F%20%D1%82%D0%B0%D0%BA%D1%82%D0%B8%D0%BA%D0%B0.pdf"),
    "urfu2017": dict(ten="Шемятихин В.А., Юсупов А.А. — Техника выполнения нормативов по ПСП (УрФУ, 2017)", file="FG_UrFU_Normativy_PSP_2017.pdf",
                     url="https://elar.urfu.ru/bitstream/10995/54016/1/978-5-7996-2190-2_2017.pdf"),
    "nist1661": dict(ten="NIST Technical Note 1661 — Report on Residential Fireground Field Experiments (2010)", file="FG_NIST_TN1661_Residential_Fireground_2010.pdf",
                     url="https://nvlpubs.nist.gov/nistpubs/Legacy/TN/nbstechnicalnote1661.pdf"),
    "magirus_m55l": dict(ten="Magirus M55L Turntable Ladder 55M Technical Specification (Project 2018)", file="vong2/J_magirus_m55l.pdf",
                         url="https://www.magirusgroup.com"),
}

_doc = {}


def trang_text(ma, so_trang):
    f = NGUON[ma]["file"]
    if f is None:
        p = PDF / "thiet-bi-chuyen-dung" / "tai-lieu" / "PB_01_Tohatsu_VC52_VC72AS_VC82ASE_Manual.pdf"
    else:
        p = TL / f
    if p not in _doc:
        _doc[p] = pymupdf.open(str(p))
    d = _doc[p]
    out = ""
    for k in (so_trang - 1, so_trang, so_trang + 1):
        if 1 <= k <= d.page_count:
            out += " " + d[k - 1].get_text()
    return re.sub(r"\s+", " ", out)


loi = []


def kiem(ma, trang, *chuoi):
    """Mỗi chuỗi phải có trên trang (±1). Số viết kiểu PDF (dấu phẩy)."""
    t = trang_text(ma, trang)
    t2 = t.replace(" ", "")
    for c in chuoi:
        if c not in t and c.replace(" ", "") not in t2:
            loi.append(f"{ma} tr{trang}: không thấy '{c}'")
    return dict(nguon=ma, trang=trang)


def f(s):
    return float(str(s).replace(",", "."))


# ---------------- vòi (S 1 cuộn 20 m, dung tích 1 cuộn) ----------------
# Bảng 84 PDF tr.93 in 66 mm = 0,35; tính ngược từ Bảng 86 (tr.95): 10,2 / 17,1^2 = 0,035 -> dùng 0,035 (biên bản KIEM-TRA-VONG-1).
voi = [
    dict(ma="B51", ten="Vòi B Ø51 tráng cao su", d=51, S=0.15, the_tich_l=40, **kiem("mchs2002", 93, "0,15")),
    dict(ma="A66", ten="Vòi A Ø66 tráng cao su", d=66, S=0.035, the_tich_l=70, ghi_chu="Bảng 84 in 0,35; tính lại từ Bảng 86 tr.95 ra 0,035",
         **kiem("mchs2002", 95, "17,1", "10,2")),
    dict(ma="A77", ten="Vòi Ø77 tráng cao su", d=77, S=0.015, the_tich_l=90, **kiem("mchs2002", 93, "0,015")),
]
kiem("mchs2002", 87, "6,8", "40", "8,8", "70", "10,8", "90")  # Bảng 76 dung tích cuộn 20 m

# ---------------- lăng (Bảng 77: Q ở 30/40/60 m, bán kính tia đặc) ----------------
lang = []
with open(NC / "bang_mchs_bang77_luu_luong_lang.csv", encoding="utf-8-sig") as fh:
    for r in csv.DictReader(fh):
        d = int(r["duong_kinh_mieng_lang_mm"])
        Q = [f(r["Q_30mcn_ls"]), f(r["Q_40mcn_ls"]), f(r["Q_60mcn_ls"])]
        R = [f(r["ban_kinh_tia_dac_30mcn_m"]), f(r["ban_kinh_tia_dac_40mcn_m"]), f(r["ban_kinh_tia_dac_60mcn_m"])]
        ks = [("%g" % x).replace(".", ",") for x in Q + R]
        meta = kiem("mchs2002", 88, *ks)
        loai = "cam_tay" if d <= 25 else "lang_gia"
        lang.append(dict(ma=f"N{d}", d=d, loai=loai, H=[30, 40, 60], Q=Q, R=R,
                         ten=("Lăng cầm tay" if loai == "cam_tay" else "Lăng giá") + f", miệng {d} mm", **meta))
kiem("mchs2002", 87, "4 атм", "6 атм")  # áp làm việc mặc định: cầm tay 4 atm, lăng giá 6 atm

# ---------------- loại cơ sở: cường độ phun (Phụ lục 10, tr.32) + tốc độ cháy lan (Phụ lục 9, tr.29-31) ----------------
co_so = [
    dict(ma="nha_o_1_3", ten="Nhà ở, bậc chịu lửa I–III", I=0.06, v=[0.5, 0.8]),
    dict(ma="nha_o_4", ten="Nhà ở, bậc chịu lửa IV", I=0.1, v=[0.5, 0.8]),
    dict(ma="nha_o_5", ten="Nhà ở, bậc chịu lửa V (nhà gỗ, tạm)", I=0.15, v=[0.5, 0.8]),
    dict(ma="hanh_chinh_1_3", ten="Nhà hành chính, bậc I–III", I=0.06, v=[1.0, 1.5]),
    dict(ma="benh_vien", ten="Bệnh viện (bậc I–II)", I=0.1, v=[0.6, 1.0]),
    dict(ma="cho_kho", ten="Chợ, cửa hàng, kho hàng hóa", I=0.2, v=[0.5, 1.2]),
    dict(ma="gara", ten="Gara, xưởng sửa xe", I=0.2, v=[0.5, 1.0]),
]
ti = trang_text("sibpsa", 32) + trang_text("sibpsa", 33)
for c in co_so:
    kiem("sibpsa", 32, ("%g" % c["I"]).replace(".", ","))
    kiem("sibpsa", 30, *[("%.1f" % x).replace(".", ",") for x in c["v"]])
    c.update(nguon_I=dict(nguon="sibpsa", trang=32, muc="Phụ lục 10"), nguon_v=dict(nguon="sibpsa", trang="29–31", muc="Phụ lục 9"))

# ---------------- xe ----------------
# Kích thước (dài × rộng, mm) lấy từ bảng tr.4 catalogue (xem ảnh trang): FVR 5.000 L 7.860 × 2.485; FRR 6.600 × 2.290;
# NQR 2.200 L 6.360 × 2.000; FVR 4.000 L 8.050 × 2.495. (Cột FVR 4.000 L không ghi téc bọt.)
xe = [
    dict(ma="hh_isuzu_fvr_5", ten="Xe chữa cháy Isuzu FVR téc 5.000 L (Hiệp Hòa)", tec_l=5000, bot_l=500, bom_lpm=3785, bom_bar=10.3,
         dai_mm=7860, rong_mm=2485, **kiem("hiephoa", 4, "3.785", "10,3", "7.860", "2.485")),
    dict(ma="hh_isuzu_fvr_4", ten="Xe chữa cháy Isuzu FVR téc 4.000 L (Hiệp Hòa)", tec_l=4000, bot_l=0, bom_lpm=3785, bom_bar=10.3,
         dai_mm=8050, rong_mm=2495, **kiem("hiephoa", 4, "3.785", "8.050", "2.495")),
    dict(ma="hh_isuzu_frr", ten="Xe chữa cháy Isuzu FRR téc 3.800 L (Hiệp Hòa)", tec_l=3800, bot_l=400, bom_lpm=2839, bom_bar=10.3,
         dai_mm=6600, rong_mm=2290, **kiem("hiephoa", 4, "2.839", "6.600", "2.290")),
    dict(ma="hh_isuzu_nqr", ten="Xe chữa cháy Isuzu NQR téc 2.200 L (Hiệp Hòa)", tec_l=2200, bot_l=300, bom_lpm=2839, bom_bar=10.3,
         dai_mm=6360, rong_mm=2000, **kiem("hiephoa", 4, "2.200", "300", "6.360", "2.000")),
    dict(ma="tohatsu_vc72as", ten="Máy bơm khiêng tay Tohatsu VC72AS", tec_l=0, bot_l=0, bom_lpm=1430, bom_bar=7.0,
         khieng_tay=True, **kiem("tohatsu", 17, "1.43 m3/min at 0.7 MPa")),
]
# Dung tích téc Hiệp Hòa lấy từ bang_C_bom_va_xe_chua_chay.csv (Anti, nguồn catalogue tr.4) - kiểm trên trang:
kiem("hiephoa", 4, "5.000", "4.000", "3.800")

# ---------------- hằng số dùng trong công thức ----------------
hang = dict(
    he_so_tuyen=dict(gia_tri=1.2, ten="Hệ số bù tuyến vòi không thẳng: n = 1,2·L/20", **kiem("mchs2002", 95, "1,2")),
    H_bom_mac_dinh=dict(gia_tri=100, don_vi="m", ten="Cột áp bơm khi tính (xe АЦ-40)", **kiem("strelov", 2, "100")),
    H_re_nhanh=dict(gia_tri=10, don_vi="m", ten="Tổn thất chạc ba và vòi nhánh", **kiem("strelov", 2, "10")),
    h_t_cam_tay=dict(gia_tri=5, don_vi="m", ten="Chiều sâu chữa cháy lăng cầm tay", **kiem("ivanovo", 99, "5")),
    h_t_lang_gia=dict(gia_tri=10, don_vi="m", ten="Chiều sâu chữa cháy lăng giá", **kiem("ivanovo", 99, "10")),
    he_so_10_phut=dict(gia_tri=0.5, ten="10 phút đầu và sau khi phun lăng đầu: tốc độ lan × 0,5", **kiem("ivanovo", 11, "0,5")),
    H_lang_cam_tay=dict(gia_tri=40, don_vi="m", ten="Áp đầu lăng cầm tay khi tính (4 atm)", **kiem("mchs2002", 87, "4 атм")),
    H_lang_gia=dict(gia_tri=60, don_vi="m", ten="Áp đầu lăng giá khi tính (6 atm)", **kiem("mchs2002", 87, "6 атм")),
    H_vao_bom=dict(gia_tri=10, don_vi="m", ten="Áp cuối tuyến khi truyền vào khoang hút bơm xe sau (tối thiểu)",
                   **kiem("mchs2002", 100, "не менее 10 м вод.ст")),
    H_vao_tec=dict(gia_tri=5, don_vi="m", ten="Áp cuối tuyến khi truyền vào téc xe sau", **kiem("mchs2002", 100, "5 м")),
    cuon_du_tru_100m=dict(gia_tri=1, don_vi="cuộn/100 m", ten="Vòi dự trữ khi truyền nước: 1 cuộn cho mỗi 100 m đường chính",
                          **kiem("mchs2002", 100, "на 100 м длины магистральной линии - один")),
    V_xe_mac_dinh=dict(gia_tri=40, don_vi="km/h", ten="Tốc độ xe trung bình khi chở nước", gia_dinh=True,
                       nguon=None, trang=None, ghi_chu="Giả định, chưa có nguồn: nhập tay theo đường thực tế"),
)
hang.update(
    duong_xe_cc_toi_thieu=dict(gia_tri=3.5, don_vi="m", ten="Chiều rộng thông thủy mặt đường cho xe chữa cháy (QCVN 06:2022 mục 6.2.1.1)",
                               **kiem("qcvn06", 101, "không được nhỏ hơn 3,5 m")),
    le_hai_ben=dict(gia_tri=0.3, don_vi="m", ten="Khoảng hở tối thiểu mỗi bên thân xe khi đi đường hẹp", gia_dinh=True, nguon=None, trang=None,
                    ghi_chu="Giả định để xét đường hẹp hơn 3,5 m: xe lọt nếu bề rộng ≥ thân xe + 2 × lề"),
    t_xuat_xe=dict(gia_tri=1.5, don_vi="phút", ten="Lên xe, nổ máy, xuất phát kể từ lệnh báo động: không quá 90 giây (xe chữa cháy)",
                   **kiem("tt37", 8, "không quá 90 giây")),
    toc_do_xe=dict(gia_tri=30, don_vi="km/h", ten="Tốc độ trung bình xe chữa cháy khi chở nước (МЧС Nga)",
                   ghi_chu="C_ru_sibpsa.pdf tr.42: 30 km/h là số CHO TRONG ĐỀ BÀI TOÁN MẪU về chở nước, không phải định mức. "
                           "Dùng tạm cho xe chạy tới hiện trường; sửa theo thực tế (Claude kiểm 28/11/2026).",
                   **kiem("sibpsa_bt", 42, "30 км/час")),
    gian_cach_xe=dict(gia_tri=0.5, don_vi="phút", ten="Xe sau tới chậm hơn xe trước (cùng đội, cùng đường)", gia_dinh=True, nguon=None, trang=None,
                      ghi_chu="Giả định"),
    w_tranh=dict(gia_tri=6, don_vi="m", ten="Đường hẹp hơn số này thì xe đang đỗ chắn, xe sau không vượt qua được", gia_dinh=True,
                 nguon=None, trang=None, ghi_chu="Giả định ≈ 2 thân xe + lề"),
    do_xe_cach_lua=dict(gia_tri=15, don_vi="m", ten="Xe tự đỗ cách tâm đám cháy tối thiểu", gia_dinh=True, nguon=None, trang=None,
                        ghi_chu="Giả định cho chức năng tự tìm chỗ đỗ; sửa được trong app. Chưa đối chiếu ngưỡng bức xạ nhiệt (vòng 5)"),
)
# Bề rộng ước theo loại đường OSM khi đường không ghi 'width' (OSM Huế: 9/959 đoạn có width, mẫu ngày 28/11/2026).
# TẤT CẢ là giả định, người dùng sửa từng đoạn được. xe: True = xe ô tô đi được, False = không (lối bộ, bậc thang).
be_rong_uoc = dict(
    trunk=dict(w=12, xe=True), primary=dict(w=10, xe=True), secondary=dict(w=8, xe=True), tertiary=dict(w=7, xe=True),
    trunk_link=dict(w=7, xe=True), primary_link=dict(w=7, xe=True), secondary_link=dict(w=6, xe=True), tertiary_link=dict(w=6, xe=True),
    unclassified=dict(w=5, xe=True), residential=dict(w=5, xe=True), living_street=dict(w=4, xe=True),
    service=dict(w=3, xe=True), track=dict(w=3, xe=True), road=dict(w=4, xe=True),
    pedestrian=dict(w=3, xe=False), footway=dict(w=1.5, xe=False), path=dict(w=1.5, xe=False), cycleway=dict(w=2, xe=False),
    steps=dict(w=1.5, xe=False), corridor=dict(w=1.5, xe=False),
)
be_rong_kiet = dict(gia_tri=3.0, don_vi="m", gia_dinh=True, ten_bat_dau=["Kiệt", "Hẻm", "Ngõ", "Ngách"],
                    ghi_chu="Đường tên bắt đầu bằng Kiệt/Hẻm/Ngõ/Ngách mà OSM không ghi width: ước 3,0 m dù OSM xếp loại gì (giả định; "
                            "OSM Huế xếp nhiều kiệt là residential)")
be_rong_lan = dict(gia_tri=3.0, don_vi="m/làn", gia_dinh=True, ghi_chu="Khi OSM có 'lanes' mà không có 'width': bề rộng ≈ số làn × 3,0 m (giả định)")

# Bảng 91 (tr.101): 2 lăng B 13 mm, 1 đường chính, bơm 100 m: 53 cuộn Ø66, 120 cuộn Ø77 -> dùng để kiểm bộ tính truyền nước.
kiem("mchs2002", 101, "Таблица 91")

cong_thuc = {
    "ton_that": dict(bt="h = n · S · Q²", nguon="mchs2002", trang=93),
    "so_cuon": dict(bt="n = 1,2 · L / 20 (làm tròn lên)", nguon="mchs2002", trang=95),
    "luu_luong_lang": dict(bt="Q = p·√H, p lấy theo Bảng 77 ở 40 m (cầm tay) / 60 m (lăng giá); nội suy giữa 30–40–60 m",
                           nguon="mchs2002", trang=88, ghi_chu="dạng Q = p√H là cách app nội suy bảng, không phải công thức chép từ sách"),
    "thoi_gian_tec": dict(bt="t = (V_téc − Σ n·V_cuộn) / (Σ Q_lăng · 60)", nguon="strelov", trang=2),
    "ban_kinh_chay": dict(bt="t ≤ 10: L = 0,5·v·t; t > 10: L = 0,5·v·10 + v·(t − 10); sau lăng đầu: + 0,5·v·t", nguon="ivanovo", trang=11),
    "dien_tich_chay": dict(bt="Tròn: S = πL²; nửa tròn: ½πL²; góc 90°: ¼πL²", nguon="ivanovo", trang=98),
    "dien_tich_dap": dict(bt="S_t = (α/360)·π·h_t·(2L − h_t) khi L > h_t, ngược lại S_t = S", nguon="ivanovo", trang=99),
    "luu_luong_can": dict(bt="Q_cần = S_t · I", nguon="ivanovo", trang=22),
    "so_lang_can": dict(bt="N = Q_cần / q_lăng (làm tròn lên)", nguon="ivanovo", trang=23),
    "chac_ba": dict(bt="H_bơm − Z − H_chạc = H_chạc ba + n_c·S_c·(ΣQ_nhánh)²; mỗi nhánh: H_chạc ba = n·S·Q² + Z + H_lăng",
                    nguon="strelov", trang=3, ghi_chu="app giải từng nhánh thay cho hằng số H_rẽ = 10 m"),
    "cu_ly_tiep_suc": dict(bt="L = (H_n − (±Z + h_vào)) / (S·Q²) · 20", nguon="mchs2002", trang=100),
    "so_xe_tiep_suc": dict(bt="N = [(1,2·L_tổng − L_đầu) / L_giữa] + 1", nguon="mchs2002", trang=101),
    "so_xe_cho_nuoc": dict(bt="N = [(2·T_đi + T_nạp) / T_xả] + 1; T_đi = 60·L/V; T_nạp = V_téc/Q_nạp; T_xả = V_téc/(n·q·60)",
                           nguon="mchs2002", trang=105),
}

# ---------------- triển khai chiến sĩ (NPC): URFU 2017 + NIST TN 1661 + giả định ----------------
trien_khai = dict(
    urfu_rai_d77=[
        dict(cuon=3, dai_m=60, gioi_s=45, kha_s=50, dat_s=55, **kiem("urfu2017", 20, "на 3 рукава", "45", "50", "55")),
        dict(cuon=4, dai_m=80, gioi_s=70, kha_s=80, dat_s=90, **kiem("urfu2017", 20, "4 рукава", "70", "80", "90")),
        dict(cuon=5, dai_m=100, gioi_s=105, kha_s=120, dat_s=135, **kiem("urfu2017", 20, "5 рукавов", "105", "120", "135")),
        dict(cuon=6, dai_m=120, gioi_s=140, kha_s=160, dat_s=180, **kiem("urfu2017", 20, "6 рукавов", "140", "160", "180")),
        dict(cuon=7, dai_m=140, gioi_s=210, kha_s=235, dat_s=265, **kiem("urfu2017", 20, "7 рукавов", "210", "235", "265")),
    ],
    urfu_vuot_100m_chac_ba=dict(
        gioi_s=25, kha_s=28, dat_s=31,
        ten="Vượt chướng ngại vật 100 m có rải 2 cuộn vòi, nối chạc ba ở 75 m, lắp lăng về đích (1 người)",
        **kiem("urfu2017", 52, "100-метровой", "25", "28", "31"),
    ),
    nist_kip_tan_cong=dict(
        ten="NIST TN 1661: chênh lệch thời gian kéo đường vòi tấn công và phun nước theo quy mô kíp (2–5 người)",
        chenh_keo_voi_so_voi_2_s={"2": 0, "3": -57, "4": -87, "5": -122},
        nhanh_hon_phun_nuoc_pct={"2": 0, "3": 10, "4": 16, "5": 22},
        he_so_thoi_gian={"2": 1.00, "3": 0.90, "4": 0.84, "5": 0.78},
        he_so_6_nguoi=dict(gia_tri=0.75, gia_dinh=True, nguon=None, trang=None,
                           ghi_chu="Ngoại suy từ NIST TN 1661 (2–5 người) cho kíp 6 người (giả định)"),
        nguon_keo_voi=kiem("nist1661", 38, "57", "87", "122"),
        nguon_phun_nuoc=kiem("nist1661", 39, "10%", "16%", "22%"),
    ),
    tham_so=dict(
        kip_mac_dinh=dict(gia_tri=6, don_vi="người", gia_dinh=True, nguon=None, trang=None,
                          ghi_chu="Mặc định 6 người/xe (chỉ huy, lái xe, số 1–4), sửa được"),
        t_xuong_xe_s=dict(gia_tri=5, don_vi="s", gia_dinh=True, nguon=None, trang=None,
                          ghi_chu="Thời gian chiến sĩ mở cửa xuống xe sau khi xe dừng (giả định)"),
        t_lay_voi_s=dict(gia_tri=6, don_vi="s", gia_dinh=True, nguon=None, trang=None,
                         ghi_chu="Thời gian mở khoang lấy cuộn vòi, chạc ba hoặc lăng (giả định)"),
        t_noi_chac_ba_s=dict(gia_tri=12, don_vi="s", gia_dinh=True, nguon=None, trang=None,
                             ghi_chu="Thời gian đặt và nối chạc ba vào cuối đường chính (giả định)"),
        t_ra_lang_s=dict(gia_tri=6, don_vi="s", gia_dinh=True, nguon=None, trang=None,
                         ghi_chu="Thời gian lắp lăng vào đầu vòi và vào vị trí phun (giả định)"),
        t_cho_nuoc_s=dict(gia_tri=10, don_vi="s", gia_dinh=True, nguon=None, trang=None,
                          ghi_chu="Thời gian mở van bơm, nước điền đầy đường vòi tới lăng (giả định)"),
        v_di_bo_voi_ms=dict(gia_tri=2.5, don_vi="m/s", gia_dinh=True, nguon=None, trang=None,
                            ghi_chu="Tốc độ di chuyển bộ khi mang/rải vòi (giả định)"),
        he_so_voi_b51=dict(gia_tri=0.85, don_vi="", gia_dinh=True, nguon=None, trang=None,
                           ghi_chu="Vòi B51 nhẹ hơn vòi A77 (giả định so với định mức D77 URFU)"),
        he_so_voi_a66=dict(gia_tri=0.93, don_vi="", gia_dinh=True, nguon=None, trang=None,
                           ghi_chu="Vòi A66 nhẹ hơn vòi A77 (giả định so với định mức D77 URFU)"),
    ),
)

# ---------------- xe thang (Magirus M55L, đã kiểm ở vòng 5: bang_M2_vung_lam_viec_xe_thang.csv) ----------------
xe_thang_mau = dict(
    ma="magirus_m55l",
    ten="Magirus M55L (xe thang 55 m, 6 đốt)",
    chieu_cao_max_m=55.0,
    chieu_cao_san_gio_m=53.5,
    tai_gio_kg=300,
    so_nguoi_gio=3,
    tam_vuon_ngang_m=dict(gio_300kg=18.1, gio_200kg=19.1, gio_100kg=20.1, gio_rong=21.1, tua_dau=23.0),
    be_rong_chan_chong_m=5.2,
    ghi_chu="Biểu đồ vùng làm việc tr.11 (đã kiểm vòng 5: đường cong 1 = 18,1 m ở 300 kg/3 người; đường cong 6 = 23,0 m tựa đầu). Dùng vẽ vòng với tới xe thang.",
    nguon_cao=kiem("magirus_m55l", 10, "53,5M", "55M"),
    nguon_gio=kiem("magirus_m55l", 14, "300 Kg", "3 persons"),
    nguon_vung=kiem("magirus_m55l", 11, "LADDER WORKING DIAGRAM"),
)
# Kiểm danh mục loại thiết bị công khai trong catalogue Hiệp Hòa tr.3 (không có số lượng từng cuộn/xe)
kiem("hiephoa", 3, "VP66, VP51", "300 bar", "10.000 Lumens")

nguon_out = {k: dict(ten=v["ten"], url=v["url"], file=v["file"]) for k, v in NGUON.items()}
data = dict(phien_ban="2026-11-28", nguon=nguon_out, voi=voi, lang=lang, co_so=co_so, xe=xe, hang=hang, cong_thuc=cong_thuc,
            duong=dict(be_rong_uoc=be_rong_uoc, be_rong_lan=be_rong_lan, be_rong_kiet=be_rong_kiet),
            trien_khai=trien_khai, xe_thang=xe_thang_mau)

KET_QUA.mkdir(parents=True, exist_ok=True)
(KET_QUA / "du_lieu_kiem.txt").write_text("\n".join(loi) if loi else "Tất cả số đều thấy trên trang ghi.", encoding="utf-8")
if loi:
    print("LỖI: có số không thấy trên trang:\n" + "\n".join(loi))
    sys.exit(1)
(KET_QUA / "du_lieu_tham_khao.js").write_text("window.THONG_SO = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
print(f"OK: {len(voi)} vòi, {len(lang)} lăng, {len(co_so)} loại cơ sở, {len(xe)} xe, {len(hang)} hằng số -> du-lieu/ket-qua/du_lieu_tham_khao.js")
