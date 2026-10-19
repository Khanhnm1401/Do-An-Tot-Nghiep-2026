import { removeAccents } from './removeAccents.js';

export const slugify = (text = '') =>
  removeAccents(text)
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
