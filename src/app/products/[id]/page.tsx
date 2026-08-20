import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductById } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import Badge from "@/components/ui/Badge";
import AddToCartButton from "@/components/products/AddToCartButton";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) {
    return { title: "商品不存在 - Mini Mall" };
  }
  return { title: `${product.name} - Mini Mall` };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  let imageList: string[] = [];
  try {
    imageList = JSON.parse(product.images);
  } catch {
    imageList = [];
  }
  const mainImage = imageList[0] || "";

  const stockBadge = !product.isActive
    ? { text: "已下架", variant: "danger" as const }
    : product.stock <= 0
      ? { text: "缺货", variant: "danger" as const }
      : product.stock < 10
        ? { text: `仅剩 ${product.stock} 件`, variant: "warning" as const }
        : { text: "现货", variant: "success" as const };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* 面包屑 */}
      <nav className="text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-blue-600">
          首页
        </Link>
        <span className="mx-2">/</span>
        {product.category.slug ? (
          <Link href={`/?category=${product.category.slug}`} className="hover:text-blue-600">
            {product.category.name}
          </Link>
        ) : (
          <span>{product.category.name}</span>
        )}
        <span className="mx-2">/</span>
        <span className="text-gray-600">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* 大图 */}
        <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden">
          {mainImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={mainImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <svg className="h-24 w-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          )}
        </div>

        {/* 商品信息 */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="info">{product.category.name}</Badge>
            <Badge variant={stockBadge.variant}>{stockBadge.text}</Badge>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{product.name}</h1>

          <p className="mt-4 text-4xl font-bold text-red-600">{formatPrice(product.price)}</p>

          <div className="mt-8">
            <AddToCartButton
              productId={product.id}
              stock={product.stock}
              isActive={product.isActive}
            />
          </div>

          <div className="mt-10 border-t border-gray-100 pt-6">
            <h2 className="font-semibold text-gray-900 mb-2">商品描述</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
              {product.description || "暂无描述"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
