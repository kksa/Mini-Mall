import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getCart, getCartSessionId } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import CheckoutForm from "./CheckoutForm";

export default async function CheckoutPage() {
  const [user, sessionId] = await Promise.all([
    getSessionUser(),
    getCartSessionId(),
  ]);
  if (!user) {
    redirect("/login?next=/checkout");
  }

  const cart = await getCart(sessionId ?? "", user.id);
  const items = cart?.items ?? [];
  if (items.length === 0) {
    redirect("/cart");
  }

  const totalAmount = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">结算</h1>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">收货信息</h2>
          <CheckoutForm />
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6 self-start">
          <h2 className="font-semibold text-gray-900 mb-4">商品清单</h2>
          <ul className="divide-y divide-gray-100">
            {items.map((item) => (
              <li key={item.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 line-clamp-1">
                    {item.product.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatPrice(item.product.price)} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-bold text-gray-900 shrink-0">
                  {formatPrice(item.product.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-2">
            <span className="text-sm text-gray-500">合计</span>
            <span className="text-2xl font-bold text-red-600">
              {formatPrice(totalAmount)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
