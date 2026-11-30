import type { Lang } from '../../config/site';

const locales: Record<Lang, string> = { en: 'en-GB', de: 'de-DE', bg: 'bg-BG' };

/** Euro amount the way each language writes it: €1,180 · 1.180 € · 1180 €. */
export function money(n: number, lang: Lang): string {
  const v = n.toLocaleString(locales[lang]);
  return lang === 'en' ? `€${v}` : `${v} €`;
}
