import { prisma } from '../../config/prisma.js';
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

export const analyzeProduct = async (userId, { productId, campaignId }) => {
  const product = await getProduct(productId);
  const chunks = await retrieveContext({
    productId: product.id,
    query: `phân tích sản phẩm ${product.name} ${product.ingredients || ''} ${product.uses || ''}`,
    topK: 6,
  });
  const context = formatContext(chunks);

  const { data, model } = await generateJson({
    system: analyzeSystem,
    user: buildAnalyzeUser({ product, context }),
    mockFactory: () => mockAnalyze(product),
  });

  const saved = await saveResult({
    campaignId,
    productId: product.id,
    type: 'analysis',
    input: { productId: product.id },
    output: { ...data, ragChunks: chunks.map((c) => ({ type: c.chunkType, score: c.score, content: c.content })) },
    modelName: model,
  });

  return { result: data, model, id: saved.id, ragUsed: chunks.length };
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
