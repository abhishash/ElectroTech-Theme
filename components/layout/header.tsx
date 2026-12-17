"use client";

import { User } from "lucide-react";
import Link from "next/link";

import Cart from "../elements/cart";
import { useEffect, useRef, useState } from "react";
import { SearchBar } from "./Search-bar";
import { Category } from "./types";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { WebsiteConfigTypes } from "@/lib/types";
import { imageBaseUrl } from "@/lib/constants";

export function Header({ categories, websiteConfig  }: {
  categories: Category[],
  websiteConfig?: WebsiteConfigTypes | null
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const pathname = usePathname();
  const slug = pathname.split("/")[2];

  return (
    <>
      <header className="bg-white">
        {/* 🔥 Fixed Header */}
        <div
          className={`fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-300 ${scrolled ? "shadow-md" : ""}`}
        >
          <div className="container mx-auto px-4 sm:px-10 py-3 sm:py-1">
            {/* 🔹 Top Row */}
            <div className="flex items-center justify-between">
              {/* LEFT */}
              <div className="flex items-center gap-3">
                {/* Logo */}
                <Link
                  href="/"
                  className="text-xl md:text-2xl font-semibold text-green-600"
                >
                  <Image src={websiteConfig?.image ? `${imageBaseUrl}${websiteConfig.image}` : "/logo.jpeg"} alt="Heaven-logo" width={180} height={100} />
                </Link>
              </div>

              {/* RIGHT */}
              <div className="flex items-center gap-4">
                {/* Desktop Search */}
                <div className="hidden md:block w-[400px]">
                  <SearchBar placeholder="Search products..." />
                </div>
                <Link href="/customer/profile">
                  <User className="h-5 w-5 text-gray-600 hover:text-black" />
                </Link>
                <Cart />
              </div>
            </div>

            {/* Mobile Search */}
            <div className="mt-3 md:hidden">
              <SearchBar placeholder="Search products..." />
            </div>
          </div>
        </div>

        {/* Spacer */}
        <div className="h-[110px] md:h-[50px] " />

        {/* 🔥 Categories */}
        <nav className="bg-white">
          <div className="container mx-auto px-4 sm:px-15">
            {/* Mobile */}
            <CategoryScroller className="md:hidden">
              <CategoryItem item={{ name: "Home", url: "/", image: "" }} active={pathname === "/"} href="/" />
              {categories?.map((c) => (
                <CategoryItem key={c.name} item={c} active={slug === c.url} />
              ))}
            </CategoryScroller>

            {/* Desktop */}
            <CategoryScroller className="hidden md:block">
              <CategoryItem item={{ name: "Home", url: "/", image: "" }} active={pathname === "/"} href="/" />
              <CategoryItem item={{ name: "All", url: "/", image: "" }} active={(pathname.split("/")[1] === "catalog" && !pathname.split("/")[2])} href="/catalog" />
              {categories?.map((c) => (
                <CategoryItem key={c.name} item={c} active={slug === c.url} />
              ))}
            </CategoryScroller>
          </div>
        </nav>
      </header>
    </>

  );
}

function CategoryScroller({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const updateScrollHints = () => {
      setCanScrollLeft(scroller.scrollLeft > 1);
      setCanScrollRight(
        scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1,
      );
    };

    updateScrollHints();
    scroller.addEventListener("scroll", updateScrollHints, { passive: true });
    const resizeObserver = new ResizeObserver(updateScrollHints);
    resizeObserver.observe(scroller);

    return () => {
      scroller.removeEventListener("scroll", updateScrollHints);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className={`relative min-w-0 ${className}`}>
      <div
        ref={scrollerRef}
        className="flex w-full min-w-0 justify-start gap-6 overflow-x-auto no-scrollbar hide-scrollbar scrollbar-none md:gap-8"
      >
        {children}
      </div>
      {canScrollLeft && (
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-white via-white/90 to-transparent shadow-[4px_0_8px_-8px_rgba(0,0,0,0.25)]" />
      )}
      {canScrollRight && (
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-white via-white/90 to-transparent shadow-[-4px_0_8px_-8px_rgba(0,0,0,0.25)]" />
      )}
    </div>
  );
}

/* 🔥 Reusable Component */
function CategoryItem({
  item,
  active,
  href,
}: {
  item: Category;
  active: boolean;
  href?: string;
}) {
  return (
    <div className="flex shrink-0 flex-col">
      <Link
        href={href ?? `/catalog/${item.url}`}
        className={`flex items-center gap-2 text-nowrap py-1.5 sm:py-3 text-sm font-semibold ${active ? "text-green-700" : "text-gray-700"}`}
      >
        {item.name}
      </Link>

      <div
        className={`h-1 rounded-t-lg transition-all duration-300 ${active ? "bg-green-600" : "bg-transparent"
          }`}
      />
    </div>
  );
}