import type { PartnerItem } from '@/types';

export function safePartnerUrl(value: unknown, asset = false): string {
  if (typeof value !== 'string') return '';
  const text = value.trim();
  if (!text || /[\\\x00-\x1f]/.test(text)) return '';
  try {
    if (asset && /^\/(uploads|images)\//.test(text)) {
      const url = new URL(text, 'https://assets.invalid');
      return /^\/(uploads|images)\//.test(url.pathname) && url.origin === 'https://assets.invalid' ? text : '';
    }
    const url = new URL(text);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? text : '';
  } catch {
    return '';
  }
}

export function parsePartners(input: unknown): PartnerItem[] {
  if (!Array.isArray(input)) return [];
  const ids = new Set<string>();
  return input.flatMap((item): PartnerItem[] => {
    if (!item || typeof item !== 'object') return [];
    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    if (!id || !name || ids.has(id)) return [];
    ids.add(id);
    return [{
      id, name,
      description: typeof item.description === 'string' ? item.description.trim() : '',
      logo_url: safePartnerUrl(item.logo_url, true),
      website_url: safePartnerUrl(item.website_url),
    }];
  });
}

export function validPartnerInput(input: unknown): boolean {
  if (!Array.isArray(input) || input.length > 100) return false;
  const parsed = parsePartners(input);
  return parsed.length === input.length && input.every((row, index) => {
    const item = parsed[index];
    return item.id.length <= 100 && item.name.length <= 160 && item.description.length <= 240 &&
      ['description', 'logo_url', 'website_url'].every((key) => row[key] === undefined || typeof row[key] === 'string') &&
      (!row.logo_url?.trim() || Boolean(item.logo_url)) &&
      (!row.website_url?.trim() || Boolean(item.website_url));
  });
}
