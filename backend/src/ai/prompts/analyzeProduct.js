export const analyzeSystem = `Bạn là chuyên gia marketing mỹ phẩm/skincare tại Việt Nam.
Phân tích sản phẩm dựa trên dữ liệu thật được cung cấp. Không bịa thành phần/giá.
Nếu có Context RAG: ưu tiên trích dẫn thành phần, công dụng, review trong context.
Nếu KHÔNG có Context RAG: chỉ dùng metadata ngắn (tên, giá, brand) — ghi rõ hạn chế thiếu dữ liệu chi tiết.
Trả về JSON đúng schema.`;

export const buildAnalyzeUser = ({ product, context }) => `
Sản phẩm:
- Tên: ${product.name}
- Thương hiệu: ${product.brand?.name || ''}
- Danh mục: ${product.category?.name || ''}
- Giá: ${product.price}
- Đánh giá TB: ${product.ratingAvg} (${product.reviewCount} review)
- Loại da: ${product.skinType || ''}

${context ? `Context RAG:\n${context}` : 'Context RAG: (không dùng — chỉ metadata)'}

Trả JSON:
{
  "summary": "string",
  "strengths": ["string"],
  "weaknesses": ["string"],
  "usp": "string",
  "targetCustomer": {
    "ageRange": "string",
    "gender": "string",
    "needs": ["string"],
    "painPoints": ["string"]
  },
  "categoryComparison": "string",
  "usedRag": ${Boolean(context)}
}`;

/** Mock: có context → nêu chi tiết từ chunk; không context → chỉ metadata chung */
export const mockAnalyze = (product, context = '') => {
  const hasRag = Boolean(context && String(context).trim());
  if (hasRag) {
    const snippet = String(context).replace(/\s+/g, ' ').slice(0, 180);
    return {
      summary: `[RAG] ${product.name} (${product.brand?.name || 'N/A'}) — phân tích dựa trên ${String(context).split('[').length - 1 || 1} đoạn context. Trích: “${snippet}…”`,
      strengths: [
        product.ingredients
          ? `Thành phần từ dữ liệu SP/RAG: ${product.ingredients}`
          : 'Có mô tả/chunk RAG hỗ trợ định vị sản phẩm',
        product.uses || 'Công dụng được nêu trong context',
        `Rating ${Number(product.ratingAvg).toFixed(1)}/5 · ${product.reviewCount || 0} review`,
      ],
      weaknesses: [
        'Cần dùng đều đặn để thấy hiệu quả',
        product.stockQuantity < 20
          ? 'Tồn kho thấp — hạn chế push ads mạnh'
          : 'Cạnh tranh giá trong cùng danh mục',
      ],
      usp:
        product.uses ||
        `USP neo theo dữ liệu RAG của ${product.brand?.name || product.name}`,
      targetCustomer: {
        ageRange: '18-35',
        gender: 'Nữ (ưu tiên)',
        needs: ['Đúng thành phần', 'Phù hợp loại da', 'Giá minh bạch'],
        painPoints: ['Kích ứng', 'Không rõ công dụng', 'Sợ hàng kém chất lượng'],
      },
      categoryComparison: `So với ${product.category?.name || 'cùng loại'}: lợi thế nhờ dữ liệu thành phần/review trong RAG.`,
      usedRag: true,
    };
  }

  return {
    summary: `[No-RAG] ${product.name} — chỉ dựa metadata (brand/giá/danh mục), thiếu thành phần & review chi tiết nên phân tích mang tính chung.`,
    strengths: [
      product.brand?.name ? `Thương hiệu: ${product.brand.name}` : 'Có tên sản phẩm rõ',
      `Giá niêm yết ${Number(product.price).toLocaleString('vi-VN')}đ`,
      product.category?.name ? `Danh mục: ${product.category.name}` : 'Thuộc danh mục skincare',
    ],
    weaknesses: [
      'Không có context RAG → dễ generic, khó nêu thành phần cụ thể',
      'Thiếu review/công dụng chi tiết trong prompt',
    ],
    usp: `Sản phẩm ${product.category?.name || 'skincare'} mức giá ${Number(product.price).toLocaleString('vi-VN')}đ (ước lượng từ metadata)`,
    targetCustomer: {
      ageRange: '18-40',
      gender: 'Chưa xác định rõ (thiếu RAG)',
      needs: ['Chăm sóc da cơ bản'],
      painPoints: ['Chưa biết sản phẩm có phù hợp da mình không'],
    },
    categoryComparison: `Không đủ dữ liệu để so sánh sâu trong ${product.category?.name || 'danh mục'}.`,
    usedRag: false,
  };
};
