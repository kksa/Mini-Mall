"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

interface OrderActionsProps {
  orderId: string;
  status: string;
}

export default function OrderActions({ orderId, status }: OrderActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<"" | "pay" | "cancel">("");
  const [error, setError] = useState("");

  if (status !== "PENDING") return null;

  async function act(action: "pay" | "cancel") {
    if (action === "cancel" && !window.confirm("确定取消该订单吗？")) {
      return;
    }
    setLoading(action);
    setError("");
    try {
      const res = await fetch(`/api/orders/${orderId}/${action}`, {
        method: "POST",
      });
      const json = await res.json();
      if (json.ok) {
        router.refresh();
      } else {
        setError(json.error?.message || "操作失败，请重试");
      }
    } catch {
      setError("网络错误，请稍后重试");
    } finally {
      setLoading("");
    }
  }

  return (
    <div className="text-center">
      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
      <div className="inline-flex gap-3">
        <Button
          size="lg"
          onClick={() => act("pay")}
          loading={loading === "pay"}
          disabled={loading !== ""}
        >
          立即支付
        </Button>
        <Button
          size="lg"
          variant="secondary"
          onClick={() => act("cancel")}
          loading={loading === "cancel"}
          disabled={loading !== ""}
        >
          取消订单
        </Button>
      </div>
      <p className="text-xs text-gray-400 mt-2">模拟支付，点击即支付成功</p>
    </div>
  );
}
