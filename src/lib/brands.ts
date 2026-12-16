import raw from '../data/brands.json';
import { CAVEATS, COUPON_HIDDEN, EVIDENCE, SHOW_TEST_IMAGES, TEST_IMAGES } from '../data/site';

export type Item = { text: string; key?: string; value?: string; children: Item[] };
export type Block =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: Item[] }
  | { type: 'ol'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] };
export type Plan = { name: string; raw: string; gb: number | null; perMonth: boolean; prices: Record<string, number>; limited: boolean };
export type PlanGroup = { kind: string; title: string; plans: Plan[]; notes: string[] };
export type RegionStat = { region: string; nodes: number; responded: number; timeout: number; avg: number | null; min: number | null; max: number | null };
export type Test = {
  label: string; when: string; sourceType: 'owner' | 'brand'; kind: 'latency-chart' | 'speed' | 'connectivity'; blocks: Block[];
  slot?: string | null; regions?: RegionStat[];
  summary?: { nodes: number | null; responded: number | null; timeout: number | null; rate: number | null; avg: number | null; min: number | null; max: number | null };
};
export type Brand = (typeof raw)[number] & { planGroups: PlanGroup[]; tests: Test[]; evidence: keyof typeof EVIDENCE };

// 内部审核注释不在 brands.json 里（导入脚本把它单独写到 source-data/）；这里再剥一次作为保险
// 截图原图不公开时，记录里“图片说明 / 实测图”的说法改成不依赖图片的写法
const withoutShots = (b: any) =>
  SHOW_TEST_IMAGES
    ? b
    : {
        ...b,
        tests: b.tests.map((t: any) => ({
          ...t,
          label: t.label === '宽带节点实测图' ? '节点延迟记录' : t.label,
          blocks: t.blocks.map((x: any) => (x.type === 'p' ? { ...x, text: x.text.replace(/^图片说明：/, '记录概要：').replace(/节点延迟实测图/, '节点延迟记录') } : x)),
        })),
      };
export const brands: Brand[] = (raw as any[]).map(({ _internal, ...b }) => withoutShots(b) as Brand);
export const bySlug = (slug: string) => brands.find((b) => b.slug === slug)!;

export const yuan = (n: number | null | undefined) => (n == null ? '—' : `¥${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, '')}`);
export const perGb = (n: number | null | undefined) => (n == null ? '—' : `¥${n.toFixed(3).replace(/0$/, '')}`);
export const gbText = (gb: number | null | undefined) => (gb == null ? '—' : gb >= 1000 && gb % 100 === 0 ? `${gb / 1000} TB` : `${gb} GB`);
export const pct = (ratio: number) => `${Math.round(ratio * 1000) / 10}%`;

export const evidenceOf = (b: Brand) => EVIDENCE[b.evidence];
export const caveatsOf = (b: Brand) => CAVEATS[b.slug] ?? [];
export const imageOf = (b: Brand) => (SHOW_TEST_IMAGES ? TEST_IMAGES[b.slug] ?? null : null);
/** 这份记录是否整理自截图（无论截图当前是否公开展示） */
export const hasShot = (b: Brand) => b.slug in TEST_IMAGES;
/** 线路标称：资料按档位 / 地区分别列出线路类型时（lineType 为空），不笼统归为某种专线。 */
export function lineLabel(b: Brand): string | null {
  if (!b.line.lineType) return null;
  const t = b.line.tags.filter((x) => x !== 'BGP');
  return t.length ? t.join(' / ') : null;
}
export const latencyTest = (b: Brand) => b.tests.find((t) => t.kind === 'latency-chart') ?? null;

export function couponOf(b: Brand) {
  if (!b.coupon.code) return { state: 'none' as const };
  if (COUPON_HIDDEN.has(b.slug)) return { state: 'conflict' as const };
  return { state: 'recorded' as const, code: b.coupon.code, discount: b.coupon.discount, applies: b.coupon.applies, excludes: b.coupon.excludes, limit: b.coupon.limit };
}

/** 档案页标题里用的一句话：只拼接资料字段，不加评价。 */
export function factLine(b: Brand) {
  const m = b.metrics;
  const parts: string[] = [];
  if (m.entry) parts.push(`入门档月付 ${yuan(m.entry.price)}（${gbText(m.entry.gb)}/月）`);
  if (b.line.nodeCount) parts.push(`${b.line.nodeCount} 个节点`);
  const lt = lineLabel(b);
  if (lt) parts.push(`标称 ${lt} 专线`);
  return parts.filter(Boolean).join('，');
}

