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

## Kho tài liệu thu thập từ web

- [Bản phát hành riêng tư chứa các gói ZIP](https://github.com/Lo75d1/lap-phuong-an-pccc-source/releases/tag/kho-tu-lieu-pccc-20261213)
- [Danh mục từng tệp và gói ZIP tương ứng](danh-muc-kho.csv)
- [Các bảng tra CAD và ký hiệu](../nghien-cuu/cad/)
- [Các bài tổng hợp nghiên cứu](../nghien-cuu/)

Danh mục có bốn cột gồm nhóm tư liệu, tên gói ZIP, đường dẫn trong gói và dung lượng tệp. Tìm tên tài liệu hoặc model trong danh mục rồi tải đúng gói từ bản phát hành. Có thể giải nén nhiều gói vào cùng thư mục. Hai thư mục gốc bên trong là `pccc-tu-lieu/` và `web-pccc/nghien-cuu/`.

Kho gồm tài liệu hãng, văn bản và giáo trình đã thu thập, bài báo, ảnh, video tham khảo, bản vẽ và tài sản 3D. Video tham khảo từ web được giữ cùng các nhóm tương ứng. Kho dựng phim Huế, danh mục trang bị trích từ dữ liệu nội bộ, bản lặp đã tách riêng và tệp tải dở nằm ngoài phạm vi. Gói chỉ mục đã lọc chứa bản sao của các tệp tra cứu có chuỗi dạng thông tin xác thực, với các chuỗi đó được che đi.

Các tài liệu được cung cấp để tra cứu trong nhóm có quyền vào repo. Xem nguồn và điều khoản của bên phát hành trước khi sử dụng lại hoặc phân phối ra ngoài.
