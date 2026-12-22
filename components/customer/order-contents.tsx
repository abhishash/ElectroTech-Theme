"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { ArrowRight, ClipboardList, PackageOpen, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { OrderCard } from "@/components/customer/order-card";
import { ORDERS } from "@/lib/constants";
import { fetchHandler, methods } from "@/lib/fetch-handler";
import { isArray } from "@/lib/type-guards";
import { OrderProducts } from "@/lib/types";

export function OrdersContent() {
  const { data: session, status: sessionStatus } = useSession();
  const { data, isPending, isError, refetch } = useQuery<{ data: OrderProducts[] }>({
    queryKey: ["orders"],
    enabled: Boolean(session?.user?.accessToken),
    queryFn: () => fetchHandler({
      ...ORDERS as { endpoint: string; method: methods },
      token: session?.user?.accessToken,
    }),
  });

  const orders = data?.data ?? [];
  const isOrdersLoading = sessionStatus === "loading" || (Boolean(session?.user?.accessToken) && isPending);
  const activeCount = orders.filter((order) => !["delivered", "completed", "cancelled", "canceled"].includes((order.status || "").toLowerCase())).length;

  return (
    <div className="min-h-full bg-gradient-to-b from-primary-500/[0.035] via-slate-50 to-white px-4 py-5 pb-24 sm:px-6 sm:py-7 sm:pb-8 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-primary-500 to-primary-900 px-6 py-6 text-white shadow-lg shadow-primary-900/10 sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -right-10 -top-24 -z-10 h-56 w-56 rounded-full border-[30px] border-white/10" />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white/70"><ClipboardList className="h-4 w-4" /> Your activity</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">My orders</h1>
              <p className="mt-2 max-w-lg text-sm leading-6 text-white/80">Follow your purchases from checkout through delivery, and revisit details whenever you need them.</p>
            </div>
            <Link href="/catalog" className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-primary-900 shadow-sm transition hover:bg-white/90">
              <ShoppingBag className="h-4 w-4" /> Shop now <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <SummaryPill label="All orders" value={isOrdersLoading ? "…" : String(orders.length)} />
            <SummaryPill label="In progress" value={isOrdersLoading ? "…" : String(activeCount)} />
          </div>
        </header>

        <section className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Order history</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">Your purchases</h2>
            </div>
            {!isOrdersLoading && orders.length > 0 && <span className="rounded-full bg-primary-500/10 px-3 py-1 text-xs font-semibold text-primary-900">{orders.length} {orders.length === 1 ? "order" : "orders"}</span>}
          </div>

          {isOrdersLoading ? (
            <div className="space-y-4" role="status" aria-label="Loading orders">
              {[1, 2, 3].map((item) => <div key={item} className="h-40 animate-pulse rounded-2xl bg-slate-100" />)}
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-rose-100 bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-900">Your orders couldn’t be loaded</p>
              <p className="mt-1 text-sm text-rose-700">Please try again in a moment.</p>
              <Button variant="outline" onClick={() => void refetch()} className="mt-4 border-rose-200 bg-white text-rose-800 hover:bg-rose-100">Try again</Button>
            </div>
          ) : isArray(orders) && orders.length ? (
            <div className="space-y-4">{orders.map((order) => <OrderCard key={order.id} order={order} refetch={refetch} />)}</div>
          ) : (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-primary-500/20 bg-primary-500/[0.025] px-5 py-10 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-white text-primary-500 shadow-sm"><PackageOpen className="h-8 w-8" /></span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">No orders just yet</h3>
              <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">When you place an order, its status and delivery details will be ready for you here.</p>
              <Button asChild className="mt-5 rounded-xl bg-primary-500 text-white hover:brightness-95"><Link href="/catalog">Explore the shop <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function SummaryPill({ label, value }: { label: string; value: string }) {
  return <div className="min-w-28 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur"><p className="text-[11px] font-semibold uppercase tracking-wider text-white/65">{label}</p><p className="mt-1 text-xl font-bold">{value}</p></div>;
}
