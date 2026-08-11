import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/products/ProductCard";

export default async function HomePage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });

  const featuredProducts = await prisma.product.findMany({
    where: { isActive: true },
    include: { category: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  const categoryIcons: Record<string, string> = {
    "手机数码": "📱",
    "电脑办公": "💻",
    "家用电器": "🏠",
    "服装鞋帽": "👗",
    "食品生鲜": "🍎",
    "图书文娱": "📚",
  };

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            发现好物，尽在 Mini Mall
          </h2>
          <p className="text-lg md:text-xl text-blue-100 mb-8">
            微型电商平台，简洁购物体验
          </p>
          <Link
            href="/products"
            className="inline-flex px-6 py-3 bg-white text-blue-600 font-medium rounded-lg hover:bg-blue-50 transition"
          >
            浏览商品
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h3 className="text-xl font-bold mb-6">商品分类</h3>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?categoryId=${cat.id}`}
              className="bg-white rounded-xl p-4 text-center shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition"
            >
              <div className="text-2xl mb-2">
                {categoryIcons[cat.name] || "📦"}
              </div>
              <div className="text-sm font-medium text-gray-700">{cat.name}</div>
              <div className="text-xs text-gray-400 mt-1">{cat._count.products}件</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">推荐商品</h3>
          <Link
            href="/products"
            className="text-sm text-blue-600 hover:underline"
          >
            查看更多 →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {featuredProducts.map((product) => (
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
      </section>
    </>
  );
}
