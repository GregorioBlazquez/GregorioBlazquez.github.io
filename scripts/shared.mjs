// Shared by the scripts that turn content/ into files.
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { createServer } from 'vite';
import astroConfig from '../astro.config.mjs';

const run = promisify(execFile);
export const root = fileURLToPath(new URL('..', import.meta.url));
export const site = astroConfig.site;
export const langs = ['en', 'es'];

/** Load the site's own TypeScript, so scripts and pages read content/ the same way. */
export async function loadModules() {
  const vite = await createServer({ root, configFile: false, appType: 'custom', logLevel: 'silent', server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
  try {
    const names = ['content', 'out/cv', 'out/readme', 'out/linkedin', 'out/latex'];
    const modules = await Promise.all(names.map((n) => vite.ssrLoadModule(`/src/lib/${n}.ts`)));
    return Object.assign({}, ...modules);
  } finally {
    await vite.close();
  }
}

const RANGES = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122',
  'latin-ext': 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F',
};

/** Fonts and photo embedded as data, so the PDF needs nothing from outside. */
export async function loadAssets() {
  const data = async (type, path) => `data:${type};base64,${(await readFile(join(root, path))).toString('base64')}`;
  const faces = [['Literata', 'literata', 400], ['Literata', 'literata', 700], ['Anybody', 'anybody', 600], ['Anybody', 'anybody', 800]];
  const fonts = await Promise.all(faces.flatMap(([family, name, weight]) => Object.entries(RANGES).map(async ([subset, range]) =>
    `@font-face { font-family: ${family}; font-weight: ${weight}; unicode-range: ${range}; src: url(${await data('font/woff2', `node_modules/@fontsource/${name}/files/${name}-${subset}-${weight}-normal.woff2`)}) format('woff2'); }`)));
  return { fonts: fonts.join('\n'), photo: await data('image/jpeg', 'src/assets/portrait.jpg') };
}

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const names = ['chromium', 'google-chrome', 'google-chrome-stable', 'chromium-browser', 'chrome'];
  const found = process.env.PATH.split(delimiter).flatMap((dir) => names.map((n) => join(dir, n))).find(existsSync);
  const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (found || existsSync(mac)) return found ?? mac;
  throw new Error('Chrome or Chromium is needed to create the PDFs. Install it, or set CHROME_PATH.');
}

/** Run a headless browser with a throwaway profile. */
export async function chrome(...args) {
  const profile = await mkdtemp(join(tmpdir(), 'cv-chrome-'));
  try {
    // GitHub's runners do not allow the browser sandbox; the pages are our own.
    const ci = process.env.CI ? ['--no-sandbox'] : [];
    await run(findChrome(), ['--headless', '--disable-gpu', `--user-data-dir=${profile}`, ...ci, ...args], { timeout: 60_000 });
  } finally {
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

/** Print HTML to a PDF, and stop if it takes more pages than allowed. */
export async function printPdf(html, file, maxPages, hint) {
  const dir = await mkdtemp(join(tmpdir(), 'cv-page-'));
  try {
    const page = join(dir, 'page.html'), draft = join(dir, 'page.pdf');
    await writeFile(page, html);
    await chrome('--no-pdf-header-footer', `--print-to-pdf=${draft}`, `file://${page}`);
    const pdf = await readFile(draft);
    const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
    if (!pages) throw new Error(`${file}: the PDF came out empty.`);
    if (pages > maxPages) throw new Error(`${file} takes ${pages} pages and the limit is ${maxPages}. ${hint}`);
    await writeFile(file, pdf);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export const cvHint = 'In cv.yaml, show fewer bullet points or entries, or lower spacing or fontSize.';

/** Run a script's main function, printing problems without a stack trace. */
export const main = (fn) => fn().catch((error) => {
  console.error(`\n${error.message}\n`);
  process.exit(1);
});
