import { parse, stringify } from 'yaml';
import { z } from 'astro/zod';
import profileRaw from '../../content/profile.yaml?raw';
import projectsRaw from '../../content/projects.yaml?raw';
import pathRaw from '../../content/path.yaml?raw';
import skillsRaw from '../../content/skills.yaml?raw';
import credentialsRaw from '../../content/credentials.yaml?raw';
import cvRaw from '../../content/cv.yaml?raw';
import linkedinRaw from '../../content/linkedin.yaml?raw';
import { formatDates } from './dates';
import { ui, type Lang } from './ui';

const month = z.string().regex(/^\d{4}-\d{2}$/, 'use YYYY-MM, for example 2024-10');

const profileSchema = z.object({
  name: z.string(),
  fullName: z.string(),
  role: z.string(),
  company: z.string(),
  location: z.string(),
  tagline: z.string(),
  description: z.string(),
  about: z.array(z.string()),
  email: z.string(),
  linkedin: z.string(),
  github: z.string(),
  cv: z.string().optional(),
  contact: z.string(),
  languages: z.array(z.string()),
});

const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/, 'use lower-case letters, numbers and hyphens'),
  title: z.string(),
  summary: z.string(),
  link: z.string(),
  linkLabel: z.string().optional(),
  moreLinks: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
  stack: z.array(z.string()).default([]),
  tools: z.array(z.string()).default([]),
  flow: z.array(z.array(z.string())).optional(),
});

const stepSchema = z.strictObject({
  id: z.string(),
  kind: z.enum(['work', 'study']),
  title: z.string(),
  place: z.string(),
  url: z.string().optional(),
  location: z.string().optional(),
  start: month,
  end: month.optional(),
  grade: z.number().max(10).optional(),
  detail: z.string(),
  highlights: z.array(z.string()).default([]),
  more: z.string().optional(),
  tech: z.array(z.string()).default([]),
  web: z.boolean().default(true),
  linkedin: z.boolean().default(true),
});

const skillSchema = z.object({
  group: z.string(),
  tools: z.array(z.string()),
  more: z.array(z.string()).default([]),
});

const storySchema = z.strictObject({
  title: z.string(),
  hook: z.array(z.string()).default([]),
  text: z.array(z.string()).min(1),
  photos: z.array(z.strictObject({ file: z.string(), caption: z.string(), alt: z.string() })).default([]),
  links: z.array(z.strictObject({ source: z.string(), what: z.string(), url: z.url() })).default([]),
});

const credentialsSchema = z.object({
  recognitions: z.array(z.strictObject({
    title: z.string(),
    detail: z.string(),
    year: z.union([z.string(), z.number()]).transform(String),
    cv: z.boolean().default(true),
    story: storySchema.optional(),
  })),
  certifications: z.array(z.string()),
});

const picks = z.record(z.string(), z.number().int().min(0));
const cvSchema = z.strictObject({
  maxPages: z.number().int().min(1),
  photo: z.boolean(),
  fontSize: z.number().min(7).max(13),
  spacing: z.number().min(0.5).max(2),
  headline: z.string(),
  summary: z.string(),
  sections: z.array(
    z.union([
      z.enum(['summary', 'skills', 'certifications', 'recognitions', 'languages']),
      z.strictObject({ experience: picks }),
      z.strictObject({ education: picks }),
    ]),
  ),
});

const linkedinSchema = z.object({
  headline: z.string().max(220),
  skills: z.array(z.string()),
  about: z.string().max(2600),
});

/** Replace every { en, es } pair with the text for one language. */
function localise(value: unknown, lang: Lang): unknown {
  if (Array.isArray(value)) return value.map((v) => localise(v, lang));
  if (value && typeof value === 'object') {
    if ('en' in value || 'es' in value) {
      const extra = Object.keys(value).filter((k) => k !== 'en' && k !== 'es');
      if (extra.length) throw new Error(`Problem in content/\n  a text has more than en and es ("${extra.join('", "')}"). Put texts with commas between quotes: ${JSON.stringify(value)}`);
      return localise((value as Record<string, unknown>)[lang], lang);
    }
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localise(v, lang)]));
  }
  // Typographic apostrophes, so the YAML can use the plain ones on the keyboard.
  return typeof value === 'string' ? value.replace(/(\p{L})'(\p{L})/gu, '$1’$2') : value;
}

/** Parse one YAML file, failing the build with a message that names the file and field. */
function load<T extends z.ZodType>(file: string, raw: string, schema: T, lang: Lang): z.output<T> {
  const result = schema.safeParse(localise(parse(raw), lang));
  if (result.success) return result.data;
  const problems = result.error.issues.map((i) => `  ${i.path.join(' > ') || '(top level)'}: ${i.message}`);
  throw new Error(`Problem in ${file.includes("/") ? file : `content/${file}`} (language: ${lang})\n${problems.join('\n')}`);
}

const build = (lang: Lang) => ({
  lang,
  t: ui[lang],
  profile: load('profile.yaml', profileRaw, profileSchema, lang),
  projects: load('projects.yaml', projectsRaw, z.array(projectSchema), lang),
  path: load('path.yaml', pathRaw, z.array(stepSchema), lang).map((s) => ({ ...s, dates: formatDates(s, lang) })),
  skills: load('skills.yaml', skillsRaw, z.array(skillSchema), lang),
  credentials: load('credentials.yaml', credentialsRaw, credentialsSchema, lang),
  linkedin: load('linkedin.yaml', linkedinRaw, linkedinSchema, lang),
});
const content = { en: build('en'), es: build('es') };
for (const { slug, tools } of content.en.projects) {
  const unknown = tools.filter((tool) => !content.en.skills.some((s) => s.tools.includes(tool)));
  if (unknown.length) throw new Error(`Problem in content/projects.yaml\n  ${slug} > tools: not in skills.yaml: ${unknown.join(', ')}`);
}
export type Content = ReturnType<typeof build>;
export type Step = Content['path'][number];

export interface CvSection { type: string; steps: { step: Step; bullets: string[] }[] }

/**
 * The CV layout, with the entries it asks for already looked up. A variant is
 * YAML text whose fields replace the ones in cv.yaml, to adapt a CV to one job.
 */
export function getCv(lang: Lang, variant = '', file = 'cv.yaml') {
  const raw = stringify({ ...parse(cvRaw), ...(parse(variant) ?? {}) });
  const { sections, ...layout } = load(file, raw, cvSchema, lang);
  const byId = new Map(content[lang].path.map((s) => [s.id, s]));
  return {
    ...layout,
    sections: sections.map((section): CvSection => {
      if (typeof section === 'string') return { type: section, steps: [] };
      const [[type, chosen]] = Object.entries(section) as [string, Record<string, number>][];
      const steps = Object.entries(chosen).map(([id, count]) => {
        const step = byId.get(id);
        if (!step) throw new Error(`Problem in ${file.includes("/") ? file : `content/${file}`}\n  sections > ${type}: there is no "${id}" in path.yaml`);
        return { step, bullets: (step.highlights.length ? step.highlights : [step.detail]).slice(0, count) };
      });
      return { type, steps };
    }),
  };
}
export type Cv = ReturnType<typeof getCv>;

/** Content for the page being rendered: pass Astro.currentLocale. */
export const getContent = (locale: string | undefined) => content[locale === 'es' ? 'es' : 'en'];
