import fs from 'node:fs';
const s = fs.readFileSync('G:\\Tiệc cưới\\design\\flat.svg', 'utf8');

// clip rects
console.log('=== clipPaths ===');
for (const cm of s.matchAll(/<clipPath id="([^"]+)">\s*<rect ([^>]*?)\/>/g)) {
  console.log(cm[1], cm[2].replace(/\s+/g, ' '));
}
console.log('=== structure ===');
const re = /<(\/?)([a-zA-Z:]+)([^>]*?)(\/?)>/g;
let m, depth = 0;
const out = [];
let skipUntil = -1;
while ((m = re.exec(s))) {
  const [full, close, tag, attrs, self] = m;
  if (close) { depth--; continue; }
  if (tag === 'defs') {
    const end = s.indexOf('</defs>', re.lastIndex);
    re.lastIndex = end + 7;
    continue;
  }
  if (depth <= 4) {
    const a = {};
    for (const am of attrs.matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)) a[am[1]] = am[2];
    const brief = {};
    for (const k of ['id','x','y','width','height','fill','opacity','transform','clip-path','filter','d','style','xlink:href'])
      if (a[k] !== undefined) brief[k] = a[k].length > 50 ? a[k].slice(0, 30) + `…[${a[k].length}]` : a[k];
    out.push('  '.repeat(depth) + tag + ' ' + JSON.stringify(brief));
  }
  if (!self) depth++;
}
console.log(out.join('\n'));
