# PLAN TRIỂN KHAI WEBSITE THIỆP CƯỚI (dựng từ Figma)

**File thiết kế:** https://www.figma.com/design/5Ylw55wRHk2DlAJOvh8JGN/-C%C3%A1-nh%C3%A2n-?node-id=167-41
**Canvas:** `167:41` – "Thiệp cưới" · **4 frame web:** `810:5`, `810:2334`, `810:4732`, `810:4743`
**Định dạng gốc:** 1920 × 1080 px cho cả 4 frame (tỉ lệ 16:9) · **Màu:** kem `#FFF9E8`, đỏ `#D52B1C`
**Font:** Arima **SemiBold 20** (thân) / **SemiBold 25** (giờ) / **SemiBold 40** (tiêu đề mục, JAN, 2027) / **Medium 100** (số ngày) / **Bold 16** (nút) + Mynerve Regular 59.55 (chỉ cho tên riêng & câu quote)

---

## 0. CHỐT NHANH (đọc 1 phút)

| Bước | Vấn đề | Phương án chọn | Vì sao |
|---|---|---|---|
| 1 | Frame nào tách phần | 1.1, 1.2, 1.3 tách 2 nửa; **1.4 giữ nguyên 1 màn** | 3 frame đầu là "trang sách" 2 mặt; 1.4 là hành động cuối, không được chia cắt |
| 2 | Nhận diện thiết bị | **CSS media query + pointer/hover**, KHÔNG dùng UA để đổi nội dung | UA bị đóng băng/giả mạo; iPad báo "Macintosh"; 1 HTML cho tất cả |
| 3 | Breakpoint | 5 mốc: **<480 / 480–767 / 768–1023 / 1024–1439 / ≥1440** + 2 mốc theo chiều cao | Layout phụ thuộc chiều cao (thiết kế 16:9) chứ không chỉ chiều rộng |
| 4 | 1.1 chia 2 | **CSS scroll-snap native** (không viết JS swipe) | Mượt 60fps, có sẵn cho trackpad/bàn phím, không lệch pha với iOS momentum |
| 5 | Animation 1.4 | 4 chặng, tổng **2.9 s**, easing `cubic-bezier(.22,1,.36,1)` | Đủ chậm để "kể chuyện", dưới 3 s để không sốt ruột |
| 6 | Nhạc nền | **MP3 tự host + nút bật nhạc**; nếu không có bản quyền → YouTube + nút | Autoplay có tiếng bị chặn 100% trên iOS/Android; YouTube nặng data & hay chết trong Zalo |
| 7 | Pháo hoa | Canvas 2D, bắn **2.5 s sau khi dòng chữ hiện xong**, 3 quả, tự dừng sau 9 s | Canvas rẻ hơn DOM/SVG particle 5–10× |
| 8 | Rủi ro lớn nhất | **Bản quyền nhạc** + **thiếu 2 ảnh QR** + **1.4 dựng lại cho mobile** | Ảnh hưởng trực tiếp tới việc có kịp phát hành hay không |

### Đã triển khai (30/11)

| Việc | Trạng thái |
|---|---|
| Khung 1.4 theo Figma: form inline (họ tên / số người / ngày tham dự), textbox viền + fill trong suốt | ✅ `index.html`, `assets/css/style.css`, `assets/js/main.js` |
| 2 nút **Mừng nhà trai / Mừng nhà gái** mở modal QR (kèm nút "Lưu ảnh QR") | ✅ modal `#qrModal` |
| Stage 1.4 tự co vừa màn hình (`--ke = min(100vw/1920, 100dvh/1080)`), ≤559px chuyển V3 | ✅ đã chụp 1920×1080, 1440×900, 390×844 |

### Nhật ký chốt với chủ dự án (29/11)

| # | Điểm | Chủ dự án chốt | Hệ quả kỹ thuật |
|---|---|---|---|
| 1 | Giờ lễ Thành Hôn | **18:00** — đã sửa thiệp giấy, không in lại | Ghi cứng `18:00` trong 1.2; bỏ mọi số liệu 17:30 |
| 2 | Nhạc nền | **Có file MP3 gốc**, đồng ý tự host | `assets/audio/lo-thuong-nhau.mp3` (5,6 MB) + nút bật, `preload="none"` |
| 3 | 1.4 trên điện thoại | Muốn **giữ 2 ảnh hai bên** nếu được — nhờ tư vấn | Chốt: **≥560 px giữ 2 bên; ≤559 px dùng cặp ảnh trên cùng** (xem 3.3 + mockup `design/figma/so-sanh-14.png`) |
| 4 | Textbox | **Trong suốt như Figma** | `background: transparent; border: 1px solid transparent` |
| 5 | Form | **Giữ đúng Figma**, không thêm "Lời chúc" | 3 trường: họ tên · số người · ngày tham dự |
| 6 | QR nhà trai | Đã gửi ảnh | `assets/qr/mung-nha-trai.png` 830×830 (đã cắt + phóng 2× nearest từ ảnh render) |
**Tận dụng bản dựng hiện có** (bản site cũ ở `G:\Tiệc cưới`): đã có sẵn font self-host (Arima + Mynerve, đúng subset tiếng Việt), dải lace crop từ thiết kế, ảnh đã cắt đúng khung, hệ `--k` co giãn theo chiều cao, khung RSVP + Google Apps Script, deploy Vercel. Plan này **giữ nguyên phần hạ tầng đó**, chỉ thay tầng trình bày + thêm 3 tính năng mới (tách trang 1.1, animation 1.4, nhạc + pháo hoa).

---

## BƯỚC 1 — RÀ SOÁT FRAME

### 1.1. Bảng frame

| Frame | ID | Kích thước | Nội dung | Mục đích | Tách phần? | Dựng lại cho mobile? |
|---|---|---|---|---|---|---|
| **1.1** | `810:5` | 1920×1080 | Nửa trái **kem**: lời mời + cụm tim + 2 đoạn giới thiệu. Ở giữa: **dải lace dọc** (x=994.8, rộng 144.8). Nửa phải **đỏ**: khung ảnh vuông 292×292 + tên "Sỹ Đức / Ánh Dương" (Mynerve) xoay nhẹ | Trang bìa: **mở thiệp** (mặt trong → mặt ngoài) | **CÓ** – 2 nửa thành 2 slide | **CÓ** – 2 nửa thành 2 màn dọc |
| **1.2** | `810:2334` | 1920×1080 | Nửa trái **đỏ**: thông tin 2 ngày cưới (JAN 01 / 2027 / JAN 05, 2 địa điểm, 2 nút "chỉ đường", icon 囍). Dải lace. Nửa phải **kem**: "IS THIS LOVE?" + 3 ảnh + "YES, MY LOVE" | Trang thông tin + dải ảnh cảm xúc | **CÓ** – 2 nửa thành 2 slide | **CÓ** – mỗi nửa 1 màn, 3 ảnh xuống 1 hàng ngang cuộn được |
| **1.3** | `810:4732` | 1920×1080 | Nửa trái `Frame 6` (960×1080) = một **ảnh tổng hợp**: nền ảnh đen trắng phủ kín + khung ảnh màu 465×465 ở giữa. Nửa phải **đỏ**: ảnh cô dâu 314.7×472 + câu quote Mynerve + tim nhỏ | Trang cảm xúc (2 bố cục đối lập) | **CÓ** – 2 nửa thành 2 slide | **CÓ** – nửa trái thu về 100% chiều rộng, nửa phải 1 cột |
| **1.4** | `810:4743` | 1920×1080 | Nền kem, dải lace mép trái. **2 ảnh lớn 493×734** hai bên (chú rể trái `000052 1`, cô dâu phải `000056 1`). Cột giữa: form xác nhận tham dự (họ tên, số người, ngày 1/1–5/1, nút xác nhận) + "MỪNG CƯỚI" + 2 nút QR + câu cảm ơn | Trang hành động cuối: **xác nhận + mừng cưới** | **KHÔNG** – là một màn duy nhất | **CÓ** – nhưng là **dựng lại từ đầu**, không co giãn |

