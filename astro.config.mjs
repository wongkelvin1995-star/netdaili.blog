import { defineConfig } from 'astro/config';

// 网络代理 netdaili.blog：全站静态 HTML。
// 规范地址：https、非 www、目录式 URL 带尾部斜杠。
export default defineConfig({
  site: 'https://netdaili.blog',
  trailingSlash: 'always',
  output: 'static',
  compressHTML: true,
  build: {
    format: 'directory',
    inlineStylesheets: 'always',
  },
  devToolbar: { enabled: false },
});
