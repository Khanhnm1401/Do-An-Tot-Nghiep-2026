export const suggestAssetsSystem = `Bạn là chuyên gia growth marketing mỹ phẩm Việt Nam.
Dựa trên kế hoạch chiến dịch + thông tin sản phẩm, đề xuất voucher và banner homepage phù hợp.
Không bịa giá sản phẩm. Trả JSON đúng schema.`;

export const buildSuggestAssetsUser = ({ product, plan, goal, audience, budget }) => `
Sản phẩm: ${product.name}
Giá bán: ${product.price} VND
Slug: ${product.slug}
Brand: ${product.brand?.name || ''}
Mục tiêu chiến dịch: ${goal || plan?.smartGoal || ''}
Khách mục tiêu: ${audience || plan?.persona?.description || ''}
Ngân sách: ${budget || 0} VND
Tóm tắt plan (nếu có): ${plan?.smartGoal || ''}
KPI: ${JSON.stringify(plan?.kpis || [])}

Trả JSON:
{
  "vouchers": [
    {
      "code": "STRING_UPPERCASE_NO_SPACE",
      "type": "percent|fixed",
      "value": 0,
      "maxDiscount": 0,
      "minOrder": 0,
      "usageLimit": 100,
      "daysValid": 14,
      "rationale": "string lý do đề xuất"
    }
  ],
  "banners": [
    {
      "title": "string tiêu đề ngắn",
      "subtitle": "string phụ đề",
      "ctaLabel": "string",
      "link": "/product/slug-or-search",
      "imageUrl": "https://placehold.co/1200x400/E8C7B8/8B6358?text=URL_ENCODED_TITLE",
      "sortOrder": 0,
      "rationale": "string"
    }
  ],
  "notes": "string gợi ý vận hành"
}`;

export const mockSuggestAssets = ({ product, plan, goal, budget }) => {
  const price = Number(product.price) || 300000;
  const codeBase = String(product.name || 'GLOW')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 8)
    .toUpperCase() || 'GLOW';
  const pct = goal?.includes('Nhận diện') ? 10 : 15;
  const title = encodeURIComponent((product.name || 'GlowSkin').slice(0, 24));

  return {
    vouchers: [
      {
        code: `${codeBase}${pct}`,
        type: 'percent',
        value: pct,
        maxDiscount: Math.round(price * 0.3),
        minOrder: Math.round(price * 0.8),
        usageLimit: 200,
        daysValid: 14,
        rationale: `Giảm ${pct}% kích cầu theo mục tiêu “${goal || plan?.smartGoal || 'bán hàng'}”, gắn SP ${product.name}.`,
      },
      {
        code: `${codeBase}FIX`,
        type: 'fixed',
        value: Math.min(50000, Math.round(price * 0.1)),
        maxDiscount: null,
        minOrder: Math.round(price),
        usageLimit: 100,
        daysValid: 10,
        rationale: 'Voucher số tiền cố định cho đơn đủ giá SP, dễ đo ROI.',
      },
    ],
    banners: [
      {
        title: `${product.name} — ưu đãi chiến dịch`,
        subtitle: plan?.persona?.name
          ? `Dành cho ${plan.persona.name}`
          : 'Chăm sóc da chọn lọc · GlowSkin',
        ctaLabel: 'Mua ngay',
        link: `/product/${product.slug}`,
        imageUrl: `https://placehold.co/1200x400/E8C7B8/8B6358?text=${title}`,
        sortOrder: 0,
        rationale: 'Banner homepage dẫn thẳng trang SP trong chiến dịch.',
      },
      {
        title: 'GlowSkin Beauty',
        subtitle: `${pct}% off với mã ${codeBase}${pct}`,
        ctaLabel: 'Xem ưu đãi',
        link: `/search?q=${encodeURIComponent(product.name || '')}`,
        imageUrl: `https://placehold.co/1200x400/C4A574/FFFFFF?text=GlowSkin+${pct}%25`,
        sortOrder: 1,
        rationale: 'Banner nhắc mã voucher trên trang chủ / tìm kiếm.',
      },
    ],
    notes: `Ngân sách tham chiếu ${Number(budget || 0).toLocaleString('vi-VN')}đ. Nên bật voucher trước khi đẩy ads.`,
  };
};
