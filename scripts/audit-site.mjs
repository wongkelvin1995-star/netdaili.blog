// 全站审计：对 dist/ 里的成品 HTML 做技术 SEO 与内容合规检查，并输出 reports/audit.md。
// 用法：npm run build && npm run audit
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SITE = 'https://netdaili.blog';
const errors = [];
const warns = [];
const err = (p, m) => errors.push(`${p} — ${m}`);
const warn = (p, m) => warns.push(`${p} — ${m}`);

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const toPath = (f) => '/' + path.relative(dist, f).replace(/\\/g, '/').replace(/index\.html$/, '').replace(/\.html$/, '/');
const exists = (p) => {
  const clean = decodeURI(p.split('#')[0].split('?')[0]);
  const f = path.join(dist, clean);
  return fs.existsSync(f) && (fs.statSync(f).isFile() || fs.existsSync(path.join(f, 'index.html')));
};
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) ?? [])[1];
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');

const pages = [];
const titles = new Map();
const descs = new Map();
const idsByPage = new Map();
for (const f of htmlFiles) {
  const p = toPath(f);
  const html = fs.readFileSync(f, 'utf8');
  idsByPage.set(p, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  pages.push({ p, html });
}

// 内部注释泄漏、禁用表述
const LEAK = ['优先复核', '审计状态', '字段检查', '原资料核对记录', '供 Claude Code', '_internal'];
const REVIEW = ['全网最', '强烈推荐', '永不掉线', '100% 稳定', '排名第一', '综合评分', '闭眼入', '首选机场'];

for (const { p, html } of pages) {
  const is404 = p === '/404/';
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1];
  const desc = attr((html.match(/<meta name="description"[^>]*>/) ?? [''])[0], 'content');
  const canon = attr((html.match(/<link rel="canonical"[^>]*>/) ?? [''])[0], 'href');
  const h1s = [...html.matchAll(/<h1[\s>]/g)].length;
  if (!/<html lang="zh-CN"/.test(html)) err(p, '缺少 <html lang="zh-CN">');
  if (!title) err(p, '缺少 <title>');
  else {
    if (titles.has(title)) err(p, `Title 与 ${titles.get(title)} 重复`);
    titles.set(title, p);
    const len = [...title].length;
    if (len > 42) warn(p, `Title 偏长（${len} 字）：${title}`);
    if (len < 10) warn(p, `Title 偏短（${len} 字）`);
  }
  if (!desc) err(p, '缺少 meta description');
  else {
    if (descs.has(desc)) err(p, `Description 与 ${descs.get(desc)} 重复`);
    descs.set(desc, p);
    const len = [...desc].length;
    if (len < 50 || len > 170) warn(p, `Description 长度 ${len} 字，建议 50–170`);
  }
  if (canon !== SITE + p) err(p, `Canonical 不匹配：${canon}`);
  if (h1s !== 1) err(p, `H1 数量为 ${h1s}`);
  if (!/<meta name="viewport"/.test(html)) err(p, '缺少 viewport');
  if (!is404 && /noindex/.test(html)) err(p, '意外的 noindex');

  // 标题层级
  const hs = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]);
  for (let i = 1; i < hs.length; i++) if (hs[i] - hs[i - 1] > 1) { warn(p, `标题层级跳跃：h${hs[i - 1]} → h${hs[i]}`); break; }

  // 结构化数据
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { err(p, `JSON-LD 解析失败：${e.message}`); }
  }
  if (!is404 && !/application\/ld\+json/.test(html)) warn(p, '没有结构化数据');
  if (/"@type":"(Review|AggregateRating)"|"ratingValue"/.test(html)) err(p, '出现评分类结构化数据');

  // 链接
  for (const m of html.matchAll(/<a\s[^>]*>/g)) {
    const tag = m[0];
    const href = attr(tag, 'href');
    if (href == null) { err(p, `<a> 缺少 href：${tag.slice(0, 80)}`); continue; }
    if (href.startsWith('#')) { if (href.length > 1 && !idsByPage.get(p).has(decodeURIComponent(href.slice(1)))) err(p, `页内锚点不存在：${href}`); continue; }
    if (href.startsWith('mailto:')) continue;
    if (href.startsWith('/')) {
      const [pathPart, hash] = href.split('#');
      if (!exists(pathPart)) { err(p, `内部链接 404：${href}`); continue; }
      if (!/\.[a-z0-9]+$/i.test(pathPart) && !pathPart.endsWith('/')) err(p, `内部链接缺少尾部斜杠：${href}`);
      if (hash && idsByPage.has(pathPart) && !idsByPage.get(pathPart).has(decodeURIComponent(hash))) err(p, `跨页锚点不存在：${href}`);
      continue;
    }
    if (/^https?:\/\//.test(href)) {
      if (href.startsWith(SITE)) { warn(p, `站内链接使用了绝对地址：${href}`); continue; }
      const rel = attr(tag, 'rel') ?? '';
      if (!/sponsored/.test(rel) || !/nofollow/.test(rel) || !/noopener/.test(rel)) err(p, `外链缺少 rel="sponsored nofollow noopener"：${href}`);
      if (!/推广链接/.test(html.slice(m.index, m.index + 400))) err(p, `推广链接未在可见文字中标注：${href}`);
      continue;
    }
    err(p, `无法识别的链接：${href}`);
  }

  // 图片
  for (const m of html.matchAll(/<img\s[^>]*>/g)) {
    const tag = m[0];
    const src = attr(tag, 'src');
    if (!attr(tag, 'alt')) err(p, `图片缺少 alt：${src}`);
    if (!attr(tag, 'width') || !attr(tag, 'height')) err(p, `图片缺少宽高：${src}`);
    if (src?.startsWith('/') && !exists(src)) err(p, `图片不存在：${src}`);
  }

  const body = text(html);
  for (const k of LEAK) if (html.includes(k)) err(p, `内部审核注释泄漏：“${k}”`);
  for (const k of REVIEW) if (body.includes(k)) warn(p, `需人工复核的表述：“${k}”`);
  const han = (body.match(/[一-鿿]/g) ?? []).length;
  if (!is404 && han < 400) warn(p, `正文偏薄（${han} 个汉字）`);
  pages.find((x) => x.p === p).han = han;
}

