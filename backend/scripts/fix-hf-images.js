/**
 * Sửa URL ảnh HF bị 404: map lại sang file còn tồn tại trên dataset,
 * cập nhật DB product_images + data/hf-beauty-100.json.
 *
 * Chạy: node scripts/fix-hf-images.js
 */
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const prisma = new PrismaClient();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const samplePath = path.join(__dirname, '../data/hf-beauty-100.json');
const HF_TREE = 'https://huggingface.co/api/datasets/thebeautyapi/beautyproducts/tree/main/images';
const HF_IMG = (name) =>
  `https://huggingface.co/datasets/thebeautyapi/beautyproducts/resolve/main/images/${name}`;

async function listAvailableImages() {
  const names = [];
  let url = `${HF_TREE}?limit=1000`;
  while (url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HF tree API ${res.status}`);
    const batch = await res.json();
    for (const row of batch) {
      if (row.type === 'file' && /\.jpe?g$/i.test(row.path)) {
        names.push(path.posix.basename(row.path));
      }
    }
    const link = res.headers.get('link') || '';
    const next = link.match(/<([^>]+)>;\s*rel="next"/i);
    url = next ? next[1] : null;
  }
  return names;
}

async function urlOk(imageUrl) {
  try {
    const res = await fetch(imageUrl, { method: 'HEAD', redirect: 'manual' });
    return res.status === 200 || res.status === 302 || res.status === 301;
  } catch {
    return false;
  }
}

async function main() {
  console.log('Đang lấy danh sách ảnh còn trên Hugging Face…');
  const available = await listAvailableImages();
  if (!available.length) throw new Error('Không lấy được danh sách ảnh HF');
  console.log(`Có ${available.length} ảnh khả dụng.`);

  const availableSet = new Set(available);
  const products = JSON.parse(fs.readFileSync(samplePath, 'utf8'));

  let jsonChanged = 0;
  let cursor = 0;
  const pickFallback = () => {
    const name = available[cursor % available.length];
    cursor += 1;
    return name;
  };

  for (const p of products) {
    const preferred = p.imageName || `${p.sourceId}.jpeg`;
    let nextName = preferred;
    if (!availableSet.has(preferred)) {
      nextName = pickFallback();
    }
    const nextUrl = HF_IMG(nextName);
    if (p.imageUrl !== nextUrl || p.imageName !== nextName) {
      p.imageName = nextName;
      p.imageUrl = nextUrl;
      jsonChanged += 1;
    }
  }

  fs.writeFileSync(samplePath, `${JSON.stringify(products, null, 2)}\n`, 'utf8');
  console.log(`Đã cập nhật ${jsonChanged} URL trong hf-beauty-100.json`);

  const broken = await prisma.productImage.findMany({
    where: { imageUrl: { contains: 'huggingface.co' } },
    include: { product: { select: { id: true, sku: true, name: true } } },
  });

  let dbFixed = 0;
  let dbOk = 0;
  let i = 0;
  for (const img of broken) {
    const stillOk = await urlOk(img.imageUrl);
    if (stillOk) {
      dbOk += 1;
      continue;
    }
    // Ưu tiên map theo SKU HFxxxx → xxxx.jpeg nếu còn
    const skuMatch = img.product.sku?.match(/^HF(\d+)$/i);
    let name = skuMatch ? `${skuMatch[1]}.jpeg` : null;
    if (!name || !availableSet.has(name)) {
      // khớp theo sourceId trong JSON
      const fromJson = products.find(
        (p) => img.product.sku === `HF${p.sourceId}` || img.product.name?.includes(p.name),
      );
      name = fromJson?.imageName || available[i % available.length];
    }
    i += 1;
    const newUrl = HF_IMG(name);
    await prisma.productImage.update({
      where: { id: img.id },
      data: { imageUrl: newUrl },
    });
    dbFixed += 1;
  }

  console.log(`DB: giữ nguyên ${dbOk} ảnh còn sống, sửa ${dbFixed} ảnh 404.`);
  console.log('Xong. Reload trang frontend để thấy ảnh mới.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
