import { env } from '../config/env.js';

/** Cột pgvector cố định 768 — khớp outputDimensionality khi gọi Gemini. */
export const EMBEDDING_DIM = 768;

const DIM = EMBEDDING_DIM;

/** Model embedding Gemini (text-embedding-004 đã deprecate trên AI Studio). */
const embeddingModel = () =>
  process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001';

/** Chuẩn hóa độ dài vector về EMBEDDING_DIM (pad 0 / cắt). */
export const normalizeEmbeddingDim = (values = []) => {
  const out = new Array(DIM).fill(0);
  const n = Math.min(DIM, values.length);
  for (let i = 0; i < n; i++) {
    const v = Number(values[i]);
    out[i] = Number.isFinite(v) ? v : 0;
  }
  return out;
};

/** Literal an toàn cho PostgreSQL vector: '[0.1,0.2,...]' */
export const toPgVectorLiteral = (values = []) => {
  const vec = normalizeEmbeddingDim(values);
  if (!vec.every((v) => Number.isFinite(v))) return null;
  return `[${vec.join(',')}]`;
};

/** Embedding giả định (hash token) – dùng khi không có Gemini API key */
export const localEmbed = (text = '') => {
  const vec = new Array(DIM).fill(0);
  const tokens = String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]+/i)
    .filter(Boolean);

  for (const token of tokens) {
    let h = 2166136261;
    for (let i = 0; i < token.length; i++) {
      h ^= token.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const idx = Math.abs(h) % DIM;
    vec[idx] += 1;
  }

  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const embedText = async (text) => {
  if (env.aiMock || !env.geminiApiKey) {
    return { vector: localEmbed(text), model: 'local-hash-v1', dim: DIM };
  }

  const model = embeddingModel();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent?key=${env.geminiApiKey}`;
  const body = JSON.stringify({
    model: `models/${model}`,
    content: { parts: [{ text: String(text).slice(0, 8000) }] },
    outputDimensionality: DIM,
    taskType: 'RETRIEVAL_DOCUMENT',
  });

  let lastErr = '';
  for (let attempt = 0; attempt < 4; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15_000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: ctrl.signal,
      });

      if (res.ok) {
        const data = await res.json();
        const values = data.embedding?.values;
        if (!values?.length) break;
        return {
          vector: normalizeEmbeddingDim(values),
          model,
          dim: DIM,
        };
      }

      lastErr = await res.text();
      if (res.status === 429 || res.status >= 500) {
        await sleep(400 * 2 ** attempt);
        continue;
      }
      break;
    } catch (e) {
      lastErr = e?.message || 'fetch error';
      await sleep(400 * 2 ** attempt);
    } finally {
      clearTimeout(timer);
    }
  }

  console.warn('Gemini embedding lỗi, fallback local:', lastErr.slice(0, 300));
  return { vector: localEmbed(text), model: 'local-hash-v1-fallback', dim: DIM };
};
//độ tương đồng góc
export const cosineSimilarity = (a = [], b = []) => {
  const n = Math.min(a.length, b.length);
  if (!n) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom ? dot / denom : 0;
};
