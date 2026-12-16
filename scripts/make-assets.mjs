// 生成 public/og-default.png（1200×630）与 public/logo.png（512×512）。只在品牌视觉变更时手动运行。
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const font = `font-family="Microsoft YaHei, PingFang SC, Noto Sans CJK SC, sans-serif"`;
const mark = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect width="32" height="32" rx="8" fill="#0a6b57"/><path d="M7 16h6m6 0h6" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 3"/><circle cx="6" cy="16" r="2.5" fill="#fff"/><circle cx="26" cy="16" r="2.5" fill="#fff"/><rect x="12" y="11" width="8" height="10" rx="2.5" fill="none" stroke="#fff" stroke-width="2"/></g>`;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#e4dfd0" stroke-width="1"/></pattern></defs>
<rect width="1200" height="630" fill="#f6f4ee"/><rect width="1200" height="630" fill="url(#g)"/>
${mark(80, 80, 3)}
<text x="196" y="128" ${font} font-size="44" font-weight="700" fill="#14201c">网络代理</text>
<text x="196" y="166" font-family="Consolas, monospace" font-size="22" fill="#68756f" letter-spacing="3">NETDAILI.BLOG</text>
<text x="80" y="320" ${font} font-size="76" font-weight="700" fill="#14201c">讲清原理 · 给出步骤</text>
<text x="80" y="420" ${font} font-size="76" font-weight="700" fill="#0a6b57">标明证据</text>
<text x="80" y="520" ${font} font-size="30" fill="#3f4d48">网络代理是什么、怎么设置、怎么关闭 ｜ 34 家代理服务资料档案</text>
<rect x="80" y="560" width="1040" height="4" rx="2" fill="#0a6b57"/>
</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(path.join(pub, 'og-default.png'));
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 32 32">${mark(0, 0, 1)}</svg>`)).png().toFile(path.join(pub, 'logo.png'));
console.log('og-default.png / logo.png 已生成');
