/* ==========================================================================
   CẤU HÌNH — đây là file duy nhất cần sửa khi thay dữ liệu thật.
   (Không có thông tin bí mật nào ở đây; tất cả đều là link công khai.)
   ========================================================================== */
window.WEDDING_CONFIG = {
  /* (1) Link Google Maps cho 2 địa điểm.
         Đang dùng link tìm theo tên địa điểm (bấm là mở Google Maps, trên điện
         thoại sẽ tự mở app). Khi có link chính xác của địa điểm, chỉ cần dán
         link đó vào trong dấu nháy đơn bên dưới. */
  maps: {
    vuQuy: 'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent('Thung Lũng Hoa Hồ Tây, Ngõ 612 Đặng Thai Mai, Tây Hồ, Hà Nội'),
    thanhHon: 'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent('Trung tâm tiệc cưới và hội nghị MIPEC, Tây Sơn, Đống Đa, Hà Nội')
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
