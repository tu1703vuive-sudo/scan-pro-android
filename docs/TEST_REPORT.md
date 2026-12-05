# V1.9.10
179 pass, 0 fail, 1 skip; 8 test mới mock tài nguyên. Build/syntax/db/manifest đạt. Browser ERR_BLOCKED_BY_ADMINISTRATOR. Xem V1.9.10_RELEASE.md.

# V1.9.9
171 pass, 0 fail, 1 skip PDF thật. 10 test mới ZIP và cache/manifest. Build, syntax, so sánh db.js và manifest đều đạt. npm pack pdf-lib thất bại; Chromium chặn localhost. Xem V1.9.9_RELEASE.md.

# V1.9.8
161 pass, 0 fail, 1 skip PDF thật; 8 test mới. Build và syntax pass. Browser smoke ERR_BLOCKED_BY_ADMINISTRATOR tại localhost; chưa kiểm thử giao diện, PDF/OCR/OAuth thực. Xem V1.9.8_RELEASE.md.

# V1.9.3
132/132 test đã chạy đạt + 1 skip (dependency thực chưa tải). 11 test mới logic/mock, không khẳng định kết quả PDF thực tế. npm vendor không có DNS; browser ERR_BLOCKED_BY_ADMINISTRATOR. Build đạt.

# V1.9.2
121/121 Node tests (3 mới), build đạt. Browser smoke ERR_BLOCKED_BY_ADMINISTRATOR, chưa nghiệm thu UI/OAuth.

# V1.9.1
118/118 Node tests, build đạt; xem V1.9.1_RELEASE.md. Browser smoke chặn localhost; chưa nghiệm thu UI/OAuth thật.

# V1.9.0
113/113 Node tests pass; build pass; browser smoke ERR_BLOCKED_BY_ADMINISTRATOR at localhost. Không xác nhận OAuth/thiết bị thật. Xem V1.9_RELEASE.md.

# V1.8.6

106/106 Node tests (98 hồi quy + 8 mới): thứ tự, gộp phương pháp, ảnh nguồn/mực màu, pixel kết hợp, kiểm tra đề xuất AI, giữ lựa chọn thủ công, prompt và wiring. Build thành công. Browser smoke: ERR_BLOCKED_BY_ADMINISTRATOR ở localhost, chưa chạy được UI. Không gọi ChatGPT thật.

# V1.8.5

98/98 Node tests đạt; PDF vector mẫu được render và trích xuất tiếng Việt bằng Poppler. Build thành công. Browser smoke test thất bại ở bước mở localhost do ERR_BLOCKED_BY_ADMINISTRATOR, không phải kết quả kiểm thử chức năng. OAuth thật chưa thử.

# V1.8.4

89/89 Node tests (80 hồi quy, 9 mới); OAuth PKCE/JWKS, scope, Unicode SSE, lỗi quota/truncated response, whole-image admin/other, Word và bridge HTTP loopback kiểm tra Origin/Host, mock Responses request. Không có tài khoản thật; endpoint OAuth không truy cập được trong môi trường này. Browser/Android chưa nghiệm thu.

# V1.8.3

80/80 Node tests, build và node --check đạt. 5 test mới về chọn vùng, phân biệt mã, prompt crop, giữ kết quả vùng khác và wiring UI. Browser smoke bị chặn localhost (ERR_BLOCKED_BY_ADMINISTRATOR), chưa kiểm thử giao diện thật.

# V1.7.3 – Sửa trích xuất thông tin hành chính và đánh giá OCR. Nhận nhãn lỗi dấu, giữ nguyên văn bản và số hiệu, gợi ý loại/ngày cần đối chiếu. Tesseract thông minh thử tối thiểu hai lượt văn bản hành chính, đánh giá ký tự ngoài bảng chữ Việt. Không thay mô hình, không tự sửa nội dung. 51/51 unit tests; chưa kiểm tra OCR trên ảnh gốc người dùng hoặc thiết bị thật. Không đổi DB.

# V1.7.2

48/48 Node tests đạt, bao gồm 2 test mới về LUT live, buffer reuse và wiring slider. Build và syntax đạt. Browser smoke đã cập nhật kiểm tra pixel Canvas trước/sau input, lưu rồi mở lại; chạy bị chặn ở localhost ERR_BLOCKED_BY_ADMINISTRATOR trước khi đến UI. Không xác nhận tốc độ/hiệu quả touch thực tế.

# V1.7.1

