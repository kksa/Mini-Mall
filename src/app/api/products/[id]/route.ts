import { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api";
import { getProductById } from "@/lib/catalog";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) {
    return fail("商品不存在", 404);
  }
  return ok(product);
}
