"use client";

import { BriefcaseBusiness, Check, Home, MapPin, MapPinCheck, Phone, Trash2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import { UserAddress } from "@/lib/types";
import { fetchHandler } from "@/lib/fetch-handler";
import Spinner from "@/components/ui/spinner";
import { UpdateAddressModal } from "@/components/customer/update-address-modal";

interface AddressCardProps {
  address: UserAddress;
  refetch: () => void;
}

export function AddressCard({ address, refetch }: AddressCardProps) {
  const { data: session } = useSession();
  const isDefault = address.is_default === "1";
  const type = address.address_type || "Other";
  const AddressIcon = type.toLowerCase().includes("work") || type.toLowerCase().includes("office") ? BriefcaseBusiness : Home;

  const { mutateAsync: deleteAddress, isPending: isDeleting } = useMutation({
    mutationFn: (id: number) => fetchHandler({
      endpoint: "delete-address",
      method: "DELETE",
      data: { id },
      token: session?.user?.accessToken,
    }),
  });
  const { mutateAsync: setDefaultAddress, isPending: isSettingDefault } = useMutation({
    mutationFn: (addressId: number) => fetchHandler({
      endpoint: "change-address",
      method: "POST",
      data: { address_id: addressId },
      token: session?.user?.accessToken,
    }),
  });

  const handleDelete = async () => {
    try {
      const response = await deleteAddress(address.id);
      if (response?.status) {
        toast.success("Address removed");
        await refetch();
      } else {
        toast.error(response?.message || "Unable to remove this address");
      }
    } catch {
      toast.error("Unable to remove this address. Please try again.");
    }
  };

  const handleSetDefault = async () => {
    try {
      const response = await setDefaultAddress(address.id);
      if (response?.status) {
        toast.success("Default address updated");
        await refetch();
      } else {
        toast.error(response?.message || "Unable to update the default address");
      }
    } catch {
      toast.error("Unable to update the default address. Please try again.");
    }
  };

  return (
    <article className={`relative overflow-hidden rounded-[24px] border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${isDefault ? "border-primary-500/40 ring-1 ring-primary-500/10" : "border-slate-200"}`}>
      {isDefault && <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary-500 to-primary-900" />}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${isDefault ? "bg-primary-500/10 text-primary-900" : "bg-slate-100 text-slate-600"}`}><AddressIcon className="h-5 w-5" /></span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate font-bold text-slate-900">{address.person}</h2>
              {isDefault && <span className="inline-flex items-center gap-1 rounded-full bg-primary-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-900"><Check className="h-3 w-3" /> Default</span>}
            </div>
            <p className="mt-1 text-xs font-medium text-slate-500">{type}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {!isDefault && (
            <button type="button" onClick={() => void handleSetDefault()} disabled={isSettingDefault} title="Set as default" aria-label="Set as default address" className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-primary-500/10 hover:text-primary-900 disabled:opacity-50">
              {isSettingDefault ? <Spinner /> : <MapPinCheck className="h-4 w-4" />}
            </button>
          )}
          <UpdateAddressModal refetch={refetch} address={address} />
          {!isDefault && (
            <button type="button" onClick={() => void handleDelete()} disabled={isDeleting} title="Delete address" aria-label="Delete address" className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50">
              {isDeleting ? <Spinner /> : <Trash2 className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
        <div className="flex items-start gap-2.5 text-sm leading-6 text-slate-600">
          <MapPin className="mt-1 h-4 w-4 shrink-0 text-primary-500" />
          <span>{address.address}{address.landmark ? `, ${address.landmark}` : ""}</span>
        </div>
        <div className="flex items-center gap-2.5 text-sm text-slate-600">
          <Phone className="h-4 w-4 shrink-0 text-primary-500" />
          <span>{address.contact}</span>
        </div>
      </div>
    </article>
  );
}
