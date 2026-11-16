import { prisma } from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { generateJson } from '../../ai/llm.js';
import { formatContext, reindexAll, reindexProduct, retrieveContext } from '../../ai/rag.js';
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

  const { data, model } = await generateJson({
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
    id: saved.id,
    ragUsed: chunks.length,
    useRag: useRag !== false,
    groundedness: grounded,
  };
};

/**
 * So sánh phân tích CÓ RAG vs KHÔNG RAG trên N sản phẩm (phụ lục đồ án).
 * body: { limit?: 10-20, productIds?: number[], reindex?: boolean }
 */
export const compareRag = async (userId, payload = {}) => {
  const limit = Math.min(20, Math.max(5, Number(payload.limit) || 15));
  let products;

  if (Array.isArray(payload.productIds) && payload.productIds.length) {
    products = await prisma.product.findMany({
      where: {
        id: { in: payload.productIds.map(Number) },
        isDeleted: false,
      },
      include: { brand: true, category: true },
      take: limit,
    });
  } else {
    products = await prisma.product.findMany({
      where: { isDeleted: false, isActive: true },
      include: { brand: true, category: true },
      orderBy: [{ soldCount: 'desc' }, { reviewCount: 'desc' }],
      take: limit,
    });
  }

  if (payload.reindex !== false) {
    for (const p of products) {
      await reindexProduct(p.id);
    }
  }

  const rows = [];
  for (const p of products) {
    const withRag = await analyzeProduct(userId, {
      productId: p.id,
      useRag: true,
    });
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
  }

  const avg = (key) =>
    rows.length
      ? Math.round(
          rows.reduce((s, r) => s + (r[key]?.groundedness || 0), 0) / rows.length,
        )
      : 0;

  const summary = {
    productCount: rows.length,
    avgGroundednessWithRag: avg('withRag'),
    avgGroundednessWithoutRag: avg('withoutRag'),
    ragWins: rows.filter((r) => r.winner === 'with_rag').length,
    modelHint: rows[0]?.withRag?.model || null,
  };

  return { summary, rows };
};

export const getAiStatus = async () => {
  const usingMock = Boolean(env.aiMock || !env.geminiApiKey);
  return {
    mode: usingMock ? 'mock' : 'gemini',
    model: usingMock ? 'mock-local' : env.geminiModel,
    geminiConfigured: Boolean(env.geminiApiKey),
    aiMockFlag: env.aiMock,
    hint: usingMock
      ? 'Đang mock. Điền GEMINI_API_KEY và đặt AI_MOCK=false trong backend/.env rồi restart.'
      : `Đang dùng Gemini (${env.geminiModel}).`,
  };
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

  const { data, model } = await generateJson({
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

  return { result: data, model, id: saved.id, ragUsed: chunks.length };
};

export const marketingPlan = async (userId, payload) => {
  const product = await getProduct(payload.productId);
  const chunks = await retrieveContext({
    productId: product.id,
    query: `kế hoạch marketing ${payload.goal || ''} ${product.name} ${payload.targetAudience || ''}`,
    topK: 6,
  });
  const context = formatContext(chunks);

  const { data, model } = await generateJson({
    system: planSystem,
    user: buildPlanUser({
      product,
      goal: payload.goal,
      audience: payload.targetAudience,
      budget: payload.budget,
      startDate: payload.startDate,
      endDate: payload.endDate,
      channels: payload.channels,
      context,
    }),
    mockFactory: () =>
      mockPlan({
        product,
        goal: payload.goal,
        audience: payload.targetAudience,
        budget: payload.budget,
        startDate: payload.startDate,
        endDate: payload.endDate,
        channels: payload.channels,
      }),
  });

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
    output: data,
    modelName: model,
  });

  return {
    result: data,
    model,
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
  if (payload.id) {
    return prisma.marketingContent.update({
      where: { id: Number(payload.id) },
      data: {
        title: payload.title,
        body: payload.body,
        hashtags: Array.isArray(payload.hashtags)
          ? payload.hashtags.join(' ')
          : payload.hashtags,
        channel: payload.channel,
        status: payload.status || 'draft',
        scheduledDate: payload.scheduledDate ? new Date(payload.scheduledDate) : null,
        campaignId: payload.campaignId ? Number(payload.campaignId) : undefined,
      },
    });
  }
  return prisma.marketingContent.create({
    data: {
      campaignId: payload.campaignId ? Number(payload.campaignId) : null,
      channel: payload.channel || 'facebook',
      title: payload.title || null,
      body: payload.body || '',
      hashtags: Array.isArray(payload.hashtags)
        ? payload.hashtags.join(' ')
        : payload.hashtags || null,
      status: payload.status || 'draft',
      scheduledDate: payload.scheduledDate ? new Date(payload.scheduledDate) : null,
    },
  });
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
