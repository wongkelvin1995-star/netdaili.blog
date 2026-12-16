// 站点级配置。作者 / 站长验证码等需要站长本人确认的字段集中在这里，留空则页面不输出。
export const SITE = {
  name: '网络代理',
  enName: 'NetDaili',
  domain: 'netdaili.blog',
  url: 'https://netdaili.blog',
  tagline: '讲清原理，给出步骤，标明证据',
  description:
    '网络代理是什么、怎么设置、怎么关闭、报错怎么排查——用大白话讲清楚；另整理 34 家代理服务的套餐价格、线路节点与带来源标注的测试记录，不编排名。',
  lang: 'zh-CN',
  // 署名：未收到站长提交的作者资料前，统一以编辑部署名，不虚构个人经历。
  author: {
    name: '网络代理编辑部',
    type: 'Organization' as 'Organization' | 'Person',
    url: '/guanyu/',
    bio: '负责本站知识文章的撰写与服务资料的整理、标注和更正。',
  },
  founded: '2026-12-16',
  dataDate: '2026-12-09', // 服务资料的原始资料日期
  updated: '2026-12-16',
  // Bing 站长工具验证码（msvalidate.01），留空不输出
  bingVerify: '',
  // IndexNow 密钥，对应 public/<key>.txt
  indexNowKey: 'b7e4c1d09a3f4e6b8c2d5f7a1e9b3c60',
  contactEmail: '',
};

export const NAV = [
  { href: '/zhishi/', label: '代理知识' },
  { href: '/zhishi/wangluo-daili-shezhi/', label: '设置教程' },
  { href: '/fuwu/', label: '服务档案' },
  { href: '/jiage/', label: '价格对照' },
  { href: '/shice/', label: '实测样本' },
  { href: '/fangfa/', label: '资料方法' },
];

export const EVIDENCE = {
  owner: { label: '站长记录', desc: '有站长提供的测试截图或测速文字记录，测试方法与环境未经第三方独立核实。', cls: 'ev-owner' },
  brand: { label: '品牌方记录', desc: '仅有品牌方提供的测速或检测记录，不属于独立测试。', cls: 'ev-brand' },
  none: { label: '待实测', desc: '目前只有套餐与线路资料，没有任何测试记录，本站不对其速度和稳定性做判断。', cls: 'ev-none' },
} as const;

/**
 * 是否公开展示站长提供的测试截图原图。
 * 目前为 false：6 张截图中有 5 张带有其他网站（机场节点数据中心）的标识，
 * 使用权确认前只发布整理后的数据，图片文件保存在 source-data/shice-images/（不进仓库、不部署）。
 * 确认有权使用后：把图片移回 public/images/shice/，再把这里改为 true。
 */
export const SHOW_TEST_IMAGES = false;

/** 站长提供的实测图（开启后位于 public/images/shice/）。飞猫云有文字记录但没有截图。 */
export const TEST_IMAGES: Record<string, { src: string; w: number; h: number; alt: string }> = {
  lingdongyun: { src: '/images/shice/lingdongyun-jiedian-yanchi-2000-2100.webp', w: 1874, h: 2000, alt: '灵动云 60 个节点延迟实测图：2026-11-29 北京时间 20:00–21:00，60 个节点全部有响应，平均延迟 41.8 ms' },
  muguang: { src: '/images/shice/muguang-jiedian-yanchi-0100-0200.webp', w: 1326, h: 2000, alt: '暮光加速 60 个节点延迟实测图：北京时间 01:00–02:00，60 个节点全部有响应，平均延迟 71.8 ms' },
  flyv: { src: '/images/shice/flyv-jiedian-yanchi-1700-1800.webp', w: 1325, h: 2000, alt: '飞V（FlyV）60 个节点延迟实测图：北京时间 17:00–18:00，59 个节点有响应，平均延迟 39.6 ms' },
  yinxingren: { src: '/images/shice/yinxingren-jiedian-yanchi-0700-0800.webp', w: 1330, h: 2000, alt: '隐形人 60 个节点延迟实测图：北京时间 07:00–08:00，57 个节点有响应，平均延迟 74.0 ms' },
  tiziyun: { src: '/images/shice/tiziyun-jiedian-yanchi-1400-1500.webp', w: 1333, h: 2000, alt: '梯子云 49 个可识别节点延迟实测图：北京时间 14:00–15:00，48 个节点有响应，平均延迟 81.8 ms' },
};

/** 灵动云四节点 Speed Test 截图整理（站长提供，原图未注明日期与测试网络）。数值逐项抄自图片。 */
export const LINGDONG_SPEEDTEST = {
  image: { src: '/images/shice/lingdongyun-speedtest-sijiedian.webp', w: 1851, h: 2000, alt: '灵动云新加坡、日本、美国、香港四个节点的 Cloudflare Speed Test 测速结果汇总图：下载、上传、延迟、抖动与丢包' },
  tool: 'Cloudflare Speed Test',
  window: '01:08–01:15（图片标注，未注明日期与测试网络）',
  rows: [
    { node: '新加坡', loc: 'Singapore', time: '1:08:44', down: 104, up: 50.9, latency: 23.2, jitter: 3.84, loss: '0%' },
    { node: '日本', loc: 'Tokyo', time: '1:10:56', down: 81.4, up: 43.4, latency: 96, jitter: 11.8, loss: '0%' },
    { node: '美国', loc: 'Salt Lake City', time: '1:13:24', down: 57.5, up: 47.5, latency: 203, jitter: 8.94, loss: '0%' },
    { node: '香港', loc: 'Hong Kong', time: '1:15:25', down: 94.7, up: 50.4, latency: 54.8, jitter: 6.58, loss: '未测出' },
  ],
};

/** 公开展示的“待确认事项”。来自资料审计结论，用面向读者的话重写，不照搬内部注释。 */
export const CAVEATS: Record<string, string[]> = {
  lingdongyun: [
    '第三方客户端订阅链接的申请资格近期有过调整：有反馈称需年付且达到 ¥200 门槛才可申请专属订阅，具体条件请以官方最新政策和客服答复为准；默认使用方式是官方客户端。',
    '付款渠道（尤其微信支付）近期有过维护记录，下单前请以结算页实际可选的方式为准。',
    '晚高峰延迟样本只说明当次节点有响应和延迟读数，不能据此推断 4K / 8K 播放或全天表现。',
  ],
  weifeng: ['资料中的节点清单为 53 个，品牌方测速样本为 50 个，两者统计口径不同，不能当作同一份“当前节点总数”。'],
  feimaoyun: [
    '63 个节点的分项数字只覆盖 6 个地区，其余标称地区（东南亚、欧洲、南美等）的实际可用范围待查。',
    '宇宙版年付 ¥1360 与“年付 8 折”的统一规则算出来的数字不一致，此处保留原始报价，实际以结算页为准。',
  ],
  dalaoyun: ['该品牌的优惠码在不同时间的资料里写法不一致，本站无法判断哪个有效，暂不展示；如需使用请在结算页或向客服确认。'],
  wuyou: ['该品牌的优惠码在不同时间的资料里写法不一致，本站无法判断哪个有效，暂不展示；如需使用请在结算页或向客服确认。'],
};

/** 优惠码记录存在冲突、暂不公开的品牌 */
export const COUPON_HIDDEN = new Set(['dalaoyun', 'wuyou']);
