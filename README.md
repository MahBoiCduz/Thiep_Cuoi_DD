# Thiệp mời cưới — Sỹ Đức & Ánh Dương

Website thiệp mời một trang, khách **vuốt ngang** qua 7 màn. Toàn bộ bố cục, màu sắc, vị trí chữ và ảnh được dựng lại **đúng theo file thiết kế `design/WEB.svg`**: mỗi màn là một khung cao cố định **1080 đơn vị thiết kế**, phần tử đặt tuyệt đối theo đúng toạ độ trong SVG, và cả dải co giãn theo chiều cao màn hình.

---

## 1. Cách chạy thử trên máy

Mở thẳng file `index.html` bằng trình duyệt (không cần server, không cần npm).

Muốn xem đúng như khi deploy (cần server, vì một số trình duyệt chặn font/ảnh khi mở bằng `file://`):

```powershell
# trong thư mục dự án
node design/preview-server.cjs 4173
# rồi mở http://localhost:4173
```

### Xem trên điện thoại (cùng mạng Wi-Fi)

```powershell
node design/preview-server.cjs 4173
```

Terminal sẽ in ra địa chỉ dạng `http://192.168.x.x:4173/` — mở địa chỉ đó trên điện thoại (hoặc quét QR nếu bạn tự tạo). Lưu ý:

- Máy tính phải **để thức** và **không tắt cửa sổ terminal** trong lúc test.
- Điện thoại phải ở **cùng mạng Wi-Fi** với máy tính (không dùng 4G).
- Nếu Windows hiện hộp thoại firewall cho Node.js, chọn **Allow** (chỉ cần cho mạng Private).
- Muốn test đúng môi trường Zalo/Messenger thì nên deploy lên Vercel rồi mở link thật — trình duyệt trong app cần `https`.

---

## 2. Cấu trúc

```
index.html                      ← toàn bộ 7 màn (mỗi màn là <section class="page">)
assets/css/style.css            ← CSS, toàn bộ kích thước tính theo biến --k
assets/js/config.js             ← NƠI DUY NHẤT cần sửa: link bản đồ, endpoint RSVP, ảnh QR
assets/js/main.js               ← vuốt / lăn chuột / kéo / bàn phím / form RSVP
assets/fonts/                   ← Arima + Mynerve (tự host, có subset tiếng Việt)
assets/img/                     ← ảnh đã cắt sẵn từ thiết kế (xem §5)
docs/google-apps-script.gs      ← mã Google Apps Script ghi RSVP vào Google Sheet
docs/huong-dan-google-sheet.md  ← hướng dẫn 5 bước tạo Sheet + Web App
design/                         ← file thiết kế gốc + script dựng ảnh + ảnh chụp QA
```

---

## 3. Cơ chế co giãn (quan trọng khi sửa)

```css
:root { --k: calc(100dvh / 1080); }   /* 1 đơn vị thiết kế = 1/1080 chiều cao màn hình */
```

Mọi thứ viết theo toạ độ thiết kế:

```html
<p class="abs box t c" style="--x:176;--y:164;--w:600;--fs:21;--lh:24">…</p>
<!--        left = k*176   top = k*164   width = k*600   font-size = k*21px  -->
```

Bề rộng mỗi màn cũng theo tỉ lệ thiết kế, khai báo bằng `--pw` trên thẻ `section`:

| Màn | id | `--pw` | Nền |
| --- | --- | --- | --- |
| 1 Lời mời | `loi-moi` | 905 | kem `#FFF9E8` |
| 2 Ảnh bìa | `anh-bia` | 1036 | đỏ `#D52B1C` |
| 3 Thông tin hôn lễ | `thong-tin` | 1036 | đỏ `#D52B1C` |
| 4 Is this love? | `is-this-love` | 960 | kem |
| 5 Ảnh đen trắng | `den-trang` | 960 | ảnh đen trắng |
| 6 Cô dâu & lời nhắn | `co-dau` | 1920 | đỏ `#D52B1C` |
| 7 Khung 1.4 — xác nhận tham dự + mừng cưới | `mung-cuoi` | 1920, co vừa màn hình (`--ke`) | kem |

