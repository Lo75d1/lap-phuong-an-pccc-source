# Lập phương án PCCC

Ứng dụng hỗ trợ xây dựng và diễn tập phương án chữa cháy, cứu nạn, cứu hộ trên bản đồ. Có thể xem diễn biến theo thời gian, xuất video và xuất sơ đồ bố trí lực lượng, phương tiện.

- [Trang giới thiệu và tải phần mềm](https://mophongpccc.io.vn/)
- [Bản cài Windows trên GitHub Releases](https://github.com/Lo75d1/lap-phuong-an-pccc/releases/latest)

## Chạy bản web trên máy

Từ thư mục repo, chạy bằng Python 3 rồi mở [ứng dụng](http://127.0.0.1:8767/).

```powershell
python -m http.server 8767 --bind 127.0.0.1 --directory app
```

Các phần dùng bản đồ và dữ liệu trực tuyến cần kết nối mạng.

## Đóng gói Windows

Cài công cụ cần thiết cho Tauri 2, gồm Node.js, Rust, WebView2 và Microsoft C++ Build Tools. Sau đó chạy:

```powershell
npm ci
npm run tauri:build
```

Mã web nằm trong `app/`. Cấu hình ứng dụng Windows nằm trong `src-tauri/`.

## Kiểm thử

```powershell
node app/kiem_tinh_toan.js
node app/kiem_duong_di.js
node app/kiem_npc.js
python app/kiem_lien_ket.py
```

Bài kiểm thử trình duyệt cần Python Playwright và Microsoft Edge.

## Dữ liệu và hướng dẫn cho AI

- [Mục lục dữ liệu, tài liệu nguồn và cách chạy lại đối chiếu](du-lieu/README.md)
- [Hướng dẫn cho AI làm việc với mã nguồn](AGENTS.md)
