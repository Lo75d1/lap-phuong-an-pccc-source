#!/usr/bin/env node
"use strict";

// 0427s32 (SUA-32): Đóng gói app/ -> dist-exe/ trước khi build Tauri exe.
// - Giữ nguyên mã nguồn trong app/
// - Bỏ file kiểm thử / phát triển / không được index.html nạp tới
// - Làm rối mã JS theo 2 mức ("Giữ mượt"):
//   + Nhóm nhẹ (tính nặng, vẽ liên tục): chỉ đổi tên biến + compact, KHÔNG xáo luồng, KHÔNG stringArray
//   + Nhóm mạnh hơn (giao diện ít chạy): có stringArray + controlFlowFlattening <= 0.25, vẫn tắt selfDefending/debugProtection
// - Hỗ trợ cờ --khong-roi chỉ để dựng bản đối chứng đo hiệu năng trên exe thật.

const fs = require("fs");
const path = require("path");
const JavaScriptObfuscator = require("javascript-obfuscator");

const ROOT = path.resolve(__dirname, "..");
const SRC_DIR = path.join(ROOT, "app");
const DIST_DIR = path.join(ROOT, "dist-exe");
const REPORT_FILE = path.join(ROOT, "tools", "dong_goi_exe_report.json");
const NO_OBF = process.argv.includes("--khong-roi");

// Thư mục dữ liệu / tài nguyên luôn giữ nguyên (không làm rối)
const KEEP_DIRS = new Set(["hinh", "huong_dan", "lib", "tai_lieu"]);

// Nhóm file tính nặng / vẽ liên tục -> làm rối NHẸ để giữ mượt FPS & kéo xe
const LIGHT_OBF_FILES = new Set([
  "tinh_toan.js",
  "duong_di.js",
  "npc_tinh.js",
  "trien_khai.js",
  "hinh_ve.js",
  "ky_hieu.js",
  "app_hinh_so_do.js",
  "app_hieu_ung.js",
  "app_timeline.js",
  "app_thiet_bi.js",
  "app_ban_do_phu.js",
  "app_cuu_nan.js",
  "app_nha_pmtiles.js",
  "app_thoai.js",
  "app.js"
]);

// Thư mục chỉ dùng khi phát triển / thử nghiệm -> bỏ hoàn toàn
const SKIP_DIR_PATTERNS = [
  /^\.serena$/i,
  /^\.git$/i,
  /^__pycache__$/i,
  /^node_modules$/i,
  /^anh[-_]?thu/i,
  /^video[-_]?thu/i,
  /^test/i,
  /^sua35$/i // 0427cl23: hình gốc ChatGPT, đã chép ra hinh/o, o2d, bd2d, nguoi
];

// File chỉ dùng khi phát triển / kiểm thử -> bỏ hoàn toàn
const SKIP_FILE_PATTERNS = [
  { re: /^kiem_.*\.js$/i, lyDo: "File kiểm thử Node (kiem_*.js)" },
  { re: /\.py$/i, lyDo: "Script kiểm thử/công cụ Python (*.py)" },
  { re: /^kiem_.*\.csv$/i, lyDo: "Dữ liệu kiểm thử (kiem_*.csv)" },
  { re: /^test_.*$/i, lyDo: "File kiểm thử (test_*)" },
  { re: /^jsconfig\.json$/i, lyDo: "Cấu hình IDE (jsconfig.json)" },
  { re: /\.map$/i, lyDo: "Source map phát triển (*.map)" },
  // 0427cl23 (ní: dự án cộng đồng): không gói logo đơn vị vào exe; hình gốc ChatGPT (sua35) đã chép ra chỗ dùng
  { re: /^logo_(pc07|cong_an_hieu)\.png$/i, lyDo: "Logo đơn vị — bản cộng đồng không dùng" },
  { re: /\.zip$/i, lyDo: "Gói nén gốc (*.zip)" }
];

// Mức NHẸ (Giữ mượt): chỉ đổi tên biến cục bộ + compact, không xáo luồng, không mã hóa chuỗi
const OBF_LIGHT = {
  compact: true,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  debugProtection: false,
  disableConsoleOutput: false,
  identifierNamesGenerator: "hexadecimal",
  log: false,
  numbersToExpressions: false,
  renameGlobals: false,
  selfDefending: false,
  simplify: true,
  splitStrings: false,
  stringArray: false,
  stringArrayEncoding: [],
  transformObjectKeys: false,
  unicodeEscapeSequence: false,
  target: "browser"
};

// Mức MẠNH HƠN (cho giao diện ít chạy: cài đặt, xuất PC08, hướng dẫn, báo lưu, giới thiệu...)
const OBF_STRONG = {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.25,
  deadCodeInjection: false,
  debugProtection: false,
  disableConsoleOutput: false,
  identifierNamesGenerator: "hexadecimal",
  log: false,
  numbersToExpressions: false,
  renameGlobals: false,
  selfDefending: false,
  simplify: true,
  splitStrings: false,
  stringArray: true,
  stringArrayCallsTransform: false,
  stringArrayEncoding: [],
  stringArrayIndexShift: true,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  stringArrayWrappersCount: 1,
  stringArrayWrappersChainedCalls: true,
  stringArrayWrappersType: "variable",
  stringArrayThreshold: 0.75,
  transformObjectKeys: false,
  unicodeEscapeSequence: false,
  target: "browser"
};