Hai dải hoa văn nằm ở mép màn 2 (trái) và mép màn 3 (phải), dùng lại chính ảnh cắt từ thiết kế (`assets/img/lace-band.png`). Màn 8 **không có trong file thiết kế** nên được tách hẳn ra: nó chiếm trọn một khung hình (100% bề ngang) và tự co giãn — nhờ vậy 7 màn theo SVG giữ nguyên khung, và màn cuối luôn khớp mép phải của dải.

**Hệ quả trên điện thoại:** mỗi màn rộng khoảng 700–1500 px trong khi màn hình chỉ 390 px, nên khách **vuốt trong từng màn** để xem hết. Khi mở một màn, JS canh **giữa** màn cho cân đối; trên điện thoại chế độ này tự tắt snap (`html.is-pan`) để vuốt tự do, trên máy tính (màn rộng hơn khung) thì mỗi màn dừng đúng một khung.

---

## 4. Bốn việc chủ dự án phải điền trước khi gửi khách

1. ~~Ảnh QR~~ — **đã có đủ 2 ảnh**: `assets/qr/mung-nha-gai.png` (NGUYEN ANH DUONG) và `assets/qr/mung-nha-trai.png` (NGUYEN SY DUC). Nếu xin được file QR gốc từ app ngân hàng thì thay để nét hơn.
2. **Link Google Maps** — mở `assets/js/config.js`, dán link vào `maps.vuQuy` và `maps.thanhHon` (đang dùng link tìm theo tên địa điểm).
3. **Endpoint Google Sheet** — làm theo `docs/huong-dan-google-sheet.md`, dán URL Web App vào `rsvpEndpoint`.
4. ~~Tên miền~~ — **đã trỏ sẵn** về `https://thiep-cuoi-duc-duong.vercel.app/` trong các thẻ `<meta>`; chỉ cần sửa lại nếu đổi tên miền.

---

## 5. Ảnh trong `assets/img/`

Toàn bộ ảnh được **cắt trực tiếp từ file thiết kế** (qua bản `design/clean.svg` đã ẩn lớp giấy trắng phủ lên) nên đúng khung, đúng tỉ lệ như thiết kế:

| File | Dùng ở | Kích thước |
| --- | --- | --- |
| `w-cover.jpg` | màn 2 | 590×590 |
| `w-love1.jpg` `w-love2.jpg` `w-love3.jpg` | màn 4 | 658×464 / 464×464 / 464×464 |
| `w-bwbg.jpg` `w-bwcolor.jpg` | màn 5 | 1920×2160 / 930×930 |
| `w-yes1.jpg` `w-yes2.jpg` | 2 ảnh cô dâu/chú rể áo dài — dùng ở khung 1.4 | 274×408 |
| `w-bride.jpg` | màn 7 | 982×1474 |
| `w-hearts.png` `heart7.png` | màn 1 / màn 7 | trái tim vẽ tay |
| `lace-band.png` | dải hoa văn | 192×2160 |
| `paper.jpg` | texture giấy mờ trên nền đỏ | 760×1140 |
| `og.jpg` | ảnh xem trước khi gửi link | 1200×630 |

---

## 6. Deploy lên Vercel

**Đã deploy:** https://thiep-cuoi-duc-duong.vercel.app/ (project `thiep-cuoi-duc-duong`, tài khoản `cduz`).

Sau khi sửa file, cập nhật bản đang chạy bằng đúng một lệnh:

```powershell
cd "G:\Tiệc cưới"
npx.cmd --yes vercel@latest deploy --prod --yes
```

Kiểm tra nhanh bản production:

```powershell
curl.exe -sI https://thiep-cuoi-duc-duong.vercel.app/
```

`.vercelignore` đã loại `design/`, `docs/`, `README.md`, `checklist-cuoi.md` khỏi bản deploy (đã kiểm tra: các file này trả 404, không lộ ra ngoài). Muốn đổi tên miền: vào Vercel → Project → Settings → Domains.

> **Dung lượng:** thư mục `design/` nặng ~200 MB (chủ yếu `WEB.svg` 94 MB và `design/images/` ~90 MB là ảnh gốc độ phân giải cao). Không bắt buộc đưa lên Git — có thể giữ ở máy, hoặc xoá `design/images/` nếu không cần bản gốc.

