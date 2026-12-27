/**
 * The CV and the cover letters as HTML ready to print to PDF. One column, real
 * text and plain section names, so that recruiting software (ATS) reads them
 * in the right order. What goes in and how tight it is comes from cv.yaml.
 */
import type { Content, Cv } from '../content';
import { shortDates } from '../dates';

/** Details that must stay out of the public repository. See CVs/privado.yaml. */
export interface Extras { phone?: string }
/** Font faces and photo as data, supplied by scripts/pdf.mjs. */
export interface Assets { fonts: string; photo: string }

export const titles = {
  en: { summary: 'Profile', experience: 'Experience', education: 'Education', skills: 'Skills', certifications: 'Certifications', recognitions: 'Awards', languages: 'Languages', grade: 'Grade', site: 'Website' },
  es: { summary: 'Perfil', experience: 'Experiencia', education: 'Educación', skills: 'Habilidades', certifications: 'Certificaciones', recognitions: 'Reconocimientos', languages: 'Idiomas', grade: 'Nota', site: 'Web' },
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const gradeText = (grade: number, lang: 'en' | 'es') =>
  `${titles[lang].grade}:\u00a0${String(grade).replace('.', lang === 'es' ? ',' : '.')}/10`;

function page({ lang, profile }: Content, cv: Pick<Cv, 'headline' | 'photo' | 'fontSize' | 'spacing'>, title: string, body: string, site: string, assets: Assets, extras: Extras) {
  const contact = [
    esc(profile.location),
    ...(extras.phone ? [`<a href="tel:${extras.phone.replace(/\s/g, '')}">${esc(extras.phone)}</a>`] : []),
    `<a href="mailto:${profile.email}">${profile.email}</a>`,
    ...[[titles[lang].site, site], ['LinkedIn', profile.linkedin], ['GitHub', profile.github]].map(([name, url]) => `<a class="named" href="${url}">${name}</a>`),
  ];
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
${assets.fonts}
@page { size: A4; margin: 10mm 13mm; }
:root { --u: calc(${cv.fontSize}pt * ${cv.spacing}); }
* { box-sizing: border-box; margin: 0; padding: 0; }
/* Ligatures would reach recruiting software as odd characters. */
body { font: ${cv.fontSize}pt/1.3 Literata, serif; font-variant-ligatures: none; color: #0d1740; }
a { color: inherit; text-decoration: none; }
.named { color: #1d3fbb; text-decoration: underline; text-underline-offset: 0.15em; }
header { display: flex; align-items: center; gap: 5mm; padding-bottom: calc(var(--u) * 0.8); border-bottom: 1.6pt solid #1d3fbb; }
header img { width: 23mm; height: 23mm; object-fit: cover; }
h1 { font: 800 2.35em/1.05 Anybody, sans-serif; color: #1d3fbb; }
.headline { margin-top: 0.35em; font: 600 1.08em/1.3 Anybody, sans-serif; }
.contact { margin-top: 0.4em; color: #46517c; }
.contact span { display: inline-block; }
.contact span:not(:last-child)::after { content: " | "; white-space: pre; }
h2 { margin-top: calc(var(--u) * 0.85); font: 800 1.22em/1.2 Anybody, sans-serif; color: #1d3fbb; break-after: avoid; }
.entry { margin-top: calc(var(--u) * 0.42); break-inside: avoid; }
h3 { font-size: 1.05em; font-weight: 700; }
.place { color: #46517c; }
.dates { white-space: nowrap; }
ul { padding-left: 1.4em; }
li { margin-top: calc(var(--u) * 0.1); }
li::marker { color: #1d3fbb; }
h2 + p, h2 + ul { margin-top: calc(var(--u) * 0.3); }
.letter { margin-top: 1.6em; font-size: 1.12em; line-height: 1.5; }
.letter > * { margin-top: 0.8em; }
.letter h2 { font-size: 1.15em; margin-top: 1.2em; }
.letter .date { color: #46517c; }
</style></head>
<body>
<header>${cv.photo ? `<img src="${assets.photo}" alt="">` : ''}<div>
<h1>${esc(profile.fullName)}</h1>
<p class="headline">${esc(cv.headline)}</p>
<p class="contact">${contact.map((c) => `<span>${c}</span>`).join('')}</p>
</div></header>
${body}
</body></html>`;
}

export function cvHtml(content: Content, cv: Cv, site: string, assets: Assets, extras: Extras = {}): string {
  const { lang, profile, skills, credentials } = content;
  const list = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  const blocks: Record<string, () => string> = {
    summary: () => `<p>${esc(cv.summary)}</p>`,
    skills: () => list(skills.map((s) => `<strong>${esc(s.cvGroup ?? s.group)}:</strong> ${esc([...s.tools, ...s.more].join(', '))}`)),
    certifications: () => `<p>${esc(credentials.certifications.join('; '))}</p>`,
    recognitions: () => list(credentials.recognitions.filter((r) => r.cv).map((r) => `<strong>${esc(r.title)}</strong> (${esc(r.year)}). ${esc(r.detail)}`)),
    languages: () => `<p>${esc(profile.languages.join('; '))}</p>`,
  };
  const body = cv.sections.map(({ type, steps }) => {
    const inner = blocks[type]?.() ?? steps.map(({ step, bullets }) => {
      const where = [step.place, step.location, step.grade && gradeText(step.grade, lang)].filter(Boolean).join(', ');
      // Dates follow the place on one line: set apart on the right, recruiting software can lose them.
      return `<div class="entry"><h3>${esc(step.title)}</h3> <p class="place">${esc(where)} <span class="dates">| ${shortDates(step, lang)}</span></p>${bullets.length ? list(bullets.map(esc)) : ''}</div>`;
    }).join('\n');
    return `<section><h2>${titles[lang][type as keyof typeof titles.en]}</h2>${inner}</section>`;
  }).join('\n');
  return page(content, cv, `CV ${profile.fullName}`, body, site, assets, extras);
}

export interface Letter { headline?: string; title: string; to?: string; opening: string; closing: string; date: string; html: string }

export function letterHtml(content: Content, cv: Cv, letter: Letter, site: string, assets: Assets, extras: Extras = {}): string {
  const body = `<main class="letter">
<p class="date">${esc(letter.date)}</p>
${letter.to ? `<p>${esc(letter.to)}</p>` : ''}
<p><strong>${esc(letter.title)}</strong></p>
<p>${esc(letter.opening)}</p>
${letter.html}
<p>${esc(letter.closing)}<br>${esc(content.profile.fullName)}</p>
</main>`;
  const look = { headline: letter.headline ?? cv.headline, photo: cv.photo, fontSize: 9.3, spacing: 1 };
  return page(content, look, `${letter.title}, ${content.profile.fullName}`, body, site, assets, extras);
}
