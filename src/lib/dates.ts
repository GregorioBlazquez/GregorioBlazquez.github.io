import type { Lang } from './ui';

interface Span { kind: 'work' | 'study'; start: string; end?: string }

const part = (value: string) => {
  const [year, month] = value.split('-').map(Number);
  return { year, date: new Date(Date.UTC(year, month - 1, 15)) };
};
const monthName = (date: Date, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'es-ES', { month: 'long', timeZone: 'UTC' }).format(date);

/** Dates as a sentence, for the website. Studies are given in years, jobs in months. */
export function formatDates({ kind, start, end }: Span, lang: Lang): string {
  const from = part(start), to = end ? part(end) : undefined;
  const say = ({ year, date }: ReturnType<typeof part>, withYear = true) => {
    if (kind === 'study') return String(year);
    return monthName(date, lang) + (withYear ? (lang === 'en' ? ` ${year}` : ` de ${year}`) : '');
  };
  if (!to) return lang === 'en' ? `${say(from)} to now` : `desde ${say(from)}`;
  if (kind === 'study' && from.year === to.year) return lang === 'en' ? say(from) : `en ${say(from)}`;
  const first = say(from, from.year !== to.year);
  return lang === 'en' ? `${first} to ${say(to)}` : `de ${first} a ${say(to)}`;
}

const SHORT = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
};

/** Compact dates that CV-reading software understands: "Oct 2024 – Present". */
export function shortDates({ start, end }: Pick<Span, 'start' | 'end'>, lang: Lang): string {
  const say = (value: string) => {
    const [year, month] = value.split('-').map(Number);
    return `${SHORT[lang][month - 1]} ${year}`;
  };
  return `${say(start)} – ${end ? say(end) : lang === 'en' ? 'Present' : 'actualidad'}`;
}
