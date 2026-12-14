# KTask 1.7.0 — 14/12/2026

- Kéo mép để đổi độ rộng sidebar, panel chi tiết, cây sổ ghi chú và danh sách trang Docs. Có ô nhập px, nút tăng/giảm, đặt mặc định và phím tắt; tự nhớ độ rộng trên máy.
- Bố cục tự thu theo cửa sổ để dành vùng soạn thảo. Chỉnh khung chi tiết vẫn dùng được cùng nút mở rộng/thu gọn.
- Chèn bảng với số hàng/cột tùy chọn; chọn vùng bằng hộp thoại, hàng, cột hoặc toàn bảng. Gộp và tách ô, giữ nội dung và hỗ trợ hoàn tác/làm lại.
- Thêm/xóa hàng/cột, bật/tắt hàng/cột/ô tiêu đề. Định dạng nền, màu/kiểu/độ dày viền, đệm ô, căn ngang/dọc, rộng cột và cao hàng.
- Định dạng bảng có trong SQLite và sao lưu JSON; đọc lại ghi chú của các bản trước.
- Sửa bộ lưu trữ để khi giao diện được gắn lại không nạp nhầm bản dữ liệu ban đầu đã cũ.

# KTask 1.6.0 — 27/11/2026

- Tên hiển thị KTask, logo tick trắng trên nền xanh, sidebar navy và không gian làm việc trắng theo mẫu đã chọn.
- Nhãn màu đậm, chữ task 16px, thanh công cụ gọn; giữ chỉnh cột, sort/group, word wrap, tô màu hàng và subtask ngay dưới task.
- Docs lên cùng cấp với Công việc ở sidebar. Mỗi dự án tự có một sổ ghi chú với mục Chung và trang Tổng quan; ghi chú cũ được giữ nguyên trong mục Chung.
- Sắp xếp ghi chú theo dự án → mục → trang; thêm/đổi tên mục, thêm/nhân bản/chuyển/xóa trang và tìm toàn bộ Docs.
- Trình soạn thảo hỗ trợ heading 1–6, font/cỡ chữ, đậm/nghiêng/gạch chân/gạch ngang, màu/tô sáng, danh sách/checklist, căn lề/thụt dòng, trích dẫn, code, liên kết, bảng và ảnh nhúng offline.
- Nội dung có cấu trúc được xác thực trước khi lưu/khôi phục; ảnh được tối ưu trước khi nhúng. Đóng Windows chờ ảnh và ghi SQLite hoàn tất.
- Lỗi xác thực hoặc vượt dung lượng tiếp tục chặn thao tác đóng, giữ bản lưu trước và cho phép thử lưu lại sau khi xử lý.
- Giữ app identifier, tên SQLite, workspace version và khóa lưu trữ để cập nhật từ các bản trước.

# KTASKS 1.5.0 — 14/11/2026

- Đổi tên phần mềm thành KTASKS, giữ định danh cài đặt và dữ liệu hiện tại.
- Giao diện sáng, gọn theo ảnh tham chiếu; nhãn màu dịu, thanh công cụ một hàng và panel chi tiết nhỏ hơn.
- Tab Docs: ghi chú riêng từng dự án, tìm kiếm, tạo/sửa/xóa, hoàn tác và tự lưu; nội dung có trong sao lưu JSON.
- Bật/tắt word wrap cho tên task và các cột text trong menu Cột; hỗ trợ sửa văn bản nhiều dòng.
- Định dạng màu cả hàng theo trạng thái, ưu tiên hoặc trường tùy chỉnh. Hỗ trợ checkbox, text/số/ngày, bật/tắt và sắp thứ tự quy tắc.
- Checkbox của cột tùy chỉnh được canh giữa.
- Giữ ghi chú và quy tắc khi sửa dự án; tự dọn quy tắc phụ thuộc khi xóa trường. Bản sao lưu cũ vẫn được hỗ trợ.

