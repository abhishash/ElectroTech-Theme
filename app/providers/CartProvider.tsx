"use client";

import { ReactNode, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCart, initializeCart } from "@/redux/slices/cartSlice";
import { AppDispatch, RootState } from "@/redux/store";

export default function CartProvider({ children }: { children: ReactNode }) {
  const dispatch = useDispatch<AppDispatch>();
  const { data: session, status } = useSession();
  const { initialized, loading } = useSelector((state: RootState) => state.cart);

  useEffect(() => {
    if (initialized || loading || status === "loading") return;

    const accessToken = session?.user?.accessToken;
    if (status === "authenticated" && accessToken) {
      dispatch(fetchCart(accessToken));
      return;
    }

    dispatch(initializeCart());
  }, [dispatch, initialized, loading, session?.user?.accessToken, status]);

  return children;
}
