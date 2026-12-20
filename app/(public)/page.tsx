import { CategoriesCarousel } from "@/components/elements/categories-carousel";
import { ProductCarousel } from "@/components/elements/product-carousel";
import ImageCarousel from "@/components/homepage/banner/image-carousel";
import { fetchHandler, methods } from "@/lib/fetch-handler";
import {
  CATEGORIES,
  HOME_CATEGORIES,
  HOMEPAGE_PRODUCTS,
  HOMEPAGE_SLIDERS,
  PROMATIONS,
} from "@/lib/constants";
import {
  BannerDataTypes,
  CategoryResponse,
  HomePageDataTypes,
  PermotionsTypes,
  ProductsDataTypes,
} from "@/lib/types";
import Image from "next/image";
import PromotionCarousel from "@/components/elements/promotionCarousel";
import RecentlyViewedProducts from "@/components/elements/product/RecentView/RecentViewProduct";
import { CategoryTiles } from "@/components/homepage/category-tiles";
import { BrandLogoInfinite } from "@/components/elements/brand-logo-infinite";
import { HeaderMenus } from "@/components/layout/header-menus";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";

export default async function Home() {
  const session = await getServerSession(authOptions);
  const token = session?.user?.accessToken;

  const homePageBanners = await fetchHandler<{
    data: HomePageDataTypes[];
  }>({
    ...(HOMEPAGE_SLIDERS as {
      endpoint: string;
      method: methods;
    }),
    token,
  });

  const {
    data: homePageBannerLists,
  }: {
    data: BannerDataTypes[];
  } = homePageBanners;

  const res = await fetchHandler<{
    data: ProductsDataTypes[];
  }>({
    ...(HOMEPAGE_PRODUCTS as {
      endpoint: string;
      method: methods;
    }),
    token,
  });

  const { data }: { data: ProductsDataTypes[] } = res;

  const permotionsResponse = await fetchHandler<{
    data: PermotionsTypes[];
  }>({
    ...(PROMATIONS as {
      endpoint: string;
      method: methods;
    }),
    token,
  });

  const {
    data: permotions,
  }: {
    data: PermotionsTypes[];
  } = permotionsResponse;

  const categoriesResponse = await fetchHandler<{
    data: CategoryResponse[];
  }>({
    ...(HOME_CATEGORIES as {
      endpoint: string;
      method: methods;
    }),
    token,
  });

  const { data: categoryResponse }: CategoryResponse = categoriesResponse;

  const categoryHomeResponse = await fetchHandler<CategoryResponse>({
    ...CATEGORIES as {
      endpoint: string,
      method: methods,
    },
    token,
  });


  return (
    <>
      <HeaderMenus categories={categoryHomeResponse?.data ?? []} />
      <ImageCarousel options={homePageBannerLists} />

      <CategoryTiles categories={categoryResponse} />

      <BrandLogoInfinite />

      {/* Recently View products */}
      <RecentlyViewedProducts />

      {/* Product Carousel Section */}
      {data?.map((item, index) => (
        <div
          key={index}
          className="grid grid-cols-12 gap-2 sm:gap-4 py-2 sm:pb-8"
        >
          {item?.banner ? (
            <div className="col-span-12 sm:col-span-12">
              {/* Image Container */}
              <div className="relative bg-slate-50 h-auto rounded-sm md:rounded-xl flex items-center justify-center overflow-hidden">
                <Image
                  src={
                    item?.banner
                      ? `${process.env.ASSET_ENDPOINS}${item.banner}`
                      : "/placeholder.svg"
                  }
                  alt={item?.name}
                  width={160}
                  height={160}
                  unoptimized={true}
                  className="object-contain rounded-sm md:rounded-xl w-full h-full"
                />
              </div>
            </div>
          ) : null}

          <ProductCarousel
            key={index}
            title={item?.name}
            url={item?.url}
            isBanner={item?.banner ? true : false}
            products={item?.products}
          />
        </div>
      ))}

      {/* Permotions products */}
      <div className="flex flex-col gap-y-2 sm:gap-y-6 py-2 sm:py-6">
        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-primary-900">
          Permotions
        </h2>

        <PromotionCarousel promotions={permotions} />
      </div>

      {/* Category sections */}

      {categoryResponse?.map((item, index) => (
        <CategoriesCarousel
          key={index}
          title={item?.name}
          subCategories={item?.subCategories}
        />
      ))}
    </>
  );
}
