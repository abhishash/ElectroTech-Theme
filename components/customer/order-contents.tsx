'use client'

import { ChevronLeft, PackageOpen } from 'lucide-react'
import { OrderCard } from './order-card'
import { useQuery } from '@tanstack/react-query';
import { fetchHandler, methods } from '@/lib/fetch-handler';
import { ORDERS } from '@/lib/constants';
import { useSession } from 'next-auth/react';
import { OrderProducts } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import { Button } from '../ui/button';
import { isArray } from '@/lib/type-guards';

export function OrdersContent() {
  const { data: session } = useSession();
  const { data, isPending, refetch } = useQuery<{ data: OrderProducts[] }>({
    queryKey: ["orders"],
    queryFn: () =>
      fetchHandler({
        ...ORDERS as {
          endpoint: string;
          method: methods;
        },
        token: session?.user?.accessToken
      }),
  });
  const orders = data?.data ?? [];
  return (
    <div className="w-full mx-auto">
      {/* Header */}
      <div className='bg-primary-500 sticky top-0 px-2 border-b border-primary-500 py-2 shadow-sm z-10'>
        <Button variant="default" className='w-full bg-primary-500 flex items-center justify-between text-white font-semibold'>  <span className="flex text-xl items-center gap-2">
          <ChevronLeft size={40} />
          Order
        </span>
        </Button>
      </div>
      {/* Product List */}
      <div className='mx-auto overflow-y-auto h-[70dvh] w-full px-4 py-5 sm:px-6 sm:py-6'>
        {
          isPending ? "Fetching orders..." :
            isArray(orders) && orders.length > 0 ? <div className="flex-1 overflow-y-auto px-0 py-0 space-y-4">
              {
                orders?.map((order) => (
                  <OrderCard key={order?.id} refetch={refetch} order={order} />
                ))
              }
            </div> : (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-primary-500/20 text-primary-500 ring-1 ring-green-100">
                  <PackageOpen aria-hidden="true" className="h-10 w-10" strokeWidth={1.6} />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">No orders yet</h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  When you place an order, its details and delivery updates will show up here.
                </p>
              </div>
            )
        }
      </div>
    </div>
  )
}
