import type { APIRoute } from 'astro';
import { getContent } from '../lib/content';
import { address, homes, type Lang } from '../lib/ui';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://gregorio.hermanosblazquez.com');
  const url = (path: string) => new URL(path, base).href;
  const langs = Object.keys(homes) as Lang[];
  const pages = ['', ...getContent('en').projects.map(({ slug }) => `projects/${slug}/`)];

  const entries: string[] = [];
  for (const page of pages) {
    const alternates = [
      ...langs.map((code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${url(address(code, page))}" />`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${url(address('en', page))}" />`,
    ].join('\n');

    for (const code of langs) {
      entries.push(`  <url>\n    <loc>${url(address(code, page))}</loc>\n${alternates}\n  </url>`);
    }
  }

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${entries.join('\n')}\n` +
    `</urlset>\n`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
