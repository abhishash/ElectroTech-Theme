"use client";

import { usePathname } from "next/navigation";
import { Grid2X2, House, Shapes } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { imageBaseUrl } from "@/lib/constants";
import type { Category } from "./types";

export function HeaderMenus({ categories = [], isProductPage = false }: { categories?: Category[], isProductPage?: boolean }) {
  const pathname = usePathname();
  const activeCategory = pathname.split("/")[2];
  const isAllProducts = pathname === "/catalog";

  return (
    <nav aria-label="Shop categories" className="bg-white">
      <div className="container mx-auto">
        <CategoryScroller className="md:hidden">
          {categories.map((category) => (
            <CategoryItem
              key={category.url}
              item={category}
              isProductPage={isProductPage}
              active={activeCategory === category.url}
            />
          ))}
        </CategoryScroller>

        <CategoryScroller className="mt-4 hidden md:block">
          <CategoryItem
            item={{ name: "Home", url: "/", image: "" }}
            active={pathname === "/"}
            href="/"
            isProductPage={isProductPage}
          />
          <CategoryItem
            item={{ name: "All", url: "/", image: "" }}
            active={isAllProducts}
            isProductPage={isProductPage}
            href="/catalog"
          />
          {categories.map((category) => (
            <CategoryItem
              key={category.url}
              isProductPage={isProductPage}
              item={category}
              active={activeCategory === category.url}
            />
          ))}
        </CategoryScroller>
      </div>
    </nav>
  );
}

function CategoryScroller({ children, className }: { children: React.ReactNode; className: string }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const updateScrollHints = () => {
      setCanScrollLeft(scroller.scrollLeft > 1);
      setCanScrollRight(scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1);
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
      <div ref={scrollerRef} className="flex w-full min-w-0 snap-x snap-mandatory justify-start gap-2 overflow-x-auto px-1 py-3 no-scrollbar hide-scrollbar scrollbar-none sm:gap-3 md:gap-4 md:py-4">
        {children}
      </div>
      {canScrollLeft && <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-white via-white/90 to-transparent" />}
      {canScrollRight && <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-white via-white/90 to-transparent" />}
    </div>
  );
}

function CategoryItem({ item, active, isProductPage = false, href }: { item: Category; active: boolean; isProductPage?: boolean, href?: string }) {
  const isAll = item.name === "All";
  const isHome = item.name === "Home";
  return (
    <div className="flex shrink-0 snap-start flex-col mt-2">
      <Link
        href={href ?? `/catalog/${item.url}`}
        aria-current={active ? "page" : undefined}
        className={`group flex min-w-[5rem] flex-col items-center gap-2 rounded-2xl px-2.5 py-2.5 text-nowrap text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 sm:min-w-[5.75rem] sm:px-3 sm:py-3 sm:text-sm ${active ? "bg-white text-primary-900 shadow-md shadow-primary-900/5 ring-1 ring-inset ring-primary-500/40" : "text-gray-600 hover:bg-white hover:text-gray-900 hover:shadow-sm"}`}
      >
        {
          !isProductPage && <span className={`relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full transition-all duration-200 sm:h-14 sm:w-14 ${active ? "bg-primary-50 text-primary-600 ring-2 ring-primary-500 ring-offset-2 ring-offset-white" : "bg-gray-100 text-gray-500 group-hover:bg-primary-50 group-hover:text-primary-600 group-hover:ring-2 group-hover:ring-primary-200"}`}>
            {item.image ? (
              <Image src={`${imageBaseUrl}${item.image}`} className="h-full w-full object-cover p-2" alt="" width={100} height={100} sizes="56px" />
            ) : isAll ? (
              <Grid2X2 aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
            ) : isHome ? (
              <House aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
            ) : (
              <Shapes aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
            )}
          </span>
        }

        <span className={isProductPage ? "" : "max-w-20 text-wrap text-center sm:max-w-24"}>{item.name}</span>
      </Link>
    </div>
  );
}
