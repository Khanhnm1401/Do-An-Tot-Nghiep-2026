/**
 * Tải ảnh banner remote về /uploads/banners và cập nhật DB.
 * Chạy: node scripts/localize-banner-images.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const prisma = new PrismaClient();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '../uploads/banners');

fs.mkdirSync(outDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const isRemote = (url) => /^https?:\/\//i.test(String(url || ''));
const alreadyLocal = (url) => String(url || '').startsWith('/uploads/');

const extFrom = (url, contentType) => {
  try {
    const fromUrl = path.extname(new URL(url).pathname).toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(fromUrl)) return fromUrl;
  } catch {
    /* ignore */
  }
  if (contentType?.includes('png')) return '.png';
  if (contentType?.includes('webp')) return '.webp';
  if (contentType?.includes('gif')) return '.gif';
  return '.jpg';
};

const writePlaceholder = (filePath, label = 'GlowSkin') => {
  const safe = String(label).slice(0, 28).replace(/[<>&]/g, '');
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400" viewBox="0 0 1200 400">
  <rect width="1200" height="400" fill="#F7EFE8"/>
  <rect x="40" y="40" width="1120" height="320" rx="24" fill="#E8C7B8"/>
  <text x="600" y="200" text-anchor="middle" font-family="Georgia, serif" font-size="48" fill="#3D2C28">${safe}</text>
  <text x="600" y="260" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#8B6358">Banner</text>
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
      return { filePath, placeholder: false, bytes: buf.length };
    } catch (e) {
      lastErr = e.message;
      await sleep(300 * (attempt + 1));
    }
  }
  const filePath = `${destBase}.svg`;
  writePlaceholder(filePath, 'Banner');
  return { filePath, placeholder: true, bytes: 0, error: lastErr };
}

async function main() {
  console.log('=== localize-banner-images ===');
  const rows = await prisma.banner.findMany({ orderBy: { id: 'asc' } });
  console.log(`Tổng banner: ${rows.length}`);

  let downloaded = 0;
  let placeholders = 0;
  let skipped = 0;
  let updated = 0;

  for (const row of rows) {
    const url = row.imageUrl;
    if (alreadyLocal(url)) {
      const abs = path.join(__dirname, '..', url);
      if (fs.existsSync(abs)) {
        skipped += 1;
        continue;
      }
      const next = `/uploads/banners/b${row.id}.svg`;
      writePlaceholder(path.join(outDir, `b${row.id}.svg`), `Banner ${row.id}`);
      await prisma.banner.update({ where: { id: row.id }, data: { imageUrl: next } });
      updated += 1;
      placeholders += 1;
      console.warn(`missing local → placeholder #${row.id}`);
      continue;
    }

    if (!isRemote(url)) {
      skipped += 1;
      continue;
    }

    const destBase = path.join(outDir, `b${row.id}`);
    const result = await download(url, destBase);
    const publicUrl = `/uploads/banners/${path.basename(result.filePath)}`;
    await prisma.banner.update({
      where: { id: row.id },
      data: { imageUrl: publicUrl },
    });
    updated += 1;
    if (result.placeholder) {
      placeholders += 1;
      console.warn(`placeholder #${row.id}: ${result.error}`);
    } else {
      downloaded += 1;
      console.log(`ok #${row.id} → ${publicUrl} (${result.bytes}B)`);
    }
  }

  console.log({ downloaded, placeholders, skipped, updated });
  console.log('OK');
}

main()
  .catch((e) => {
    console.error('FAIL:', e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
