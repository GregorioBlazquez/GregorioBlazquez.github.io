// Runs after `astro build`: adds the CVs and the link-preview images to dist/.
import { createReadStream, existsSync } from 'node:fs';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chrome, cvHint, langs, loadAssets, loadModules, main, printPdf, root, site } from './shared.mjs';

const dist = join(root, 'dist');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp' };

async function cvs() {
  const [{ getContent, getCv, cvHtml }, assets] = await Promise.all([loadModules(), loadAssets()]);
  await Promise.all(langs.map((lang) => {
    const cv = getCv(lang);
    return printPdf(cvHtml(getContent(lang), cv, site, assets), join(dist, `cv-${lang}.pdf`), cv.maxPages, cvHint);
  }));
}

/** The previews are the top of the home page itself, so they always match it. */
async function previews() {
  const server = createServer((req, res) => {
    const file = join(dist, normalize(new URL(req.url, 'http://x').pathname));
    if (!existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  try {
    await Promise.all([['en', 'index.html', 'og.png'], ['es', 'es/index.html', 'og-es.png']].map(async ([lang, source, image]) => {
      const html = await readFile(join(dist, source), 'utf8');
      const page = `_preview-${lang}.html`;
      await writeFile(join(dist, page), html.replace('</head>', '<style>nav, main, footer { display: none !important; } header { height: 630px; }</style></head>'));
      try {
        await chrome('--force-prefers-reduced-motion', '--hide-scrollbars', '--window-size=1200,630', '--virtual-time-budget=4000', `--screenshot=${join(dist, image)}`, `http://127.0.0.1:${server.address().port}/${page}`);
      } finally {
        await unlink(join(dist, page));
      }
    }));
  } finally {
    server.close();
  }
}

main(async () => {
  await Promise.all([cvs(), previews()]);
  console.log('Added to dist/: cv-en.pdf, cv-es.pdf, og.png, og-es.png');
});
