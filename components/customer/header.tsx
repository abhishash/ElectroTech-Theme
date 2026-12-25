"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, UserRound } from "lucide-react";

import Cart from "@/components/elements/cart";
import { SearchBar } from "@/components/layout/Search-bar";

export function Header() {
  return (
    <header className="relative z-30  shrink-0 border-b border-slate-200/80 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 py-3 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" aria-label="Go to home" className="shrink-0">
            <Image src="/logo.jpeg" alt="Heaven Kart" width={150} height={56} priority className="h-10 w-auto object-contain sm:h-11" />
          </Link>
          <div className="hidden min-w-0 max-w-xl flex-1 md:block">
            <SearchBar placeholder="Search products..." />
          </div>
          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <Link href="/customer/wishlist" aria-label="Your wishlist" className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-primary-500/10 hover:text-primary-900">
              <Heart className="h-5 w-5" />
            </Link>
            <Link href="/customer/profile" aria-label="Your profile" className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-primary-500/10 hover:text-primary-900">
              <UserRound className="h-5 w-5" />
            </Link>
            <Cart />
          </div>
        </div>
        <div className="mt-3 md:hidden">
          <SearchBar placeholder="Search products..." />
        </div>
      </div>
    </header>
  );
}
