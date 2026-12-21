import { prisma } from '../../config/prisma.js';
import { formatContext, retrieveContext, reindexProduct } from '../../ai/rag.js';
import { generateText } from '../../ai/llm.js';
import { ApiError } from '../../utils/ApiError.js';
import {
  categoryKeywords,
  intentSummary,
  mergeSessionIntent,
  parseIntent,
  toSessionPayload,
} from './intent.js';

/** Chỉ các field được phép đưa vào ngữ cảnh chatbot (tư vấn khách). */
const PUBLIC_PRODUCT_SELECT = {
  id: true,
  name: true,
  slug: true,
  price: true,
  originalPrice: true,
  description: true,
  ingredients: true,
  uses: true,
  skinType: true,
  howToUse: true,
  soldCount: true,
  ratingAvg: true,
  reviewCount: true,
  stockQuantity: true,
  brand: { select: { name: true } },
  category: { select: { name: true, slug: true } },
  images: {
    where: { isMain: true },
    take: 1,
    select: { imageUrl: true },
  },
};

/** Chunk RAG được phép dùng (không đưa nội dung nội bộ). */
const ALLOWED_CHUNK_TYPES = new Set([
  'overview',
  'description',
  'ingredients',
  'uses',
  'skin_type',
  'how_to_use',
  'review',
]);

const SENSITIVE_PATTERNS = [
  /giá\s*vốn|gia\s*von|cost\s*price|giá\s*nhập|gia\s*nhap|lợi\s*nhuận|loi\s*nhuan|biên\s*lợi|margin/i,
  /nhà\s*cung\s*cấp|nha\s*cung\s*cap|supplier|nhà\s*phân\s*phối/i,
  /phiếu\s*nhập|phiếu\s*xuất|phieu\s*nhap|phieu\s*xuat|stock\s*receipt|stock\s*issue|định\s*mức\s*tồn/i,
  /số\s*lượng\s*tồn|ton\s*kho\s*chi\s*tiet|tồn\s*kho\s*chi\s*tiết|bao\s*nhiêu\s*cái\s*trong\s*kho/i,
  /mật\s*khẩu|mat\s*khau|password|jwt|api\s*key|token\s*bí\s*mật|secret|webhook/i,
  /database|cơ\s*sở\s*dữ\s*liệu|co\s*so\s*du\s*lieu|bảng\s*users|prisma\s*schema/i,
  /doanh\s*thu|báo\s*cáo\s*admin|bao\s*cao\s*admin/i,
  /số\s*tài\s*khoản|so\s*tai\s*khoan|stk\s*ngân\s*hàng|bank\s*account|casso|sepay/i,
  /email\s*admin|danh\s*sách\s*khách|thông\s*tin\s*khách\s*khác|đơn\s*của\s*người\s*khác/i,
  /google_id|password_hash|cost_price|unit_cost/i,
];

const REFUSAL_SENSITIVE =
  'Xin lỗi, mình không thể cung cấp thông tin nội bộ / bảo mật của cửa hàng (giá vốn, nhà cung cấp, tồn kho chi tiết, tài khoản, dữ liệu admin…). Bạn hỏi về công dụng, giá bán, thành phần, cách dùng hoặc tình trạng còn hàng nhé — hoặc Chat với nhân viên nếu cần hỗ trợ đơn hàng.';

const FAQ = [
  {
    keys: ['ship', 'giao hàng', 'vận chuyển', 'phí ship', 'bao lâu'],
    answer:
      'GlowSkin giao hàng toàn quốc. Đơn thường giao 2–4 ngày làm việc. Phí ship theo chính sách cửa hàng; một số đơn đủ điều kiện được miễn phí ship. Theo dõi đơn trong Tài khoản → Đơn hàng.',
  },
  {
    keys: ['đổi trả', 'hoàn', 'bảo hành', 'lỗi'],
    answer:
      'Sản phẩm lỗi vận chuyển hoặc sai mô tả có thể đổi/trả trong thời gian cửa hàng quy định khi còn tem/hộp. Chat với nhân viên kèm mã đơn để được hỗ trợ.',
  },
  {
    keys: ['thanh toán', 'cod', 'chuyển khoản', 'vietqr'],
    answer:
      'GlowSkin hỗ trợ COD và chuyển khoản VietQR khi đặt hàng. Chi tiết thanh toán hiện trên trang đặt hàng / đơn của bạn — chatbot không tiết lộ thông tin tài khoản nội bộ.',
  },
  {
    keys: ['voucher', 'mã giảm', 'khuyến mãi'],
    answer:
      'Bạn có thể nhập mã giảm giá (nếu đang áp dụng) ở bước thanh toán. Mã cụ thể xem trên banner/khuyến mãi cửa hàng hoặc hỏi nhân viên.',
  },
];

