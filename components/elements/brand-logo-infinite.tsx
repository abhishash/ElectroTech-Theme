"use client";

import { useQuery } from "@tanstack/react-query";
import { BrandCarousel } from "./brand-carousel";
import { fetchHandler, methods } from "@/lib/fetch-handler";
import { BRAND_LOGOS } from "@/lib/constants";
import { ShopByBrand } from "./shop-by-brand";

interface Brand {
  id: number;
  name: string;
  image: string;
  url: string;
}

interface BrandLogoInfiniteProps {
  isCatelogPage?: boolean;
}

export function BrandLogoInfinite({ isCatelogPage = false }: BrandLogoInfiniteProps) {
  const { data, isPending, isError } = useQuery<{ data: Brand[] }>({
    queryKey: ["brands"],
    queryFn: () =>
      fetchHandler({
        ...(BRAND_LOGOS as { endpoint: string; method: methods }),
      }),
  });

  if (isPending) {
    return (
      <section aria-label="Featured brands" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
            <div className="h-7 w-48 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
        <div className="flex gap-3 overflow-hidden sm:gap-4">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-24 min-w-36 animate-pulse rounded-2xl border border-slate-100 bg-slate-100 sm:h-28 sm:min-w-48" />
          ))}
        </div>
      </section>
    );
  }

  if (isError || !data?.data?.length) return null;

  if (isCatelogPage) return <ShopByBrand brands={data.data} />;

  return <BrandCarousel brands={data.data} />;
}
