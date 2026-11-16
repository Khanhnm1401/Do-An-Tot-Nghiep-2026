import { prisma } from '../../config/prisma.js';
import { formatContext, retrieveContext, reindexProduct } from '../../ai/rag.js';
import { generateText } from '../../ai/llm.js';
import { ApiError } from '../../utils/ApiError.js';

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
        p._ragScore != null ? ` · độ khớp RAG: ${Number(p._ragScore).toFixed(3)}` : '';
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
        pub.ingredients ? `Thành phần: ${pub.ingredients}` : null,
        pub.howToUse ? `Cách dùng: ${pub.howToUse}` : null,
        pub.description ? `Mô tả: ${String(pub.description).slice(0, 400)}` : null,
        `Đánh giá: ${pub.ratingAvg}/5 (${pub.reviewCount} review)`,
        `Link: /product/${pub.slug}`,
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n');

const filterSafeChunks = (chunks = []) =>
  chunks.filter((c) => ALLOWED_CHUNK_TYPES.has(c.chunkType));

/** Keyword fallback khi RAG chưa có / ít kết quả */
const searchByKeywords = async (question, take = 5) => {
  const words = String(question)
    .toLowerCase()
    .split(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]+/i)
    .filter((w) => w.length > 2)
    .slice(0, 8);

  const where = {
    isDeleted: false,
    isActive: true,
    ...(words.length
      ? {
          OR: words.flatMap((w) => [
            { name: { contains: w, mode: 'insensitive' } },
            { nameUnaccent: { contains: w } },
            { description: { contains: w, mode: 'insensitive' } },
            { uses: { contains: w, mode: 'insensitive' } },
            { ingredients: { contains: w, mode: 'insensitive' } },
            { skinType: { contains: w, mode: 'insensitive' } },
          ]),
        }
      : {}),
  };

  return prisma.product.findMany({
    where,
    select: PUBLIC_PRODUCT_SELECT,
    take,
    orderBy: [{ soldCount: 'desc' }, { ratingAvg: 'desc' }],
  });
};

/**
 * Catalog gắn RAG: lấy chunk liên quan → map productId → load SP công khai,
 * xếp theo điểm RAG; bổ sung keyword nếu thiếu.
 */
const resolveCatalogFromRag = async (question, productId) => {
  let chunks = [];
  try {
    chunks = filterSafeChunks(
      await retrieveContext({
        productId: productId ? Number(productId) : undefined,
        query: question,
        topK: productId ? 8 : 12,
      }),
    );
  } catch (e) {
    console.warn('RAG chatbot:', e.message);
  }

  // Chưa có index toàn cục → seed nhanh vài SP bán chạy rồi retrieve lại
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
      chunks = filterSafeChunks(
        await retrieveContext({ query: question, topK: 12 }),
      );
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
      .sort((a, b) => b._ragScore - a._ragScore);
  }

  if (productId) {
    const one = await prisma.product.findFirst({
      where: { id: Number(productId), isDeleted: false, isActive: true },
      select: PUBLIC_PRODUCT_SELECT,
    });
    if (one) {
      const score = scoreByProduct.get(one.id) || 1;
      ragProducts = [{ ...one, _ragScore: score }];
    }
  }

  let source = ragProducts.length ? 'rag' : 'none';
  let products = ragProducts;

  if (products.length < 3 && !productId) {
    const kw = await searchByKeywords(question, 5);
    const seen = new Set(products.map((p) => p.id));
    for (const p of kw) {
      if (seen.has(p.id)) continue;
      products.push({ ...p, _ragScore: 0 });
      seen.add(p.id);
    }
    if (!ragProducts.length && kw.length) source = 'keyword';
    else if (ragProducts.length && kw.length) source = 'rag+keyword';
  }

  products = products.slice(0, 5);

  return { products, chunks, source };
};

const SYSTEM_PROMPT = [
  'Bạn là trợ lý tư vấn GlowSkin (skincare) cho khách hàng.',
  'CHỈ trả lời dựa trên CATALOG sản phẩm công khai + đoạn RAG đã lọc + FAQ được cung cấp.',
  'Ưu tiên gợi ý đúng sản phẩm có trong catalog (nêu tên + giá bán + link /product/slug).',
  'TUYỆT ĐỐI KHÔNG tiết lộ: giá vốn, lợi nhuận, NCC, tồn kho số lượng chính xác, phiếu kho, mật khẩu, token, STK ngân hàng, dữ liệu admin.',
  'Nếu khách hỏi thông tin cấm → từ chối lịch sự. Không bịa SP ngoài catalog. Không tư vấn y khoa thay bác sĩ. Tiếng Việt, ngắn gọn.',
].join(' ');

