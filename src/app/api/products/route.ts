import { NextRequest } from "next/server";
import { ok } from "@/lib/api";
import { getProductList } from "@/lib/catalog";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const search = sp.get("search")?.trim() || undefined;
  const category = sp.get("category")?.trim() || undefined;
  const rawPage = sp.get("page");
  const page = rawPage ? Math.max(1, parseInt(rawPage, 10) || 1) : 1;

  const data = await getProductList({ search, category, page });
  return ok(data);
}
