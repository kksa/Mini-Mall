import Link from "next/link";
import type { CategoryWithCount } from "@/types";

interface CategoryTabsProps {
  categories: CategoryWithCount[];
  activeSlug?: string;
  search?: string;
}

function buildHref(search?: string, category?: string): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

const baseClass =
  "inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition border";

export default function CategoryTabs({ categories, activeSlug, search }: CategoryTabsProps) {
  const activeClass = "bg-blue-600 text-white border-blue-600";
  const idleClass =
    "bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:text-blue-600";

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      <Link
        href={buildHref(search)}
        className={`${baseClass} ${!activeSlug ? activeClass : idleClass}`}
      >
        全部
      </Link>
      {categories
        .filter((category) => category.slug)
        .map((category) => {
          const active = category.slug === activeSlug;
          return (
            <Link
              key={category.id}
              href={buildHref(search, category.slug ?? undefined)}
              className={`${baseClass} ${active ? activeClass : idleClass}`}
            >
              {category.name}
              <span className={active ? "text-blue-100" : "text-gray-400"}>
                {category.productCount}
              </span>
            </Link>
          );
        })}
    </div>
  );
}
