# V1.9.5 — AI Toolkit

PWA/Local, không APK. Thêm nhóm AI & văn bản, 9 công cụ độc lập, tổng 29 tiện ích. Không đổi IndexedDB, ảnh gốc, các công cụ PDF/Image hoặc workflow tài liệu. Tệp đầu ra tải xuống, không ghi ngược vào tài liệu đang có.

## Dùng công cụ
- Mở Công cụ → AI & văn bản. Chọn tệp PDF/ảnh/TXT, dán nội dung hoặc dùng kho Scan Pro (ảnh đã xử lý hoặc OCR đã lưu). Đọc chữ PDF/TXT sử dụng PDF.js, OCR offline dùng Tesseract; trang không có lớp chữ được đánh dấu, chọn OCR offline để nhận diện. PDF có chữ phức tạp có thể sai thứ tự đọc. PDF hỗn hợp ảnh/chữ chỉ OCR trang không có chữ; cần đối chiếu. Giới hạn 20 tệp, 40 MB, 50 trang đọc, 30.000 ký tự mỗi văn bản; ảnh gửi AI giới hạn 20 ảnh/20 MB sau chuẩn bị, cạnh dài 2400 px. Chia nhỏ tài liệu lớn. TXT chọn Đọc chữ PDF/TXT trước khi dùng AI.
- ChatGPT OCR nhận diện nguyên ảnh. Số hóa văn bản / PDF sang Word dùng kết quả chữ đọc/OCR hoặc AI, xuất DOCX thực, không dựng nguyên bảng, vị trí dấu và bố cục phức tạp. Kiểm tra và chỉnh sửa trước khi xuất. Không tự ghi vào OCR kho tài liệu.
- Ảnh sang Excel: ChatGPT trả TSV (TAB giữa các ô); dán hoặc nhận trực tiếp ở Local, kiểm tra bảng, chỉnh lại nội dung rồi xuất XLSX thật. Tất cả ô là chuỗi để giữ mã 0 đầu, số liệu nguyên văn và tránh thực thi công thức từ nguồn. Không tự nhận biết cấu trúc bảng bằng OCR chữ thuần; bảng nhiều trang/ô gộp cần kiểm tra. Xuất giới hạn 2.000 dòng, 80 cột, 4.000 ký tự/ô và tổng 30.000 ký tự trên UI. Một sheet, không giữ định dạng gốc hoặc công thức.
- So sánh văn bản chạy offline, so sánh từng dòng bằng LCS, đánh dấu thêm/bỏ. Không phải phân tích tương đương ngữ nghĩa; tối đa 1.500 dòng mỗi bên. Trích xuất hành chính offline dựa trên quy tắc sẵn có (loại, số hiệu, ngày, cơ quan, trích yếu), có cảnh báo đối chiếu. Không tự sửa văn bản.
- Dịch (Việt/Anh/Trung/Nhật/Hàn), tóm tắt, chính tả và trích xuất bằng AI: kết quả văn bản có thể sửa, sao chép, xuất TXT. Không có model dịch/tóm tắt offline mới.

## ChatGPT
GitHub Pages dùng chuyển giao thủ công: sao chép yêu cầu (bao gồm văn bản nguồn nếu đã nhập), mở ChatGPT, tự đính kèm ảnh/PDF được phép chia sẻ, sau đó dán kết quả. Có nút chuẩn bị ảnh (nhiều ảnh ZIP cần giải nén trước khi đính kèm). Không tự upload. Local dùng OAuth sẵn có, chỉ gửi khi người dùng tích đồng ý. Có chế độ chỉ văn bản; bổ sung hỗ trợ mảng ảnh rỗng trong runtime để dùng cùng Responses flow. Model mặc định là model đầu tiên được trả về trong danh sách cấp quyền. Không tự chuyển sang API key; không thay đổi cơ chế xác thực hoặc lưu token. Chưa nghiệm thu kết nối thật, không cam kết hỗ trợ Plus trực tiếp.

Không bổ sung thư viện mới. PDF.js và Tesseract vẫn cần tải tài nguyên nếu chưa có. File XLSX tạo trực tiếp bằng ZIP/OpenXML sẵn có. Không cần ExcelJS.

## Kiểm thử
153 Node tests đạt, 1 PDF thật skip (thiếu thư viện). 11 test mới (10 AI Toolkit + 1 mock text-only OAuth); các test cache version cũ được cập nhật. XLSX mẫu được mở lại bằng openpyxl, kiểm tra mã 001, tiếng Việt và chuỗi bắt đầu bằng dấu =. Build thành công. Browser smoke thất bại tại bước mở localhost do ERR_BLOCKED_BY_ADMINISTRATOR; chưa nghiệm thu UI, PDF/OCR thật, ChatGPT thật hoặc điện thoại. Không đưa tài liệu người dùng vào release. Sao lưu ZIP trước cập nhật và giữ origin/scope.
