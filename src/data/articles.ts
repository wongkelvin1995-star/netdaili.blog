export type ArticleMeta = {
  slug: string;
  title: string; // <title> 与列表标题
  h1: string;
  description: string;
  category: '基础概念' | '设置与排错' | '线路与协议' | '选择与价格' | '数据解读';
  keywords: string[];
  date: string;
  updated: string;
  minutes: number;
  lead: string; // 列表页摘要
};

const D = '2026-12-16';

export const ARTICLES: ArticleMeta[] = [
  {
    slug: 'wangluo-daili-shi-shenme',
    title: '网络代理是什么意思？工作原理、类型与用途一次讲清',
    h1: '网络代理是什么：工作原理、常见类型与用途',
    description: '网络代理就是替你转发请求的中间服务器。本文用一张路径图讲清它的工作原理，区分正向、反向与透明代理，说明能做什么、不能做什么，以及使用时的风险。',
    category: '基础概念',
    keywords: ['网络代理是什么', '网络代理是什么意思', '代理服务器', '正向代理', '反向代理'],
    date: D, updated: D, minutes: 8,
    lead: '从“请求先交给谁”讲起：代理的工作路径、正向 / 反向 / 透明三种角色，以及它不能替你做的事。',
  },
  {
    slug: 'daili-vpn-jichang-qubie',
    title: '网络代理、VPN 和机场有什么区别？一张表看懂',
    h1: '网络代理、VPN 与“机场”的区别',
    description: '代理按应用转发、VPN 接管整台设备、“机场”是卖代理订阅的服务商。本文用对照表说明三者在工作层级、加密、覆盖范围和适用场景上的差别。',
    category: '基础概念',
    keywords: ['代理和VPN的区别', '机场是什么', '网络代理 VPN 区别', '机场和VPN'],
    date: D, updated: D, minutes: 7,
    lead: '三个经常被混用的词：它们分别工作在哪一层、接管多少流量、谁在提供服务。',
  },
  {
    slug: 'wangluo-daili-shezhi',
    title: '网络代理怎么设置？Windows、Mac、iPhone、安卓设置步骤',
    h1: '网络代理怎么设置：Windows、macOS、iPhone 与安卓步骤',
    description: '分系统给出网络代理的设置入口与填写方法：Windows 11/10、macOS、iPhone、安卓，以及浏览器、命令行和 Git 的代理设置，并附验证是否生效的方法。',
    category: '设置与排错',
    keywords: ['网络代理怎么设置', '代理服务器设置', 'Windows 代理设置', 'iPhone 代理设置', '手动设置代理'],
    date: D, updated: D, minutes: 9,
    lead: '四个系统的设置入口、需要填哪几项、怎么确认已经生效，以及命令行和 Git 的单独设置。',
  },
  {
    slug: 'guanbi-wangluo-daili',
    title: '怎么关闭网络代理？电脑和手机的关闭方法与残留清理',
    h1: '怎么关闭网络代理：各系统关闭入口与残留清理',
    description: '关掉代理软件后仍然上不了网，多半是系统代理没还原。本文给出 Windows、macOS、iPhone、安卓的关闭入口，以及环境变量、浏览器扩展等残留设置的清理顺序。',
    category: '设置与排错',
    keywords: ['怎么关闭网络代理', '关闭代理服务器', '取消代理设置', '电脑代理怎么关'],
    date: D, updated: D, minutes: 6,
    lead: '按“系统开关 → 代理软件 → 浏览器 → 命令行”的顺序逐层关闭，不留残留。',
  },
  {
    slug: 'daili-fuwuqi-chuxian-wenti',
    title: '“代理服务器出现问题，或者地址有误”怎么解决？7 步排查',
    h1: '“代理服务器出现问题，或者地址有误”的排查方法',
    description: '浏览器提示代理服务器出现问题、无法连接到代理服务器或 ERR_PROXY_CONNECTION_FAILED，通常是系统还指向一个已经不存在的本地代理。按 7 个步骤逐项排查即可恢复。',
    category: '设置与排错',
    keywords: ['代理服务器出现问题', '无法连接到代理服务器', 'ERR_PROXY_CONNECTION_FAILED', '代理服务器地址有误'],
    date: D, updated: D, minutes: 7,
    lead: '最常见的原因只有一个：代理软件退出了，系统代理却还留着。附完整的 7 步排查清单。',
  },
  {
    slug: 'xitong-daili-tun-moshi',
    title: '系统代理、TUN 模式和规则分流有什么区别？该开哪个',
    h1: '系统代理、TUN 模式与规则分流：区别和选择',
    description: '系统代理只影响遵守系统设置的应用，TUN 模式通过虚拟网卡接管全部流量，规则分流决定哪些流量走代理。本文说明三者的关系、适用场景与常见冲突。',
    category: '设置与排错',
    keywords: ['系统代理', 'TUN 模式', '规则分流', '全局代理', '代理模式区别'],
    date: D, updated: D, minutes: 7,
    lead: '为什么浏览器能用、游戏和命令行却不走代理？答案在“谁来接管流量”。',
  },
  {
    slug: 'daili-xieyi-duibi',
    title: '代理协议对比：SOCKS5、Shadowsocks、VLESS、Trojan 有何不同',
    h1: '常见代理协议对比：从 HTTP、SOCKS5 到 VLESS、Hysteria2',
    description: '代理协议决定客户端与服务器之间如何握手、加密和转发。本文对比 HTTP、SOCKS5、Shadowsocks、VMess、VLESS、Trojan、Hysteria2 的设计思路、传输层与客户端支持。',
    category: '线路与协议',
    keywords: ['代理协议', 'SOCKS5', 'Shadowsocks', 'VLESS', 'Trojan', 'Hysteria2'],
    date: D, updated: D, minutes: 9,
    lead: '七种协议各自解决什么问题，以及为什么“协议新”不等于“速度快”。',
  },
  {
    slug: 'iepl-iplc-zhuanxian',
    title: 'IEPL 和 IPLC 专线是什么？和 BGP、普通中转有什么不同',
    h1: 'IEPL 与 IPLC 专线是什么：和 BGP、中转线路的区别',
    description: 'IPLC 与 IEPL 都是运营商的国际专线产品，流量不经过公共互联网出口。本文解释两者的含义、与 BGP 和普通中转的差别，以及为什么节点名称里的“IEPL”需要另行验证。',
    category: '线路与协议',
    keywords: ['IEPL', 'IPLC', 'IEPL 和 IPLC 区别', '专线机场', 'BGP 中转'],
    date: D, updated: D, minutes: 7,
    lead: '专线到底“专”在哪一段，34 家服务资料里各自标称的是哪一种。',
  },
  {
    slug: 'yanchi-daikuan-doudong',
    title: '延迟、带宽、抖动、丢包分别是什么？教你读懂节点实测图',
    h1: '延迟、带宽、抖动与丢包：怎么读懂一张节点实测图',
    description: '延迟低不等于网速快。本文解释延迟、带宽、抖动、丢包四个指标各自衡量什么，客户端显示的节点延迟是怎么测出来的，以及一张实测图能证明和不能证明的事情。',
    category: '数据解读',
    keywords: ['节点延迟', '延迟和带宽的区别', '抖动', '丢包率', '节点测速'],
    date: D, updated: D, minutes: 8,
    lead: '客户端里那个“xx ms”是怎么来的？它能说明什么，又有哪些它完全说明不了。',
  },
  {
    slug: 'liuge-shiduan-yanchi',
    title: '凌晨到晚高峰：六个时段的节点延迟样本说明了什么',
    h1: '六个时段的节点延迟样本：能读出什么，不能读出什么',
    description: '本站收录了六份不同时段的节点延迟样本（凌晨 1 点到晚上 8 点），分属六家服务。本文逐份说明样本范围、响应情况与地区差异，并解释为什么它们不能拿来排名。',
    category: '数据解读',
    keywords: ['晚高峰延迟', '节点延迟实测', '机场测速', '时段延迟'],
    date: D, updated: D, minutes: 8,
    lead: '六家服务、六个时段、六份单次样本：逐份拆开看，并说清比较的边界。',
  },
  {
    slug: 'wangluo-daili-zenme-xuan',
    title: '网络代理服务怎么选？按用量、预算和证据的五步筛选法',
    h1: '网络代理服务怎么选：五步筛选法',
    description: '不看排行榜也能选：先估算每月流量，再看每 GB 单价、线路与协议、退款和试用条款，最后看有没有可核对的测试记录。附 34 家服务资料的筛选入口。',
    category: '选择与价格',
    keywords: ['网络代理推荐', '网络代理怎么选', '机场怎么选', '代理服务推荐'],
    date: D, updated: D, minutes: 9,
    lead: '把“哪家最好”换成五个可以自己核对的问题，每一步都对应资料库里的一个字段。',
  },
  {
    slug: 'liuliang-chengben',
    title: '每 GB 多少钱？34 家代理服务套餐的流量成本怎么算',
    h1: '每 GB 多少钱：代理服务套餐的流量成本算法',
    description: '同样是月付 ¥20，有的给 100 GB，有的给 150 GB。本文说明每 GB 单价的算法、34 家服务入门档的单价分布，以及为什么“最便宜的单价”往往不是最适合你的档位。',
    category: '选择与价格',
    keywords: ['机场价格对比', '每GB单价', '便宜机场', '代理套餐价格'],
    date: D, updated: D, minutes: 7,
    lead: '把价格换算成每 GB 单价再比较：算法、34 家的分布区间，以及三个常见误区。',
  },
  {
    slug: 'yuefu-haishi-nianfu',
    title: '代理服务月付还是年付？长周期折扣的算法与四个风险',
    h1: '月付还是年付：长周期折扣怎么算，风险在哪里',
    description: '年付通常相当于月付总价的 60%–97%，折扣差异很大。本文给出折算公式、34 家资料里的折扣区间，并说明长周期付款在服务变动、退款和政策调整上的四个风险。',
    category: '选择与价格',
    keywords: ['机场年付', '月付还是年付', '年付机场', '长周期折扣'],
    date: D, updated: D, minutes: 6,
    lead: '折扣不是越大越值：先算清折算比例，再看退款条款和自己能承受的损失。',
  },
  {
    slug: 'beilv-liuliang-guize',
    title: '倍率、流量重置和不限时流量包是什么意思？计费规则说明',
    h1: '倍率、流量重置与不限时流量包：计费规则说明',
    description: '1x 倍率表示用多少扣多少；周期套餐每月重置、用不完不结转；不限时流量包用完为止。本文逐条解释代理服务的流量计费规则和容易忽略的细节。',
    category: '选择与价格',
    keywords: ['倍率是什么意思', '流量重置', '不限时流量包', '1x 倍率'],
    date: D, updated: D, minutes: 6,
    lead: '套餐页上的四个计费术语，分别决定了你的流量怎么扣、什么时候清零。',
  },
  {
    slug: 'dingyue-lianjie-anquan',
    title: '订阅链接是什么？官方客户端与第三方客户端的安全须知',
    h1: '订阅链接与客户端：使用前要知道的安全须知',
    description: '订阅链接相当于你的账号凭据，泄露后别人可以直接使用你的流量。本文说明订阅链接的原理、官方客户端与 Clash 等第三方客户端的区别，以及六条安全习惯。',
    category: '设置与排错',
    keywords: ['订阅链接是什么', '订阅链接安全', 'Clash 订阅', '订阅转换'],
    date: D, updated: D, minutes: 6,
    lead: '一串网址为什么等于账号密码，以及不该把它粘贴到哪些地方。',
  },
];

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug)!;
export const CATEGORIES = ['基础概念', '设置与排错', '线路与协议', '选择与价格', '数据解读'] as const;
