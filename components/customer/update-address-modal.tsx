'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Edit } from 'lucide-react'
import { FieldValues } from 'react-hook-form'
import { UserAddress } from '@/lib/types'

import {
  Home,
  Building2,
  Store,
  MapPinned,
} from "lucide-react";

import { Textarea } from '@/components/ui/textarea'
import { ChevronRight, Plus } from 'lucide-react'
import { Field, FieldLabel } from '../ui/field'
import { Controller, useForm } from 'react-hook-form'
import { Checkbox } from '../ui/checkbox'
import { fetchHandler } from '@/lib/fetch-handler'
import { useMutation } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { ScrollArea } from '../ui/scroll-area'
import LocationPicker from '../map/LocationPicker'

interface AddAddressModalProps {
  refetch: () => void;
  address: UserAddress;
}

type AddressFormValues = {
  id?: number
  name: string
  address: string
  landmark: string
  receiverPerson: string
  receiverContact: string
  latitude: number
  longitude: number
  address_type: string
  is_default?: boolean
}

export const isLocationValid = (latitude: number, longitude: number) => {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180 &&
    !(latitude === 0 && longitude === 0)
  );
};

export function UpdateAddressModal({ refetch, address }: AddAddressModalProps) {
  const [open, setOpen] = useState(false)

  const { register, control, watch, reset, handleSubmit, setValue } =
    useForm<AddressFormValues>({
      defaultValues: {
        id: undefined,
        address: "",
        landmark: "",
        receiverPerson: "",
        receiverContact: "",
        latitude: 0,
        longitude: 0,
        address_type: "Home",
        is_default: false,
      },
    });


  const latitude = watch("latitude");
  const longitude = watch("longitude");

  const isLocationValidValue = isLocationValid(
    Number(latitude),
    Number(longitude)
  );

  const parseCoord = (value: any) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  };

  const initialLatitude =
    parseCoord((address as any)?.latitude) ?? parseCoord((address as any)?.lat);
  const initialLongitude =
    parseCoord((address as any)?.longitude) ?? parseCoord((address as any)?.lng);
  const initialAddress = [address.address, address.landmark, address.person]
    .filter(Boolean)
    .join(", ");

  useEffect(() => {
    if (open && address) {
      reset({
        id: address.id,
        address: address.address ?? "",
        landmark: address.landmark ?? "",
        receiverPerson: address.person ?? "",
        receiverContact: address.contact ?? "",
        latitude:
          (parseCoord((address as any).latitude) ?? parseCoord((address as any).lat) ?? 0),
        longitude:
          (parseCoord((address as any).longitude) ?? parseCoord((address as any).lng) ?? 0),
        address_type: address.address_type ?? "Home",
        is_default: address.is_default === "1",
      });
    }
  }, [address, open, reset]);


  const { data: session } = useSession()
  const { data, mutateAsync, isPending } = useMutation({
    mutationFn: (payload: FieldValues) =>
      fetchHandler({
        endpoint: "update-address",
        method: "POST",
        data: payload,
        token: session?.user?.accessToken,
      })
  });

  const onSubmit = async (data: FieldValues) => {
    const payload = {
      ...data,
      is_default: data?.is_default ? 1 : 0,
    }

    mutateAsync(payload)?.then((res) => {
      if (res?.status) {
        refetch();
        setOpen(false)
      }
      // toast.error(res?.errors?.email?.[0]);
    }).catch((error) => {
      toast.error("Something Wrong");
    });
  }

  const previousAds = address?.address;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild >
        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="text-sm rounded mt-0.5 cursor-pointer hover:bg-gray-100"
        >
          <Edit className='size-4 text-primary-500' />
        </button>
      </DialogTrigger>
      <DialogContent className='max-h-[90vh]'>
        <DialogContent className="rounded-2xl overflow-hidden max-h-[90vh] w-full h-full max-w-none m-0  p-0">

          {/* Fixed Map */}
          <LocationPicker
            height="40vh"
            initialLatitude={initialLatitude}
            initialLongitude={initialLongitude}
            initialAddress={initialAddress}
            onLocationChange={(lat, lng, address) => {
              setValue("address", address ?? previousAds);
              setValue("latitude", lat);
              setValue("longitude", lng);
            }}
          />
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 px-6 pb-6 overflow-y-scroll"
          >

            <input type="hidden" {...register("id")} />
            <input type="hidden" {...register("latitude")} />
            <input type="hidden" {...register("longitude")} />

            {/* Address */}

            <Field className="flex flex-col gap-y-1">

              <FieldLabel className="text-xs font-semibold text-primary-500">
                Address
              </FieldLabel>

              <Textarea
                rows={2}
                placeholder="Enter complete address"
                {...register("address", {
                  required: true,
                })}
              />

            </Field>

            {/* Landmark */}

            <Field className="flex flex-col gap-y-1">

              <FieldLabel className="text-xs font-semibold text-primary-500">
                Landmark
              </FieldLabel>

              <Input
                placeholder="Temple, School, etc."
                {...register("landmark", {
                  required: true,
                })}
              />

            </Field>

            {/* Address Type */}

            <Controller
              name="address_type"
              control={control}
              render={({ field }) => (
                <Field className="space-y-1">

                  <FieldLabel className="text-xs font-semibold text-primary-500">
                    Address Type
                  </FieldLabel>

                  <div className="grid grid-cols-3 gap-3">

                    {[
                      {
                        value: "Home",
                        label: "Home",
                        icon: Home,
                      },
                      {
                        value: "Work",
                        label: "Office",
                        icon: Building2,
                      },
                      {
                        value: "Other",
                        label: "Other",
                        icon: MapPinned,
                      },
                    ].map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => field.onChange(item.value)}
                          className={`rounded-xl border p-3 transition-all ${field.value === item.value
                            ? "border-primary-500 bg-primary-500/10 text-primary-500 shadow"
                            : "border-primary-500/50 hover:border-primary-300"
                            }`}
                        >
                          <div className="flex justify-center items-center gap-2">

                            <Icon className="h-5 w-5" />

                            <span className="text-xs font-semibold">
                              {item.label}
                            </span>

                          </div>
                        </button>
                      );
                    })}
                  </div>

                </Field>
              )}
            />

            {/* Receiver */}

            <Field className="flex flex-col gap-y-2">

              <FieldLabel className="text-xs font-semibold text-primary-500">
                Receiver's Name
              </FieldLabel>

              <Input
                placeholder="Abhishek Kumar"
                {...register("receiverPerson", {
                  required: true,
                })}
              />

            </Field>

            {/* Mobile */}

            <Field className="flex flex-col gap-y-2">

              <FieldLabel className="text-xs font-semibold text-primary-500">
                Mobile Number
              </FieldLabel>

              <Input
                placeholder="7906XXXXXX"
                {...register("receiverContact", {
                  required: true,
                })}
              />

            </Field>

            {/* Default Address */}

            <div className="rounded-md border border-primary-500/50 bg-primary-500/10 px-2 py-2">

              <Field
                orientation="horizontal"
                className="items-center"
              >
                <Checkbox
                  id="is-default"
                  {...register("is_default")}
                  checked={address?.is_default ? true : false}
                  className="
                  cursor-pointer
                  border-gray-300
                  data-[state=checked]:bg-primary-500
                  data-[state=checked]:border-primary-500
                  data-[state=checked]:text-primary-500
                  data-[state=unchecked]:bg-white
                "
                />

                <FieldLabel
                  htmlFor="is-default"
                  className="text-sm font-medium"
                >
                  Make this my default delivery address
                </FieldLabel>

              </Field>

            </div>

          </form>
          {/* Sticky Footer */}

          <div className="flex justify-end gap-3 border-t bg-white px-6 py-4">

            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>

            <Button
              onClick={handleSubmit(onSubmit)}
              disabled={isPending || !isLocationValidValue}
              className="cursor-pointer text-white bg-primary-500"
            >
              {/* Save Address */}
              {isPending ? "Saving..." : "Save Address"}
            </Button>

          </div>
        </DialogContent>
      </DialogContent>

    </Dialog>
  )
}
