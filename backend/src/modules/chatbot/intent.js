/**
 * Trích xuất ý định tư vấn từ câu hỏi khách (rule-based, tiếng Việt).
 * Dùng để lọc DB cứng (giá / loại da / danh mục) trước khi RAG + LLM.
 */

const CATEGORY_HINTS = [
  {
    key: 'sunscreen',
    labels: ['kem chống nắng', 'chong nang', 'chống nắng', 'spf', 'sunscreen', 'uv'],
    keywords: ['chống nắng', 'spf', 'uv', 'sunscreen'],
  },
  {
    key: 'serum',
    labels: ['serum', 'tinh chất'],
    keywords: ['serum', 'tinh chất'],
  },
  {
    key: 'cleanser',
    labels: ['sữa rửa mặt', 'sua rua mat', 'rửa mặt', 'cleanser', 'làm sạch'],
    keywords: ['rửa mặt', 'cleanser', 'làm sạch'],
  },
  {
    key: 'moisturizer',
    labels: ['kem dưỡng', 'dưỡng ẩm', 'moisturizer', 'kem duong'],
    keywords: ['dưỡng ẩm', 'kem dưỡng', 'moisturizer'],
  },
  {
    key: 'toner',
    labels: ['toner', 'nước cân bằng', 'toner'],
    keywords: ['toner', 'cân bằng'],
  },
  {
    key: 'mask',
    labels: ['mặt nạ', 'mat na', 'mask'],
    keywords: ['mặt nạ', 'mask'],
  },
  {
    key: 'exfoliant',
    labels: ['tẩy da chết', 'aha', 'bha', 'exfoliant', 'peel'],
    keywords: ['tẩy da chết', 'aha', 'bha', 'peel'],
  },
];

const SKIN_HINTS = [
  { key: 'da dầu', patterns: [/da\s*dầu/, /da\s*dau/, /oily/i] },
  { key: 'da khô', patterns: [/da\s*khô/, /da\s*kho/, /dry\s*skin/i] },
  { key: 'da hỗn hợp', patterns: [/da\s*hỗn\s*hợp/, /da\s*hon\s*hop/, /combination/i] },
  { key: 'da nhạy cảm', patterns: [/nhạy\s*cảm/, /nhay\s*cam/, /sensitive/i] },
  { key: 'da mụn', patterns: [/da\s*mụn/, /da\s*mun/, /acne/i] },
];

const CONCERN_HINTS = [
  { key: 'mụn', patterns: [/mụn/, /mun\b/, /thâm\s*mụn/, /acne/i] },
  { key: 'dưỡng ẩm', patterns: [/dưỡng\s*ẩm/, /duong\s*am/, /cấp\s*ẩm/, /hydrate/i] },
  { key: 'sáng da', patterns: [/sáng\s*da/, /sang\s*da/, /dưỡng\s*trắng/, /brighten/i] },
  { key: 'chống lão hóa', patterns: [/lão\s*hóa/, /lao\s*hoa/, /anti[-\s]?aging/i, /retinol/i] },
  { key: 'se khít lỗ chân lông', patterns: [/lỗ\s*chân\s*lông/, /lo\s*chan\s*long/, /pore/i] },
];

/** Parse số tiền kiểu 400k, 1.2tr, 500.000, 1.500.000đ, dưới 400 nghìn */
export const parseMoneyAmount = (raw, fallbackUnit = '') => {
  const s = String(raw || '')
    .toLowerCase()
    .trim();
  const m = s.match(
    /(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)\s*(k|nghìn|ngàn|ngan|đồng|dong|vnd|đ|tr|triệu|trieu)?/i,
  );
  if (!m) return null;

  let numStr = m[1];
  // Chuẩn hóa phân tách hàng nghìn (500.000 / 1.500.000 / 500,000) vs thập phân (1.2tr / 1,5tr)
  if (/^\d{1,3}(?:[.,]\d{3})+$/.test(numStr)) {
    numStr = numStr.replace(/[.,]/g, '');
  } else {
    numStr = numStr.replace(/,/g, '.');
  }

  let n = Number(numStr);
  if (!Number.isFinite(n)) return null;
  const unit = (m[2] || fallbackUnit || '').toLowerCase();
  if (unit === 'k' || unit === 'nghìn' || unit === 'ngàn' || unit === 'ngan') n *= 1000;
  else if (unit === 'tr' || unit === 'triệu' || unit === 'trieu') n *= 1_000_000;
  else if (!unit) {
    // "400" trong ngữ cảnh ngân sách thường là 400k; "400000" giữ nguyên
    if (n > 0 && n < 1000) n *= 1000;
  }
  return Math.round(n);
};

