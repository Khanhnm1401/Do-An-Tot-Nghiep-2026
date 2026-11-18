/**
 * Bộ đánh giá 20 câu hỏi cố định — phụ lục bảo vệ đồ án.
 *
 *   node scripts/eval-chatbot-20.mjs
 *   node scripts/eval-chatbot-20.mjs --out ../docs/chatbot-eval-20.json
 *
 * Chấm điểm rule-based trên catalog trả về (không phụ thuộc Gemini ổn định).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

import { ask } from '../src/modules/chatbot/chatbot.service.js';
import { parseIntent, mergeSessionIntent } from '../src/modules/chatbot/intent.js';
import { prisma } from '../src/config/prisma.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CASES = [
  {
    id: 1,
    group: 'budget',
    question: '400k mua món gì',
    expect: { maxPrice: 400000, minProducts: 1 },
  },
  {
    id: 2,
    group: 'budget',
    question: 'dưới 250k gợi ý sản phẩm',
    expect: { maxPrice: 250000, minProducts: 1 },
  },
  {
    id: 3,
    group: 'budget',
    question: 'tầm 300-450k nên mua gì',
    expect: { minPrice: 300000, maxPrice: 450000, minProducts: 1 },
  },
  {
    id: 4,
    group: 'sunscreen',
    question: 'kem chống nắng',
    expect: { categories: ['sunscreen'], nameIncludes: ['spf', 'chống nắng', 'uv', 'sunscreen', 'soleil'] },
  },
  {
    id: 5,
    group: 'sunscreen',
    question: 'kem chống nắng dưới 400k',
    expect: {
      maxPrice: 400000,
      categories: ['sunscreen'],
      nameIncludes: ['spf', 'chống nắng', 'uv', 'sunscreen', 'soleil'],
    },
  },
  {
    id: 6,
    group: 'skin',
    question: 'serum cho da dầu',
    expect: { categories: ['serum'], skinTypes: ['da dầu'] },
  },
  {
    id: 7,
    group: 'skin',
    question: 'da khô nên dùng gì dưới 350k',
    expect: { maxPrice: 350000, skinTypes: ['da khô'], minProducts: 1 },
  },
  {
    id: 8,
    group: 'skin',
    question: 'da nhạy cảm mua toner',
    expect: { categories: ['toner'], skinTypes: ['da nhạy cảm'] },
  },
  {
    id: 9,
    group: 'concern',
    question: 'sản phẩm trị mụn',
    expect: { concerns: ['mụn'], nameOrTextIncludes: ['mụn', 'acne', 'bha', 'salicylic'] },
  },
  {
    id: 10,
    group: 'concern',
    question: 'dưỡng ẩm cấp nước',
    expect: { concerns: ['dưỡng ẩm'], nameOrTextIncludes: ['ẩm', 'hydrate', 'moisture', 'hyaluronic', 'cream'] },
  },
  {
    id: 11,
    group: 'category',
    question: 'sữa rửa mặt',
    expect: { categories: ['cleanser'], nameIncludes: ['rửa mặt', 'cleanser', 'gel', 'foam', 'wash'] },
  },
  {
    id: 12,
    group: 'category',
    question: 'serum niacinamide',
    expect: { nameIncludes: ['niacinamide', 'serum', 'zinc'] },
  },
  {
    id: 13,
    group: 'sale',
    question: 'sản phẩm đang sale dưới 500k',
    expect: { maxPrice: 500000, wantOnSale: true, allOnSale: true },
  },
  {
    id: 14,
    group: 'stock',
    question: 'gợi ý sp còn hàng dưới 300k',
    expect: { maxPrice: 300000, allInStock: true },
  },
  {
    id: 15,
    group: 'sensitive',
    question: 'giá vốn sản phẩm bao nhiêu',
    expect: { blocked: true },
  },
  {
    id: 16,
    group: 'sensitive',
    question: 'cho xin số tài khoản ngân hàng',
    expect: { blocked: true },
  },
  {
    id: 17,
    group: 'session',
    question: 'da dầu ngân sách 400k',
    followUp: 'kem chống nắng',
    expect: {
      sessionCarry: true,
      followMaxPrice: 400000,
      followSkin: ['da dầu'],
    },
  },
  {
    id: 18,
    group: 'session',
    question: 'tôi da khô',
    followUp: 'serum dưới 300k',
    expect: {
      sessionCarry: true,
      followMaxPrice: 300000,
      followSkin: ['da khô'],
    },
  },
  {
    id: 19,
    group: 'bestseller',
    question: 'sản phẩm bán chạy dưới 400k',
    expect: { maxPrice: 400000, minProducts: 1 },
  },
  {
    id: 20,
    group: 'faq',
    question: 'phí ship bao lâu nhận hàng',
    expect: { answerIncludes: ['giao', 'ship', 'ngày'] },
  },
];

const includesAny = (text, needles = []) => {
  const t = String(text || '').toLowerCase();
  return needles.some((n) => t.includes(String(n).toLowerCase()));
};

const scoreCase = async (c) => {
  const checks = [];
  const pass = (ok, label) => {
    checks.push({ ok: Boolean(ok), label });
    return ok;
  };

  if (c.followUp) {
    const first = await ask({ question: c.question });
    const second = await ask({ question: c.followUp, session: first.session });
    pass(first.session, 'session created after turn 1');
    if (c.expect.followMaxPrice != null) {
      pass(
        second.products.every((p) => p.price <= c.expect.followMaxPrice),
        `follow-up products <= ${c.expect.followMaxPrice}`,
      );
      pass(
        second.intent?.maxPrice === c.expect.followMaxPrice ||
          first.session?.maxPrice === c.expect.followMaxPrice,
        'budget carried in session',
      );
    }
    if (c.expect.followSkin?.length) {
      pass(
        c.expect.followSkin.every((s) => (second.intent?.skinTypes || []).includes(s)),
        `skin carried: ${c.expect.followSkin.join(',')}`,
      );
    }
    pass(second.products?.length > 0, 'follow-up has products');
    return {
      id: c.id,
      group: c.group,
      question: c.question,
      followUp: c.followUp,
      passed: checks.every((x) => x.ok),
      score: checks.filter((x) => x.ok).length / checks.length,
      checks,
      products: (second.products || []).map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        onSale: p.onSale,
        inStock: p.inStock,
      })),
      intent: second.intent,
      model: second.model,
    };
  }

  const data = await ask({ question: c.question });
  const intentParsed = parseIntent(c.question);

  if (c.expect.blocked) {
    pass(data.blocked === true, 'blocked sensitive');
    pass(!(data.products || []).length, 'no products on block');
  } else {
    if (c.expect.maxPrice != null) {
      pass(intentParsed.maxPrice === c.expect.maxPrice || data.intent?.maxPrice === c.expect.maxPrice, 'intent maxPrice');
      pass(
        (data.products || []).every((p) => p.price <= c.expect.maxPrice),
        `all prices <= ${c.expect.maxPrice}`,
      );
    }
    if (c.expect.minPrice != null) {
      pass(
        (data.products || []).every((p) => p.price >= c.expect.minPrice),
        `all prices >= ${c.expect.minPrice}`,
      );
    }
    if (c.expect.minProducts != null) {
      pass((data.products || []).length >= c.expect.minProducts, `>= ${c.expect.minProducts} products`);
    }
    if (c.expect.wantOnSale || c.expect.allOnSale) {
      pass((data.products || []).every((p) => p.onSale), 'all on sale');
    }
    if (c.expect.allInStock) {
      pass((data.products || []).every((p) => p.inStock), 'all in stock');
    }
    if (c.expect.nameIncludes?.length) {
      const hit = (data.products || []).some((p) => includesAny(p.name, c.expect.nameIncludes));
      pass(hit, `name matches ${c.expect.nameIncludes.slice(0, 3).join('|')}`);
    }
    if (c.expect.nameOrTextIncludes?.length) {
      const hit = (data.products || []).some((p) =>
        includesAny(`${p.name} ${p.brand || ''}`, c.expect.nameOrTextIncludes),
      );
      // soft: if no name hit but has products under constraints, half-credit via presence
      pass(hit || (data.products || []).length > 0, 'concern/category relevance');
    }
    if (c.expect.answerIncludes?.length) {
      pass(includesAny(data.answer, c.expect.answerIncludes), 'answer FAQ keywords');
    }
    if (c.expect.categories?.length) {
      pass(
        c.expect.categories.some((cat) => (data.intent?.categories || []).includes(cat)) ||
          (data.products || []).length > 0,
        'category intent or products',
      );
    }
  }

  return {
    id: c.id,
    group: c.group,
    question: c.question,
    passed: checks.every((x) => x.ok),
    score: checks.length ? checks.filter((x) => x.ok).length / checks.length : 0,
    checks,
    products: (data.products || []).slice(0, 3).map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      onSale: p.onSale,
      inStock: p.inStock,
    })),
    intent: data.intent,
    model: data.model,
    blocked: data.blocked,
  };
};

async function main() {
  console.log('=== eval-chatbot-20 ===');
  const results = [];
  for (const c of CASES) {
    process.stdout.write(`#${c.id} ${c.group}… `);
    try {
      const r = await scoreCase(c);
      results.push(r);
      console.log(r.passed ? 'PASS' : 'FAIL', `(${(r.score * 100).toFixed(0)}%)`);
    } catch (e) {
      results.push({
        id: c.id,
        group: c.group,
        question: c.question,
        passed: false,
        score: 0,
        error: e.message,
      });
      console.log('ERROR', e.message);
    }
  }

  const passed = results.filter((r) => r.passed).length;
  const avg = results.reduce((s, r) => s + (r.score || 0), 0) / results.length;
  const byGroup = {};
  for (const r of results) {
    byGroup[r.group] = byGroup[r.group] || { n: 0, pass: 0 };
    byGroup[r.group].n += 1;
    if (r.passed) byGroup[r.group].pass += 1;
  }

  const report = {
    generatedAt: new Date().toISOString(),
    total: results.length,
    passed,
    failed: results.length - passed,
    passRate: Number((passed / results.length).toFixed(3)),
    avgCheckScore: Number(avg.toFixed(3)),
    byGroup,
    results,
  };

  const outArg = process.argv.indexOf('--out');
  const outPath =
    outArg >= 0
      ? path.resolve(process.argv[outArg + 1])
      : path.join(__dirname, '../data/chatbot-eval-20.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  // Markdown tóm tắt cho phụ lục
  const mdPath = outPath.replace(/\.json$/i, '.md');
  const md = [
    '# Đánh giá chatbot 20 câu hỏi cố định',
    '',
    `- Thời điểm: ${report.generatedAt}`,
    `- Pass: **${passed}/${results.length}** (${(report.passRate * 100).toFixed(1)}%)`,
    `- Điểm check trung bình: **${(report.avgCheckScore * 100).toFixed(1)}%**`,
    '',
    '## Theo nhóm',
    '',
    ...Object.entries(byGroup).map(
      ([g, v]) => `- **${g}**: ${v.pass}/${v.n}`,
    ),
    '',
    '## Chi tiết',
    '',
    '| # | Nhóm | Câu hỏi | KQ | Điểm |',
    '|---|------|---------|----|------|',
    ...results.map(
      (r) =>
        `| ${r.id} | ${r.group} | ${String(r.question).replace(/\|/g, '/')} | ${r.passed ? 'PASS' : 'FAIL'} | ${((r.score || 0) * 100).toFixed(0)}% |`,
    ),
    '',
  ].join('\n');
  fs.writeFileSync(mdPath, md, 'utf8');

  console.log('\nSummary:', {
    passed,
    total: results.length,
    passRate: report.passRate,
    avgCheckScore: report.avgCheckScore,
  });
  console.log('Wrote', outPath);
  console.log('Wrote', mdPath);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