/** “资料速读”：全部由字段算术得出。 */
export function quickRead(b: Brand): string[] {
  const m = b.metrics;
  const out: string[] = [];
  if (m.entry) out.push(`最便宜的常规月付档是「${m.entry.name}」：${yuan(m.entry.price)} 买 ${gbText(m.entry.gb)}，折合每 GB ${perGb(m.entry.perGb)}。`);
  if (m.bestPerGb && m.entry && m.bestPerGb.name !== m.entry.name)
    out.push(`每 GB 最低的档位是「${m.bestPerGb.name}」：${yuan(m.bestPerGb.price)} / ${gbText(m.bestPerGb.gb)}，每 GB ${perGb(m.bestPerGb.perGb)}——买得越大单价越低，但用不完就是浪费。`);
  const r = m.cycleRatios[0];
  if (r) out.push(`「${r.name}」年付总价相当于“月付 × 12”的 ${pct(r.ratio)}${r.ratio >= 0.95 ? '，长周期几乎没有折扣' : r.ratio <= 0.7 ? '，折扣幅度较大，但先月付试用仍是更稳妥的顺序' : ''}。`);
  else if (m.cyclesOffered.length <= 1) out.push('资料里只收录了月付价格，季付、年付等长周期报价未收录。');
  if (m.yearly) out.push(`年付小包「${m.yearly.name}」${yuan(m.yearly.price)}/年${m.yearly.gb ? `，每月 ${gbText(m.yearly.gb)}` : ''}，折合每月约 ${yuan(m.yearly.perMonth)}，适合用量很小的人。`);
  const lt = latencyTest(b);
  if (lt?.summary?.avg != null) out.push(`有一份 ${lt.slot ?? ''} 时段的节点延迟样本：${lt.summary.responded}/${lt.summary.nodes} 个节点有响应，有响应节点平均 ${lt.summary.avg} ms（站长记录，单次样本）。`);
  else if (b.evidence === 'brand') out.push('目前只有品牌方提供的测速记录，属于品牌方自测，不能当作独立测试结果。');
  else if (b.evidence === 'none') out.push('目前没有任何测试记录，本页只是资料档案，速度和稳定性请自行用最小套餐验证。');
  return out;
}

/** 基于资料字段生成的常见问题；资料缺失时如实写“未收录”。 */
export function brandFaq(b: Brand): { q: string; a: string }[] {
  const m = b.metrics;
  const faq: { q: string; a: string }[] = [];
  if (m.entry)
    faq.push({
      q: `${b.name}最便宜的套餐多少钱？`,
      a: `按 ${b.sourceDate} 的资料，${b.name}最便宜的常规月付档是「${m.entry.name}」，${yuan(m.entry.price)}/月含 ${gbText(m.entry.gb)}${m.yearly ? `；另有年付小包「${m.yearly.name}」${yuan(m.yearly.price)}/年` : ''}。价格可能变动，请以官网结算页为准。`,
    });
  faq.push({
    q: `${b.name}支持 Clash 等第三方客户端吗？`,
    a: `资料记录为：${b.device['第三方客户端'] ?? '未收录'}。订阅链接的获取方式：${b.device['订阅链接获取'] ?? '未收录'}。`,
  });
  faq.push({ q: `${b.name}可以退款吗？`, a: b.support['退款'] ? `资料记录：${b.support['退款']}。退款条件以官方条款和客服答复为准。` : '退款政策在现有资料中未收录，购买前建议先向客服确认。' });
  faq.push({ q: `${b.name}有免费试用吗？`, a: b.support['试用'] ? `资料记录：${b.support['试用']}。` : '是否提供试用在现有资料中未收录。常见做法是先买最小的月付套餐自行验证。' });
  faq.push({
    q: `${b.name}的速度和稳定性怎么样？`,
    a:
      b.evidence === 'owner'
        ? `本站只有站长提供的历史测试记录（见本页“测试记录”），属于特定时间、特定网络下的单次样本，不能代表长期表现，也没有经过第三方独立核实。`
        : b.evidence === 'brand'
          ? `目前只有品牌方提供的测速记录，属于品牌方自测。本站没有独立测试数据，不对速度和稳定性下结论。`
          : `本站目前没有${b.name}的任何测试记录，因此不对其速度和稳定性做评价。`,
  });
  return faq;
}

export const sortByEntry = (list: Brand[]) => [...list].sort((a, b) => (a.metrics.entry?.price ?? 1e9) - (b.metrics.entry?.price ?? 1e9) || a.name.localeCompare(b.name, 'zh'));
