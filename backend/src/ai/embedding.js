import { env } from '../config/env.js';

const DIM = 256;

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

export const embedText = async (text) => {
  if (env.aiMock || !env.geminiApiKey) {
    return { vector: localEmbed(text), model: 'local-hash-v1' };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${env.geminiApiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'models/text-embedding-004',
      content: { parts: [{ text: String(text).slice(0, 8000) }] },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.warn('Gemini embedding lỗi, fallback local:', err);
    return { vector: localEmbed(text), model: 'local-hash-v1-fallback' };
  }

  const data = await res.json();
  const values = data.embedding?.values;
  if (!values?.length) {
    return { vector: localEmbed(text), model: 'local-hash-v1-fallback' };
  }
  return { vector: values, model: 'text-embedding-004' };
};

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
