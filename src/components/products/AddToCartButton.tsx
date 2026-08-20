"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";

interface AddToCartButtonProps {
  productId: string;
  stock: number;
  isActive: boolean;
}

export default function AddToCartButton({ productId, stock, isActive }: AddToCartButtonProps) {
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  const unavailable = !isActive || stock <= 0;

  async function handleAdd() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      const json = await res.json();
      if (json.ok) {
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      } else {
        setError(json.error?.message || "加入购物车失败，请重试");
      }
    } catch {
      setError("网络错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  const buttonText = !isActive
    ? "商品已下架"
    : stock <= 0
      ? "暂时缺货"
      : added
        ? "已加入购物车"
        : "加入购物车";

  return (
    <div>
      <Button
        size="lg"
        onClick={handleAdd}
        loading={loading}
        disabled={unavailable || loading}
        className="w-full sm:w-64"
      >
        {buttonText}
      </Button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
