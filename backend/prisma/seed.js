import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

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
    .replace(/-+/g, '-');

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@shop.com' },
    update: { emailVerified: true },
    create: {
      fullName: 'Quản trị viên',
      email: 'admin@shop.com',
      phone: '0900000000',
      passwordHash,
      role: 'admin',
      emailVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'customer@shop.com' },
    update: { emailVerified: true },
    create: {
      fullName: 'Khách hàng demo',
      email: 'customer@shop.com',
      phone: '0911111111',
      passwordHash: await bcrypt.hash('123456', 10),
      role: 'customer',
      emailVerified: true,
    },
  });

  const settings = {
    products_per_page: 20,
    home_featured_limit: 8,
    home_best_seller_limit: 8,
    home_new_limit: 8,
    show_stock_quantity: true,
    shipping_fee: 30000,
    free_shipping_threshold: 500000,
    store_info: {
      name: 'GlowSkin Beauty',
      hotline: '1900 1234',
      address: '123 Nguyễn Huệ, Quận 1, TP.HCM',
      email: 'hello@glowskin.vn',
      /** Đánh dấu contact demo — footer hiện nhãn (demo) */
      demoContact: true,
    },
    bank_info: {
      bank_id: 'MB',
      account_no: '0396442532',
      account_name: 'NGUYEN MINH KHANH',
    },
  };

  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }

  const brands = ['La Roche-Posay', 'CeraVe', 'Some By Mi', 'Innisfree', 'The Ordinary'];
  const brandRecords = {};
  for (const name of brands) {
    brandRecords[name] = await prisma.brand.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  const root = await prisma.category.upsert({
    where: { slug: 'cham-soc-da' },
    update: {},
    create: {
      name: 'Chăm sóc da',
      slug: 'cham-soc-da',
      sortOrder: 1,
    },
  });

  const subCats = [
    { name: 'Sữa rửa mặt', slug: 'sua-rua-mat' },
    { name: 'Toner', slug: 'toner' },
    { name: 'Serum', slug: 'serum' },
    { name: 'Kem chống nắng', slug: 'kem-chong-nang' },
    { name: 'Dưỡng ẩm', slug: 'duong-am' },
  ];

  const categoryIds = {};
  for (const [i, c] of subCats.entries()) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        name: c.name,
        slug: c.slug,
        parentId: root.id,
        sortOrder: i + 1,
      },
    });
    categoryIds[c.slug] = cat.id;
  }

  const sampleProducts = [
    {
      name: 'Sữa rửa mặt CeraVe Foaming Cleanser 236ml',
      brand: 'CeraVe',
      category: 'sua-rua-mat',
      price: 289000,
      originalPrice: 350000,
      stock: 120,
      featured: true,
      skinType: 'Da dầu, hỗn hợp',
      ingredients: 'Ceramide, Niacinamide, Hyaluronic Acid',
      uses: 'Làm sạch sâu, kiểm soát dầu, không làm khô da',
      description:
        'Sữa rửa mặt tạo bọt dịu nhẹ, phù hợp da dầu và da hỗn hợp. Giúp làm sạch bụi bẩn và dầu thừa mà vẫn giữ ẩm.',
      image:
        'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&q=80',
    },
    {
      name: 'Toner Some By Mi AHA-BHA-PHA 30 Days Miracle',
      brand: 'Some By Mi',
      category: 'toner',
      price: 245000,
      originalPrice: 299000,
      stock: 80,
      featured: true,
      skinType: 'Da mụn, da dầu',
      ingredients: 'AHA, BHA, PHA, Tea Tree',
      uses: 'Cân bằng da, hỗ trợ giảm mụn, se khít lỗ chân lông',
      description:
        'Toner thần kỳ 30 ngày giúp làm sạch sâu lỗ chân lông và cải thiện tình trạng mụn.',
      image:
        'https://images.unsplash.com/photo-1570194065650-d99fb4b38b17?w=600&q=80',
    },
    {
      name: 'Serum The Ordinary Niacinamide 10% + Zinc 1%',
      brand: 'The Ordinary',
      category: 'serum',
      price: 199000,
      originalPrice: 250000,
      stock: 200,
      featured: true,
      skinType: 'Mọi loại da',
      ingredients: 'Niacinamide 10%, Zinc PCA 1%',
      uses: 'Giảm dầu, làm mờ thâm, cải thiện kết cấu da',
      description:
        'Serum Niacinamide nổi tiếng với khả năng kiểm soát dầu và làm đều màu da.',
      image:
        'https://images.unsplash.com/photo-1620916564354-0c4d0f2c0c0b?w=600&q=80',
    },
    {
      name: 'Kem chống nắng La Roche-Posay Anthelios UVMune 400',
      brand: 'La Roche-Posay',
      category: 'kem-chong-nang',
      price: 520000,
      originalPrice: 590000,
      stock: 60,
      featured: true,
      skinType: 'Da nhạy cảm',
      ingredients: 'Mexoryl 400, Vitamin E',
      uses: 'Bảo vệ da khỏi UVA/UVB, kết cấu mỏng nhẹ',
      description:
        'Kem chống nắng phổ rộng, phù hợp da nhạy cảm, không gây nhờn rít.',
      image:
        'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80',
    },
    {
      name: 'Kem dưỡng ẩm Innisfree Green Tea Seed Cream',
      brand: 'Innisfree',
      category: 'duong-am',
      price: 420000,
      originalPrice: 480000,
      stock: 90,
      featured: false,
      skinType: 'Da khô, thiếu ẩm',
      ingredients: 'Green Tea Seed Oil, Hyaluronic Acid',
      uses: 'Cấp ẩm sâu, tăng hàng rào bảo vệ da',
      description:
        'Kem dưỡng ẩm từ hạt trà xanh Jeju, mang lại cảm giác tươi mát cả ngày.',
      image:
        'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=600&q=80',
    },
    {
      name: 'Sữa rửa mặt La Roche-Posay Effaclar Gel',
      brand: 'La Roche-Posay',
      category: 'sua-rua-mat',
      price: 365000,
      originalPrice: 420000,
      stock: 70,
      featured: false,
      skinType: 'Da dầu, da mụn',
      ingredients: 'Zinc PCA, Thermal Water',
      uses: 'Làm sạch dầu thừa, giảm bóng nhờn',
      description: 'Gel rửa mặt dành cho da dầu mụn, làm sạch mà không gây khô căng.',
      image:
        'https://images.unsplash.com/photo-1608248543807-ec4635c999a7?w=600&q=80',
    },
    {
      name: 'Serum CeraVe Hydrating Hyaluronic Acid',
      brand: 'CeraVe',
      category: 'serum',
      price: 455000,
      originalPrice: 520000,
      stock: 55,
      featured: true,
      skinType: 'Da khô, mất nước',
      ingredients: 'Hyaluronic Acid, Ceramide, Vitamin B5',
      uses: 'Cấp ẩm tức thì, phục hồi hàng rào da',
      description: 'Serum cấp ẩm dịu nhẹ, thích hợp dùng sáng và tối.',
      image:
        'https://images.unsplash.com/photo-1598440947619-2f45e88e4779?w=600&q=80',
    },
    {
      name: 'Toner Innisfree Green Tea Balancing Skin',
      brand: 'Innisfree',
      category: 'toner',
      price: 310000,
      originalPrice: 360000,
      stock: 8,
      featured: false,
      skinType: 'Da thường, da hỗn hợp',
      ingredients: 'Green Tea Extract',
      uses: 'Cân bằng độ pH, cấp ẩm nhẹ',
      description: 'Toner trà xanh giúp da mềm mại và sẵn sàng cho bước dưỡng tiếp theo.',
      image:
        'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=600&q=80',
    },
  ];

  for (const [index, p] of sampleProducts.entries()) {
    const slug = slugify(p.name);
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) continue;

    await prisma.product.create({
      data: {
        sku: `SKU${1000 + index}`,
        name: p.name,
        slug,
        nameUnaccent: removeAccents(p.name),
        categoryId: categoryIds[p.category],
        brandId: brandRecords[p.brand].id,
        originalPrice: p.originalPrice,
        price: p.price,
        costPrice: Math.round(p.price * 0.6),
        stockQuantity: p.stock,
        description: p.description,
        ingredients: p.ingredients,
        uses: p.uses,
        skinType: p.skinType,
        howToUse: 'Làm sạch da, thoa một lượng vừa đủ, dùng buổi sáng và tối.',
        soldCount: Math.floor(Math.random() * 200) + 10,
        ratingAvg: 4.2 + Math.random() * 0.7,
        reviewCount: Math.floor(Math.random() * 50) + 5,
        isFeatured: p.featured,
        images: {
          create: [{ imageUrl: p.image, isMain: true, sortOrder: 0 }],
        },
      },
    });
  }

  const bannerCount = await prisma.banner.count();
  if (bannerCount === 0) {
    await prisma.banner.createMany({
      data: [
        {
          imageUrl:
            'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=1200&h=400&fit=crop',
          link: '/search',
          sortOrder: 0,
          isActive: true,
        },
        {
          imageUrl:
            'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=1200&h=400&fit=crop',
          link: '/category/cham-soc-da',
          sortOrder: 1,
          isActive: true,
        },
      ],
    });
  }

  // Demo đánh giá: tạo đơn completed + review để khách/guest xem trên trang SP
  const customer = await prisma.user.findUnique({
    where: { email: 'customer@shop.com' },
  });
  const reviewCount = await prisma.review.count();
  if (customer && reviewCount === 0) {
    const demoProducts = await prisma.product.findMany({
      where: { isDeleted: false },
      take: 3,
      orderBy: { id: 'asc' },
    });
    if (demoProducts.length) {
      const orderCode = `GSDEMO${Date.now().toString().slice(-6)}`;
      const subtotal = demoProducts.reduce((s, p) => s + Number(p.price), 0);
      const demoOrder = await prisma.order.create({
        data: {
          code: orderCode,
          userId: customer.id,
          receiverName: customer.fullName,
          phone: customer.phone || '0911111111',
          address: '123 Demo, Quận 1, TP.HCM',
          subtotal,
          shippingFee: 0,
          discount: 0,
          total: subtotal,
          paymentMethod: 'cod',
          paymentStatus: 'paid',
          status: 'completed',
          paidAt: new Date(),
          confirmedAt: new Date(),
          completedAt: new Date(),
          items: {
            create: demoProducts.map((p) => ({
              productId: p.id,
              productName: p.name,
              productImage: null,
              price: p.price,
              costPrice: p.costPrice,
              quantity: 1,
              lineTotal: p.price,
            })),
          },
        },
      });

      const sampleComments = [
        'Sản phẩm dùng rất thích, da mềm hơn rõ. Đóng gói cẩn thận.',
        'Chất lượng tốt so với giá, mình sẽ mua lại.',
        'Mùi dễ chịu, thấm nhanh, không gây kích ứng.',
      ];
      for (let i = 0; i < demoProducts.length; i++) {
        const p = demoProducts[i];
        await prisma.review.create({
          data: {
            userId: customer.id,
            productId: p.id,
            orderId: demoOrder.id,
            rating: 4 + (i % 2),
            content: sampleComments[i] || sampleComments[0],
          },
        });
        const agg = await prisma.review.aggregate({
          where: { productId: p.id, isHidden: false },
          _avg: { rating: true },
          _count: { _all: true },
        });
        await prisma.product.update({
          where: { id: p.id },
          data: {
            ratingAvg: agg._avg.rating || 0,
            reviewCount: agg._count._all,
          },
        });
      }
    }
  }

  await prisma.voucher.upsert({
    where: { code: 'SALE10' },
    update: {},
    create: {
      code: 'SALE10',
      type: 'percent',
      value: 10,
      maxDiscount: 100000,
      minOrder: 200000,
      usageLimit: 100,
      isActive: true,
    },
  });

  await prisma.voucher.upsert({
    where: { code: 'GIAM50K' },
    update: {},
    create: {
      code: 'GIAM50K',
      type: 'fixed',
      value: 50000,
      minOrder: 300000,
      usageLimit: 50,
      isActive: true,
    },
  });

  console.log('Seed xong. Admin: admin@shop.com / admin123');
  console.log('Voucher demo: SALE10 (10%), GIAM50K (50.000đ)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