### 1.2. Ghi chú rà soát

- **Chỉ có 4 frame web**, tất cả 1920×1080, nằm cùng hàng ở `y=10284`. Bộ `786:15449 / 786:17784 / 786:20180 / 786:17778` ở `y=0` là **bản cũ trùng tên** — không dùng, tránh nhầm khi export.
- Frame `633:2` "Desktop - 1" (1920×7355) là **bản thử bố cục dọc bỏ dở** của designer (các khối rời rạc, dải lace dựng đứng). **Không dùng làm spec**, chỉ tham khảo tinh thần.
- **1.1 và 1.4 là hai frame quan trọng nhất**: 1.1 quyết định ấn tượng đầu (và là frame có cơ chế "mở thiệp"), 1.4 quyết định chuyển đổi (khách có xác nhận hay không).
- **Dải lace** trong Figma là `Group 183`: một cột gồm ~25 ô 144.8×399 xếp dọc (cao 9885). **Không** dựng bằng DOM từng ô — export thành **1 tile 144.8×399 @2x** rồi `repeat-y`.
- **1.3 nửa trái là ảnh tổng hợp** (`Frame 6` = 1 frame chứa 2 lớp). Khi export: **tách 2 lớp** (nền đen trắng 960×1080 + khung màu 465×465) để ảnh không bị mềm khi scale.
- Toàn bộ chữ trong Figma là **lowercase + text-transform uppercase**; khi dựng phải giữ nguyên text gốc + `text-transform`, không gõ hoa sẵn (để dễ sửa nội dung).
- **Nội dung 2 đoạn ở 1.1 là MỘT text node có dòng trống ở giữa** → dựng bằng 2 `<p>` + `margin`, không dùng `<br><br>`.

---

## BƯỚC 2 — CÓ PHÂN BIỆT ĐƯỢC THIẾT BỊ KHÔNG?

**Trả lời ngắn: có, nhưng chỉ nên dùng để chọn *cách trình bày*, không dùng để chọn *nội dung*.**

### 2.1. Các tín hiệu và độ tin cậy

| Tín hiệu | Có ở đâu | Độ tin cậy | Dùng làm gì |
|---|---|---|---|
| `@media (min-width/max-width)` | Mọi trình duyệt | ★★★★★ | **Trục chính** của toàn bộ layout |
| `@media (pointer: coarse/fine)`, `(hover: none/hover)` | Mọi trình duyệt hiện đại | ★★★★☆ | Tắt hover effects, tăng vùng chạm, đổi con trỏ kéo |
| `navigator.maxTouchPoints > 0` | Mọi trình duyệt | ★★★☆☆ | Phân biệt "có cảm ứng" (laptop cảm ứng báo sai) |
| `window.matchMedia('(display-mode: standalone)')` | Khi khách "Thêm vào MH chính" | ★★★★☆ | Ẩn thanh tiến trình thừa |
| UA cổ điển (`navigator.userAgent`) | Mọi nơi | ★★☆☆☆ | **Chỉ** để chữa lỗi hành vi (iOS audio, Zalo webview), không để đổi layout |
| **UA Client Hints** (`navigator.userAgentData.getHighEntropyValues(['model','platformVersion'])`) | **Chỉ Chromium** (Chrome/Edge/Samsung/Android WebView — kể cả Zalo trên Android), **không có trên iOS/Safari/Firefox** | ★★★☆☆ | Nhận diện dòng máy yếu để hạ hiệu ứng pháo hoa |
| `navigator.deviceMemory`, `hardwareConcurrency` | Chromium, một phần Safari | ★★★☆☆ | Bật/tắt pháo hoa, giảm particle |
| Chiều cao viewport | Mọi nơi | ★★★★★ | Vì thiết kế 16:9, **chiều cao quan trọng ngang chiều rộng** |

**Giới hạn phải biết:**
- **iPadOS 13+** mặc định gửi UA giống macOS Safari → mọi đoạn `if (/iPad/)` đều sai. Cách đúng: `platform === 'MacIntel' && maxTouchPoints > 1` ⇒ là iPad.
- Chrome đã **đóng băng** phần UA (Chrome 110+), version chỉ còn `110.0.0.0`.
- Zalo/Messenger/Facebook **webview** chèn thêm chuỗi vào UA nhưng **không ổn định giữa các bản** — đừng dựa vào để chọn layout.
- Người dùng có thể xoay máy, mở cửa sổ chia đôi màn hình, dùng chế độ máy tính trên iPad → **mọi phán đoán theo UA sẽ sai ngay sau đó**.

### 2.2. Nên trình bày khác nhau ở mức nào?

| Mức | Có nên? | Nội dung |
|---|---|---|
| **M1 – Chỉ CSS** (reflow) | **BẮT BUỘC** | Cùng HTML, khác layout/typography. Đây là 95% công việc responsive. |
| **M2 – JS tăng cường hành vi** | **NÊN** | Nhạc (chỉ bật sau cú chạm), pháo hoa (hạ cấp theo `deviceMemory`), `dvh` cho thanh địa chỉ iOS, chặn cử chỉ "vuốt về" của trình duyệt. |
| **M3 – Đổi hẳn nội dung theo UA** | **KHÔNG** | Nhân đôi chi phí bảo trì, hỏng link preview (Zalo/Facebook lấy cache theo URL), hỏng SEO, khách gửi link cho nhau sẽ thấy 2 bản khác nhau. |

### 2.3. Dự phòng khi nhận diện sai

1. **Không có nhánh nào là "chết"**: mọi layout đều có thể lướt hết 4 frame bằng cả 4 cách (chạm, lăn chuột, kéo, bàn phím).
2. **Nút "Xem bản rộng"** (chỉ hiện ở 1.4 khi màn < 768px): chuyển sang bố cục 2 cột của desktop trong một khung cuộn ngang. Đây là van xả duy nhất, không cần nhận diện gì.
3. **Không ẩn nội dung theo thiết bị** — chỉ đổi *cách bày*. Nếu một khối không vừa, cho nó cuộn, không cắt.
4. **Test bằng cách bóp cửa sổ** thay vì giả lập UA — vì đó chính là điều khách thật làm.

---

## BƯỚC 3 — HỆ BREAKPOINT & CÁCH CHUYỂN LAYOUT

### 3.1. Nguyên tắc gốc

Thiết kế là **16:9 đặt ngang**. Vì vậy đơn vị co giãn là **chiều cao**:

```
u  = viewportHeight / 1080     ← 1 đơn vị thiết kế
khối (nửa frame) rộng 960u
frame rộng 1920u
```

Ở màn 1440×900: `u = 0.833` ⇒ frame rộng 1600 px > 1440 ⇒ khách thấy **1 frame + một phần frame sau** (đúng cảm giác "sách mở"). Ở 1920×1080: `u = 1` ⇒ thấy **trọn 1 frame**.

Nhưng khi `960u` nhỏ hơn ~62% chiều rộng màn hình, chữ bắt đầu không đọc được (dưới 13px) ⇒ **phải đổi sang chế độ reflow**.

### 3.2. Bảng breakpoint

