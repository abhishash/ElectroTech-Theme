"use client";

import Image from "next/image";
import { Heart, Star } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { ProductTypes } from "@/lib/types";
import { useSession } from "next-auth/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchHandler } from "@/lib/fetch-handler";
import { useDispatch, useSelector } from "react-redux";
import clsx from "clsx";
import { addToCart } from "@/redux/slices/cartSlice";
import type { RootState } from "@/redux/store";
import LoginModal from "../customer/modal/LoginModal";
import { signIn } from "next-auth/react";
import { FieldValues } from "react-hook-form";
import { toast } from "sonner";
import { WISHLIST } from "@/lib/constants";

interface WishlistEntry {
  id?: number | string;
  product_id?: number | string;
  product?: { id?: number | string; product_id?: number | string };
}

interface WishlistResponse {
  data?: WishlistEntry[];
}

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
  imageClass,
  cart_qty,
  is_in_cart,
  is_in_wishlist,
  rating,
  review_count,
  rating_users_count,
}: ProductTypes) {
  const [openLogin, setOpenLogin] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(Boolean(is_in_wishlist));
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const discountPercent = Math.round(
    ((parseFloat(ac_price) - parseFloat(price)) / parseFloat(ac_price)) * 100,
  );
  const maxQuantity = stock == null ? Number.POSITIVE_INFINITY : Math.max(0, Number(stock));
  const isOutOfStock = in_stock ? Number(in_stock) === 0 || maxQuantity === 0 : true;
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const accessToken = session?.user?.accessToken;
  const dispatch = useDispatch();
  const cartQty = useSelector((state: RootState) => {
    const cartItem = state.cart.items.find((item) => Number(item.product_id) === id);
    if (cartItem) return Number(cartItem.qty);
    return state.cart.initialized ? 0 : is_in_cart ? Number(cart_qty ?? 0) : 0;
  });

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

  const { mutateAsync: wishlistMutation, isPending: isWishlistPending } = useMutation({
    mutationFn: async (type: "add" | "remove") => {
      const response = await fetchHandler({
        endpoint: `${WISHLIST.endpoint}/${type}`,
        method: "POST",
        data: { product_id: id, type },
        token: accessToken,
        revalidate: 0,
      });
      if (response?.status === false) {
        throw new Error(response?.message || "Could not update wishlist");
      }
      return response;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["wishlist", accessToken] });
    },
  });
  const handleAddToCart = async (product_id: number) => {
    if (cartQty >= maxQuantity) {
      toast.info("Maximum available quantity is already in your cart.");
      return;
    }

    if (!session?.user?.accessToken) {
      setOpenLogin(true);
      return;
    }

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

  const handleCartQuantity = async (type: "add" | "remove") => {
    if (type === "add" && cartQty >= maxQuantity) {
      toast.info("Maximum available quantity is already in your cart.");
      return;
    }

    if (!session?.user?.accessToken) {
      setOpenLogin(true);
      return;
    }

    try {
      const response = await mutateAsync({ product_id: id, qty: 1, type });
      if (response?.status) {
        dispatch(addToCart({ ...response.data }));
      }
    } catch (error) {
      console.error(error);
      alert("Error updating cart");
    }
  };

  const handleWishlistClick = async () => {
    if (!session?.user?.accessToken) {
      setOpenLogin(true);
      return;
    }

    try {
      await wishlistMutation(isWishlisted ? "remove" : "add");
      setIsWishlisted(!isWishlisted);
      toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update wishlist");
    }
  };

  const handleLogin = async (data: FieldValues) => {
    setIsLoggingIn(true);
    try {
      const response = await signIn("credentials", {
        username: data.email,
        password: data.password,
        redirect: false,
        callbackUrl: window.location.href,
      });

      if (response?.ok) {
        toast.success("Login successful. You can now continue shopping.");
        setOpenLogin(false);
      } else {
        toast.warning(response?.error || "Invalid email or password");
      }
    } catch {
      toast.warning("Something went wrong");
    } finally {
      setIsLoggingIn(false);
    }
  };
  return (
    <div
      className={`group flex h-full w-42 shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow md:w-48 ${isOutOfStock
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
          type="button"
          onClick={handleWishlistClick}
          disabled={isWishlistPending}
          aria-label={isWishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
          className="absolute right-2 top-2 rounded-full bg-white p-1.5 shadow-sm transition-shadow hover:shadow-md disabled:cursor-wait disabled:opacity-60"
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
        ) : cartQty > 0 ? (
          <div className="absolute bottom-2 right-2 flex items-center gap-2 rounded-full bg-primary-900 px-2 py-1 text-xs font-bold text-white">
            <button
              type="button"
              aria-label={`Remove one ${name} from cart`}
              disabled={isPending}
              onClick={() => handleCartQuantity("remove")}
              className="size-5 rounded-full hover:bg-white/20 disabled:opacity-50"
            >
              −
            </button>
            <span aria-live="polite">{cartQty}</span>
            <button
              type="button"
              aria-label={`Add one ${name} to cart`}
              disabled={isPending || cartQty >= maxQuantity}
              onClick={() => handleCartQuantity("add")}
              className="size-5 rounded-full hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              +
            </button>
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
        <div
          className="mt-auto flex items-center gap-1"
          aria-label={`${Number(rating ?? 0).toFixed(1)} out of 5, ${Number(rating_users_count ?? 0)} ratings, ${Number(review_count ?? 0)} reviews`}
        >
          <Star size={12} className="fill-primary-500 text-primary-500" />
          <span className="text-xs font-bold text-slate-900">
            {Number(rating ?? 0).toFixed(1)}
            <span className="font-normal text-slate-600">
              {` · ${Number(rating_users_count ?? 0)} ratings · ${Number(review_count ?? 0)} reviews`}
            </span>
          </span>
        </div>
      </div>
      <LoginModal
        open={openLogin}
        setOpen={setOpenLogin}
        onLogin={handleLogin}
        isLoading={isLoggingIn}
      />
    </div>
  );
}
