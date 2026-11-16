const API = process.env.API_URL || 'http://localhost:5000/api';

const login = await fetch(`${API}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'admin@shop.com', password: 'admin123' }),
}).then((r) => r.json());

if (!login.success) {
  console.error('login fail', login);
  process.exit(1);
}

const token = login.data.token;
const headers = {
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
};

const products = await fetch(`${API}/admin/products?limit=1`, { headers }).then(
  (r) => r.json(),
);
const productId = products.data.items[0]?.id;
console.log('productId', productId, products.data.items[0]?.name);

const suggest = await fetch(`${API}/admin/ai-marketing/suggest-assets`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    productId,
    goal: 'Tăng doanh số',
    budget: 5000000,
  }),
}).then((r) => r.json());

if (!suggest.success) {
  console.error('suggest fail', suggest);
  process.exit(1);
}

console.log('model', suggest.data.model);
console.log(
  'vouchers',
  suggest.data.vouchers.map((v) => `${v.code}:${v.type}:${v.value}`),
);
console.log(
  'banners',
  suggest.data.banners.map((b) => `${b.title} -> ${b.link}`),
);

const v = suggest.data.vouchers[0];
const createdV = await fetch(
  `${API}/admin/ai-marketing/suggest-assets/apply-voucher`,
  {
    method: 'POST',
    headers,
    body: JSON.stringify(v),
  },
).then((r) => r.json());
console.log('created voucher', createdV.success, createdV.data?.code);

const b = suggest.data.banners[0];
const createdB = await fetch(
  `${API}/admin/ai-marketing/suggest-assets/apply-banner`,
  {
    method: 'POST',
    headers,
    body: JSON.stringify(b),
  },
).then((r) => r.json());
console.log('created banner', createdB.success, createdB.data?.id);

console.log('OK');
