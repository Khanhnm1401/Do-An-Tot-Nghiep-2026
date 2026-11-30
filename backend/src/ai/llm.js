import { env } from '../config/env.js';

const extractJson = (text) => {
  const raw = String(text || '').trim();
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : raw;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start >= 0 && end > start) {
    return JSON.parse(candidate.slice(start, end + 1));
  }
  return JSON.parse(candidate);
};

const withTimeout = async (ms, fn) => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fn(ctrl.signal);
  } finally {
    clearTimeout(timer);
  }
};

const mockText = (mockFactory) =>
  typeof mockFactory === 'function' ? mockFactory() : String(mockFactory || '');

const mockPayload = (mockFactory) =>
  typeof mockFactory === 'function' ? mockFactory() : mockFactory;

const asMock = (model, reason) => ({
  source: 'mock',
  fallback: model !== 'mock-local',
  fallbackReason: reason || null,
  model,
});

const asGemini = (model) => ({
  source: 'gemini',
  fallback: false,
  fallbackReason: null,
  model: model || env.geminiModel,
});

/** Model chính + dự phòng khi 503/404 (quota / quá tải / model ngừng). */
const modelCandidates = () => {
  const primary = env.geminiModel || 'gemini-2.5-flash';
  const extras = [
    'gemini-2.5-flash',
    'gemini-3.5-flash',
    'gemini-3.5-flash-lite',
    'gemini-flash-lite-latest',
  ];
  return [...new Set([primary, ...extras])];
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const callGeminiOnce = async ({ model, prompt, jsonMode, signal }) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.geminiApiKey}`;
  const generationConfig = jsonMode
    ? { temperature: 0.7, responseMimeType: 'application/json' }
    : { temperature: 0.5 };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig,
    }),
    signal,
  });

  const bodyText = await res.text();
  let payload = null;
  try {
    payload = bodyText ? JSON.parse(bodyText) : null;
  } catch {
    payload = null;
  }

  return { ok: res.ok, status: res.status, bodyText, payload };
};

/**
 * Gọi Gemini thật: retry ngắn khi 503, đổi model dự phòng trước khi mock.
 */
const generateWithGemini = async ({ prompt, jsonMode }) => {
  const models = modelCandidates();
  const errors = [];

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const { ok, status, bodyText, payload } = await withTimeout(35_000, (signal) =>
          callGeminiOnce({ model, prompt, jsonMode, signal }),
        );

        if (ok) {
          const text =
            payload?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
          if (!text.trim()) {
            errors.push(`${model}: empty response`);
            break;
          }
          return { text: text.trim(), model, source: 'gemini' };
        }

        const reason = `HTTP ${status}`;
        errors.push(`${model}: ${reason}`);
        console.warn(`Gemini ${model} lỗi ${status}:`, bodyText.slice(0, 220));

        // Quá tải / tạm unavailable → chờ rồi thử lại cùng model, rồi model khác
        if (status === 503 || status === 429) {
          await sleep(800 * (attempt + 1));
          continue;
        }
        // 404 model không còn → sang model khác ngay
        break;
      } catch (e) {
        errors.push(`${model}: ${e.message || 'timeout/error'}`);
        console.warn(`Gemini ${model} exception:`, e.message);
        await sleep(500);
      }
    }
  }

  return {
    error: errors.join(' | ') || 'Gemini unavailable',
  };
};

export const generateText = async ({ system, user, mockFactory }) => {
  if (env.aiMock || !env.geminiApiKey) {
    return { text: mockText(mockFactory), ...asMock('mock-local', 'AI_MOCK hoặc thiếu GEMINI_API_KEY') };
  }

  const prompt = `${system}\n\n${user}`;
  const result = await generateWithGemini({ prompt, jsonMode: false });

  if (result.text) {
    return { text: result.text, ...asGemini(result.model) };
  }

  return {
    text: mockText(mockFactory),
    ...asMock('mock-fallback', result.error || 'Gemini thất bại'),
  };
};

export const generateJson = async ({ system, user, mockFactory }) => {
  if (env.aiMock || !env.geminiApiKey) {
    return {
      data: mockPayload(mockFactory),
      ...asMock('mock-local', 'AI_MOCK hoặc thiếu GEMINI_API_KEY'),
    };
  }

  const prompt = `${system}\n\nYêu cầu: chỉ trả về JSON hợp lệ, không markdown.\n\n${user}`;
  const result = await generateWithGemini({ prompt, jsonMode: true });

  if (result.text) {
    try {
      return { data: extractJson(result.text), ...asGemini(result.model) };
    } catch (e) {
      console.warn('Parse JSON Gemini thất bại, dùng mock:', e.message);
      return {
        data: mockPayload(mockFactory),
        ...asMock('mock-parse-fallback', e.message || 'parse JSON thất bại'),
      };
    }
  }

  return {
    data: mockPayload(mockFactory),
    ...asMock('mock-fallback', result.error || 'Gemini thất bại'),
  };
};
