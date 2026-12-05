# Scan Pro 2.0.0 – Android (gói mã nguồn để build APK)

Đây là dự án Android WebView có chứa mã nguồn Scan Pro V2.0.0. **Chưa có APK biên dịch**: môi trường tạo gói thiếu Android SDK, Gradle, không phân giải được dl.google.com. Chưa kiểm thử thiết bị Android thật.

## Build miễn phí qua GitHub Actions

1. Tạo repository mới riêng (khuyến nghị Private), ví dụ `scan-pro-android`. Không ghi đè repository PWA hiện tại.
2. Giải nén ZIP. Upload toàn bộ nội dung thư mục vào root repo, gồm **.github/workflows/build-apk.yml**, `android/`, `app/`, `tests/`, `local/`, `package.json`, `build.mjs` và 2 script vendor. Có thể dùng GitHub Desktop (Publish repository) để tránh bỏ sót thư mục ẩn `.github`.
3. Mở Actions → Build Scan Pro APK → Run workflow → main → Run workflow. Push lên main cũng tự chạy. Nếu GitHub hỏi cho phép workflow thì bật Actions.
4. Chỉ khi workflow thành công: mở lần chạy → Artifacts → Scan-Pro-v2.0.0-Android. Giải nén artifact ZIP để nhận `Scan-Pro-v2.0.0-Android.apk`.
5. Chép APK sang điện thoại, mở để cài. Nếu cần, cho phép cài ứng dụng không rõ nguồn gốc cho ứng dụng đang mở file. Sau khi cài có thể tắt quyền này.

Workflow dùng Node 22, Java 17, Gradle 8.9, Android Gradle Plugin 8.7.3, compile SDK 35, target SDK 34, min SDK 24 (Android 7+; nên dùng Android 10+ và Android System WebView cập nhật). Build debug để thử nghiệm cá nhân, không phải APK phát hành Google Play. Workflow tải model Fast/Best INT (vi/en), runtime Tesseract, pdf-lib, PDF.js và font/CMap PDF vào assets trước khi assemble; sẽ dừng nếu tài nguyên tải thất bại. Kiểm tra APK bằng apksigner. Các file tài nguyên được dùng trực tiếp/copy vào cache nội bộ khi kích hoạt, không cần tải lại nếu đóng gói đủ. Tesseract thực tế vẫn cần nghiệm thu.

## Build trên PC đã cài Android SDK

Cài JDK 17, Node 22, Gradle 8.9 và SDK platform 35, build-tools 35.0.0. Trong thư mục đã giải nén chạy:

```sh
npm run vendor:ocr
npm run vendor:pdf
npm test
npm run build
gradle -p android :app:assembleDebug
```

APK ở `android/app/build/outputs/apk/debug/app-debug.apk`. Đừng cài các build có chữ ký khác bằng cách gỡ app cũ trước khi sao lưu. Debug keystore trên CI có thể khác giữa các lần build. Trước khi cập nhật dài hạn, thiết lập keystore riêng ổn định và giữ bí mật khóa.

## Mới trong V1.9.13

- Chụp bằng camera tích hợp (thủ công hoặc tự động) sẽ lưu ảnh rồi mở trực tiếp Bộ lọc / Xem trước, AI Scan HD và chỉnh Levels qua Xem lớn. Crop nằm bên dưới trên điện thoại.
- Lưu quay về tài liệu; Lưu & chụp tiếp mở camera cùng tài liệu ở chế độ thủ công để tránh chụp lặp ngay trang vừa quét. Có thể bật Tự động lại. Hủy chỉnh giữ ảnh đã chụp, chỉ bỏ các chỉnh sửa chưa lưu. Chọn một ảnh từ camera hệ thống hoặc thư viện trong màn hình Scan cũng mở bộ lọc; nhập nhiều ảnh vẫn về danh sách.

## Sử dụng và lưu dữ liệu

- Trang chủ Công cụ; giữ 29 tiện ích và quy trình scan, bộ lọc, OCR, export của PWA.
- Chọn ảnh/PDF/ZIP qua trình chọn file Android; camera qua WebView getUserMedia và quyền CAMERA, chưa tích hợp CameraX. Nút chụp native fallback hiện mở trình chọn ảnh, không mở camera app riêng.
- Xuất PDF/Word/Excel/ảnh/ZIP qua hộp thoại lưu file hệ thống (SAF), tối đa 300 MB mỗi lần lưu. Chia sẻ PDF có thể fallback sang lưu file. Liên kết ChatGPT mở ngoài ứng dụng.
- Không tự gửi tài liệu tới máy chủ. V2 tích hợp mã OAuth native Android thử nghiệm; chỉ gửi khi người dùng xác nhận. PaddleOCR thử nghiệm được tắt trong APK, ưu tiên Tesseract Fast/Best. Các tính năng AI cần Internet.
- Dữ liệu PWA và APK có bộ nhớ riêng. Xuất bản sao lưu ZIP từ PWA rồi dùng Khôi phục ZIP trong APK. Không gỡ app hoặc xóa dữ liệu khi chưa sao lưu. Không dùng APK debug như nơi lưu duy nhất hồ sơ.
- Xem kết quả kiểm thử phiên bản này trong docs/V2.0.0_RELEASE.md. Java/Gradle/APK và thao tác Android chưa kiểm thử. Workflow chạy lại test sau khi tải vendor.

