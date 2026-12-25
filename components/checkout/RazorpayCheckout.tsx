"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { createRazorpayOrder, verifyRazorpayPayment } from "../checkout/actions/razorpay"
interface RazorpayCheckoutProps {
  amount: number;
  customerEmail: string;
  customerName: string;
  disabled?: boolean;
  onSuccess: (data: {
    payment_id: string;
    razorpay_order_id: string;
    order_id: string;
    status: "success";
  }) => void;
  onError: (error: string, orderId?: string) => void;
  paymentMethod: string;
  placeOrder: (paymentMethod: string) => Promise<string>;
}

export default function RazorpayCheckout({
  amount,
  customerEmail,
  customerName,
  disabled = false,
  onSuccess,
  placeOrder,
  onError,
  paymentMethod,
}: RazorpayCheckoutProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isPreparing, setIsPreparing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scriptLoaded = useRef(false);
  const scriptPromise = useRef<Promise<void> | null>(null);
  const preparePromise = useRef<Promise<{ instance: any; orderId: string }> | null>(null);
  const razorpayRef = useRef<any>(null);

  const loadRazorpay = () => {
    if (window.Razorpay) {
      scriptLoaded.current = true;
      return Promise.resolve();
    }
    if (scriptPromise.current) return scriptPromise.current;

    scriptPromise.current = new Promise<void>((resolve, reject) => {
      let script = document.querySelector<HTMLScriptElement>(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
      );

      if (!script) {
        script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
      }

      const timeout = window.setTimeout(() => {
        reject(new Error("Razorpay took too long to load. Please try again."));
      }, 15000);
      const onLoad = () => {
        window.clearTimeout(timeout);
        if (!window.Razorpay) {
          reject(new Error("Razorpay failed to initialize. Please refresh and try again."));
          return;
        }
        scriptLoaded.current = true;
        resolve();
      };
      const onError = () => {
        window.clearTimeout(timeout);
        reject(new Error("Failed to load Razorpay. Check your connection and try again."));
      };

      script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", onError, { once: true });
      if (!script.isConnected) document.body.appendChild(script);
      // A script inserted by another component may have finished before our
      // listeners were attached.
      if (window.Razorpay) onLoad();
    }).catch((loadError) => {
      scriptPromise.current = null;
      throw loadError;
    });

    return scriptPromise.current;
  };

  useEffect(() => {
    let active = true;

    const prepareCheckout = async () => {
      if (!paymentMethod) throw new Error("Select a payment method to continue.");
      await loadRazorpay();
      if (!window.Razorpay) throw new Error("Razorpay could not be loaded. Please refresh and try again.");

      const orderId = await placeOrder(paymentMethod);

      const orderResponse = await createRazorpayOrder({ amount, orderId, customerEmail, customerName });
      if (!orderResponse.success) throw new Error(orderResponse.error || "Failed to create Razorpay order.");
      if (!orderResponse.keyId || !orderResponse.orderId) {
        throw new Error("Razorpay did not return a valid payment order. Please try again.");
      }

      const instance = new window.Razorpay({
        key: orderResponse.keyId,
        order_id: orderResponse.orderId,
        amount: orderResponse.amount,
        currency: orderResponse.currency,
        name: "ElectroXtech",
        description: `Order #${orderId}`,
        prefill: { name: customerName, email: customerEmail },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verification = await verifyRazorpayPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            if (!verification.success) throw new Error(verification.error || "Payment verification failed.");
            onSuccess({
              payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              order_id: orderId,
              status: "success",
            });
          } catch (verificationError) {
            const message = verificationError instanceof Error ? verificationError.message : "Payment verification failed.";
            setError(message);
            onError(message, orderId);
          } finally {
            setIsLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsLoading(false);
            onError("Payment was cancelled.", orderId);
          },
        },
      });

      instance.on("payment.failed", (failure: { error?: { description?: string } }) => {
        const message = failure.error?.description || "Payment failed. Please try again.";
        setError(message);
        onError(message, orderId);
        setIsLoading(false);
      });
      return { instance, orderId };
    };

    if (!preparePromise.current) preparePromise.current = prepareCheckout();
    preparePromise.current
      .then(({ instance }) => {
        if (active) razorpayRef.current = instance;
      })
      .catch((prepareError: unknown) => {
        if (!active) return;
        const message = prepareError instanceof Error ? prepareError.message : "Unable to prepare Razorpay checkout.";
        setError(message);
        onError(message);
      })
      .finally(() => {
        if (active) setIsPreparing(false);
      });

    return () => { active = false; };
  }, []);

  const handlePayment = () => {
    if (!razorpayRef.current) {
      const message = error || "Payment checkout is still preparing. Please try again in a moment.";
      setError(message);
      onError(message);
      return;
    }

    setError(null);
    setIsLoading(true);
    // Call open directly in the click event so browser user-activation rules
    // cannot block the Razorpay checkout after asynchronous setup work.
    try {
      razorpayRef.current.open();
    } catch (openError) {
      const message = openError instanceof Error ? openError.message : "Unable to open the payment window. Please try again.";
      setError(message);
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive rounded-lg">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <Button
        onClick={handlePayment}
        disabled={isLoading || disabled}
        size="lg"
        className="w-full bg-primary-900 hover:bg-primary-900/80 text-white hover:opacity-90 font-semibold"
      >
        {isPreparing ? (
          "Preparing secure checkout..."
        ) : isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          `Place Order & Pay ${formatPrice(amount, "INR")}`
        )}
      </Button>
    </div>
  );
}

// Type declaration for Razorpay
declare global {
  interface Window {
    Razorpay: any;
  }
}
