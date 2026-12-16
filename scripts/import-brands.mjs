// 把内部资料库（source-data/brands-source.md，不入库、不公开）解析为结构化数据 src/data/brands.json。
// 只做字段抽取与算术派生（每 GB 单价、长周期折算），不生成评分、排名或体验描述。
// 内部审核注释（以 ">" 开头的行、"原资料核对记录"）只进入 _internal 字段，页面不渲染。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'source-data', 'brands-source.md');
const OUT = path.join(root, 'src', 'data', 'brands.json');
const verbose = process.argv.includes('--summary');

const SLUGS = {
  灵动云: 'lingdongyun', 暮光加速: 'muguang', 微风网络: 'weifeng', 飞猫云: 'feimaoyun', 大佬云: 'dalaoyun',
  飞V: 'flyv', 浪网: 'langwang', 隐形人: 'yinxingren', 梯子云: 'tiziyun', 无忧连接: 'wuyou',
  Firefly: 'firefly', 全球云: 'quanqiuyun', 唯兔云: 'weituyun', 灵猫网络: 'lingmao', 跨界云: 'kuajieyun',
  闪跃: 'shanyue', Sogo云: 'sogoyun', 星岛梦: 'xingdaomeng', 光速云: 'guangsuyun', U1S1: 'u1s1',
  极连云: 'jilianyun', 光年梯: 'guangnianti', 宇宙云: 'yuzhouyun', 二猫云: 'ermaoyun', 一翻云: 'yifanyun',
  边缘节点: 'bianyuanjiedian', 可信云: 'kexinyun', 速界: 'sujie', 快狸: 'kuaili', 榴莲云: 'liulianyun',
  闪电云: 'shandianyun', 环球云: 'huanqiuyun', 神行云: 'shenxingyun', 云界云: 'yunjieyun',
};

