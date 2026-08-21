"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";

export default function CheckoutForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    receiverName: "",
    receiverPhone: "",
    receiverAddress: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setServerError("");
    setLoading(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (data.ok) {
        router.push(`/orders/${data.data.id}`);
        router.refresh();
      } else {
        if (data.error.fieldErrors) {
          setErrors(data.error.fieldErrors);
        }
        setServerError(data.error.message);
      }
    } catch {
      setServerError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {serverError && (
        <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded">
          {serverError}
        </p>
      )}

      <Input
        label="收货人"
        value={form.receiverName}
        onChange={(e) => setForm({ ...form, receiverName: e.target.value })}
        error={errors.receiverName}
        placeholder="请输入收货人姓名"
      />
      <Input
        label="联系电话"
        value={form.receiverPhone}
        onChange={(e) => setForm({ ...form, receiverPhone: e.target.value })}
        error={errors.receiverPhone}
        placeholder="请输入联系电话"
      />
      <Textarea
        label="收货地址"
        value={form.receiverAddress}
        onChange={(e) => setForm({ ...form, receiverAddress: e.target.value })}
        error={errors.receiverAddress}
        placeholder="请输入详细收货地址"
      />

      <Button type="submit" loading={loading} className="w-full mt-2">
        提交订单
      </Button>
    </form>
  );
}
