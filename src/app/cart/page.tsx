import { getSessionUser } from "@/lib/auth";
import { getCart, getCartSessionId } from "@/lib/cart";
import Button from "@/components/ui/Button";
import CartItems from "./CartItems";

export default async function CartPage() {
  const [user, sessionId] = await Promise.all([
    getSessionUser(),
    getCartSessionId(),
  ]);

  const cart =
    user || sessionId
      ? await getCart(sessionId ?? "", user?.id ?? null)
      : null;
  const items = cart?.items ?? [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">购物车</h1>
        <Button href="/" variant="secondary" size="sm">
          ← 返回商品列表
        </Button>
      </div>
      <CartItems items={items} />
    </div>
  );
}
