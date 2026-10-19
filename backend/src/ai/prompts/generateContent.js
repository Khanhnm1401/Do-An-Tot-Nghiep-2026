export const contentSystem = `Bạn là content creator chuyên Facebook/TikTok cho mỹ phẩm Việt Nam.
Viết tiếng Việt tự nhiên, bám dữ liệu sản phẩm thật. Trả JSON.`;

export const buildContentUser = ({ product, channel, tone, audience, context }) => `
Kênh: ${channel}
Giọng văn: ${tone || 'thân thiện'}
Khách mục tiêu: ${audience || 'người dùng skincare 18-35'}

Sản phẩm: ${product.name}
Giá: ${product.price}
Thương hiệu: ${product.brand?.name || ''}

Context RAG:
${context}

Trả JSON:
{
  "versions": [
    {
      "title": "string",
      "body": "string",
      "cta": "string",
      "hashtags": ["#tag"],
      "hook": "chỉ tiktok - hook 3s",
      "scenes": ["cảnh 1", "cảnh 2"]
    }
  ]
}
Sinh đúng 3 phiên bản. Nếu channel=facebook thì hook/scenes có thể để mảng rỗng.`;

export const mockContent = ({ product, channel, tone }) => {
  const name = product.name;
  const price = Number(product.price).toLocaleString('vi-VN');
  const base = [
    {
      title: `${name} – lựa chọn đáng thử`,
      body: `Da bạn đang cần một sản phẩm ${product.category?.name || 'skincare'} đáng tin? ${name} với mức giá ${price}đ mang lại trải nghiệm ${tone || 'dễ chịu'}. ${product.uses || 'Phù hợp chăm sóc da mỗi ngày.'}`,
      cta: 'Inbox để được tư vấn ngay!',
      hashtags: ['#skincare', '#mypham', '#glowskin'],
      hook: channel === 'tiktok' ? '3 giây dừng lại nếu da bạn đang...' : '',
      scenes:
        channel === 'tiktok'
          ? ['Mở nắp sản phẩm', 'Thoa lên da', 'Kết quả cảm nhận', 'CTA mua ngay']
          : [],
    },
    {
      title: `Vì sao ${product.brand?.name || 'mọi người'} chọn ${name}?`,
      body: `${product.ingredients ? `Thành phần: ${product.ingredients}. ` : ''}${product.description || name} – giá ${price}đ.`,
      cta: 'Đặt hàng hôm nay – freeship đơn từ 500k',
      hashtags: ['#chamsocda', '#lamdep', '#review'],
      hook: channel === 'tiktok' ? 'Đừng scroll nếu bạn cần cứu da gấp' : '',
      scenes:
        channel === 'tiktok'
          ? ['Before', 'Cách dùng', 'After cảm nhận', 'Link bio']
          : [],
    },
    {
      title: `Deal hôm nay: ${name}`,
      body: `Chỉ còn ${product.stockQuantity} sản phẩm. ${product.skinType ? `Phù hợp: ${product.skinType}.` : ''} Mua ngay trên GlowSkin!`,
      cta: 'Chốt đơn trong comment “MUON”',
      hashtags: ['#sale', '#skincarevietnam', '#glowskin'],
      hook: channel === 'tiktok' ? 'Giá này bao lâu mới có lại?' : '',
      scenes: channel === 'tiktok' ? ['Show giá', 'Close-up', 'CTA'] : [],
    },
  ];
  return { versions: base };
};
