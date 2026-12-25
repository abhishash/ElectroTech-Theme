import { CatalogProductGrid } from '@/components/elements/catalog-product-grid'
import CatalogPriceFilter from "@/components/elements/product/filter/catalog-price-filter"
import { fetchHandler, methods } from '@/lib/fetch-handler'
import { CategoryResponse, ProductDataTypesList, ProductTypes } from '@/lib/types'
import { ALL_PRODUCTS, CATEGORIES } from '@/lib/constants'
import MobileFilter from '@/components/elements/product/filter/mobile-filter'
import Categories from '@/components/elements/product/filter/categories'
import { Suspense } from 'react'
import { HeaderMenus } from '@/components/layout/header-menus'
import { BrandLogoInfinite } from '@/components/elements/brand-logo-infinite'
import { CatalogPriceProvider } from '@/components/elements/product/filter/catalog-price-context'

export default async function Products() {

  const productResponse = await fetchHandler<ProductDataTypesList>({
    ...ALL_PRODUCTS as {
      endpoint: string,
      method: methods,
    },
    params: { page: 1 },
  });


  const categoryHomeResponse = await fetchHandler<CategoryResponse>({
    ...CATEGORIES as {
      endpoint: string,
      method: methods,
    }
  });

  const categoryResponse = productResponse?.categories;
  const productList: ProductTypes[] = productResponse?.data ?? [];
  const minPrice = Number(productResponse?.min_price ?? 0);
  const maxPrice = Number(productResponse?.max_price ?? 10000);

  return (
    <>
      <HeaderMenus isProductPage={true} categories={categoryHomeResponse?.data ?? []} />
      <CatalogPriceProvider minPrice={minPrice} maxPrice={maxPrice}>
      <div className="mx-auto flex w-full max-w-[1600px] items-start gap-6 px-4 py-5 sm:px-6 lg:gap-8 lg:px-8">
        {/* Desktop Category Sidebar */}
        <aside aria-label="Catalog filters" className="hidden w-64 shrink-0 lg:block xl:w-72">
          <div className="sticky top-24 min-h-[calc(100vh-7rem)] space-y-4 overflow-y-auto rounded-xl border border-border bg-card p-3 shadow-sm">
            <CatalogPriceFilter />
            <Suspense fallback={<div className="animate-pulse rounded-lg border border-border p-4 text-sm text-muted-foreground">Loading categories…</div>}>
              <Categories categories={categoryResponse} />
            </Suspense>
            <BrandLogoInfinite isCatelogPage />
          </div>
        </aside>

        {/* Products */}
        <main className="min-w-0 flex-1">
          {/* Product grid */}
          <CatalogProductGrid
            endpoint={ALL_PRODUCTS.endpoint}
            initialProducts={productList}
            initialHasMore={productResponse?.has_more}
          />
        </main>
        {/* Mobile Category Sidebar */}
        <MobileFilter />
      </div>
      </CatalogPriceProvider>
    </>

  )
}
