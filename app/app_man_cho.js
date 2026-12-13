// 0426w: Tách script màn chờ từ index.html ra file riêng để bật CSP script-src 'self' (chặn 100% inline script XSS)
(() => {
  const man = document.getElementById("man-cho");
  const bia = document.getElementById("mc-bia");
  if (!man || !bia) return;
  const nhanEl = document.getElementById("mc-nhan-dv");
  if (nhanEl && window.NHAN_DON_VI?.donVi) nhanEl.textContent = window.NHAN_DON_VI.donVi;
  const tenBia = ["bia_01_hien_truong", "bia_02_suong_nuoc", "bia_03_doi_hinh", "bia_04_xuat_phat"];
  const mau = Number(new URLSearchParams(location.search).get("bia"));
  if (Number.isInteger(mau) && mau >= 1 && mau <= tenBia.length && mau !== 3) {
    man.dataset.bia = String(mau);
    bia.alt = "Lập phương án chữa cháy và CNCH";
    bia.src = "hinh/man_cho/" + tenBia[mau - 1] + ".webp?v=0426w";
  }
  const cucDai = 4000;
  const batDau = performance.now();
  const kiem = setInterval(() => {
    const map = window.__app?.map;
    const el = map?.getContainer();
    if (performance.now() - batDau >= 600 && el?.querySelector(".leaflet-tile-loaded")
        && !el.querySelector("img.leaflet-tile:not(.leaflet-tile-loaded)")) tat(true);
  }, 100);
  const hetGio = setTimeout(() => tat(false), cucDai);
  function tat(chuyenCanh) {
    clearInterval(kiem);
    clearTimeout(hetGio);
    if (!chuyenCanh) return man.remove();
    man.classList.add("tat");
    setTimeout(() => man.remove(), 180);
  }
})();
