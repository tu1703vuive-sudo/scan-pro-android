# V1.9.10
resource-center.js quản lý danh mục và cache theo phiên bản, settings-center.js điều khiển tiến độ; dùng lại prepareOCRFiles và PDF vendor cache. Không đổi DB.

# V1.9.9
App shell cache theo release; PDF vendor cache riêng theo phiên bản thư viện và scope. ZIP store v1 kiểm tra cả central directory và EOCD, không đổi schema.

# V1.9.3
`pdf-toolkit.js` logic và adapter pdf-lib/PDF.js tải lười; `pdf-toolkit-ui.js` modal độc lập. `vendor-pdf.mjs` cài mã cố định; `sw.js` cache tài nguyên tự host đã dùng. Kết quả tải riêng hoặc lưu bản scan mới trong transaction; không đổi schema.

# V1.9.2
Page optional `ocrUseZones` lựa chọn OCR vùng; `usePageZones` kiểm tra cờ và khung bật; `hasPageOCR` đọc nội dung OCR toàn trang. Không đổi schema IndexedDB.

# Kiến trúc
Static PWA không dependency. app.js UI/state/adapter camera; engine.js thuật toán pixel thuần; processing.js decode, canvas, encode; worker.js chạy tác vụ ảnh và có fallback main thread; db.js IndexedDB với scope theo đường dẫn, store documents/pages/folders/settings, ảnh Blob, lưu page + doc trong transaction; export.js PDF JPEG + ZIP store/CRC32; sw.js cache theo scope và release. Ảnh gốc bất biến, page chứa quad/filter/rotation/max, processed/thumbnail. PDF A4/Letter hoặc theo ảnh, tùy chọn lớp OCR Unicode. Backup manifest v1 + ảnh; import kiểm tra CRC, metadata, remap ID và ghi transaction. Build.mjs copy app vào dist. Không có network upload tài liệu.

## V1.5 OCR
ocr.js tải Tesseract.js 6.0.1 / LSTM core 6.0.0 theo phiên bản cố định, ưu tiên ocr-vendor tự host, fallback CDN. Cache Storage riêng, service worker phục vụ đường dẫn ảo ocr-runtime. Hai mô hình gzip eng/vie có sẵn trong ocr-models. ocr-data.js chuẩn hóa văn bản và vùng dòng, tìm kiếm không dấu, gợi ý tên. OCR metadata là trường optional page.ocr, không đổi DB version. export.js tạo Type3 glyph rỗng + ToUnicode, lớp chữ vô hình theo vùng dòng; PDF ảnh bình thường giữ nguyên. Không upload ảnh. OCR sequential, lưu từng trang, hủy giữa các trang.

## V1.8
- zones.js pure layout/coordinate logic; zone-ui.js mount via app.js. Page optional fields zones, zoneLang, hdSources. DB schema unchanged. HD input photo Blobs are saved separately and included in ZIP. Word export supports zone-based header/footer columns.

## V1.8.2
- hybrid.js kiểm tra mã yêu cầu, tạo prompt và nhập JSON; hybrid-ui.js xuất ảnh cục bộ, mở ChatGPT bằng thao tác người dùng, xem trước và xác nhận. Không backend hoặc API key. OCR vùng và page giữ metadata model chatgpt/hybrid, không thay schema.