const MONEY_UNIT_PATTERN = '(?:k|nghìn|ngàn|ngan|tr|triệu|trieu|đồng|dong|vnd|đ)';
const NON_MONEY_SUFFIX =
  '(?:%|ml|g\\b|mg|tuổi|tuoi|ngày|ngay|tháng|thang|năm|nam|phút|phut|giờ|gio|days?|sp\\b|sản\\s*phẩm|san\\s*pham|bước|buoc)';
const extractMoneyUnit = (str = '') => {
  const m = String(str).toLowerCase().match(new RegExp(`${MONEY_UNIT_PATTERN}$`, 'i'));
  return m ? m[0] : '';
};

export const parseIntent = (question = '') => {
  const q = String(question).toLowerCase().normalize('NFC');
  const intent = {
    raw: question,
    maxPrice: null,
    minPrice: null,
    skinTypes: [],
    concerns: [],
    categories: [],
    keywords: [],
    budgetOnly: false,
    wantCheap: false,
    wantBestseller: false,
    wantOnSale: false,
    inStockOnly: true, // mặc định chỉ gợi ý còn hàng
    clearSession: false,
  };

  // Khoảng giá: 200-300k / 1-2tr / từ 200k đến 400k (bắt buộc có đơn vị tiền hoặc ngữ cảnh giá, loại trừ "18-35 tuổi")
  const rangeWithUnit = new RegExp(
    `(?:từ|tu|tầm|tam|khoảng|khoang|giá|gia)?\\s*(\\d+(?:[.,]\\d+)?\\s*${MONEY_UNIT_PATTERN}?)\\s*(?:-|–|đến|toi|tới|den)\\s*(\\d+(?:[.,]\\d+)?\\s*${MONEY_UNIT_PATTERN})(?!\\s*${NON_MONEY_SUFFIX})`,
    'i',
  ).exec(q);
  const rangeWithPrefix = new RegExp(
    `(?:giá|gia|ngân\\s*sách|ngan\\s*sach|tầm\\s*giá|tam\\s*gia|tầm|tam)\\s*(?:từ|tu)?\\s*(\\d+(?:[.,]\\d+)?)\\s*(?:-|–|đến|toi|tới|den)\\s*(\\d+(?:[.,]\\d+)?)(?!\\s*${NON_MONEY_SUFFIX})`,
    'i',
  ).exec(q);
  const range = rangeWithUnit || rangeWithPrefix;
  if (range) {
    const rightUnit = extractMoneyUnit(range[2]);
    const leftUnit = extractMoneyUnit(range[1]) || rightUnit;
    intent.minPrice = parseMoneyAmount(range[1], leftUnit);
    intent.maxPrice = parseMoneyAmount(range[2], rightUnit);
  } else {
    // Bắt buộc có từ khóa ngân sách/giá HOẶC có đơn vị tiền tệ rõ ràng (tránh bắt nhầm SPF 50, Niacinamide 10%, top 3, 236ml)
    const withPrefix = new RegExp(
      `(?:dưới|duoi|<=|≤|tối\\s*đa|toi\\s*da|max|ngân\\s*sách|ngan\\s*sach|tầm\\s*giá|tam\\s*gia|giá\\s*khoảng|gia\\s*khoang|giá|gia|tầm|tam|khoảng|khoang|trên|tren|>=|≥|tối\\s*thiểu|toi\\s*thieu)\\s*(\\d{1,3}(?:[.,]\\d{3})+\\s*${MONEY_UNIT_PATTERN}?|\\d+(?:[.,]\\d+)?\\s*${MONEY_UNIT_PATTERN}?)(?!\\s*${NON_MONEY_SUFFIX})`,
      'i',
    ).exec(q);
    const withMoneyUnit = new RegExp(
      `(\\d{1,3}(?:[.,]\\d{3})+\\s*${MONEY_UNIT_PATTERN}|\\d+(?:[.,]\\d+)?\\s*${MONEY_UNIT_PATTERN})(?!\\s*${NON_MONEY_SUFFIX})`,
      'i',
    ).exec(q);
    const picked = withPrefix || withMoneyUnit;
    if (picked) {
      const amount = parseMoneyAmount(picked[1] || picked[0]);
      if (amount) {
        const isMin =
          /(?:trên|tren|>=|≥|tối\s*thiểu|toi\s*thieu)/i.test(picked[0]) &&
          !/(?:dưới|duoi|tối\s*đa|ngân\s*sách)/i.test(q);
        if (isMin) intent.minPrice = amount;
        else intent.maxPrice = amount;
      }
    }
  }

  if (intent.minPrice != null && intent.maxPrice != null && intent.minPrice > intent.maxPrice) {
    [intent.minPrice, intent.maxPrice] = [intent.maxPrice, intent.minPrice];
  }

  for (const s of SKIN_HINTS) {
    if (s.patterns.some((re) => re.test(q))) intent.skinTypes.push(s.key);
  }
  for (const c of CONCERN_HINTS) {
    if (c.patterns.some((re) => re.test(q))) intent.concerns.push(c.key);
  }
  for (const cat of CATEGORY_HINTS) {
    if (cat.labels.some((l) => q.includes(l))) intent.categories.push(cat.key);
  }

  intent.wantCheap = /rẻ|re\b|tiết\s*kiệm|tiet\s*kiem|giá\s*tốt|gia\s*tot/.test(q);
  intent.wantBestseller = /bán\s*chạy|ban\s*chay|best\s*seller|hot|phổ\s*biến/.test(q);
  intent.wantOnSale =
    /đang\s*sale|dang\s*sale|giảm\s*giá|giam\s*gia|khuyến\s*mãi|khuyen\s*mai|discount|sale\b/.test(
      q,
    );
  if (/hết\s*hàng\s*cũng\s*được|het\s*hang|kể\s*cả\s*hết\s*hàng/.test(q)) {
    intent.inStockOnly = false;
  }
  intent.clearSession =
    /đổi\s*nhu\s*cầu|doi\s*nhu\s*cau|bỏ\s*ngân\s*sách|bo\s*ngan\s*sach|reset|làm\s*lại|lam\s*lai|quên\s*đi|quen\s*di|xóa\s*bộ\s*nhớ|xoa\s*bo\s*nho/.test(
      q,
    );

  intent.keywords = q
    .split(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]+/i)
    .filter((w) => w.length > 2)
    .filter(
      (w) =>
        !['mua', 'mon', 'món', 'gi', 'gì', 'nao', 'nào', 'cho', 'voi', 'với', 'cua', 'của'].includes(
          w,
        ),
    )
    .slice(0, 10);

  const hasProductSignal =
    intent.categories.length > 0 ||
    intent.skinTypes.length > 0 ||
    intent.concerns.length > 0 ||
    intent.keywords.some((w) =>
      ['serum', 'toner', 'kem', 'sua', 'sữa', 'mask', 'chong', 'chống', 'duong', 'dưỡng'].includes(
        w,
      ),
    );
  intent.budgetOnly = Boolean(
    (intent.maxPrice || intent.minPrice) && !hasProductSignal,
  );

  return intent;
};

