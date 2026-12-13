// 0427cl10 (Claude): lệnh xuất PDF / in sơ đồ PC08 trong bản exe.
// Trong WebView2, window.print() ở iframe ẩn không hiện hộp in -> mở cửa sổ riêng nạp trang sơ đồ:
//  - "pdf": cửa sổ ẩn, WebView2 PrintToPdf (giữ vector) lưu thẳng vào thư mục Tải về, trả đường dẫn file.
//  - "in" : cửa sổ hiện, gọi hộp In của WebView2 (chọn máy in / Lưu PDF).
use tauri::{Manager, WebviewUrl, WebviewWindowBuilder};

fn ten_an_toan(ten: &str) -> String {
    let s: String = ten.chars().map(|c| if "\\/:*?\"<>|".contains(c) || c.is_control() { '_' } else { c }).collect();
    let s = s.trim().trim_matches('.').to_string();
    if s.is_empty() { "so-do-pc08".into() } else { s.chars().take(80).collect() }
}

#[tauri::command]
async fn in_so_do(app: tauri::AppHandle, html: String, ten: String, kho: String, che_do: String) -> Result<String, String> {
    if html.len() > 40_000_000 { return Err("Sơ đồ quá lớn".into()); }
    let la_pdf = che_do == "pdf";
    let tam = std::env::temp_dir().join("lap-phuong-an-in");
    std::fs::create_dir_all(&tam).map_err(|e| e.to_string())?;
    let dau = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_millis()).unwrap_or(0);
    let file_html = tam.join(format!("so-do-{dau}.html"));
    std::fs::write(&file_html, html.as_bytes()).map_err(|e| e.to_string())?;
    let url = tauri::Url::from_file_path(&file_html).map_err(|_| "Không tạo được đường dẫn tạm".to_string())?;

    // file PDF đích: Tải về\<tên>.pdf, trùng thì thêm (2), (3)…
    let mut pdf_path = std::path::PathBuf::new();
    if la_pdf {
        let thu_muc = app.path().download_dir().map_err(|e| e.to_string())?;
        let goc = ten_an_toan(&ten);
        pdf_path = thu_muc.join(format!("{goc}.pdf"));
        let mut n = 2;
        while pdf_path.exists() { pdf_path = thu_muc.join(format!("{goc} ({n}).pdf")); n += 1; }
    }

    let (tx, rx) = std::sync::mpsc::channel::<Result<String, String>>();
    let tx = std::sync::Arc::new(std::sync::Mutex::new(Some(tx)));
    let nhan = format!("in-so-do-{dau}");
    let ngang = kho.contains("landscape");
    let a3 = kho.starts_with("A3");
    let pdf_s = pdf_path.to_string_lossy().to_string();
    let tx2 = tx.clone();
    let file_xoa = file_html.clone();

    let mut builder = WebviewWindowBuilder::new(&app, &nhan, WebviewUrl::External(url));
    // WebView2: mọi cửa sổ phải chung tham số trình duyệt với cửa sổ chính, lệch là lỗi 0x8007139F
    if let Some(args) = app.config().app.windows.first().and_then(|w| w.additional_browser_args.clone()) {
        builder = builder.additional_browser_args(&args);
    }
    let builder = builder
        .title(if la_pdf { "Đang xuất PDF…" } else { "In sơ đồ bố trí lực lượng" })
        .inner_size(1100.0, 780.0)
        .visible(!la_pdf)
        .on_page_load(move |w, p| {
            if p.event() != tauri::webview::PageLoadEvent::Finished { return; }
            if !la_pdf {
                let _ = w.eval("setTimeout(function(){window.print()},300)");
                if let Some(t) = tx2.lock().unwrap().take() { let _ = t.send(Ok(String::new())); }
                return;
            }
            let tx3 = tx2.clone();
            let pdf_s = pdf_s.clone();
            let w2 = w.clone();
            let _ = w.with_webview(move |wv| {
                #[cfg(windows)]
                unsafe {
                    use webview2_com::Microsoft::Web::WebView2::Win32::*;
                    use windows_core::{Interface, HSTRING};
                    let gui = |r: Result<String, String>| { if let Some(t) = tx3.lock().unwrap().take() { let _ = t.send(r); } };
                    let lam = || -> windows_core::Result<()> {
                        let core = wv.controller().CoreWebView2()?;
                        let env6: ICoreWebView2Environment6 = wv.environment().cast()?;
                        let st = env6.CreatePrintSettings()?;
                        st.SetOrientation(if ngang { COREWEBVIEW2_PRINT_ORIENTATION_LANDSCAPE } else { COREWEBVIEW2_PRINT_ORIENTATION_PORTRAIT })?;
                        let (w_in, h_in) = if a3 { (11.69, 16.54) } else { (8.27, 11.69) };
                        st.SetPageWidth(w_in)?;
                        st.SetPageHeight(h_in)?;
                        for f in [ICoreWebView2PrintSettings::SetMarginTop, ICoreWebView2PrintSettings::SetMarginBottom, ICoreWebView2PrintSettings::SetMarginLeft, ICoreWebView2PrintSettings::SetMarginRight] { f(&st, 0.31)?; }
                        st.SetShouldPrintBackgrounds(true)?;
                        st.SetShouldPrintHeaderAndFooter(false)?;
                        let core7: ICoreWebView2_7 = core.cast()?;
                        let tx4 = tx3.clone();
                        let duong = pdf_s.clone();
                        let w3 = w2.clone();
                        let xong = webview2_com::PrintToPdfCompletedHandler::create(Box::new(move |hr: windows_core::Result<()>, ok: bool| {
                            let r = if hr.is_ok() && ok { Ok(duong.clone()) } else { Err("WebView2 không xuất được PDF".to_string()) };
                            if let Some(t) = tx4.lock().unwrap().take() { let _ = t.send(r); }
                            let _ = w3.close();
                            Ok(())
                        }));
                        core7.PrintToPdf(&HSTRING::from(pdf_s.as_str()), &st, &xong)?;
                        Ok(())
                    };
                    if let Err(e) = lam() { gui(Err(format!("Lỗi xuất PDF: {e}"))); let _ = w2.close(); }
                }
            });
        });
    builder.build().map_err(|e| e.to_string())?;

    let kq = tauri::async_runtime::spawn_blocking(move || rx.recv_timeout(std::time::Duration::from_secs(60)))
        .await.map_err(|e| e.to_string())?;
    // file html tạm: xóa sau ít giây (cửa sổ in còn cần nạp ảnh / in)
    std::thread::spawn(move || { std::thread::sleep(std::time::Duration::from_secs(120)); let _ = std::fs::remove_file(file_xoa); });
    match kq {
        Ok(r) => r,
        Err(_) => Err("Hết thời gian chờ xuất".into()),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![in_so_do])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
