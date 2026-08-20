import Link from "next/link";
import { getCategoriesWithCount, getProductList } from "@/lib/catalog";
import ProductCard from "@/components/products/ProductCard";
import CategoryTabs from "@/components/products/CategoryTabs";
import Pagination from "@/components/products/Pagination";

interface HomePageProps {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const sp = await searchParams;
  const search =
    typeof sp.search === "string" && sp.search.trim() ? sp.search.trim() : undefined;
  const category =
    typeof sp.category === "string" && sp.category.trim() ? sp.category.trim() : undefined;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const [{ items, page: currentPage, totalPages, total }, categories] = await Promise.all([
    getProductList({ search, category, page }),
    getCategoriesWithCount(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {search ? `“${search}”的搜索结果` : "全部商品"}
        </h1>
        <p className="text-sm text-gray-400 mt-1">共 {total} 件商品</p>
      </div>

      <CategoryTabs categories={categories} activeSlug={category} search={search} />

      {items.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <p className="text-lg">未找到相关商品</p>
          <Link href="/" className="text-blue-600 hover:underline text-sm mt-2 inline-block">
            查看全部商品
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {items.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                price={product.price}
                images={product.images}
                category={product.category.name}
              />
            ))}
          </div>
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            search={search}
            category={category}
          />
        </>
      )}
    </div>
  );
}
