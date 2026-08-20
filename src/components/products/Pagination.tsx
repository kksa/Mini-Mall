import Link from "next/link";

interface PaginationProps {
  page: number;
  totalPages: number;
  search?: string;
  category?: string;
}

function buildHref(page: number, search?: string, category?: string): string {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

function getPageNumbers(page: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const numbers: (number | "ellipsis")[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) numbers.push("ellipsis");
  for (let i = start; i <= end; i++) numbers.push(i);
  if (end < totalPages - 1) numbers.push("ellipsis");
  numbers.push(totalPages);
  return numbers;
}

const baseClass =
  "inline-flex items-center justify-center min-w-9 h-9 px-2 rounded-lg text-sm border transition";
const idleClass =
  "border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600";
const disabledClass = "border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed";

export default function Pagination({ page, totalPages, search, category }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav className="flex items-center justify-center gap-2 mt-8" aria-label="分页">
      {page > 1 ? (
        <Link href={buildHref(page - 1, search, category)} className={`${baseClass} ${idleClass}`}>
          上一页
        </Link>
      ) : (
        <span className={`${baseClass} ${disabledClass}`}>上一页</span>
      )}

      {getPageNumbers(page, totalPages).map((item, index) =>
        item === "ellipsis" ? (
          <span key={`ellipsis-${index}`} className="px-1 text-gray-400">
            …
          </span>
        ) : item === page ? (
          <span
            key={item}
            className={`${baseClass} bg-blue-600 text-white border-blue-600`}
            aria-current="page"
          >
            {item}
          </span>
        ) : (
          <Link
            key={item}
            href={buildHref(item, search, category)}
            className={`${baseClass} ${idleClass}`}
          >
            {item}
          </Link>
        )
      )}

      {page < totalPages ? (
        <Link href={buildHref(page + 1, search, category)} className={`${baseClass} ${idleClass}`}>
          下一页
        </Link>
      ) : (
        <span className={`${baseClass} ${disabledClass}`}>下一页</span>
      )}
    </nav>
  );
}
