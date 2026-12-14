# KTask 1.7 — khung co giãn và bảng Docs

Giữ thiết kế navy/trắng và điểm nhấn xanh đã chọn ở 1.6. Bản này tập trung vào bố cục có thể điều chỉnh và công cụ bảng theo ngữ cảnh.

- Sidebar 180–360px, chi tiết 300–800px; giới hạn thực tế chừa chỗ cho nội dung trung tâm. Cây sổ 150–360px và trang 140–400px, tự thu theo không gian có sẵn.
- Đường chia có vùng kéo 10px, chỉ báo focus/hover, thao tác bàn phím và hộp nhập kích thước. Chỉ lưu tùy chọn khi kết thúc kéo; kéo không dựng lại toàn bộ giao diện mỗi khung hình.
- Thay đổi kích thước cửa sổ tự điều chỉnh hiển thị mà không xóa độ rộng ưa thích. Co giãn thủ công trong Docs ghi đồng thời hai độ rộng đang hiển thị để tránh nhảy ở cuối thao tác.
- Công cụ bảng chỉ hiện khi con trỏ ở trong bảng. Thanh gọn chứa chọn ô, gộp/tách, hàng/cột và định dạng. Thuộc tính mở trong hộp thoại riêng, dành chiều cao cho nội dung ở cửa sổ 1280 × 720.
- Chọn vùng có hộp nhập hàng/cột để thao tác không phụ thuộc kéo chuột. Định dạng có xem trước và dùng bảng màu chung của ứng dụng.
- Kích thước khung là tùy chọn cục bộ; định dạng ô/hàng là dữ liệu tài liệu, được xác thực khi lưu và khôi phục JSON.

Không thêm kiểu giao diện mới hoặc thay đổi màu dự án/trạng thái đã lưu. Các giới hạn nội dung và ảnh của 1.6 tiếp tục áp dụng.
