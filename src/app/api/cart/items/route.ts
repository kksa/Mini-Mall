import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api";
import { addToCart } from "@/lib/cart";
import { addToCartSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = addToCartSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      if (issue.path[0]) fieldErrors[issue.path[0] as string] = issue.message;
    }
    return fail("输入校验失败", 400, fieldErrors);
  }

  const result = await addToCart(parsed.data.productId, parsed.data.quantity ?? 1);
  if ("error" in result) {
    return fail(result.error, result.status);
  }
  return ok(result.data);
}
