export const planSystem = `Bạn là planner digital marketing / performance lão luyện cho shop mỹ phẩm Việt Nam (Facebook Ads + TikTok Ads + content organic).
Ưu tiên số liệu thực tế, funnel, hòa vốn ads và ngưỡng thành công chiến dịch. Bám context sản phẩm (RAG). Trả đúng JSON.`;

export const buildPlanUser = ({
  product,
  goal,
  audience,
  budget,
  startDate,
  endDate,
  channels,
  context,
  economicsHint,
}) => `
Sản phẩm: ${product.name}
Giá bán: ${product.price} VND
Giá nhập (vốn): ${product.costPrice ?? 0} VND
Biên góp 1 SP (bán − nhập): ${Number(product.price || 0) - Number(product.costPrice || 0)} VND
Mục tiêu: ${goal}
Khách hàng: ${audience || ''}
Ngân sách ads: ${budget || 0} VND
Thời gian: ${startDate || ''} → ${endDate || ''}
Kênh: ${(channels || []).join(', ')}

Số liệu hòa vốn / thành công (máy tính sẵn — bạn diễn giải thêm, không bịa ngược công thức):
${JSON.stringify(economicsHint || {}, null, 2)}

Context RAG:
${context}

Trả JSON:
{
  "smartGoal": "string — SMART, có số",
  "persona": { "name": "string", "description": "string" },
  "channelStrategies": [{ "channel": "string", "strategy": "string" }],
  "budgetAllocation": [{ "channel": "string", "amount": 0, "percent": 0 }],
  "contentCalendar": [{ "date": "YYYY-MM-DD", "channel": "string", "topic": "string" }],
  "kpis": [{ "name": "string", "target": "string" }],
  "breakEven": {
    "expertTip": "string — giải thích hòa vốn cho admin không chuyên (1-2 câu)"
  },
  "successCriteria": {
    "expertTip": "string — khi nào coi chiến dịch thành công: đơn + reach bài/ads (1-3 câu)"
  },
  "riskNotes": ["string — rủi ro / giả định funnel"]
}`;

export const mockPlan = ({
  product,
  goal,
  audience,
  budget,
  startDate,
  endDate,
  channels,
}) => {
  const total = Number(budget) || 5000000;
  const ch = channels?.length ? channels : ['facebook', 'tiktok'];
  const each = Math.floor(total / ch.length);
  const start = startDate ? new Date(startDate) : new Date();
  const calendar = [];
  for (let i = 0; i < Math.min(7, ch.length * 3); i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    calendar.push({
      date: d.toISOString().slice(0, 10),
      channel: ch[i % ch.length],
      topic:
        i % 2 === 0
          ? `Giới thiệu ${product.name}`
          : `Review / social proof ${product.name}`,
    });
  }

  const margin = Math.max(0, Number(product.price || 0) - Number(product.costPrice || 0));

  return {
    smartGoal: `${goal || 'Tăng doanh số'} cho ${product.name} trong ${startDate || 'tới'}–${endDate || '2 tuần'}, ngân sách ${total.toLocaleString('vi-VN')}đ; ưu tiên đạt hòa vốn ads rồi scale.`,
    persona: {
      name: 'Minh Anh',
      description:
        audience ||
        'Nữ 20-30 tuổi quan tâm skincare, hay xem TikTok/Facebook, sẵn sàng chi 200-600k/sản phẩm.',
    },
    channelStrategies: ch.map((c) => ({
      channel: c,
      strategy:
        c === 'tiktok'
          ? 'Video ngắn hook 3s, UGC, trend âm thanh, CTA giỏ hàng'
          : 'Prospecting + retargeting, social proof, CTA inbox/đặt hàng',
    })),
    budgetAllocation: ch.map((c) => ({
      channel: c,
      amount: each,
      percent: Math.round(100 / ch.length),
    })),
    contentCalendar: calendar,
    kpis: [
      { name: 'CTR ads', target: '≥ 1.2%' },
      { name: 'CVR landing', target: '≥ 2%' },
      { name: 'ROAS tham chiếu', target: '≥ 1 sau hòa vốn' },
    ],
    breakEven: {
      expertTip:
        margin > 0
          ? `Mỗi đơn lời khoảng ${margin.toLocaleString('vi-VN')}đ (giá bán − giá nhập). Chia ngân sách ads cho số này ra số SP cần bán để hòa vốn tiền quảng cáo.`
          : 'Cần cập nhật giá nhập < giá bán trên sản phẩm để tính hòa vốn chính xác.',
    },
    successCriteria: {
      expertTip:
        'Thành công = bán vượt hòa vốn (~+30%) VÀ ads/content đạt đủ reach tối thiểu theo funnel CTR/CVR giả định ngành. Nếu reach thấp mà đơn vẫn đạt → creative/offer tốt; nếu reach đủ mà đơn thấp → tối ưu trang/SP.',
    },
    riskNotes: [
      'CTR/CVR giả định ngành — điều chỉnh sau khi có số liệu Ads Manager thật.',
      'Chưa tính phí ship/voucher vào biên góp — nếu KM mạnh, hòa vốn sẽ cao hơn.',
    ],
  };
};