---

## 7. Đã kiểm tra

- 7 màn chụp ở đúng kích thước thiết kế (`design/shots/p-1.png` … `p-7.png`) — so khớp bố cục với bản dựng lại của SVG (`design/shots/clean-0…3.png`).
- Ảnh chụp điện thoại 390×844 (`design/shots/phone-1…8.png`) và desktop 1440×900 (`design/shots/desktop-1…8.png`).
- Chữ nhỏ nhất trên điện thoại ≥ 12 px (đo thực tế).
- Form: bắt buộc Họ tên + chọn lễ, chặn gửi trùng, mất mạng hiện "Chưa gửi được…" và giữ nguyên dữ liệu, nút chuyển "Gửi lại".
- Bàn phím ←/→/PageUp/PageDown/Home/End, Escape đóng form, lăn chuột dọc và kéo chuột trên máy tính; đi đúng cả hai chiều (đã test 1920×1080 và 1440×900: mỗi lần bấm tiến/lùi đúng một màn, về được tới màn 1).
- `prefers-reduced-motion` tắt toàn bộ hiệu ứng.

**Chưa kiểm tra được:** máy thật iPhone/Android trong Zalo & Messenger (môi trường này không có thiết bị thật) — nên nhờ 2–3 người mở thử link sau khi deploy, đặc biệt kiểm tra thao tác vuốt và nút "Lưu ảnh QR".

---

## 8. Ghi chú thiết kế đã chốt

- Khung 1.4: form xác nhận nằm ngay trên trang (không còn modal), 2 nút **Mừng nhà trai / Mừng nhà gái** mở modal QR; nền kem theo đúng Figma, QR có viền trắng để dễ quét.
- Không có nút "Sao chép số tài khoản".
- Trường bắt buộc trong form: **Họ tên** và **Tham dự lễ nào**.
- Câu kết: *"Cảm ơn bạn đã đến chung vui cùng chúng mình!"*
- Quote màn 7 dùng font viết tay **Mynerve** đúng như thiết kế.
- Nút "Chỉ đường" được **thêm** so với SVG (theo yêu cầu trong plan) và đặt dưới mỗi cột của màn 3.

## 9. Nhật ký sửa sau kiểm định (30/11)

| Hạng mục | Trước | Sau |
|---|---|---|
| Ảnh 2 khung áo dài | 274×408 (0,56× ô hiển thị → nhoè) | **986×1468** (`w-yes1/w-yes2.jpg`, đúng 2× cho retina), EXIF orientation 8 đã xử lý |
| Nền đen trắng khung 1.3 | 1440×1620 | **1920×2160**, cắt native từ bản render design |
| Hairline "nét bút" màn 1.2 | thanh đều, dài 181 | **thuôn dần** (gradient + bo đầu), đúng chất nét cọ |
| `JAN` | fs 34 | **fs 40** (đúng Figma) |
| Icon 囍 | chữ 囍 lấy từ font CJK hệ thống (mỗi máy một dáng) | **`assets/img/doubles.png`** — render sẵn, giống nhau mọi thiết bị |
| Nút "CHỈ ĐƯỜNG" | lệch 66 đơn vị (y 778) | **y 712, 143×42** sát dưới địa điểm, đo lại lệch ≤ 2 px |
| Dải ren phải (màn 1.2) | hở 6 đơn vị ở mép | **sát mép** |
| Texture giấy | gần như phẳng | **`assets/img/grain.png`** (noise 128×128, không thấy mối nối), phủ cả nền kem và nền đỏ |
| `<head>` | thiếu twitter card, canonical, preload Arima latin | đã bổ sung; `theme-color` → `#D52B1C`; description 185 → **148 ký tự** |
| apple-touch-icon | trỏ SVG (iOS không nhận) | **`assets/img/apple-touch-icon.png` 180×180** |
| Kích thước ảnh QR nhà gái | khai 830 nhưng file 664 | JS khai đúng theo từng ảnh (830/664) |

Còn tồn: bộ font Arima self-host chỉ có 2 mặt (≈Regular + ≈SemiBold) nên chữ số ngày render SemiBold thay vì Medium, và nút nền kem không có Bold thật — sai khác ~4% bề rộng chữ, chấp nhận được.