46/46 node tests, build và kiểm tra cú pháp đạt. Browser smoke thất bại tại localhost ERR_BLOCKED_BY_ADMINISTRATOR; không chạy được luồng UI. Các test bổ sung kiểm tra LUT, gamma, alpha, chuẩn hóa, histogram/auto và wiring.

# V1.7

40/40 unit tests; build và syntax PASS. 3 DOCX mở được bằng python-docx, CRC đúng, layout render LibreOffice 2 trang. Browser smoke BLOCKED ERR_BLOCKED_BY_ADMINISTRATOR, Paddle runtime chưa tải được. Xem V1.7_RELEASE.md.

# V1.6.1
33/33 Node tests passed, including 5 new mocked resource tests. Build and JS syntax pass. Chromium blocked by administrator on localhost; no browser OCR verification. DNS blocked external model/runtime downloads.

# V1.6 test report

28/28 passed. Build and syntax OK. Browser localhost blocked. Native synthetic sample only: see V1.6_RELEASE.md.

# Test report V1.1.0
- `npm test`: 15/15 PASS (10 regression + 5 new: rotated/dark paper, flat bright frame rejection, quality gates, fingerprint/smoothing, shadow/ink/color preservation).
- `npm run build`: PASS.
- `node --check app/*.js` (each JS file): PASS.
- `python tests/browser_smoke.py`: BLOCKED at first navigation, `net::ERR_BLOCKED_BY_ADMINISTRATOR` on localhost. No browser test passed in this run. Camera, loupe, touch, offline, DB migration/restore, actual export UI need device verification.
- Database and export modules unchanged from V1.0.2.
- Algorithm tests use generated pixel fixtures; no claim of real-world detection accuracy or performance. Camera resolution is ideal constraint, not guaranteed. Similar/blank pages may need manual capture; no specialized glare detector.

## Manual acceptance checklist
1. Open existing PWA at same URL; check existing files, export one/range/all.
2. Scan white sheet against dark and light backgrounds; tilted document; low light; manual fallback.
3. Scan two different pages in the same position; ensure no automatic duplicate; manually capture similar pages if needed.
4. Drag all four corners with touch; loupe follows the selected corner; export contains no padding/loupe.
5. Compare original/colored/shadow filters on sample red stamp and blue ink; inspect original preserved.
6. Close/reopen, offline reload, backup restore (use test data), camera permission denial and camera system fallback.

## Historical reports
# Báo cáo kiểm thử V1.0.0
- PASS: node --check cho các JS.
- PASS: npm test 6/6 (detector mẫu tổng hợp, khung tối, perspective/rotation, 6 filters, ZIP CRC, PDF structure).
- PASS: npm run build, tạo dist.
- PASS: PDF 2 trang được pdfinfo đọc, pdftoppm render trang đầu; ZIP được unzip -t kiểm tra.
- BLOCKED: tests/browser_smoke.py, Chromium truy cập localhost báo ERR_BLOCKED_BY_ADMINISTRATOR. Không sửa chính sách trình duyệt. Chưa xác nhận camera (kể cả fake), UI, import/restore, IndexedDB, offline, file download trong browser.
- NOT RUN: thiết bị Android/iOS thực, 100 trang, hiệu năng/RAM, chất lượng ảnh thực, PWA install và migration upgrade.
- Nghiệm thu thủ công: upload 2 ảnh, chỉnh góc, xoay/lọc, xuất PDF/JPG/PNG, đổi tên/thư mục, tạo ZIP, restore thành bản sao, reload và offline, mở camera/cho phép hoặc từ chối, auto/manual, tắt app mở lại, update cùng URL và xác nhận data. Ghi thiết bị, trình duyệt và lỗi nếu có.

# Báo cáo kiểm thử V1.0.1
- PASS: npm test 7/7, gồm kiểm tra tọa độ kéo theo kích thước ảnh thực, giữ độ lệch điểm chạm, giới hạn 0–1 và kích thước không hợp lệ.
- PASS: npm run build, node --check tất cả JS.
- BLOCKED: chạy lại browser_smoke.py, Chromium báo ERR_BLOCKED_BY_ADMINISTRATOR khi truy cập localhost. Chưa xác nhận thao tác touch trên điện thoại thật.
- Thủ công: ở màn hình chỉnh sửa, chọn Toàn ảnh; cả 4 nút xanh phải hiện đủ trong viền trắng; kéo từ mép ngoài nút, không nhảy góc; kéo ra ngoài ảnh và lưu; PDF không có viền trắng UI; đóng/mở app sau cập nhật và kiểm tra tài liệu cũ.

