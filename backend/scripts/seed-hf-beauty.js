/**
 * Import ~100 sản phẩm từ Hugging Face dataset thebeautyapi/beautyproducts
 * License: CC BY-NC 4.0 — chỉ dùng cho đồ án / demo phi thương mại.
 * Attribution: https://huggingface.co/datasets/thebeautyapi/beautyproducts
 *
 * Chạy: node scripts/seed-hf-beauty.js
 */
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const prisma = new PrismaClient();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const samplePath = path.join(__dirname, '../data/hf-beauty-100.json');

const removeAccents = (s = '') =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();

const slugify = (text) =>
  removeAccents(text)
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);

const EXTRA_CATS = [
  { name: 'Mặt nạ / Tẩy tế bào chết', slug: 'mat-na-tay-te-bao', sort: 6 },
  { name: 'Dưỡng mắt', slug: 'duong-mat', sort: 7 },
  { name: 'Chăm sóc tóc', slug: 'cham-soc-toc', sort: 8 },
  { name: 'Body / Bath', slug: 'body-bath', sort: 9 },
  { name: 'Makeup', slug: 'makeup', sort: 10 },
];

async function ensureCategories() {
  const root = await prisma.category.upsert({
    where: { slug: 'cham-soc-da' },
    update: {},
    create: { name: 'Chăm sóc da', slug: 'cham-soc-da', sortOrder: 1 },
  });

  const base = [
    { name: 'Sữa rửa mặt', slug: 'sua-rua-mat', sort: 1 },
    { name: 'Toner', slug: 'toner', sort: 2 },
    { name: 'Serum', slug: 'serum', sort: 3 },
    { name: 'Kem chống nắng', slug: 'kem-chong-nang', sort: 4 },
    { name: 'Dưỡng ẩm', slug: 'duong-am', sort: 5 },
  ];

  const map = {};
  for (const c of [...base, ...EXTRA_CATS]) {
    const parentId = ['cham-soc-toc', 'body-bath', 'makeup'].includes(c.slug)
      ? null
      : root.id;
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: {
        name: c.name,
        slug: c.slug,
        parentId,
        sortOrder: c.sort,
      },
    });
    map[c.slug] = cat.id;
  }
  return map;
}

async function main() {
  if (!fs.existsSync(samplePath)) {
    throw new Error(`Thiếu file ${samplePath}. Chạy bước chuẩn bị data trước.`);
  }
  const products = JSON.parse(fs.readFileSync(samplePath, 'utf8'));
  console.log(`Đọc ${products.length} sản phẩm từ HF sample…`);

  const categoryIds = await ensureCategories();
  let created = 0;
  let skipped = 0;

  for (const [index, p] of products.entries()) {
    const brand = await prisma.brand.upsert({
      where: { name: p.brand },
      update: {},
      create: { name: p.brand },
    });

    let slug = slugify(`${p.brand}-${p.name}`) || `hf-${p.sourceId}`;
    const clash = await prisma.product.findUnique({ where: { slug } });
    if (clash) {
      slug = `${slug}-${p.sourceId}`;
    }

    const existingSku = await prisma.product.findUnique({
      where: { sku: `HF${p.sourceId}` },
    });
    if (existingSku) {
      skipped += 1;
      continue;
    }

    const categoryId = categoryIds[p.categorySlug] || categoryIds['duong-am'];

    await prisma.product.create({
      data: {
        sku: `HF${p.sourceId}`,
        name: `${p.brand} ${p.name}`.slice(0, 200),
        slug: slug.slice(0, 120),
        nameUnaccent: removeAccents(`${p.brand} ${p.name}`),
        categoryId,
        brandId: brand.id,
        originalPrice: p.originalPrice,
        price: p.price,
        costPrice: Math.round(p.price * 0.55),
        stockQuantity: 30 + (index % 80),
        description: p.description,
        ingredients: p.ingredients || null,
        uses: p.uses,
        skinType: 'Mọi loại da',
        howToUse:
          'Làm sạch da, thoa lượng vừa đủ theo hướng dẫn trên bao bì. Ngừng dùng nếu kích ứng.',
        soldCount: (index * 7) % 180,
        ratingAvg: 4.1 + (index % 8) * 0.1,
        reviewCount: 3 + (index % 40),
        isFeatured: index < 12,
        images: {
          create: [
            {
              // URL đã được script fix-hf-images.js đồng bộ với file còn trên HF
              imageUrl:
                p.imageUrl ||
                `https://huggingface.co/datasets/thebeautyapi/beautyproducts/resolve/main/images/${p.imageName}`,
              isMain: true,
              sortOrder: 0,
            },
          ],
        },
      },
    });
    created += 1;
  }

  await prisma.setting.upsert({
    where: { key: 'data_attribution' },
    create: {
      key: 'data_attribution',
      value: {
        sources: [
          {
            name: 'thebeautyapi/beautyproducts',
            url: 'https://huggingface.co/datasets/thebeautyapi/beautyproducts',
            license: 'CC BY-NC 4.0',
            note: 'Mẫu sản phẩm demo đồ án — không dùng thương mại khi chưa có license commercial.',
          },
        ],
      },
    },
    update: {
      value: {
        sources: [
          {
            name: 'thebeautyapi/beautyproducts',
            url: 'https://huggingface.co/datasets/thebeautyapi/beautyproducts',
            license: 'CC BY-NC 4.0',
            note: 'Mẫu sản phẩm demo đồ án — không dùng thương mại khi chưa có license commercial.',
          },
        ],
      },
    },
  });

  console.log(`Xong: tạo ${created}, bỏ qua ${skipped} (đã có).`);
  console.log('Attribution: CC BY-NC 4.0 — thebeautyapi/beautyproducts (Hugging Face).');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
