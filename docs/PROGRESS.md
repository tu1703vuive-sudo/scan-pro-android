# V1.9.10
Settings & Resource Center, 179 pass, 1 skip; build đạt; chưa nghiệm thu thiết bị.

# V1.9.9
Ổn định hóa V1.9.8, 171 pass, 1 skip, build đạt. Chờ nghiệm thu thật trước V2.0; chưa APK.

# V1.9.8
Hoàn thành mã UI/UX tool-first và build PWA. Bỏ qua V1.9.6 và V1.9.7. Chờ nghiệm thu trên thiết bị, tiếp theo V1.9.9 kiểm thử tổng thể. Chưa APK.

# V1.9.5
153 tests đạt + 1 PDF thật skip; build và XLSX roundtrip đạt. Chưa nghiệm thu browser/OAuth thật.

# V1.9.3
Mã 6 công cụ đã tích hợp; 132 tests đạt, 1 integration skip; build đạt; vendor npm và browser localhost bị chặn. Chờ nghiệm thu thực tế.

# V1.9.2
121/121 Node tests, build đạt; browser smoke chặn localhost. Xem V1.9.2_RELEASE.md.

# V1.9.1
118/118 Node tests, build đạt; xem V1.9.1_RELEASE.md. Browser smoke chặn localhost; chưa nghiệm thu UI/OAuth thật.

# V1.9.0
Đã viết mã workflow mới, build thành công; 113/113 unit test, chờ nghiệm thu thực tế.

# V1.8.6

Multi-method Studio và prompt mẫu đã build. 106/106 unit tests; chưa nghiệm thu UI hoặc AI thật.

# V1.8.5

Studio đã triển khai và build; 98/98 tests; render và trích xuất PDF vector thành công. Chưa nghiệm thu trình duyệt/thiết bị thật/ChatGPT.

# V1.8.4

Đã thêm mã runtime OAuth local, OCR toàn ảnh và phạm vi vùng; kiểm thử giả lập. Chờ nghiệm thu tài khoản thật/Android; GitHub Pages vẫn thủ công.

# V1.8.3

Đã triển khai OCR ChatGPT theo phạm vi, 80/80 tests. Chờ nghiệm thu điện thoại. Chưa kết nối Plus tự động.

# V1.8.1

Đã triển khai OCR Precision và Word; 66/66 unit tests; còn nghiệm thu OCR trên PWA và thiết bị thật.

# V1.7.3 – Sửa trích xuất thông tin hành chính và đánh giá OCR. Nhận nhãn lỗi dấu, giữ nguyên văn bản và số hiệu, gợi ý loại/ngày cần đối chiếu. Tesseract thông minh thử tối thiểu hai lượt văn bản hành chính, đánh giá ký tự ngoài bảng chữ Việt. Không thay mô hình, không tự sửa nội dung. 51/51 unit tests; chưa kiểm tra OCR trên ảnh gốc người dùng hoặc thiết bị thật. Không đổi DB.

# V1.7.2

Đã thay preview bằng Canvas trực tiếp và rút gọn Levels; 48/48 tests, build đạt. Chưa nghiệm thu UI thiết bị.

# V1.7.1

Levels đã viết mã và build; 46/46 tests. Chưa nghiệm thu giao diện thực tế.

# V1.7

Hoàn thành mã adapter Paddle thử nghiệm, admin metadata, Word OOXML. Chưa nghiệm thu Paddle, offline, UI, bảng phức tạp. 40/40 unit tests.

# V1.6.1
OCR resource status, download paths and cache-only smoke test implemented; browser and phone validation pending.

# V1.6 OCR Pro

Implemented Tesseract multi-pass and region OCR. Browser test blocked. PaddleOCR deferred.

# Tiến độ
V1.0.0: code cốt lõi, build, unit test, PDF/ZIP external validation hoàn thành. Camera, giao diện, IndexedDB, backup restore và PWA offline có code nhưng chưa được chạy end-to-end do Chromium localhost bị chặn. Chưa deploy GitHub Pages, chưa tạo APK. Cần kiểm tra V1.0 trên Chrome Android, Safari iOS, desktop, sau đó ưu tiên V1.1 sửa lỗi thực tế.

V1.0.1: người dùng xác nhận V1.0 hoạt động. Tăng padding trắng và vùng chạm bốn góc theo phản hồi trên điện thoại; 7/7 unit test, build đạt. Chưa kiểm thử touch thực tế. Không đổi schema IndexedDB.

V1.0.2: bổ sung phạm vi xuất một trang, khoảng trang, tất cả; 10/10 unit tests, build đạt. Browser smoke bị chặn tại localhost. Không đổi database.

V1.1.0: hoàn thành mã nguồn tối ưu nhận diện theo đường bao, chất lượng, chống trùng, kính lúp, bộ lọc và camera. 15/15 unit test, build/syntax đạt. Browser smoke bị chặn localhost. Chưa xác nhận chất lượng/tốc độ thực tế trên Android/iOS. Tiếp theo nghiệm thu V1.1 rồi OCR V1.5.

V1.5.0: mã nguồn OCR Studio, UTF-8 TXT, Unicode searchable PDF, tìm kiếm, chỉnh văn bản, cache runtime, backup OCR đã hoàn thành. 21/21 tests, build, kiểm tra Poppler và mẫu native Tesseract đạt. Chromium bị chặn; chưa kiểm thử WASM OCR trên web/offline. Tiếp theo nghiệm thu trên thiết bị và V2.0 PDF Studio.

## V1.8
- Đã viết code Smart Scan 6 vùng, HD 3 ảnh ghép crop thủ công, Word theo vùng; chưa nghiệm thu trên điện thoại.
- Tiếp theo: kiểm thử thực tế, căn nối tự động, OCR bố cục/bảng, chất lượng OCR.

## V1.8.2
- Đã thêm luồng ChatGPT OCR thủ công, chưa thực hiện API. 75/75 tests; build đạt; browser bị chặn. Chờ kiểm thử thiết bị và tài liệu thực.
