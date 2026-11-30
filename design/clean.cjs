// Tạo design/clean.svg: ẩn các rect phủ texture giấy (pattern0/2/6/11)
// để lộ nền đỏ + chữ kem như thiết kế gốc.
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const src = fs.readFileSync(path.join(dir, 'flat.svg'), 'utf8');

let hidden = 0;
const out = src.replace(/<rect\b[^>]*>/g, (tag) => {
  const m = tag.match(/fill="url\(#pattern(\d+)_786_20191\)"/);
  if (!m) return tag;
  const n = Number(m[1]);
  if (![0, 2, 6, 11].includes(n)) return tag;
  hidden++;
  return tag.replace(/<rect\b/, '<rect visibility="hidden" data-paper="1"');
});

fs.writeFileSync(path.join(dir, 'clean.svg'), out);
console.log('paper rects hidden:', hidden);
