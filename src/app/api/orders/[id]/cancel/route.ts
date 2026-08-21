import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { cancelOrder } from "@/lib/orders";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser();
  if ("error" in auth) {
    return fail(auth.error, auth.status);
  }

  const { id } = await params;
  const result = await cancelOrder(auth.user.id, id);
  if ("error" in result) {
    return fail(result.error, result.status);
  }
  return ok(result.data);
}
