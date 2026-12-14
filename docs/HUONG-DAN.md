# KTask 1.7

Nếu dùng bản ứng dụng Windows, xem `HUONG-DAN-WINDOWS.md` để cài đặt và chuyển dữ liệu. Các hướng dẫn mở máy chủ và localStorage bên dưới dành cho bản website; các thao tác quản lý công việc dùng chung.

## Mở website

Nhấp đúp **Start-KTASKS.cmd**, giữ cửa sổ chạy mở, rồi truy cập **http://127.0.0.1:5173**. Nếu website đã chạy, chỉ cần mở hoặc tải lại tab. Ctrl+C trong cửa sổ máy chủ để dừng.

Mã nguồn ở thư mục `ktasks`. Bản Windows chạy trực tiếp với SQLite; bản web cục bộ chưa cấu hình hosting và đồng bộ trực tuyến.

## Điều hướng

- Sidebar bên trái: **Tổng quan**, **Công việc** (tất cả dự án), **Hôm nay**, **Docs** và danh sách dự án. Trên màn hình hẹp, nhấn nút menu góc trái để mở sidebar.
- Chọn dự án trong sidebar; dấu + cạnh **Dự án của bạn** để tạo dự án mới. Mỗi dự án có icon/màu và số công việc.
- Hai chế độ công việc **Danh sách / Board** dùng chung dữ liệu. Tab Bảng/Table đã được bỏ; lựa chọn Table cũ tự chuyển sang Danh sách. Tab **Tổng quan** trong dự án hiển thị thống kê riêng của dự án.
- Danh sách nhóm theo Đang làm, Tiếp nhận, Hoàn thành; nhấn tên nhóm để thu gọn hoặc mở ra.
- Tìm theo tên và mô tả, lọc trạng thái, bật/tắt Ẩn hoàn thành. Ctrl+K đưa con trỏ vào ô tìm kiếm ở khu vực công việc.

## Co giãn các khung

- Kéo đường chia giữa sidebar và nội dung, hoặc mép trái của panel chi tiết để đổi độ rộng.
- Trong Docs, kéo đường chia cây sổ ghi chú/danh sách trang và danh sách trang/vùng soạn thảo. Dùng nút **Hiện sổ ghi chú** nếu cây đang thu gọn.
- Nhấn vào đường chia để nhập độ rộng px, tăng/giảm hoặc chọn **Mặc định**. Nhấp đúp đường chia cũng khôi phục độ rộng mặc định.
- Dùng Tab đến đường chia, bấm ←/→ để chỉnh 10px, Shift + ←/→ để chỉnh 50px, Home để mặc định. Escape hủy thao tác kéo đang thực hiện.
- Độ rộng được nhớ trên máy, không nằm trong sao lưu JSON. Khi cửa sổ hẹp, khung tự thu để giữ chỗ cho nội dung; màn hình nhỏ dùng bố cục thu gọn.

## Thêm và sửa task ngay trên Danh sách

- Nhấn **Thêm công việc** hoặc dấu + của nhóm trạng thái để mở form thêm nhanh ngay trên màn hình. Điền tên, trạng thái, ưu tiên, hạn và trường tùy chỉnh, rồi nhấn **Thêm task** hoặc Enter. Escape/Hủy để đóng. Khi xem tất cả công việc, chọn dự án trong form.
- Nút **Mở biểu mẫu chi tiết** chuyển bản nháp đang nhập sang form đầy đủ để thêm ghi chú, subtask hoặc thông tin khác.
- Nhấn biểu tượng bút cạnh tên task để sửa tại chỗ. Enter/rời ô để lưu; Escape hủy phần tên đang sửa.
- Trạng thái, ưu tiên và dropdown chọn trực tiếp trên dòng. Menu ưu tiên và dropdown có nền trắng, nhãn màu riêng cho từng lựa chọn và dấu ✓ ở mục đang chọn. Nhấn vào hạn hoặc giá trị text/số/ngày để sửa; checkbox tick trực tiếp. Các thay đổi tự lưu.
- Nhấn tên task để mở panel chi tiết như trước.

## Cỡ chữ và bố cục cột

- Chọn **Cỡ chữ** phía trên danh sách: Nhỏ 14px, Vừa 16px hoặc Lớn 18px. Cỡ chữ tự nhớ trên máy.
- Kéo đường phân cách ở mép phải tiêu đề cột để đổi độ rộng. Nhấp đúp để vừa nội dung.
- Nhấn **Cột** để ẩn/hiện từng cột, nhập độ rộng bằng px, tự vừa hoặc khôi phục mặc định. Tên công việc luôn được giữ lại.
- Bố cục cột được nhớ riêng theo từng dự án, Công việc và Hôm nay. Đây là tùy chọn giao diện trên máy, không nằm trong file sao lưu JSON.
- Có thể dùng Tab đưa focus đến mép cột rồi bấm ←/→ để chỉnh 10px, Shift + ←/→ để chỉnh 50px, Enter để tự vừa nội dung.

