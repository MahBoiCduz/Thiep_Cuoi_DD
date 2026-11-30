// design/photo.svg: ẩn chữ kem (#FFF9E8) và texture giấy để crop ảnh sạch
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'flat.svg'), 'utf8');

let hiddenPaths = 0;
let out = src.replace(/<path\b[^>]*>/g, (tag) => {
  if (/fill="#FFF9E8"/i.test(tag)) { hiddenPaths++; return tag.replace(/<path\b/, '<path visibility="hidden"'); }
  return tag;
});

let hiddenPaper = 0;
out = out.replace(/<rect\b[^>]*>/g, (tag) => {
  const m = tag.match(/fill="url\(#pattern(\d+)_786_20191\)"/);
  if (!m) return tag;
  if (![0, 2, 6, 11].includes(Number(m[1]))) return tag;
  hiddenPaper++;
  return tag.replace(/<rect\b/, '<rect visibility="hidden"');
});

fs.writeFileSync(path.join(__dirname, 'photo.svg'), out);
console.log('hidden paths:', hiddenPaths, 'paper rects:', hiddenPaper);
