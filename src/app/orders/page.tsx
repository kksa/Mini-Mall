import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/orders";
import { formatDate, formatPrice } from "@/lib/format";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";

export default async function OrdersPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/orders");
  }

  const orders = await getOrdersForUser(user.id);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">我的订单</h1>

      {orders.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <p className="text-lg">暂无订单</p>
          <Link
            href="/"
            className="text-blue-600 hover:underline text-sm mt-2 inline-block"
          >
            去逛逛
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {orders.map((order) => {
            const itemCount = order.items.reduce(
              (sum, item) => sum + item.quantity,
              0
            );

            return (
              <li
                key={order.id}
                className="bg-white rounded-xl border border-gray-100 overflow-hidden"
              >
                <div className="flex items-center justify-between px-5 py-3 border-b border-gray-50">
                  <div className="text-sm text-gray-500">
                    <span className="text-gray-900 font-medium mr-2">
                      {order.orderNo}
                    </span>
                    {formatDate(order.createdAt)}
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="flex items-center justify-between px-5 py-4">
                  <div className="flex items-center gap-2 min-w-0">
                    {order.items.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className="h-14 w-14 shrink-0 rounded-lg overflow-hidden bg-gray-100"
                      >
                        {item.productImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-gray-300">
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </div>
                        )}
                      </div>
                    ))}
                    <span className="text-sm text-gray-400 shrink-0">
                      共 {itemCount} 件
                    </span>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <span className="text-xs text-gray-400">合计 </span>
                      <span className="font-bold text-gray-900">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </div>
                    <Link
                      href={`/orders/${order.id}`}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      查看详情 →
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
