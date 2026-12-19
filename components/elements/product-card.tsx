"use client";

import Image from "next/image";
import { Heart, Star } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { ProductTypes } from "@/lib/types";
import { useSession } from "next-auth/react";
import { useMutation } from "@tanstack/react-query";
import { fetchHandler } from "@/lib/fetch-handler";
import { useDispatch } from "react-redux";
import clsx from "clsx";
import { addToCart } from "@/redux/slices/cartSlice";

export function ProductCard({
  url,
  name,
  image,
  price,
  ac_price,
  stock,
  in_stock,
  short_description,
  summer_id,
  slug,
  discount,
  brand,
  id,
  imageClass
}: ProductTypes) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const discountPercent = Math.round(
    ((parseFloat(ac_price) - parseFloat(price)) / parseFloat(ac_price)) * 100,
  );
  const isOutOfStock = in_stock ? Number(in_stock) === 0 : true;;
  const { data: session } = useSession();
  const dispatch = useDispatch();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (payload: {
      product_id: number;
      qty: number;
      type: "custom" | "remove" | "add";
    }) =>
      fetchHandler({
        endpoint: "cart/add",
        method: "POST",
        data: payload,
        token: session?.user?.accessToken,
      }),
  });
  const handleAddToCart = async (product_id: number) => {
    try {
      await mutateAsync({
        product_id: product_id,
        qty: 1,
        type: "add",
      }).then((res) => {
        if (res?.status) {
          dispatch(addToCart({ ...res?.data })); // ✅ Redux update
        }
      });
    } catch (error) {
      console.error(error);
      alert("Error adding to cart");
    }
  };
  return (
    <div
      className={`group flex h-full w-36 shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow md:w-48 ${isOutOfStock
        ? "opacity-60 cursor-not-allowed pointer-events-none"
        : "hover:shadow-md"
        }`}
    >
      {/* Image Container */}
      <div className={`relative flex h-32 items-center justify-center overflow-hidden sm:h-36 ${imageClass}`}>
        <Image
          src={`${process.env.ASSET_ENDPOINS}${image}` || "/placeholder.svg"}
          alt={name}
          width={160}
          height={160}
          className="h-full w-full object-contain p-2 transition-transform duration-300 ease-out group-hover:scale-105"
        />

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <div className="absolute left-2 top-2 rounded bg-primary-500 px-1.5 py-1 text-[10px] font-bold text-white">
            {discountPercent}% OFF
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={() => setIsWishlisted(!isWishlisted)}
          aria-label={isWishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
          className="absolute right-2 top-2 rounded-full bg-white p-1.5 shadow-sm transition-shadow hover:shadow-md"
        >
          <Heart
            className={
              isWishlisted ? "size-4 fill-red-500 text-red-500" : "size-4 text-slate-400"
            }
          />
        </button>

        {isOutOfStock ? (
          <div className="absolute bottom-2 right-2 rounded-full bg-red-500/90 px-2 py-1 text-[10px] font-bold text-white">
            OUT OF STOCK
          </div>
        ) : (
          <button disabled={isPending} onClick={() => handleAddToCart(id)} className="absolute bottom-2 right-2 cursor-pointer rounded-full bg-primary-900 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-primary-900/80">
            {isPending ? <div className="py-1"><div className='flex space-x-0.5 justify-center items-center  h-fit'>
              <span className='sr-only'>Loading...</span>
              <div className={clsx('size-1.5 rounded-full animate-bounce [animation-delay:-0.3s]', "bg-white")}></div>
              <div className={clsx('size-2 rounded-full animate-bounce [animation-delay:-0.15s]', "bg-white")}></div>
              <div className={clsx('size-1.5 rounded-full animate-bounce', "bg-white")}></div>
            </div></div> : "ADD"}
          </button>
        )}

      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-2">
        {/* Price */}
        <div className="my-1 flex flex-wrap items-center gap-1">
          <span className="rounded bg-primary-500 px-1.5 py-1 text-xs font-bold text-white">
            ₹{price}
          </span>
          <span className="text-xs text-slate-500 line-through">
            ₹{ac_price}
          </span>
        </div>

        {/* Title */}
        <Link href={`/product/${url}`} className="mb-2">
          <h3 className="mb-1 h-9 line-clamp-2 text-xs font-bold text-slate-900">
            {name}
          </h3>
          {
            !isOutOfStock ? <p className="mb-2 text-[11px] font-semibold text-primary-500">{stock ?? 0} <span className="text-black">Quantity</span> </p> : null
          }

        </Link>

        {/* Rating */}
        <div className="mt-auto flex items-center gap-1">
          <Star size={12} className="fill-primary-500 text-primary-500" />
          <span className="text-xs font-bold text-slate-900">
            {/* {rating} */} 4.5
            <span className="text-slate-600">
              {" "} (46)
              {/* ({reviewCount.toLocaleString()}) */}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}