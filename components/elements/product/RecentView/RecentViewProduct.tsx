"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ChevronLeft, ChevronRight, Clock3 } from "lucide-react";

import { useGetRecentProductsQuery } from "@/redux/services/recentlyViewApi";
import { isArray } from "@/lib/type-guards";
import Title from "../../Tittle";
import { ProductCard } from "../../product-card";

export default function RecentlyViewedProducts() {
  const { data, isLoading } = useGetRecentProductsQuery();

  const scrollRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);
  const targetScrollLeft = useRef(0);
  const animationFrame = useRef<number | null>(null);

  const [activePage, setActivePage] = useState(0);
  const [pageCount, setPageCount] = useState(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const update = () => {
      const pages = Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth));
      const current = Math.round(el.scrollLeft / el.clientWidth);

      setPageCount(pages);
      setActivePage(current);
    };

    update();
    el.addEventListener("scroll", update);
    window.addEventListener("resize", update);

    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [data]);

  const scrollToPage = (index: number) => {
    const el = scrollRef.current;
    if (!el) return;

    targetScrollLeft.current = el.clientWidth * index;

    el.scrollTo({
      left: el.clientWidth * index,
      behavior: "smooth",
    });
  };

  const scrollByPage = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.82, behavior: "smooth" });
  };

  const stopAnimation = () => {
    if (animationFrame.current !== null) {
      cancelAnimationFrame(animationFrame.current);
      animationFrame.current = null;
    }
  };

  const animateScroll = () => {
    const el = scrollRef.current;

    if (!el) {
      animationFrame.current = null;
      return;
    }

    const delta = targetScrollLeft.current - el.scrollLeft;

    if (Math.abs(delta) < 0.5) {
      el.scrollLeft = targetScrollLeft.current;
      animationFrame.current = null;
      return;
    }

    el.scrollLeft += delta * 0.18;
    animationFrame.current = requestAnimationFrame(animateScroll);
  };

  const startAnimation = () => {
    if (animationFrame.current !== null) {
      return;
    }

    animationFrame.current = requestAnimationFrame(animateScroll);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;

    // Don't drag when clicking card/button.
    if (target.closest("a") || target.closest("button")) {
      return;
    }

    if (e.button !== 0) {
      return;
    }

    const el = scrollRef.current;
    if (!el) return;

    isDragging.current = true;
    startX.current = e.clientX;
    scrollLeft.current = el.scrollLeft;
    targetScrollLeft.current = el.scrollLeft;

    el.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !isDragging.current) {
      return;
    }

    const move = e.clientX - startX.current;
    targetScrollLeft.current = scrollLeft.current - move;
    startAnimation();
  };

  const stopDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;

    isDragging.current = false;
    stopAnimation();

    if (el?.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;

    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    }
  };

  if (isLoading) {
    return (
      <section aria-label="Loading recently viewed products" className="my-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-7">
        <div className="mb-5 h-7 w-56 animate-pulse rounded bg-slate-200" />
        <div className="flex gap-4 overflow-hidden">
          {[0, 1, 2, 3].map((item) => <div key={item} className="h-64 w-44 shrink-0 animate-pulse rounded-xl bg-slate-200" />)}
        </div>
      </section>
    );
  }

  if (!isArray(data) || data.length === 0) {
    return null;
  }

  return (
    <section className="relative w-full py-7 sm:py-9">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-blue-50/70 px-4 py-5 shadow-sm sm:px-7 sm:py-7">
        <div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
          <div>
            <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary-500">
              <Clock3 size={15} aria-hidden="true" /> Recently viewed
            </div>
            <Title className="!text-primary-900" title="Pick up where you left off" />
            <p className="mt-1 text-sm text-slate-500">Your browsing history, ready when you are.</p>
          </div>
          {pageCount > 1 && <div className="hidden gap-2 sm:flex">
            <button type="button" onClick={() => scrollByPage(-1)} aria-label="Scroll to previous products" className="grid size-10 place-items-center rounded-full border border-slate-200 bg-white text-primary-900 shadow-sm transition hover:border-primary-500 hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500">
              <ChevronLeft size={19} />
            </button>
            <button type="button" onClick={() => scrollByPage(1)} aria-label="Scroll to more products" className="grid size-10 place-items-center rounded-full border border-slate-200 bg-white text-primary-900 shadow-sm transition hover:border-primary-500 hover:text-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500">
              <ChevronRight size={19} />
            </button>
          </div>}
        </div>

        <div className="relative">
          <div
            ref={scrollRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopDrag}
            onPointerCancel={stopDrag}
            onPointerLeave={stopDrag}
            onWheel={handleWheel}
            aria-label="Recently viewed products"
            className="flex gap-3 overflow-x-auto scroll-smooth snap-x snap-mandatory py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden cursor-grab active:cursor-grabbing select-none sm:gap-4"
          >
            {data?.map((product) => (
              <div
                key={product.product_id}
                className="w-[calc(50%_-_0.375rem)] flex-shrink-0 snap-start sm:w-[200px] lg:w-[220px]"
              >
                <Link href={`/product/${product.url}`} draggable={false}>
                  <ProductCard imageClass="!h-28 sm:!h-40" {...(product as any)} />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {pageCount > 1 && (
          <div className="mt-4 flex justify-center gap-2" aria-label="Carousel pages">
            {Array.from({ length: pageCount }).map((_, i) => (
              <button
                key={i}
                onClick={() => scrollToPage(i)}
                aria-label={`Go to product group ${i + 1}`}
                aria-current={activePage === i ? "true" : undefined}
                className={`h-2 rounded-full transition-all ${activePage === i ? "w-8 bg-primary-500" : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
