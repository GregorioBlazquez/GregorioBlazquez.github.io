import type { MarkdownInstance } from 'astro';
import type { Lang } from './ui';

interface Facts { role: string; status: string }
const files = import.meta.glob<MarkdownInstance<Facts>>('../../content/cases/*.md', { eager: true });

/** The text of a project's own page, from content/cases/<slug>.<lang>.md. */
export function getCase(slug: string, lang: Lang) {
  const file = files[`../../content/cases/${slug}.${lang}.md`];
  if (!file) throw new Error(`Missing content/cases/${slug}.${lang}.md: every project in projects.yaml needs its page in both languages.`);
  const { role, status } = file.frontmatter;
  if (!role || !status) throw new Error(`Problem in content/cases/${slug}.${lang}.md\n  it needs "role" and "status" at the top`);
  return { role, status, Text: file.Content };
}
