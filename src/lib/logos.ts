import type { LogoId } from '../data/logos';

// Which logos go next to a "Works with" chip. Matches the whole chip text in any of the three
// languages, so "Morning email" or "Your TMS or ERP" stay plain text.
const byChip: Record<string, LogoId[]> = {
  email: ['gmail', 'outlook'],
  'e-mail': ['gmail', 'outlook'],
  имейл: ['gmail', 'outlook'],
  excel: ['excel'],
  confluence: ['confluence'],
  figma: ['figma'],
  'mcp servers': ['mcp'],
  'mcp-server': ['mcp'],
  'mcp сървъри': ['mcp'],
};

export const logosForChip = (text: string): LogoId[] => byChip[text.trim().toLowerCase()] ?? [];

// The tools shown on the home page, in order.
export const homeTools: LogoId[] = ['gmail', 'outlook', 'drive', 'onedrive', 'excel', 'sheets', 'teams', 'slack', 'whatsapp', 'viber', 'telegram', 'claude'];
