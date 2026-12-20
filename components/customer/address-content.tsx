'use client'

import { MapPin } from 'lucide-react'
import { AddressCard } from './address-card'
import { useQuery } from '@tanstack/react-query'
import { fetchHandler, methods } from '@/lib/fetch-handler'
import { ADDRESSES } from '@/lib/constants'
import { useSession } from 'next-auth/react'
import { UserAddress } from '@/lib/types'
import { AddAddressModal } from './add-address-modal'
import { ScrollArea } from '../ui/scroll-area'

export function AddressesContent() {
  const { data: session } = useSession();
  const { data, isPending, refetch } = useQuery<{ data: UserAddress[] }>({
    queryKey: ["address"],
    queryFn: () =>
      fetchHandler({
        ...ADDRESSES as {
          endpoint: string;
          method: methods;
        },
        token: session?.user?.accessToken
      }),
  });

  const addresses = data?.data;

  return (
    <div className="mx-auto w-full">
      <AddAddressModal refetch={refetch} />

      <section className="mx-auto h-[70dvh] w-full px-4 py-5 sm:px-6 sm:py-6">

        {isPending ? (
          <div className="flex h-[min(550px,calc(70dvh-5rem))] items-center justify-center text-sm text-slate-500" role="status">
            Fetching addresses...
          </div>
        ) : addresses?.length ? (
          <ScrollArea className="h-[min(550px,calc(70dvh-5rem))] pr-4">
            <div className="flex flex-col gap-y-2">
              {addresses.map((address, index) => (
                <AddressCard
                  key={address.id}
                  address={address}
                  refetch={refetch}
                  isBorder={index === addresses.length - 1}
                />
              ))}
            </div>
          </ScrollArea>
        ) : (
          <div className="flex h-[min(550px,calc(70dvh-5rem))] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-500/10 text-primary-500 ring-1 ring-primary-500/10">
              <MapPin aria-hidden="true" className="h-8 w-8" strokeWidth={1.7} />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              No addresses found
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Add a delivery address to make checkout quicker and easier.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
