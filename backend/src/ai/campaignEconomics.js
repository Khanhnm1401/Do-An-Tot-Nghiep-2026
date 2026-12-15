/**
 * Kinh tế chiến dịch ads — góc nhìn performance marketing.
 * Hòa vốn ads ≈ Ngân sách ads / Biên góp 1 SP (giá bán − giá nhập).
 * Tiêu chí thành công: bán > hòa vốn (+buffer) + đảo ngược funnel CTR/CVR → reach tối thiểu.
 */

const round = (n) => Math.round(Number(n) || 0);

export const DEFAULT_FUNNEL = {
  /** CTR quảng cáo ước tính (Facebook/TikTok VN mỹ phẩm) */
  adCtr: 0.012,
  /** Tỷ lệ chuyển đổi từ click → đơn (landing/shop) */
  siteCvr: 0.02,
  /** Hệ số “thành công” so với hòa vốn (≥ 1) */
  successMultiplier: 1.3,
  /** CPM ước tính VND / 1000 impressions */
  avgCpm: 80_000,
  /** Reach / impressions (trùng lặp) */
  reachToImpression: 0.72,
  /** Bài organic: tỷ lệ chuyển đổi thô từ người tiếp cận → đơn (rất thấp) */
  organicConvert: 0.0008,
};

/**
 * @param {object} product — có price, costPrice, name
 * @param {number} budget — ngân sách ads VND
 * @param {object} [overrides]
 */
export function computeCampaignEconomics(product, budget, overrides = {}) {
  const f = { ...DEFAULT_FUNNEL, ...overrides };
  const unitPrice = round(product?.price);
  const unitCost = round(product?.costPrice);
  const adBudget = round(budget);
  const unitMargin = Math.max(0, unitPrice - unitCost);

  const unitsToBreakEven =
    unitMargin > 0 && adBudget > 0 ? Math.ceil(adBudget / unitMargin) : null;
  const revenueAtBreakEven =
    unitsToBreakEven != null ? unitsToBreakEven * unitPrice : null;

  const minUnitsSold =
    unitsToBreakEven != null
      ? Math.ceil(unitsToBreakEven * f.successMultiplier)
      : null;
  const minRevenue = minUnitsSold != null ? minUnitsSold * unitPrice : null;

  // Đảo funnel: đơn → click → impression → reach
  const minClicks =
    minUnitsSold != null && f.siteCvr > 0
      ? Math.ceil(minUnitsSold / f.siteCvr)
      : null;
  const minAdImpressions =
    minClicks != null && f.adCtr > 0 ? Math.ceil(minClicks / f.adCtr) : null;
  const minAdReach =
    minAdImpressions != null
      ? Math.ceil(minAdImpressions * f.reachToImpression)
      : null;

  // Reach “mua được” theo ngân sách (tham chiếu CPM)
  const impressionsFromBudget =
    adBudget > 0 && f.avgCpm > 0
      ? Math.floor((adBudget / f.avgCpm) * 1000)
      : null;
  const reachFromBudget =
    impressionsFromBudget != null
      ? Math.floor(impressionsFromBudget * f.reachToImpression)
      : null;

  // Bài viết / organic: mỗi post cần tiếp cận tối thiểu bao nhiêu người
  // (ước lượng: cần đủ reach để góp phần đạt minUnitsSold nếu organicConvert)
  const contentPosts = 6;
  const minContentReachPerPost =
    minUnitsSold != null && f.organicConvert > 0
      ? Math.ceil(minUnitsSold / f.organicConvert / contentPosts)
      : null;

  const feasible =
    minAdImpressions != null &&
    impressionsFromBudget != null &&
    impressionsFromBudget >= minAdImpressions * 0.5;

  return {
    productName: product?.name || '',
    unitPrice,
    unitCost,
    unitMargin,
    adBudget,
    breakEven: {
      unitsToBreakEven,
      revenueAtBreakEven,
      formula:
        unitMargin > 0
          ? `ceil(Ngân sách ${adBudget.toLocaleString('vi-VN')}đ ÷ Biên góp ${unitMargin.toLocaleString('vi-VN')}đ)`
          : 'Không tính được — giá nhập ≥ giá bán hoặc thiếu ngân sách',
      interpretation:
        unitsToBreakEven != null
          ? `Bán tối thiểu ${unitsToBreakEven} sản phẩm «${product?.name || ''}» thì hòa vốn phần tiền đã bỏ ra chạy ads (${adBudget.toLocaleString('vi-VN')}đ).`
          : 'Cần nhập giá nhập (cost) < giá bán và ngân sách ads > 0.',
    },
    successCriteria: {
      minUnitsSold,
      minRevenue,
      minAdImpressions,
      minAdReach,
      minClicks,
      minContentReachPerPost,
      impressionsAffordable: impressionsFromBudget,
      reachAffordable: reachFromBudget,
      successRule: `Thành công khi bán ≥ ${f.successMultiplier}× điểm hòa vốn (≈ +${Math.round((f.successMultiplier - 1) * 100)}% sau hòa vốn).`,
      interpretation:
        minUnitsSold != null && minAdReach != null
          ? `Chiến dịch coi là thành công khi bán từ ${minUnitsSold} SP trở lên và ads đạt tối thiểu ~${minAdReach.toLocaleString('vi-VN')} người tiếp cận (≈ ${minAdImpressions.toLocaleString('vi-VN')} impressions). Mỗi bài content nên tiếp cận ≥ ${minContentReachPerPost?.toLocaleString('vi-VN') || '—'} người.`
          : 'Chưa đủ dữ liệu để đặt ngưỡng thành công.',
      budgetFeasible: feasible,
      budgetNote: feasible
        ? 'Ngân sách hiện tại đủ khả năng mua impression gần mức tối thiểu (theo CPM giả định).'
        : 'Ngân sách có thể thấp so với reach tối thiểu — cân nhắc tăng budget, tối ưu CVR/CTR, hoặc giảm kỳ vọng.',
    },
    assumptions: {
      adCtrPercent: +(f.adCtr * 100).toFixed(2),
      siteCvrPercent: +(f.siteCvr * 100).toFixed(2),
      successMultiplier: f.successMultiplier,
      avgCpmVnd: f.avgCpm,
      note: 'Giả định ngành mỹ phẩm VN (CTR ~1.2%, CVR site ~2%, CPM ~80.000đ). Admin có thể tinh chỉnh sau khi có số liệu thật.',
    },
  };
}

