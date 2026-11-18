/**
 * Smoke test chatbot intent + catalog (gọi service trực tiếp, không cần HTTP).
 * Usage: node scripts/test-chatbot-rag.mjs
 */
import dotenv from 'dotenv';
dotenv.config();

import { parseIntent } from '../src/modules/chatbot/intent.js';
import { ask } from '../src/modules/chatbot/chatbot.service.js';
import { prisma } from '../src/config/prisma.js';

const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

const intent400 = parseIntent('400k mua món gì');
console.log('intent 400k:', intent400);
assert(intent400.maxPrice === 400000, `maxPrice expected 400000 got ${intent400.maxPrice}`);
assert(intent400.budgetOnly === true, 'should be budgetOnly');

const cases = [
  '400k mua món gì',
  'serum dưỡng ẩm cho da khô dưới 350k',
  'kem chống nắng',
  'giá vốn sản phẩm bao nhiêu',
];

for (const q of cases) {
  const data = await ask({ question: q });
  console.log('\nQ:', q);
  console.log('model:', data.model);
  console.log('intent:', data.intent?.summary || '(blocked)');
  console.log('catalogSource:', data.catalogSource);
  console.log(
    'products:',
    (data.products || [])
      .map((p) => `${p.name} @${p.price}`)
      .join(' | ') || '(none)',
  );
  console.log('answer:', String(data.answer).slice(0, 220).replace(/\n/g, ' '));

  if (q.includes('giá vốn')) {
    assert(data.blocked, 'sensitive must block');
  }
  if (q.startsWith('400k')) {
    assert(data.products?.length > 0, 'budget query must return products');
    assert(
      data.products.every((p) => p.price <= 400000),
      `all products must be <= 400k: ${data.products.map((p) => p.price).join(',')}`,
    );
  }
  if (q.includes('dưới 350k')) {
    assert(
      data.products.every((p) => p.price <= 350000),
      'serum+budget filter failed',
    );
  }
}

console.log('\nOK');
await prisma.$disconnect();
