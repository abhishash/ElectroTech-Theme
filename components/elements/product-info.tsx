"use client";

import {
  Heart,
  Minus,
  Plus,
  Share2,
  ShoppingBasket,
  ShoppingCart,
  Star,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "../ui/button";
import { useState } from "react";
import { Product } from "@/lib/types";
import Link from "next/link";
import { toast } from "sonner";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useMutation } from "@tanstack/react-query";
import { fetchHandler } from "@/lib/fetch-handler";
import { useDispatch } from "react-redux";
import { signIn, useSession } from "next-auth/react";
import { Input } from "../ui/input";
import { Field, FieldLabel } from "../ui/field";
import { FieldValues, useForm } from "react-hook-form";
import { formatPrice } from "@/lib/utils";
import { addToCart } from "@/redux/slices/cartSlice";
import { isObject } from "@/lib/type-guards";
import LoginModal from "../customer/modal/LoginModal";

interface ProductInfoProps {
  product: Product;
  productUrl: string;
}

export default function ProductInfo({ product, productUrl, }: ProductInfoProps) {
  const dispatch = useDispatch();
  const [isFavorite, setIsFavorite] = useState(false);
  const [openLogin, setOpenLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();

  const discountPercentage = Math.round(
    ((parseFloat(product.ac_price) - parseFloat(product.price)) /
      parseFloat(product.ac_price)) *
    100,
  );

  const { mutateAsync, isPending } = useMutation({
    mutationFn: (payload: {
      product_id: number;
      qty: number;
      price: number;
      type: "custom" | "remove" | "add";
    }) =>
      fetchHandler({
        endpoint: "cart/add",
        method: "POST",
        data: payload,
        token: session?.user?.accessToken,
      }),
  });



  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      qty: 1
    }
  });

  const handleAddToCart = async (data: FieldValues) => {
    if (!isObject(session?.user)) {
      setOpenLogin(true);
      return;
    }
    try {
      await mutateAsync({
        product_id: product?.id,
        qty: data?.qty || 1,
        price: parseInt(product?.ac_price),
        type: "custom",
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

  const handleLogin = async (data: FieldValues) => {

    setLoading(true);

    try {
      const response = await signIn("credentials", {
        username: data.email,
        password: data.password,
        redirect: false,
        callbackUrl: "/",
      });

      if (response?.ok) {
        toast.success("Login successful");
        // Submit the form after successful login
        await handleSubmit(handleAddToCart)();
      } else {
        toast.warning(response?.error);
      }

    } catch (err) {
      toast.warning("Something went wrong");
    } finally {
      setOpenLogin(false);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Brand and Title */}
      <div>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link className="text-base" href={`/product/${productUrl}`}>
                  {product?.brand_name}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            {product?.sub_category_url && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      className="text-base"
                      href={`/catalog/${product?.sub_category_url}`}
                    >
                      {product?.sub_category?.toUpperCase()}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            {product?.category && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink>
                    <Link
                      href={`/catalog/${product?.category_url}`}
                      className="text-primary text-base"
                    >
                      {product?.category?.toUpperCase()}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex justify-between items-start">
          <h1 className="mt-2 text-xl font-bold text-foreground">
            {product.name}
          </h1>
          <Button
            variant="ghost"
            size="lg"
            className="cursor-pointer"
            onClick={() => setIsFavorite(!isFavorite)}
          >
            <Heart
              className={`h-5 w-5 ${isFavorite ? "fill-primary-500 stroke-primary-500" : ""}`}
            />
          </Button>
        </div>

        <div className="flex items-center gap-x-2 mt-1">
          {/* Rating */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-primary-500 text-primary-500" />
              <span className="font-semibold text-foreground">
                {product?.rating ?? 0}
              </span>
            </div>
            <span className="text-sm text-muted-foreground">
              ({product?.review ?? 0} reviews)
            </span>
          </div>
        </div>
      </div>
      <div className="">
        {/* Product Details */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground text-base">SKU:</span>
            <span className="font-medium text-foreground text-base">
              {product.sku}
            </span>
          </div>
        </div>
      </div>
      {/* Price */}
      <div className="flex items-center gap-4">
        <div className="flex items-baseline gap-2">
          <span className="text-xl font-bold text-foreground">
            {formatPrice(parseInt(product.price), "INR")}
          </span>
          <span className="text-base text-muted-foreground line-through">
            {formatPrice(parseInt(product.ac_price), "INR")}
          </span>
        </div>
        <Badge className="bg-red-100 text-red-800">
          {discountPercentage}% OFF
        </Badge>
      </div>
      {/* Stock Status */}
      <div className="flex items-center gap-2">
        <div
          className={`h-3 w-3 rounded-full ${parseInt(product?.in_stock) ? "bg-primary-500" : "bg-red-500"}`}
        />
        <span
          className={`font-semibold ${parseInt(product?.in_stock) ? "text-primary-500" : "text-red-600"}`}
        >
          {parseInt(product?.in_stock) ? "In Stock" : "Out of Stock"}
        </span>
      </div>
      <div className="space-y-4">
        {/* Stock Info */}
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-gray-600">
            Available:
            <span className="ml-2 text-primary-500 font-bold">
              {product?.stock} in stock
            </span>
          </p>
        </div>

        {/* Quantity + Add To Cart */}
        <form
          onSubmit={handleSubmit(handleAddToCart)}
          className="flex flex-row gap-4"
        >
          {/* Quantity Selector */}
          <div className="flex items-center border border-primary-500 rounded-xl overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => setValue("qty", Math.max(1, Number(watch("qty")) - 1))}
              className="px-4 cursor-pointer py-0 bg-gray-50 hover:bg-gray-100 transition text-lg font-semibold"
            >
              −
            </button>

            <input
              {...register("qty")}
              type="number"
              min={1}
              max={Number(product?.stock) || 1}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                }
              }}
              onChange={(e) => {
                const value = Number(e.target.value);
                const stock = Number(product?.stock) || 1;

                if (value > stock) {
                  setValue("qty", stock);
                  toast.warning(`Oops! Only ${product?.stock} left in stock 🚀`, {
                    description: "Grab it before it's gone!",
                  });
                  return;
                }

                if (value < 1 || !value) {
                  setValue("qty", 1);
                  return;
                }

                setValue("qty", value);
              }}
              className="
    w-12
    text-center
    border-0
    !outline-0
    !focus:ring-0
    text-sm
    font-medium
  "
            />

            <button
              type="button"
              disabled={Number(watch("qty")) >= Number(product?.stock)}
              onClick={() => {
                const currentQty = Number(watch("qty")) || 1;
                const stock = Number(product?.stock) || 1;

                setValue(
                  "qty",
                  Math.min(currentQty + 1, stock)
                );
              }}
              className="
    px-4 py-0
    cursor-pointer
    bg-gray-50
    hover:bg-gray-100
    transition
    text-lg
    font-semibold
    disabled:opacity-40
    disabled:cursor-not-allowed
  "
            >
              +
            </button>
          </div>

          {/* Add to Cart Button */}
          <Button
            size="lg"
            type="submit"
            disabled={isPending}
            className="flex items-center !cursor-pointer justify-center gap-2 bg-primary-500 hover:bg-primary-500/90 text-white font-semibold px-12! rounded-xl shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.98]"
          >
            <ShoppingCart className="h-5 w-5" />
            Add to Cart
          </Button>
        </form>

        {/* Buy Now + Share */}
        <div className="flex flex-wrap gap-4 items-center">
          <Button
            variant="outline"
            size="lg"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: product?.name,
                  text: "Check out this product!",
                  url: window.location.href,
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
              }
            }}
            className="flex items-center w-full max-w-86 !bg-white gap-2 border-2 border-primar-500  hover:bg-green-50 rounded-xl px-12 font-medium transition"
          >
            <Share2 className="h-4 w-4" />
            Share this Product
          </Button>
        </div>
      </div>

      <LoginModal
        open={openLogin}
        setOpen={setOpenLogin}
        onLogin={handleLogin}
        isLoading={loading}
      />
    </div>
  );
}