export const intentSummary = (intent) => {
  const parts = [];
  if (intent.maxPrice != null) {
    parts.push(`ngân sách ≤ ${intent.maxPrice.toLocaleString('vi-VN')}đ`);
  }
  if (intent.minPrice != null) {
    parts.push(`giá ≥ ${intent.minPrice.toLocaleString('vi-VN')}đ`);
  }
  if (intent.skinTypes.length) parts.push(`loại da: ${intent.skinTypes.join(', ')}`);
  if (intent.concerns.length) parts.push(`quan tâm: ${intent.concerns.join(', ')}`);
  if (intent.categories.length) parts.push(`nhóm: ${intent.categories.join(', ')}`);
  if (intent.wantOnSale) parts.push('đang giảm giá');
  if (intent.inStockOnly !== false) parts.push('còn hàng');
  return parts.join(' · ') || 'không ràng buộc rõ';
};

const uniq = (arr = []) => [...new Set(arr.filter(Boolean))];

/**
 * Gộp session nhớ (lượt trước) với intent câu hiện tại.
 * Câu mới ghi đè ngân sách / cờ sale nếu có; loại da & concern tích lũy.
 */
export const mergeSessionIntent = (current, session = null) => {
  if (!session || current.clearSession) {
    return {
      ...current,
      fromSession: false,
      sessionApplied: [],
    };
  }

  const prev = {
    maxPrice: session.maxPrice ?? null,
    minPrice: session.minPrice ?? null,
    skinTypes: Array.isArray(session.skinTypes) ? session.skinTypes : [],
    concerns: Array.isArray(session.concerns) ? session.concerns : [],
    categories: Array.isArray(session.categories) ? session.categories : [],
    wantOnSale: Boolean(session.wantOnSale),
    inStockOnly: session.inStockOnly !== false,
  };

  const applied = [];
  const merged = { ...current, fromSession: false, sessionApplied: applied };

  if (merged.maxPrice == null && prev.maxPrice != null) {
    // Chỉ kế thừa maxPrice cũ nếu không mâu thuẫn với minPrice mới
    if (merged.minPrice == null || Number(prev.maxPrice) >= merged.minPrice) {
      merged.maxPrice = Number(prev.maxPrice);
      applied.push('maxPrice');
    }
  }
  if (merged.minPrice == null && prev.minPrice != null) {
    // Chỉ kế thừa minPrice cũ nếu không mâu thuẫn với maxPrice mới
    if (merged.maxPrice == null || Number(prev.minPrice) <= merged.maxPrice) {
      merged.minPrice = Number(prev.minPrice);
      applied.push('minPrice');
    }
  }
  if (!merged.skinTypes.length && prev.skinTypes.length) {
    merged.skinTypes = [...prev.skinTypes];
    applied.push('skinTypes');
  } else if (prev.skinTypes.length) {
    merged.skinTypes = uniq([...prev.skinTypes, ...merged.skinTypes]);
  }
  if (!merged.concerns.length && prev.concerns.length) {
    merged.concerns = [...prev.concerns];
    applied.push('concerns');
  } else if (prev.concerns.length) {
    merged.concerns = uniq([...prev.concerns, ...merged.concerns]);
  }
  if (!merged.categories.length && prev.categories.length) {
    merged.categories = [...prev.categories];
    applied.push('categories');
  }
  if (!merged.wantOnSale && prev.wantOnSale) {
    merged.wantOnSale = true;
    applied.push('wantOnSale');
  }
  if (merged.inStockOnly !== false && prev.inStockOnly === false) {
    merged.inStockOnly = false;
  }

  // Recalc budgetOnly after merge
  const hasProductSignal =
    merged.categories.length > 0 ||
    merged.skinTypes.length > 0 ||
    merged.concerns.length > 0;
  merged.budgetOnly = Boolean(
    (merged.maxPrice || merged.minPrice) && !hasProductSignal,
  );
  merged.fromSession = applied.length > 0;
  merged.sessionApplied = applied;
  return merged;
};

/** Payload nhẹ lưu phía client giữa các lượt chat */
export const toSessionPayload = (intent) => ({
  maxPrice: intent.maxPrice,
  minPrice: intent.minPrice,
  skinTypes: intent.skinTypes || [],
  concerns: intent.concerns || [],
  categories: intent.categories || [],
  wantOnSale: Boolean(intent.wantOnSale),
  inStockOnly: intent.inStockOnly !== false,
  summary: intentSummary(intent),
});

export const categoryKeywords = (intent) => {
  const keys = new Set();
  for (const c of CATEGORY_HINTS) {
    if (intent.categories.includes(c.key)) c.keywords.forEach((k) => keys.add(k));
  }
  intent.concerns.forEach((k) => keys.add(k));
  intent.skinTypes.forEach((k) => keys.add(k));
  return [...keys];
};
