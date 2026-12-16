import { SITE } from '../data/site';
import { ARTICLES } from '../data/articles';
import { brands } from './brands';

export type Route = { path: string; lastmod: string; priority: number; changefreq: string };

/** 全站可索引 URL 清单：sitemap 与审计脚本共用。 */
export function allRoutes(): Route[] {
  const u = SITE.updated;
  return [
    { path: '/', lastmod: u, priority: 1.0, changefreq: 'weekly' },
    { path: '/zhishi/', lastmod: u, priority: 0.9, changefreq: 'weekly' },
    { path: '/fuwu/', lastmod: u, priority: 0.9, changefreq: 'weekly' },
    { path: '/jiage/', lastmod: u, priority: 0.8, changefreq: 'weekly' },
    { path: '/shice/', lastmod: u, priority: 0.8, changefreq: 'monthly' },
    ...ARTICLES.map((a) => ({ path: `/zhishi/${a.slug}/`, lastmod: a.updated, priority: 0.8, changefreq: 'monthly' })),
    ...brands.map((b) => ({ path: `/fuwu/${b.slug}/`, lastmod: u, priority: 0.6, changefreq: 'monthly' })),
    { path: '/fangfa/', lastmod: u, priority: 0.5, changefreq: 'monthly' },
    { path: '/guanyu/', lastmod: u, priority: 0.4, changefreq: 'yearly' },
    { path: '/shengming/', lastmod: u, priority: 0.3, changefreq: 'yearly' },
  ];
}
