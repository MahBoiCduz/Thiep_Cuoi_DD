// Server tĩnh để xem thử trên điện thoại trong cùng mạng Wi-Fi.
// Chạy:  node design/preview-server.cjs          (mặc định cổng 4173)
//        node design/preview-server.cjs 8080     (đổi cổng)
// Không cần cài thêm gì — chỉ dùng module có sẵn của Node.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const port = Number(process.argv[2] || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.md': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch (e) {
    res.writeHead(400).end('bad request');
    return;
  }
  if (urlPath === '/') urlPath = '/index.html';

  const file = path.normalize(path.join(root, urlPath));
  // Chặn truy cập ra ngoài thư mục dự án (../..)
  if (!file.startsWith(root)) {
    res.writeHead(403).end('forbidden');
    return;
  }

  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
        .end('404 — không tìm thấy: ' + urlPath);
      return;
    }
    const ext = path.extname(file).toLowerCase();
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    };
    // Hỗ trợ tua nhạc trong thẻ <audio>
    const range = req.headers.range;
    if (range && /^bytes=\d*-\d*$/.test(range)) {
      const parts = range.replace('bytes=', '').split('-');
      const start = parts[0] ? Number(parts[0]) : 0;
      const end = parts[1] ? Number(parts[1]) : stat.size - 1;
      if (start < stat.size) {
        headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + stat.size;
        headers['Accept-Ranges'] = 'bytes';
        headers['Content-Length'] = end - start + 1;
        res.writeHead(206, headers);
        fs.createReadStream(file, { start, end }).pipe(res);
        return;
      }
    }
    headers['Content-Length'] = stat.size;
    headers['Accept-Ranges'] = 'bytes';
    res.writeHead(200, headers);
    fs.createReadStream(file).pipe(res);
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log('');
    console.log('  Cổng ' + port + ' đang bị chiếm. Chạy lại với cổng khác, ví dụ:');
    console.log('    node design/preview-server.cjs 8080');
    console.log('');
    process.exit(1);
  }
  throw err;
});

server.listen(port, '0.0.0.0', () => {
  const nets = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) addresses.push(net.address);
    }
  }
  console.log('');
  console.log('  Thiệp cưới đang chạy tại:');
  console.log('    Máy này            :  http://localhost:' + port + '/');
  addresses.forEach((ip) => {
    console.log('    Điện thoại (Wi-Fi) :  http://' + ip + ':' + port + '/');
  });
  if (!addresses.length) {
    console.log('    (Không thấy IP LAN — kiểm tra kết nối mạng của máy tính)');
  }
  console.log('');
  console.log('  Lưu ý: điện thoại phải ở CÙNG mạng Wi-Fi với máy tính.');
  console.log('  Nếu không vào được, mở Windows Firewall cho Node.js (Private network)');
  console.log('  hoặc chạy PowerShell bằng quyền Admin:');
  console.log('    netsh advfirewall firewall add rule name="Wedding Preview" dir=in action=allow protocol=TCP localport=' + port);
  console.log('');
  console.log('  Ctrl+C để dừng.');
});
