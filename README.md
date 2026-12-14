# KTask

Ứng dụng quản lý dự án và công việc cá nhân bằng tiếng Việt. Bản Windows hoạt động offline với Tauri 2 và SQLite; bản web cục bộ lưu dữ liệu trong trình duyệt.

## Tải bản Windows 1.7.0

[Tải KTask tại GitHub Releases](https://github.com/kiettng/ktasks/releases/latest).

- **KTask-Setup.exe**: bộ cài Windows 10/11 x64, kèm WebView2 offline.
- **KTask.exe**: chạy trực tiếp trên máy đã có WebView2.
- **SHA256SUMS.txt**: đối chiếu checksum các file tải về.

Xem [hướng dẫn Windows](docs/HUONG-DAN-WINDOWS.md) để cài đặt, cập nhật từ MYNOTE/MYTASK và sao lưu dữ liệu. Bộ cài chưa ký chứng thư phát hành.

## Tính năng

- Dashboard, Danh sách và Board; nhóm, sắp xếp, lọc và tìm kiếm công việc.
- Task/subtask, chỉnh sửa ngay trong danh sách, kéo thả Board và cột, ẩn/hiện công việc hoàn thành.
- Icon và màu dự án; trường text, number, date, dropdown và checkbox.
- Màu dropdown/ưu tiên, độ rộng/vị trí/ẩn hiện cột, cỡ chữ và word wrap từng cột text.
- Tô màu cả hàng theo điều kiện; checkbox canh giữa.
- Docs ở sidebar: mỗi dự án có một sổ, chia mục và trang; tự lưu khi nhập và đóng ứng dụng.
- Soạn ghi chú có heading, font/cỡ chữ, màu/tô sáng, danh sách/checklist, căn lề/thụt dòng, liên kết, bảng và ảnh nhúng offline.
- Co giãn sidebar, khung chi tiết, sổ ghi chú và danh sách trang; nhập kích thước hoặc dùng bàn phím, tự nhớ trên máy.
- Bảng Docs: chọn vùng, gộp/tách ô, thêm/xóa hàng/cột, tiêu đề, nền/viền, căn lề và kích thước hàng/cột.
- Xuất/nhập JSON, xác thực bản sao lưu và hoàn tác xóa.

[Hướng dẫn sử dụng](docs/HUONG-DAN.md) · [Thay đổi phiên bản](CHANGELOG.md) · [Cấu trúc dự án](docs/PROJECT-STRUCTURE.md)

## Phát triển

Chuẩn bị Node.js >=22.13 và pnpm 11.25.0, sau đó chạy tại thư mục mã nguồn:

```powershell
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm dev --host 127.0.0.1
```

Mở http://127.0.0.1:5173 hoặc chạy `Start-KTASKS.cmd` sau khi cài thư viện. Build web: `pnpm build`.

### Windows desktop

Cần Rust stable, Visual Studio Build Tools với Desktop development with C++, Windows SDK và WebView2. Xem [hướng dẫn build](docs/HUONG-DAN-WINDOWS.md#build-lại-từ-mã-nguồn).

```powershell
pnpm desktop:dev
pnpm desktop:frontend
pnpm desktop:build
pnpm desktop:test
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/package-source.ps1
```

Kết quả build ở `outputs/release`; ZIP mã nguồn ở `outputs/ktasks-source.zip`. Build lần đầu cần Internet để tải thư viện và công cụ. Không cần hosting, API key hoặc tài khoản cloud để dùng ứng dụng.

## Kiểm thử và dữ liệu

`pnpm test` chạy kiểm thử model, lưu trữ, định dạng màu, Docs và cấu hình cột. Các script browser/native trong `tests/` dùng Playwright; đặt `MYNOTE_PLAYWRIGHT` nếu package nằm ngoài project. Phiên native QA dùng hồ sơ SQLite/WebView2 tạm riêng.

[Kết quả kiểm thử 1.7.0](docs/testing/KTASK-1.7.0.md) · [Thiết kế 1.7](docs/design-system/ktask-1.7.md) · [Kiểm tra sau tổ chức repo](docs/testing/REPOSITORY-CHECKS.md)

Dữ liệu cá nhân, bản sao lưu, toolchain, cache và bộ cài được giữ ngoài lịch sử Git. Định danh ứng dụng, tên SQLite và các khóa lưu trữ cũ được giữ để cập nhật từ MYNOTE/MYTASK.
