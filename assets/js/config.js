/* ==========================================================================
   CẤU HÌNH — đây là file duy nhất cần sửa khi thay dữ liệu thật.
   (Không có thông tin bí mật nào ở đây; tất cả đều là link công khai.)
   ========================================================================== */
window.WEDDING_CONFIG = {
  /* (1) Link Google Maps cho 2 địa điểm (link chia sẻ chính xác từ gia đình). */
  maps: {
    vuQuy: 'https://share.google/GhRYWkHggpvcw91pr',
    thanhHon: 'https://share.google/6PCKbErNGKWrp0Rdi'
  },

  /* (4) Link Google Apps Script để ghi xác nhận tham dự vào Google Sheet.
         Dán URL sau khi deploy Apps Script vào giữa 2 dấu nháy đơn.
         Xem hướng dẫn từng bước: docs/huong-dan-google-sheet.md
         Ví dụ: 'https://script.google.com/macros/s/AKfy.../exec' */
  rsvpEndpoint: 'https://script.google.com/macros/s/AKfycbxS0vU4Au34xUguQXq6Bb-JmKIdKXHANL7UWeL7KK-XUjvpoAPOiVD7fDwOQ7BBFVOiXA/exec',

  /* (3) Ảnh QR mừng cưới. Thay 2 file trong assets/img/ bằng ảnh QR thật
         (nên dùng ảnh vuông, tối thiểu 600×600, có nền trắng). */
  qr: {
    bride: 'assets/qr/mung-nha-gai.png',
    groom: 'assets/qr/mung-nha-trai.png'
  }
};
