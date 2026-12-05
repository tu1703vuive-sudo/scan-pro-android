# V1.9.3 – PDF Toolkit

## Phạm vi
Trang Công cụ có tìm kiếm không dấu, nhóm PDF / Scan & OCR / Dữ liệu. Giữ các công cụ V1.9.2. Thêm sáu công cụ PDF có cửa sổ độc lập, nhập file hoặc chọn kho Scan Pro (tạo bản PDF tạm thời từ ảnh và OCR đã lưu). Không thay đổi schema DB, workflow Tài liệu, OCR hay OAuth. File nguồn không bị sửa; kết quả tải riêng. Có thể lưu PDF hoặc ảnh kết quả thành tài liệu ảnh mới (raster, không giữ lớp chữ của PDF); không ghi đè tài liệu cũ. ZIP nhiều PDF không nhập thành scan.

- Gộp: nhiều PDF, đổi thứ tự file, bỏ file.
- Tách: chọn `1-3, 5, 8-10`; trích xuất chung, mỗi khoảng một file ZIP, hoặc mỗi trang một PDF. Tránh trang trùng.
- Sắp xếp: chuyển trang lên/xuống, xoay, bỏ trang, xem trước trang riêng. Không raster hóa khi xuất.
- Xoay: 90 trái/phải hoặc 180 theo khoảng trang.
- Nén: mặc định tối ưu cấu trúc, giữ lớp chữ; chế độ raster 100/150/200 DPI JPEG có thể mất lớp chữ. Nếu không nhỏ hơn, trả lại byte nguồn. Không cam kết giảm theo %.
- PDF sang ảnh: JPG/PNG, chọn khoảng, DPI mục tiêu, nhiều trang ZIP. Giới hạn 4096 px cạnh dài / 12 triệu pixel mỗi trang. Nguồn 100 MB, 300 trang, kết quả 150 MB; máy ít RAM có thể phải chia nhỏ. Không hỗ trợ PDF mã hóa. File mới có thể không giữ bookmark, biểu mẫu, liên kết nội bộ, chữ ký số; không dùng làm bản thay thế tài liệu ký số.

## Cài thư viện
pdf-lib 1.17.1 (MIT), PDF.js/pdfjs-dist 4.10.38 (Apache-2.0; legacy build cho tương thích). Các API `copyPages`, `setRotation`, `getDocument` và `render` dùng theo tài liệu thư viện. Mã cục bộ không upload PDF. Khuyến nghị tự lưu trữ các thư viện để không chạy mã từ CDN khi xử lý tài liệu nhạy cảm.

**Do môi trường build không phân giải được registry.npmjs.org, hai thư viện chưa nằm trong ZIP này.**

- Gói nguồn: chạy `npm run vendor:pdf`, rồi `npm run build`. GitHub Actions đã bổ sung bước cài thư viện cố định và kiểm thử tích hợp thực. Khi dùng Pages bằng Actions, chọn nguồn GitHub Actions; push nội dung gói nguồn, không phải gói dist tĩnh. Lưu ý giữ nguyên origin/scope đã sử dụng.
- ZIP GitHub Pages tĩnh: upload như cũ; lần đầu dùng PDF Toolkit nếu chưa có `pdf-vendor`, sẽ hỏi quyền tải thư viện phiên bản cố định từ jsDelivr. Chế độ này cần Internet và phụ thuộc CDN; không bảo đảm offline, không khuyến nghị cho hồ sơ nhạy cảm. Không gửi file PDF lên CDN trong mã ứng dụng. Tự lưu trữ là lựa chọn ưu tiên.
- Local Windows/Android: script khởi động thử cài thư viện nếu thiếu. Có thể cài trước bằng `npm run vendor:pdf`. Local OAuth không cho tải mã PDF trực tiếp từ CDN; nếu không cài được, công cụ PDF sẽ báo lỗi, Scan/OCR cũ vẫn chạy.
- Khi tự lưu trữ, service worker cache tài nguyên PDF đã được dùng (có thể cần Internet lần đầu để cache các font/CMap/worker chưa sử dụng). Không khẳng định offline hoàn chỉnh khi chưa nghiệm thu.
- Nguồn: https://pdf-lib.js.org/docs/api/classes/pdfdocument ; https://mozilla.github.io/pdf.js/api/draft/module-pdfjsLib.html ; https://github.com/mozilla/pdf.js .

## Kiểm thử và cập nhật
132 tests Node đạt (121 hồi quy + 11 mới, gồm mock adapter), 1 integration với PDF-lib thật skip vì chưa tải được thư viện. Build copy static đạt. Browser smoke gặp ERR_BLOCKED_BY_ADMINISTRATOR ở localhost. Có script `tests/pdf_toolkit_browser.py` để nghiệm thu khi có vendor + browser. Chưa thực thi PDF Toolkit với thư viện thật, chưa nghiệm thu điện thoại/OAuth. Sao lưu ZIP trước khi cập nhật, không thay đổi origin/scope. Không tải hồ sơ thật hoặc bản sao lưu lên repo công khai.
