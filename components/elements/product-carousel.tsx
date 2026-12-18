"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ProductCard } from "./product-card";
import { ProductTypes } from "@/lib/types";
import clsx from "clsx";
import Link from "next/link";

export interface Product {
  id: string;
  image: string;
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  quantity: string;
  category: string;
  rating: number;
  reviewCount: number;
}

interface ProductCarouselProps {
  title: string;
  products: ProductTypes[];
  isBanner : boolean;
  url?: string;
}

export function ProductCarousel({ title, products, isBanner, url }: ProductCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const productsMemo = useMemo(() => products, [products]);

  const updateScrollButtons = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const hasOverflow = container.scrollWidth > container.clientWidth + 1;
    setHasOverflow(hasOverflow);
    setCanScrollPrev(hasOverflow && container.scrollLeft > 0);
    setCanScrollNext(
      hasOverflow &&
        container.scrollLeft + container.clientWidth < container.scrollWidth - 1,
    );
  }, []);

  const scroll = useCallback((direction: -1 | 1) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    container.scrollBy({
      left: direction * container.clientWidth * 0.8,
      behavior: "smooth",
    });
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const frame = requestAnimationFrame(updateScrollButtons);
    const resizeObserver = new ResizeObserver(updateScrollButtons);
    resizeObserver.observe(container);
    if (container.firstElementChild) {
      resizeObserver.observe(container.firstElementChild);
    }

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    };
  }, [productsMemo, updateScrollButtons]);


  return (
    <section className={clsx(isBanner ? "col-span-12 sm:col-span-12" : "col-span-12")}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2 md:mb-6 px-0">
        <h2 className="text-lg sm:text-xl md:text-xl font-extrabold text-primary">{title}</h2>
        <Link
          href={`/catalog/${url || "/"}`}
          className="text-green-600 hover:text-green-700 font-bold text-xs sm:text-sm flex items-center gap-1"
        >
          See All
          <ChevronRight size={16} />
        </Link>
      </div>
      {/* Carousel Container */}
      <div className="relative">
        {/* Carousel */}
        <div
          ref={scrollContainerRef}
          onScroll={updateScrollButtons}
          className="overflow-x-auto overscroll-x-contain scroll-smooth scrollbar-hide"
        >
          <div className="flex w-max gap-2 pb-2">
            {productsMemo?.map((product) => (
              <div key={product.url} className="shrink-0">
                <ProductCard {...product} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}