"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Headset,
  MapPin,
  Package,
  PackageCheck,
  ShoppingBag,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ORDERS } from "@/lib/constants";
import { fetchHandler, methods } from "@/lib/fetch-handler";
import { encodeId, formatIndianDateTime, formatPrice } from "@/lib/utils";
import { OrderProducts } from "@/lib/types";

export default function CustomerDashboardPage() {
  const { data: session, status: sessionStatus } = useSession();
  const { data, isPending, isError } = useQuery<{ data: OrderProducts[] }>({
    queryKey: ["orders", "customer-dashboard"],
    enabled: Boolean(session?.user?.accessToken),
    queryFn: () =>
      fetchHandler({
        ...ORDERS as { endpoint: string; method: methods },
        token: session?.user?.accessToken,
      }),
  });

  const orders = data?.data ?? [];
  const activeOrders = orders.filter((order) => {
    const status = order.status.toLowerCase();
    return !["delivered", "completed", "cancelled", "canceled"].includes(status);
  });
  const recentOrders = orders.slice(0, 3);
  const firstName = session?.user?.name?.trim().split(/\s+/)[0] || "there";
  const isOrdersLoading = sessionStatus === "loading" || (Boolean(session?.user?.accessToken) && isPending);

  return (
    <div className="min-h-full bg-slate-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-primary-500 via-primary-500 to-primary-900 px-6 py-7 text-white shadow-lg shadow-green-900/10 sm:px-8 sm:py-9">
          <div className="pointer-events-none absolute -right-10 -top-24 -z-10 h-64 w-64 rounded-full border-[36px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-40 -z-10 h-52 w-52 rounded-full bg-lime-200/10 blur-2xl" />
          <p className="text-sm font-medium text-green-100">Your account overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back, {firstName}</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-green-50/90 sm:text-base">
            Keep track of your orders, manage your delivery details, and get help whenever you need it.
          </p>
          <Link href="/catalog" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-green-900 shadow-sm transition hover:bg-green-50">
            <ShoppingBag className="h-4 w-4" /> Browse products <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <section aria-label="Account summary" className="grid gap-4 sm:grid-cols-2">
          <SummaryCard
            title="Total orders"
            value={isOrdersLoading ? "—" : String(orders.length)}
            description="Orders placed with us"
            icon={<Package className="h-5 w-5" />}
            tint="green"
          />
          <SummaryCard
            title="In progress"
            value={isOrdersLoading ? "—" : String(activeOrders.length)}
            description="Orders still on their way"
            icon={<Clock3 className="h-5 w-5" />}
            tint="amber"
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.8fr)]">
          <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Your activity</p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">Recent orders</h2>
              </div>
              <Link href="/customer/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-primary-700 hover:text-primary-900">
                View all <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            {isOrdersLoading ? (
              <div className="space-y-3" aria-label="Loading recent orders">
                {[1, 2].map((item) => <div key={item} className="h-[76px] animate-pulse rounded-2xl bg-slate-100" />)}
              </div>
            ) : isError ? (
              <div className="rounded-2xl bg-rose-50 px-4 py-5 text-sm text-rose-700">
                We couldn’t load your recent orders. You can try again from the orders page.
                <Link href="/customer/orders" className="ml-1 font-semibold underline">Open orders</Link>
              </div>
            ) : recentOrders.length ? (
              <div className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <Link key={order.id} href={`/customer/orders/${encodeId(order.id)}`} className="group flex items-center gap-3 py-4 first:pt-0 last:pb-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                      <PackageCheck className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="text-sm font-semibold text-slate-900">Order #{order.order_no}</p>
                        <span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-green-800">{order.status}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{formatIndianDateTime(order.created_at)}</p>
                    </div>
                    <p className="whitespace-nowrap text-sm font-semibold text-slate-900">{formatPrice(order.final_amount, "INR")}</p>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-green-700" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center rounded-2xl bg-slate-50 px-5 py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-green-700 shadow-sm">
                  <Package className="h-5 w-5" />
                </div>
                <h3 className="mt-3 font-semibold text-slate-900">Your first order starts here</h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">Once you place an order, its status and details will appear here.</p>
                <Button asChild className="mt-4 bg-primary-500 text-white hover:bg-primary-700">
                  <Link href="/catalog">Explore products</Link>
                </Button>
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Quick links</p>
              <h2 className="mt-1 text-xl font-semibold text-slate-900">Manage your account</h2>
              <div className="mt-4 space-y-2">
                <QuickLink href="/customer/addresses" icon={<MapPin className="h-4 w-4" />} title="Saved addresses" description="Manage delivery locations" />
                <QuickLink href="/customer/profile" icon={<ShoppingBag className="h-4 w-4" />} title="Profile details" description="Update your contact information" />
                <QuickLink href="/customer/support" icon={<Headset className="h-4 w-4" />} title="Customer support" description="We’re here to help" />
              </div>
            </div>
            <div className="rounded-[24px] border border-green-100 bg-gradient-to-br from-green-50 to-white p-5 sm:p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm">
                <Headset className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-semibold text-slate-900">Need a hand?</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">Get help with an order or a question about your account.</p>
              <Link href="/customer/support" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-green-800 hover:text-green-950">
                Contact support <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, description, icon, tint }: {
  title: string;
  value: string;
  description: string;
  icon: ReactNode;
  tint: "green" | "amber";
}) {
  const iconClass = tint === "green" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700";
  return (
    <div className="rounded-[22px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${iconClass}`}>{icon}</div>
      </div>
      <p className="mt-3 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function QuickLink({ href, icon, title, description }: {
  href: string;
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link href={href} className="group flex items-center gap-3 rounded-2xl p-3 transition hover:bg-slate-50">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-slate-800">{title}</span>
        <span className="mt-0.5 block truncate text-xs text-slate-500">{description}</span>
      </span>
      <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-green-700" />
    </Link>
  );
}
