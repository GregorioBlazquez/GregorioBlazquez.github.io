// Writes everything that is not published into the private CVs repository, next
// to this one: `npm run sync`, or `npm run sync -- <folder>` if it is elsewhere.
//
//   pdf/        CVs with the phone number, CVs adapted to one job, and letters
//   linkedin/   text to paste, field by field
//   latex/      the same CVs for Awesome-CV
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { marked } from 'marked';
import { parse } from 'yaml';
import { cvHint, langs, loadAssets, loadModules, main, printPdf, root, site } from './shared.mjs';

const target = resolve(process.argv[2] ?? join(root, '..', 'CVs'));
const inTarget = (...path) => join(target, ...path);

/** Files in a folder with one extension. Names that start with _ are examples. */
async function filesIn(folder, extension) {
  if (!existsSync(inTarget(folder))) return [];
  const names = (await readdir(inTarget(folder))).filter((n) => n.endsWith(extension) && !n.startsWith('_'));
  return Promise.all(names.map(async (n) => ({ name: basename(n, extension), label: `${folder}/${n}`, text: await readFile(inTarget(folder, n), 'utf8') })));
}

function langOf(value, label) {
  if (!langs.includes(value)) throw new Error(`${label}: "idioma" must be es or en.`);
  return value;
}

main(async () => {
  if (!existsSync(target)) throw new Error(`There is no folder ${target}. Clone the private CVs repository there.`);
  const [m, assets, variants, letters] = await Promise.all([loadModules(), loadAssets(), filesIn('variantes', '.yaml'), filesIn('cartas', '.md')]);
  const extras = existsSync(inTarget('privado.yaml')) ? parse(await readFile(inTarget('privado.yaml'), 'utf8')) : {};
  await Promise.all(['pdf', 'linkedin', 'latex'].map((d) => mkdir(inTarget(d), { recursive: true })));

  const jobs = [];
  const pdfCv = (lang, cv, name) => jobs.push([`pdf/${name}.pdf`, () => printPdf(m.cvHtml(m.getContent(lang), cv, site, assets, extras), inTarget('pdf', `${name}.pdf`), cv.maxPages, cvHint)]);
  const text = (path, content) => jobs.push([path, () => writeFile(inTarget(path), content)]);

  for (const lang of langs) {
    const content = m.getContent(lang), cv = m.getCv(lang);
    pdfCv(lang, cv, `CV-${lang}`);
    text(`linkedin/${lang}.md`, m.linkedin(content));
    text(`latex/cv-${lang}.tex`, m.latex(content, cv, site, extras));
  }
  for (const { name, label, text: raw } of variants) {
    const { idioma, ...changes } = parse(raw);
    const lang = langOf(idioma, label);
    pdfCv(lang, m.getCv(lang, JSON.stringify(changes), label), `CV-${name}`);
  }
  for (const { name, label, text: raw } of letters) {
    const [, head, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
    if (!head) throw new Error(`${label}: it needs its details between two lines with ---`);
    const f = parse(head);
    const lang = langOf(f.idioma, label);
    for (const key of ['asunto', 'saludo', 'despedida']) if (!f[key]) throw new Error(`${label}: "${key}" is missing.`);
    const letter = {
      title: f.asunto, to: f.para, headline: f.titular, opening: f.saludo, closing: f.despedida, html: marked.parse(body),
      date: f.fecha ?? new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', { dateStyle: 'long' }).format(new Date()),
    };
    jobs.push([`pdf/Carta-${name}.pdf`, () => printPdf(m.letterHtml(m.getContent(lang), m.getCv(lang), letter, site, assets, extras), inTarget('pdf', `Carta-${name}.pdf`), 1, 'Shorten the letter.')]);
  }

  const done = jobs.map(([path]) => path).sort();
  await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()[1](); }));
  console.log(`Written in ${target}:\n${done.map((d) => `  ${d}`).join('\n')}`);
});