const lines = fs.readFileSync(SRC, 'utf8').replace(/^﻿/, '').split(/\r?\n/);
const starts = [];
lines.forEach((l, i) => { if (/^## /.test(l)) starts.push(i); });

/** 把 "key：value" 拆开；key 过长或含逗号时视为普通句子。 */
function splitKV(text) {
  const i = text.indexOf('：');
  if (i <= 0) return { text };
  const key = text.slice(0, i).trim();
  const bare = key.replace(/（[^）]*）/g, '');
  if (bare.length > 22 || /[，。；]/.test(bare)) return { text };
  return { text, key, value: text.slice(i + 1).trim() };
}

/** 极简块解析：段落、无序列表（含一层嵌套）、有序列表、表格。 */
function parseBlocks(ls) {
  const blocks = [];
  let cur = null;
  const flush = () => { if (cur) blocks.push(cur); cur = null; };
  for (const raw of ls) {
    const l = raw.replace(/\s+$/, '');
    if (!l.trim()) { flush(); continue; }
    if (/^\|/.test(l.trim())) {
      const cells = l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      if (!cur || cur.type !== 'table') { flush(); cur = { type: 'table', head: cells, rows: [] }; }
      else cur.rows.push(cells);
      continue;
    }
    let m;
    if ((m = l.match(/^(\s*)- (.*)$/))) {
      const item = { ...splitKV(m[2].trim()), children: [] };
      if (m[1].length >= 2 && cur && cur.type === 'ul' && cur.items.length) {
        cur.items[cur.items.length - 1].children.push(item);
      } else {
        if (!cur || cur.type !== 'ul') { flush(); cur = { type: 'ul', items: [] }; }
        cur.items.push(item);
      }
      continue;
    }
    if ((m = l.match(/^\d+\.\s*(.*)$/))) {
      if (!cur || cur.type !== 'ol') { flush(); cur = { type: 'ol', items: [] }; }
      cur.items.push(m[1].trim());
      continue;
    }
    flush();
    blocks.push({ type: 'p', text: l.trim() });
  }
  flush();
  return blocks;
}

const CYCLES = ['月付', '季付', '半年付', '年付', '两年付', '三年付'];
const MONTHS = { 月付: 1, 季付: 3, 半年付: 6, 年付: 12, 两年付: 24, 三年付: 36 };

function parsePlan(text) {
  const kv = splitKV(text);
  const name = kv.key ?? text;
  const body = kv.value ?? '';
  const plan = { name, raw: body, gb: null, perMonth: false, prices: {}, limited: /限时|限量|活动/.test(text) };
  const g = body.match(/([\d.,]+)\s*(GB|TB|G|T)(?![a-zA-Z])/i);
  if (g) {
    const n = parseFloat(g[1].replace(/,/g, ''));
    plan.gb = /^t/i.test(g[2]) ? n * 1000 : n;
    plan.perMonth = /\/\s*月/.test(body.slice(g.index + g[0].length, g.index + g[0].length + 4));
  }
  for (const c of ['月付', '季付', '年付']) {
    const m = body.match(new RegExp(`(?<![两半三])${c}\\s*¥\\s*([\\d.,]+)`));
    if (m) plan.prices[c] = parseFloat(m[1].replace(/,/g, ''));
  }
  // 两年付 / 半年付 被负向断言挡掉了，单独取
  for (const c of ['半年付', '两年付', '三年付']) {
    const m = body.match(new RegExp(`${c}\\s*¥\\s*([\\d.,]+)`));
    if (m) plan.prices[c] = parseFloat(m[1].replace(/,/g, ''));
  }
  let m;
  if (plan.prices['月付'] == null && (m = body.match(/¥\s*([\d.,]+)\s*\/\s*月/))) plan.prices['月付'] = parseFloat(m[1]);
  if (plan.prices['年付'] == null && (m = body.match(/¥\s*([\d.,]+)\s*\/\s*年/))) plan.prices['年付'] = parseFloat(m[1]);
  if (!Object.keys(plan.prices).length && (m = body.match(/¥\s*([\d.,]+)/))) plan.prices['一次性'] = parseFloat(m[1].replace(/,/g, ''));
  return plan;
}

function groupKind(key) {
  if (/周期套餐/.test(key)) return 'cycle';
  if (/长周期/.test(key)) return 'longterm';
  if (/年付小包/.test(key)) return 'yearly';
  if (/不限时/.test(key)) return 'pack';
  if (/独享|定制/.test(key)) return 'custom';
  return 'other';
}

const round = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;
const brands = [];
const warnings = [];

for (let b = 0; b < starts.length; b++) {
  const s = starts[b];
  const e = starts[b + 1] ?? lines.length;
  const seg = lines.slice(s, e);
  const title = seg[0].slice(3).trim();
  const tm = title.match(/^(.*?)\s*机场资料与(测试记录|历史记录)：(.*)$/);
  if (!tm) continue;
  const fullName = tm[1].trim();
  const headline = tm[3].trim();

  // 分节
  const sections = {};
  let curKey = '_pre';
  sections[curKey] = [];
  for (const l of seg.slice(1)) {
    const h = l.match(/^### ([一二三四五六七八九十]+)、(.*)$/);
    if (h) { curKey = h[1]; sections[curKey] = []; continue; }
    sections[curKey].push(l);
  }

  const pre = sections._pre;
  const internalNotes = pre.filter((l) => /^> /.test(l)).map((l) => l.slice(2).trim());
  const verifyLine = pre.find((l) => /^原资料核对记录/.test(l)) ?? '';
  const sourceBasis = /站长核实数据/.test(verifyLine) ? '站长核实数据' : /品牌资料表/.test(verifyLine) ? '品牌资料表' : '未注明';

  const basicBlocks = parseBlocks(sections['一'] ?? []);
  const basic = {};
  for (const blk of basicBlocks) if (blk.type === 'ul') for (const it of blk.items) if (it.key && !(it.key in basic)) basic[it.key] = it.value;

  const name = basic['中文名'] ?? fullName;
  const slug = SLUGS[name] ?? SLUGS[name.replace(/（.*）/, '')];
  if (!slug) { warnings.push(`无 slug：${name}`); continue; }

  // 线路与节点
  const lineBlocks = parseBlocks(sections['二'] ?? []);
  const line = {};
  for (const blk of lineBlocks) if (blk.type === 'ul') for (const it of blk.items) if (it.key) line[it.key] = it.value;
  const regionRaw = line['节点地区'] ?? '';
  const nodeM = regionRaw.match(/(\d+\+?)\s*个节点/);
  const regionList = regionRaw.split(/，\s*共/)[0].replace(/等$/, '').split('、').map((x) => x.trim()).filter(Boolean);
  const regionCountM = regionRaw.match(/共\s*(\d+)\s*个地区/);

  // 套餐
  const planBlocks = parseBlocks(sections['三'] ?? []);
  const planGroups = [];
  for (const blk of planBlocks) {
    if (blk.type !== 'ul') { if (blk.type === 'p') planGroups.push({ kind: 'note', title: '', notes: [blk.text], plans: [] }); continue; }
    for (const it of blk.items) {
      const gTitle = (it.key ?? it.text).replace(/：$/, '');
      const kind = groupKind(gTitle);
      const group = { kind, title: gTitle, plans: [], notes: [] };
      if (it.value) group.notes.push(it.value);
      for (const ch of it.children) {
        if (kind === 'longterm') {
          // 长周期分组里若逐档列出了价格（如“入门方案：季付 ¥71.25｜…”），并入同名周期套餐
          const target = ch.key && /¥/.test(ch.text) ? planGroups.flatMap((g) => (g.kind === 'cycle' ? g.plans : [])).find((p) => p.name === ch.key) : null;
          if (target) Object.assign(target.prices, parsePlan(ch.text).prices);
          else group.notes.push(ch.text);
        } else if (!/¥/.test(ch.text)) group.notes.push(ch.text);
        else group.plans.push(parsePlan(ch.text));
      }
      planGroups.push(group);
    }
  }

  // 派生指标（纯算术）
  const monthly = [];
  for (const g of planGroups) {
    if (g.kind !== 'cycle') continue;
    for (const p of g.plans) if (p.prices['月付'] != null && p.gb && !p.limited) monthly.push({ name: p.name, price: p.prices['月付'], gb: p.gb, perGb: round(p.prices['月付'] / p.gb) });
  }
  monthly.sort((a, b2) => a.price - b2.price);
  const entry = monthly[0] ?? null;
  const bestPerGb = monthly.length ? [...monthly].sort((a, b2) => a.perGb - b2.perGb)[0] : null;
  const maxGb = monthly.length ? Math.max(...monthly.map((x) => x.gb)) : null;
  const yearly = [];
  for (const g of planGroups) {
    for (const p of g.plans) {
      if ((g.kind === 'yearly' || /年付/.test(g.title)) && p.prices['年付'] != null && p.prices['月付'] == null) yearly.push({ name: p.name, price: p.prices['年付'], gb: p.gb, perMonth: round(p.prices['年付'] / 12, 2) });
    }
  }
  yearly.sort((a, b2) => a.price - b2.price);
  // 长周期折算：同一档位 年付 ÷ (月付×12)
  const cycleRatios = [];
  for (const g of planGroups) if (g.kind === 'cycle') for (const p of g.plans) {
    if (p.prices['月付'] && p.prices['年付']) cycleRatios.push({ name: p.name, ratio: round(p.prices['年付'] / (p.prices['月付'] * 12), 3) });
  }
  const cyclesOffered = CYCLES.filter((c) => planGroups.some((g) => g.kind === 'cycle' && g.plans.some((p) => p.prices[c] != null)));

  // 其余章节按通用块保存
  const generic = (k) => parseBlocks(sections[k] ?? []);
  const kvOf = (blocks) => { const o = {}; for (const blk of blocks) if (blk.type === 'ul') for (const it of blk.items) if (it.key && !(it.key in o)) o[it.key] = it.value; return o; };
  const trafficBlocks = generic('四');
  const deviceBlocks = generic('五');
  const mediaBlocks = generic('六');
  const couponBlocks = generic('七');
  const supportBlocks = generic('八');
  const stepsBlocks = generic('九');
  const coupon = kvOf(couponBlocks);
  const support = kvOf(supportBlocks);
  const device = kvOf(deviceBlocks);
  const media = kvOf(mediaBlocks);

  // 测试记录：按【标记】拆分
  const tests = [];
  let cur = null;
  for (const l of sections['十'] ?? []) {
    const m = l.match(/^【(.+?)】\s*(.*)$/);
    if (m) {
      if (cur) tests.push(cur);
      const label = m[1];
      const sourceType = /品牌方/.test(label) ? 'brand' : 'owner';
      const kind = /实测图/.test(label) ? 'latency-chart' : /连通性/.test(label) ? 'connectivity' : 'speed';
      cur = { label, when: m[2].trim(), sourceType, kind, _lines: [] };
      continue;
    }
    if (cur) cur._lines.push(l);
  }
  if (cur) tests.push(cur);
  for (const t of tests) {
    t.blocks = parseBlocks(t._lines);
    delete t._lines;
    if (t.kind === 'latency-chart') {
      const tbl = t.blocks.find((x) => x.type === 'table');
      const core = t.blocks.filter((x) => x.type === 'ul').flatMap((x) => x.items.map((i) => i.text)).join('｜');
      const num = (re) => { const mm = core.match(re); return mm ? parseFloat(mm[1]) : null; };
      t.summary = {
        nodes: num(/节点\s*(\d+)\s*个/), responded: num(/响应\s*(\d+)\s*个/), timeout: num(/超时\s*(\d+)\s*个/),
        rate: num(/响应率\s*([\d.]+)%/), avg: num(/平均延迟\s*([\d.]+)\s*ms/), min: num(/最低\s*([\d.]+)\s*ms/), max: num(/最高\s*([\d.]+)\s*ms/),
      };
      const slot = t.when.match(/(\d{2}:\d{2})[–-](\d{2}:\d{2})/);
      t.slot = slot ? `${slot[1]}–${slot[2]}` : null;
      t.regions = tbl ? tbl.rows.map((r) => ({ region: r[0], nodes: +r[1], responded: +r[2], timeout: +r[3], avg: parseFloat(r[4]) || null, min: parseFloat(r[5]) || null, max: parseFloat(r[6]) || null })) : [];
    }
  }
  const hasOwnerTest = tests.some((t) => t.sourceType === 'owner');
  const hasBrandTest = tests.some((t) => t.sourceType === 'brand');

  const alias = basic['别名'] ?? null;
  const enName = basic['英文名'] ?? basic['英文品牌'] ?? (fullName.match(/（([A-Za-z0-9 ]+)）/)?.[1] ?? null);

  brands.push({
    order: brands.length + 1,
    slug,
    name,
    fullName,
    enName,
    alias,
    founded: basic['成立时间'] ?? null,
    affUrl: basic['推广链接'] ?? null,
    headline,
    positioning: basic['品牌定位'] ?? null,
    advantage: basic['最大优势'] ?? null,
    audience: (basic['适合人群'] ?? '').split(/[，、]/).map((x) => x.trim()).filter(Boolean),
    sourceDate: '2026-12-09',
    sourceBasis,
    line: {
      tags: ['IEPL', 'IPLC', 'BGP'].filter((t) => new RegExp(t).test((sections['二'] ?? []).join('\n') + (basic['品牌定位'] ?? '') + headline)),
      regionsText: regionRaw,
      regions: regionList,
      regionCount: regionCountM ? +regionCountM[1] : regionList.length,
      regionsOpenEnded: /等，/.test(regionRaw) || /等$/.test(regionRaw.split(/，\s*共/)[0]),
      nodeCount: nodeM ? nodeM[1] : null,
      perRegion: line['各地区节点数'] ?? null,
      lineType: line['线路类型'] ?? null,
      protocol: line['协议'] ?? null,
      multiplier: line['倍率'] ?? null,
      blocks: lineBlocks,
    },
    planGroups,
    metrics: { entry, bestPerGb, maxGb, yearly: yearly[0] ?? null, cycleRatios, cyclesOffered, monthlyCount: monthly.length },
    trafficBlocks,
    device, deviceBlocks,
    media, mediaBlocks,
    coupon: { code: coupon['优惠码'] ?? null, discount: coupon['折扣'] ?? null, applies: coupon['适用套餐'] ?? null, excludes: coupon['不适用'] ?? null, limit: coupon['使用限制'] ?? null, blocks: couponBlocks },
    support, supportBlocks,
    steps: stepsBlocks.filter((x) => x.type === 'ol').flatMap((x) => x.items),
    tests,
    evidence: hasOwnerTest ? 'owner' : hasBrandTest ? 'brand' : 'none',
    _internal: { notes: internalNotes },
  });
}

// 仓库是公开的：内部审核注释单独写入 source-data/（已被 .gitignore 排除），不进入 src/data/brands.json。
const INTERNAL_OUT = path.join(root, 'source-data', 'brands-internal.json');
fs.writeFileSync(INTERNAL_OUT, JSON.stringify(Object.fromEntries(brands.map((b) => [b.slug, b._internal.notes])), null, 1), 'utf8');
const publicBrands = brands.map(({ _internal, ...b }) => b);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(publicBrands, null, 1), 'utf8');
console.log(`已解析 ${brands.length} 家 → ${path.relative(root, OUT)}`);
if (warnings.length) console.log('警告：\n' + warnings.join('\n'));

if (verbose) {
  const kinds = {};
  for (const br of brands) {
    for (const g of br.planGroups) kinds[`${g.kind}:${g.title}`] = (kinds[`${g.kind}:${g.title}`] || 0) + 1;
    const m = br.metrics;
    console.log([
      br.order, br.slug, br.name, br.enName ?? '-', br.founded ?? '-',
      m.entry ? `¥${m.entry.price}/${m.entry.gb}G` : 'NO-ENTRY', m.bestPerGb ? `best ¥${m.bestPerGb.perGb}/G` : '-', `max ${m.maxGb}`,
      m.yearly ? `年包¥${m.yearly.price}/${m.yearly.gb}G` : '-', `周期:${m.cyclesOffered.join('/')}`,
      `节点${br.line.nodeCount}`, `地区${br.line.regionCount}${br.line.regionsOpenEnded ? '+' : ''}`, br.line.lineType ?? '-', br.line.protocol ?? '-', br.line.multiplier ?? '-',
      `码:${br.coupon.code ?? '-'}/${br.coupon.discount ?? '-'}`, `证据:${br.evidence}`, br.tests.map((t) => t.kind + (t.slot ? `@${t.slot}` : '')).join(','),
    ].join(' | '));
  }
  console.log(kinds);
}
