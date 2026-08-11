import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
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
