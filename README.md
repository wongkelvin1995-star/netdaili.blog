# 网络代理 · netdaili.blog

网络代理知识库 + 34 家代理服务资料档案。Astro 7 静态站点，无第三方脚本。

## 常用命令

| 命令 | 作用 |
|---|---|
| `npm run dev` | 本地开发 |
| `npm run import` | 把 `source-data/brands-source.md` 解析为 `src/data/brands.json` |
| `npm run build` | 生成 `dist/` |
| `npm run audit` | 对 `dist/` 做全站审计，输出 `reports/audit.md` |
| `npm run indexnow` | 上线后向 IndexNow 提交地址（会先检查密钥文件能否访问） |

更新资料的顺序：替换 `source-data/brands-source.md` → `npm run import` → `npm run build` → `npm run audit`。

## 目录

- `src/data/site.ts`：站点配置（署名、Bing 验证码 `bingVerify`、联系邮箱、实测图、公开的“待确认事项”、暂不展示优惠码的品牌）
- `src/data/articles.ts`：文章元数据；正文在 `src/pages/zhishi/*.astro`
- `src/lib/brands.ts`：档案页用到的派生文案与格式化
- `src/pages/fuwu/[slug].astro`：档案页模板
- `scripts/`：资料导入、审计、IndexNow、OG 图生成
- `source-data/`：内部资料库，已在 `.gitignore` 中排除，不公开

## 内容规则（改内容前先看）

1. 内部审核注释不进页面，也不进仓库：导入脚本把它单独写到 `source-data/brands-internal.json`，`src/data/brands.json` 只含可公开的字段（审计脚本会检查）。
2. 不生成评分、排名、作者体验和用户评价；没有测试记录的品牌只有资料档案。
3. 测试记录区分“站长记录 / 品牌方记录”，没有“编辑复测”前不使用“亲测”。
4. 推广链接统一走 `AffLink` 组件（`rel="sponsored nofollow noopener"` + 可见标注）。
5. 资料缺失写“未收录”；字段冲突的内容不展示。
6. 测试截图原图目前不公开（`src/data/site.ts` 的 `SHOW_TEST_IMAGES = false`）：6 张中有 5 张带其他网站的标识，使用权未确认。图片保存在 `source-data/shice-images/`。确认可用后，把图片移回 `public/images/shice/` 并把开关改为 `true`。注意 `public/` 下的文件即使页面不引用也会被部署。

## 部署

托管在 Cloudflare Pages，连接本仓库的 `main` 分支，推送即部署。

- 构建命令 `npm run build`，输出目录 `dist`，Node 版本由 `.node-version`（24）决定。
- 云端构建不需要 `source-data/`：它直接使用已提交的 `src/data/brands.json`。所以改了资料后，要先在本机 `npm run import`，再把更新后的 `brands.json` 提交。
- 响应头在 `public/_headers`。
- 规范地址为 `https://netdaili.blog/`（非 www、目录式 URL 带尾部斜杠），请在 Cloudflare 把 www 301 到该地址。
- 部署生效后运行 `npm run indexnow`。
