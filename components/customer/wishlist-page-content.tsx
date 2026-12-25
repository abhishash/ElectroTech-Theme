"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { ArrowRight, Heart, ShoppingBag } from "lucide-react";

import { ProductCard } from "@/components/elements/product-card";
import { Button } from "@/components/ui/button";
import { WISHLIST } from "@/lib/constants";
import { fetchHandler } from "@/lib/fetch-handler";
import { ProductTypes } from "@/lib/types";

interface WishlistApiItem extends Partial<ProductTypes> {
  product_id?: number | string;
  product?: Partial<ProductTypes>;
}

interface WishlistApiResponse {
  status?: boolean;
  message?: string;
  data?: WishlistApiItem[] | { data?: WishlistApiItem[]; wishlist?: WishlistApiItem[] };
  wishlist?: WishlistApiItem[];
}

function toProduct(item: WishlistApiItem): ProductTypes | null {
  const product = item.product ?? item;
  const id = Number(product.id ?? item.product_id);
  if (!Number.isFinite(id)) return null;

  return {
    url: product.url ?? String(id),
    name: product.name ?? "Product",
    image: product.image ?? "/placeholder.svg",
    price: String(product.price ?? 0),
    ac_price: String(product.ac_price ?? product.price ?? 0),
    stock: product.stock ?? null,
    in_stock: product.in_stock ?? "1",
    summer_id: product.summer_id ?? 0,
    slug: product.slug ?? null,
    discount: product.discount ?? null,
    brand: product.brand ?? "",
    id,
    short_description: product.short_description ?? "",
    is_in_wishlist: true,
    rating: product.rating,
    review_count: product.review_count,
    rating_users_count: product.rating_users_count,
  };
}

export function WishlistPageContent() {
  const { data: session, status: sessionStatus } = useSession();
  const accessToken = session?.user?.accessToken;
  const { data, isPending, isError, refetch } = useQuery<WishlistApiResponse>({
    queryKey: ["wishlist", accessToken],
    enabled: Boolean(accessToken),
    queryFn: async () => {
      const response = await fetchHandler<undefined>({
        endpoint: WISHLIST.endpoint,
        method: "GET",
        token: accessToken,
        revalidate: 0,
      });
      if (response?.status === false) {
        throw new Error(response?.message || "Could not load your wishlist");
      }
      return response;
    },
  });

  const responseData = data?.data;
  const items = Array.isArray(responseData)
    ? responseData
    : responseData?.data ?? responseData?.wishlist ?? data?.wishlist ?? [];
  const products = items.map(toProduct).filter((product): product is ProductTypes => product !== null);
  const isLoading = sessionStatus === "loading" || (Boolean(accessToken) && isPending);

  return (
    <div className="min-h-full bg-gradient-to-b from-primary-500/[0.035] via-slate-50 to-white px-4 py-5 pb-24 sm:px-6 sm:py-7 sm:pb-8 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-primary-500 to-primary-900 px-6 py-6 text-white shadow-lg shadow-primary-900/10 sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -right-10 -top-24 -z-10 h-56 w-56 rounded-full border-[30px] border-white/10" />
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white/70">
            <Heart className="h-4 w-4" /> Saved for later
          </p>
          <div className="mt-2 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">My wishlist</h1>
              <p className="mt-2 max-w-lg text-sm leading-6 text-white/80">
                Keep the products you love in one place and come back to them anytime.
              </p>
            </div>
            {!isLoading && !isError && (
              <span className="w-fit rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white">
                {products.length} {products.length === 1 ? "item" : "items"}
              </span>
            )}
          </div>
        </header>

        <section aria-label="Wishlist products" className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          {isLoading ? (
            <div role="status" aria-label="Loading wishlist" className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {[0, 1, 2, 3].map((item) => <div key={item} className="h-64 animate-pulse rounded-xl bg-slate-100" />)}
            </div>
          ) : !accessToken ? (
            <WishlistEmptyState message="Sign in to view your wishlist." />
          ) : isError ? (
            <div className="rounded-2xl border border-rose-100 bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-900">Your wishlist couldn’t be loaded</p>
              <p className="mt-1 text-sm text-rose-700">Please try again in a moment.</p>
              <Button variant="outline" onClick={() => void refetch()} className="mt-4 border-rose-200 bg-white text-rose-800 hover:bg-rose-100">Try again</Button>
            </div>
          ) : products.length ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => <ProductCard key={product.id} {...product} />)}
            </div>
          ) : (
            <WishlistEmptyState message="Add products you love and they’ll appear here." />
          )}
        </section>
      </div>
    </div>
  );
}

function WishlistEmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-primary-500/20 bg-primary-500/[0.025] px-5 py-12 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-white text-primary-500 shadow-sm">
        <Heart className="h-8 w-8" />
      </span>
      <h2 className="mt-4 text-lg font-bold text-slate-900">Your wishlist is empty</h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">{message}</p>
      <Button asChild className="mt-5 rounded-xl bg-primary-500 text-white hover:brightness-95">
        <Link href="/catalog"><ShoppingBag className="mr-2 h-4 w-4" />Explore the shop<ArrowRight className="ml-2 h-4 w-4" /></Link>
      </Button>
    </div>
  );
}
