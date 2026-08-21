import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import type { CartWithItems } from "@/types";
import crypto from "crypto";

export function generateSessionId(): string {
  return crypto.randomUUID();
}

export async function getOrCreateCartId(): Promise<string> {
  const cookieStore = await cookies();
  let sessionId = cookieStore.get("cartSessionId")?.value;

  if (!sessionId) {
    sessionId = generateSessionId();
    cookieStore.set("cartSessionId", sessionId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  }

  return sessionId;
}

// Server Component 里不能写 cookie，页面渲染场景用这个只读版本
export async function getCartSessionId(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get("cartSessionId")?.value ?? null;
}

export async function getCart(sessionId: string, userId?: string | null) {
  const where = userId ? { userId } : { sessionId };
  const cart = await prisma.cart.findFirst({
    where,
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              price: true,
              images: true,
              stock: true,
              isActive: true,
            },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return cart;
}

export async function mergeAnonymousCartIntoUser(sessionId: string, userId: string) {
  const anonymousCart = await prisma.cart.findFirst({
    where: { sessionId },
    include: { items: true },
  });

  if (!anonymousCart || anonymousCart.items.length === 0) return;

  // Find or create user cart
  let userCart = await prisma.cart.findFirst({ where: { userId } });
  if (!userCart) {
    userCart = await prisma.cart.create({
      data: { userId },
    });
  }

  // Merge items
  for (const item of anonymousCart.items) {
    const existing = await prisma.cartItem.findFirst({
      where: { cartId: userCart.id, productId: item.productId },
    });

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + item.quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: userCart.id,
          productId: item.productId,
          quantity: item.quantity,
        },
      });
    }
  }

  // Delete anonymous cart
  await prisma.cart.delete({ where: { id: anonymousCart.id } });
}

export type AddToCartResult =
  | { error: string; status: number }
  | { data: { productId: string; quantity: number } };

export async function addToCart(
  productId: string,
  quantity: number
): Promise<AddToCartResult> {
  const [user, sessionId] = await Promise.all([
    getSessionUser(),
    getOrCreateCartId(),
  ]);

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return { error: "商品不存在", status: 404 } as const;
  }
  if (!product.isActive) {
    return { error: "商品已下架", status: 400 } as const;
  }

  // 登录用户挂到用户购物车，匿名用户挂到 session 购物车
  let cart;
  if (user) {
    cart = await prisma.cart.upsert({
      where: { userId: user.id },
      create: { userId: user.id },
      update: {},
    });
  } else {
    cart = await prisma.cart.findFirst({ where: { sessionId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { sessionId } });
    }
  }

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });
  const newQuantity = (existing?.quantity ?? 0) + quantity;
  if (newQuantity > product.stock) {
    return { error: `库存不足，仅剩 ${product.stock} 件`, status: 400 } as const;
  }

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    create: { cartId: cart.id, productId, quantity },
    update: { quantity: newQuantity },
  });

  return { data: { productId, quantity: newQuantity } } as const;
}

export type CartMutationResult =
  | { error: string; status: number }
  | { data: CartWithItems };

export async function updateCartItemQuantity(
  itemId: string,
  quantity: number
): Promise<CartMutationResult> {
  const [user, sessionId] = await Promise.all([
    getSessionUser(),
    getOrCreateCartId(),
  ]);
  const cart = await getCart(sessionId, user?.id ?? null);
  if (!cart) {
    return { error: "购物车不存在", status: 404 };
  }

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
    include: { product: true },
  });
  if (!item) {
    return { error: "商品不在购物车中", status: 404 };
  }
  if (!item.product.isActive) {
    return { error: "商品已下架", status: 400 };
  }
  if (quantity > item.product.stock) {
    return { error: `库存不足，仅剩 ${item.product.stock} 件`, status: 400 };
  }

  await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });

  return { data: (await getCart(sessionId, user?.id ?? null))! };
}

export async function removeCartItem(itemId: string): Promise<CartMutationResult> {
  const [user, sessionId] = await Promise.all([
    getSessionUser(),
    getOrCreateCartId(),
  ]);
  const cart = await getCart(sessionId, user?.id ?? null);
  if (!cart) {
    return { error: "购物车不存在", status: 404 };
  }

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
  });
  if (!item) {
    return { error: "商品不在购物车中", status: 404 };
  }

  await prisma.cartItem.delete({ where: { id: itemId } });

  return { data: (await getCart(sessionId, user?.id ?? null))! };
}
