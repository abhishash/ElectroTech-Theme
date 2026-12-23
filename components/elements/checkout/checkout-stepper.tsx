'use client';

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, Check, CreditCard, Loader2, MapPin, Package, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import RazorpayCheckout from "@/components/checkout/RazorpayCheckout";
import { ShippingAddress } from "@/components/checkout/shipping-address";
import { useUpdatePaymentStatusMutation } from "@/redux/services/order-api";
import { clearCart } from "@/redux/slices/cartSlice";
import { RootState } from "@/redux/store";
import { imageBaseUrl } from "@/lib/constants";
import { fetchHandler } from "@/lib/fetch-handler";
import { isArray } from "@/lib/type-guards";
import { formatPrice } from "@/lib/utils";
import { PaymentMethodsResponse } from "@/types/order";
import PaymentMethodSelector from "./PaymentMethodSelector";

interface Step {
    id: number
    title: string
    description: string
    icon: React.ReactNode
}

const steps: Step[] = [
    {
        id: 1,
        title: 'Shipping Address',
        description: 'Select shipping addresses to delivery',
        icon: <MapPin className="w-5 h-5" />,
    },
    {
        id: 2,
        title: 'Payment',
        description: 'Select a secure payment option to complete your purchase. All transactions are protected.',
        icon: <CreditCard className="w-5 h-5" />,
    },
    {
        id: 3,
        title: 'Place Order',
        description: 'Place your order in one more click.',
        icon: <Package className="w-5 h-5" />,
    },
]

