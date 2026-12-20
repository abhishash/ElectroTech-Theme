import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  ShoppingCart,
  ArrowLeft,
  BadgePercent,
  Zap,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { imageBaseUrl } from "@/lib/constants";
import Image from "next/image";
import { CartItem } from "@/lib/types";
import { useMutation } from "@tanstack/react-query";
import { fetchHandler } from "@/lib/fetch-handler";
import { useSession } from "next-auth/react";
import { isArray } from "@/lib/type-guards";
import { RootState } from "@/redux/store";
import { addToCart, clearCart, removeFromCart } from "@/redux/slices/cartSlice";

export default function Cart() {
  const [isOpen, setIsOpen] = useState(false);
  const dispatch = useDispatch();
  const { data: session } = useSession();
  const { mutateAsync: clearCartRequest, isPending: isClearing } = useMutation({
    mutationFn: () => fetchHandler({
      endpoint: "cart/clear",
      method: "DELETE",
      token: session?.user?.accessToken,
    }),
  });

  const handleClearCart = async () => {
    try {
      const response = await clearCartRequest();
      if (response?.status) {
        dispatch(clearCart());
      }
    } catch (error) {
      console.error("Failed to clear cart", error);
    }
  };

  const {
    totalAmount,
    totalOriginalPrice,
    totalPrice,
    handlingFees,
    loading,
    items: cart,
  } = useSelector((state: RootState) => state.cart);

  return (
    <Drawer direction="right" open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <button disabled={loading} className="text-gray-900 bg-transparent relative text-sm cursor-pointer font-normal flex gap-x-1">
          <ShoppingCart className="h-5 w-5 text-gray-500" />
          {totalAmount > 0 && (
            <span className="absolute -top-2 -right-4 bg-primary-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
              {totalAmount}
            </span>
          )}
        </button >
      </DrawerTrigger>
      {
        isArray(cart) ? <DrawerContent className="h-dvh w-full max-w-none rounded-none sm:h-auto sm:w-[500px] sm:max-w-sm sm:rounded-l-lg">
          <DrawerHeader className="shadow-xl py-0 px-0">
            <div className="flex items-center justify-between px-3 py-2">
              <DrawerTitle
                onClick={() => setIsOpen(false)}
                className="flex gap-x-1 cursor-pointer group"
              >
                <ArrowLeft className="group-hover:stroke-primary-900 transition-all duration-300" />
                Cart
              </DrawerTitle>
              <button
                type="button"
                disabled={isClearing || cart.length === 0}
                onClick={(event) => {
                  event.stopPropagation();
                  void handleClearCart();
                }}
                className="text-sm font-medium text-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isClearing ? "Clearing…" : "Clear cart"}
              </button>
            </div>
            <DrawerDescription className="bg-primary-500/10 tracking-wide text-primary-500 py-3 px-3">
              Set your <strong>daily activity</strong> goal.
            </DrawerDescription>
          </DrawerHeader>

          <ScrollArea className="no-scrollbar overflow-y-auto bg-gray-50/20 px-3">

            {/* Promo Code Section */}
            {/* <div className="bg-green-50 p-2 mt-2 rounded-lg mb-4 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <BadgePercent size={40} className="fill-green-500 text-white" />
                <div className="space-y-2">
                  <p className="font-semibold text-xs text-gray-900">
                    Save ₹50 more on this order
                  </p>
                  <p className="text-xs text-gray-600">Code: ZEPBENEFIT50</p>
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              color="primary"
              className="border-green-300 cursor-pointer text-green-600 hover:text-green-700 hover:bg-green-50 font-semibold px-6 bg-transparent"
            >
              Apply
            </Button>
          </div> */}

            {/* View all coupons */}
            {/* <button className="text-sm ml-auto text-gray-700 cursor-pointer hover:text-gray-900 font-medium flex items-center gap-1 mb-4">
            View all coupons <ChevronRightIcon size={20} />
          </button> */}

            {/* Delivery Time */}
            {/* <div className="flex items-center bg-white rounded-sm shadow-xs gap-3 py-4 px-2 mb-4">
            <Zap size={20} className="text-gray-800" />
            <p className="font-semibold text-gray-900">Delivery in 6 mins</p>
          </div> */}

            {/* Product Card */}
            <ScrollArea className="h-[50vh] mt-3 pr-3">
              <div className="flex flex-col gap-y-2">
                {cart?.map((item) => (
                  <CartItemList key={item.cart_id} item={item} />
                ))}
              </div>
            </ScrollArea>

            {/* Bill Summary */}
            <div className="mt-4 rounded-md p-2 border border-gray-300/20 shadow-xs">
              <div className="flex items-center gap-2 mb-4 pb-4 border-b">
                <div className="w-5 h-5 border border-green-300/20 rounded flex items-center justify-center">
                  📋
                </div>
                <h3 className="font-bold text-gray-900">Bill summary</h3>
              </div>

              <div className="space-y-1 mb-4">
                <div className="flex justify-between text-xs">
                  <p className="text-gray-600">Item Total</p>
                  <div className="text-right">
                    {totalOriginalPrice > totalPrice && (
                      <p className="text-gray-400 line-through text-xs">
                        ₹{totalOriginalPrice.toLocaleString("en-IN")}
                      </p>
                    )}
                    <p className="font-semibold text-gray-900">
                      ₹{totalPrice.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between text-xs">
                  <p className="text-gray-600">Handling Fee</p>
                  <p className="text-primary-500 font-medium">₹{handlingFees.toLocaleString("en-IN")}</p>
                </div>

                <div className="flex justify-between text-xs">
                  <p className="text-gray-600">Delivery Fee</p>
                  <p className="text-primary-500 font-medium">Calculate In Checkout</p>
                </div>
              </div>

              <div className="border-t pt-2 flex justify-between items-center">
                <p className="font-semibold text-gray-900">To Pay</p>
                <div className="text-right">
                  {totalOriginalPrice > totalPrice && (
                    <p className="text-gray-400 line-through text-sm">
                      ₹{totalOriginalPrice.toLocaleString("en-IN")}
                    </p>
                  )}
                  <p className="text-xl font-bold text-gray-900">
                    ₹{totalPrice.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </div>

            {/* </div> */}
          </ScrollArea>
          <DrawerFooter>
            {/* Missed Something */}
            <div className="flex items-center justify-between mb-1 px-4 py-2 bg-gray-50 rounded-lg">
              <p className="font-medium text-gray-900">Missed something?</p>
              <Button
                variant="outline"
                color="primary"
                onClick={() => setIsOpen(false)}
                className="border-primary-500 cursor-pointer text-primary-500 hover:text-primary-500/90 hover:bg-green-50 font-semibold px-6 bg-transparent"
              >
                <Plus size={18} />
                Add More Items
              </Button>
            </div>
            <Link
              href={"/checkout"}
              className="cursor-pointer rounded-lg py-2 bg-primary-500 text-center text-white text-lg font-semibold"
            >
              Checkout
            </Link>
          </DrawerFooter>
        </DrawerContent> : <DrawerContent className="h-dvh w-full max-w-none rounded-none sm:h-auto sm:w-[500px] sm:max-w-sm sm:rounded-l-lg">
          <DrawerHeader className="shadow-xl py-0 px-0">
            <DrawerTitle
              onClick={() => setIsOpen(false)}
              className="flex gap-x-1 cursor-pointer group px-3 py-2!"
            >
              <ArrowLeft className="group-hover:stroke-primary-500 transition-all duration-300" />
              Cart
            </DrawerTitle>
            <DrawerDescription className="bg-primary-50/10 tracking-wide text-primary-500  py-3 px-3">
              Set your <strong>daily activity</strong> goal.
            </DrawerDescription>
          </DrawerHeader>

          <div className=" flex items-center justify-center h-full overflow-y-auto bg-gray-50/20 px-3">
            <div className="h-fit flex items-center flex-col justify-center">
              <Image src="/image.png" alt="procust-cart image" height={120} width={120} />

              <p className="text-slate-700 text-center font-semibold">There are no products in your cart at the moment.</p>
            </div>
          </div>
          <DrawerFooter>
            <Link
              href={"/"}
              onClick={() => setIsOpen(false)}
              className="cursor-pointer bg-gradient-to-r from-primary-500 to-primary-900 rounded-lg py-2 bg-primary text-center text-white text-lg font-semibold"
            >
              Browser Your products
            </Link>
          </DrawerFooter>
        </DrawerContent>
      }

    </Drawer>
  );
}


export const CartItemList = ({ item }: { item: CartItem }) => {
  // const [quantity, setQuantity] = useState(2);
  const { data: session } = useSession();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (payload: {
      product_id: string | number;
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

  const { mutateAsync: removeCartItem, isPending: isRemoveCartLoading } = useMutation({
    mutationFn: (payload: {
      cart_id: number;
    }) =>
      fetchHandler({
        endpoint: "cart/remove",
        method: "DELETE",
        data: payload,
        token: session?.user?.accessToken,
      }),
  });
  const dispatch = useDispatch();

  const setQuantity = async (type: "add" | "remove", id: string | number) => {
    try {
      await mutateAsync({
        product_id: id,
        qty: 1,
        price: (item?.price),
        type: type,
      }).then((res) => {
        if (res?.status) {
          dispatch(addToCart({ ...res?.data })); // ✅ Redux update
        }
      });
    } catch (error) {
      console.error(error);
      alert("Error adding to cart");
    }
  }

  const removeItem = async (id: number) => {
    try {
      await removeCartItem({
        cart_id: id,
      }).then((res) => {
        if (res?.status) {
          dispatch(removeFromCart(res?.remove_cart_id)); // ✅ Redux update
        }
      });
    } catch (error) {
      console.error(error);
      alert("Error adding to cart");
    }
  }
  return (
    <div key={item?.id} className="p-4 bg-primary-500/10 shadow-none">
      <div className="flex gap-4">
        <div className="w-12 h-12 relative bg-gray-400/20 rounded flex items-center justify-center flex-shrink-0">
          <button className="border cursor-pointer bg-red-500 rounded-full border-red-500 absolute -top-2 left-0" onClick={() => removeItem(item?.cart_id)} >
            <X className="size-4 text-white" />
          </button>
          <Image
            src={`${imageBaseUrl}${item?.image}`}
            alt={item?.name}
            height={80}
            width={80}
            className="max-h-18"
          />
        </div>

        <div className="flex-1">
          <h4 className="font-semibold text-xs text-gray-900">
            {item?.name}
          </h4>
        </div>

        <div className="flex flex-col items-end">
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => { item?.qty === 1 ? removeItem(item?.cart_id) : setQuantity("remove", item.product_id) }}
              disabled={isPending}
              className="w-6 h-6 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100"
            >
              <Minus size={14} />
            </button>

            <span className="w-6 text-center font-semibold">
              {item?.qty}
            </span>

            <button
              onClick={() => setQuantity("add", item.product_id)}
              disabled={isPending}
              className="w-6 h-6 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100"
            >
              <Plus size={14} />
            </button>
          </div>

          <div className="text-right">
            {Number(item?.ac_price ?? item?.product_price ?? item?.price) > Number(item?.price) && (
              <p className="text-xs text-gray-400 line-through">
                ₹{(Number(item?.ac_price ?? item?.product_price) * item.qty).toLocaleString("en-IN")}
              </p>
            )}
            <p className="font-bold text-gray-900 text-xs">
              ₹{(Number(item?.price ?? item?.product_price) * item.qty).toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
