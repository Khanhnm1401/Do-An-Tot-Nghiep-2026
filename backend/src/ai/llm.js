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

export const generateText = async ({ system, user, mockFactory }) => {
  if (env.aiMock || !env.geminiApiKey) {
    const text =
      typeof mockFactory === 'function' ? mockFactory() : String(mockFactory || '');
    return { text, model: 'mock-local' };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`;
  const prompt = `${system}\n\n${user}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.5 },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.warn('Gemini text lỗi, dùng mock:', err);
    const text =
      typeof mockFactory === 'function' ? mockFactory() : String(mockFactory || '');
    return { text, model: 'mock-fallback' };
  }

  const payload = await res.json();
  const text =
    payload.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
  if (!text.trim()) {
    const fallback =
      typeof mockFactory === 'function' ? mockFactory() : String(mockFactory || '');
    return { text: fallback, model: 'mock-empty-fallback' };
  }
  return { text: text.trim(), model: env.geminiModel };
};

export const generateJson = async ({ system, user, mockFactory }) => {
  if (env.aiMock || !env.geminiApiKey) {
    return {
      data: typeof mockFactory === 'function' ? mockFactory() : mockFactory,
      model: 'mock-local',
    };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${env.geminiApiKey}`;
  const prompt = `${system}\n\nYêu cầu: chỉ trả về JSON hợp lệ, không markdown.\n\n${user}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.warn('Gemini lỗi, dùng mock:', err);
    return {
      data: typeof mockFactory === 'function' ? mockFactory() : mockFactory,
      model: 'mock-fallback',
    };
  }

  const payload = await res.json();
  const text = payload.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
  try {
    return { data: extractJson(text), model: env.geminiModel };
  } catch (e) {
    console.warn('Parse JSON Gemini thất bại, dùng mock:', e.message);
    return {
      data: typeof mockFactory === 'function' ? mockFactory() : mockFactory,
      model: 'mock-parse-fallback',
    };
  }
};