| Tên | Khoảng (px) | Chế độ | Đơn vị khối | Hành vi dải ngang | Type scale |
|---|---|---|---|---|---|
| `xxs` | ≤ 374 | Reflow | 100vw | 1 khối/màn, snap ngang | Bảng mobile (mục 3.4) |
| `xs` | 375–479 | Reflow | 100vw | như trên | Bảng mobile |
| `sm` | 480–767 | Reflow | 100vw | như trên, ảnh rộng hơn | Bảng mobile (+8%) |
| `md` | 768–1023 | Reflow rộng | 100vw | 1 khối/màn; nội dung 2 cột nếu hợp lý | Bảng mobile (+15%) |
| `lg` | 1024–1439 | Stage | `960u` | Cuộn ngang, snap theo **frame** (1920u) | `u × fs_thiết_kế` |
| `xl` | ≥ 1440 | Stage | `960u` | Cuộn ngang, snap theo frame | `u × fs_thiết_kế` |
| `ngang–thấp` | `(max-height: 599px)` | Reflow ép | 100vw | 1 khối/màn | Bảng mobile, giảm 10% |
| `ngang–rất thấp` | `(max-height: 430px)` | Reflow ép | 100vw | 1 khối/màn, bỏ trang trí | Bảng mobile, giảm 20% |

**Điều kiện chuyển chế độ (một dòng CSS duy nhất):**

```css
/* Stage mode chỉ khi đủ rộng VÀ đủ cao */
@media (min-width: 1024px) and (min-height: 600px) { /* stage */ }
/* còn lại: reflow */
```

> **Đánh đổi:** ngưỡng 1024 là chỗ "laptop 13 inch thu nhỏ / iPad ngang" rơi vào. Nếu hạ xuống 900, iPad ngang (1024×768) sẽ vào stage với `u = 0.711` ⇒ chữ 15px, ảnh 208px — chật nhưng vẫn đọc được. Nếu nâng lên 1200, iPad Pro 11" ngang (1194×834) rơi vào reflow ⇒ mất cảm giác "sách mở". **Chọn 1024** vì ưu tiên khả năng đọc trên máy tính bảng.

### 3.3. Chuyển layout từng frame

#### Frame 1.1 — "mở thiệp"

| Thành phần | Desktop (stage) | Tablet (md) | Mobile (≤767) |
|---|---|---|---|
| Nửa kem (lời mời) | Khối trái, cao 100% | 1 màn riêng | **1 màn riêng**, tiêu đề 22px, tim cao 40% màn |
| Dải lace | Cột 144.8u, dính giữa 2 nửa | Thanh ngang 56px ở đáy màn 1 | Thanh ngang 40px, **dùng làm "gáy" chuyển trang** |
| Nửa đỏ (bìa) | Khối phải | 1 màn riêng | **1 màn riêng**: ảnh vuông `min(74vw, 320px)` ở trên, tên Mynerve 44px ở dưới |
| Tên "Sỹ Đức / Ánh Dương" | Xoay −7°, đè góc dưới-phải ảnh | Giữ xoay −7°, đè góc | Bỏ xoay, canh giữa dưới ảnh (dễ đọc hơn) |
| Cụm 6 tim | Ảnh PNG 190×410 (đã có) | như cũ | như cũ, scale 0.8 |

Ảnh bìa: **tỉ lệ 1:1**, `object-fit: cover`, khung trắng 3px + đổ bóng.

#### Frame 1.2 — thông tin + dải ảnh

| Thành phần | Desktop (stage) | Tablet (md) | Mobile |
|---|---|---|---|
| Nửa đỏ (thông tin) | Khối trái | 1 màn | 1 màn |
| 2 cột Lễ Vu Quy / Lễ Thành Hôn | **Giữ ngang**, mỗi cột 380u, cách nhau 260u | **Giữ ngang** (2×44vw) | **Xếp dọc**, mỗi lễ 1 khối, "2027" gộp vào dòng ngày |
| Số "01" / "05" | 100u Arima Medium | 72px | **56px** |
| "JAN" | 65u | 28px | 20px |
| "2027" | Một lần, giữa 2 cột | Giữa 2 cột | Bỏ (đã gộp vào mỗi ngày: "01/01/2027") |
| 2 nút "chỉ đường" | 143×42u, dưới mỗi cột | 2 nút cạnh nhau | **Full-width 2 nút xếp dọc**, cao 44px (vùng chạm) |
| 3 ảnh "is this love" | 3 ảnh ngang, ảnh 3 tràn mép | 3 ảnh, ảnh 3 tràn | **1 hàng ngang trượt** (`overflow-x:auto`), mỗi ảnh 62vw |

Ảnh: ảnh 1 tỉ lệ **1.425** (327.6×229.8), ảnh 2–3 tỉ lệ **1:1** (230×230). Mobile giữ đúng tỉ lệ, không crop lại.

#### Frame 1.3 — cảm xúc

| Thành phần | Desktop | Tablet | Mobile |
|---|---|---|---|
| Nửa trái (nền đen trắng + khung màu) | Khối trái 960u | 1 màn, ảnh nền `cover` 100% | 1 màn: nền đen trắng phủ kín, khung màu `min(72vw, 320px)` giữa |
| Nửa phải (cô dâu + quote) | Khối phải, ảnh 314.7×472, quote bên phải | 1 màn: ảnh trên, quote dưới | 1 màn: ảnh `min(58vw, 240px)` trên, quote 17px dưới, tim 24px |
| Quote (Mynerve) | 31u / line-height 37u | 20px | **17px / 1.55** |

Ảnh cô dâu tỉ lệ **1:1.5** (314.7×472) — trên mobile dùng `aspect-ratio: 2/3`.

#### Frame 1.4 — trang cuối (dựng lại, không co giãn)

| Thành phần | Desktop ≥1200 | Tablet 768–1199 | Mobile ≤767 |
|---|---|---|---|
| Bố cục | **3 cột**: ảnh trái 493×734 · cột giữa 506 · ảnh phải 493×734 | **3 cột thu gọn**: ảnh 22–26vw hai bên, cột giữa 48–56vw | **≥560 px: 3 cột thu gọn** (ảnh ≥124 px mỗi bên) · **≤559 px: cặp ảnh trên cùng** (44vw × 26vh) + form full-width |
| Tiêu đề "XÁC NHẬN THAM DỰ" | Arima SemiBold 40px | 32px | 24px |
| Form | 3 hàng, đường kẻ 392px | như cũ | Full-width, input cao 44px |
| Nút "xác nhận" | 137×42 | 137×44 | **Full-width, 48px** |
| "MỪNG CƯỚI" + 2 nút QR | 178×42 và 170×42, 囍 ở giữa | như cũ | 2 nút xếp dọc full-width, 囍 phía trên |
| Câu cảm ơn | 291×56 | như cũ | 14px, canh giữa |

**Lý do phải dựng lại:** 2 ảnh 493×734 chiếm 986/1920 = 51% bề ngang. Trên màn 390px, nếu giữ tỉ lệ thì mỗi ảnh chỉ còn 195px → ảnh thành tem thư. Vì vậy mobile **đổi vai trò**: ảnh từ "khung trang trí 2 bên" thành "cặp ảnh dẫn nhập phía trên", và form chiếm toàn bộ phần còn lại.

### 3.4. Type scale — **số đo lấy trực tiếp từ Figma** (không ước lượng)

Bảng dưới là kết quả dump toàn bộ 35 TEXT node của 4 frame bằng Plugin API (`fontName / fontSize / lineHeight / letterSpacing / textCase / fills`). Đây là **nguồn chuẩn duy nhất** cho typography.

