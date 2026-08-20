import { ok } from "@/lib/api";
import { getCategoriesWithCount } from "@/lib/catalog";

export async function GET() {
  const categories = await getCategoriesWithCount();
  return ok(categories);
}
