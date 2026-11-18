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

const asGemini = () => ({
  source: 'gemini',
  fallback: false,
  fallbackReason: null,
  model: env.geminiModel,
});

export const generateText = async ({ system, user, mockFactory }) => {
  if (env.aiMock || !env.geminiApiKey) {
    return { text: mockText(mockFactory), ...asMock('mock-local', 'AI_MOCK hoặc thiếu GEMINI_API_KEY') };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`;
  const prompt = `${system}\n\n${user}`;

  try {
    const res = await withTimeout(25_000, (signal) =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.5 },
        }),
        signal,
      }),
    );

    if (!res.ok) {
      const err = await res.text();
      console.warn('Gemini text lỗi, dùng mock:', err.slice(0, 300));
      return {
        text: mockText(mockFactory),
        ...asMock('mock-fallback', `Gemini HTTP ${res.status}`),
      };
    }

    const payload = await res.json();
    const text =
      payload.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
    if (!text.trim()) {
      return {
        text: mockText(mockFactory),
        ...asMock('mock-empty-fallback', 'Gemini trả về rỗng'),
      };
    }
    return { text: text.trim(), ...asGemini() };
  } catch (e) {
    console.warn('Gemini text timeout/error, dùng mock:', e.message);
    return {
      text: mockText(mockFactory),
      ...asMock('mock-fallback', e.message || 'timeout/error'),
    };
  }
};

export const generateJson = async ({ system, user, mockFactory }) => {
  if (env.aiMock || !env.geminiApiKey) {
    return {
      data: mockPayload(mockFactory),
      ...asMock('mock-local', 'AI_MOCK hoặc thiếu GEMINI_API_KEY'),
    };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`;
  const prompt = `${system}\n\nYêu cầu: chỉ trả về JSON hợp lệ, không markdown.\n\n${user}`;

  try {
    const res = await withTimeout(25_000, (signal) =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: 'application/json',
          },
        }),
        signal,
      }),
    );

    if (!res.ok) {
      const err = await res.text();
      console.warn('Gemini lỗi, dùng mock:', err.slice(0, 300));
      return {
        data: mockPayload(mockFactory),
        ...asMock('mock-fallback', `Gemini HTTP ${res.status}`),
      };
    }

    const payload = await res.json();
    const text =
      payload.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
    try {
      return { data: extractJson(text), ...asGemini() };
    } catch (e) {
      console.warn('Parse JSON Gemini thất bại, dùng mock:', e.message);
      return {
        data: mockPayload(mockFactory),
        ...asMock('mock-parse-fallback', e.message || 'parse JSON thất bại'),
      };
    }
  } catch (e) {
    console.warn('Gemini JSON timeout/error, dùng mock:', e.message);
    return {
      data: mockPayload(mockFactory),
      ...asMock('mock-fallback', e.message || 'timeout/error'),
    };
  }
};
