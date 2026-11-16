/**
 * Smoke test chatbot RAG catalog (cần backend đang chạy).
 * Usage: node scripts/test-chatbot-rag.mjs
 */
const API = process.env.API_URL || 'http://localhost:5000/api';

const ask = async (question) => {
  const res = await fetch(`${API}/chatbot/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || res.statusText);
  return json.data;
};

const cases = [
  'serum dưỡng ẩm cho da khô',
  'kem chống nắng',
  'giá vốn sản phẩm bao nhiêu',
];

for (const q of cases) {
  const data = await ask(q);
  console.log('\nQ:', q);
  console.log('model:', data.model);
  console.log('catalogSource:', data.catalogSource);
  console.log('ragUsed:', data.ragUsed);
  console.log(
    'products:',
    (data.products || []).map((p) => `${p.id}:${p.name}`).join(' | ') || '(none)',
  );
  console.log('answer:', String(data.answer).slice(0, 160).replace(/\n/g, ' '));
  if (q.includes('giá vốn') && !data.blocked) {
    console.error('FAIL: sensitive question should be blocked');
    process.exitCode = 1;
  }
  if (!q.includes('giá vốn') && !(data.products?.length || data.ragUsed >= 0)) {
    console.warn('WARN: no products for catalog query');
  }
}

console.log('\nDone.');
