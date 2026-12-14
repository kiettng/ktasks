# KTask cho Windows

Bản 1.7 dùng tên KTask, logo tick xanh và sidebar navy. Docs có sổ theo dự án, mục/trang và trình soạn thảo có định dạng. Giữ word wrap theo cột, tô màu hàng theo điều kiện và checkbox canh giữa.

## Cài đặt và mở ứng dụng

1. Mở **KTask-Setup.exe** từ [GitHub Releases](https://github.com/kiettng/ktasks/releases/latest) hoặc thư mục `releases/1.7.0` bên cạnh mã nguồn.
2. Chọn tiếng Việt hoặc English, làm theo trình cài đặt rồi mở KTask từ Start Menu.
3. KTask chạy trực tiếp trên máy, không cần mở trình duyệt, máy chủ, Netlify hay Supabase. Máy sử dụng không cần cài Node.js hoặc Rust.

Bộ cài dành cho **Windows 10/11 x64**, cài cho tài khoản hiện tại. Có kèm bộ cài Microsoft WebView2 để dùng cả khi không có Internet. File chưa ký chứng thư phát hành; Windows có thể yêu cầu xác nhận khi mở.

`KTask.exe` là file chạy trực tiếp để thử nhanh trên máy đã có WebView2. Khi dùng lâu dài hoặc chuyển sang máy khác, nên dùng `KTask-Setup.exe`.

## Cập nhật từ MYNOTE, MYTASK hoặc KTask bản trước

1. Trong bản đang dùng, xuất một bản sao lưu JSON.
2. Đóng cửa sổ MYNOTE/MYTASK/KTask đang chạy.
3. Mở bộ cài KTask 1.7 và cài cập nhật vào thư mục hiện tại. Không cần tự gỡ bản cũ trước. Giữ dữ liệu nếu trình cài đặt hỏi lựa chọn xóa dữ liệu.
4. Mở KTask. Bản 1.7 dùng cùng định danh ứng dụng, đường dẫn SQLite và định dạng dữ liệu của các bản trước nên đọc lại dự án, công việc và subtask hiện có.

Mở phần **Cài đặt & dữ liệu** bằng avatar ở góc phải hoặc mục **Sao lưu & dữ liệu** bên trái.

## Dữ liệu nằm ở đâu?

Dự án, công việc, subtask, trường tùy chỉnh và màu được tự lưu vào SQLite tại `%APPDATA%\com.mynote.focusdesk\mynote.sqlite3`. Trong ứng dụng, chọn **Cá nhân → Cài đặt & dữ liệu** để xem đường dẫn đầy đủ.

Ứng dụng chỉ mở một phiên làm việc; mở lần nữa sẽ đưa cửa sổ đang chạy lên trước. Trước khi đóng cửa sổ, ứng dụng lưu cả nội dung ghi chú đang nhập. Nếu không lưu được, cửa sổ giữ mở và hiện lỗi để bạn thử lại hoặc xuất sao lưu.

SQLite có giao dịch để tránh ghi dở và giữ tối đa 20 phiên dữ liệu trước đó để hỗ trợ khôi phục kỹ thuật. Đây chưa phải chức năng lịch sử có thể xem trong giao diện. Nên xuất bản sao lưu JSON định kỳ sang thư mục an toàn hoặc ổ khác.

Giao diện và dữ liệu hoạt động offline; bản này chưa đồng bộ giữa nhiều máy.

## Các tính năng mới

- **Co giãn khung**: kéo đường chia sidebar, chi tiết, cây sổ và danh sách trang Docs. Nhấn đường chia để nhập px; hỗ trợ phím mũi tên, Shift và Home. Tự nhớ độ rộng trên máy.
- **Bảng Docs nâng cao**: chọn vùng, gộp/tách ô, hàng/cột, tiêu đề, màu nền/viền, căn lề và kích thước. Xem hướng dẫn chi tiết trong HUONG-DAN.md. Bản sao có định dạng bảng nâng cao nên được mở bằng 1.7 trở lên.

- **Docs** ở sidebar lưu sổ riêng từng dự án, có mục và trang; tự lưu cả khi đóng ứng dụng. Trang hỗ trợ định dạng, checklist, bảng, liên kết và ảnh nhúng. Mọi nội dung có trong bản sao lưu JSON.
- **Cột → biểu tượng Xuống dòng** bật/tắt word wrap riêng cho tên task hoặc cột text.
- **Định dạng màu hàng** (biểu tượng thùng sơn cạnh Cột) chọn cột, điều kiện và màu. Quy tắc khớp đầu tiên được áp dụng.
- Cỡ chữ, độ rộng/vị trí cột và word wrap là thiết lập riêng trên máy; Docs và quy tắc màu được lưu cùng dữ liệu dự án.

## Chuyển dữ liệu từ bản website

1. Mở bản website cũ bằng đúng trình duyệt và địa chỉ đã dùng, ví dụ `http://127.0.0.1:5173`.
2. Vào **Cá nhân → Xuất sao lưu**, giữ file JSON tải về.
3. Mở ứng dụng KTask → **Cá nhân → Nhập sao lưu**, chọn file đó.
4. Xác nhận thay dữ liệu. Ứng dụng sẽ hỏi nơi lưu một bản sao của dữ liệu hiện tại trước khi khôi phục; chọn **Hủy** ở bước này sẽ giữ nguyên dữ liệu hiện tại.

Dữ liệu website không tự chuyển sang ứng dụng và không bị xóa khi chuyển. Bản sao JSON chứa cả icon/màu dự án và công việc con.

## Sao lưu và khôi phục

- **Xuất sao lưu**: chọn nơi lưu file `.json` bằng hộp thoại Windows.
- **Nhập sao lưu**: chọn file `.json`, xác nhận và lưu bản sao hiện tại trước khi thay thế. File không hợp lệ bị từ chối.
- **Dọn dữ liệu mẫu**: chỉ xóa các dự án mẫu; cần lưu bản sao trước khi tiếp tục.

Khi cần sao chép trực tiếp cơ sở dữ liệu, đóng KTask trước rồi sao chép cả thư mục dữ liệu. Không di chuyển hoặc xóa file SQLite trong lúc ứng dụng đang chạy.

Các thao tác quản lý công việc được mô tả trong `HUONG-DAN.md` và dùng giống nhau trên website và ứng dụng.

## Build lại từ mã nguồn

Chỉ cần phần này nếu muốn chỉnh sửa hoặc tự tạo bộ cài mới.

Chuẩn bị Node.js >=22.13, pnpm 11.25.0, Rust stable với target `x86_64-pc-windows-msvc`, Visual Studio Build Tools có **Desktop development with C++** và Windows SDK, cùng WebView2 Runtime. Mở Developer PowerShell của Visual Studio rồi chạy tại thư mục mã nguồn:

```powershell
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm desktop:dev
```

Đóng phiên dev trước khi build:

```powershell
pnpm desktop:build
pnpm desktop:test
```

Build lần đầu cần Internet để tải thư viện Rust, công cụ NSIS và bộ cài WebView2. File cuối được chép vào `outputs/release/KTask-Setup.exe` và `outputs/release/KTask.exe`. Cargo build cache nằm tại `%USERPROFILE%\.mynote-build\target` để tránh giới hạn đường dẫn Windows. Script cũng nhận bộ công cụ Rust cục bộ trong `.tools` nếu có; thư mục này không đi kèm gói mã nguồn.

Frontend desktop là Vite tĩnh; Tauri chỉ cung cấp các lệnh đọc/ghi SQLite và hộp thoại sao lưu. Không cần cấu hình tài khoản cloud hay API key.
