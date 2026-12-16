import type { APIRoute } from 'astro';
import { SITE, SHOW_TEST_IMAGES, TEST_IMAGES, LINGDONG_SPEEDTEST } from '../data/site';
import { allRoutes } from '../lib/routes';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = () => {
  const images: Record<string, { src: string; alt: string }[]> = {};
  if (SHOW_TEST_IMAGES) {
    for (const [slug, img] of Object.entries(TEST_IMAGES)) images[`/fuwu/${slug}/`] = [{ src: img.src, alt: img.alt }];
    images['/fuwu/lingdongyun/'].push({ src: LINGDONG_SPEEDTEST.image.src, alt: LINGDONG_SPEEDTEST.image.alt });
  }
  const body = allRoutes()
    .map((r) => {
      const imgs = (images[r.path] ?? []).map((i) => `<image:image><image:loc>${SITE.url}${i.src}</image:loc><image:title>${esc(i.alt)}</image:title></image:image>`).join('');
      return `<url><loc>${SITE.url}${r.path}</loc><lastmod>${r.lastmod}</lastmod><changefreq>${r.changefreq}</changefreq><priority>${r.priority.toFixed(1)}</priority>${imgs}</url>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
