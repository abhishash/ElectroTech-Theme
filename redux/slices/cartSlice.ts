import { CART_DETAILS } from "@/lib/constants";
import { fetchHandler, methods } from "@/lib/fetch-handler";
import {
  CartItem,
  CartItemPayload,
  CartState,
} from "@/lib/types";

import {
  createSlice,
  createAsyncThunk,
  PayloadAction,
} from "@reduxjs/toolkit";

// ✅ Add initialized flag
const initialState: CartState = {
  items: [],
  totalAmount: 0,
  handlingFees: 0,
  totalPrice: 0,
  totalOriginalPrice: 0,
  delhiveryCharge: "0",
  loading: false,
  initialized: false,
};

const toAmount = (...values: Array<string | number | null | undefined>) => {
  const value = values.find((candidate) => candidate !== undefined && candidate !== null && candidate !== "");
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount : 0;
};

const normalizeCartItem = (item: CartItem | CartItemPayload): CartItem => {
  const qty = toAmount(item.qty);
  const unitPrice = item.product_price !== undefined && item.product_price !== null && item.product_price !== ""
    ? toAmount(item.product_price)
    : toAmount(item.price) / Math.max(qty, 1);

  return {
    ...item,
    qty,
    price: unitPrice,
    ac_price: toAmount(item.ac_price, item.product_price, item.price),
  };
};

const recalculateCartTotals = (state: CartState) => {
  state.totalAmount = state.items.reduce((total, item) => total + Number(item.qty || 0), 0);
  state.totalPrice = state.items.reduce(
    (total, item) => total + toAmount(item.price, item.product_price) * Number(item.qty || 0),
    0,
  );
  state.totalOriginalPrice = state.items.reduce(
    (total, item) => total + toAmount(item.ac_price, item.product_price, item.price) * Number(item.qty || 0),
    0,
  );
};

// 🔥 Fetch cart only once
export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (accessToken:
    string
  ) => {
    const res = await fetchHandler({
      endpoint: CART_DETAILS?.endpoint,
      method: CART_DETAILS?.method as methods,
      token: accessToken
    });

    // 👉 IMPORTANT: return correct shape
    return res;
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {
    setCartLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },

    initializeCart(state) {
      state.initialized = true;
      state.loading = false;
    },

    addToCart: (state, action: PayloadAction<CartItemPayload>) => {
      const existIndex = state.items.findIndex(
        (item) =>
          item.cart_id === action.payload.cart_id ||
          Number(item.product_id) === Number(action.payload.product_id)
      );

      if (existIndex !== -1) {
        state.items[existIndex] = normalizeCartItem({
          ...state.items[existIndex],
          ...action.payload,
        });
      } else {
        state.items.push(normalizeCartItem(action.payload));
      }

      // ✅ Recalculate total qty
      recalculateCartTotals(state);

      // ✅ Recalculate Subtotal total Price
    },

    removeFromCart: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter(
        (item) => item.cart_id !== action.payload
      );



      // ✅ Recalculate total qty
      recalculateCartTotals(state);

      // ✅ Recalculate Subtotal total Price
    },

    setCart(
      state,
      action: PayloadAction<{ total: number; data: CartItem[] }>
    ) {
      state.items = action.payload.data.map(normalizeCartItem);
      recalculateCartTotals(state);
    },

    updateQty: (
      state,
      action: PayloadAction<{ id: number; qty: number }>
    ) => {
      const { id, qty } = action.payload;

      const item = state.items.find(
        (i) => i.cart_id === id
      );

      if (item) {
        item.qty = qty;
      }

      recalculateCartTotals(state);

      // ✅ Recalculate Subtotal total Price
    },

    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.totalPrice = 0;
      state.totalOriginalPrice = 0;
      state.loading = false;
      state.initialized = true;
    },
  },

  // ✅ FIXED: extraReducers OUTSIDE reducers
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        const res = action.payload;
        console.log(res);

        // 🔥 adjust based on your API response
        state.items = (Array.isArray(res?.data) ? res.data : []).map(normalizeCartItem);
        recalculateCartTotals(state);
        state.delhiveryCharge = res?.delhivery_charge || 0;
        state.handlingFees = res?.handling_fee || 0;
        state.loading = false;
        state.initialized = true;
      })
      .addCase(fetchCart.rejected, (state) => {
        state.loading = false;
        state.initialized = true;
      });
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQty,
  clearCart,
  setCart,
  setCartLoading,
  initializeCart,
} = cartSlice.actions;

export default cartSlice.reducer;
