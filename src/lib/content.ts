import { parse } from 'yaml';
import { z } from 'astro/zod';
import profileRaw from '../../content/profile.yaml?raw';
import projectsRaw from '../../content/projects.yaml?raw';
import pathRaw from '../../content/path.yaml?raw';
import skillsRaw from '../../content/skills.yaml?raw';
import { ui, type Lang } from './ui';

const month = z.string().regex(/^\d{4}-\d{2}$/, 'use YYYY-MM, for example 2024-10');

const profileSchema = z.object({
  name: z.string(),
  fullName: z.string(),
  role: z.string(),
  company: z.string(),
  tagline: z.string(),
  description: z.string(),
  about: z.array(z.string()),
  email: z.string(),
  linkedin: z.string(),
  github: z.string(),
  cv: z.string().optional(),
  contact: z.string(),
});

const projectSchema = z.object({
  title: z.string(),
  summary: z.string(),
  link: z.string(),
  linkLabel: z.string().optional(),
  moreLinks: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
  stack: z.array(z.string()).default([]),
  flow: z.array(z.array(z.string())).optional(),
});

const stepSchema = z.object({
  kind: z.enum(['work', 'study']),
  title: z.string(),
  place: z.string(),
  url: z.string().optional(),
  dates: z.string(),
  start: month,
  end: month.optional(),
  detail: z.string(),
});

const skillSchema = z.object({
  group: z.string(),
  tools: z.array(z.string()),
});

/** Replace every { en, es } pair with the text for one language. */
function localise(value: unknown, lang: Lang): unknown {
  if (Array.isArray(value)) return value.map((v) => localise(v, lang));
  if (value && typeof value === 'object') {
    if ('en' in value || 'es' in value) return localise((value as Record<string, unknown>)[lang], lang);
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
  throw new Error(`Problem in content/${file} (language: ${lang})\n${problems.join('\n')}`);
}

const build = (lang: Lang) => ({
  lang,
  t: ui[lang],
  profile: load('profile.yaml', profileRaw, profileSchema, lang),
  projects: load('projects.yaml', projectsRaw, z.array(projectSchema), lang),
  path: load('path.yaml', pathRaw, z.array(stepSchema), lang),
  skills: load('skills.yaml', skillsRaw, z.array(skillSchema), lang),
});
const content = { en: build('en'), es: build('es') };

/** Content for the page being rendered: pass Astro.currentLocale. */
export const getContent = (locale: string | undefined) => content[locale === 'es' ? 'es' : 'en'];
