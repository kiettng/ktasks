# Kiểm tra repository — 20/11/2026

## Phạm vi thay đổi

- Sắp xếp tài liệu vào docs; giữ README và CHANGELOG tại gốc.
- Đổi launcher web thành Start-KTASKS.cmd, cập nhật script đóng gói và các đường dẫn tài liệu.
- Giữ bộ cài trong releases/1.5.0 bên cạnh repository; lưu project cũ, bản sao lưu JSON và log ở các thư mục riêng trên máy.
- Cấu hình web và bước đóng gói cho phép thiếu file .openai/hosting.json trên bản clone sạch. Khi file tồn tại, tiếp tục dùng cấu hình đó; lỗi JSON vẫn được báo.
- Không thay đổi giao diện, logic task, backend Rust, định danh ứng dụng hoặc dữ liệu người dùng.

## Kết quả

Kiểm tra từ một cây file xuất trực tiếp từ Git index, không có .openai, .next, .sites-runtime, outputs hoặc các file sinh ra sẵn. Thư viện node_modules được dùng lại từ bộ đã cài trên máy; lần này không cài lại dependency từ Internet.

- Unit/model/storage/formatting: **29 đạt, 0 lỗi**.
- TypeScript: **đạt**, không dùng incremental cache.
- Build frontend desktop production: **đạt**.
- Build web production (Vinext, đủ 5 bước): **đạt**. Có thông báo từ framework về tối ưu import Lucide và phân loại route; build hoàn tất với mã thoát 0.
- Mỗi file được di chuyển đã được đối chiếu SHA-256 trước/sau; bao gồm bản sao lưu cá nhân và các bộ cài cũ.
- Rà soát danh sách Git không chứa dữ liệu cá nhân, bộ cài, database, thư viện, cache hoặc cấu hình hosting riêng trên máy.

Bộ cài và EXE 1.5.0 không được build lại trong lần sắp xếp này. Checksum giữ nguyên so với bản đã kiểm thử ngày 14/11/2026:

```text
e03fa117abf7d76e5e606e1e2a5f734699a3212550bec0a6268c6616223f6ede  KTASKS-Setup.exe
8975698dff986bd4c362149eae6595141d35b0034f9096e610df1a3c6240396f  KTASKS.exe
```

ZIP mã nguồn được tạo lại để chứa cấu trúc tài liệu và cấu hình mới. Checksum ZIP nằm trong SHA256SUMS.txt của bản phát hành.

Xem [kết quả kiểm thử ứng dụng 1.5.0](TEST-RESULTS.md) để biết phạm vi browser/native/SQLite và các phần kiểm tra thủ công còn lại. Không cài lại hoặc mở dữ liệu thật của ứng dụng trong lần chuẩn bị repository này.