| Vai trò | Font | Size | Line-height | Letter-spacing | Case | Màu | Ghi chú |
|---|---|---|---|---|---|---|---|
| Nội dung chính, nhãn, mọi câu dài | Arima **SemiBold** | **20** | **28px** (cố định, không phải 1.4×) | 0 | UPPER | `#D52B1C` trên nền kem · `#FFF9E8` trên nền đỏ | Dùng cho ~28/35 node |
| Giờ lễ (11:30 · 18:00) | Arima SemiBold | **25** | 28px | 0 | UPPER | `#FFF9E8` | |
| Tiêu đề mục ("xác nhận tham dự", "mừng cưới") | Arima SemiBold | **40** | **28px** (leading âm, chữ sát nhau) | 0 | UPPER | `#D52B1C` | Đây là lý do phải set `line-height: 28/40 = 0.7`, không dùng 1.2 |
| Tháng / năm ("JAN", "2027") | Arima SemiBold | **40** | auto (≈1.15) | 0 | UPPER | `#FFF9E8` | |
| Số ngày lớn ("01", "05") | Arima **Medium** | **100** | auto | 0 | UPPER | `#FFF9E8` | |
| Nút "chỉ đường" | Arima **Bold** | **16** | auto | 0 | UPPER | `#D52B1C` trên nền kem | Nút viền, bo tròn 21px |
| Nút "xác nhận" · "mừng nhà trai/gái" | Arima **SemiBold** | **16** | auto | 0 | UPPER | `#FFF9E8` trên nền đỏ | |
| Tên cô dâu chú rể | Mynerve Regular | **59.55** | **67.349** | 0 | ORIGINAL | `#FFF9E8` | Nhóm xoay −7° |
| Dấu "&" | Mynerve Regular | **38.976** | 67.349 | 0 | ORIGINAL | `#FFF9E8` | **Nhỏ hơn tên 35%** — dễ làm sai |
| Quote frame 1.3 | Mynerve Regular | **31.07** | auto | 0 | ORIGINAL | `#FFF9E8` | 3 dòng, căn giữa |

**Ba điều bắt buộc rút ra từ bảng này:**

1. **Chỉ có 2 họ font**: Arima (SemiBold / Medium / Bold) và Mynerve (Regular). Không dùng Regular cho Arima — toàn bộ text thường là **SemiBold**, nên nhìn "đậm" hơn mặc định; nếu dựng bằng `font-weight: 400` sẽ lệch rõ.
2. **Line-height là số px tuyệt đối (28px)**, không phải bội số. Với cỡ 20 thì ≈1.4 (bình thường), nhưng với cỡ 40 thì = 0.7 (chữ lồng vào nhau). Khi chuyển sang hệ `u` phải nhân **cả** `fontSize` và `lineHeight` với `u`, đừng đổi sang đơn vị `em`.
3. **Ngắt dòng là thủ công** (mỗi TEXT node chứa `\n`). Ở stage mode phải giữ đúng điểm ngắt (`white-space: pre-line` + đúng nội dung), vì bề rộng hộp text trong Figma đã được đặt vừa khít — để trình duyệt tự xuống dòng sẽ ra bố cục khác.

**Stage mode (≥1024 & ≥600h):** dùng đúng số Figma × `u`, không clamp.

| Token | Figma @1080 | Ở 1440×900 (u=.833) | Ở 1920×1080 (u=1) |
|---|---|---|---|
| `--fs-name` (Mynerve) | 59.55 | 49.6 | 59.6 |
| `--fs-amp` (Mynerve &) | 38.98 | 32.5 | 39.0 |
| `--fs-quote` (Mynerve) | 31.07 | 25.9 | 31.1 |
| `--fs-display` (01/05, Arima Medium) | 100 | 83 | 100 |
| `--fs-h1` (Arima SemiBold) | 40 | 33 | 40 |
| `--fs-time` (Arima SemiBold) | 25 | 21 | 25 |
| `--fs-body` (Arima SemiBold) | 20 | 17 | 20 |
| `--fs-btn` (Arima Bold/SemiBold) | 16 | 13 | 16 |
| `--lh-body` | 28 | 23.3 | 28 |
| `--lh-h1` | 28 | 23.3 | 28 |

> Ở `lg` (1024–1439) chiều cao thường 700–800 ⇒ `u≈0.7` ⇒ body còn 14px: chấp nhận được nhưng sát ngưỡng; nếu màn 1024×600 thì `u=0.55` ⇒ body 11px **quá nhỏ** ⇒ nhánh này bắt buộc rơi xuống reflow mode (đúng như §3.2 mốc `≤599h`).

**Reflow mode (≤1023 hoặc ≤599h):** bỏ hệ `u`, dùng px cố định để chữ luôn ≥ 13px.

| Token | ≤374 | 375–479 | 480–767 | 768–1023 |
|---|---|---|---|---|
| `--fs-name` | 40 | 44 | 52 | 64 |
| `--fs-amp` | 26 | 29 | 34 | 42 |
| `--fs-quote` | 16 | 17 | 20 | 24 |
| `--fs-display` | 52 | 56 | 64 | 80 |
| `--fs-h1` | 20 | 22 | 26 | 32 |
| `--fs-time` | 16 | 17 | 19 | 22 |
| `--fs-body` | 15 | 15 | 17 | 19 |
| `--fs-btn` | 13 | 13 | 14 | 15 |
| `--lh-body` | 1.6 | 1.6 | 1.6 | 1.55 |

**Ngưỡng sàn:** không chữ nào < **13px** (chuẩn đọc trên điện thoại); chữ phụ trang trí (letter-spacing lớn, in hoa) không < **12px**.


### 3.5. Quy tắc ảnh

| Vị trí | Tỉ lệ | Kích thước export @2x | `object-fit` |
|---|---|---|---|
| 1.1 bìa | 1:1 | 600×600 | cover |
| 1.2 ảnh 1 | 1.425:1 | 720×505 | cover |
| 1.2 ảnh 2, 3 | 1:1 | 520×520 | cover |
| 1.3 nền đen trắng | 0.889:1 (960×1080) | 1920×2160 | cover |
| 1.3 khung màu | 1:1 | 1000×1000 | cover |
| 1.3 cô dâu | 1:1.5 | 700×1050 | cover |
| 1.4 chú rể / cô dâu | 1:1.49 | 1000×1490 | cover |

Định dạng: **AVIF (fallback WebP, fallback JPEG)**, chất lượng 78. Không dùng PNG cho ảnh chụp.

---

## BƯỚC 4 — FRAME 1.1: CƠ CHẾ CHIA 2

### 4.1. So sánh hai phương án

| Tiêu chí | **Scroll-snap native** (chọn) | JS swipe (drag + transform) |
|---|---|---|
| Độ mượt | 60fps, do compositor lo | Phụ thuộc `requestAnimationFrame`, dễ rớt frame trên Android yếu |
| Quán tính iOS | Chuẩn hệ điều hành | Phải tự viết lại, gần như không khớp |
| Trackpad (laptop) | Có sẵn | Phải tự map `wheel` + `deltaMode` |
| Bàn phím / screen reader | Có sẵn (`scrollBy`, Tab) | Phải tự làm |
| Kiểm soát hiệu ứng | Ít (chỉ `scroll-behavior`) | Toàn quyền |
| Rủi ro cử chỉ back của iOS | Có — xử lý bằng `overscroll-behavior-x: contain` | Không có |
| Code | ~15 dòng CSS | ~150 dòng JS + test |

