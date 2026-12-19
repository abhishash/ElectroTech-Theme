"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { imageBaseUrl } from "@/lib/constants";

interface Brand {
  id: number;
  name: string;
  image: string;
  url: string;
}

interface BrandCarouselProps {
  title?: string;
  brands: Brand[];
}

export function BrandCarousel({ title = "Brands you love", brands }: BrandCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true,
    loop: brands.length > 4,
  });
  const animationRef = useRef<number | null>(null);
  const pausedRef = useRef(false);

  const stopAutoScroll = useCallback(() => {
    pausedRef.current = true;
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const startAutoScroll = useCallback(() => {
    if (!emblaApi || pausedRef.current || animationRef.current !== null) return;
    const engine = emblaApi.internalEngine();
    const animate = () => {
      if (pausedRef.current) return;
      engine.location.add(-0.35);
      engine.translate.to(engine.location.get());
      animationRef.current = requestAnimationFrame(animate);
    };
    animationRef.current = requestAnimationFrame(animate);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || brands.length < 5) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      if (reducedMotion.matches) stopAutoScroll();
      else {
        pausedRef.current = false;
        startAutoScroll();
      }
    };
    syncMotion();
    reducedMotion.addEventListener("change", syncMotion);
    return () => {
      reducedMotion.removeEventListener("change", syncMotion);
      stopAutoScroll();
    };
  }, [emblaApi, brands.length, startAutoScroll, stopAutoScroll]);

  const resumeAutoScroll = () => {
    pausedRef.current = false;
    startAutoScroll();
  };

  return (
    <section className="w-full px-4 py-8 sm:py-6" aria-label="Featured brands">
      <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-primary-500">Shop with confidence</p>
          <h2 className="text-xl font-bold tracking-tight text-primary-900 sm:text-2xl">{title}</h2>
        </div>
        <span className="hidden text-sm text-slate-500 sm:block">{brands.length} trusted names</span>
      </div>

      <div
        ref={emblaRef}
        className="overflow-hidden"
        onMouseEnter={stopAutoScroll}
        onMouseLeave={resumeAutoScroll}
        onFocusCapture={stopAutoScroll}
        onBlurCapture={resumeAutoScroll}
        onTouchStart={stopAutoScroll}
        onTouchEnd={resumeAutoScroll}
      >
        <div className="flex touch-pan-y gap-3 sm:gap-4 [&>*:last-child]:mr-4">
          {brands.map((brand, index) => (
            <Link
              key={brand.id ?? `${brand.name}-${index}`}
              href={brand.url ? `/catalog/${brand.url}` : "/"}
              aria-label={`Shop ${brand.name}`}
              className="group flex min-w-0 basis-36 shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border border-primary-500/80 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary-500/30 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 sm:basis-48 sm:gap-1 sm:p-4"
            >
              <span className="relative flex h-16 w-full items-center justify-center sm:h-20">
                <Image
                  src={`${imageBaseUrl ?? ""}${brand.image}`}
                  alt={brand.name}
                  fill
                  sizes="(max-width: 640px) 144px, 192px"
                  className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                />
              </span>
              <span className="max-w-full truncate text-xs font-semibold text-primary-900 transition-colors group-hover:text-primary-700 sm:text-sm">
                {brand.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
