// Module Trợ lý PCCC & Cổng MCP (Model Context Protocol) — tách hoàn toàn khỏi app.js
// Gồm 3 tab:
//   1. Trợ lý PCCC (Offline): thực thi lệnh tiếng Việt trực tiếp trên bản đồ & phân tích phương án (0 cần mạng).
//   2. Cổng MCP: kết nối 2 chiều với MCP Server (mcp/pccc_mcp_server.js) qua cầu nối nội bộ 127.0.0.1:8789
//      để Claude Desktop / Claude Code / Codex / Antigravity đọc và chỉnh sửa trực tiếp bản đồ PCCC theo thời gian thực.
//   3. Dán JSON thủ công: dự phòng khi muốn dán lệnh JSON trực tiếp.
(function (global) {
  global.AppModules = global.AppModules || {};

  const KHOA_CFG = "pccc_ai_cfg_v1";
  const MCP_PORT_MAC_DINH = 8789;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  function layDuongDanMcpHienTai() {
    if (global.__TAURI__) {
      return "<THU_MUC_CAI_APP>\\mcp\\pccc_mcp_server.js";
    }
    return "<DUONG_DAN_THU_MUC_APP>\\mcp\\pccc_mcp_server.js";
  }

  global.AppModules.taoTroLyAI = function taoTroLyAI(ctx) {
    let modal = null;
    let tab = "chat"; // "chat" | "mcp" | "sua_ho"
    let cfg = { mcp_bat: false, mcp_port: MCP_PORT_MAC_DINH };
    let mcpTrangThai = "tat"; // "tat" | "cho" | "noi"
    let mcpTimer = null;
    let mcpDangPoll = false;

    try {
      const raw = global.localStorage && global.localStorage.getItem(KHOA_CFG);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.mcp_bat === "boolean") cfg.mcp_bat = parsed.mcp_bat;
        if (parsed.mcp_port) cfg.mcp_port = Number(parsed.mcp_port) || MCP_PORT_MAC_DINH;
      }
    } catch {}

    const lichSu = [
      {
        vai: "ai",
        text: "Chào bạn! Bạn có thể gõ nhanh lệnh tiếng Việt ngay tại đây để tự sửa trên bản đồ (VD: 'bật SCBA xe 1', 'đổi đội hình xe 1 sang 1 lăng A', 'xe 1 tới phút 1', 'thêm trụ nước').\nHoặc mở tab 'Cổng MCP' để nối thẳng với Claude / Codex / Antigravity qua chuẩn MCP!"
      }
    ];

    function luuCfg() {
      try { if (global.localStorage) global.localStorage.setItem(KHOA_CFG, JSON.stringify(cfg)); } catch {}
    }

    function tomTatPhuongAn() {
      const S = ctx.S || {};
      const KQ = ctx.KQ || {};
      const mp = KQ.mp || null;
      const soDam = (S.chay ? 1 : 0) + (S.chay_them ? S.chay_them.length : 0);
      const soVung = (S.chay_vung || []).length;
      const soBang = (S.duong_bang || []).length;
      const soXe = (S.xe || []).length;
      const soTBXe = (S.thiet_bi || []).filter(t => t.nhom === "xe").length;
      const soNN = (S.cuu_nan || []).length;
      const soTru = (S.thiet_bi || []).filter(t => t.ma === "tru_nuoc").length;
      const soScba = (S.xe || []).filter(x => x.dung_scba).length;
      const tongQ = (KQ.tuyen || []).reduce((a, t) => a + (+t.Q || 0), 0);
      const tKC = mp && mp.tKC != null ? mp.tKC.toFixed(1) + " phút" : "Chưa đủ nước khống chế";
      const hetNuoc = mp && mp.hetNuoc ? Object.keys(mp.hetNuoc).length : 0;
      return {
        ten: S.ten_pa || "Chưa đặt tên",
        soDam, soVung, soBang, soXe, soTBXe, soNN, soTru, soScba,
        tongQ: Math.round(tongQ * 10) / 10,
        tKC, hetNuoc,
        text: [
          `Tên phương án: ${S.ten_pa || "Chưa đặt tên"}`,
          `- Đám cháy điểm: ${soDam} | Cháy vùng/rừng: ${soVung} | Dải ngăn cháy: ${soBang}`,
          `- Nạn nhân cần cứu: ${soNN} | Trụ nước: ${soTru}`,
          `- Xe chữa cháy: ${soXe} (đang bật mặt nạ SCBA: ${soScba} xe) | Xe chuyên dụng/xuồng: ${soTBXe}`,
          `- Tổng lưu lượng lăng phun: ${Math.round(tongQ * 10) / 10} L/s`,
          `- Mốc khống chế: ${tKC} | Số xe hết nước: ${hetNuoc}`
        ].join("\n")
      };
    }

    function layGoiDuLieuMcp() {
      const S = ctx.S || {};
      const tt = tomTatPhuongAn();
      const xe = (S.xe || []).map((x, i) => ({
        so: i + 1,
        id: x.id,
        mau: x.mau,
        lat: +(+x.lat).toFixed(6),
        lng: +(+x.lng).toFixed(6),
        t_den: x.t_den,
        doi_hinh: x.doi_hinh || x.bay_dh || "2b",
        dung_scba: !!x.dung_scba,
        nguon: x.nguon || "tec",
        kip: x.kip || 6
      }));
      const chay = S.chay ? {
        lat: +(+S.chay.lat).toFixed(6),
        lng: +(+S.chay.lng).toFixed(6),
        co_so: S.chay.co_so || "",
        loai: S.chay.loai || S.chay.loai_chay || "chat_ran"
      } : null;
      const tru = (S.thiet_bi || []).filter(t => t.ma === "tru_nuoc").map((t, i) => ({ so: i + 1, lat: +(+t.lat).toFixed(6), lng: +(+t.lng).toFixed(6) }));
      const cuu_nan = (S.cuu_nan || []).map((n, i) => ({
        so: i + 1, lat: +(+n.lat).toFixed(6), lng: +(+n.lng).toFixed(6),
        duoi_nuoc: !!n.duoi_nuoc, trang_thai: n.trang_thai || n.tinh_trang || ""
      }));
      return {
        tom_tat: tt,
        du_lieu: { ten_pa: S.ten_pa || "", chay, xe, tru, cuu_nan }
      };
    }

    function capNhatHuyHieuMcp() {
      if (!modal || modal.hidden) return;
      const el = modal.querySelector("#mcp-status-pill");
      if (!el) return;
      if (mcpTrangThai === "noi") {
        el.textContent = `● Đã nối MCP (127.0.0.1:${cfg.mcp_port})`;
        el.style.color = "#047857";
      } else if (mcpTrangThai === "cho") {
        el.textContent = `● Đang chờ MCP Server (127.0.0.1:${cfg.mcp_port})…`;
        el.style.color = "#b45309";
      } else {
        el.textContent = "○ Cầu nối MCP đang tắt";
        el.style.color = "#64748b";
      }
    }

    async function dongBoMcpMotNhip() {
      if (!cfg.mcp_bat || mcpDangPoll) return;
      mcpDangPoll = true;
      const base = `http://127.0.0.1:${cfg.mcp_port || MCP_PORT_MAC_DINH}`;
      try {
        const res = await fetch(base + "/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(layGoiDuLieuMcp())
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();
        if (mcpTrangThai !== "noi") {
          mcpTrangThai = "noi";
          capNhatHuyHieuMcp();
        }
        const cmds = Array.isArray(data && data.commands) ? data.commands : [];
        for (const c of cmds) {
          const kq = typeof ctx.apDungLenhAI === "function"
            ? ctx.apDungLenhAI({ lenh: c.lenh })
            : { ok: false, thong_bao: "Cổng apDungLenhAI chưa sẵn sàng." };
          if (kq && kq.ok && ctx.nhac) ctx.nhac(`MCP: ${kq.thong_bao}`, 3800);
          lichSu.push({ vai: "ai", text: `[MCP thực thi]: ${kq.thong_bao}` });
          const snap = layGoiDuLieuMcp();
          await fetch(base + "/ack", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: c.id,
              ok: !!kq.ok,
              thong_bao: kq.thong_bao,
              tom_tat: snap.tom_tat,
              du_lieu: snap.du_lieu
            })
          }).catch(() => {});
          if (modal && !modal.hidden && tab === "chat") veNoiDung();
        }
      } catch {
        if (mcpTrangThai !== "cho") {
          mcpTrangThai = "cho";
          capNhatHuyHieuMcp();
        }
      } finally {
        mcpDangPoll = false;
      }
    }

    function capNhatVongLapMcp() {
      if (mcpTimer) { clearInterval(mcpTimer); mcpTimer = null; }
      if (!cfg.mcp_bat) {
        mcpTrangThai = "tat";
        capNhatHuyHieuMcp();
        return;
      }
      mcpTrangThai = "cho";
      capNhatHuyHieuMcp();
      dongBoMcpMotNhip();
      mcpTimer = setInterval(dongBoMcpMotNhip, 1200);
    }

    // Nếu người dùng đã bật MCP từ trước, tự khởi động cầu nối
    if (cfg.mcp_bat) capNhatVongLapMcp();

    // Thực thi lệnh tiếng Việt tự nhiên trực tiếp dưới nền (không cần mạng / MCP)
    function thuThucThiOffline(cauHoi) {
      const q = String(cauHoi || "").trim();
      const ql = q.toLowerCase();
      const S = ctx.S || {};
      const lenh = [];

      const mTen = q.match(/(?:đổi tên|đặt tên)(?:\s+phương án)?(?:\s+thành|\s+là|:)?\s+["“]?([^"”\n]{2,60})["”]?/i);
      if (mTen && mTen[1]) lenh.push({ loai: "doi_ten", ten: mTen[1].trim() });

      const mSoXe = ql.match(/xe\s*(\d+)/);
      const soXe = mSoXe ? +mSoXe[1] : 1;

      if (/scba|mặt nạ|bình thở/.test(ql) && /(bật|đeo|mang|dùng|thêm|có|tắt|bỏ|không đeo)/.test(ql)) {
        const tat = /(tắt|bỏ|không đeo|ko đeo)/.test(ql);
        lenh.push({ loai: "sua_xe", so: soXe, dung_scba: !tat });
      }

      if (/đội hình|lăng|phun bọt/.test(ql) && /(đổi|chuyển|dùng|chọn|sang|thành)/.test(ql)) {
        let dh = null;
        if (/2\s*lăng\s*b|ba chạc|chạc ba/.test(ql)) dh = "2b";
        else if (/1\s*lăng\s*a/.test(ql)) dh = "1a";
        else if (/1\s*lăng\s*b/.test(ql)) dh = "1b";
        else if (/2\s*lăng\s*a/.test(ql)) dh = "2a";
        else if (/lăng giá/.test(ql)) dh = "lang_gia_xe";
        else if (/bọt/.test(ql)) dh = "bot";
        if (dh) lenh.push({ loai: "sua_xe", so: soXe, doi_hinh: dh });
      }

      const mDen = ql.match(/(?:tới|đến)\s*(?:phút)?\s*(\d+(?:[.,]\d+)?)/);
      if (mDen && /xe/.test(ql)) {
        lenh.push({ loai: "sua_xe", so: soXe, t_den: parseFloat(mDen[1].replace(",", ".")) });
      }

      const mTK = ql.match(/triển khai\s*(?:mất|trong)?\s*(\d+(?:[.,]\d+)?)\s*(?:phút|p|')?/);
      if (mTK) {
        lenh.push({ loai: "sua_tuyen", so_xe: soXe, t_trien_khai: parseFloat(mTK[1].replace(",", ".")) });
      }

      const goc = (S.xe && S.xe[0]) ? [S.xe[0].lat, S.xe[0].lng] : (S.chay ? [S.chay.lat, S.chay.lng] : (S.ban_do && S.ban_do.tam ? S.ban_do.tam : [16.4637, 107.5909]));
      if (/thêm\s+trụ\s*nước|đặt\s+trụ\s*nước/.test(ql)) {
        lenh.push({ loai: "them_tru", lat: goc[0] + 0.00012, lng: goc[1] - 0.00012 });
      }
      if (/thêm\s+nạn\s*nhân|đặt\s+nạn\s*nhân/.test(ql)) {
        const ref = S.chay ? [S.chay.lat, S.chay.lng] : goc;
        lenh.push({ loai: "them_nan_nhan", lat: ref[0] + 0.0001, lng: ref[1] - 0.00008, duoi_nuoc: /đuối|dưới nước/.test(ql) });
      }
      const xeKhac = ql.match(/thêm\s+(?:1\s+)?xe\s+(chở nước|chở quân|bồn|thang|cứu nạn|cnch|cứu thương|115|chỉ huy|cẩu|chiếu sáng|csgt)/);
      if (xeKhac) return { ok: false, loi: `Lệnh gõ chỉ thêm được xe chữa cháy có téc. Xe ${xeKhac[1]} hãy kéo thả từ mục LL chiến đấu.` };
      if (/thêm\s+(?:1\s+)?xe\s*(?:chữa cháy|cc)?/.test(ql)) {
        lenh.push({ loai: "them_xe", mau: "hh_isuzu_fvr_5", lat: goc[0] - 0.00014, lng: goc[1] - 0.00018, t_den: 1.5, doi_hinh: "2b", dung_scba: false });
      }

      if (mSoXe && lenh.some(l => l.loai === "sua_xe" || l.loai === "sua_tuyen") && !(S.xe && S.xe[soXe - 1])) {
        return { ok: false, loi: `Không có xe ${soXe} — phương án đang có ${(S.xe || []).length} xe.` };
      }
      if (!lenh.length || typeof ctx.apDungLenhAI !== "function") return null;
      return ctx.apDungLenhAI({ lenh });
    }

    function traLoiOffline(cauHoi) {
      const kqThucThi = thuThucThiOffline(cauHoi);
      if (kqThucThi && kqThucThi.loi) return `⚠️ ${kqThucThi.loi}`;
      if (kqThucThi && kqThucThi.ok) {
        return `✅ ${kqThucThi.thong_bao}\n\nBản đồ và thông số diễn biến đã được cập nhật ngay dưới nền.`;
      }
      const q = String(cauHoi || "").toLowerCase();
      const tt = tomTatPhuongAn();
      if (/phân tích|hiện tại|tổng quan|tóm tắt/.test(q)) {
        const canhBao = [];
        if (!tt.soDam && !tt.soVung && !tt.soNN) canhBao.push("• Chưa có đám cháy hoặc nạn nhân nào — hãy kéo thả từ mục Hiện trường.");
        if ((tt.soDam || tt.soVung) && !tt.soXe) canhBao.push("• Chưa có xe chữa cháy — sang mục LL chiến đấu để kéo thả xe lên đường.");
        if (tt.hetNuoc > 0) canhBao.push(`• Có ${tt.hetNuoc} xe bị hết nước trước khi khống chế — nên bổ sung Trụ nước, ao/hồ hoặc Xe chở nước tiếp nước.`);
        if (tt.soVung > 0 && tt.soBang === 0) canhBao.push("• Đang có Cháy vùng/rừng nhưng chưa vẽ Dải ngăn cháy — nên thêm dải ngăn cháy ở mục Hạ tầng.");
        if (tt.soXe > 0 && tt.soScba === 0 && tt.soDam > 0) canhBao.push("• Nếu cháy trong nhà kín nhiều khói, bạn có thể gõ 'bật SCBA xe 1' hoặc chọn trên thẻ xe.");
        return `📊 PHÂN TÍCH PHƯƠNG ÁN HIỆN TẠI:\n${tt.text}\n\n${canhBao.length ? "⚠️ Gợi ý cải thiện:\n" + canhBao.join("\n") : "✅ Bố trí cơ bản đã đầy đủ, bạn có thể bấm Bắt đầu để chạy diễn tập hoặc bấm Xuất để xuất Sơ đồ / Video."}`;
      }
      if (/đội hình|lăng|vòi|chạc ba/.test(q)) {
        return "🚒 GỢI Ý ĐỘI HÌNH CHỮA CHÁY CHUẨN:\n• Cháy nhà dân/cơ sở quy mô nhỏ–vừa: Đội hình 2 lăng B (chạc ba) — cân bằng tốc độ triển khai (~45–55 s) và lưu lượng (~7,4 L/s).\n• Cháy kho/nhà xưởng lớn: Đội hình 1–2 lăng A (N19) hoặc lăng giá nóc xe kết hợp xe chở nước tiếp nước.\n• Cháy tầng cao: Bổ sung Xe thang vươn cần phun trên cao + 1 xe chữa cháy cấp nước vòi A sang xe thang.\n• Cháy xăng dầu: Đổi chất cháy sang Xăng dầu và dùng lăng phun bọt.";
      }
      if (/công thức|thủy lực|lưu lượng|tổn thất|pc08|nghị định/.test(q)) {
        return "📐 CÔNG THỨC & QUY CHUẨN CHÍNH:\n• Tổn thất vòi: h = n · S · Q² (MCHS 2002 tr.93)\n• Số cuộn vòi: n = 1,2 · L / 20 làm tròn lên\n• Lưu lượng cần: Q_cần = S_t · I (Ivanovo tr.22)\n• Sơ đồ bố trí lực lượng, phương tiện chữa cháy: ký hiệu theo Nghị định 105/2025/NĐ-CP (Phụ lục VIII, Mẫu PC08).";
      }
      return `Mình đã đọc phương án hiện tại (${tt.soDam} đám cháy, ${tt.soXe} xe CC, tổng lưu lượng ${tt.tongQ} L/s, khống chế: ${tt.tKC}).\nĐể dùng Claude / Codex đọc và chỉnh sửa tự do trực tiếp trên bản đồ, bạn mở tab 'Cổng MCP' để lấy cấu hình MCP nhé!`;
    }

    function guiTin(noiDung) {
      const txt = String(noiDung || "").trim();
      if (!txt) return;
      lichSu.push({ vai: "user", text: txt });
      lichSu.push({ vai: "ai", text: traLoiOffline(txt) });
      veNoiDung();
      if (modal && !modal.hidden && tab === "chat") {
        const inp = modal.querySelector("#ai-in");
        if (inp) inp.focus();
      }
    }

    function tachJsonTuVanBan(raw) {
      const s = String(raw || "").trim();
      if (!s) return null;
      const m = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
      const cand = m ? m[1].trim() : s;
      try { return JSON.parse(cand); } catch {}
      const i0 = cand.indexOf("{"), i1 = cand.lastIndexOf("}");
      if (i0 >= 0 && i1 > i0) {
        try { return JSON.parse(cand.slice(i0, i1 + 1)); } catch {}
      }
      return null;
    }

    function apDungJsonTuAI(rawText) {
      const obj = tachJsonTuVanBan(rawText);
      if (!obj || typeof obj !== "object") {
        return { ok: false, thong_bao: "Không tìm thấy khối JSON hợp lệ trong nội dung bạn dán." };
      }
      if (typeof ctx.apDungLenhAI === "function") return ctx.apDungLenhAI(obj);
      return { ok: false, thong_bao: "Cổng chỉnh sửa chưa sẵn sàng." };
    }

    function taoCauHinhClaudeJson() {
      const p = layDuongDanMcpHienTai();
      const entry = { command: "node", args: [p] };
      if (cfg.mcp_port !== MCP_PORT_MAC_DINH) entry.env = { PCCC_MCP_PORT: String(cfg.mcp_port) };
      return JSON.stringify({ mcpServers: { "pccc-lap-phuong-an": entry } }, null, 2);
    }

    function taoCauHinhCodexToml() {
      const p = layDuongDanMcpHienTai().replace(/\\/g, "\\\\");
      let out = `[mcp_servers.pccc-lap-phuong-an]\ncommand = "node"\nargs = ["${p}"]`;
      if (cfg.mcp_port !== MCP_PORT_MAC_DINH) out += `\nenv = { PCCC_MCP_PORT = "${cfg.mcp_port}" }`;
      return out;
    }

    function damBaoModal() {
      if (modal) return modal;
      modal = document.createElement("div");
      modal.id = "ai-modal";
      modal.hidden = true;
      modal.innerHTML = `
        <div class="ai-hop" role="dialog" aria-modal="true" aria-label="Trợ lý PCCC & Cổng MCP">
          <div class="ai-dau">
            <div class="hd-mode-sw">
              <button type="button" class="hd-sw-btn" data-atab="chat">Trợ lý PCCC</button>
              <button type="button" class="hd-sw-btn" data-atab="mcp">Cổng MCP</button>
              <button type="button" class="hd-sw-btn" data-atab="sua_ho">Dán JSON</button>
            </div>
            <button type="button" class="ai-dong" id="ai-dong" title="Đóng">✕</button>
          </div>
          <div class="ai-body" id="ai-body"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener("click", e => { if (e.target === modal) dong(); });
      modal.querySelector(".ai-hop").addEventListener("click", e => e.stopPropagation());
      modal.querySelector("#ai-dong").onclick = dong;
      document.addEventListener("keydown", e => {
        if (e.key === "Escape" && modal && !modal.hidden) { e.stopPropagation(); dong(); }
      });
      modal.querySelectorAll("[data-atab]").forEach(b => {
        b.onclick = () => { tab = b.dataset.atab; veNoiDung(); };
      });
      return modal;
    }

    function veNoiDung() {
      const m = damBaoModal();
      m.querySelectorAll("[data-atab]").forEach(b => b.classList.toggle("chon", b.dataset.atab === tab));
      const body = m.querySelector("#ai-body");

      if (tab === "mcp") {
        const jsonClaude = taoCauHinhClaudeJson();
        const tomlCodex = taoCauHinhCodexToml();
        body.innerHTML = `
          <div class="ai-cong">
            <div class="ai-hd-box">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <b>Cầu nối MCP cho Claude / Codex / Antigravity</b>
                <span id="mcp-status-pill" style="font-size:12px;font-weight:700;"></span>
              </div>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0 8px;">
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:600;">
                  <input type="checkbox" id="mcp-bat" ${cfg.mcp_bat ? "checked" : ""}>
                  Bật cầu nối MCP thời gian thực
                </label>
                <label style="display:flex;align-items:center;gap:4px;font-size:12px;color:#475569;">
                  Cổng:
                  <input type="number" id="mcp-port" min="1024" max="65535" value="${esc(cfg.mcp_port)}" style="width:72px;padding:3px 6px;border:1px solid #cbd5e1;border-radius:6px;font:12px Consolas,monospace;">
                </label>
              </div>
              <ol>
                <li><b>Cài tự động 1 bấm (khuyên dùng):</b> Vào thư mục <code>mcp\</code> cạnh ứng dụng, chuột phải tệp <b><code>cai-mcp.ps1</code></b> → chọn <b>Run with PowerShell</b>. Tệp sẽ tự tìm đúng đường dẫn trên máy, cấu hình cho Claude Desktop / Claude Code / Codex và sao lưu file cũ thành <code>*.truoc-pccc.bak</code>.</li>
                <li>Tích bật <b>Cầu nối MCP thời gian thực</b> ở trên (thấy chấm xanh <i>Đã nối MCP</i> là sẵn sàng).</li>
                <li>Nhắn thẳng bên Claude / Codex (VD: <i>"Đọc phương án PCCC đang mở, bật SCBA cho Xe 1 và thêm 1 trụ nước"</i>). Xem chi tiết &amp; bảng gỡ rối tại <code>HUONG-DAN-NOI-AI.md</code>.</li>
              </ol>
            </div>
            <div class="ai-f">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <label>Cấu hình chép tay cho Claude Desktop / Claude Code (JSON — sửa lại đường dẫn cho đúng máy):</label>
                <button type="button" class="cd-nut" id="mcp-copy-claude">Chép JSON</button>
              </div>
              <textarea readonly rows="7" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:7px;font:11.5px/1.4 Consolas,monospace;background:#f8fafc;box-sizing:border-box;">${esc(jsonClaude)}</textarea>
            </div>
            <div class="ai-f">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <label>Cấu hình chép tay cho OpenAI Codex (~/.codex/config.toml — sửa lại đường dẫn cho đúng máy):</label>
                <button type="button" class="cd-nut" id="mcp-copy-codex">Chép TOML</button>
              </div>
              <textarea readonly rows="3" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:7px;font:11.5px/1.4 Consolas,monospace;background:#f8fafc;box-sizing:border-box;">${esc(tomlCodex)}</textarea>
            </div>
          </div>
        `;
        capNhatHuyHieuMcp();
        body.querySelector("#mcp-bat").onchange = e => {
          cfg.mcp_bat = !!e.target.checked;
          luuCfg();
          capNhatVongLapMcp();
          if (ctx.nhac) ctx.nhac(cfg.mcp_bat ? "Đã bật cầu nối MCP (127.0.0.1:" + cfg.mcp_port + ")." : "Đã tắt cầu nối MCP.", 2800);
        };
        body.querySelector("#mcp-port").onchange = e => {
          const p = Math.max(1024, Math.min(65535, Math.round(+e.target.value || MCP_PORT_MAC_DINH)));
          cfg.mcp_port = p;
          e.target.value = p;
          luuCfg();
          capNhatVongLapMcp();
        };
        body.querySelector("#mcp-copy-claude").onclick = async () => {
          try { await navigator.clipboard.writeText(jsonClaude); if (ctx.nhac) ctx.nhac("Đã chép cấu hình MCP cho Claude!", 2800); } catch {}
        };
        body.querySelector("#mcp-copy-codex").onclick = async () => {
          try { await navigator.clipboard.writeText(tomlCodex); if (ctx.nhac) ctx.nhac("Đã chép cấu hình MCP cho Codex!", 2800); } catch {}
        };
        return;
      }

      if (tab === "sua_ho") {
        body.innerHTML = `
          <div class="ai-cong">
            <div class="ai-f">
              <label for="ai-json-in">Dán khối lệnh JSON (dự phòng khi không dùng MCP):</label>
              <textarea id="ai-json-in" rows="7" style="width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:7px;font:12px/1.45 Consolas,monospace;box-sizing:border-box;resize:vertical;" placeholder='VD: {"lenh":[{"loai":"sua_xe","so":1,"dung_scba":true,"doi_hinh":"1a"}]}'></textarea>
            </div>
            <div id="ai-kq-ap" style="font-size:12px;color:#065f46;min-height:18px;"></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;">
              <button type="button" class="cd-nut" id="ai-chep-mau">📋 Chép mẫu lệnh cho AI</button>
              <button type="button" class="cd-nut pri" id="ai-ap-dung">✓ Áp dụng lên bản đồ</button>
            </div>
          </div>
        `;
        // 0426j (Claude): chép tóm tắt phương án + luật viết lệnh để dán sang ChatGPT / Claude / Gemini (xem HUONG-DAN-NOI-AI.md, cách 2)
        body.querySelector("#ai-chep-mau").onclick = async () => {
          const goi = layGoiDuLieuMcp();
          const mau = [
            "Bạn là trợ lý lập phương án chữa cháy. Dưới đây là phương án đang mở (JSON).",
            "Hãy trả lời ngắn bằng tiếng Việt, rồi đưa MỘT khối ```json``` dạng {\"lenh\": [...]} để app tự sửa.",
            "Các lệnh được phép (chỉ dùng đúng tên trường này):",
            '- {"loai":"doi_ten","ten":"..."}',
            '- {"loai":"sua_xe","so":1,"t_den":1.5,"dung_scba":true,"nguon":"tec|tru|ao_ho","kip":6,"doi_hinh":"1b|2b|1a|..."}',
            '- {"loai":"them_xe","lat":..,"lng":..,"huong":0,"t_den":1,"nguon":"tec","kip":6}',
            '- {"loai":"them_tru","lat":..,"lng":..}',
            '- {"loai":"them_nan_nhan","lat":..,"lng":..,"duoi_nuoc":false}',
            '- {"loai":"sua_tuyen","so_xe":1,"t_trien_khai":0.8,"nhanh":2}',
            "Tọa độ phải nằm gần các món đã có. Không bịa số liệu kỹ thuật.",
            "",
            "PHƯƠNG ÁN:",
            JSON.stringify(goi, null, 1)
          ].join("\n");
          const out = body.querySelector("#ai-kq-ap");
          try { await navigator.clipboard.writeText(mau); out.style.color = "#047857"; out.textContent = "Đã chép. Dán sang ChatGPT / Claude / Gemini, hỏi điều muốn sửa, rồi dán câu trả lời vào ô trên."; }
          catch { out.style.color = "#b91c1c"; out.textContent = "Không chép được vào bộ nhớ tạm."; }
        };
        body.querySelector("#ai-ap-dung").onclick = () => {
          const val = body.querySelector("#ai-json-in").value;
          const kq = apDungJsonTuAI(val);
          const out = body.querySelector("#ai-kq-ap");
          out.style.color = kq.ok ? "#047857" : "#b91c1c";
          out.textContent = kq.thong_bao;
          if (kq.ok && ctx.nhac) ctx.nhac(kq.thong_bao, 4000);
        };
        return;
      }

      body.innerHTML = `
        <div class="ai-chips">
          <button type="button" data-q="Phân tích phương án hiện tại">Phân tích phương án</button>
          <button type="button" data-q="Bật mặt nạ SCBA cho xe 1">Tự bật SCBA Xe 1</button>
          <button type="button" data-q="Thêm trụ nước gần xe">Tự thêm trụ nước</button>
          <button type="button" data-q="Đổi đội hình xe 1 sang 1 lăng A">Đổi Xe 1 → 1 lăng A</button>
        </div>
        <div class="ai-chat-log" id="ai-log">
          ${lichSu.map(t => `<div class="ai-msg ${t.vai}">${esc(t.text).replace(/\n/g, "<br>")}</div>`).join("")}
        </div>
        <form class="ai-form" id="ai-form">
          <input id="ai-in" autocomplete="off" placeholder="Gõ lệnh tiếng Việt (VD: bật SCBA xe 1, thêm trụ nước, phân tích phương án)...">
          <button type="submit" class="cd-nut pri">Gửi</button>
        </form>
      `;
      const log = body.querySelector("#ai-log");
      if (log) log.scrollTop = log.scrollHeight;
      body.querySelectorAll("[data-q]").forEach(b => { b.onclick = () => guiTin(b.dataset.q); });
      body.querySelector("#ai-form").onsubmit = e => {
        e.preventDefault();
        const inp = body.querySelector("#ai-in");
        if (inp && inp.value.trim()) { const v = inp.value; inp.value = ""; guiTin(v); }
      };
    }

    function mo(tabMo) {
      if (tabMo) tab = tabMo;
      veNoiDung();
      damBaoModal().hidden = false;
    }
    function dong() { if (modal) modal.hidden = true; }

    return { mo, dong };
  };
})(window);
