import { CatalogProductGrid } from "@/components/elements/catalog-product-grid";
import CatalogPriceFilter from "@/components/elements/product/filter/catalog-price-filter";
import { CatalogPriceProvider } from "@/components/elements/product/filter/catalog-price-context";
import Categories from "@/components/elements/product/filter/categories";
import MobileFilter from "@/components/elements/product/filter/mobile-filter";
import { BrandLogoInfinite } from "@/components/elements/brand-logo-infinite";
import { HeaderMenus } from "@/components/layout/header-menus";
import { CATALOG_DETAIL, CATEGORIES } from "@/lib/constants";
import { fetchHandler, methods } from "@/lib/fetch-handler";
import { CategoryResponse, ProductDataTypesList, ProductTypes } from "@/lib/types";
import { Suspense } from "react";

export type SortOption = "featured" | "price-low" | "price-high" | "newest" | "rating";

export default async function CatalogPage({
  params,
}: {
  params: Promise<{ urlkey: string }>;
}) {
  const { urlkey } = await params;
  const endpoint = `${CATALOG_DETAIL.endpoint}/${urlkey}`;

  const [productResponse, categoryHomeResponse] = await Promise.all([
    fetchHandler<ProductDataTypesList>({
      endpoint,
      method: CATALOG_DETAIL.method as methods,
      params: { page: 1 },
    }),
    fetchHandler<CategoryResponse>({
      ...CATEGORIES as { endpoint: string; method: methods },
    }),
  ]);

  const productList: ProductTypes[] = productResponse?.data ?? [];
  const categoryResponse = productResponse?.categories ?? [];
  const minPrice = Number(productResponse?.min_price ?? 0);
  const maxPrice = Number(productResponse?.max_price ?? 10000);

  return (
    <>
      <HeaderMenus isProductPage categories={categoryHomeResponse?.data ?? []} />
      <CatalogPriceProvider minPrice={minPrice} maxPrice={maxPrice}>
        <div className="mx-auto flex w-full max-w-[1600px] items-start gap-6 px-4 py-5 sm:px-6 lg:gap-8 lg:px-8">
          <aside aria-label="Catalog filters" className="hidden w-64 shrink-0 lg:block xl:w-72">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] space-y-4 overflow-y-auto rounded-xl border border-border bg-card p-3 shadow-sm">
              <CatalogPriceFilter />
              <Suspense fallback={<div className="animate-pulse rounded-lg border border-border p-4 text-sm text-muted-foreground">Loading categories...</div>}>
                <Categories categories={categoryResponse} />
              </Suspense>
              <BrandLogoInfinite isCatelogPage />
            </div>
          </aside>

          <main className="min-w-0 flex-1">
            <CatalogProductGrid
              endpoint={endpoint}
              initialProducts={productList}
              initialHasMore={productResponse?.has_more}
            />
          </main>
          <MobileFilter />
        </div>
      </CatalogPriceProvider>
    </>
  );
}