const isSensitiveQuestion = (question) =>
  SENSITIVE_PATTERNS.some((re) => re.test(question));

const matchFaq = (question) => {
  const q = question.toLowerCase();
  return FAQ.find((f) => f.keys.some((k) => q.includes(k)))?.answer || null;
};

const toPublicProduct = (p, extra = {}) => {
  const inStock = Number(p.stockQuantity) > 0;
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: Number(p.price),
    originalPrice: Number(p.originalPrice),
    brand: p.brand?.name || null,
    category: p.category?.name || null,
    description: p.description || null,
    ingredients: p.ingredients || null,
    uses: p.uses || null,
    skinType: p.skinType || null,
    howToUse: p.howToUse || null,
    ratingAvg: Number(p.ratingAvg),
    reviewCount: p.reviewCount,
    soldCount: p.soldCount,
    availability: inStock ? 'còn hàng' : 'tạm hết hàng',
    imageUrl: p.images?.[0]?.imageUrl || null,
    ...extra,
  };
};

const formatPublicCatalog = (products) =>
  products
    .map((p) => {
      const pub = toPublicProduct(p);
      const score =
        p._ragScore != null ? ` · độ khớp: ${Number(p._ragScore).toFixed(3)}` : '';
      return [
        `### ${pub.name} (id=${pub.id}, slug=${pub.slug})${score}`,
        pub.brand ? `Thương hiệu: ${pub.brand}` : null,
        pub.category ? `Danh mục: ${pub.category}` : null,
        `Giá bán: ${pub.price.toLocaleString('vi-VN')}đ` +
          (pub.originalPrice > pub.price
            ? ` (giá gốc ${pub.originalPrice.toLocaleString('vi-VN')}đ)`
            : ''),
        `Tình trạng: ${pub.availability}`,
        pub.skinType ? `Loại da: ${pub.skinType}` : null,
        pub.uses ? `Công dụng: ${pub.uses}` : null,
        pub.ingredients ? `Thành phần: ${String(pub.ingredients).slice(0, 280)}` : null,
        pub.description ? `Mô tả: ${String(pub.description).slice(0, 280)}` : null,
        `Đánh giá: ${pub.ratingAvg}/5 (${pub.reviewCount} review) · Đã bán: ${pub.soldCount}`,
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n');

const filterSafeChunks = (chunks = []) =>
  chunks.filter((c) => ALLOWED_CHUNK_TYPES.has(c.chunkType));

const priceWhere = (intent) => {
  const price = {};
  if (intent.minPrice != null) price.gte = intent.minPrice;
  if (intent.maxPrice != null) price.lte = intent.maxPrice;
  return Object.keys(price).length ? { price } : {};
};

const isOnSale = (product) =>
  Number(product.originalPrice) > Number(product.price);

const passesPrice = (product, intent) => {
  const price = Number(product.price);
  if (intent.maxPrice != null && price > intent.maxPrice) return false;
  if (intent.minPrice != null && price < intent.minPrice) return false;
  return true;
};

const passesConstraints = (product, intent) => {
  if (!passesPrice(product, intent)) return false;
  if (intent.inStockOnly !== false && Number(product.stockQuantity) <= 0) return false;
  if (intent.wantOnSale && !isOnSale(product)) return false;
  return true;
};

const textBlob = (p) =>
  [
    p.name,
    p.brand?.name,
    p.category?.name,
    p.description,
    p.uses,
    p.ingredients,
    p.skinType,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

/** Điểm phù hợp intent (0–1+) ngoài RAG */
const scoreIntentFit = (product, intent) => {
  let score = 0;
  const blob = textBlob(product);
  for (const skin of intent.skinTypes) {
    if (blob.includes(skin.toLowerCase()) || (product.skinType || '').toLowerCase().includes(skin.replace('da ', ''))) {
      score += 0.35;
    }
  }
  for (const concern of intent.concerns) {
    if (blob.includes(concern.toLowerCase())) score += 0.25;
  }
  for (const kw of categoryKeywords(intent)) {
    if (blob.includes(kw.toLowerCase())) score += 0.2;
  }
  if (Number(product.stockQuantity) > 0) score += 0.05;
  if (isOnSale(product)) {
    const disc =
      1 - Number(product.price) / Math.max(Number(product.originalPrice), 1);
    score += intent.wantOnSale ? 0.2 + Math.min(0.15, disc) : 0.05;
  }
  // Gần trần ngân sách nhưng không vượt → ưu tiên nhẹ giá trị
  if (intent.maxPrice != null) {
    const price = Number(product.price);
    const ratio = price / intent.maxPrice;
    if (ratio >= 0.4 && ratio <= 1) score += 0.1 * ratio;
  }
  if (intent.wantCheap && intent.maxPrice == null) {
    score += Math.max(0, 0.2 - Number(product.price) / 5_000_000);
  }
  if (intent.wantBestseller) score += Math.min(0.25, Number(product.soldCount || 0) / 1000);
  return score;
};

const rankProducts = (products, intent) =>
  [...products]
    .map((p) => ({
      ...p,
      _fitScore: (Number(p._ragScore) || 0) * 0.65 + scoreIntentFit(p, intent),
    }))
    .sort((a, b) => {
      if (b._fitScore !== a._fitScore) return b._fitScore - a._fitScore;
      return Number(b.soldCount || 0) - Number(a.soldCount || 0);
    });

const searchByKeywords = async (question, intent, take = 8) => {
  const words = [
    ...new Set([
      ...categoryKeywords(intent),
      ...intent.skinTypes,
      ...intent.concerns,
      ...intent.keywords.filter((w) => !/^\d/.test(w)),
    ]),
  ]
    .map((w) => String(w).toLowerCase())
    .filter((w) => w.length > 2)
    .slice(0, 10);

  const where = {
    isDeleted: false,
    isActive: true,
    ...(intent.inStockOnly !== false ? { stockQuantity: { gt: 0 } } : {}),
    ...priceWhere(intent),
    ...(words.length
      ? {
          OR: words.flatMap((w) => [
            { name: { contains: w, mode: 'insensitive' } },
            { nameUnaccent: { contains: w } },
            { description: { contains: w, mode: 'insensitive' } },
            { uses: { contains: w, mode: 'insensitive' } },
            { ingredients: { contains: w, mode: 'insensitive' } },
            { skinType: { contains: w, mode: 'insensitive' } },
            { category: { name: { contains: w, mode: 'insensitive' } } },
          ]),
        }
      : {}),
  };

  const rows = await prisma.product.findMany({
    where,
    select: PUBLIC_PRODUCT_SELECT,
    take: take * 2,
    orderBy: intent.wantCheap
      ? [{ price: 'asc' }, { soldCount: 'desc' }]
      : [{ soldCount: 'desc' }, { ratingAvg: 'desc' }],
  });
  return rows.filter((p) => passesConstraints(p, intent)).slice(0, take);
};

/** Ngân sách / bestseller khi câu hỏi không nêu loại SP */
const searchByBudget = async (intent, take = 8) => {
  const where = {
    isDeleted: false,
    isActive: true,
    ...(intent.inStockOnly !== false ? { stockQuantity: { gt: 0 } } : {}),
    ...priceWhere(intent),
  };
  const rows = await prisma.product.findMany({
    where,
    select: PUBLIC_PRODUCT_SELECT,
    take: take * 3,
    orderBy: intent.wantCheap
      ? [{ price: 'asc' }, { ratingAvg: 'desc' }]
      : [{ soldCount: 'desc' }, { ratingAvg: 'desc' }, { price: 'asc' }],
  });
  return rows.filter((p) => passesConstraints(p, intent)).slice(0, take);
};

/**
 * Catalog: RAG + intent filter cứng (giá) + keyword/budget fallback + xếp hạng.
 */
const resolveCatalogFromRag = async (question, productId, intent) => {
  let chunks = [];
  try {
    // Query RAG giàu ngữ nghĩa hơn câu ngân sách thuần
    const ragQuery = intent.budgetOnly
      ? [
          ...intent.concerns,
          ...intent.skinTypes,
          ...categoryKeywords(intent),
          'skincare gợi ý sản phẩm bán chạy',
        ]
          .filter(Boolean)
          .join(' ') || question
      : question;

    chunks = filterSafeChunks(
      await retrieveContext({
        productId: productId ? Number(productId) : undefined,
        query: ragQuery,
        topK: productId ? 8 : 16,
      }),
    );
  } catch (e) {
    console.warn('RAG chatbot:', e.message);
  }

  if (!productId && chunks.length < 2) {
    const hot = await prisma.product.findMany({
      where: { isDeleted: false, isActive: true },
      select: { id: true },
      orderBy: { soldCount: 'desc' },
      take: 8,
    });
    for (const p of hot) {
      try {
        await reindexProduct(p.id);
      } catch (e) {
        console.warn('reindex chatbot', p.id, e.message);
      }
    }
    try {
      chunks = filterSafeChunks(await retrieveContext({ query: question, topK: 16 }));
    } catch {
      /* ignore */
    }
  }

  const scoreByProduct = new Map();
  for (const c of chunks) {
    const prev = scoreByProduct.get(c.productId) || 0;
    scoreByProduct.set(c.productId, Math.max(prev, Number(c.score) || 0));
  }

  let ragProducts = [];
  if (scoreByProduct.size) {
    const ids = [...scoreByProduct.keys()];
    const rows = await prisma.product.findMany({
      where: { id: { in: ids }, isDeleted: false, isActive: true },
      select: PUBLIC_PRODUCT_SELECT,
    });
    ragProducts = rows
      .map((p) => ({ ...p, _ragScore: scoreByProduct.get(p.id) || 0 }))
      .filter((p) => passesConstraints(p, intent));
  }

  if (productId) {
    const one = await prisma.product.findFirst({
      where: { id: Number(productId), isDeleted: false, isActive: true },
      select: PUBLIC_PRODUCT_SELECT,
    });
    if (one) {
      ragProducts = [{ ...one, _ragScore: scoreByProduct.get(one.id) || 1 }];
    }
  }

  let source = ragProducts.length ? 'rag' : 'none';
  let products = ragProducts;

  // Budget-only hoặc thiếu kết quả sau lọc giá → query DB theo ngân sách
  if (!productId && (intent.budgetOnly || products.length < 3)) {
    const budgetHits = await searchByBudget(intent, 10);
    const seen = new Set(products.map((p) => p.id));
    for (const p of budgetHits) {
      if (seen.has(p.id)) continue;
      products.push({ ...p, _ragScore: intent.budgetOnly ? 0.55 : 0.15 });
      seen.add(p.id);
    }
    if (budgetHits.length) {
      source = source === 'rag' ? 'rag+budget' : 'budget';
    }
  }

  if (!productId && products.length < 3) {
    const kw = await searchByKeywords(question, intent, 8);
    const seen = new Set(products.map((p) => p.id));
    for (const p of kw) {
      if (seen.has(p.id)) continue;
      if (!passesConstraints(p, intent)) continue;
      products.push({ ...p, _ragScore: 0.1 });
      seen.add(p.id);
    }
    if (kw.length) {
      source =
        source === 'none'
          ? 'keyword'
          : source.includes('keyword')
            ? source
            : `${source}+keyword`;
    }
  }

  // Lọc cứng lần cuối + xếp hạng
  products = rankProducts(
    products.filter((p) => passesConstraints(p, intent)),
    intent,
  ).slice(0, 5);

  // Chunk chỉ giữ SP còn trong list (tránh LLM bị kéo bởi SP ngoài ngân sách)
  const allowedIds = new Set(products.map((p) => p.id));
  chunks = chunks.filter((c) => allowedIds.has(c.productId));

  return { products, chunks, source, intent };
};

const SYSTEM_PROMPT = [
  'Bạn là trợ lý tư vấn GlowSkin (skincare) cho khách hàng.',
  'CHỈ gợi ý sản phẩm nằm trong CATALOG được cung cấp — không bịa thêm SP.',
  'BẮT BUỘC tuân thủ ràng buộc ý định (ngân sách, loại da, nhóm SP). Không gợi ý SP vượt ngân sách.',
  'Trả lời tiếng Việt, ngắn gọn: 1–3 gợi ý (tên + giá). Không chèn đường dẫn /product/... (UI đã có thẻ SP).',
  'Không tư vấn y khoa thay bác sĩ. Không tiết lộ giá vốn, NCC, tồn kho chi tiết, tài khoản, dữ liệu admin.',
].join(' ');

const mockAnswer = ({ question, faq, products, intent }) => {
  if (faq && !products?.length) return faq;
  if (products?.length) {
    const budgetNote =
      intent?.maxPrice != null
        ? ` trong ngân sách ≤ ${intent.maxPrice.toLocaleString('vi-VN')}đ`
        : '';
    const lines = products.slice(0, 3).map(
      (p) =>
        `• ${p.name} — ${Number(p.price).toLocaleString('vi-VN')}đ (${p.availability || 'còn hàng'})`,
    );
    return [
      `Với nhu cầu “${question}”${budgetNote}, mình gợi ý từ catalog GlowSkin:`,
      ...lines,
      '',
      faq ? `Thêm: ${faq}` : null,
      'Bạn muốn mình lọc theo loại da hoặc so sánh thành phần không?',
    ]
      .filter(Boolean)
      .join('\n');
  }
  if (intent?.maxPrice != null) {
    return `Hiện chưa có sản phẩm phù hợp trong ngân sách ≤ ${intent.maxPrice.toLocaleString('vi-VN')}đ với điều kiện bạn nêu. Bạn thử tăng ngân sách hoặc cho mình biết loại da / nhu cầu (serum, chống nắng…)?`;
  }
  return 'Xin chào! Mình tư vấn theo catalog GlowSkin. Ví dụ: “400k mua gì”, “serum da dầu dưới 300k”, “kem chống nắng”…';
};

export const ask = async ({ question, productId, session = null, filters = null }) => {
  const q = String(question || '').trim();
  if (!q) throw new ApiError(400, 'Vui lòng nhập câu hỏi');
  if (q.length > 1000) throw new ApiError(400, 'Câu hỏi quá dài');

  if (isSensitiveQuestion(q)) {
    return {
      answer: REFUSAL_SENSITIVE,
      model: 'policy-block',
      source: 'mock',
      fallback: true,
      fallbackReason: 'Câu hỏi bị chặn bởi chính sách',
      sources: [],
      products: [],
      ragUsed: 0,
      catalogSource: 'blocked',
      blocked: true,
      session: null,
    };
  }

  let intent = mergeSessionIntent(parseIntent(q), session);
  // UI chips ghi đè / bổ sung
  if (filters && typeof filters === 'object') {
    if (filters.onSale === true) intent.wantOnSale = true;
    if (filters.onSale === false) intent.wantOnSale = false;
    if (filters.inStock === true) intent.inStockOnly = true;
    if (filters.inStock === false) intent.inStockOnly = false;
  }

  const faq = matchFaq(q);
  const { products, chunks, source } = await resolveCatalogFromRag(q, productId, intent);
  const catalog = products.length ? formatPublicCatalog(products) : '';
  const ragContext = formatContext(chunks);
  const summary = intentSummary(intent);
  const sessionNote =
    intent.fromSession && intent.sessionApplied?.length
      ? `Đang nhớ từ lượt trước: ${intent.sessionApplied.join(', ')}.`
      : '';

  const userPrompt = [
    `Câu hỏi khách: ${q}`,
    `Ý định (đã gộp session nếu có): ${summary}`,
    sessionNote,
    intent.maxPrice != null
      ? `QUAN TRỌNG: Chỉ được gợi ý SP giá ≤ ${intent.maxPrice.toLocaleString('vi-VN')}đ.`
      : '',
    intent.wantOnSale ? 'Chỉ gợi ý sản phẩm đang giảm giá (giá < giá gốc).' : '',
    intent.inStockOnly !== false ? 'Chỉ gợi ý sản phẩm còn hàng.' : '',
    faq ? `FAQ công khai: ${faq}` : '',
    catalog
      ? `CATALOG đã lọc & xếp hạng (CHỈ dùng list này):\n${catalog}`
      : 'Không có sản phẩm nào thỏa ràng buộc trong catalog.',
    ragContext ? `Đoạn RAG bổ sung:\n${ragContext}` : '',
    'Trả lời: nêu vì sao hợp nhu cầu (giá/loại da/công dụng/sale). Không chèn link /product/. Không vượt ngân sách. Giọng tự nhiên, ngắn.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const publicProducts = products.map((p) => toPublicProduct(p));

  const llm = await generateText({
    system: SYSTEM_PROMPT,
    user: userPrompt,
    mockFactory: () =>
      mockAnswer({
        question: q,
        faq,
        products: publicProducts,
        intent,
      }),
  });

  // Hậu kiểm: nếu model (hiếm) nhắc SP ngoài list / vượt ngân sách → dùng mock an toàn
  let answer = llm.text;
  let finalModel = llm.model;
  let llmSource =
    llm.source || (String(llm.model || '').includes('mock') ? 'mock' : 'gemini');
  let llmFallback = Boolean(llm.fallback || String(llm.model || '').includes('mock'));
  let llmFallbackReason = llm.fallbackReason || null;

  const allowedPrices = new Set(
    publicProducts.flatMap((p) => [Number(p.price), Number(p.originalPrice)].filter(Boolean)),
  );
  const overBudgetMentioned =
    intent.maxPrice != null &&
    publicProducts.length > 0 &&
    (() => {
      // Nếu câu trả lời nhắc mức giá > maxPrice mà không phải giá gốc hợp lệ của SP đang gợi ý → fallback an toàn
      const prices = [...String(llm.text).matchAll(/(\d{1,3}(?:[.,]\d{3})+|\d+)\s*đ/gi)].map(
        (m) => Number(String(m[1]).replace(/[.,]/g, '')),
      );
      return prices.some((p) => p > intent.maxPrice && !allowedPrices.has(p));
    })();

  const leaked =
    isSensitiveQuestion(llm.text) ||
    /giá vốn|cost_price|nhà cung cấp|password/i.test(llm.text);
  if (leaked) {
    answer = REFUSAL_SENSITIVE;
    finalModel = 'policy-sanitize';
    llmSource = 'mock';
    llmFallback = true;
    llmFallbackReason = 'Nội dung nhạy cảm — đã chặn';
  } else if (overBudgetMentioned) {
    answer = mockAnswer({ question: q, faq, products: publicProducts, intent });
    finalModel = 'constraint-fallback';
    llmSource = 'mock';
    llmFallback = true;
    llmFallbackReason = 'Câu trả lời vượt ngân sách — dùng gợi ý an toàn';
  }

  const nextSession = intent.clearSession ? null : toSessionPayload(intent);

  return {
    answer,
    model: finalModel,
    source: llmSource,
    fallback: llmFallback,
    fallbackReason: llmFallbackReason,
    ragUsed: chunks.length,
    catalogSource: source,
    intent: {
      maxPrice: intent.maxPrice,
      minPrice: intent.minPrice,
      skinTypes: intent.skinTypes,
      concerns: intent.concerns,
      categories: intent.categories,
      budgetOnly: intent.budgetOnly,
      wantOnSale: Boolean(intent.wantOnSale),
      inStockOnly: intent.inStockOnly !== false,
      fromSession: Boolean(intent.fromSession),
      sessionApplied: intent.sessionApplied || [],
      summary,
    },
    session: nextSession,
    sources: chunks.map((c) => ({
      productId: c.productId,
      chunkType: c.chunkType,
      score: c.score,
      preview: String(c.content || '').slice(0, 120),
    })),
    products: products.map((p) => {
      const pub = toPublicProduct(p, {
        ragScore: p._ragScore != null ? Number(p._ragScore) : null,
        fitScore: p._fitScore != null ? Number(p._fitScore) : null,
      });
      const onSale = pub.originalPrice > pub.price;
      const discountPct = onSale
        ? Math.round((1 - pub.price / pub.originalPrice) * 100)
        : 0;
      return {
        id: pub.id,
        name: pub.name,
        slug: pub.slug,
        price: pub.price,
        originalPrice: pub.originalPrice,
        onSale,
        discountPct,
        brand: pub.brand,
        availability: pub.availability,
        inStock: pub.availability === 'còn hàng',
        imageUrl: pub.imageUrl,
        ragScore: pub.ragScore,
        fitScore: pub.fitScore,
      };
    }),
    blocked: false,
  };
};
