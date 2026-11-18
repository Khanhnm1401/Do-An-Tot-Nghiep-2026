/**
 * Tải ảnh sản phẩm remote (HF/Unsplash/…) về /uploads/products và cập nhật DB.
 * Chạy: node scripts/localize-product-images.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const prisma = new PrismaClient();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '../uploads/products');
const CONCURRENCY = 6;

fs.mkdirSync(outDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const extFrom = (url, contentType) => {
  const fromUrl = path.extname(new URL(url).pathname).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(fromUrl)) return fromUrl;
  if (contentType?.includes('png')) return '.png';
  if (contentType?.includes('webp')) return '.webp';
  if (contentType?.includes('gif')) return '.gif';
  return '.jpg';
};

const isRemote = (url) => /^https?:\/\//i.test(String(url || ''));

const alreadyLocal = (url) => String(url || '').startsWith('/uploads/');

/** SVG placeholder ghi local khi tải remote thất bại */
const writePlaceholder = (filePath, label = 'GlowSkin') => {
  const safe = String(label).slice(0, 28).replace(/[<>&]/g, '');
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <rect width="800" height="800" fill="#F7EFE8"/>
  <rect x="80" y="80" width="640" height="640" rx="32" fill="#E8C7B8"/>
  <text x="400" y="390" text-anchor="middle" font-family="Georgia, serif" font-size="42" fill="#3D2C28">${safe}</text>
  <text x="400" y="450" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#8B6358">Beauty</text>
</svg>`;
  fs.writeFileSync(filePath, svg, 'utf8');
};

async function download(url, destBase) {
  let lastErr = '';
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        headers: {
          'User-Agent': 'GlowSkinLocalize/1.0',
          Accept: 'image/*,*/*',
        },
      });
      if (!res.ok) {
        lastErr = `HTTP ${res.status}`;
        await sleep(300 * (attempt + 1));
        continue;
      }
      const ct = res.headers.get('content-type') || '';
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 100) {
        lastErr = 'file too small';
        continue;
      }
      const ext = extFrom(url, ct);
      const filePath = `${destBase}${ext}`;
      fs.writeFileSync(filePath, buf);
      return { filePath, ext, bytes: buf.length, placeholder: false };
    } catch (e) {
      lastErr = e.message;
      await sleep(300 * (attempt + 1));
    }
  }
  const filePath = `${destBase}.svg`;
  writePlaceholder(filePath, 'GlowSkin');
  return { filePath, ext: '.svg', bytes: 0, placeholder: true, error: lastErr };
}

async function mapPool(items, limit, worker) {
  const results = new Array(items.length);
  let i = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i;
      i += 1;
      results[idx] = await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
  return results;
}

async function main() {
  console.log('=== localize-product-images ===');
  const rows = await prisma.productImage.findMany({
    include: { product: { select: { id: true, name: true, slug: true } } },
    orderBy: { id: 'asc' },
  });
  console.log(`Tổng ảnh trong DB: ${rows.length}`);

  let downloaded = 0;
  let placeholders = 0;
  let skipped = 0;
  let updated = 0;

  await mapPool(rows, CONCURRENCY, async (row) => {
    const url = row.imageUrl;
    if (alreadyLocal(url) && fs.existsSync(path.join(__dirname, '..', url))) {
      skipped += 1;
      return;
    }
    if (!isRemote(url) && alreadyLocal(url)) {
      // local path nhưng file mất → tạo placeholder
      const abs = path.join(__dirname, '..', url);
      if (!fs.existsSync(abs)) {
        fs.mkdirSync(path.dirname(abs), { recursive: true });
        writePlaceholder(abs.replace(/\.[^.]+$/, '.svg'), row.product?.name || 'GlowSkin');
        const next = `/uploads/products/p${row.productId}-i${row.id}.svg`;
        const dest = path.join(__dirname, '..', next);
        if (abs !== dest) {
          fs.copyFileSync(abs.replace(/\.[^.]+$/, '.svg'), dest);
          await prisma.productImage.update({ where: { id: row.id }, data: { imageUrl: next } });
          updated += 1;
        }
        placeholders += 1;
      } else {
        skipped += 1;
      }
      return;
    }

    if (!isRemote(url)) {
      skipped += 1;
      return;
    }

    const destBase = path.join(outDir, `p${row.productId}-i${row.id}`);
    const result = await download(url, destBase);
    const publicUrl = `/uploads/products/${path.basename(result.filePath)}`;

    await prisma.productImage.update({
      where: { id: row.id },
      data: { imageUrl: publicUrl },
    });
    updated += 1;
    if (result.placeholder) {
      placeholders += 1;
      console.warn(`placeholder #${row.id} (${row.product?.name}): ${result.error}`);
    } else {
      downloaded += 1;
      console.log(`ok #${row.id} → ${publicUrl} (${result.bytes}B)`);
    }
  });

  // SP active không có ảnh → tạo 1 placeholder
  const missing = await prisma.product.findMany({
    where: { isDeleted: false, isActive: true, images: { none: {} } },
    select: { id: true, name: true },
  });
  for (const p of missing) {
    const publicUrl = `/uploads/products/p${p.id}-main.svg`;
    writePlaceholder(path.join(outDir, `p${p.id}-main.svg`), p.name);
    await prisma.productImage.create({
      data: { productId: p.id, imageUrl: publicUrl, isMain: true, sortOrder: 0 },
    });
    updated += 1;
    placeholders += 1;
    console.log(`created placeholder for product ${p.id}`);
  }

  const stats = await prisma.$queryRawUnsafe(`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE image_url LIKE '/uploads/%')::int AS local_urls,
      COUNT(*) FILTER (WHERE image_url LIKE 'http%')::int AS remote_urls
    FROM product_images
  `);

  console.log({ downloaded, placeholders, skipped, updated, stats: stats[0] });
  console.log('OK');
}

main()
  .catch((e) => {
    console.error('FAIL:', e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
