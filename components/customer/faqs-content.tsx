"use client";

import Link from "next/link";
import { useGetFAQsQuery } from "@/redux/services/customer-api";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import HtmlRender from "@/components/elements/html-render";
import { ArrowRight, CircleHelp, Headset, MessageCircleQuestion, PackageSearch, Sparkles } from "lucide-react";

export function FAQsContent() {
  const { data: faqItems, isLoading, isError, refetch } = useGetFAQsQuery();

  return (
    <div className="min-h-full bg-gradient-to-b from-primary-500/[0.035] via-slate-50 to-white px-4 py-5 pb-24 sm:px-6 sm:py-7 sm:pb-8 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-primary-500 to-primary-900 px-6 py-7 text-white shadow-lg shadow-primary-900/10 sm:px-8 sm:py-9">
          <div className="pointer-events-none absolute -right-10 -top-24 -z-10 h-56 w-56 rounded-full border-[30px] border-white/10" />
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white/70"><Sparkles className="h-4 w-4" /> We’re here to help</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Customer support</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/80 sm:text-base">Find quick answers to common questions about your account, orders, and delivery.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/customer/orders" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-primary-900 shadow-sm transition hover:bg-white/90"><PackageSearch className="h-4 w-4" /> Track an order</Link>
            <a href="#frequently-asked" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"><CircleHelp className="h-4 w-4" /> Browse FAQs</a>
          </div>
        </header>

        <section id="frequently-asked" className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-900"><MessageCircleQuestion className="h-5 w-5" /></span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Help center</p>
              <h2 className="mt-0.5 text-xl font-bold text-slate-900">Frequently asked questions</h2>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3" role="status" aria-label="Loading frequently asked questions">
              {[1, 2, 3, 4].map((item) => <div key={item} className="h-16 animate-pulse rounded-2xl bg-slate-100" />)}
            </div>
          ) : isError ? (
            <div className="rounded-2xl bg-rose-50 p-6 text-center">
              <p className="font-semibold text-rose-900">We couldn’t load the help articles</p>
              <p className="mt-1 text-sm text-rose-700">Please try again shortly.</p>
              <Button variant="outline" onClick={() => void refetch()} className="mt-4 border-rose-200 bg-white text-rose-800 hover:bg-rose-100">Try again</Button>
            </div>
          ) : faqItems?.length ? (
            <Accordion type="single" collapsible className="space-y-3">
              {faqItems.map((item, index) => (
                <AccordionItem key={`${item.name}-${index}`} value={`${index}-${item.name}`} className="overflow-hidden rounded-2xl border border-slate-200 px-4 transition data-[state=open]:border-primary-500/30 data-[state=open]:bg-primary-500/[0.025] sm:px-5">
                  <AccordionTrigger className="gap-4 py-4 text-left text-sm font-semibold text-slate-800 hover:no-underline sm:text-base [&>svg]:text-primary-500">
                    <span className="flex items-start gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary-500/10 text-[11px] font-bold text-primary-900">{String(index + 1).padStart(2, "0")}</span>{item.name}</span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 pl-9 text-sm leading-7 text-slate-600">
                    <HtmlRender className="prose prose-sm max-w-none text-slate-600 [&_a]:font-semibold [&_a]:text-primary-900 [&_li]:my-1 [&_p]:mb-3 [&_p:last-child]:mb-0" html={item.description} isExtend isFullContent />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="rounded-2xl border border-dashed border-primary-500/20 bg-primary-500/[0.025] px-5 py-10 text-center">
              <CircleHelp className="mx-auto h-8 w-8 text-primary-500" />
              <h3 className="mt-3 font-semibold text-slate-900">No help articles yet</h3>
              <p className="mt-1 text-sm text-slate-500">Check your order page for the latest delivery updates.</p>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-4 rounded-[24px] border border-primary-500/10 bg-primary-500/[0.035] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary-900 shadow-sm"><Headset className="h-5 w-5" /></span>
            <div>
              <h2 className="font-bold text-slate-900">Still need a hand?</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">Open your order details to find the latest status and available support options.</p>
            </div>
          </div>
          <Button asChild variant="outline" className="shrink-0 rounded-xl border-primary-500/25 bg-white text-primary-900 hover:bg-primary-500/5">
            <Link href="/customer/orders">Go to my orders <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </section>
      </div>
    </div>
  );
}
