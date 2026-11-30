/**
 * ============================================================================
 *  XÁC NHẬN THAM DỰ → GOOGLE SHEET
 *  Thiệp cưới Sỹ Đức & Ánh Dương
 * ============================================================================
 *
 *  CÁCH DÙNG (tóm tắt — hướng dẫn chi tiết có trong docs/huong-dan-google-sheet.md)
 *  1. Mở Google Sheet của bạn → Tiện ích mở rộng → Apps Script.
 *  2. Xoá hết code mẫu, dán toàn bộ file này vào, bấm Lưu (Ctrl+S).
 *  3. Triển khai → Tuỳ chọn triển khai mới → Ứng dụng web.
 *     - Thực thi dưới dạng: Tôi
 *     - Ai có quyền truy cập: Mọi người
 *  4. Copy URL kết thúc bằng /exec, dán vào `rsvpEndpoint` trong
 *     assets/js/config.js.
 *
 *  Mỗi lần khách bấm "Gửi" trên thiệp = đúng 1 dòng mới trong sheet.
 *  Nếu mạng lỗi và khách bấm lại, `id` gửi kèm không đổi → không bị ghi trùng.
 * ============================================================================
 */

/* Tên tab (sheet) sẽ ghi dữ liệu. Để trống '' nếu muốn dùng tab đang mở đầu tiên. */
var SHEET_NAME = 'RSVP';

/* Tiêu đề các cột — chỉ dùng khi sheet còn trống và cần tạo dòng tiêu đề. */
var HEADERS = ['Thời gian', 'Họ tên', 'Tham dự lễ', 'Số người đi cùng', 'Lời chúc', 'Mã', 'Nguồn'];

/* Múi giờ dùng để ghi thời gian. */
var TIMEZONE = 'Asia/Ho_Chi_Minh';

/**
 * Nhận dữ liệu từ thiệp (POST).
 * Thiệp gửi Content-Type: text/plain để tránh preflight CORS,
 * nên body vẫn là một chuỗi JSON.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    // Khoá để 2 người bấm cùng lúc không ghi đè nhau.
    lock.waitLock(20000);

    if (!e || !e.postData || !e.postData.contents) {
      return json({ ok: false, error: 'empty' });
    }

    var data = JSON.parse(e.postData.contents);
    var id = String(data.id || '').slice(0, 40);

    var sheet = getSheet();

    // Chống ghi trùng: nếu `id` này đã có trong cột "Mã" thì bỏ qua.
    if (id) {
      var last = Math.max(sheet.getLastRow(), 1);
      var from = Math.max(2, last - 3000);
      var ids = sheet.getRange(from, 6, Math.max(1, last - from + 1), 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === id) {
          return json({ ok: true, duplicate: true });
        }
      }
    }

    sheet.appendRow([
      Utilities.formatDate(new Date(), TIMEZONE, 'dd/MM/yyyy HH:mm:ss'),
      String(data.name || '').slice(0, 120),
      String(data.ceremony || '').slice(0, 80),
      Number(data.guests || 0),
      String(data.wish || '').slice(0, 800),
      id,
      String(data.page || '').slice(0, 300)
    ]);

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

/**
 * Mở link /exec trên trình duyệt để kiểm tra đã deploy đúng.
 */
function doGet(e) {
  var sheet = getSheet();
  return json({
    ok: true,
    message: 'Endpoint xác nhận tham dự đã hoạt động.',
    rows: Math.max(0, sheet.getLastRow() - 1)
  });
}

function getSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : ss.getSheets()[0];

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME || 'RSVP');
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 150);
    sheet.setColumnWidth(2, 180);
    sheet.setColumnWidth(3, 170);
    sheet.setColumnWidth(4, 120);
    sheet.setColumnWidth(5, 320);
  }
  return sheet;
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
