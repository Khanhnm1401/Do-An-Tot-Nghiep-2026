import { z } from 'zod';

const optionalUrl = z
  .union([z.string().url(), z.string().startsWith('/'), z.literal('')])
  .optional()
  .nullable();

const imageUrlsSchema = z.array(z.string().min(1)).optional();

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Tên sản phẩm tối thiểu 2 ký tự'),
    sku: z.string().trim().min(1).optional().nullable(),
    slug: z.string().trim().min(1).optional().nullable(),
    categoryId: z.coerce
      .number({ error: 'Danh mục không hợp lệ' })
      .int()
      .positive('Danh mục là bắt buộc'),
    brandId: z.coerce.number().int().positive().optional().nullable(),
    price: z.coerce
      .number({ error: 'Giá bán không hợp lệ' })
      .finite()
      .nonnegative('Giá bán phải ≥ 0'),
    originalPrice: z.coerce.number().finite().nonnegative().optional().nullable(),
    costPrice: z.coerce.number().finite().nonnegative().optional().nullable(),
    stockQuantity: z.coerce.number().int().nonnegative().optional().nullable(),
    lowStockThreshold: z.coerce.number().int().nonnegative().optional().nullable(),
    description: z.string().optional().nullable(),
    ingredients: z.string().optional().nullable(),
    uses: z.string().optional().nullable(),
    skinType: z.string().optional().nullable(),
    howToUse: z.string().optional().nullable(),
    isActive: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    imageUrl: optionalUrl,
    imageUrls: imageUrlsSchema,
  }),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID không hợp lệ'),
  }),
  body: z
    .object({
      name: z.string().trim().min(2, 'Tên sản phẩm tối thiểu 2 ký tự').optional(),
      sku: z.string().trim().min(1).optional().nullable(),
      slug: z.string().trim().min(1).optional().nullable(),
      categoryId: z.coerce.number().int().positive().optional(),
      brandId: z.coerce.number().int().positive().optional().nullable(),
      price: z.coerce.number().finite().nonnegative().optional(),
      originalPrice: z.coerce.number().finite().nonnegative().optional().nullable(),
      costPrice: z.coerce.number().finite().nonnegative().optional().nullable(),
      stockQuantity: z.coerce.number().int().nonnegative().optional(),
      stockNote: z.string().trim().max(500).optional().nullable(),
      lowStockThreshold: z.coerce.number().int().nonnegative().optional().nullable(),
      description: z.string().optional().nullable(),
      ingredients: z.string().optional().nullable(),
      uses: z.string().optional().nullable(),
      skinType: z.string().optional().nullable(),
      howToUse: z.string().optional().nullable(),
      isActive: z.boolean().optional(),
      isFeatured: z.boolean().optional(),
      imageUrl: optionalUrl,
      imageUrls: imageUrlsSchema,
    })
    .refine((b) => Object.keys(b).length > 0, {
      message: 'Không có dữ liệu cập nhật',
    }),
});
