import type { APIRoute } from 'astro';
import { SITE } from '../data/site';
import { ARTICLES } from '../data/articles';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = () => {
  const items = ARTICLES.map(
    (a) => `<item><title>${esc(a.h1)}</title><link>${SITE.url}/zhishi/${a.slug}/</link><guid isPermaLink="true">${SITE.url}/zhishi/${a.slug}/</guid><pubDate>${new Date(a.date + 'T08:00:00+08:00').toUTCString()}</pubDate><category>${esc(a.category)}</category><description>${esc(a.description)}</description></item>`,
  ).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(SITE.name)}</title><link>${SITE.url}/</link><description>${esc(SITE.description)}</description><language>zh-CN</language><atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml" />\n${items}\n</channel></rss>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
