import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const comments = [
  'Sản phẩm dùng rất thích, da mềm hơn rõ. Đóng gói cẩn thận.',
  'Chất lượng tốt so với giá, mình sẽ mua lại.',
  'Mùi dễ chịu, thấm nhanh, không gây kích ứng.',
  'Giao hàng nhanh, đúng mô tả, đáng tiền.',
  'Dùng 2 tuần thấy da đỡ khô, sẽ giới thiệu bạn bè.',
];

async function main() {
  const customer = await prisma.user.findUnique({
    where: { email: 'customer@shop.com' },
  });
  if (!customer) throw new Error('Thiếu customer demo');

  const products = await prisma.product.findMany({
    where: { isDeleted: false },
    take: 5,
    orderBy: { id: 'asc' },
  });

  let order = await prisma.order.findFirst({
    where: {
      userId: customer.id,
      status: 'completed',
      code: { startsWith: 'GSDEMO' },
    },
  });

  if (!order) {
    const subtotal = products.reduce((s, p) => s + Number(p.price), 0);
    order = await prisma.order.create({
      data: {
        code: `GSDEMO${Date.now().toString().slice(-6)}`,
        userId: customer.id,
        receiverName: customer.fullName,
        phone: customer.phone || '0911111111',
        address: '123 Demo, Q1, TP.HCM',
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
          create: products.map((p) => ({
            productId: p.id,
            productName: p.name,
            price: p.price,
            costPrice: p.costPrice,
            quantity: 1,
            lineTotal: p.price,
          })),
        },
      },
    });
  }

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const exists = await prisma.review.findFirst({
      where: { userId: customer.id, productId: p.id },
    });
    if (!exists) {
      await prisma.review.create({
        data: {
          userId: customer.id,
          productId: p.id,
          orderId: order.id,
          rating: 4 + (i % 2),
          content: comments[i % comments.length],
        },
      });
    }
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

  console.log('Tổng review:', await prisma.review.count());
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
