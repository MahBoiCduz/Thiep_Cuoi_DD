# Hướng dẫn: nối form "Xác nhận tham dự" với Google Sheet

Làm theo đúng thứ tự dưới đây. Không cần biết lập trình, chỉ cần copy–paste.
Thời gian: khoảng 10 phút.

Kết quả: mỗi lần khách bấm **Gửi** trên thiệp, một dòng mới xuất hiện trong
Google Sheet của bạn, gồm thời gian, họ tên, lễ tham dự, số người đi cùng,
lời chúc.

---

## Bước 1. Tạo Google Sheet

1. Mở <https://sheets.new> (hoặc Google Drive → Tạo mới → Google Trang tính).
2. Đặt tên file, ví dụ: `Xac nhan tham du - Sy Duc & Anh Duong`.
3. Ở thanh tab dưới cùng, đổi tên tab `Trang tính1` thành **`RSVP`**
   (bấm chuột phải vào tên tab → Đổi tên). Nếu bạn muốn dùng tên khác, hãy sửa
   biến `SHEET_NAME` trong code ở Bước 2 cho khớp.

> Không cần tự tạo cột — code sẽ tự tạo dòng tiêu đề ở lần ghi đầu tiên.

## Bước 2. Dán code vào Apps Script

1. Trong Google Sheet, menu **Tiện ích mở rộng** → **Apps Script**.
2. Một tab mới mở ra. Xoá hết nội dung trong ô code
   (chọn tất cả bằng `Ctrl+A` rồi `Delete`).
3. Mở file `docs/google-apps-script.gs` trong thư mục dự án bằng Notepad
   (hoặc bất kỳ trình soạn thảo nào), copy **toàn bộ** nội dung, dán vào ô code.
4. Bấm biểu tượng 💾 (Lưu) hoặc `Ctrl+S`. Đặt tên dự án nếu được hỏi
   (ví dụ `RSVP thiệp cưới`).

## Bước 3. Triển khai thành "Ứng dụng web"

1. Bấm nút **Triển khai** (Deploy) ở góc trên bên phải → **Tuỳ chọn triển khai mới**
   (New deployment).
2. Bấm biểu tượng bánh răng ⚙ bên trái dòng "Chọn loại" → chọn **Ứng dụng web**
   (Web app).
3. Điền:
   - **Mô tả**: `RSVP v1` (gõ gì cũng được)
   - **Thực thi dưới dạng** (Execute as): **Tôi** (chính tài khoản của bạn)
   - **Ai có quyền truy cập** (Who has access): **Mọi người**
     *(Bắt buộc — nếu để "Chỉ mình tôi" thì khách bấm gửi sẽ lỗi.)*
4. Bấm **Triển khai**. Google sẽ hỏi cấp quyền:
   - **Ủy quyền truy cập** → chọn tài khoản của bạn
   - Nếu hiện "Google chưa xác minh ứng dụng": bấm **Nâng cao** (Advanced)
     → **Chuyển đến … (không an toàn)** → **Cho phép** (Allow).
     Đây là bình thường vì đây là script của chính bạn.
5. Copy **URL Ứng dụng web** — dãy ký tự dài kết thúc bằng `/exec`.

> Kiểm tra nhanh: dán URL đó vào một tab trình duyệt mới. Nếu thấy dòng chữ
> `{"ok":true,"message":"Endpoint xác nhận tham dự đã hoạt động."...}` là đã đúng.

## Bước 4. Dán URL vào thiệp

1. Mở file `assets/js/config.js` bằng Notepad.
2. Tìm dòng:

   ```js
   rsvpEndpoint: '',
   ```

3. Dán URL vừa copy vào giữa 2 dấu nháy đơn:

   ```js
   rsvpEndpoint: 'https://script.google.com/macros/s/AKfy…/exec',
   ```

4. Lưu file, rồi tải lại trang thiệp (nhớ deploy lại nếu đang chạy trên Vercel).

## Bước 5. Thử thật

1. Mở thiệp → vuốt tới màn cuối → **Xác nhận tham dự**.
2. Điền thử tên bạn, chọn 1 lễ, bấm **Gửi**.
3. Màn hình hiện **"Đã gửi xác nhận. Cảm ơn bạn!"** và hộp thoại tự đóng.
4. Mở Google Sheet → phải thấy đúng **1 dòng** mới.
5. Bấm **Gửi** 2–3 lần liên tiếp để chắc chắn vẫn chỉ có 1 dòng.
6. Ngắt mạng (chế độ máy bay) rồi thử gửi → phải thấy câu
   *"Chưa gửi được. Kiểm tra kết nối mạng rồi bấm Gửi lại."* và các ô đã điền
   vẫn còn nguyên.

---

## Nếu có lỗi

| Hiện tượng | Nguyên nhân thường gặp | Cách sửa |
| --- | --- | --- |
| Khách bấm gửi, hiện "Chưa gửi được…" | Chưa dán `rsvpEndpoint`, hoặc dán thiếu `/exec` | Làm lại Bước 3–4 |
| Gửi được nhưng Sheet không có dòng mới | Tab không tên `RSVP`, hoặc deploy với quyền "Chỉ mình tôi" | Sửa `SHEET_NAME` trong code, hoặc deploy lại chọn "Mọi người" |
| Trình duyệt báo lỗi CORS | Bạn đã sửa code và **tạo triển khai mới** nhưng URL khác URL cũ | Copy lại URL mới vào `config.js` |
| Muốn xem lại danh sách đã gửi | — | Chỉ cần mở Google Sheet; mỗi dòng là một khách |

## Ghi chú

- **Không có thông tin bí mật nào trong code của thiệp.** URL Apps Script chỉ
  cho phép *thêm* dòng, không ai đọc được danh sách khách qua URL này.
- Muốn đổi câu chữ cột: sửa mảng `HEADERS` trong Apps Script.
- Muốn xuất danh sách để in bảng tên: Google Sheet → Tệp → Tải xuống → `.xlsx`.
- Nếu sau này sửa code Apps Script: phải vào **Triển khai** → **Quản lý các
  bản triển khai** → sửa bản cũ → chọn **Phiên bản mới** (nếu tạo "triển khai
  mới" thì URL sẽ thay đổi).
