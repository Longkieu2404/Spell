# Bé Tập Đánh Vần

Ứng dụng web (PWA) giúp trẻ 5 tuổi tập ghép vần tiếng Việt, dựa trên tài liệu "Ghép vần Tiếng Việt – Học cùng con".
Chạy trên điện thoại và máy tính, có thể "Thêm vào màn hình chính" và dùng offline.

## Tính năng
- **Bảng chữ cái**: 29 chữ cái + 11 chữ ghép (kh, tr, gi, qu, nh, gh, ngh, ph, th, ng, ch) có hình và giọng đọc; bảng 10 nguyên âm × 6 dấu thanh; 6 dấu thanh với ví dụ.
- **Tìm chữ cái**: nghe tên chữ rồi chọn đúng.
- **Học vần**: chọn chữ cái (b, c, d, đ, g, h, k, l, m, n, r, s, t, v, x, ch, gi, ng, kh, th, tr, nh, ngh, ph, qu) → bảng ghép với nguyên âm và 5 dấu thanh, bấm để nghe đọc.
- **Ghép vần**: nghe một tiếng rồi chọn phụ âm + nguyên âm đúng (5 câu/lượt).
- **Nghe & chọn**: nghe và chọn tiếng đúng.
- **Các vần**: an, ăn, ân, am, at, ang, anh, ai, ao... kèm từ ví dụ lấy từ tài liệu.
- Sao thưởng, hiệu ứng pháo hoa, hình minh họa trích từ tài liệu gốc.
- Âm thanh dùng giọng đọc Tiếng Việt có sẵn của thiết bị (Web Speech API).

## 1. Chạy thử trên máy
```bash
python3 -m http.server 8080   # rồi mở http://localhost:8080
```

## 2. Đăng lên GitHub Pages
1. Tạo repo mới, đẩy toàn bộ thư mục này lên nhánh `main`.
2. Vào **Settings → Pages → Source: GitHub Actions**.
3. Workflow `.github/workflows/pages.yml` sẽ tự deploy. Địa chỉ: `https://<tên>.github.io/<repo>/`.

## 3. Bật đồng bộ Firebase (tùy chọn)
1. Tạo project tại https://console.firebase.google.com
2. **Authentication → Sign-in method**: bật **Google**. Thêm domain `<tên>.github.io` vào *Authorized domains*.
3. **Firestore Database**: tạo database, dán nội dung `firestore.rules` vào tab Rules.
4. **Project settings → Your apps → Web**: sao chép cấu hình vào `js/firebase-config.js`.
5. Commit và push. Phụ huynh bấm "Đăng nhập để đồng bộ" ở trang chủ; sao và tiến độ sẽ đồng bộ giữa các thiết bị.

### Deploy Firebase Hosting (tùy chọn)
```bash
npm i -g firebase-tools && firebase login && firebase use --add && firebase deploy
```
Hoặc dùng workflow `firebase-hosting.yml` (thêm secret `FIREBASE_SERVICE_ACCOUNT` và biến `FIREBASE_PROJECT_ID`).

## Cấu trúc
- `js/data.js`: dữ liệu vần trích từ PDF (phụ âm, nguyên âm, dấu thanh, danh sách vần).
- `js/app.js`: giao diện và trò chơi. `js/firebase-sync.js`: đồng bộ.
- `img/`: hình minh họa lấy từ PDF.

## Lưu ý
- Các trang vần dạng ảnh scan trong PDF (một số bảng từ ví dụ) chưa đưa vào dữ liệu chữ; có thể bổ sung vào `js/data.js`.
- Nếu muốn giọng đọc chuẩn hơn, có thể thay hàm `say()` trong `js/app.js` bằng file âm thanh thu sẵn.
- Khi sửa file, đổi `van-v1` trong `sw.js` để thiết bị cập nhật bản mới.
- Danh sách từ trong mục **Các vần** được đọc từ các trang ảnh quét bằng OCR rồi lọc theo quy tắc chính tả, nên có thể còn vài từ chưa chuẩn; sửa trực tiếp trong `js/data.js`.
