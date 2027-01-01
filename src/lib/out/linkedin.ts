/** Everything LinkedIn holds, field by field, to paste by hand. */
import type { Content } from '../content';
import { shortDates } from '../dates';
import { gradeText } from './cv';

const LIMITS = { headline: 220, about: 2600, description: 2000 };
const words = {
  en: { head: 'Headline', about: 'About', work: 'Experience', study: 'Education', skills: 'Top skills', certs: 'Licences and certifications', awards: 'Honours and awards', featured: 'Links for the Featured section', langs: 'Languages', tech: 'Technologies', of: 'of', chars: 'characters' },
  es: { head: 'Titular', about: 'Acerca de', work: 'Experiencia', study: 'Educación', skills: 'Aptitudes principales', certs: 'Licencias y certificaciones', awards: 'Reconocimientos y premios', featured: 'Enlaces para la sección Destacado', langs: 'Idiomas', tech: 'Tecnologías', of: 'de', chars: 'caracteres' },
};

export function linkedin({ lang, profile, path, credentials, linkedin: own }: Content): string {
  const w = words[lang];
  const field = (name: string, text: string, limit: number) => {
    if (text.length > limit) throw new Error(`LinkedIn (${lang}): "${name}" has ${text.length} characters and the limit is ${limit}.`);
    return `_${text.length} ${w.of} ${limit} ${w.chars}_\n\n\`\`\`text\n${text}\n\`\`\``;
  };
  const steps = (kind: 'work' | 'study') => path.filter((s) => s.kind === kind && s.linkedin).map((s) => {
    const text = [
      s.detail,
      ...(s.more ? [s.more] : []),
      ...s.highlights.map((h) => `• ${h}`),
      ...(s.tech.length ? ['', `${w.tech}: ${s.tech.join(', ')}.`] : []),
    ].join('\n');
    const facts = [s.place, s.location, shortDates(s, lang), s.grade && gradeText(s.grade, lang)].filter(Boolean).join(' | ');
    return `### ${s.title}\n\n${facts}\n\n${field(s.title, text, LIMITS.description)}`;
  }).join('\n\n');
  const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
  return `# LinkedIn (${lang}): ${profile.fullName}

## ${w.head}

${field(w.head, own.headline, LIMITS.headline)}

## ${w.about}

${field(w.about, own.about, LIMITS.about)}

## ${w.work}

${steps('work')}

## ${w.study}

${steps('study')}

## ${w.skills}

${list(own.skills)}

## ${w.certs}

${list(credentials.certifications)}

## ${w.awards}

${credentials.recognitions.map((r) => `### ${r.title} (${r.year})\n\n${field(r.title, r.story?.text.join('\n\n') ?? r.detail, LIMITS.description)}`).join('\n\n')}

## ${w.featured}

${list(credentials.recognitions.flatMap((r) => r.story?.links ?? []).map((l) => `${l.source}. ${l.what}: <${l.url}>`))}

## ${w.langs}

${list(profile.languages)}
`;
}