## Sắp xếp và nhóm công việc

- Nhấn nút sắp xếp trên thanh công cụ, chọn **Cột sắp xếp** và **Tăng dần/Giảm dần**. Giá trị trống luôn nằm cuối. Hỗ trợ các trường tùy chỉnh của dự án.
- Menu **Nhóm** chọn trạng thái, ưu tiên, dự án, hạn hoặc trường tùy chỉnh. **Không nhóm** gom toàn bộ công việc vào một nhóm. List và Board dùng chung lựa chọn này.
- Thêm công việc từ dấu + của nhóm sẽ điền sẵn giá trị nhóm. Kéo thẻ Board sang nhóm khác sẽ đổi trường đang dùng để nhóm.
- Chuyển task sang dự án khác có thể bỏ giá trị trường không tương thích; ứng dụng hỏi xác nhận trước khi thực hiện.
- Cách sắp xếp và nhóm được nhớ riêng cho từng dự án trên máy.

## Docs — ghi chú dự án

- Mở **Docs** trên sidebar. Mỗi dự án hiện có hoặc mới tạo tự có một sổ, với mục **Chung** và trang **Tổng quan** ban đầu. Ghi chú bản cũ được giữ nguyên trong Chung.
- Chọn dự án → mục → trang. **Thêm mục** để phân loại; bút cạnh tên mục để đổi tên. Xóa mục sẽ chuyển các trang sang một mục còn lại.
- **Thêm trang** tạo ghi chú trong mục hiện tại. Sửa tiêu đề trực tiếp; menu **Mục của trang** chuyển sang mục khác trong cùng dự án. Có nút nhân bản, xóa và hoàn tác xóa trang.
- Ribbon hỗ trợ heading 1–6, font/cỡ chữ, đậm/nghiêng/gạch chân/gạch ngang, màu chữ/tô sáng, danh sách, checklist, căn lề/thụt dòng, trích dẫn/code và đường phân cách.
- **Liên kết** chấp nhận http/https/mailto. **Bảng** mở hộp chọn số hàng/cột và hàng tiêu đề; xem các thao tác bảng bên dưới.
- **Ảnh** hoặc dán/kéo ảnh PNG, JPG, WebP vào trang; ảnh được tối ưu và nhúng offline. File đầu vào tối đa 8 MB/40 megapixel, cạnh dài tối đa 1400px sau tối ưu.
- Ctrl+B/I/U định dạng, Ctrl+Z/Y hoàn tác/làm lại. Ô tìm hoặc Ctrl+K tìm toàn bộ tiêu đề/nội dung Docs theo dự án. Nút thu gọn cây giúp mở rộng vùng nhập liệu.
- Nội dung tự lưu và có trong SQLite/JSON. Trang tối đa 100.000 ký tự, dữ liệu định dạng tối đa 4 MB; tổng workspace tối đa 15 MB. Bản web còn phụ thuộc dung lượng lưu trữ của trình duyệt. Dùng bản Windows cho nhiều ảnh/ghi chú.

## Bảng trong Docs

1. Nhấn **Bảng**, chọn số hàng/cột từ 1 đến 30 và bật/tắt hàng đầu là tiêu đề → **Chèn bảng**.
2. Đặt con trỏ vào bảng để hiện **Công cụ bảng**. Menu **Chọn ô** cho phép chọn hàng, cột, toàn bảng hoặc **Chọn vùng ô…** theo số hàng/cột đầu và cuối (bắt đầu từ 1). Cũng có thể kéo chuột qua nhiều ô.
3. Chọn ít nhất hai ô liền nhau rồi nhấn **Gộp ô**. Đặt con trỏ trong ô đã gộp rồi nhấn **Tách ô**. Nội dung các ô được giữ trong ô đầu khi tách; thao tác này không tự phân chia lại từng đoạn về vị trí trước khi gộp. Dùng **Hoàn tác** nếu muốn phục hồi chính xác bảng trước đó.
4. **Hàng & cột** thêm trước/sau, xóa hàng/cột đang chọn, bật/tắt hàng đầu/cột đầu/ô tiêu đề hoặc xóa bảng. Ctrl+Z/Y hoàn tác/làm lại.
5. **Định dạng** áp dụng cho các ô đang chọn: nền, màu/kiểu/độ dày viền, đệm, căn ngang và căn dọc. Có xem trước và **Xóa định dạng ô** để bỏ kiểu riêng, giữ nội dung.
6. Nhập **Rộng cột** hoặc **Cao hàng** bằng px. Giá trị **0** để tự động. Rộng áp dụng cho các cột được chọn xuyên suốt bảng; cao áp dụng cho các hàng được chọn. Nội dung dài vẫn có thể làm hàng cao hơn giá trị đặt. Kéo mép cột trong bảng cũng đổi độ rộng.