⇒ **Chọn scroll-snap.** Chỉ cần JS cho: (a) đổi `wheel` dọc → ngang trên desktop, (b) khoá cử chỉ back, (c) đồng bộ thanh tiến trình.

### 4.2. Spec kỹ thuật

```
.dai { display: flex; height: 100dvh; overflow-x: auto; overscroll-behavior-x: contain;
       scroll-snap-type: x mandatory; scroll-behavior: smooth; }
.khoi { flex: 0 0 auto; width: <khối>; height: 100%; scroll-snap-align: start;
        scroll-snap-stop: always; }
```

| Thông số | Giá trị | Lý do |
|---|---|---|
| `scroll-snap-stop` | `always` | Không cho "trượt" qua 2 khối trong một cú vuốt |
| `overscroll-behavior-x` | `contain` | Chặn cử chỉ "vuốt về" của Safari/Zalo |
| `scroll-behavior` khi bấm phím | `smooth` 320 ms | Trùng cảm giác snap tự nhiên |
| Ngưỡng vuốt (nếu phải fallback JS) | `|Δx| > 25% viewport` **hoặc** vận tốc `> 0.35 px/ms` | Dưới ngưỡng ⇒ bật lại 260 ms `cubic-bezier(.22,1,.36,1)` |
| `touch-action` | `pan-x` trên dải; `pan-y` trên vùng cuộn dọc bên trong | Tránh tranh chấp cử chỉ |
| Khoá dọc | `body { overflow: hidden }` ở stage mode | Tránh "nảy" trang khi vuốt ngang |

### 4.3. Hiệu ứng chuyển

**Chọn: không có hiệu ứng 3D, không có "lật trang".**

Thiết kế là **thiệp giấy in** — lật trang 3D sẽ phá chất liệu. Thay vào đó:

| Hiệu ứng | Thông số | Ghi chú |
|---|---|---|
| Dải lace dính (hinge) | `position: sticky; left: 0` trong dải | Tạo cảm giác "gáy vở" đứng yên khi 2 nửa trôi qua |
| Parallax nhẹ cho ảnh bìa | `translateX = scrollDelta × -0.06` | 6% thôi, đủ để có chiều sâu |
| Mờ dần khối sắp rời | `opacity: 1 → 0.35` khi khối ra khỏi 30% mép | Chỉ trên `lg`/`xl` |
| Chữ hiện | Khi khối vào ≥60%: `opacity 0→1`, `translateY 8px→0`, 420 ms | Một lần, không lặp |

### 4.4. Affordance (làm sao khách biết phải vuốt)

| Yếu tố | Spec |
|---|---|
| Mũi tên + chữ "VUỐT SANG PHẢI" | Hiện ở 1.1 sau **900 ms** im lặng đầu tiên; chữ 13px, mũi tên 18px, opacity .7 |
| Nhịp thở | `translateX 0→6px→0`, 1.6 s, `ease-in-out`, 3 lần rồi dừng |
| Ẩn khi nào | Ngay khi `scrollLeft > 24px` lần đầu; ghi `localStorage.vuot = 1` để lần sau không hiện |
| Thanh tiến trình | 2px ở đáy, màu đổi theo khối (kem↔đỏ), chỉ ở reflow mode |
| Nút "tiếp" (chỉ tablet) | Nút tròn 44px góc phải-dưới, bấm = `scrollBy(1 khối)` |

### 4.5. Fallback

| Tình huống | Xử lý |
|---|---|
| Trình duyệt không hỗ trợ `scroll-snap` (rất cũ) | `overflow-x: auto` + JS `scrollTo` khi `scrollend` (hoặc debounce 120 ms) |
| JS tắt | 2 nửa **xếp dọc** (`flex-direction: column`), cuộn dọc bình thường — vẫn đọc được toàn bộ |
| `prefers-reduced-motion` | Tắt parallax, tắt nhịp thở mũi tên, `scroll-behavior: auto` |
| Khách dùng bàn phím | ←/→/PageUp/PageDown/Home/End → `scrollBy(1 khối)` |
| Con lăn chuột dọc | Map sang `scrollLeft += deltaY` khi không ở vùng cuộn dọc nào |
| Vuốt ở mép trái màn hình (iOS back) | `overscroll-behavior-x: contain` + `touch-action: pan-y` ở 40px mép trái |

---

## BƯỚC 5 — FRAME 1.4: ANIMATION 3 CHẶNG

### 5.1. Ý tưởng

Hai tấm ảnh **lần lượt hiện ra ở giữa màn hình, to** (như được đưa tấm ảnh ra trước mặt khách), rồi **thu nhỏ và trượt về hai bên** — nhường chỗ cho dòng chữ ghi nhận tham dự ở giữa. Đây là cú "mở ra" duy nhất của cả website, nên phải dài hơn mọi hiệu ứng khác (≈2.9 s thay vì 0.4 s).

### 5.2. Timeline

| mốc (s) | Chặng | Phần tử | Thuộc tính | Thời lượng | Easing | Ghi chú |
|---|---|---|---|---|---|---|
| **0.00** | 0 – dựng cảnh | cả frame | `opacity 0 → 1` | 0.30 s | `ease-out` | chống nháy trắng |
| 0.00 | | 2 ảnh | đặt tại **tâm**, `scale(1.35)`, `opacity 0`, cách nhau 12px | — | — | ảnh cô dâu ở trên, chú rể dưới (xếp chồng) |
| 0.00 | | cột chữ | `opacity 0`, `translateY(14px)`, `pointer-events: none` | — | — | chưa cho bấm form |
| **0.15** | 1 – cô dâu | ảnh cô dâu | `opacity 0→1`, `scale 1.35→1.28` | **0.55 s** | `cubic-bezier(.22,1,.36,1)` | hiện trước |
| **0.75** | 2 – chú rể | ảnh chú rể | `opacity 0→1`, `scale 1.35→1.28`, `translateY(-12px)` | **0.55 s** | `cubic-bezier(.22,1,.36,1)` | lệch 0.6 s để "lần lượt" |
| **1.50** | – giữ | 2 ảnh | dừng, chồng giữa màn hình | 0.25 s | `linear` | khách kịp nhìn cả 2 |
| **1.75** | 3 – tách ra | ảnh cô dâu | `translate` về (1336,170; 493×734), `scale → 1` | **0.85 s** | `cubic-bezier(.65,0,.35,1)` | về bên **phải** |
| 1.75 | | ảnh chú rể | `translate` về (175,170; 493×734), `scale → 1` | **0.85 s** | `cubic-bezier(.65,0,.35,1)` | về bên **trái** |
| **2.10** | 4 – chữ hiện | cột chữ | `opacity 0→1`, `translateY(14px→0)` | **0.55 s** | `cubic-bezier(.22,1,.36,1)` | bắt đầu khi ảnh đi được 40% |
| **2.90** | – ổn định | cột chữ | `pointer-events: auto` | — | — | form bấm được |
| **5.40** | 5 – pháo hoa | canvas | xem Bước 7 | — | — | = 2.90 + 2.5 s |

Tổng: **2.9 s** cho animation, pháo hoa ở **5.4 s** tính từ lúc frame vào khung nhìn.

### 5.3. Điều kiện kích hoạt