## V1.9.13 — OCR ngay trong Bộ lọc
- Sau chụp, mở Bộ lọc như V1.9.11. Hai nút mới: **OCR theo 6 vùng** (Smart Scan) và **OCR bằng ChatGPT** (mặc định nguyên ảnh; tùy chọn vùng đã lưu).
- Mở OCR sẽ tự lưu hiệu chỉnh hiện tại trước. Sau nhận diện, quay về Bộ lọc để Lưu hoặc Lưu & chụp tiếp. Hủy OCR không hoàn tác hiệu chỉnh đã lưu trước đó.
- Chỉ xóa OCR/khung vùng khi thông số ảnh thực sự thay đổi; lưu lại không chỉnh gì giữ nguyên kết quả mới nhất.
- Ở V1.9.12, APK dùng ChatGPT thủ công: sao chép yêu cầu, lưu ảnh, mở ChatGPT, dán văn bản về. Nút mở ChatGPT dùng liên kết cố định qua Android. V2 có thêm kết nối thử nghiệm (xem bên dưới).
- Kiểm thử Node: 192 đạt, 0 lỗi, 1 bỏ qua (thiếu thư viện PDF). Build web đạt; chưa biên dịch APK hoặc kiểm tra thao tác trên thiết bị thật.

## V1.9.13 – Mobile Zone OCR
- Thanh chọn vùng 1–6 cuộn ngang; bật/tắt từng vùng; trạng thái tự động.
- Zoom 100–400% so với chế độ vừa ảnh, zoom vùng, mở rộng khung xem. Chuyển sang Di chuyển / zoom để kéo ảnh hoặc pinch; Chỉnh khung để sửa vùng.
- Levels, mẫu và cài đặt OCR thu gọn; nút lưu khung và lưu OCR ở cuối màn hình.
- Không thay đổi engine OCR hoặc DB. Chưa nghiệm thu Android thật.

## V1.9.14 — Mobile Filter Editor

Bộ lọc → Xem lớn: ảnh ở giữa, ba tab Bộ lọc / Levels / Xoay ảnh phía dưới. Levels chỉ hiển thị thanh đang chọn; Auto và Đặt lại vẫn dùng thuật toán cũ. Nút Xem ảnh ẩn bảng công cụ; nút Chỉnh ảnh mở lại. Xong giữ bản nháp, Lưu trên màn hình Bộ lọc mới ghi dữ liệu. Hỗ trợ màn hình ngang và tự căn lại viewport. Không đổi database hoặc package ID.

## V1.9.15 — Hủy trong Xem lớn
- Hủy bỏ chỉnh sửa trong lần mở Xem lớn, giữ các chỉnh sửa đã có ở Bộ lọc. Xong giữ bản nháp; Lưu mới ghi tài liệu. Escape tương đương Hủy trong chế độ chỉnh.
- Giữ SDK Fix (Ubuntu 24.04 + setup-android).

## V1.9.16 — Saturation
Levels có Bão hòa 0–200%, mặc định 100%. 0% chuyển xám, trên 100% tăng màu. Hủy phục hồi bản nháp, Xong giữ thông số, Lưu ghi ảnh. Với Scan HD, chỉnh bão hòa chủ động thay đổi màu mực; giữ 100% nếu cần trung thực màu dấu.

## V2.0.0 — Android Native Connect (thử nghiệm)

- Camera khởi động ở chế độ thủ công. Khi nâng cấp, cài đặt auto cũ được đặt lại một lần, không xóa tài liệu. Có thể bật lại bằng nút Tự động hoặc trong Cài đặt.
- Cài đặt → ChatGPT OCR → Continue with ChatGPT. Đăng nhập và cấp quyền trên trình duyệt hệ thống. Khi trang callback báo đã nhận phản hồi, quay lại Scan Pro, nhấn Kiểm tra kết nối & tải danh sách model nếu cần.
- Cơ chế OSS theo https://developers.openai.com/siwc/token-sharing-open-source/sign-in, callback loopback, PKCE, state, nonce, JWKS, token mã hóa bằng Android Keystore; không dùng API key hoặc cookie ChatGPT.
- Chỉ sử dụng quyền ChatGPT plan usage nếu OpenAI thực sự cấp cho tài khoản. Không bảo đảm tài khoản Plus được cấp quyền. Không tự chuyển sang API tính phí. Có thể cần cập nhật Android System WebView và Chrome.
- Giữ OCR thủ công/offline. Tài liệu nhạy cảm chỉ gửi nếu được phép.
- Chỉ có một tài khoản hoạt động; có thể đăng xuất và đăng ký tài khoản khác. Chưa có danh sách chuyển đổi nhiều tài khoản đã lưu.
- Chưa biên dịch/kiểm thử Java trên Android SDK thật, chưa nghiệm thu callback, Keystore và inference trên máy thật. Đây là bản thử nghiệm.