Định dạng được tự lưu ngay, nhấn **Xong** để đóng hộp thoại. Gộp ô, màu, viền và kích thước bảng có trong JSON sao lưu. Bản 1.7 đọc được ghi chú cũ; nên mở bản sao có định dạng nâng cao bằng 1.7 trở lên.

## Word wrap và màu hàng theo điều kiện

- Mở **Cột**. Nhấn biểu tượng **Xuống dòng** cạnh Tên công việc hoặc cột text để bật/tắt word wrap. Văn bản sẽ xuống dòng theo độ rộng cột, không bị cắt dấu ba chấm.
- Khi sửa một cột text có word wrap, có thể nhập nhiều dòng. Thiết lập wrap được nhớ riêng cho dự án trên máy này.
- Trong dự án, nhấn **Định dạng màu hàng** (biểu tượng thùng sơn cạnh Cột), rồi **Thêm quy tắc hàng**.
- Chọn cột, điều kiện, giá trị và màu. Ví dụ **PMIS → Bằng → Đã tick → màu tím**.
- Quy tắc khớp đầu tiên được ưu tiên. Có thể bật/tắt, sắp lên/xuống hoặc xóa từng quy tắc. Nhấn **Lưu định dạng** để áp dụng.
- Hàng task và các subtask bên dưới dùng nền nhạt của màu đã chọn để giữ chữ dễ đọc. Checkbox của cột tùy chỉnh luôn canh giữa.

## Công việc và panel chi tiết

Nhấn tên công việc để mở panel bên phải. Trên điện thoại, panel mở toàn màn hình và có nút Đóng/Escape.

Hai nút ở góc trên trái panel dùng để **đóng chi tiết** và **mở rộng/thu gọn**. Đóng panel đưa con trỏ bàn phím về task vừa mở.

- Sửa tên, nhấn Enter hoặc rời ô để lưu. Tên rỗng không được lưu. Escape hủy phần tên đang sửa.
- Ghi chú được lưu khi rời ô; đổi trạng thái, hạn, ưu tiên, dự án và giá trị trường tùy chỉnh được lưu ngay.
- Trong Board hoặc form chi tiết, điền biểu mẫu rồi nhấn **Tạo công việc**. Đóng biểu mẫu có thay đổi chưa lưu sẽ yêu cầu xác nhận.
- Tích vòng tròn cạnh tên để hoàn thành/mở lại; Board hỗ trợ kéo thả và menu chọn trạng thái.
- Xóa công việc có xác nhận; nút **Hoàn tác** khôi phục cả công việc và các công việc con.

## Subtask — công việc con

Trong **Danh sách**, công việc con hiển thị ngay dưới task cha, mặc định đang bung. Nhấn mũi tên trước task cha để bung/thu, hoặc nút ở tiêu đề cột tên để bung/thu tất cả.

- Tick vòng tròn trước công việc con để hoàn thành/mở lại.
- Sửa trực tiếp tên công việc con; nhấn Enter hoặc rời ô để lưu. Escape hủy phần đang sửa.
- Rê chuột vào task cha, nhấn dấu + cạnh tên để thêm công việc con; Enter để lưu, Escape để hủy.
- **Ẩn hoàn thành** cũng ẩn các công việc con đã xong trong danh sách. Những cột công việc con chưa có dữ liệu hiển thị dấu gạch ngang.

Trong panel, kéo xuống **Công việc con**:

1. Nhập tên, nhấn Enter hoặc **Thêm**.
2. Tích checkbox để hoàn thành/mở lại.
3. Sửa tên, nhấn Enter hoặc rời ô để lưu.
4. Dùng nút lên/xuống để sắp xếp; biểu tượng thùng rác để xóa có xác nhận.

Có tiến độ x/y trong panel và cạnh tên công việc ở các chế độ xem. Công việc con là danh sách một cấp nằm trong công việc cha, có tên và trạng thái hoàn thành riêng. Trạng thái của công việc cha được bạn chủ động đặt; hoàn thành công việc con không tự đổi trạng thái cha. Dashboard thống kê công việc cha.

## Đổi vị trí cột và màu ưu tiên