| Điều kiện | Giá trị |
|---|---|
| Kích hoạt khi | `IntersectionObserver` với `threshold: 0.6` trên frame 1.4 |
| Chạy lại khi quay lại? | **Không** — đánh dấu `played = true` (biến trong bộ nhớ, không cần localStorage). Lý do: khách đang điền form mà animation chạy lại thì mất tập trung |
| `prefers-reduced-motion: reduce` | Bỏ toàn bộ, đặt thẳng trạng thái cuối (ảnh 2 bên, chữ hiện, pháo hoa **không** bắn) |
| Thiết bị yếu | `navigator.deviceMemory ≤ 2` → giữ chặng 1–2 nhưng bỏ chặng 3 (ảnh về thẳng vị trí cuối, 0.3 s) |
| Khi QR overlay đang mở | Tạm dừng timeline (dùng `animation-play-state` hoặc không kích hoạt) |
| Nếu khách cuộn tới sau khi trang đã tải > 30 s | Vẫn chạy (không có lý do bỏ) |

### 5.4. Pseudo-code

```
onIntersect(frame14, ratio >= 0.6):
    if (played or reducedMotion) { setFinalState(); return }
    played = true
    el.classList.add('play')     // mọi animation khai báo trong CSS, JS chỉ bật cờ
    setTimeout(() => canvasFireworks(), 5400)

// CSS
.photo-a { animation: in-a .55s cubic-bezier(.22,1,.36,1) .15s both,
                      out-a .85s cubic-bezier(.65,0,.35,1) 1.75s both; }
.photo-b { animation: in-b .55s cubic-bezier(.22,1,.36,1) .75s both,
                      out-b .85s cubic-bezier(.65,0,.35,1) 1.75s both; }
.center  { animation: fade-up .55s cubic-bezier(.22,1,.36,1) 2.10s both; }
```

> **Đánh đổi:** làm bằng CSS `@keyframes` (chọn) thay vì JS Web Animations → không cần thư viện, GPU-accelerated, dễ tắt bằng `prefers-reduced-motion`, nhưng muốn đổi giữa chừng thì phải reset class. Làm bằng JS (WAAPI) cho phép `pause()/reverse()/playbackRate` — chỉ cần nếu khách muốn "tua lại". **Chọn CSS.**

### 5.5. Vị trí cuối & an toàn cho màn thấp

- Desktop ≥1200: đúng toạ độ Figma (ảnh 493×734 tại `x=175` và `x=1336`).
- 768–1199: ảnh về 2 mép, **thu còn 38% bề ngang**, `opacity: .35`, nằm **sau** cột chữ (z-index thấp).
- ≤767: bỏ chặng "thu về hai bên" — thay bằng "2 ảnh thu về hàng ngang phía trên cột chữ" (translateY thay vì translateX). Cần khách xác nhận vì khác Figma.
- Màn thấp (`max-height: 599px`): ảnh ban đầu `scale 1.15` thay vì `1.35` để không tràn dọc.

---

## BƯỚC 6 — NHẠC NỀN "LỠ THƯƠNG NHAU"

### 6.1. Ràng buộc thực tế (không thể lách)

| Nền tảng | Autoplay có tiếng | Autoplay khi muted | Sau cú chạm đầu tiên | Ghi chú |
|---|---|---|---|---|
| iOS Safari | ❌ | ✅ | ✅ | Bắt buộc cú chạm; **không chỉnh được volume bằng JS** (chỉ nút cứng) |
| iOS Chrome/Edge (đều là WebKit) | ❌ | ✅ | ✅ | như trên |
| Android Chrome | ❌ (từ 2018) | ✅ | ✅ | Có thể chỉnh `volume` |
| Zalo / Messenger webview (Android) | ❌ | ✅ | ✅ **nhưng** có bản Zalo chặn cả sau cú chạm | Phải test máy thật |
| Zalo / Messenger (iOS) | ❌ | ✅ | ⚠️ thường ✅ | Có bản chặn `Audio` hoàn toàn |
| `<iframe>` YouTube có tiếng | ❌ | ✅ | ✅ | Cần `playVideo()` **trong** handler của cú chạm |

**Kết luận:** bất kỳ phương án nào cũng **phải có một nút bấm**. Không có "autoplay có tiếng" trên mobile — đừng cố.

### 6.2. So sánh phương án nhúng

| Phương án | Chất lượng | Dung lượng | Ổn định trong Zalo | Bản quyền | Chọn? |
|---|---|---|---|---|---|
| **A. MP3 tự host** (`<audio loop>`) + nút bật | Tốt (chọn bitrate) | 2.6–3.5 MB (toàn bài), ~1.2 MB (đoạn 60–90 s loop) | ★★★★★ phụ thuộc CDN | **Cần chủ dự án có quyền** | ✅ **nếu có bản quyền** |
| **B. YouTube IFrame API** (ẩn, chỉ audio) | Phụ thuộc mạng | ~1–2 MB/phút (tải cả video!) | ★★☆☆☆ hay bị chặn/treo | Hợp pháp (phát qua YouTube) | ⚠️ phương án dự phòng |
| **C. Nhúng link YouTube thường** (không API) | — | — | ★☆☆☆☆ | Hợp pháp | ❌ không điều khiển được |
| **D. Nhạc royalty-free thay thế** | Tốt | như A | ★★★★★ | Sạch | ✅ nếu không xin được quyền bài gốc |
| **E. Autoplay muted** | — | — | — | — | ❌ vô nghĩa (không ai nghe) |

**Đã chốt: phương án A.** File thật: `G:\Tiệc cưới\assets\audio\lo-thuong-nhau.mp3` — 5.606.223 B (~5,6 MB, khoảng 192 kbps). Vì `preload="none"`, file **chỉ tải khi khách bấm nút** nên không ảnh hưởng điểm LCP; trình duyệt stream dần qua range request (Vercel hỗ trợ sẵn). Nếu cần nhẹ hơn: hạ về 96–112 kbps (~2,5–3 MB) bằng ffmpeg — chưa làm vì máy chưa có ffmpeg và chất lượng hiện tại tốt.
Với **B**, phải chấp nhận: (i) tốn data gấp ~30 lần MP3; (ii) trên Zalo một số bản sẽ không phát; (iii) không ẩn được hoàn toàn thương hiệu YouTube nếu vi phạm điều khoản.

### 6.3. Spec nút nhạc

| Thuộc tính | Giá trị |
|---|---|
| Vị trí | Cố định góc **dưới–phải**, `right/bottom: max(16px, safe-area)` |
| Kích thước | 44×44 px (chuẩn vùng chạm), nền kem mờ `rgba(255,249,232,.92)`, viền 1px đỏ `.25` |
| Icon | Loa tắt (gạch chéo) / loa bật (2 sóng) — SVG 20px inline |
| Trạng thái | `aria-pressed="true|false"`, `aria-label="Bật nhạc nền" / "Tắt nhạc nền"` |
| Lưu trạng thái | `localStorage.weddingMusic = 'on' | 'off'` |
| Nhịp mời bấm (lần đầu) | Sau 1.2 s, nút phồng nhẹ `scale 1 → 1.08 → 1`, 1.4 s, tối đa 3 lần, dừng khi bấm |
| Fade | Vào 0 → 0.85 trong 600 ms; ra 0.85 → 0 trong 400 ms rồi `pause()` |
| Âm lượng mặc định | 0.35 (đủ nghe, không lấn) |
| Khi mở QR overlay | Giảm còn 0.15 (ducking) |
| Khi tab ẩn | `pause()` (tiết kiệm pin) |

### 6.4. Pseudo-code mở khoá âm thanh

