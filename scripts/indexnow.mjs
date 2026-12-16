// 部署上线后运行：把 sitemap 中的全部地址提交给 IndexNow（Bing 等）。
// 用法：npm run build && npm run indexnow            → 提交全部
//       npm run indexnow -- /fuwu/lingdongyun/ /jiage/ → 只提交指定路径
// 前提：https://netdaili.blog/<key>.txt 已能公开访问（文件在 public/ 下，随站点一起部署）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'netdaili.blog';
const KEY = 'b7e4c1d09a3f4e6b8c2d5f7a1e9b3c60';

const args = process.argv.slice(2).filter((a) => a.startsWith('/'));
let urlList;
if (args.length) urlList = args.map((p) => `https://${HOST}${p}`);
else {
  const sm = fs.readFileSync(path.join(root, 'dist', 'sitemap.xml'), 'utf8');
  urlList = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => !/\.(webp|png|jpe?g)$/.test(u));
}

const check = await fetch(`https://${HOST}/${KEY}.txt`).then((r) => (r.ok ? r.text() : '')).catch(() => '');
if (check.trim() !== KEY) {
  console.error(`密钥文件 https://${HOST}/${KEY}.txt 无法访问或内容不符，站点可能尚未部署。已取消提交。`);
  process.exit(1);
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow 返回 ${res.status}，提交 ${urlList.length} 个地址`);
