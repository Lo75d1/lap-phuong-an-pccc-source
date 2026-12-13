// Module đọc polygon dấu chân nhà Google + Microsoft Open Buildings (VIDA PMTiles)
// Miễn phí, không cần API key, chạy trực tiếp trong trình duyệt (dùng cho vùng nông thôn VN khi OSM chưa vẽ nhà).
(function (g) {
  "use strict";
  g.AppModules = g.AppModules || {};

  const VIDA_URL = "https://data.source.coop/vida/google-microsoft-open-buildings/pmtiles/go_ms_building_footprints.pmtiles";
  let archive = null;

  function layArchive() {
    if (!archive && g.pmtiles && g.pmtiles.PMTiles) {
      archive = new g.pmtiles.PMTiles(VIDA_URL);
    }
    return archive;
  }

  function docVarint(buf, st) {
    let val = 0, shift = 0;
    while (st.i < buf.length) {
      const b = buf[st.i++];
      val += (b & 0x7f) * Math.pow(2, shift);
      if ((b & 0x80) === 0) return val;
      shift += 7;
      if (shift > 49) break;
    }
    return val;
  }

  function boQuaTruong(buf, st, wire) {
    if (wire === 0) docVarint(buf, st);
    else if (wire === 1) st.i += 8;
    else if (wire === 2) { const len = docVarint(buf, st); st.i += len; }
    else if (wire === 5) st.i += 4;
    else st.i = buf.length;
  }

  function zigzag(n) {
    return (n >>> 1) ^ -(n & 1);
  }

  function tileToLatLng(tx, ty, z, x, y, extent) {
    const scale = Math.pow(2, z);
    const lng = ((x + tx / extent) / scale) * 360 - 180;
    const n = Math.PI - (2 * Math.PI * (y + ty / extent)) / scale;
    const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    return [lat, lng];
  }

  function giaiMaFeaturePolygon(buf, start, end) {
    const st = { i: start };
    let geomType = 0, geomStart = -1, geomEnd = -1;
    while (st.i < end) {
      const tag = docVarint(buf, st);
      const field = tag >>> 3, wire = tag & 7;
      if (field === 3 && wire === 0) geomType = docVarint(buf, st);
      else if (field === 4 && wire === 2) {
        const len = docVarint(buf, st);
        geomStart = st.i; geomEnd = st.i + len; st.i = geomEnd;
      } else boQuaTruong(buf, st, wire);
    }
    if (geomType !== 3 || geomStart < 0) return null;

    const gst = { i: geomStart };
    const rings = [];
    let ring = null, cx = 0, cy = 0;
    while (gst.i < geomEnd) {
      const cmdInt = docVarint(buf, gst);
      const cmd = cmdInt & 0x7, count = cmdInt >>> 3;
      if (cmd === 1) {
        if (ring && ring.length >= 3) rings.push(ring);
        ring = [];
        for (let k = 0; k < count; k++) {
          cx += zigzag(docVarint(buf, gst));
          cy += zigzag(docVarint(buf, gst));
          ring.push([cx, cy]);
        }
      } else if (cmd === 2) {
        if (!ring) ring = [];
        for (let k = 0; k < count; k++) {
          cx += zigzag(docVarint(buf, gst));
          cy += zigzag(docVarint(buf, gst));
          ring.push([cx, cy]);
        }
      } else if (cmd === 7) {
        if (ring && ring.length >= 3) rings.push(ring);
        ring = null;
      } else break;
    }
    if (ring && ring.length >= 3) rings.push(ring);
    // Chỉ giữ vòng ngoài (diện tích có dấu > 0 trong hệ tọa độ MVT Y-xuống)
    return rings.filter(r => {
      let area = 0;
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        area += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]);
      }
      return area < 0; // Trong MVT, vòng ngoài đi theo chiều kim đồng hồ -> (x_j+x_i)*(y_j-y_i) < 0
    });
  }

  function giaiMaMvtPolygons(arrayBuf, z, x, y, bbox) {
    const buf = new Uint8Array(arrayBuf);
    const st = { i: 0 };
    const [s, w, n, e] = bbox;
    const out = [];
    while (st.i < buf.length) {
      const tag = docVarint(buf, st);
      const field = tag >>> 3, wire = tag & 7;
      if (field === 3 && wire === 2) {
        const len = docVarint(buf, st);
        const lEnd = st.i + len;
        const lst = { i: st.i };
        let extent = 4096;
        const featRanges = [];
        while (lst.i < lEnd) {
          const lt = docVarint(buf, lst);
          const lf = lt >>> 3, lw = lt & 7;
          if (lf === 2 && lw === 2) {
            const flen = docVarint(buf, lst);
            featRanges.push([lst.i, lst.i + flen]);
            lst.i += flen;
          } else if (lf === 5 && lw === 0) {
            extent = docVarint(buf, lst) || 4096;
          } else boQuaTruong(buf, lst, lw);
        }
        for (let f = 0; f < featRanges.length; f++) {
          const rings = giaiMaFeaturePolygon(buf, featRanges[f][0], featRanges[f][1]);
          if (!rings || !rings.length) continue;
          for (let r = 0; r < rings.length; r++) {
            const pts = rings[r].map(p => tileToLatLng(p[0], p[1], z, x, y, extent));
            if (pts.length < 3) continue;
            // Kiểm tra nhanh polygon có chạm bbox hay không
            let inside = false;
            for (let k = 0; k < pts.length; k++) {
              const la = pts[k][0], lo = pts[k][1];
              if (la >= s && la <= n && lo >= w && lo <= e) { inside = true; break; }
            }
            if (inside) {
              out.push(pts);
              if (out.length >= 1200) return out;
            }
          }
        }
        st.i = lEnd;
      } else boQuaTruong(buf, st, wire);
    }
    return out;
  }

  function lngLatToTile(lng, lat, z) {
    const scale = Math.pow(2, z);
    const x = Math.floor(((lng + 180) / 360) * scale);
    const rad = lat * Math.PI / 180;
    const y = Math.floor((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 * scale);
    return [x, y];
  }

  async function layNhaOpenBuildings(bbox) {
    try {
      const pm = layArchive();
      if (!pm || !bbox || bbox.length < 4) return [];
      const [s, w, n, e] = bbox;
      const z = 14; // zoom 14 phủ ~2,4 km / tile -> hầu hết vùng cắt chỉ cần 1–2 tile là đủ
      const [x0, y0] = lngLatToTile(w, n, z);
      const [x1, y1] = lngLatToTile(e, s, z);
      const tiles = [];
      for (let tx = x0; tx <= x1; tx++) {
        for (let ty = y0; ty <= y1; ty++) {
          if (tiles.length < 6) tiles.push([tx, ty]);
        }
      }
      const res = await Promise.race([
        Promise.all(tiles.map(async ([tx, ty]) => {
          const resp = await pm.getZxy(z, tx, ty);
          if (!resp || !resp.data) return [];
          return giaiMaMvtPolygons(resp.data, z, tx, ty, bbox);
        })),
        new Promise(r => setTimeout(() => r([]), 10000))
      ]);
      const gop = [];
      for (let i = 0; i < res.length; i++) {
        for (let j = 0; j < res[i].length; j++) {
          gop.push(res[i][j]);
          if (gop.length >= 1200) return gop;
        }
      }
      return gop;
    } catch (err) {
      return [];
    }
  }

  g.AppModules.layNhaOpenBuildings = layNhaOpenBuildings;
})(typeof window !== "undefined" ? window : globalThis);