- Kéo biểu tượng chấm ở tiêu đề cột để đổi vị trí, kể cả cột Tên công việc. Có thể dùng **Alt + ←/→** hoặc nút lên/xuống trong menu **Cột**. Task và subtask cùng đổi vị trí ô.
- Trong **Tùy chỉnh trường** hoặc **Cài đặt & dữ liệu**, chọn màu cho từng mức **Cao/Trung bình/Thấp**. Nhấn Lưu cấu hình nếu đang sửa trong biểu mẫu dự án.
- Board dùng màu nền nhạt theo màu của nhóm: trạng thái, ưu tiên, dự án hoặc lựa chọn dropdown. Màu ưu tiên có trong file sao lưu JSON; các thiết lập hiển thị nằm trên máy.

## Icon và màu dự án

Nhấn dấu ba chấm cạnh tên dự án → chọn **icon** từ 12 biểu tượng và chọn **màu** từ bảng màu hoặc bộ chọn màu tùy ý → **Lưu dự án**. Có thể chọn ngay khi tạo dự án. Icon/màu hiển thị ở sidebar dự án, tiêu đề và các thẻ dự án trên Dashboard.

Xóa dự án cần xác nhận và sẽ xóa mọi công việc cùng subtask trong dự án. Có thể Hoàn tác ngay từ thông báo.

## Trường và quy tắc màu

Chọn dự án → **Tùy chỉnh trường**. Hỗ trợ văn bản, số, ngày, dropdown, checkbox; thêm, đổi tên, sắp xếp và xóa. Kiểu của trường đã tạo giữ cố định để bảo toàn dữ liệu.

Màu theo điều kiện áp dụng quy tắc khớp đầu tiên: bằng, chứa, lớn hơn/nhỏ hơn, trước/sau ngày tùy kiểu. Màu trạng thái có trong Cài đặt & dữ liệu. Chọn **Danh sách** để xem/sửa các giá trị ngay trong ô; panel chi tiết cũng có các trường này.

Với dropdown, mỗi lựa chọn có ô màu cạnh tên. Nhấn ô màu để xem 12 màu gợi ý, bộ chọn màu tùy ý hoặc nhập mã HEX. Ở dòng **Thêm lựa chọn**, chọn màu, nhập tên rồi nhấn **Thêm** hoặc Enter. Nhấn **Lưu cấu hình** để áp dụng. Quy tắc màu nâng cao nằm trong phần thu gọn bên dưới; chữ trên nhãn tự chuyển đen/trắng để dễ đọc.

## Lưu, sao lưu và khôi phục

Dữ liệu lưu trong localStorage của trình duyệt theo địa chỉ truy cập. Dùng cùng `http://127.0.0.1:5173` và cùng trình duyệt để thấy dữ liệu cũ. `localhost` và `127.0.0.1` là hai vùng lưu riêng. Bản này chưa đồng bộ giữa các thiết bị; nên thường xuyên xuất sao lưu.

Nhấn **Cá nhân** trên thanh trên để mở Cài đặt & dữ liệu:

- **Xuất sao lưu**: JSON gồm toàn bộ dự án, icon/màu, công việc, subtask và trường.
- **Nhập sao lưu**: xác thực trước khi thay thế, tự tải bản sao trước khi khôi phục.
- **Dọn dữ liệu mẫu**: xóa 3 dự án mẫu và mọi công việc thuộc chúng, giữ dự án tự tạo, tự xuất sao lưu trước khi xóa.

Dữ liệu bản cũ vẫn được đọc bình thường, icon chưa chọn dùng mặc định Thư mục và công việc chưa có subtask giữ nguyên. Nếu dữ liệu lỗi, ứng dụng giữ bản gốc và đưa ra lựa chọn khôi phục. Nếu không thể lưu, ứng dụng báo để bạn xuất sao lưu.

## Phát triển và kiểm thử

Node.js >=22.13, pnpm 11.25.0.

```powershell
pnpm install
pnpm dev --host 127.0.0.1
pnpm typecheck
pnpm test
pnpm build
```

Build nằm ở `dist/`. Có thể dùng `pnpm start --port 5173` để chạy output đã build; dừng máy chủ dev đang dùng cổng này trước.

Kiểm thử trình duyệt dùng Playwright và Edge:

```powershell
$env:MYNOTE_PLAYWRIGHT = 'C:\duong-dan\node_modules\playwright'
pnpm test:e2e
node tests/focus-preview.mjs
```

Kiểm thử tạo browser context riêng, không sửa dữ liệu cá nhân. Giao diện dùng Segoe UI/Arial có sẵn trên máy; tài nguyên cũ được giữ kèm giấy phép để phục vụ các bản thiết kế trước.