```
const audio = new Audio('/assets/audio/lo-thuong-nhau.mp3')
audio.loop = true; audio.volume = 0.35; audio.preload = 'none'

function tryPlay() { audio.play().then(() => setBtn(true)).catch(() => setBtn(false)) }

// 1) Nhớ ý định của khách từ lần trước
const want = localStorage.getItem('weddingMusic') !== 'off'
if (want) {
  // 2) Chờ cú chạm ĐẦU TIÊN ở bất kỳ đâu, rồi mới phát
  const unlock = () => { tryPlay(); document.removeEventListener('pointerdown', unlock) }
  document.addEventListener('pointerdown', unlock, { once: true, passive: true })
}
btn.onclick = () => { audio.paused ? tryPlay() : (fadeOut(audio, 400), localStorage.setItem('weddingMusic','off')) }
```

> Lưu ý: gọi `audio.play()` **trong** handler `pointerdown` (không qua `setTimeout`) — nếu không, iOS coi là không có cử chỉ và chặn.

---

## BƯỚC 7 — TRANG CUỐI: PHÁO HOA + QR

### 7.1. Pháo hoa

| Thông số | Giá trị |
|---|---|
| Công nghệ | **Canvas 2D** một lớp `position: fixed; inset: 0; pointer-events: none; z-index: 60` |
| Kích hoạt | 2.5 s sau khi cột chữ hiện xong (mốc 2.90 s) ⇒ **5.4 s** từ lúc frame vào khung |
| Số quả | 3, bắn lệch nhau 0.45 s, ở 3 vị trí: (28%, 34%), (72%, 30%), (50%, 22%) |
| Mỗi quả | 110–140 hạt, toả tròn, tốc độ 180–320 px/s, trọng lực 520 px/s², ma sát 0.985 |
| Màu | `#FFF9E8`, `#FFD79A`, `#D52B1C`, `#F6E7C1` |
| Vòng đời mỗi quả | bay 0.9 s → nổ → mờ dần 1.4 s ⇒ tổng 2.3 s |
| Tự dừng | Sau 9 s hoặc khi tổng hạt < 20 → `cancelAnimationFrame` + xoá canvas |
| Kích thước | `devicePixelRatio` (cap 2), resize bằng `ResizeObserver` |
| Hiệu năng | Không dùng `shadowBlur` (đắt); vẽ bằng `fillRect` 2×2 hoặc `arc` bán kính 1.5–2.5 |
| Hạ cấp | `prefers-reduced-motion` → **không bắn** (hoặc 1 khung tĩnh 400 ms nếu khách muốn giữ cảm giác); `deviceMemory ≤ 2` → 60 hạt/quả, 2 quả |
| Tab ẩn | `visibilitychange` → tạm dừng |

**Điều kiện bắn lại:** không. Mỗi lần tải trang chỉ một lần.

### 7.2. Textbox "viền trong suốt, fill trong suốt"

Theo câu chữ trong yêu cầu, đây là hộp **không nhìn thấy** — chỉ để gom nội dung:

```css
.rsvp-box {
  background: transparent;      /* fill trong suốt */
  border: 1px solid transparent;/* viền trong suốt */
  padding: 24px 20px;
}
```

| Điểm cần xác nhận | Phương án A (chọn) | Phương án B |
|---|---|---|
| Viền | Hoàn toàn trong suốt (không thấy) | Viền mảnh `rgba(213,43,28,.25)` để nhóm nội dung |
| Nền | Trong suốt hoàn toàn | `rgba(255,249,232,.65)` để chữ nổi trên ảnh nền khi mobile |
| Bo góc | 0 (đúng chất giấy in) | 12px |

> Trên mobile, cột chữ nằm **đè lên ảnh nền mờ** — nếu nền hoàn toàn trong suốt, chữ đỏ trên ảnh đỏ sẽ khó đọc. **Đề xuất: dùng A ở desktop, B (nền kem 65%) ở mobile.** Cần khách chốt.

### 7.3. Hai nút mừng cưới + QR

| Thành phần | Spec |
|---|---|
| Nút "MỪNG NHÀ TRAI" | 178×42 (desktop) / full-width 48px (mobile), nền đỏ, chữ kem, Arima 14px, `letter-spacing .08em` |
| Nút "MỪNG NHÀ GÁI" | 170×42, như trên |
| Icon 囍 giữa | 30×32, **SVG inline** (không dùng font CJK để tránh thiếu glyph) |
| Hành vi | Bấm → mở overlay giữa màn hình, nền `rgba(255,249,232,.96)`, đóng bằng nút X / Esc / bấm nền |
| Nội dung overlay | Tên người nhận ("Sỹ Đức" / "Ánh Dương"), ảnh QR, nút "Lưu ảnh QR", ghi chú "Quét mã bằng app ngân hàng" |
| **Placeholder QR** | Khung 320×320 (`min(78vw, 320px)`) viền đứt nét `#D52B1C`, chữ "QR NHÀ TRAI / QR NHÀ GÁI (chờ ảnh)" |
| **Ảnh QR thật cần** | PNG **≥ 1024×1024**, nền trắng, **quiet zone ≥ 4 module** (≈ 40 px mỗi cạnh), không bo góc, không đổ bóng |
| Đường dẫn | `assets/qr/mung-nha-trai.png` ✅ **đã có** (830×830, nền trắng, quiet zone 9%) · `assets/qr/mung-nha-gai.png` ⏳ chờ |
| Nguồn ảnh đã nhận | Ảnh render 3D của thẻ VietQR (582×1280). Đã cắt vùng QR (115,315 – 352×352), phóng 2× nearest-neighbour, thêm viền trắng ⇒ file sạch, không bị nhoè. **Nên xin file QR gốc xuất từ app ngân hàng** để thay khi có |
| Thông tin hiển thị kèm QR nhà trai | "Chú rể — Sỹ Đức" · tên trên tài khoản: **NGUYEN SY DUC** · SĐT: **0989758866** (đúng như trên thẻ) |
| Tên file khi lưu | `QR-mung-cuoc-nha-trai.png` / `...-nha-gai.png` |
| Lưu ảnh | Desktop: `fetch → blob → <a download>`. iOS: mở ảnh + hướng dẫn "giữ tay → Lưu vào Ảnh" (Safari iOS không tải trực tiếp được) |

---

## BƯỚC 8 — RỦI RO, CẦN XÁC NHẬN, ASSET THIẾU

### 8.1. Rủi ro kỹ thuật

| # | Rủi ro | Mức | Giảm thiểu |
|---|---|---|---|
| 1 | **Bản quyền nhạc** — tải MP3 từ YouTube là vi phạm | 🔴 Cao | Xin chủ dự án file gốc/quyền, hoặc dùng nhạc royalty-free |
| 2 | Nhạc không phát trong Zalo một số bản | 🟠 TB | Nút nhạc có trạng thái rõ; nếu `play()` fail 2 lần → ẩn nút + không nhắc lại |
| 3 | iOS chặn autoplay ⇒ khách tưởng web "im lặng" | 🟠 TB | Nút phồng nhẹ 3 lần + tooltip "Bật nhạc" |
| 4 | 1.4 reflow mobile khác Figma (ảnh không còn 2 bên) | 🟠 TB | Cần khách duyệt mockup mobile trước khi code |
| 5 | Pháo hoa tụt FPS trên Android cũ | 🟡 TB | Cap 600 hạt, `deviceMemory` gate, tự dừng sau 9 s |
| 6 | `100vh` trên iOS gây tràn (thanh địa chỉ) | 🟡 TB | Dùng `100dvh` + fallback `100vh`, `env(safe-area-inset-*)` |
| 7 | Form RSVP spam / trùng dòng | 🟠 TB | Khoá nút khi đang gửi, mã `id` chống trùng (đã có trong Apps Script), giới hạn 1 lần/thiết bị/24 h |
| 8 | Link preview Zalo không đúng | 🟡 TB | `og:image` 1200×630 tuyệt đối (không dùng ảnh 16:9), `og:title` ≤ 60 ký tự, test bằng Zalo Debugger |
| 9 | Lace band (25 ô) render chậm nếu dựng bằng DOM | 🟢 Thấp | Export 1 tile PNG @2x, `repeat-y` |
| 10 | Mynerve thiếu dấu tiếng Việt | 🟢 Thấp | **Đã kiểm chứng**: Mynerve có subset `vietnamese`, hiển thị đúng "Sỹ Đức", "Ánh Dương", "Hoá ra" |
| 11 | Ảnh 1.4 (493×734) nặng nếu để PNG | 🟡 TB | AVIF q78 + WebP fallback, ~120–180 KB/ảnh |
| 12 | Khách mở bằng 3G yếu | 🟠 TB | Ảnh `loading="lazy"` + `fetchpriority="high"` cho 1.1; tổng ≤ 1.5 MB cho 4 màn đầu |