const mockAnswer = ({ question, catalog, faq, products }) => {
  if (faq && !catalog) return faq;
  if (products?.length) {
    const lines = products.slice(0, 3).map(
      (p) =>
        `• ${p.name} — ${Number(p.price).toLocaleString('vi-VN')}đ (${p.availability || 'còn hàng'}) → /product/${p.slug}`,
    );
    return [
      `Dựa trên catalog GlowSkin cho “${question}”, mình gợi ý:`,
      ...lines,
      '',
      faq ? `Thêm: ${faq}` : null,
      'Bạn muốn mình so sánh thành phần / loại da phù hợp chi tiết hơn không?',
    ]
      .filter(Boolean)
      .join('\n');
  }
  if (catalog) {
    return `Mình tìm thấy vài sản phẩm liên quan trong catalog. Hỏi cụ thể tên SP hoặc loại da để tư vấn sát hơn.\n\n${catalog.slice(0, 800)}`;
  }
  return 'Xin chào! Mình tư vấn theo catalog GlowSkin (giá bán, công dụng, thành phần). Hỏi ví dụ: “serum dưỡng ẩm da khô”, “kem chống nắng”…';
};

export const ask = async ({ question, productId }) => {
  const q = String(question || '').trim();
  if (!q) throw new ApiError(400, 'Vui lòng nhập câu hỏi');
  if (q.length > 1000) throw new ApiError(400, 'Câu hỏi quá dài');

  if (isSensitiveQuestion(q)) {
    return {
      answer: REFUSAL_SENSITIVE,
      model: 'policy-block',
      sources: [],
      products: [],
      ragUsed: 0,
      catalogSource: 'blocked',
      blocked: true,
    };
  }

  const faq = matchFaq(q);
  const { products, chunks, source } = await resolveCatalogFromRag(q, productId);
  const catalog = products.length ? formatPublicCatalog(products) : '';
  const ragContext = formatContext(chunks);

  const userPrompt = [
    `Câu hỏi khách: ${q}`,
    faq ? `FAQ công khai: ${faq}` : '',
    catalog
      ? `CATALOG sản phẩm (đã xếp theo RAG/keyword, CHỈ field công khai):\n${catalog}`
      : 'Không khớp sản phẩm nào trong catalog.',
    ragContext
      ? `Đoạn RAG bổ sung (đã lọc loại an toàn):\n${ragContext}`
      : 'Chưa có đoạn RAG bổ sung.',
    'Trả lời khách: gợi ý 1–3 SP từ catalog (tên + giá + /product/slug), nêu công dụng/thành phần nếu có. Không bịa SP ngoài list.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const { text, model } = await generateText({
    system: SYSTEM_PROMPT,
    user: userPrompt,
    mockFactory: () =>
      mockAnswer({
        question: q,
        catalog,
        faq,
        products: products.map((p) => toPublicProduct(p)),
      }),
  });

  const leaked =
    isSensitiveQuestion(text) || /giá vốn|cost_price|nhà cung cấp|password/i.test(text);
  const answer = leaked ? REFUSAL_SENSITIVE : text;

  return {
    answer,
    model: leaked ? 'policy-sanitize' : model,
    ragUsed: chunks.length,
    catalogSource: source,
    sources: chunks.map((c) => ({
      productId: c.productId,
      chunkType: c.chunkType,
      score: c.score,
      preview: String(c.content || '').slice(0, 120),
    })),
    products: products.map((p) => {
      const pub = toPublicProduct(p, {
        ragScore: p._ragScore != null ? Number(p._ragScore) : null,
      });
      return {
        id: pub.id,
        name: pub.name,
        slug: pub.slug,
        price: pub.price,
        brand: pub.brand,
        availability: pub.availability,
        imageUrl: pub.imageUrl,
        ragScore: pub.ragScore,
      };
    }),
    blocked: false,
  };
};
