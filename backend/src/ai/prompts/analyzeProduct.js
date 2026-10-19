export const analyzeSystem = `Bạn là chuyên gia marketing mỹ phẩm/skincare tại Việt Nam.
Phân tích sản phẩm dựa trên dữ liệu thật được cung cấp (RAG). Không bịa thành phần/giá.
Trả về JSON đúng schema.`;

export const buildAnalyzeUser = ({ product, context }) => `
Sản phẩm:
- Tên: ${product.name}
- Thương hiệu: ${product.brand?.name || ''}
- Danh mục: ${product.category?.name || ''}
- Giá: ${product.price}
- Đánh giá TB: ${product.ratingAvg} (${product.reviewCount} review)
- Loại da: ${product.skinType || ''}

Context RAG:
${context}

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
  "categoryComparison": "string"
}`;

export const mockAnalyze = (product) => ({
  summary: `${product.name} là sản phẩm ${product.category?.name || 'skincare'} của ${product.brand?.name || 'thương hiệu'}, phù hợp chăm sóc da hàng ngày với mức giá ${Number(product.price).toLocaleString('vi-VN')}đ.`,
  strengths: [
    product.ingredients ? `Thành phần nổi bật: ${product.ingredients}` : 'Công thức dịu nhẹ',
    product.uses || 'Hỗ trợ cải thiện tình trạng da',
    `Được đánh giá ${Number(product.ratingAvg).toFixed(1)}/5 từ khách hàng`,
  ],
  weaknesses: [
    'Cần dùng đều đặn để thấy hiệu quả rõ',
    product.stockQuantity < 20 ? 'Tồn kho đang thấp, cần nhập thêm khi chạy ads' : 'Giá có thể cao hơn hàng phổ thông',
  ],
  usp: product.uses || `Giải pháp chăm sóc da tin cậy từ ${product.brand?.name || 'thương hiệu'}`,
  targetCustomer: {
    ageRange: '18-35',
    gender: 'Nữ (ưu tiên), mọi giới',
    needs: ['Da khỏe', 'Làm sạch / dưỡng ẩm', 'Sản phẩm có thành phần rõ ràng'],
    painPoints: ['Da dầu/mụn', 'Da khô thiếu ẩm', 'Ngại sản phẩm kích ứng'],
  },
  categoryComparison: `Trong danh mục ${product.category?.name || 'cùng loại'}, sản phẩm cạnh tranh bằng thương hiệu và công dụng rõ ràng.`,
});
