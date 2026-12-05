## V2.0.0 – Camera thủ công & Android Native Connect (thử nghiệm)

- Tắt tự chụp mặc định và chuyển cài đặt cũ một lần.
- APK bổ sung kết nối ChatGPT bằng runtime native, cần nghiệm thu trên điện thoại. PWA vẫn dùng Local/thủ công/offline.

# Scan Pro V1.9.15 — Filter Cancel

Thêm Hủy trong Bộ lọc → Xem lớn; khôi phục bản nháp lúc mở. Xong giữ thay đổi.

# Scan Pro V1.9.13 — Mobile Zone OCR

Tối ưu màn hình OCR vùng cho điện thoại: thanh vùng, zoom, chế độ kéo khung/di chuyển, cài đặt thu gọn, thanh lưu.

# Scan Pro V1.9.12 — Camera to Filter

Chụp xong mở ngay Bộ lọc. Lưu & chụp tiếp giữ cùng tài liệu. Xem docs/V1.9.12_RELEASE.md trong gói nguồn.

# Scan Pro V1.9.10 — Settings & Resource Center

Nâng cấp từ V1.9.9. PWA, chưa APK. Giữ 29 tiện ích, Công cụ mặc định, DB/manifest và ảnh gốc.

## Cài đặt
- Bốn tab: Giao diện (theme sáng/tối/hệ thống, scan, bộ lọc, độ phân giải, khổ PDF), ChatGPT OCR, Thư viện, Dữ liệu (backup, restore, lưu trữ, cài PWA).
- ChatGPT OCR: Pages ghi rõ chuyển giao thủ công; Local giữ xác thực cũ, nút kiểm tra kết nối và danh sách model runtime, lựa chọn model ưu tiên. Lưu mặc định loại văn bản và bỏ qua trang đã OCR (bật mặc định, có thể tắt trong hộp OCR). OCR hàng loạt Local báo số trang đã xử lý, thành công và lỗi. Không tự gửi ảnh, không đổi cơ chế xác thực, không lưu token trong browser. ChatGPT model chạy từ xa, không tải model ChatGPT xuống máy.
- Thư viện: 7 gói độc lập gồm runtime Tesseract, Fast Việt/Anh, Best INT Việt/Anh, pdf-lib và PDF.js lõi (2 file). Hiển thị dung lượng đã cache, số file, trạng thái từng file, tiến độ tải theo file và byte thực nhận; không có Content-Length thì hiển thị tải không xác định và số byte đã nhận. Nút tải riêng, gói khuyên dùng và tất cả; tải lại chỉ bổ sung file thiếu hoặc lỗi. Trong lúc tải giữ trang Cài đặt; không có tải nền hoặc hủy giữa file. File đã lưu vẫn được giữ khi lỗi. Fast models có sẵn trong bản phân phối, được đưa vào OCR cache khi chuẩn bị.
- PDF tải ưu tiên tài nguyên tự host, Pages hỏi quyền dùng CDN ghim phiên bản nếu thiếu, lưu trong cache PDF riêng theo scope. Local không fallback CDN PDF; chạy `npm run vendor:pdf` trước. PDF.js core không bao gồm toàn bộ CMap/font; PDF đặc biệt có thể cần tài nguyên bổ sung từ bản tự host. PaddleOCR vẫn thử nghiệm: tải/khởi tạo bằng SDK, không có tổng byte đáng tin cậy; chỉ kiểm tra mẫu và báo lỗi. Không tự gọi Paddle khi tải tất cả. Mục kiểm tra Tesseract và sửa cache vẫn giữ ở phần nâng cao.
- Trạng thái đủ file không phải xác nhận chất lượng OCR hay chức năng PDF. Cache có thể bị hệ điều hành/trình duyệt thu hồi. Không thay đổi dữ liệu tài liệu.

## Kiểm thử thực hiện
- npm test: 179 pass / 0 fail / 1 skip (PDF thực thiếu thư viện). 8 test mới về tải riêng, tiến độ, trạng thái, cache PDF, chặn fallback Local và wiring.
- npm run build: đạt. node --check: đạt; db.js và manifest giống V1.9.9.
- Browser smoke: ERR_BLOCKED_BY_ADMINISTRATOR tại localhost; chưa nghiệm thu thao tác giao diện, tải CDN thật, PDF thực, OCR WASM thực hoặc OAuth thật. Kiểm thử tải tài nguyên mới dùng mock; không đóng gói giả thư viện.

## Cập nhật
Sao lưu ZIP trước khi cập nhật, giữ nguyên địa chỉ/scope, ghi đè file tĩnh trong gói Pages hoặc dùng mã nguồn. Không xóa dữ liệu website. Mở Cài đặt > Thư viện > Kiểm tra, tải gói khuyên dùng hoặc từng gói, thử OCR từ cache và PDF bằng tài liệu không nhạy cảm. Nếu cần PDF font/CMap đầy đủ, dùng workflow tự host của mã nguồn.

### V1.9.12
OCR theo 6 vùng và OCR bằng ChatGPT trong Bộ lọc. Lưu ảnh trước OCR, quay lại Bộ lọc sau nhận diện; giữ kết quả OCR khi lưu mà không đổi thông số ảnh. ChatGPT trong APK vẫn chuyển giao thủ công.

## V1.9.16 — Saturation
Thêm Bão hòa màu 0–200% trong Levels. Mặc định 100%; giữ 100% khi cần giữ màu mực gốc.