function parseIndexRefs(indexHtmlPath) {
  const html = fs.readFileSync(indexHtmlPath, "utf8");
  const refs = new Set(["index.html"]);
  const re = /(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const raw = m[1].trim();
    if (!raw || /^(?:https?:|data:|blob:|mailto:|#)/i.test(raw)) continue;
    const clean = raw.split("?")[0].split("#")[0].replace(/\\/g, "/").replace(/^\.\//, "");
    if (clean) refs.add(clean);
  }
  return refs;
}

function getDirStats(dirPath) {
  let files = 0;
  let bytes = 0;
  function walk(d) {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile()) {
        files++;
        bytes += fs.statSync(full).size;
      }
    }
  }
  if (fs.existsSync(dirPath)) walk(dirPath);
  return { files, bytes };
}

const BO_TRONG_TAI_NGUYEN = [/^logo_(pc07|cong_an_hieu)\.png$/i, /\.zip$/i];
function copyDirAll(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name);
    const d = path.join(dst, ent.name);
    // 0427cl23: trong thư mục tài nguyên (hinh/…) cũng bỏ thư mục/file không gói (logo đơn vị, zip, hinh/sua35)
    if (ent.isDirectory()) { if (!SKIP_DIR_PATTERNS.some((re) => re.test(ent.name))) copyDirAll(s, d); }
    else if (ent.isFile()) { if (!BO_TRONG_TAI_NGUYEN.some((re) => re.test(ent.name))) fs.copyFileSync(s, d); }
  }
}

function fmtKB(bytes) {
  return (bytes / 1024).toFixed(1) + " KB";
}

function fmtMB(bytes) {
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function main() {
  const t0 = Date.now();
  if (!fs.existsSync(SRC_DIR)) {
    console.error("Không tìm thấy thư mục nguồn:", SRC_DIR);
    process.exit(1);
  }

  const indexRefs = parseIndexRefs(path.join(SRC_DIR, "index.html"));

  // Xóa sạch dist-exe cũ
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  const skipped = [];
  const obfuscated = [];
  let jsBytesBefore = 0;
  let jsBytesAfter = 0;

  const entries = fs.readdirSync(SRC_DIR, { withFileTypes: true });
  for (const ent of entries) {
    const name = ent.name;
    const srcPath = path.join(SRC_DIR, name);
    const dstPath = path.join(DIST_DIR, name);

    if (ent.isDirectory()) {
      if (KEEP_DIRS.has(name)) {
        copyDirAll(srcPath, dstPath);
        continue;
      }
      const stats = getDirStats(srcPath);
      const isDevDir = SKIP_DIR_PATTERNS.some((re) => re.test(name));
      skipped.push({
        ten: name + "/",
        loai: "Thư mục",
        soFile: stats.files,
        bytes: stats.bytes,
        lyDo: isDevDir ? "Thư mục phát triển / chỉ mục IDE" : "Thư mục không nằm trong tài nguyên chạy"
      });
      continue;
    }

    if (!ent.isFile()) continue;

    const size = fs.statSync(srcPath).size;
    const matchedDev = SKIP_FILE_PATTERNS.find((p) => p.re.test(name));
    if (matchedDev) {
      skipped.push({ ten: name, loai: "File", soFile: 1, bytes: size, lyDo: matchedDev.lyDo });
      continue;
    }

    if (!indexRefs.has(name)) {
      skipped.push({
        ten: name,
        loai: "File",
        soFile: 1,
        bytes: size,
        lyDo: "index.html không nạp tới"
      });
      continue;
    }

    // Chép hoặc làm rối JS của app (không nằm trong lib/, không phải JSON)
    if (name.endsWith(".js")) {
      const code = fs.readFileSync(srcPath, "utf8");
      const before = Buffer.byteLength(code, "utf8");
      let out = code;
      let muc = "khong-roi";
      if (!NO_OBF) {
        const isLight = LIGHT_OBF_FILES.has(name);
        muc = isLight ? "nhe" : "manh";
        out = JavaScriptObfuscator.obfuscate(code, isLight ? OBF_LIGHT : OBF_STRONG).getObfuscatedCode();
      }
      const after = Buffer.byteLength(out, "utf8");
      fs.writeFileSync(dstPath, out, "utf8");
      jsBytesBefore += before;
      jsBytesAfter += after;
      obfuscated.push({ ten: name, muc, before, after });
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }

  const srcStats = getDirStats(SRC_DIR);
  const distStats = getDirStats(DIST_DIR);
  const elapsedMs = Date.now() - t0;

  const report = {
    taoLuc: new Date().toISOString(),
    cheDo: NO_OBF ? "khong-roi" : "lam-roi-2-muc",
    thoiGianMs: elapsedMs,
    appGoc: srcStats,
    distExe: distStats,
    jsTruocBytes: jsBytesBefore,
    jsSauBytes: jsBytesAfter,
    soFileJsLamRoi: obfuscated.length,
    chiTietJs: obfuscated,
    biBo: skipped
  };
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2), "utf8");

  console.log(`=== ĐÓNG GÓI dist-exe HOÀN TẤT (${report.cheDo}) ===`);
  console.log(`Thời gian: ${(elapsedMs / 1000).toFixed(2)}s`);
  console.log(`app/ gốc : ${srcStats.files} file (${fmtMB(srcStats.bytes)})`);
  console.log(`dist-exe/: ${distStats.files} file (${fmtMB(distStats.bytes)})`);
  const nLight = obfuscated.filter((x) => x.muc === "nhe").length;
  const nStrong = obfuscated.filter((x) => x.muc === "manh").length;
  console.log(
    `JS (${obfuscated.length} file; nhẹ=${nLight}, mạnh=${nStrong}): ${fmtKB(jsBytesBefore)} -> ${fmtKB(jsBytesAfter)} (${((jsBytesAfter / jsBytesBefore) * 100).toFixed(1)}%)`
  );
  console.log(`Đã bỏ (${skipped.length} mục):`);
  for (const s of skipped) {
    console.log(`  - ${s.ten} (${fmtKB(s.bytes)}) — ${s.lyDo}`);
  }
}

main();
