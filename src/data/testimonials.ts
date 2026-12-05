import type { Lang } from '../config/site';

export type Testimonial = {
  /** The case study the client's quote belongs to. */
  case: string;
  name: string;
  company: string;
  role: Record<Lang, string>;
  /** The client's own words, approved by them, per language. An empty quote is not shown anywhere. */
  quote: Record<Lang, string>;
};

// Only the clients' own, approved words go here. Until a quote is filled in, the testimonials
// section on the home page and the quote on the case study stay hidden.
export const testimonials: Testimonial[] = [
  {
    case: 'freight-enquiries',
    name: 'Alexander',
    company: 'Spedition Collect',
    role: { en: 'Owner', de: 'Inhaber', bg: 'Собственик' },
    quote: { en: '', de: '', bg: '' },
  },
  {
    case: 'fuel-station-back-office',
    name: 'Kiril',
    company: 'Kriuz',
    role: { en: 'Regional manager', de: 'Regionalleiter', bg: 'Регионален мениджър' },
    quote: { en: '', de: '', bg: '' },
  },
];

export type Voice = { case: string; name: string; company: string; role: string; quote: string };

export function voices(lang: Lang, caseKey?: string): Voice[] {
  return testimonials
    .filter((t) => t.quote[lang].trim() && (!caseKey || t.case === caseKey))
    .map((t) => ({ case: t.case, name: t.name, company: t.company, role: t.role[lang], quote: t.quote[lang] }));
}