# Báo cáo kiểm thử V1.0.2
- PASS: npm test 10/10, gồm chọn một trang/khoảng/tất cả theo thứ tự hiện tại, kiểm tra trang sai, tên file và số trang PDF/ZIP.
- PASS: npm run build, node --check toàn bộ JS.
- BLOCKED: browser_smoke.py báo ERR_BLOCKED_BY_ADMINISTRATOR tại localhost. Đã thêm kịch bản kiểm tra xuất PDF một trang, khoảng trang, giới hạn sai, ZIP PNG. Chưa nghiệm thu browser/điện thoại thật.
- Nghiệm thu thủ công: tài liệu 10 trang, xuất trang 5 (1 trang), 3–7 (5 trang), tất cả (10 trang); thử 0, 11, 7–3; kiểm tra tên ảnh ZIP và chia sẻ PDF. Kiểm tra dữ liệu cũ và vùng kéo góc sau cập nhật.

## V1.5.0
- `node --check` mọi app/*.js: PASS.
- `npm test`: 21/21 PASS (15 regression + 6 OCR tests, kể cả pdftotext).
- `npm run build`: PASS.
- Mẫu tổng hợp chữ in tiếng Việt và tiếng Anh: native Tesseract dùng đúng hai model được giải nén từ gói OCR; nhận được “Hợp đồng - Tiếng Việt có dấu / Đặng Thị Hồng / English document scanner”. Đây không phải test WASM/browser.
- Poppler pdftotext: trích xuất đúng tiếng Việt có dấu. Hai PDF (có/không lớp chữ) render mẫu cùng SHA-256 ảnh PNG: 691abc2c1c33c6a2e0eb4fa9026286b1614639798d6056877877f4807cbb83ad. Chưa đo độ chính xác vùng chọn ở nhiều PDF reader.
- Chromium browser_smoke.py: BLOCKED, net::ERR_BLOCKED_BY_ADMINISTRATOR tại http://127.0.0.1; chưa chạy được kiểm thử giao diện, lưu trữ, OCR JS, cache/offline, camera E2E.
- CDN: DNS resolution unavailable in environment; JS/WASM runtime không có trong ZIP. Hai model gzip eng/vie có sẵn; cơ chế tải runtime pinned lần đầu, tự host tùy chọn. Không tuyên bố OCR browser đã nghiệm thu.
- Checklist thiết bị: mở V1.1 đã có tài liệu → backup → ghi đè Pages → mở V1.5 → dữ liệu còn → OCR một trang Việt/Anh → sửa/copy/TXT → PDF Ctrl+F → backup/restore OCR → tắt mạng, OCR trang mới → chụp/thêm trang và chỉnh ảnh để kiểm tra OCR bị vô hiệu hóa. Thử cả Android và desktop; thử báo lỗi download nếu mất mạng.

## V1.8
- 59/59 unit tests, 8 mới cho template, validation, overlap, mapping OCR, edited text, strip geometry, whitespace snap, DOCX. Node syntax checks/build pass.
- Chromium smoke: `net::ERR_BLOCKED_BY_ADMINISTRATOR` khi mở localhost. Chưa nghiệm thu giao diện/camera/backup offline và OCR thực tế.

## V1.8.1
- PASS: 66/66 Node unit tests (59 regression + 7 new), all app JS syntax, build. Tests cover lossless original pixels, red suppression, language quality heuristic, template, paragraph grouping, DOCX header placement, date parsing.
- Native sample (actual supplied image, excluded from release): same shipped Fast vie model, body crop PSM 6; CER original 0.27% (3/1100), gray 0.27%, contrast 0.18% (2/1100). Excludes greeting/header/signature. Handwritten fields and stamp-overlap recognition still poor. No browser OCR inference verification.
- BLOCKED: browser_smoke.py Page.goto `net::ERR_BLOCKED_BY_ADMINISTRATOR` on localhost. No device, UI, cache or WebAssembly end-to-end result.

## V1.8.2
- PASS: npm test 75/75 (9 test mới), node --check, npm run build.
- PASS: kiểm tra mã yêu cầu ảnh/trang/khung/ngôn ngữ, prompt, JSON hợp lệ/không hợp lệ, provenance, ghi chú/blank, DOCX/PDF. Mẫu tổng hợp, không phải suy luận OCR AI.
- BLOCKED: browser_smoke.py ERR_BLOCKED_BY_ADMINISTRATOR at localhost. Chưa kiểm tra UI/thiết bị thật hoặc nhận diện qua ChatGPT.
