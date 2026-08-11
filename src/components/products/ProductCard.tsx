import Link from "next/link";
import { formatPrice } from "@/lib/format";

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  images: string;
  category: string;
}

export default function ProductCard({ id, name, price, images, category }: ProductCardProps) {
  let imageList: string[] = [];
  try {
    imageList = JSON.parse(images);
  } catch {
    imageList = [];
  }
  const thumbnail = imageList[0] || "";

  return (
    <Link
      href={`/products/${id}`}
      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md hover:border-blue-200 transition group"
    >
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
      <div className="p-3">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">{name}</h3>
        <p className="text-xs text-gray-400 mb-2">{category}</p>
        <p className="text-lg font-bold text-red-600">{formatPrice(price)}</p>
      </div>
    </Link>
  );
}
