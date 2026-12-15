import { prisma } from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { generateJson } from '../../ai/llm.js';
import {
  formatContext,
  getRagBackendStatus,
  reindexAll,
  reindexProduct,
  retrieveContext,
} from '../../ai/rag.js';
import {
  analyzeSystem,
  buildAnalyzeUser,
  mockAnalyze,
} from '../../ai/prompts/analyzeProduct.js';
import {
  buildContentUser,
  contentSystem,
  mockContent,
} from '../../ai/prompts/generateContent.js';
import {
  buildPlanUser,
  mockPlan,
  planSystem,
} from '../../ai/prompts/marketingPlan.js';
import {
  computeCampaignEconomics,
  mergePlanWithEconomics,
} from '../../ai/campaignEconomics.js';
import {
  buildSuggestAssetsUser,
  mockSuggestAssets,
  suggestAssetsSystem,
} from '../../ai/prompts/suggestAssets.js';
import * as voucherService from '../vouchers/vouchers.service.js';
import * as bannerService from '../banners/banners.service.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';

const getProduct = async (productId) => {
  const product = await prisma.product.findFirst({
    where: { id: Number(productId), isDeleted: false },
    include: { brand: true, category: true, images: true },
  });
  if (!product) throw new ApiError(404, 'Không tìm thấy sản phẩm');
  return product;
};

const saveResult = async ({ campaignId, productId, type, input, output, modelName }) =>
  prisma.aiResult.create({
    data: {
      campaignId: campaignId || null,
      productId,
      type,
      input,
      output,
      modelName,
    },
  });

