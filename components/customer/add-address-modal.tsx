'use client'

import { useState } from 'react'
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
import { isLocationValid } from './update-address-modal'

interface AddAddressModalProps {
  refetch: () => void
  isCheckout?: boolean
  triggerClassName?: string
}

type AddressFormValues = {
  address: string
  landmark: string
  receiverPerson: string
  receiverContact: string
  latitude: number
  longitude: number
  address_type: string
  is_default?: boolean
}

export function AddAddressModal({ refetch, isCheckout = false, triggerClassName }: AddAddressModalProps) {
  const [open, setOpen] = useState(false)
  const { register, control, watch, handleSubmit, setValue } =
    useForm<AddressFormValues>({
      defaultValues: {
        address: "",
        landmark: "",
        receiverPerson: "",
        receiverContact: "",
        latitude: 0,
        longitude: 0,
        address_type: "Home",
        is_default: true,
      },
    });

  const latitude = watch("latitude");
  const longitude = watch("longitude");

  const isLocationValidValue = isLocationValid(
    Number(latitude),
    Number(longitude)
  );

  const { data: session } = useSession()
  const { mutateAsync, isPending: isLoading } = useMutation({
    mutationFn: (payload: AddressFormValues) =>
      fetchHandler({
        endpoint: "add-new-address",
        method: "POST",
        data: payload,
        token: session?.user?.accessToken,
      }),
  })

  const onSubmit = async (data: AddressFormValues) => {
    try {
      const payload = {
        ...data,
      }
      const res = await mutateAsync(payload)

      if (res?.status) {
        refetch()
        setOpen(false)
        toast.success("Address added successfully")
      } else {
        toast.error(res?.message ?? "Unable to add address")
      }
    } catch (error) {
      toast.error("Something went wrong");
    }
  }

  return (
    <>

      <Dialog open={open} onOpenChange={setOpen}>
        {isCheckout ? (
          <DialogTrigger
            asChild
            className="!bg-white hover:!bg-white z-10 rounded-lg border border-gray-200 py-4 px-0 my-3 cursor-pointer hover:shadow-sm transition-shadow"
          >
            <Button
              variant="default"
              className="w-full py-6 border text-primary-500 border-primary-500 flex items-center justify-center  font-semibold"
            >
              <span className="flex items-center gap-2">
                <Plus size={20} />
                Add New Address
              </span>
            </Button>
          </DialogTrigger>
        ) : (
          <DialogTrigger
            asChild
            className={triggerClassName ?? "bg-primary-500 sticky top-0 px-2 rounded-none border-b border-primary-500 py-2 shadow-sm z-10"}
          >
            <Button
              variant="default"
              className={triggerClassName ?? "w-full py-6! text-white cursor-pointer flex items-center justify-between font-semibold"}
            >
              <span className="flex items-center gap-2">
                <Plus size={20} />
                Add New Address
              </span>
              <ChevronRight size={20} />
            </Button>
          </DialogTrigger>
        )}

        <DialogContent className="rounded-2xl overflow-hidden max-h-[90vh] w-full h-full max-w-none m-0  p-0">

          {/* Fixed Map */}
          <LocationPicker
            height="40vh"
            onLocationChange={(lat, lng, address) => {
              console.log(lat, lng);
              setValue("address", address ?? "");
              setValue("latitude", lat);
              setValue("longitude", lng);
            }}
          />
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 px-6 pb-6 overflow-auto"
          >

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
                            : "border-gray-200 hover:border-primary-500"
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

            <div className="rounded-md border bg-primary-500/10 border-primary-500/50 px-2 py-2">

              <Field
                orientation="horizontal"
                className="items-center"
              >
                <Controller
                  name="is_default"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      id="is-default"
                      name={field.name}
                      ref={field.ref}
                      checked={field.value}
                      onBlur={field.onBlur}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                      className="
                  cursor-pointer
                  border-gray-300
                  data-[state=checked]:bg-primary-500
                  data-[state=checked]:border-primary-500
                  data-[state=checked]:text-primary-500
                  data-[state=unchecked]:bg-white
                "
                    />
                  )}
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
              disabled={isLoading}
              onClick={() => setOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>

            <Button
              onClick={handleSubmit(onSubmit)}
              disabled={isLoading}
              className="cursor-pointer text-white bg-primary-500 hover:bg-primary-500/90"
            >
              {isLoading ? "Saving..." : "Save Address"}
            </Button>

          </div>
        </DialogContent>
      </Dialog >
    </>
  )
}
