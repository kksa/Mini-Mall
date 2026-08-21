import { ok, fail } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/orders";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) {
    return fail(auth.error, auth.status);
  }

  const orders = await getOrdersForUser(auth.user.id);
  return ok(orders);
}
