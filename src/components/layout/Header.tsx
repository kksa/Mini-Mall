import { Suspense } from "react";
import Link from "next/link";
import SearchBar from "./SearchBar";
import UserMenu from "./UserMenu";
import CartLink from "./CartLink";

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-6">
        <Link href="/" className="text-xl font-bold text-blue-600 shrink-0">
          Mini Mall
        </Link>

        <div className="hidden sm:block flex-1 max-w-md">
          <Suspense fallback={null}>
            <SearchBar />
          </Suspense>
        </div>

        <div className="flex items-center gap-4 ml-auto">
          <Suspense fallback={null}>
            <CartLink />
          </Suspense>
          <Suspense fallback={null}>
            <UserMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
