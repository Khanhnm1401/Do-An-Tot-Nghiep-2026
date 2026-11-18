/** Placeholder local — không phụ thuộc placehold.co / CDN ngoài */
export const PRODUCT_PLACEHOLDER = '/placeholder-product.svg';

/**
 * Chuẩn hóa URL ảnh sản phẩm.
 * - `/uploads/...` giữ nguyên (Vite proxy → backend)
 * - http(s) giữ nguyên
 * - rỗng → placeholder local
 */
export const resolveMediaUrl = (url, fallback = PRODUCT_PLACEHOLDER) => {
  const raw = String(url || '').trim();
  if (!raw) return fallback;
  if (raw.startsWith('data:')) return raw;
  if (raw.startsWith('/')) return raw;
  if (/^https?:\/\//i.test(raw)) return raw;
  return fallback;
};

export const mainProductImage = (product, fallback = PRODUCT_PLACEHOLDER) => {
  const url =
    product?.images?.find((i) => i.isMain)?.imageUrl ||
    product?.images?.[0]?.imageUrl ||
    product?.imageUrl ||
    null;
  return resolveMediaUrl(url, fallback);
};

/** onError handler: chỉ fallback 1 lần sang placeholder local */
export const onMediaError = (e, fallback = PRODUCT_PLACEHOLDER) => {
  const img = e?.currentTarget;
  if (!img) return;
  img.onerror = null;
  if (img.src && !img.src.endsWith(fallback) && !img.src.includes('placeholder-product')) {
    img.src = fallback;
  }
};
