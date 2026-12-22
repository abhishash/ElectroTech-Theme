"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { ArrowRight, MapPin, MapPinned, ShieldCheck } from "lucide-react";

import { AddAddressModal } from "@/components/customer/add-address-modal";
import { AddressCard } from "@/components/customer/address-card";
import { ADDRESSES } from "@/lib/constants";
import { fetchHandler, methods } from "@/lib/fetch-handler";
import { UserAddress } from "@/lib/types";

export function AddressesContent() {
  const { data: session, status: sessionStatus } = useSession();
  const { data, isPending, isError, refetch } = useQuery<{ data: UserAddress[] }>({
    queryKey: ["address"],
    enabled: Boolean(session?.user?.accessToken),
    queryFn: () => fetchHandler({
      ...ADDRESSES as { endpoint: string; method: methods },
      token: session?.user?.accessToken,
    }),
  });
  const addresses = data?.data ?? [];
  const isAddressesLoading = sessionStatus === "loading" || (Boolean(session?.user?.accessToken) && isPending);
  const defaultCount = addresses.filter((address) => address.is_default === "1").length;

  return (
    <div className="min-h-full bg-gradient-to-b from-primary-500/[0.035] via-slate-50 to-white px-4 py-5 pb-24 sm:px-6 sm:py-7 sm:pb-8 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-primary-500 to-primary-900 px-6 py-6 text-white shadow-lg shadow-primary-900/10 sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -right-12 -top-24 -z-10 h-56 w-56 rounded-full border-[30px] border-white/10" />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white/70"><MapPinned className="h-4 w-4" /> Delivery preferences</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Your addresses</h1>
              <p className="mt-2 max-w-lg text-sm leading-6 text-white/80">Save your favorite delivery spots and choose a default for a quicker checkout.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-semibold backdrop-blur">{isAddressesLoading ? "…" : `${addresses.length} saved`}</span>
              <AddAddressModal refetch={refetch} triggerClassName="h-11 rounded-xl border-0 bg-white px-4 text-sm font-semibold text-primary-900 shadow-sm hover:bg-white/90" />
            </div>
          </div>
        </header>

        {!isAddressesLoading && !isError && addresses.length > 0 && (
          <div className="flex items-center gap-2 rounded-2xl border border-primary-500/10 bg-primary-500/[0.035] px-4 py-3 text-sm text-slate-600">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary-500" />
            <span>{defaultCount ? "Your default address is ready for checkout." : "Choose a default address to speed up your next checkout."}</span>
            <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-primary-500" />
          </div>
        )}

        <section>
          {isAddressesLoading ? (
            <div className="grid gap-4 md:grid-cols-2" role="status" aria-label="Loading addresses">
              {[1, 2].map((item) => <div key={item} className="h-48 animate-pulse rounded-[24px] bg-white shadow-sm ring-1 ring-slate-200" />)}
            </div>
          ) : isError ? (
            <div className="rounded-[24px] border border-rose-100 bg-rose-50 p-7 text-center">
              <p className="font-semibold text-rose-900">Your addresses couldn’t be loaded</p>
              <p className="mt-1 text-sm text-rose-700">Please check your connection and try again.</p>
              <button type="button" onClick={() => void refetch()} className="mt-4 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-100">Try again</button>
            </div>
          ) : addresses.length ? (
            <div className="grid gap-4 md:grid-cols-2">{addresses.map((address) => <AddressCard key={address.id} address={address} refetch={refetch} />)}</div>
          ) : (
            <div className="flex flex-col items-center rounded-[24px] border border-dashed border-primary-500/25 bg-white px-5 py-12 text-center shadow-sm">
              <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-primary-500/10 text-primary-500"><MapPin className="h-8 w-8" /></span>
              <h2 className="mt-4 text-lg font-bold text-slate-900">Add your first address</h2>
              <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">Keep a delivery location handy so checking out next time takes just a moment.</p>
              <p className="mt-4 text-xs font-medium text-primary-900">Use “Add new address” above to get started.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