// sitemap / robots
const sm = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => !/\.(webp|png|jpg)$/.test(u));
const locSet = new Set(locs.map((u) => u.replace(SITE, '')));
for (const { p } of pages) if (p !== '/404/' && !locSet.has(p)) err(p, '未进入 sitemap');
for (const l of locSet) if (!pages.some((x) => x.p === l)) err(l, 'sitemap 中的地址没有对应页面');
for (const m of sm.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)) if (!exists(m[1].replace(SITE, ''))) err('sitemap.xml', `图片不存在：${m[1]}`);
const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) err('robots.txt', '缺少 Sitemap 声明');

// 入链统计：每个可索引页至少被 2 个其他页面链接
const inbound = new Map(pages.map((x) => [x.p, new Set()]));
for (const { p, html } of pages) for (const m of html.matchAll(/<a\s[^>]*href="(\/[^"#]*)/g)) if (inbound.has(m[1]) && m[1] !== p) inbound.get(m[1]).add(p);
for (const [p, s] of inbound) if (p !== '/404/' && s.size < 2) warn(p, `入链页面仅 ${s.size} 个`);

// 资料层面的清单（内部报告，不发布）
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'brands.json'), 'utf8'));
const miss = [];
for (const b of brands) {
  const m = [];
  if (!b.line.protocol) m.push('协议');
  if (!b.line.multiplier) m.push('倍率');
  if (!b.line.lineType) m.push('线路类型（独立字段）');
  if (!b.support['退款']) m.push('退款');
  if (!b.support['试用']) m.push('试用');
  if (!b.support['付款方式']) m.push('付款方式');
  if (!b.support['客服渠道']) m.push('客服渠道');
  if (!b.device['支持系统']) m.push('支持系统');
  if (b.coupon.code && !b.coupon.discount) m.push('优惠码折扣幅度');
  if (b.coupon.code && !b.coupon.applies) m.push('优惠码适用套餐');
  if (!b.founded) m.push('成立时间');
  if (b.metrics.cyclesOffered.length <= 1) m.push('长周期报价');
  if (m.length) miss.push(`| ${b.name} | ${m.join('、')} |`);
}
// 内部审核注释只存在于本机的 source-data/（不进仓库）；没有该文件时冲突清单留空。
const internalFile = path.join(root, 'source-data', 'brands-internal.json');
const internal = fs.existsSync(internalFile) ? JSON.parse(fs.readFileSync(internalFile, 'utf8')) : {};
const conflicts = brands.flatMap((b) => (internal[b.slug] ?? []).filter((n) => /优先复核/.test(n)).map((n) => `- **${b.name}**：${n.replace(/^优先复核：/, '')}`));

