# KTask 1.6 — thiết kế đã chọn

Tham chiếu chính: bản xem trước Danh sách với logo tick trắng trên xanh, sidebar navy, không gian trắng và nhãn trạng thái hình chữ nhật. Overview và Board dùng chung ngôn ngữ này. Docs mở rộng cấu trúc ứng dụng theo yêu cầu mới và dùng ribbon lấy cảm hứng từ OneNote.

- Sidebar 240px, navy #27324F; điểm nhấn #1D4ED8; workspace trắng, đường chia #E1E7F0.
- Font Segoe UI trên Windows, fallback Arial. Task mặc định 16px, cỡ tùy chọn 14/16/18px. Control 13–14px, tiêu đề 28px.
- Nhãn dùng màu người dùng đã đặt; chữ đen/trắng tự chọn theo độ tương phản. Quy tắc tô cả hàng tiếp tục ưu tiên theo thứ tự cấu hình.
- Icon dựa trên hệ Lucide đang có. Logo dùng đường Check từ lucide-react (giấy phép ISC tại vendor/lucide-ISC.LICENSE.txt), đặt trong nền xanh; favicon và icon Windows đồng bộ.
- Docs cùng cấp sidebar. Cây dự án/mục, danh sách trang và vùng soạn thảo. Có nút thu gọn cây; dưới 1350px cây mặc định thu gọn để dành chỗ nhập liệu. Ribbon cuộn trên màn hình hẹp.
- Focus có viền xanh, menu có nhãn truy cập, thao tác cột hỗ trợ bàn phím. Giảm chuyển động theo thiết lập hệ thống.

Các khác biệt có chủ ý với ảnh mẫu: Docs chuyển lên sidebar theo yêu cầu mới; thứ tự nhóm/trường và màu đã lưu của người dùng được giữ; subtask dùng mô hình tên/hoàn thành hiện có thay vì tạo giả các trường độc lập; ngày dùng control phù hợp hệ điều hành. Ảnh mẫu thể hiện hướng thiết kế, không phải dữ liệu thật của người dùng.