## 10. Font Arima biến thiên + chọn cả hai ngày (30/11)

### Font

| File | Vai trò |
|---|---|
| `design/fonts-src/Arima-VariableFont_wght.ttf` | **Nguồn gốc** (337 KB) — font biến thiên, trục `wght 100→700`, đủ 7 cấp gồm Medium 500 và Bold 700 |
| `assets/fonts/arima-variable-vi-latin.woff2` | Bản đã subset Vietnamese + Latin (37 KB) — đây là file trang web dùng |

Khai báo duy nhất trong `style.css`:

```css
@font-face {
  font-family: 'Arima';
  font-weight: 100 700;   /* font biến thiên: một file cho mọi cấp */
  font-display: swap;
  src: url('../fonts/arima-variable-vi-latin.woff2') format('woff2');
}
```

Tạo lại file woff2 sau khi đổi nguồn (cần `pip install fonttools brotli`):

```powershell
python -m fontTools.subset design/fonts-src/Arima-VariableFont_wght.ttf `
  --unicodes="U+0000-00FF,U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0300-0304,U+0306-0309,U+0323,U+0329,U+1EA0-1EF9,U+2000-206F,U+20AB-20AC,U+2113,U+2122,U+2190-2193,U+2212,U+2215,U+FEFF,U+FFFD" `
  --layout-features="*" --flavor=woff2 `
  --output-file="assets/fonts/arima-variable-vi-latin.woff2"
```

Nếu sau này bạn muốn dùng **4 file tĩnh** (Arima Thin/Light/Regular/Medium/Bold) thay vì font biến thiên thì đặt chúng vào `assets/fonts/` với tên:
`arima-300.woff2`, `arima-400.woff2`, `arima-500.woff2`, `arima-700.woff2` (đúng cấp độ đậm trong tên), rồi khai 4 `@font-face` cùng `font-family: 'Arima'` với `font-weight: 300/400/500/700`. Web hiện dùng các cấp 400, 500 (số ngày), 600 (thân bài, SemiBold sẽ lấy gần nhất), 700 (nút nền kem).

Mynerve (chữ viết tay) vẫn là 2 file subset như cũ.

### Chọn cả hai ngày

Hai ô "1/1" và "5/1" giờ là **checkbox** (trước là radio): tick được cả hai, vẫn giữ dáng tròn như thiết kế.
- Không tick ô nào → chặn gửi, báo "Bạn chọn giúp mình ngày sẽ tham dự nhé (có thể chọn cả hai)."
- Tick 1 ô → gửi như cũ; dòng trạng thái gợi ý "Cần dự cả hai lễ thì bạn tick thêm ô còn lại nhé."
- Tick 2 ô → dòng trạng thái "Bạn sẽ tham dự cả hai ngày: 1/1 và 5/1."
- Dữ liệu gửi lên: `ceremony` = `"Lễ Vu Quy (01/01/2027) · Lễ Thành Hôn (05/01/2027)"` (cột "Tham dự lễ" trong Google Sheet), kèm `ceremonyDays` = `"1/1, 5/1"` và `ceremonyCount` = 2.
- Sau khi gửi: "Đã gửi xác nhận: 1/1 · 5/1. Cảm ơn bạn!"

### Xem trên điện thoại

```powershell
cd "G:\Tiệc cưới"
node design/preview-server.cjs 4173
```

Server bind `0.0.0.0`, in ra IP LAN (ví dụ `http://192.168.1.13:4173/`). Điện thoại phải cùng Wi-Fi. Firewall: rule "Node.js JavaScript Runtime" đã **Allow cho Private**, nên chỉ cần mạng đang ở chế độ Private là vào được; nếu vẫn bị chặn thì mở PowerShell Admin và chạy:

```powershell
netsh advfirewall firewall add rule name="Wedding Preview" dir=in action=allow protocol=TCP localport=4173
```
## 11. Animation, nhạc nền, nút nổi, scroll-snap (30/11)

