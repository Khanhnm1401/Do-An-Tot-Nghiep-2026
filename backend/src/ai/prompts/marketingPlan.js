export const planSystem = `Bạn là planner marketing digital cho shop mỹ phẩm Việt Nam.
Lập kế hoạch thực tế, có số liệu ước tính. Bám context sản phẩm. Trả JSON.`;

export const buildPlanUser = ({ product, goal, audience, budget, startDate, endDate, channels, context }) => `
Sản phẩm: ${product.name}
Giá: ${product.price}
Mục tiêu: ${goal}
Khách hàng: ${audience || ''}
Ngân sách: ${budget || 0} VND
Thời gian: ${startDate || ''} → ${endDate || ''}
Kênh: ${(channels || []).join(', ')}

Context RAG:
${context}

Trả JSON:
{
  "smartGoal": "string",
  "persona": { "name": "string", "description": "string" },
  "channelStrategies": [{ "channel": "string", "strategy": "string" }],
  "budgetAllocation": [{ "channel": "string", "amount": 0, "percent": 0 }],
  "contentCalendar": [{ "date": "YYYY-MM-DD", "channel": "string", "topic": "string" }],
  "kpis": [{ "name": "string", "target": "string" }]
}`;

export const mockPlan = ({ product, goal, audience, budget, startDate, endDate, channels }) => {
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
      topic: i % 2 === 0 ? `Giới thiệu ${product.name}` : `Review / social proof ${product.name}`,
    });
  }

  return {
    smartGoal: `${goal || 'Tăng nhận diện'} cho ${product.name} trong giai đoạn ${startDate || 'tới'}–${endDate || '2 tuần'}, ngân sách ${total.toLocaleString('vi-VN')}đ.`,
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
          ? 'Video ngắn hook 3s, UGC, trend âm thanh'
          : 'Bài viết + retargeting, social proof, CTA inbox/đặt hàng',
    })),
    budgetAllocation: ch.map((c) => ({
      channel: c,
      amount: each,
      percent: Math.round(100 / ch.length),
    })),
    contentCalendar: calendar,
    kpis: [
      { name: 'Reach', target: '50.000+' },
      { name: 'Engagement rate', target: '3-5%' },
      { name: 'CTR', target: '1.5%+' },
      { name: 'Đơn hàng ước tính', target: '30-80 đơn' },
    ],
  };
};
