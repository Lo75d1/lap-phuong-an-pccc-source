# Dữ liệu và tài liệu nguồn

| Nhóm | Nơi xem |
| --- | --- |
| Thông số ứng dụng đang đọc | [app/du_lieu.js](../app/du_lieu.js) |
| CSV, công thức, biên bản đối chiếu và danh mục nguồn vòng 1–5 | [Kho nghiên cứu thông số](../nghien-cuu/thong-so-chua-chay/) |
| PDF gốc để tra vòi, lăng, bơm, xe, triển khai đội hình và cứu nạn dưới nước | [PDF nguồn](pdf-nguon/) |
| Tài liệu trích dẫn được mở từ hộp Cài đặt | [app/tai_lieu](../app/tai_lieu/) |
| Tài sản và hướng dẫn đi kèm ứng dụng | [Hình ảnh](../app/hinh/) · [Hướng dẫn thao tác](../app/huong_dan/) |

Các tệp `nguon.csv` lưu đường dẫn, tiêu đề và ghi chú nguồn tại thời điểm thu thập. Một số đường dẫn trong kho nghiên cứu là đường dẫn máy thu thập ban đầu. Dùng tên PDF để tra các bản đã chép dưới `pdf-nguon/`. Với tài liệu chỉ có trong danh mục, dùng địa chỉ nguồn công khai ghi bên cạnh nếu có.

## Chạy lại đối chiếu bộ thông số tham khảo

```powershell
python -m pip install PyMuPDF
python -X utf8 tools/tao_du_lieu_tham_khao.py
```

Kết quả và nhật ký kiểm tra được ghi vào `du-lieu/ket-qua/`. Công cụ này tái tạo bộ dữ liệu tham khảo của lần đối chiếu ban đầu. Phiên bản ứng dụng hiện nay đã bổ sung các thông số ngoài bộ đó, nên khi chỉnh app hãy đối chiếu tra cứu rồi cập nhật có chọn lọc vào `app/du_lieu.js`.
