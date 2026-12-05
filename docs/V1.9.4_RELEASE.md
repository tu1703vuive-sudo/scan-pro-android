# V1.9.4 — Image Toolkit (PWA)

Trang Công cụ thêm nhóm Hình ảnh với 9 tiện ích: AI Scan HD, Chỉnh sửa ảnh, Xử lý hàng loạt, Đổi kích thước, Đổi định dạng, Nén ảnh, Khử bóng, Căn thẳng ảnh, Cắt ảnh. Giữ 11 công cụ V1.9.3, phần Tài liệu, IndexedDB, OCR, OAuth, luồng sao lưu. Không triển khai APK.

## Sử dụng
- Chọn một/nhiều ảnh từ máy hoặc ảnh đã chỉnh từ kho Scan Pro. Chọn radio một ảnh để xem thử. Xử lý tất cả áp dụng chung thông số; Scan HD có thể dùng ChatGPT tư vấn riêng từng ảnh ở Local, chỉ khi tích đồng ý gửi ảnh; không tự gửi ảnh trên GitHub Pages. Chưa nghiệm thu kết nối thật. Nếu tư vấn lỗi, bỏ chọn ChatGPT để chạy offline. Không tạo sinh chữ hoặc dấu.
- Chỉnh sửa: preset ảnh gốc/màu/xám/đen trắng/làm nét/khử bóng/Scan HD và Levels. Batch kết hợp preset, Levels, cắt, xoay, resize, định dạng và nén; thứ tự xử lý là cắt, hiệu chỉnh, xoay, resize, encode. Xem thử cần nhấn nút, không phải chỉnh realtime trong trình xem lớn. Trình xem cho phép zoom và chuyển nguồn/kết quả. Không tuyên bố khôi phục chi tiết đã mất hoặc bảo toàn màu tuyệt đối khi mã hóa mất dữ liệu.
- Cắt theo % lề, có tùy chọn tỷ lệ tâm 1:1, A4 dọc, 3:4, 4:3, 16:9. Căn thẳng bằng góc thủ công, không tự phát hiện góc nghiêng. PNG/WebP có thể giữ trong suốt trong các phép hình học; các bộ lọc scan làm nền trắng. JPEG luôn nền trắng. Lưu bản scan mới dùng pipeline JPEG hiện có, không bảo toàn trong suốt của bản tải xuống PNG/WebP trong ảnh xem/xuất PDF.
- Resize vừa khung, giữ tỷ lệ; A4/A5 theo DPI mục tiêu và hướng ảnh, không kéo giãn, không ghi metadata DPI, không mặc định phóng to. 600 DPI mục tiêu có thể bị giới hạn. Chỉ xuất một frame ảnh động, khả năng HEIC/HEIF/AVIF phụ thuộc trình duyệt. Nén JPG/WebP thử các mức chất lượng rời rạc, báo đạt/không đạt KB mục tiêu; không cam kết dung lượng hoặc chất lượng tối ưu. Nén giữ byte nguồn nếu cùng định dạng, kích thước và kết quả không nhỏ hơn. PNG không nén theo KB.
- Kết quả từng ảnh tải riêng hoặc ZIP đánh số; có thể lưu thành tài liệu mới. Không thay đổi file đầu vào, không sao chép OCR cũ vào bản ảnh mới. Lô xử lý tuần tự, giới hạn 80 ảnh, 100 MB đầu vào, 120 MB đầu ra, 4096 px cạnh dài và 12 triệu pixel/ảnh. Giới hạn chưa phải bảo đảm RAM cho mọi điện thoại.

## Thư viện và build
Image Toolkit không thêm phụ thuộc, dùng Canvas/OffscreenCanvas, worker hiện có và module scan/Levels sẵn có. Sau khi PWA cache thành công, xử lý ảnh offline không cần tải library riêng. PDF Toolkit vẫn giữ điều kiện tải thư viện của V1.9.3 (xem PDF-TOOLKIT-README.md); OAuth Local vẫn cần cấp quyền và Internet.

142 Node tests đạt, 1 test PDF-lib thật skip do vendor chưa có. 10 test mới gồm logic giới hạn, crop, rotation, resize, nén và wiring; không phải kiểm thử pixel end-to-end. Build thành công. Chromium localhost báo ERR_BLOCKED_BY_ADMINISTRATOR; chưa nghiệm thu UI, xử lý ảnh bằng Canvas thật, Android/iOS hoặc OAuth. Sao lưu ZIP trước khi cập nhật, giữ origin/scope. Không đưa tài liệu thật lên GitHub công khai.
