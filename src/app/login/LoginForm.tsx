"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setServerError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (data.ok) {
        router.push(nextUrl);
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
    <Card className="w-full max-w-md p-8">
      <h1 className="text-2xl font-bold text-center mb-6">登录</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {serverError && (
          <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded">
            {serverError}
          </p>
        )}

        <Input
          label="邮箱"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          error={errors.email}
          placeholder="请输入邮箱"
        />
        <Input
          label="密码"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          error={errors.password}
          placeholder="请输入密码"
        />

        <Button type="submit" loading={loading} className="w-full mt-2">
          登录
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-4">
        还没有账号？{" "}
        <Link href="/register" className="text-blue-600 hover:underline">
          立即注册
        </Link>
      </p>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg text-xs text-gray-500">
        <p className="font-medium mb-1">演示账号：</p>
        <p>管理员：admin@example.com / admin123</p>
        <p>普通用户：user@example.com / user123</p>
      </div>
    </Card>
  );
}