export function CheckoutStepper() {
    const [currentStep, setCurrentStep] = useState(1);
    const [completedSteps, setCompletedSteps] = useState<number[]>([]);
    const [paymentMethod, setPaymentMethod] = useState<string>("");
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    const dispatch = useDispatch();

    const {
        items: cartItems,
        totalPrice,
        delhiveryCharge,
        handlingFees,
        loading: isCartLoading,
        initialized: isCartInitialized,
    } = useSelector((state: RootState) => state.cart);

    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = Number(delhiveryCharge);
    const handling_fee = handlingFees;
    const total = subtotal + shipping + handling_fee;

    const { data: session } = useSession();

    type PlaceOrderPayload = {
        order_type: "delivery";
        payment_method: string;
        card_number?: string;
        payment_id?: string;
    };
    type PlaceOrderResponse = { order_no?: number | string; message?: string };

    const { mutateAsync, isPending } = useMutation<PlaceOrderResponse, Error, PlaceOrderPayload>({
        mutationFn: (body) =>
            fetchHandler({
                endpoint: "orders",
                method: "POST",
                token: session?.user?.accessToken,
                data: body,
            })
    });



    const { data: payments, isPending: isPaymentMethodsPending } = useQuery<PaymentMethodsResponse>({
        queryKey: [`payment-methods`],
        queryFn: () =>
            fetchHandler({
                endpoint: "payment-methods",
                method: "GET",
                token: session?.user?.accessToken,
            }),
    });

    const paymentMethods = payments?.data || [];

    /*
  * =========================================
  * PAYMENT METHOD
  * =========================================
  */

    const normalizedMethod =
        paymentMethod?.trim().toLowerCase() || "";

    const isCOD = normalizedMethod === "cod" || normalizedMethod.includes("cash");


    const isRazorpay = normalizedMethod !== "" && !isCOD



    /*
* =========================================
* RAZORPAY
* =========================================
*/

    const [updatePaymentStatus] = useUpdatePaymentStatusMutation();


    // Written code for clear cart;
    const clearCustomerCart = async () => {
        try {
            await fetchHandler({
                endpoint: "cart/clear",
                method: "DELETE",
                token: session?.user?.accessToken,
            });
        } catch (error) {
            console.error("Failed to clear the saved cart after order completion:", error);
        } finally {
            dispatch(clearCart());
        }
    };

    const handleRazorpaySuccess = async (data: {
        payment_id: string;
        razorpay_order_id: string;
        order_id: string;
        status: "success";
    }) => {

        try {
            setIsPlacingOrder(true);

            await updatePaymentStatus({
                payment_id: data.payment_id,
                order_id: data.order_id,
                status: data.status,
            }).unwrap();
            router.push(`/success/${data.order_id}`);
        } catch (error) {
            try {
                await updatePaymentStatus({
                    payment_id: data.payment_id,
                    order_id: data.order_id,
                    status: "failed",
                }).unwrap();
            } catch (statusError) {
                console.error("Failed to save the failed payment status:", statusError);
            }

            router.push(`/success/${data.order_id}?payment=failed`);
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to update payment status";

            toast.error(message);
        } finally {
            await clearCustomerCart();
        }
    };

    const handleRazorpayError = (error: string, orderId?: string) => {
        console.error("Razorpay error:", error);
        toast.error(error);
        if (orderId) {
            setIsPlacingOrder(true);
            router.push(`/success/${orderId}?payment=failed`);
        }
    };

    const placeOrder = async (
        paymentMethodName: string,
        details: {
            cardNumber?: string;
            paymentId?: string;
        } = {}
    ) => {
        const response = await mutateAsync({
            order_type: "delivery",
            payment_method: paymentMethodName,
            card_number: details.cardNumber,
            payment_id: details.paymentId,
        });

        if (!response?.order_no) {
            throw new Error(
                response?.message || "Failed to place order"
            );
        }

        const orderNo = String(response.order_no ?? "").trim();
        if (!orderNo) {
            throw new Error("The server returned an invalid order ID.");
        }
        return orderNo;
    };


    const router = useRouter();

    const handleNext = () => {
        if (currentStep === 2 && !paymentMethod) {
            toast.error("Please select a payment method to continue.");
            return;
        }
        if (currentStep < steps.length) {
            setCompletedSteps((previous) => [...new Set([...previous, currentStep])]);
            setCurrentStep((step) => step + 1);
        }
    };

    const handlePlaceOrder = async () => {
        if (!paymentMethod) {
            toast.error("Please select a payment method.");
            setCurrentStep(2);
            return;
        }
        setIsPlacingOrder(true);
        try {
            const orderNo = await placeOrder(paymentMethod);
            await clearCustomerCart();
            router.push(`/success/${orderNo}`);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Error placing order");
            setIsPlacingOrder(false);
        }
    }

    const handlePrevious = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1)
            setCompletedSteps(completedSteps.filter((step) => step !== currentStep - 1))
        }
    }

    const goToStep = (stepId: number) => {
        if (completedSteps.includes(stepId) || stepId === currentStep) {
            setCurrentStep(stepId)
        }
    }

    const isStepCompleted = (stepId: number) => completedSteps.includes(stepId)
    const isStepCurrent = (stepId: number) => stepId === currentStep
    const isStepAccessible = (stepId: number) =>
        isStepCompleted(stepId) || isStepCurrent(stepId) || stepId < currentStep

    if (isCartLoading || !isCartInitialized) {
        return (
            <div className="min-h-[60vh] bg-gray-50 px-4 py-16">
                <div className="mx-auto flex max-w-5xl flex-col gap-6 animate-pulse">
                    <div className="h-7 w-44 rounded bg-gray-200" />
                    <div className="grid gap-8 lg:grid-cols-5">
                        <div className="space-y-5 rounded-xl border bg-white p-6 lg:col-span-3">
                            <div className="h-8 w-2/3 rounded bg-gray-200" />
                            <div className="h-24 rounded bg-gray-100" />
                            <div className="h-24 rounded bg-gray-100" />
                        </div>
                        <div className="space-y-4 rounded-xl border bg-white p-6 lg:col-span-2">
                            <div className="h-7 w-1/2 rounded bg-gray-200" />
                            <div className="h-16 rounded bg-gray-100" />
                            <div className="h-16 rounded bg-gray-100" />
                        </div>
                    </div>
                </div>
                <p className="mt-5 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading your checkout…
                </p>
            </div>
        );
    }

    if (isPlacingOrder) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm text-muted-foreground">
                        Placing your order...
                    </p>
                </div>
            </div>
        );
    }

    if (!isArray(cartItems) || cartItems.length === 0) {
        return (
            <section className="flex min-h-[60vh] items-center justify-center bg-gray-50 px-4 py-12">
                <div className="max-w-md rounded-2xl border bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-500/10 text-primary-500">
                        <ShoppingCart className="h-7 w-7" />
                    </div>
                    <h1 className="text-xl font-semibold text-gray-900">Your cart is empty</h1>
                    <p className="mt-2 text-sm text-gray-500">Add an item to your cart to continue to checkout.</p>
                    <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary-500 px-5 py-3 font-medium text-white hover:bg-primary-500/90">
                        <ArrowLeft className="h-4 w-4" /> Continue shopping
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto px-4 lg:px-12 py-2 sm:py-4">
                <Link
                    href="/"
                    className="text-xl flex items-center gap-2 md:text-xl font-semibold text-primary-500"
                > <ArrowLeft /> Back to Shopping
                </Link>

                <div className="grid grid-cols-1 px-4 lg:grid-cols-5 mt-6 gap-8">
                    {/* Left Column - Checkout Form */}
                    <div className="lg:col-span-3">
                        {/* Step Indicators */}
                        <div className="mb-8">
                            <div className="flex items-center justify-between">
                                {steps.map((step, index) => (
                                    <div key={step.id} className="flex items-center flex-1">
                                        <button
                                            onClick={() => goToStep(step.id)}
                                            disabled={!isStepAccessible(step.id)}
                                            className={`flex-shrink-0 relative ${isStepAccessible(step.id) ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                                        >
                                            <div
                                                className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${isStepCompleted(step.id)
                                                    ? 'bg-primary-900 text-white'
                                                    : isStepCurrent(step.id)
                                                        ? 'bg-primary-500/20 text-primary-500 ring-2 ring-primary-500'
                                                        : isStepAccessible(step.id)
                                                            ? 'bg-gray-200 text-gray-600'
                                                            : 'bg-gray-100 text-gray-400'
                                                    }`}
                                            >
                                                {isStepCompleted(step.id) ? (
                                                    <Check className="w-6 h-6" />
                                                ) : (
                                                    <span>{step.id}</span>
                                                )}
                                            </div>
                                        </button>

                                        {index < steps.length - 1 && (
                                            <div className="flex-1 h-1 mx-2">
                                                <div
                                                    className={`h-full transition-all duration-300 ${isStepCompleted(step.id) ? 'bg-primary-500' : 'bg-gray-200'}`}
                                                ></div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-between mt-4">
                                {steps.map((step) => (
                                    <div key={step.id} className="text-left flex-1">
                                        <p className="font-semibold text-gray-900 text-sm">{step.title}</p>
                                        <p className="text-gray-500 text-xs mt-1">{step.description}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Step Content */}
                        <div className="border rounded-lg p-4 bg-white border-gray-200">
                            <div className="border-b-2 border-gray-100 pb-2">
                                <div className="flex items-base gap-1.5">
                                    <div className="text-primary-500 mt-1.5">{steps[currentStep - 1].icon}</div>
                                    <div>
                                        <h2 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-primary-500 from-[7.58%] to-primary to-[98.88%]">
                                            {steps[currentStep - 1].title}
                                        </h2>
                                        <p className="text-gray-500 text-sm mt-1">
                                            {steps[currentStep - 1].description}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-0">
                                {/* Step 1 - Shipping */}
                                {currentStep === 1 && (
                                    <ShippingAddress />
                                )}

                                {/* Step 2 - Payment */}
                                {currentStep === 2 && (
                                    < div className="bg-card rounded-lg p-6 border border-border">
                                        <PaymentMethodSelector
                                            onSelectPayment={setPaymentMethod}
                                            isLoading={isPaymentMethodsPending}
                                            paymentMethods={paymentMethods}
                                        />
                                    </div>
                                )}

                                {currentStep === 3 && isRazorpay && (
                                    <RazorpayCheckout
                                        amount={total}
                                        customerEmail={session?.user?.email ?? "customer@example.com"}
                                        customerName={session?.user?.name ?? "Customer"}
                                        disabled={isPlacingOrder || isPending}
                                        onSuccess={handleRazorpaySuccess}
                                        onError={handleRazorpayError}
                                        paymentMethod={paymentMethod}
                                        placeOrder={placeOrder}
                                    />
                                )}

                                {currentStep === 3 && isCOD && (
                                    <p className="mt-6 text-sm text-muted-foreground">
                                        Your order will be paid for on delivery.
                                    </p>
                                )}

                                {/* Navigation Buttons */}
                                <div className="flex justify-between mt-10 pt-6 border-t border-gray-200">
                                    <Button
                                        onClick={handlePrevious}
                                        disabled={currentStep === 1}
                                        variant="outline"
                                        className="min-w-32 bg-transparent"
                                    >
                                        Previous
                                    </Button>

                                    {currentStep === 3 && isCOD ? (
                                        <Button
                                            onClick={handlePlaceOrder}
                                            disabled={isPending || isPlacingOrder}
                                            className="min-w-32 bg-primary-500 cursor-pointer hover:bg-primary-500/90 text-white"
                                        >
                                            {isPending || isPlacingOrder ? "Placing order..." : "Place Order"}
                                        </Button>
                                    ) : currentStep < 3 ? (
                                        <Button
                                            onClick={handleNext}
                                            className="min-w-32 bg-primary-500 cursor-pointer hover:bg-primary-500/90 text-white"
                                        >
                                            Next
                                        </Button>
                                    ) : null}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Cart Summary */}
                    <div className="lg:col-span-2">
                        <div className="border rounded-xl border-gray-200 p-4 sticky top-6">
                            <div className="border-b-2 border-gray-100 pb-4">
                                <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>
                            </div>

                            <div className="pt-6 space-y-4">
                                {/* Cart Items */}
                                <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                                    {cartItems.map((item) => (
                                        <div key={item.cart_id} className="flex gap-3">
                                            <Image
                                                // src={item.image || "/placeholder.svg"}
                                                src={`${imageBaseUrl}${item?.image}`}
                                                alt={item.name}
                                                width={64}
                                                height={64}
                                                className="w-16 h-16 rounded-lg object-cover"
                                            />
                                            <div className="flex-1">
                                                <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                                                <p className="text-xs text-gray-500">Qty: {item.qty}</p>
                                                <p className="text-sm font-semibold text-gray-900 mt-1">
                                                    {formatPrice(item.price * item.qty, "INR")}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Price Breakdown */}
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-600">Subtotal</span>
                                        <span className="text-gray-900 font-semibold">₹{totalPrice}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-600">Shipping</span>
                                        <span className="text-gray-900 font-semibold">
                                            {Number(delhiveryCharge) === 0 ? 'Free' : `₹${Number(delhiveryCharge).toFixed(2)}`}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-600">Handling Charge</span>
                                        <span className="text-gray-900 font-semibold"> ₹{handlingFees.toFixed(2)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                                        <span className="font-bold text-gray-900">Total</span>
                                        <span className="font-bold text-2xl text-blue-600">₹{total.toFixed(2)}</span>
                                    </div>
                                </div>

                                {shipping == 0 && (
                                    <div className="bg-primary-500/10 border border-primary-500/50 rounded-lg p-3 mt-4">
                                        <p className="text-xs text-primary-500">Free shipping - Order qualifies!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    )
}
