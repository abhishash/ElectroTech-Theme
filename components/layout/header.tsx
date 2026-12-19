"use client";

import { Grid2X2, House, Shapes, User } from "lucide-react";
import Link from "next/link";

import Cart from "../elements/cart";
import { useEffect, useRef, useState } from "react";
import { SearchBar } from "./Search-bar";
import { Category } from "./types";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { WebsiteConfigTypes } from "@/lib/types";
import { imageBaseUrl } from "@/lib/constants";

export function Header({ categories, websiteConfig }: {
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
              {categories?.map((c) => (
                <CategoryItem key={c.name} item={c} active={slug === c.url} />
              ))}
            </CategoryScroller>

            {/* Desktop */}
            <CategoryScroller className="hidden md:block mt-4">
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
        className="flex w-full min-w-0 snap-x snap-mandatory justify-start gap-2 overflow-x-auto px-1 py-3 no-scrollbar hide-scrollbar scrollbar-none sm:gap-3 md:gap-4 md:py-4"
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
  const isAll = item.name === "All";
  const isHome = item.name === "Home";

  return (
    <div className="flex shrink-0 snap-start flex-col">
      <Link
        href={href ?? `/catalog/${item.url}`}
        aria-current={active ? "page" : undefined}
        className={`group flex min-w-[5rem] flex-col items-center gap-2 rounded-2xl px-2.5 py-2.5 text-nowrap text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 sm:min-w-[5.75rem] sm:px-3 sm:py-3 sm:text-sm ${active
          ? "bg-white text-primary-900 shadow-md shadow-primary-900/5 ring-1 ring-inset ring-primary-500/40"
          : "text-gray-600 hover:bg-white hover:text-gray-900 hover:shadow-sm"
          }`}
      >
        <span className={`relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full transition-all duration-200 sm:h-14 sm:w-14 ${active ? "bg-primary-50 text-primary-600 ring-2 ring-primary-500 ring-offset-2 ring-offset-white" : "bg-gray-100 text-gray-500 group-hover:bg-primary-50 group-hover:text-primary-600 group-hover:ring-2 group-hover:ring-primary-200"}`}>
          {item.image ? (
            <Image
              src={`${imageBaseUrl}${item.image}`}
              className="h-full w-full object-cover p-2"
              alt=""
              width={100}
              height={100}
              sizes="56px"
            />
          ) : isAll ? (
            <Grid2X2 aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
          ) : isHome ? (
            <House aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
          ) : (
            <Shapes aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
          )}
        </span>
        <span className="max-w-20 text-wrap text-center sm:max-w-24">{item.name}</span>
      </Link>
    </div>
  );
}
