"use client";

import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ProductCard } from "@/components/elements/product-card";
import { fetchHandler } from "@/lib/fetch-handler";
import { ProductDataTypesList, ProductTypes } from "@/lib/types";
import { useCatalogPrice } from "@/components/elements/product/filter/catalog-price-context";

interface CatalogProductGridProps {
  initialProducts: ProductTypes[];
  initialHasMore?: boolean;
  endpoint: string;
}

export function CatalogProductGrid({ initialProducts, initialHasMore, endpoint }: CatalogProductGridProps) {
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const { bounds, priceRange } = useCatalogPrice();
  const isDefaultRange = priceRange[0] === bounds[0] && priceRange[1] === bounds[1];
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isError } = useInfiniteQuery({
    queryKey: ["catalog-products", endpoint, priceRange[0], priceRange[1]],
    initialPageParam: 1,
    initialData: isDefaultRange ? {
      pages: [{ status: true, data: initialProducts, categories: [], has_more: initialHasMore }],
      pageParams: [1],
    } : undefined,
    queryFn: ({ pageParam }) =>
      fetchHandler<ProductDataTypesList>({
        endpoint,
        method: "GET",
        params: {
          page: pageParam,
          min_price: priceRange[0],
          max_price: priceRange[1],
        },
      }),
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.has_more === false) return undefined;
      return lastPage.data?.length ? pages.length + 1 : undefined;
    },
  });

  const pages = data?.pages ?? [];
  const products = pages.flatMap((page) => page.data ?? []);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasNextPage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) void fetchNextPage();
      },
      { rootMargin: "400px 0px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  if (!products.length && isError) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-border bg-card">
        <p className="text-lg font-medium">No products found</p>
        <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
      </div>
    );
  }

  if (!products.length) {
    return (
      <div role="status" className="py-12 text-center text-sm text-muted-foreground">
        Loading products…
      </div>
    );
  }

  return (
    <>
      <p className="mb-6 text-sm text-muted-foreground">
        Showing {products.length} product{products.length === 1 ? "" : "s"}
      </p>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4 2xl:grid-cols-5">
        {products.map((product, index) => (
          <ProductCard key={`${product.url}-${index}`} {...product} />
        ))}
      </div>
      <div ref={loadMoreRef} aria-hidden="true" className="h-1" />
      {isFetchingNextPage && (
        <p role="status" className="py-6 text-center text-sm text-muted-foreground">
          Loading more products…
        </p>
      )}
      {!hasNextPage && !isFetchingNextPage && (
        <p className="py-6 text-center text-sm text-muted-foreground">No more products</p>
      )}
      {isError && (
        <p role="status" className="py-6 text-center text-sm text-muted-foreground">
          Could not load more products. Scroll to retry.
        </p>
      )}
    </>
  );
}
