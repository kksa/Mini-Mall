import { ok } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { getCart, getOrCreateCartId } from "@/lib/cart";

export async function GET() {
  const [user, sessionId] = await Promise.all([
    getSessionUser(),
    getOrCreateCartId(),
  ]);

  const cart = await getCart(sessionId, user?.id ?? null);
  if (!cart) {
    return ok({ items: [] });
  }
  return ok(cart);
}