// 公开仓库检查：提交进仓库的数据文件里不得出现内部审核注释
const publicJson = fs.readFileSync(path.join(root, 'src', 'data', 'brands.json'), 'utf8');
for (const s of LEAK) if (publicJson.includes(s)) err('src/data/brands.json', `公开数据文件中出现内部字样「${s}」`);

const ev = (k) => brands.filter((b) => b.evidence === k).map((b) => b.name);
const out = `# 全站审计报告（内部文件，不发布）

生成时间：${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC ｜ 页面数：${pages.length} ｜ 错误：${errors.length} ｜ 提示：${warns.length}

## 一、技术检查结果

### 错误（${errors.length}）
${errors.length ? errors.map((e) => `- ${e}`).join('\n') : '无。'}

### 提示（${warns.length}）
${warns.length ? warns.map((e) => `- ${e}`).join('\n') : '无。'}

### 已覆盖的检查项
唯一 Title / Description、Canonical、单一 H1、标题层级、lang、viewport、JSON-LD 可解析、无评分类结构化数据、内部链接与锚点可达、尾部斜杠一致、外链 rel 与可见标注、图片 alt / 宽高 / 文件存在、sitemap 与页面一一对应、robots 声明、内部审核注释泄漏、入链数量、正文字数。

## 二、证据等级分布
- 站长记录（${ev('owner').length}）：${ev('owner').join('、')}
- 品牌方记录（${ev('brand').length}）：${ev('brand').join('、')}
- 待实测（${ev('none').length}）：${ev('none').join('、')}

## 三、缺失字段清单（页面上显示为“未收录”）
| 品牌 | 缺失字段 |
|---|---|
${miss.join('\n')}

## 四、数据冲突与优先复核项
${conflicts.join('\n')}

## 五、未确认的商业政策（发布前建议站长核对）
- 全部 34 家的价格、套餐与优惠码：资料日期 2026-12-09，本次未在结算页复核；页面已统一标注“历史资料 · 待复核”。
- 优惠码：大佬云、无忧连接因写法冲突未展示；其余按资料记录展示并注明未经结算页复核。${brands.filter((b) => b.coupon.code && !b.coupon.discount).length} 家只有代码、无折扣幅度，页面未推断折扣。
- 灵动云第三方订阅资格与付款渠道状态：页面按“待官方确认”表述。
- 各家退款、试用政策：见上表缺失项。

## 六、测试样本的限制
- 延迟样本 6 份（暮光加速、隐形人、飞猫云、梯子云、飞V、灵动云），均为站长记录；除灵动云（2026-11-29）外日期为 2026-11-30 至 2026-12-02 区间，未注明省市与运营商。
- 飞猫云延迟样本无原图；其余 5 份与灵动云四节点测速图已随站发布。
- 灵动云四节点 Speed Test 截图未注明测试日期与测试网络，数值为人工抄录自图片。
- 无编辑独立复测；不同样本不可横向比较，站内未生成任何排名或评分。

## 七、本次无法执行的检查项
- 线上状态码、HTTPS / www 跳转、响应头与压缩（需部署后检查）。
- Bing Webmaster Tools 验证、站点地图提交与实际抓取 / 索引数据（需站长账号；验证码填入 src/data/site.ts 的 bingVerify）。
- IndexNow 推送（部署后运行 npm run indexnow）。
- 34 家品牌事实的实时复核（需官网、结算页或后台权限）。
- 作者资料：未收到提交的作者档案，当前以“网络代理编辑部”署名，未生成任何个人经历。

## 八、各页正文字数（汉字）
${pages.filter((x) => x.p !== '/404/').sort((a, b) => a.han - b.han).map((x) => `- ${x.han} · ${x.p}`).join('\n')}
`;
fs.mkdirSync(path.join(root, 'reports'), { recursive: true });
fs.writeFileSync(path.join(root, 'reports', 'audit.md'), out, 'utf8');
console.log(`页面 ${pages.length} ｜ 错误 ${errors.length} ｜ 提示 ${warns.length} → reports/audit.md`);
if (errors.length) { console.log('\n错误：\n' + errors.slice(0, 60).join('\n')); }
if (warns.length) { console.log('\n提示：\n' + warns.slice(0, 80).join('\n')); }
process.exitCode = errors.length ? 1 : 0;
