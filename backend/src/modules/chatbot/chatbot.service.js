import { prisma } from '../../config/prisma.js';
import { formatContext, retrieveContext } from '../../ai/rag.js';
import { generateText } from '../../ai/llm.js';
import { ApiError } from '../../utils/ApiError.js';

const FAQ = [
  {
    keys: ['ship', 'giao hàng', 'vận chuyển', 'phí ship', 'bao lâu'],
    answer:
      'GlowSkin giao hàng toàn quốc. Đơn thường giao 2–4 ngày làm việc. Phí ship theo cài đặt cửa hàng; một số đơn đủ điều kiện được miễn phí ship. Bạn có thể theo dõi đơn trong mục Tài khoản → Đơn hàng.',
  },
  {
    keys: ['đổi trả', 'hoàn', 'bảo hành', 'lỗi'],
    answer:
      'Sản phẩm lỗi do vận chuyển hoặc sai mô tả có thể đổi/trả trong thời gian cửa hàng quy định (thường 3–7 ngày) khi còn tem/hộp. Liên hệ Chat với nhân viên kèm mã đơn để được hỗ trợ nhanh.',
  },
  {
    keys: ['thanh toán', 'cod', 'chuyển khoản', 'vietqr', 'momo'],
    answer:
      'Hiện GlowSkin hỗ trợ COD và chuyển khoản VietQR khi đặt hàng. Sau khi đặt, bạn xem QR / hướng dẫn trên trang thành công hoặc chi tiết đơn.',
  },
  {
    keys: ['voucher', 'mã giảm', 'khuyến mãi', 'sale'],
    answer:
      'Nhập mã voucher ở bước thanh toán nếu có. Demo: SALE10 (giảm 10%, tối thiểu 200k), GIAM50K (giảm 50k, tối thiểu 300k).',
  },
];

const matchFaq = (question) => {
  const q = question.toLowerCase();
  return FAQ.find((f) => f.keys.some((k) => q.includes(k)))?.answer || null;
};

const searchProductsFallback = async (question) => {
  const words = String(question)
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 5);
  if (!words.length) {
    return prisma.product.findMany({
      where: { isDeleted: false, isActive: true },
      take: 5,
      orderBy: { soldCount: 'desc' },
      include: { brand: true, category: true },
    });
  }
  return prisma.product.findMany({
    where: {
      isDeleted: false,
      isActive: true,
      OR: words.flatMap((w) => [
        { name: { contains: w, mode: 'insensitive' } },
        { description: { contains: w, mode: 'insensitive' } },
        { skinType: { contains: w, mode: 'insensitive' } },
      ]),
    },
    take: 5,
    include: { brand: true, category: true },
  });
};

const mockAnswer = ({ question, context, products, faq }) => {
  if (faq) return faq;
  if (products?.length) {
    const lines = products.map(
      (p) =>
        `• ${p.name}${p.brand?.name ? ` (${p.brand.name})` : ''} — ${Number(p.price).toLocaleString('vi-VN')}đ`,
    );
    return [
      `Dựa trên câu hỏi “${question}”, GlowSkin gợi ý các sản phẩm liên quan:`,
      ...lines,
      '',
      'Bạn có thể mở trang sản phẩm để xem thành phần/cách dùng, hoặc chuyển sang tab Chat nhân viên nếu cần tư vấn thêm.',
    ].join('\n');
  }
  if (context) {
    return [
      'Theo dữ liệu sản phẩm cửa hàng:',
      context.slice(0, 800),
      '',
      'Nếu cần hỗ trợ đơn hàng cụ thể, hãy Chat với nhân viên GlowSkin.',
    ].join('\n');
  }
  return 'Xin chào! Mình là trợ lý GlowSkin. Bạn hỏi về sản phẩm, loại da, thành phần, giao hàng hoặc thanh toán nhé. Để xử lý đơn hàng, chuyển sang Chat với nhân viên.';
};

export const ask = async ({ question, productId }) => {
  const q = String(question || '').trim();
  if (!q) throw new ApiError(400, 'Vui lòng nhập câu hỏi');
  if (q.length > 1000) throw new ApiError(400, 'Câu hỏi quá dài');

  const faq = matchFaq(q);
  const chunks = await retrieveContext({
    productId: productId ? Number(productId) : undefined,
    query: q,
    topK: 5,
  });
  const context = formatContext(chunks);
  let products = [];
  if (!chunks.length || !productId) {
    products = await searchProductsFallback(q);
  }

  const system = [
    'Bạn là trợ lý bán hàng GlowSkin (mỹ phẩm / skincare Việt Nam).',
    'Trả lời tiếng Việt, ngắn gọn, thân thiện, không bịa thông tin ngoài ngữ cảnh.',
    'Nếu thiếu dữ liệu, nói rõ và gợi ý khách chat với nhân viên.',
    'Không đưa tư vấn y khoa thay bác sĩ.',
  ].join(' ');

  const userPrompt = [
    `Câu hỏi khách: ${q}`,
    faq ? `Gợi ý FAQ nội bộ: ${faq}` : '',
    context ? `Ngữ cảnh RAG:\n${context}` : 'Chưa có chunk RAG.',
    products.length
      ? `Sản phẩm liên quan:\n${products
          .map(
            (p) =>
              `- id=${p.id} | ${p.name} | ${p.brand?.name || ''} | ${p.category?.name || ''} | ${p.price}đ | da: ${p.skinType || 'n/a'}`,
          )
          .join('\n')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const { text, model } = await generateText({
    system,
    user: userPrompt,
    mockFactory: () => mockAnswer({ question: q, context, products, faq }),
  });

  return {
    answer: text,
    model,
    sources: chunks.map((c) => ({
      productId: c.productId,
      chunkType: c.chunkType,
      score: c.score,
      preview: String(c.content || '').slice(0, 120),
    })),
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      brand: p.brand?.name,
      slug: p.slug,
    })),
  };
};