const groundednessScore = (product, result) => {
  const text = [
    result?.summary,
    ...(result?.strengths || []),
    ...(result?.weaknesses || []),
    result?.usp,
    result?.categoryComparison,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const tokens = [
    product.name,
    product.brand?.name,
    product.category?.name,
    product.ingredients,
    product.uses,
    product.skinType,
  ]
    .filter(Boolean)
    .flatMap((s) =>
      String(s)
        .toLowerCase()
        .split(/[^a-z0-9à-ỹ]+/i)
        .filter((w) => w.length >= 4),
    );

  const unique = [...new Set(tokens)].slice(0, 40);
  if (!unique.length) return 0;
  const hits = unique.filter((t) => text.includes(t)).length;
  return Math.round((hits / unique.length) * 100);
};

export const analyzeProduct = async (
  userId,
  { productId, campaignId, useRag = true },
) => {
  const product = await getProduct(productId);
  let chunks = [];
  let context = '';

  if (useRag !== false) {
    chunks = await retrieveContext({
      productId: product.id,
      query: `phân tích sản phẩm ${product.name} ${product.ingredients || ''} ${product.uses || ''}`,
      topK: 6,
    });
    context = formatContext(chunks);
  }

  const { data, model, source, fallback, fallbackReason } = await generateJson({
    system: analyzeSystem,
    user: buildAnalyzeUser({ product, context }),
    mockFactory: () => mockAnalyze(product, context),
  });

  const grounded = groundednessScore(product, data);

  const saved = await saveResult({
    campaignId,
    productId: product.id,
    type: 'analysis',
    input: { productId: product.id, useRag: useRag !== false },
    output: {
      ...data,
      groundedness: grounded,
      source,
      fallback,
      fallbackReason,
      ragChunks: chunks.map((c) => ({
        type: c.chunkType,
        score: c.score,
        content: c.content,
      })),
    },
    modelName: model,
  });

  return {
    result: data,
    model,
    source,
    fallback: Boolean(fallback),
    fallbackReason: fallbackReason || null,
    id: saved.id,
    ragUsed: chunks.length,
    useRag: useRag !== false,
    groundedness: grounded,
  };
};

/**
 * So sánh phân tích CÓ RAG vs KHÔNG RAG trên N sản phẩm (phụ lục đồ án).
 * body: { limit?: 3-15, productIds?: number[], reindex?: boolean }
 * - Có productIds: dùng đúng danh sách chỉ định (giữ thứ tự, tối đa 15).
 * - Không có: lấy top bán chạy / nhiều review theo limit (mặc định 5).
 */
export const compareRag = async (userId, payload = {}) => {
  const doReindex = payload.reindex === true;
  let products;
  let selectionMode = 'top_sold';

  if (Array.isArray(payload.productIds) && payload.productIds.length) {
    const ids = [
      ...new Set(
        payload.productIds
          .map((id) => Number(id))
          .filter((id) => Number.isInteger(id) && id > 0),
      ),
    ].slice(0, 15);

    if (!ids.length) {
      throw new ApiError(400, 'Danh sách productIds không hợp lệ');
    }

    const found = await prisma.product.findMany({
      where: {
        id: { in: ids },
        isDeleted: false,
      },
      include: { brand: true, category: true },
    });

    const byId = new Map(found.map((p) => [p.id, p]));
    products = ids.map((id) => byId.get(id)).filter(Boolean);

    if (!products.length) {
      throw new ApiError(404, 'Không tìm thấy sản phẩm trong danh sách chỉ định');
    }
    if (products.length < ids.length) {
      const missing = ids.filter((id) => !byId.has(id));
      console.warn('compareRag: bỏ qua SP không tồn tại', missing);
    }
    selectionMode = 'manual';
  } else {
    // Mặc định 5 SP bán chạy nhất, không reindex hàng loạt (tránh quota/timeout). Max 15.
    const limit = Math.min(15, Math.max(3, Number(payload.limit) || 5));
    products = await prisma.product.findMany({
      where: { isDeleted: false, isActive: true },
      include: { brand: true, category: true },
      orderBy: [{ soldCount: 'desc' }, { reviewCount: 'desc' }],
      take: limit,
    });
  }

  if (doReindex) {
    for (const p of products) {
      await reindexProduct(p.id);
    }
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rows = [];
  for (let i = 0; i < products.length; i += 1) {
    const p = products[i];
    const withRag = await analyzeProduct(userId, {
      productId: p.id,
      useRag: true,
    });
    // Nghỉ ngắn giữa 2 lần gọi để giảm 429 quota
    await sleep(400);
    const withoutRag = await analyzeProduct(userId, {
      productId: p.id,
      useRag: false,
    });

    rows.push({
      productId: p.id,
      productName: p.name,
      brand: p.brand?.name || null,
      category: p.category?.name || null,
      withRag: {
        model: withRag.model,
        ragUsed: withRag.ragUsed,
        groundedness: withRag.groundedness,
        summary: withRag.result?.summary,
        strengthsCount: withRag.result?.strengths?.length || 0,
      },
      withoutRag: {
        model: withoutRag.model,
        ragUsed: withoutRag.ragUsed,
        groundedness: withoutRag.groundedness,
        summary: withoutRag.result?.summary,
        strengthsCount: withoutRag.result?.strengths?.length || 0,
      },
      deltaGroundedness:
        (withRag.groundedness || 0) - (withoutRag.groundedness || 0),
      winner:
        (withRag.groundedness || 0) >= (withoutRag.groundedness || 0)
          ? 'with_rag'
          : 'without_rag',
    });

    if (i < products.length - 1) await sleep(600);
  }

  const avg = (key) =>
    rows.length
      ? Math.round(
          rows.reduce((s, r) => s + (r[key]?.groundedness || 0), 0) / rows.length,
        )
      : 0;

  const summary = {
    productCount: rows.length,
    selectionMode,
    productIds: products.map((p) => p.id),
    avgGroundednessWithRag: avg('withRag'),
    avgGroundednessWithoutRag: avg('withoutRag'),
    ragWins: rows.filter((r) => r.winner === 'with_rag').length,
    modelHint: rows[0]?.withRag?.model || null,
  };

  return { summary, rows };
};

export const getAiStatus = async () => {
  const usingMock = Boolean(env.aiMock || !env.geminiApiKey);
  const rag = await getRagBackendStatus();
  return {
    mode: usingMock ? 'mock' : 'gemini',
    model: usingMock ? 'mock-local' : env.geminiModel,
    geminiConfigured: Boolean(env.geminiApiKey),
    aiMockFlag: env.aiMock,
    ragBackend: rag.mode,
    rag: rag.pgvector,
    embeddingDim: rag.embeddingDim,
    canRuntimeFallback: !usingMock,
    hint: usingMock
      ? 'Đang mock. Điền GEMINI_API_KEY và đặt AI_MOCK=false trong backend/.env rồi restart.'
      : `Cấu hình Gemini (${env.geminiModel}). Nếu API lỗi/quota/503, từng request có thể fallback mock — xem badge trên kết quả. RAG: ${rag.mode}.`,
  };
};

/**
 * Gợi ý voucher + banner từ kế hoạch AI / chiến dịch đã lưu.
 * body: { productId, campaignId?, plan?, goal?, audience?, budget? }
 */
export const suggestAssets = async (userId, payload = {}) => {
  const product = await getProduct(payload.productId);
  let plan = payload.plan || null;
  let goal = payload.goal;
  let audience = payload.targetAudience || payload.audience;
  let budget = payload.budget;

  if (payload.campaignId) {
    const campaign = await prisma.marketingCampaign.findUnique({
      where: { id: Number(payload.campaignId) },
      include: {
        results: {
          where: { type: 'plan' },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
    if (!campaign) throw new ApiError(404, 'Không tìm thấy chiến dịch');
    goal = goal || campaign.goal;
    audience = audience || campaign.targetAudience;
    budget = budget ?? (campaign.budget != null ? Number(campaign.budget) : null);
    plan = plan || campaign.results[0]?.output || null;
  }

  const { data, model, source, fallback, fallbackReason } = await generateJson({
    system: suggestAssetsSystem,
    user: buildSuggestAssetsUser({
      product,
      plan,
      goal,
      audience,
      budget,
    }),
    mockFactory: () =>
      mockSuggestAssets({ product, plan, goal, budget }),
  });

  // Chuẩn hoá voucher codes
  const vouchers = (data.vouchers || []).map((v) => ({
    ...v,
    code: String(v.code || '')
      .toUpperCase()
      .replace(/\s+/g, '')
      .slice(0, 24),
    type: v.type === 'fixed' ? 'fixed' : 'percent',
    value: Number(v.value) || 0,
    maxDiscount: v.maxDiscount != null ? Number(v.maxDiscount) : null,
    minOrder: Number(v.minOrder) || 0,
    usageLimit: v.usageLimit != null ? Number(v.usageLimit) : null,
    daysValid: Number(v.daysValid) || 14,
  }));

  const banners = (data.banners || []).map((b, i) => ({
    ...b,
    link: b.link || `/product/${product.slug}`,
    imageUrl:
      b.imageUrl ||
      `https://placehold.co/1200x400/E8C7B8/8B6358?text=${encodeURIComponent(product.name.slice(0, 20))}`,
    sortOrder: b.sortOrder != null ? Number(b.sortOrder) : i,
  }));

  await saveResult({
    campaignId: payload.campaignId ? Number(payload.campaignId) : null,
    productId: product.id,
    type: 'content',
    input: { kind: 'suggest_assets', ...payload },
    output: { vouchers, banners, notes: data.notes },
    modelName: model,
  });

  return {
    model,
    source,
    fallback: Boolean(fallback),
    fallbackReason: fallbackReason || null,
    product: { id: product.id, name: product.name, slug: product.slug, price: Number(product.price) },
    vouchers,
    banners,
    notes: data.notes || null,
  };
};

/** Tạo voucher thật từ 1 gợi ý AI */
export const applySuggestedVoucher = async (suggestion) => {
  if (!suggestion?.code) throw new ApiError(400, 'Thiếu mã voucher gợi ý');
  const days = Number(suggestion.daysValid) || 14;
  const startAt = new Date();
  const endAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  // Nếu trùng mã → thêm hậu tố thời gian
  let code = String(suggestion.code).toUpperCase().replace(/\s+/g, '');
  const exists = await prisma.voucher.findUnique({ where: { code } });
  if (exists) code = `${code}${Date.now().toString().slice(-4)}`;

  return voucherService.create({
    code,
    type: suggestion.type === 'fixed' ? 'fixed' : 'percent',
    value: Number(suggestion.value),
    maxDiscount: suggestion.maxDiscount,
    minOrder: suggestion.minOrder,
    usageLimit: suggestion.usageLimit,
    startAt: startAt.toISOString(),
    endAt: endAt.toISOString(),
    isActive: true,
  });
};

/** Tạo banner thật từ 1 gợi ý AI */
export const applySuggestedBanner = async (suggestion) => {
  if (!suggestion?.imageUrl) throw new ApiError(400, 'Thiếu imageUrl banner');
  return bannerService.create({
    imageUrl: suggestion.imageUrl,
    link: suggestion.link || null,
    sortOrder: suggestion.sortOrder ?? 0,
    isActive: true,
  });
};

export const generateContent = async (userId, payload) => {
  const product = await getProduct(payload.productId);
  const channel = payload.channel || 'facebook';
  const chunks = await retrieveContext({
    productId: product.id,
    query: `nội dung quảng cáo ${channel} ${product.name} ${payload.audience || ''}`,
    topK: 5,
  });
  const context = formatContext(chunks);

  const { data, model, source, fallback, fallbackReason } = await generateJson({
    system: contentSystem,
    user: buildContentUser({
      product,
      channel,
      tone: payload.tone,
      audience: payload.audience,
      context,
    }),
    mockFactory: () =>
      mockContent({ product, channel, tone: payload.tone }),
  });

  const saved = await saveResult({
    campaignId: payload.campaignId,
    productId: product.id,
    type: 'content',
    input: payload,
    output: data,
    modelName: model,
  });

  return {
    result: data,
    model,
    source,
    fallback: Boolean(fallback),
    fallbackReason: fallbackReason || null,
    id: saved.id,
    ragUsed: chunks.length,
  };
};

export const marketingPlan = async (userId, payload) => {
  const product = await getProduct(payload.productId);
  const chunks = await retrieveContext({
    productId: product.id,
    query: `kế hoạch marketing ${payload.goal || ''} ${product.name} ${payload.targetAudience || ''}`,
    topK: 6,
  });
  const context = formatContext(chunks);

  const productNums = {
    ...product,
    price: Number(product.price),
    costPrice: Number(product.costPrice || 0),
  };
  const economicsHint = computeCampaignEconomics(productNums, payload.budget);

  const { data, model, source, fallback, fallbackReason } = await generateJson({
    system: planSystem,
    user: buildPlanUser({
      product: productNums,
      goal: payload.goal,
      audience: payload.targetAudience,
      budget: payload.budget,
      startDate: payload.startDate,
      endDate: payload.endDate,
      channels: payload.channels,
      context,
      economicsHint: {
        breakEven: economicsHint.breakEven,
        successCriteria: {
          minUnitsSold: economicsHint.successCriteria.minUnitsSold,
          minAdReach: economicsHint.successCriteria.minAdReach,
          minAdImpressions: economicsHint.successCriteria.minAdImpressions,
          minContentReachPerPost:
            economicsHint.successCriteria.minContentReachPerPost,
          interpretation: economicsHint.successCriteria.interpretation,
        },
        assumptions: economicsHint.assumptions,
      },
    }),
    mockFactory: () =>
      mockPlan({
        product: productNums,
        goal: payload.goal,
        audience: payload.targetAudience,
        budget: payload.budget,
        startDate: payload.startDate,
        endDate: payload.endDate,
        channels: payload.channels,
      }),
  });

  // Luôn gắn số liệu hòa vốn / thành công từ máy tính (không phụ thuộc LLM tính toán)
  const merged = mergePlanWithEconomics(data || {}, productNums, payload.budget);

  let campaign = null;
  if (payload.saveCampaign !== false) {
    campaign = await prisma.marketingCampaign.create({
      data: {
        productId: product.id,
        userId,
        name: payload.name || `Chiến dịch ${product.name}`,
        goal: payload.goal || 'Tăng doanh số',
        targetAudience: payload.targetAudience || null,
        budget: payload.budget ? Number(payload.budget) : null,
        startDate: payload.startDate ? new Date(payload.startDate) : null,
        endDate: payload.endDate ? new Date(payload.endDate) : null,
        channels: payload.channels || ['facebook', 'tiktok'],
        status: 'planned',
      },
    });
  }

  const saved = await saveResult({
    campaignId: campaign?.id,
    productId: product.id,
    type: 'plan',
    input: payload,
    output: merged,
    modelName: model,
  });

  return {
    result: merged,
    model,
    source,
    fallback: Boolean(fallback),
    fallbackReason: fallbackReason || null,
    id: saved.id,
    campaignId: campaign?.id || null,
    ragUsed: chunks.length,
  };
};

export const listCampaigns = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const [total, items] = await Promise.all([
    prisma.marketingCampaign.count(),
    prisma.marketingCampaign.findMany({
      include: {
        product: { select: { id: true, name: true, slug: true } },
        _count: { select: { results: true, contents: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);
  return {
    items: items.map((c) => ({ ...c, budget: c.budget != null ? Number(c.budget) : null })),
    meta: paginationMeta(total, page, limit),
  };
};

export const getCampaign = async (id) => {
  const campaign = await prisma.marketingCampaign.findUnique({
    where: { id: Number(id) },
    include: {
      product: true,
      results: { orderBy: { createdAt: 'desc' } },
      contents: { orderBy: { updatedAt: 'desc' } },
    },
  });
  if (!campaign) throw new ApiError(404, 'Không tìm thấy chiến dịch');
  return {
    ...campaign,
    budget: campaign.budget != null ? Number(campaign.budget) : null,
  };
};

export const saveContent = async (payload) => {
  const channel =
    payload.channel === 'tiktok' || payload.channel === 'facebook'
      ? payload.channel
      : 'facebook';
  const hashtags = Array.isArray(payload.hashtags)
    ? payload.hashtags.join(' ')
    : payload.hashtags || null;

  if (payload.id) {
    return prisma.marketingContent.update({
      where: { id: Number(payload.id) },
      data: {
        title: payload.title,
        body: payload.body,
        hashtags,
        channel,
        status: payload.status || 'draft',
        scheduledDate: payload.scheduledDate ? new Date(payload.scheduledDate) : null,
        campaignId: payload.campaignId ? Number(payload.campaignId) : undefined,
      },
    });
  }
  return prisma.marketingContent.create({
    data: {
      campaignId: payload.campaignId ? Number(payload.campaignId) : null,
      channel,
      title: payload.title || null,
      body: payload.body || '',
      hashtags,
      status: payload.status || 'draft',
      scheduledDate: payload.scheduledDate ? new Date(payload.scheduledDate) : null,
    },
  });
};

export const listContents = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);
  const where = {};
  if (query.campaignId) where.campaignId = Number(query.campaignId);
  if (query.status) where.status = query.status;
  if (query.channel) where.channel = query.channel;

  const [total, items] = await Promise.all([
    prisma.marketingContent.count({ where }),
    prisma.marketingContent.findMany({
      where,
      include: {
        campaign: { select: { id: true, name: true } },
      },
      orderBy: { updatedAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);
  return { items, meta: paginationMeta(total, page, limit) };
};

export const history = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const where = {};
  if (query.type) where.type = query.type;
  if (query.productId) where.productId = Number(query.productId);

  const [total, items] = await Promise.all([
    prisma.aiResult.count({ where }),
    prisma.aiResult.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);
  return { items, meta: paginationMeta(total, page, limit) };
};

export const stats = async () => {
  const [campaigns, contents, analyses, plans, contentsAi] = await Promise.all([
    prisma.marketingCampaign.count(),
    prisma.marketingContent.count(),
    prisma.aiResult.count({ where: { type: 'analysis' } }),
    prisma.aiResult.count({ where: { type: 'plan' } }),
    prisma.aiResult.count({ where: { type: 'content' } }),
  ]);
  return { campaigns, contents, analyses, plans, contentGenerations: contentsAi };
};

export const reindex = async (productId) => {
  if (productId) return reindexProduct(Number(productId));
  return reindexAll();
};
