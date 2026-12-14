# Cấu trúc dự án

## Mã nguồn được đưa lên GitHub

```text
ktasks/
├── app/              Trang và CSS
├── components/       Giao diện quản lý công việc
├── hooks/            Hooks React
├── lib/              Model, lưu trữ, màu và thiết lập view
├── desktop/          Entry frontend desktop
├── src-tauri/        Backend Rust, SQLite, icon và template bộ cài
├── db/, drizzle/     Schema và migration cho bản web
├── worker/           Entry web worker
├── public/, vendor/  Tài nguyên và mã nguồn có ghi nhận giấy phép
├── scripts/          Dev, build và đóng gói mã nguồn
├── tests/            Unit, browser và native QA
├── docs/             Hướng dẫn, thiết kế, kết quả kiểm thử
├── examples/         Ví dụ tích hợp
├── README.md
└── CHANGELOG.md
```

README và CHANGELOG nằm ở gốc để đọc trên GitHub. Các file cấu hình và dependency lockfile ở gốc để cài đặt và build từ một bản clone sạch.

## Thư mục trên máy

```text
D:\Personal Project\MYTASK\
├── ktasks/           Repository mã nguồn chính
├── releases/1.7.0/   Bộ cài, EXE, ZIP mã nguồn và checksum hiện tại
├── releases/1.6.0/   Bản phát hành trước được giữ nguyên
├── backups/          Bản sao lưu dữ liệu cá nhân
├── archive/          Project và bản phát hành cũ
├── logs/             Biên bản di chuyển, đối chiếu file
└── BAT-DAU-KTASKS.md
```

Trong mã nguồn, node_modules, .tools, outputs, desktop-dist và cache framework là dữ liệu cục bộ được .gitignore bỏ qua. GitHub Releases lưu file phân phối; bộ cài không nằm trong lịch sử Git.

Dữ liệu ứng dụng đang cài trong AppData không bị di chuyển. Không thay đổi app identifier, SQLite filename, workspace version hoặc registry identity khi sắp xếp repository.
