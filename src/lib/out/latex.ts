/** The same CV for the Awesome-CV LaTeX class, as a backup to compile by hand. */
import type { Content, Cv } from '../content';
import { shortDates } from '../dates';
import { gradeText, titles, type Extras } from './cv';

const SPECIAL: Record<string, string> = {
  '\\': '\\textbackslash{}', '&': '\\&', '%': '\\%', '$': '\\$', '#': '\\#', '_': '\\_', '{': '\\{', '}': '\\}', '~': '\\textasciitilde{}', '^': '\\textasciicircum{}',
};
const tex = (s: string) => s.replace(/[\\&%$#_{}~^]/g, (c) => SPECIAL[c]);
const user = (url: string) => new URL(url).pathname.split('/').filter(Boolean).pop()!;

export function latex({ lang, profile, skills, credentials }: Content, cv: Cv, site: string, extras: Extras = {}): string {
  const entry = (title: string, place: string, location: string, dates: string, bullets: string[]) => `  \\cventry
    {${tex(title)}}
    {${tex(place)}}
    {${tex(location)}}
    {${dates.replace('–', '--')}}
    {${bullets.length ? `
      \\begin{cvitems}
${bullets.map((b) => `        \\item {${tex(b)}}`).join('\n')}
      \\end{cvitems}
    ` : ''}}${bullets.length ? '\\vspace{-2.2mm}' : '\\vspace{-5.2mm}'}`;
  const honor = (a: string, b: string, date: string) => `  \\cvhonor{${tex(a)}}{${tex(b)}}{${tex(date)}}{}`;
  const skill = (a: string, b: string) => `  \\cvskill{${tex(a)}}{${tex(b)}}`;
  const env = (name: string, body: string) => `\\begin{${name}}\n${body}\n\\end{${name}}`;
  // The class has no room for short sections, so these two become rows of the skills table.
  const rows = [
    ...skills.map((s) => skill(s.cvGroup ?? s.group, [...s.tools, ...s.more].join(', '))),
    ...[['certifications', credentials.certifications], ['languages', profile.languages]].flatMap(([type, items]) =>
      cv.sections.some((s) => s.type === type) ? [skill(titles[lang][type as 'languages'], (items as string[]).join('; '))] : []),
  ];
  const blocks: Record<string, () => string> = {
    summary: () => `\\par\\vspace{-1.5mm}\n{\\paragraphstyle ${tex(cv.summary)}\\par}`,
    skills: () => env('cvskills', rows.join('\n')),
    recognitions: () => env('cvhonors', credentials.recognitions.filter((r) => r.cv).map((r) => honor(r.title, r.detail, r.year)).join('\n')),
  };
  const body = cv.sections.filter(({ type }) => type !== 'certifications' && type !== 'languages').map(({ type, steps }) => {
    const inner = blocks[type]?.() ?? env('cventries', steps.map(({ step, bullets }) =>
      entry(step.title, step.place, step.location ?? (step.grade ? gradeText(step.grade, lang) : ''), shortDates(step, lang), bullets)).join('\n\n'));
    return `\\cvsection{${titles[lang][type as keyof typeof titles.en]}}\n${inner}`;
  }).join('\n\n');
  return `%!TEX TS-program = xelatex
% Generado con "npm run sync". No lo edites: los cambios se hacen en content/.
\\documentclass[11pt, a4paper]{awesome-cv}
\\usepackage[${lang === 'es' ? 'spanish' : 'english'}]{babel}
\\geometry{left=1.4cm, top=.7cm, right=1.4cm, bottom=1cm, footskip=.35cm}
\\fontdir[fonts/]
\\colorlet{awesome}{awesome-red}
\\setbool{acvSectionColorHighlight}{false}
\\renewcommand{\\acvSectionTopSkip}{1.6mm}
\\renewcommand{\\acvSectionContentTopSkip}{1.1mm}
\\renewcommand{\\acvHeaderSocialSep}{\\quad\\textbar\\quad}

${cv.photo ? '\\photo[circle,noedge,left]{foto}' : ''}
\\name{}{${tex(profile.fullName)}}
\\position{${tex(cv.headline)}}
\\address{${tex(profile.location)}{\\enskip\\cdotp\\enskip}${new URL(site).host}}
${extras.phone ? `\\mobile{${tex(extras.phone)}}` : ''}
\\email{${profile.email}}
\\github{${user(profile.github)}}
\\linkedin{${user(profile.linkedin)}}

\\begin{document}
\\makecvheader[R]
\\makecvfooter{}{${tex(profile.fullName)}}{}

${body}

\\end{document}
`;
}
