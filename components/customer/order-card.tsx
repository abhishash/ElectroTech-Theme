"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Download, Package, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { OrderProducts } from "@/lib/types";
import { encodeId, formatIndianDateTime, formatPrice } from "@/lib/utils";
import { isArray } from "@/lib/type-guards";
import ReviewModal from "@/components/orders/pop-up/review-modal";
import InvoiceModal from "@/components/orders/pop-up/invoice-modal";

export function OrderCard({ order, refetch }: { order: OrderProducts; refetch: () => void }) {
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const products = isArray(order.products) ? order.products : [];
  const status = order.status || "Order placed";

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-primary-500/25 hover:shadow-md hover:shadow-primary-900/[0.04]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-500/10 text-primary-900"><Package className="h-5 w-5" /></span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">Order #{order.order_no}</p>
            <p className="mt-1 text-xs text-slate-500">{formatIndianDateTime(order.created_at)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold capitalize text-emerald-800">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100"><Check className="h-3 w-3" /></span>
            {status}
          </span>
          <Button type="button" variant="outline" size="sm" onClick={() => setInvoiceOpen(true)} className="h-8 gap-1.5 rounded-lg border-slate-200 px-2.5 text-xs text-slate-600 hover:border-primary-500/30 hover:text-primary-900">
            <Download className="h-3.5 w-3.5" /> Invoice
          </Button>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-5">
        {products.length ? (
          <div className="flex flex-wrap gap-2">
            {products.slice(0, 3).map((product) => (
              <span key={product.id} className="inline-flex max-w-full items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-primary-500 shadow-sm"><Package className="h-3.5 w-3.5" /></span>
                <span className="max-w-[180px] truncate">{product.name}</span>
              </span>
            ))}
            {products.length > 3 && <span className="inline-flex items-center rounded-xl bg-primary-500/5 px-3 py-2 text-xs font-semibold text-primary-900">+{products.length - 3} more</span>}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Order items and details are available in the order view.</p>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-3">
          <p className="text-lg font-bold text-slate-900">{formatPrice(order.final_amount, "INR")}</p>
          {Number(order.total_amount) > Number(order.final_amount) && <p className="text-xs text-slate-400 line-through">{formatPrice(order.total_amount, "INR")}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {order.order_rating?.rating ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-2 text-xs font-semibold text-amber-800"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" /> Rated {order.order_rating.rating}/5</span>
          ) : <ReviewModal orderId={order.id} refetch={refetch} />}
          <Link href={`/customer/orders/${encodeId(order.id)}`} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary-500 px-3 text-xs font-semibold text-white transition hover:brightness-95">
            Order details <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
      {invoiceOpen && <InvoiceModal orderId={String(order.id)} isOpen={invoiceOpen} onClose={() => setInvoiceOpen(false)} />}
    </article>
  );
}
