import { prisma } from "@/lib/prisma";
import type { OrderWithItems } from "@/types";

type OrderStatus = "PENDING" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED";
type Actor = "user" | "admin";

interface Transition {
  from: OrderStatus;
  to: OrderStatus;
  allowedBy: Actor[];
  restoreStock?: boolean;
}

const TRANSITIONS: Transition[] = [
  { from: "PENDING", to: "PAID", allowedBy: ["user"] },
  { from: "PENDING", to: "CANCELLED", allowedBy: ["user", "admin"], restoreStock: true },
  { from: "PAID", to: "SHIPPED", allowedBy: ["admin"] },
  { from: "PAID", to: "CANCELLED", allowedBy: ["admin"], restoreStock: true },
  { from: "SHIPPED", to: "DELIVERED", allowedBy: ["admin"] },
];

const TERMINAL: OrderStatus[] = ["DELIVERED", "CANCELLED"];

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  actor: Actor
): { allowed: boolean; restoreStock?: boolean } {
  const transition = TRANSITIONS.find((t) => t.from === from && t.to === to);
  if (!transition) return { allowed: false };
  if (!transition.allowedBy.includes(actor)) return { allowed: false };
  return { allowed: true, restoreStock: transition.restoreStock };
}

export function isTerminal(status: OrderStatus): boolean {
  return TERMINAL.includes(status);
}

export function generateOrderNo(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.floor(100000 + Math.random() * 900000).toString();
  return date + random;
}

export function generateTransactionNo(): string {
  return "txn_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function firstImage(images: string): string {
  try {
    const list = JSON.parse(images) as unknown;
    if (Array.isArray(list) && list.length > 0 && typeof list[0] === "string") {
      return list[0];
    }
  } catch {
    // ignore
  }
  return "";
}

export type CreateOrderResult =
  | { error: string; status: number }
  | { data: OrderWithItems };

export async function createOrderFromCart(
  userId: string,
  receiver: { receiverName: string; receiverPhone: string; receiverAddress: string }
): Promise<CreateOrderResult> {
  const cart = await prisma.cart.findFirst({
    where: { userId },
    include: { items: { include: { product: true } } },
  });
  if (!cart || cart.items.length === 0) {
    return { error: "购物车是空的", status: 400 };
  }

  for (const item of cart.items) {
    if (!item.product.isActive) {
      return { error: `「${item.product.name}」已下架，请先移除`, status: 400 };
    }
    if (item.quantity > item.product.stock) {
      return { error: `「${item.product.name}」库存不足，仅剩 ${item.product.stock} 件`, status: 400 };
    }
  }

  const totalAmount = cart.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  try {
    const order = await prisma.$transaction(async (tx) => {
      // 原子扣减库存，防止并发超卖
      for (const item of cart.items) {
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count === 0) {
          throw new Error(`「${item.product.name}」库存不足`);
        }
      }

      const created = await tx.order.create({
        data: {
          orderNo: generateOrderNo(),
          userId,
          status: "PENDING",
          totalAmount,
          receiverName: receiver.receiverName,
          receiverPhone: receiver.receiverPhone,
          receiverAddress: receiver.receiverAddress,
          paymentMethod: "MOCK",
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              productImage: firstImage(item.product.images),
              price: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return created;
    });

    return { data: order };
  } catch (e) {
    // 事务内抛出的业务错误以「开头，其余按未知错误处理
    const message =
      e instanceof Error && e.message.startsWith("「")
        ? e.message
        : "下单失败，请重试";
    return { error: message, status: 400 };
  }
}

export async function getOrderForUser(userId: string, orderId: string) {
  return prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { items: true },
  });
}

export async function getOrdersForUser(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
}

export type OrderActionResult =
  | { error: string; status: number }
  | { data: OrderWithItems };

export async function payOrder(
  userId: string,
  orderId: string
): Promise<OrderActionResult> {
  // updateMany 带状态条件，防止并发重复支付
  const updated = await prisma.order.updateMany({
    where: { id: orderId, userId, status: "PENDING" },
    data: {
      status: "PAID",
      paidAt: new Date(),
      transactionNo: generateTransactionNo(),
    },
  });

  if (updated.count === 0) {
    const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
    if (!order) {
      return { error: "订单不存在", status: 404 };
    }
    return { error: "当前状态不可支付", status: 400 };
  }

  const order = await getOrderForUser(userId, orderId);
  return { data: order! };
}

export async function cancelOrder(
  userId: string,
  orderId: string
): Promise<OrderActionResult> {
  const transition = canTransition("PENDING", "CANCELLED", "user");
  if (!transition.allowed) {
    return { error: "当前状态不可取消", status: 400 };
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      // 状态条件防止并发重复取消
      const updated = await tx.order.updateMany({
        where: { id: orderId, userId, status: "PENDING" },
        data: { status: "CANCELLED", cancelReason: "用户取消" },
      });
      if (updated.count === 0) {
        throw new Error("NOT_FOUND_OR_WRONG_STATUS");
      }

      const cancelled = await tx.order.findFirstOrThrow({
        where: { id: orderId, userId },
        include: { items: true },
      });

      if (transition.restoreStock) {
        for (const item of cancelled.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }
      return cancelled;
    });

    return { data: order };
  } catch {
    const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
    if (!order) {
      return { error: "订单不存在", status: 404 };
    }
    return { error: "当前状态不可取消", status: 400 };
  }
}
