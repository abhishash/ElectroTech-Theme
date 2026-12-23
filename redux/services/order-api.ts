import { InvoiceData, InvoiceResponse } from "@/components/orders/types";
import { baseQuery } from "@/lib/api/baseQuery";
import { Order, OrderDetailsResponse } from "@/types/service/order.types";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getSession } from "next-auth/react";

interface UpdatePaymentStatusPayload {
    payment_id: string;
    order_id: string;
    status: "success" | "failed";
  }
  
  interface UpdatePaymentStatusResponse {
    success: boolean;
    message: string;
    data?: any;
  }
  
const APIENDPOINT = process.env.API_ENDPOINT;

export const ordersApi = createApi({
    reducerPath: "ordersApi",

    baseQuery,

    tagTypes: ["recently_view"],

    endpoints: (builder) => ({

        // GET PRODUCTS
        getOrdersDetails: builder.query<Order, number>({
            query: (orderId) => ({
                url: `orders/details/${orderId}`,
                method: "GET",
            }),
            transformResponse: (response: OrderDetailsResponse) => response.data,
        }),

        // GET PRODUCTS
        getInvoiceDetails: builder.query<InvoiceData, number>({
            query: (orderId) => ({
                url: `orders/${orderId}/invoice`,
                method: "GET",
            }),
            transformResponse: (response: InvoiceResponse) => response.data,
        }),

        updatePaymentStatus: builder.mutation<
            UpdatePaymentStatusResponse,
            UpdatePaymentStatusPayload
        >({
            query: (body) => ({
                url: "orders/success",
                method: "POST",
                body,
            }),
        }),


    }),
});


export const {
    useGetOrdersDetailsQuery,
    useGetInvoiceDetailsQuery,
    useUpdatePaymentStatusMutation
} = ordersApi;
