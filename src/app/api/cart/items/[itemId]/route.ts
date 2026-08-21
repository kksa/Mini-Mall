import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api";
import { removeCartItem, updateCartItemQuantity } from "@/lib/cart";
import { updateCartItemSchema } from "@/lib/validators";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const { itemId } = await params;
  const body = await request.json().catch(() => null);
  const parsed = updateCartItemSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      if (issue.path[0]) fieldErrors[issue.path[0] as string] = issue.message;
    }
    return fail("输入校验失败", 400, fieldErrors);
  }

  const result = await updateCartItemQuantity(itemId, parsed.data.quantity);
  if ("error" in result) {
    return fail(result.error, result.status);
  }
  return ok(result.data);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const { itemId } = await params;
  const result = await removeCartItem(itemId);
  if ("error" in result) {
    return fail(result.error, result.status);
  }
  return ok(result.data);
}
