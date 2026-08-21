import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("邮箱格式不正确"),
  password: z.string().min(6, "密码至少6位"),
  name: z.string().min(1, "姓名不能为空").max(50),
});

export const loginSchema = z.object({
  email: z.string().email("邮箱格式不正确"),
  password: z.string().min(1, "密码不能为空"),
});

export const productSchema = z.object({
  name: z.string().min(1, "商品名称不能为空"),
  description: z.string().optional().default(""),
  price: z.number().positive("价格必须为正数"),
  stock: z.number().int().nonnegative("库存不能为负数"),
  images: z.string().optional().default("[]"),
  categoryId: z.string().min(1, "请选择分类"),
  isActive: z.boolean().optional().default(true),
});

export const productUpdateSchema = productSchema.partial();

export const categorySchema = z.object({
  name: z.string().min(1, "分类名称不能为空"),
  description: z.string().optional().default(""),
});

export const checkoutSchema = z.object({
  receiverName: z.string().min(1, "收货人姓名不能为空"),
  receiverPhone: z.string().min(1, "联系电话不能为空"),
  receiverAddress: z.string().min(1, "收货地址不能为空"),
});

export const orderStatusSchema = z.object({
  status: z.enum(["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"]),
});

export const addToCartSchema = z.object({
  productId: z.string().min(1, "商品ID不能为空"),
  quantity: z.number().int().positive("数量必须为正整数").optional(),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive("数量必须为正整数"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
