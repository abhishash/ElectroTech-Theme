import Link from "next/link";
import { AlertTriangle, ArrowLeft, ArrowRight, CircleHelp, CreditCard, PackageSearch } from "lucide-react";

import { Button } from "@/components/ui/button";
import { decodeId } from "@/lib/utils";

export const metadata = {
  title: "Payment not confirmed | Heaven Kart",
  description: "Check the status of your order and get help with your payment.",
};

type Props = { params: Promise<{ order_no: string }> };

export default async function PaymentFailedPage({ params }: Props) {
  const { order_no } = await params;
  let orderNumber = order_no;
  console.log(orderNumber, "--0--");
  try {
    orderNumber = decodeId(decodeURIComponent(order_no));
  } catch {
    // Keep the route value visible if it is not a valid encoded order number.
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-rose-50 via-white to-primary-500/[0.06] px-4 py-10">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full bg-rose-200/40 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-primary-500/10 blur-3xl" />

      <section className="relative w-full max-w-xl overflow-hidden rounded-[30px] border border-slate-200/80 bg-white shadow-2xl shadow-slate-900/[0.08]">
        <div className="h-2 bg-gradient-to-r from-rose-400 via-rose-500 to-primary-500" />
        <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-rose-50 text-rose-600 ring-1 ring-rose-100">
            <AlertTriangle className="h-10 w-10" strokeWidth={1.7} />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-rose-600">Payment not confirmed</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">We couldn’t complete your payment</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600 sm:text-base">
            Your order was created, but we couldn’t confirm the payment. Check the order status before trying again. If your bank shows a debit, it may take a little time for the status to update.
          </p>

          <div className="mt-7 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-primary-900 shadow-sm"><CreditCard className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-500">Order reference</p>
              <p className="mt-0.5 truncate font-bold text-slate-900">#{orderNumber}</p>
            </div>
            <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-semibold text-rose-700">Needs review</span>
          </div>

          <div className="mt-6 rounded-2xl border border-primary-500/10 bg-primary-500/[0.035] p-4 text-left">
            <p className="text-sm font-semibold text-slate-900">What to do next</p>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />Check your order status before placing another order.</li>
              <li className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />If you were charged, keep this order reference for support.</li>
            </ul>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <Button asChild className="h-11 rounded-xl bg-primary-500 font-semibold text-white hover:brightness-95">
              <Link href={`/customer/orders/${encodeURI(encodeURIComponent(order_no))}`}><PackageSearch className="mr-2 h-4 w-4" /> Check order status</Link>
            </Button>
            <Button asChild variant="outline" className="h-11 rounded-xl border-slate-200 font-semibold text-slate-700 hover:border-primary-500/30 hover:bg-primary-500/[0.035]">
              <Link href="/customer/support"><CircleHelp className="mr-2 h-4 w-4 text-primary-500" /> Get help</Link>
            </Button>
          </div>
          <Link href="/catalog" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-primary-900">
            <ArrowLeft className="h-4 w-4" /> Continue shopping <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