**Nhạc nền** — `assets/audio/lo-thuong-nhau.mp3` (5,6 MB), thẻ `<audio id="bgm" loop preload="none" playsinline>`. Trình duyệt chặn autoplay có tiếng ⇒ nhạc chỉ `play()` ở **cử chỉ đầu tiên** (`pointerdown` / `touchstart` / `keydown`). Nút loa ở góc trái dưới (`#musicBtn`) bật/tắt; trạng thái lưu ở `localStorage` khoá `wedding.music` (`on`/`off`) nên khách đã tắt thì lần sau **không tự phát lại**. Mặc định: bật sau cử chỉ đầu tiên.

**Animation vào trang** — `.reveal` trên từng khối (27 phần tử), so le bằng biến `--d` (0–3 ⇒ trễ 0–330 ms). Chỉ màn đang xem có `.in-view`; JS gỡ `.in-view` của màn cũ nên mỗi lần quay lại, animation chạy lại. `prefers-reduced-motion: reduce` ⇒ hiện ngay, không animation.

**Nút nổi** — hai nút `position: fixed`, vùng chạm 48×68 px (≥ 44), an toàn với tai thỏ/thanh home nhờ `env(safe-area-inset-*)`: loa (trái) và "Xem lại" (phải, tự ẩn khi còn ở màn 1 qua `body[data-at-start="1"]`).

**Scroll-snap** — `.ribbon { scroll-snap-type: x mandatory }`, mỗi `.page` có `scroll-snap-align: start` + `scroll-snap-stop: always`. Chế độ "pan" (`html.is-pan`) chỉ bật cho **màn đang xem** khi màn đó rộng hơn viewport (màn 2, 3, 4, 5 trên điện thoại) — khi đó snap tắt để khách vuốt xem phần bị cắt; các màn còn lại vẫn bắt đúng một trang. Trình duyệt không hỗ trợ snap: `@supports not` bật `scroll-behavior: smooth` và JS vẫn điều hướng từng màn bằng bàn phím/lăn chuột.

**Sửa lỗi chữ đè nút ở màn 3** — khối địa điểm đổi từ `--w: 280` sang `--w: 340` (giữ nguyên tâm cột), nên "THUNG LŨNG HOA HỒ TÂY" chỉ còn 2 dòng kể cả khi `--ts` phóng 26 % ở màn thấp.

## 12. Màn chờ + sửa animation trên desktop (30/11)

**Màn chờ** — `<div class="loader" id="loader">` đặt ngay sau `<body>`, hiện khi `<html>` có class `booting` (class này do một script inline trong `<head>` gắn, nên màn chờ có mặt trước lần vẽ đầu tiên). `startPreload()` trong `main.js` tạo `new Image()` cho **mọi** ảnh của 7 màn + ảnh QR + `document.fonts.ready`, cập nhật thanh tiến trình theo số mục đã xong, xong thì gắn `booting-done` và xoá node sau 520 ms. Hai lưới an toàn: `setTimeout(finishLoad, 12000)` trong JS và animation CSS `loader-failsafe` 15 s (12 s khi `prefers-reduced-motion`) — JS chết vẫn không bị kẹt màn chờ. Trong lúc chờ, `html.booting body{overflow:hidden}`.

**Vì sao trước đây desktop không thấy animation** — bản trước chỉ màn đang xem có `.in-view`, mà trên desktop **hai màn cùng nằm trong một khung hình**: màn bên cạnh hiện trống (opacity 0) và animation của màn mới chạy *trước khi* nó vào khung. Nay: `IntersectionObserver` ngưỡng **0.35** cộng `.in-view` một lần cho mỗi màn ⇒ màn nào vào khung là chạy đúng lúc, màn bên cạnh cũng hiện (không còn khoảng trắng), và `markInView()` vẫn thêm `.in-view` ngay khi điều hướng bằng phím/nút.

**QR nhà trai** — làm lại từ ảnh gốc 912×2004: cắt vùng mã (174,499,558×558), phóng 900×900 rồi nhị phân hoá ngưỡng 150 (nền trắng sạch, không còn vệt xám), thêm quiet zone 8 % ⇒ `assets/qr/mung-nha-trai.png` **1044×1044, 48,6 KB** (trước là 830×830 phóng từ ảnh 582×1280 nên hơi mềm). Bỏ `loading="lazy"` trên `<img id="qrImg">` để QR có sẵn khi mở modal.
