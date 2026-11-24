import { AdminUser } from '../models/AdminUser';

/** 3–30 chars: lowercase letters, digits and single hyphens, not at either end. */
export const USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){1,28}[a-z0-9]$/;

/** Words that would read like product pages rather than people. */
const RESERVED = new Set(['admin', 'api', 'app', 'login', 'logout', 'signup', 'subscribe', 'settings', 'preview', 'work', 'p', 'u', 'www', 'support', 'help', 'about', 'pricing', 'foliocraft']);

export function isReservedUsername(username: string): boolean {
  return RESERVED.has(username);
}

/** "Sneha Shaw" → "sneha-shaw"; always returns something valid-looking. */
function baseFrom(text: string): string {
  const slug = text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24)
    .replace(/-+$/g, '');
  return slug.length >= 3 && !isReservedUsername(slug) ? slug : `${slug || 'folio'}-site`.slice(0, 24);
}

/** A free username derived from the name (or email), with a number appended when taken. */
export async function generateUsername(name: string, email: string): Promise<string> {
  const base = baseFrom(name) || baseFrom(email.split('@')[0] ?? '');
  for (let n = 0; n < 50; n++) {
    const candidate = n === 0 ? base : `${base}-${n + 1}`;
    if (!(await AdminUser.exists({ username: candidate }))) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}