/** Gộp economics vào output plan (ưu tiên số liệu máy tính, LLM chỉ bổ sung diễn giải nếu có). */
export function mergePlanWithEconomics(planData, product, budget) {
  const economics = computeCampaignEconomics(product, budget);
  const llmBe = planData?.breakEven || {};
  const llmSc = planData?.successCriteria || {};

  return {
    ...planData,
    breakEven: {
      ...economics.breakEven,
      // giữ gợi ý chữ từ LLM nếu có
      expertTip: llmBe.expertTip || llmBe.tip || null,
    },
    successCriteria: {
      ...economics.successCriteria,
      expertTip: llmSc.expertTip || llmSc.tip || null,
    },
    economicsMeta: {
      unitPrice: economics.unitPrice,
      unitCost: economics.unitCost,
      unitMargin: economics.unitMargin,
      adBudget: economics.adBudget,
      assumptions: economics.assumptions,
    },
    kpis: enrichKpis(planData?.kpis, economics),
  };
}

function enrichKpis(existing = [], economics) {
  const be = economics.breakEven;
  const sc = economics.successCriteria;
  const injected = [
    {
      name: 'Điểm hòa vốn (SP)',
      target:
        be.unitsToBreakEven != null
          ? `${be.unitsToBreakEven} sản phẩm`
          : 'Chưa tính được',
    },
    {
      name: 'Đơn tối thiểu để thành công',
      target:
        sc.minUnitsSold != null ? `${sc.minUnitsSold} sản phẩm` : 'Chưa tính được',
    },
    {
      name: 'Reach ads tối thiểu',
      target:
        sc.minAdReach != null
          ? `${sc.minAdReach.toLocaleString('vi-VN')}+ người`
          : 'Chưa tính được',
    },
    {
      name: 'Reach / bài content tối thiểu',
      target:
        sc.minContentReachPerPost != null
          ? `${sc.minContentReachPerPost.toLocaleString('vi-VN')}+ / bài`
          : 'Chưa tính được',
    },
  ];
  const names = new Set(injected.map((k) => k.name));
  const rest = (existing || []).filter((k) => !names.has(k.name));
  return [...injected, ...rest];
}
