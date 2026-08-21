"use client";

import { useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { CartItemWithProduct } from "@/types";

interface CartItemsProps {
  items: CartItemWithProduct[];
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

export default function CartItems({ items: initialItems }: CartItemsProps) {
  const [items, setItems] = useState(initialItems);
  const [error, setError] = useState("");

  async function mutate(url: string, method: "PATCH" | "DELETE", body?: unknown) {
    setError("");
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const json = await res.json();
      if (json.ok) {
        setItems(json.data.items);
        // 通知 Header 角标刷新
        window.dispatchEvent(new Event("cart-updated"));
      } else {
        setError(json.error?.message || "操作失败，请重试");
      }
    } catch {
      setError("网络错误，请稍后重试");
    }
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-24 text-gray-400">
        <p className="text-lg">购物车还是空的</p>
        <Link
          href="/"
          className="text-blue-600 hover:underline text-sm mt-2 inline-block"
        >
          去逛逛
        </Link>
      </div>
    );
  }

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <>
      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

      <ul className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden bg-white">
        {items.map((item) => {
          const product = item.product;
          const thumbnail = firstImage(product.images);
          const insufficient = !product.isActive || product.stock < item.quantity;

          return (
            <li key={item.id} className="flex items-center gap-4 p-4">
              <Link
                href={`/products/${product.id}`}
                className="h-20 w-20 shrink-0 rounded-lg overflow-hidden bg-gray-100"
              >
                {thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumbnail}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-gray-300">
                    <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${product.id}`}
                  className="text-sm font-medium text-gray-900 hover:text-blue-600 line-clamp-1"
                >
                  {product.name}
                </Link>
                <p className="text-xs text-gray-400 mt-1">
                  单价 {formatPrice(product.price)}
                </p>
                {insufficient && (
                  <p className="text-xs text-red-500 mt-1">
                    {product.isActive ? "库存不足" : "商品已下架"}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    mutate(`/api/cart/items/${item.id}`, "PATCH", {
                      quantity: item.quantity - 1,
                    })
                  }
                  disabled={item.quantity <= 1}
                  className="h-7 w-7 rounded border border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="减少数量"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm text-gray-900">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    mutate(`/api/cart/items/${item.id}`, "PATCH", {
                      quantity: item.quantity + 1,
                    })
                  }
                  disabled={!product.isActive || item.quantity >= product.stock}
                  className="h-7 w-7 rounded border border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="增加数量"
                >
                  +
                </button>
              </div>

              <div className="text-sm font-bold text-gray-900 shrink-0 w-20 text-right">
                {formatPrice(product.price * item.quantity)}
              </div>

              <button
                type="button"
                onClick={() => mutate(`/api/cart/items/${item.id}`, "DELETE")}
                className="text-xs text-gray-400 hover:text-red-600 shrink-0"
              >
                删除
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
        <Link href="/" className="text-sm text-gray-500 hover:text-blue-600">
          ← 继续购物
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            共 {totalCount} 件，合计
          </span>
          <span className="text-2xl font-bold text-red-600">
            {formatPrice(totalAmount)}
          </span>
          <Link
            href="/checkout"
            className="inline-flex px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
          >
            去结算
          </Link>
        </div>
      </div>
    </>
  );
}