### 8.2. Cần khách xác nhận (chặn tiến độ)

**Đã chốt:** #1 = 18:00 · #2 = có MP3 · #3 = ưu tiên 2 bên, chấp nhận cặp-trên-cùng dưới 560 px · #4 = trong suốt hoàn toàn · #5 = giữ đúng Figma.

| # | Câu hỏi còn mở | Ảnh hưởng |
|---|---|---|
| 6 | Xác nhận tham dự **có bắt buộc** không, Số người có giới hạn trần không (đề xuất ≤ 10) | Chặn validate |
| 7 | QR nhà gái + **file QR gốc** của cả hai (ảnh hiện tại là ảnh render 3D, đã xử lý nhưng nên thay bằng file app ngân hàng xuất ra) | Chặn overlay |
| 8 | Có cần: thêm vào lịch (`.ics`), nút chia sẻ Zalo, đếm lượt xem? | Phạm vi |
| 9 | Tên miền chính thức (tạm dùng `thiep-cuoi-duc-duong.vercel.app`) | Link preview |
| 10 | Form ghi vào Google Sheet — dùng lại Apps Script đã viết cho bản cũ hay tạo Sheet mới? | Tích hợp |

### 8.3. Asset còn thiếu

| Asset | Định dạng | Kích thước mong đợi | Ghi chú |
|---|---|---|---|
| QR nhà trai | PNG | ✅ 830×830, quiet zone 9% | `assets/qr/mung-nha-trai.png` (đã xử lý từ ảnh render) |
| QR nhà gái | PNG | ≥ 1024×1024, quiet zone 4 module | **Chưa có** |
| Nhạc nền | MP3 | ✅ 5,6 MB | `assets/audio/lo-thuong-nhau.mp3` |
| Ảnh bìa 1.1 | JPEG/AVIF | 600×600 @2x | Có trong Figma, cần export 2× |
| 3 ảnh 1.2 | JPEG/AVIF | 720×505, 520×520 ×2 | Có trong Figma |
| Nền đen trắng 1.3 | JPEG/AVIF | 1920×2160 @2x | Có trong Figma |
| Khung màu 1.3 | JPEG/AVIF | 1000×1000 | Có trong Figma |
| Ảnh cô dâu 1.3 | JPEG/AVIF | 700×1050 | Có trong Figma |
| 2 ảnh 1.4 | JPEG/AVIF | 1000×1490 | Có trong Figma (`000052 1`, `000056 1`) |
| Dải lace | PNG | 144.8×399 @2x (289×798) | **Export 1 tile**, không export cả cột 9885 |
| Cụm 6 tim | PNG nền trong suốt | 380×820 @2x | Có thể vẽ lại bằng SVG |
| Icon 囍 | SVG | 32×32 viewBox | Vẽ tay, không dùng font |
| Tim nhỏ 1.3 | SVG | 38×46 viewBox | Vẽ tay |
| **Nhạc nền** | MP3 96–128 kbps | 60–90 s loop (≈1.2 MB) hoặc toàn bài | **Chặn** |
| Ảnh OG | JPEG | 1200×630, < 300 KB | Có thể dùng ảnh bìa |

---

## DANH SÁCH VIỆC (WBS) & THỨ TỰ THI CÔNG

| # | Việc | Phụ thuộc | Ước lượng |
|---|---|---|---|
| 1 | Chốt 10 câu hỏi mục 8.2 | khách | 0.5 ngày |
| 2 | Export asset từ Figma (8 ảnh @2x, lace tile, SVG icon) | #1 | 0.5 ngày |
| 3 | Dựng khung dải ngang + hệ `u` (tái dùng `--k` bản cũ) | #2 | 1 ngày |
| 4 | Frame 1.1 + cơ chế tách 2 (Bước 4) | #3 | 1 ngày |
| 5 | Frame 1.2 (thông tin 2 cột + dải 3 ảnh) | #3 | 1 ngày |
| 6 | Frame 1.3 (nền đen trắng + quote) | #3 | 0.5 ngày |
| 7 | Frame 1.4 desktop (form + 2 nút QR + textbox) | #3 | 1 ngày |
| 8 | Animation 1.4 (Bước 5) | #7 | 1 ngày |
| 9 | Pháo hoa + overlay QR (Bước 7) | #7 | 1 ngày |
| 10 | Nhạc nền (Bước 6) | #1 | 0.5 ngày |
| 11 | Reflow mobile 4 frame (Bước 3) | #4–#7 | **2 ngày** |
| 12 | Nối Google Sheet + kiểm thử trùng dòng | #7 | 0.5 ngày |
| 13 | QA 6 kích thước × 4 trình duyệt + máy thật | #9–#12 | 1.5 ngày |
| 14 | Deploy + link preview + bàn giao hướng dẫn | #13 | 0.5 ngày |

**Tổng: ≈ 13 ngày công** (2.5 tuần), trong đó **2 ngày** là phần mobile reflow — đây là khoản dễ bị đánh giá thấp nhất.

---

## CHECKLIST NGHIỆM THU

- [ ] 4 frame hiển thị đúng thứ tự, đúng nội dung, không sai chính tả/dấu
- [ ] Giờ & ngày & địa điểm khớp 100% với bản chốt của chủ dự án
- [ ] 1.1: nửa kem hiện trước → vuốt sang nửa đỏ, dừng đúng khối, không lọt khối
- [ ] Vuốt ngang không kích hoạt "vuốt về" của Safari/Zalo
- [ ] 1.4: 3 chặng chạy đúng timeline, tổng 2.9 s, không nhấp nháy
- [ ] 1.4: form bấm được ngay sau 2.9 s, nút không bấm được khi đang animation
- [ ] Pháo hoa bắn sau 5.4 s, tự dừng, không tụt FPS
- [ ] `prefers-reduced-motion`: không animation, không pháo hoa, nội dung hiện đủ
- [ ] Nhạc: nút bật/tắt rõ ràng, nhớ trạng thái, phát được sau cú chạm trên iOS
- [ ] QR: mở đúng overlay, quét được bằng ≥ 2 app ngân hàng, lưu ảnh được trên iOS + Android
- [ ] Form: 1 lần bấm = 1 dòng Sheet (kể cả bấm liên tục), lỗi mạng thì giữ dữ liệu
- [ ] Chữ nhỏ nhất ≥ 13px ở mọi kích thước
- [ ] Link preview Zalo/Facebook: ảnh bìa + tiêu đề + ngày cưới
- [ ] Tổng dung lượng màn đầu ≤ 1.5 MB, LCP < 2.5 s trên 4G