# MYTASK 1.4.0 — 11/11/2026

- Đổi tên ứng dụng từ MYNOTE thành MYTASK và dùng icon mới.
- Các control trên thanh công cụ dùng menu đồng nhất, tránh lỗi box chọn của Windows.
- Chọn cột sắp xếp và chiều tăng/giảm; hỗ trợ trường tùy chỉnh, số và ngày.
- Chọn nhóm theo trạng thái, ưu tiên, dự án, hạn hoặc trường tùy chỉnh; List/Board dùng chung thiết lập. Tạo trong nhóm điền sẵn giá trị; kéo task giữa nhóm cập nhật trường đó.
- Kéo thả vị trí cột, dùng Alt + mũi tên hoặc nút lên/xuống trong menu Cột; nhớ riêng theo dự án.
- Chỉnh màu Cao/Trung bình/Thấp trong Tùy chỉnh trường hoặc Cài đặt. Board dùng nền nhạt theo màu nhóm đã đặt.
- Giữ định danh dữ liệu và khóa nhận diện bộ cài của MYNOTE để cập nhật bản cũ. Khi chuyển dự án, hỏi trước nếu có trường không tương thích.

# MYNOTE 1.3.0 — 10/11/2026

- Chữ task mặc định 16px; có lựa chọn 14/16/18px và tự nhớ cỡ chữ.
- Kéo mép tiêu đề để co giãn từng cột; nhấp đúp để vừa nội dung. Có ô nhập độ rộng và thao tác bàn phím.
- Menu Cột cho phép ẩn/hiện, khôi phục và nhớ bố cục riêng cho từng dự án trên máy.
- Dropdown có 12 màu gợi ý cùng bộ chọn màu tùy ý và mã HEX.
- Menu Ưu tiên và Hạng mục nền trắng, nhãn màu riêng cho từng lựa chọn, có dấu chọn; hỗ trợ chuột và bàn phím.
- Giữ nguyên dữ liệu SQLite, định dạng sao lưu và định danh ứng dụng để cập nhật từ các bản cũ.

# MYNOTE 1.2.0 — 10/11/2026

- Thêm task nhanh và sửa tên, trạng thái, ưu tiên, hạn, trường tùy chỉnh ngay trên Danh sách.
- Mở form chi tiết từ form nhanh giữ lại bản nháp đang nhập.
- Nhãn trạng thái, ưu tiên và dropdown dùng màu đậm, chữ tự chọn đen/trắng để bảo đảm độ tương phản.
- Chọn màu cạnh từng lựa chọn dropdown, kể cả khi thêm lựa chọn mới.
- Bỏ view Table; giữ List/Board và Tổng quan. Lựa chọn Table cũ tự chuyển sang List.
- Giữ nguyên định dạng dữ liệu, đường dẫn SQLite và tương thích dữ liệu bản trước.

# MYNOTE 1.1.0 — 10/11/2026

- Giao diện workspace mới: thanh điều hướng dọc, sidebar dự án và điểm nhấn tím theo bản preview đã duyệt.
- Danh sách/Bảng hiển thị subtask ngay dưới task cha; hỗ trợ bung/thu, thêm, sửa tên và hoàn thành tại chỗ.
- Ẩn hoàn thành áp dụng cả các subtask đã xong trong danh sách.
- Panel chi tiết có nút đóng, mở rộng và thu gọn; giữ tự lưu và đưa focus về task khi đóng.
- Cấu hình WebView2 cho kéo thả HTML5 trong Board trên Windows.
- Giữ định danh ứng dụng, đường dẫn SQLite và định dạng dữ liệu để cập nhật từ 1.0.
- Kiểm thử native có hồ sơ QA riêng để không ghi vào workspace đang dùng.

Bản Windows dành cho Windows 10/11 x64, sử dụng Tauri + SQLite. Bộ cài có kèm WebView2; không cần Node.js/Rust trên máy sử dụng.
