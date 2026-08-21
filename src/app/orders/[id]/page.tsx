import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getOrderForUser } from "@/lib/orders";
import { formatDate, formatPrice } from "@/lib/format";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import OrderActions from "./OrderActions";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?next=/orders/${id}`);
  }

  const order = await getOrderForUser(user.id, id);
  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">下单成功</h1>
        <p className="text-sm text-gray-400 mt-2">
          订单号：{order.orderNo} · {formatDate(order.createdAt)}
        </p>
        <div className="mt-3">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      {(order.paidAt || order.status === "CANCELLED") && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-3">
            {order.status === "CANCELLED" ? "取消信息" : "支付信息"}
          </h2>
          {order.status === "CANCELLED" ? (
            <p className="text-sm text-gray-600">
              {order.cancelReason || "订单已取消"}
            </p>
          ) : (
            <dl className="grid sm:grid-cols-3 gap-3 text-sm">
              <div>
                <dt className="text-gray-400">支付方式</dt>
                <dd className="text-gray-900 mt-0.5">{order.paymentMethod}</dd>
              </div>
              <div>
                <dt className="text-gray-400">交易号</dt>
                <dd className="text-gray-900 mt-0.5 break-all">
                  {order.transactionNo || "-"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-400">支付时间</dt>
                <dd className="text-gray-900 mt-0.5">
                  {order.paidAt ? formatDate(order.paidAt) : "-"}
                </dd>
              </div>
            </dl>
          )}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">商品清单</h2>
        <ul className="divide-y divide-gray-100">
          {order.items.map((item) => (
            <li key={item.id} className="py-3 flex items-center gap-4">
              <div className="h-14 w-14 shrink-0 rounded-lg overflow-hidden bg-gray-100">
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
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 line-clamp-1">
                  {item.productName}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatPrice(item.price)} × {item.quantity}
                </p>
              </div>
              <span className="text-sm font-bold text-gray-900 shrink-0">
                {formatPrice(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-2">
          <span className="text-sm text-gray-500">合计</span>
          <span className="text-2xl font-bold text-red-600">
            {formatPrice(order.totalAmount)}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
        <h2 className="font-semibold text-gray-900 mb-3">收货信息</h2>
        <p className="text-sm text-gray-600">
          {order.receiverName} · {order.receiverPhone}
        </p>
        <p className="text-sm text-gray-600 mt-1">{order.receiverAddress}</p>
      </div>

      <OrderActions orderId={order.id} status={order.status} />

      <div className="flex items-center justify-center gap-6 mt-6 text-sm">
        <Link href="/" className="text-gray-500 hover:text-blue-600">
          ← 继续购物
        </Link>
        <Link href="/orders" className="text-gray-500 hover:text-blue-600">
          我的订单
        </Link>
      </div>
    </div>
  );
}
