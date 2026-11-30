import fs from 'node:fs';

const src = 'G:\\Tiệc cưới\\design\\WEB.svg';
const out = 'G:\\Tiệc cưới\\design\\flat.svg';

let s = fs.readFileSync(src, 'utf8');
let n = 0;
s = s.replace(/(<image[^>]*?id="(image\d+)_786_20191"[^>]*?xlink:href=")data:image\/(jpeg|png);base64,[^"]*(")/g,
  (m, pre, id, subtype, post) => {
    const ext = subtype === 'jpeg' ? 'jpg' : subtype;
    n++;
    return `${pre}images/${id}_786_20191.${ext}${post}`;
  });
console.log('replaced', n, 'images; out length', s.length);
fs.writeFileSync(out, s);
