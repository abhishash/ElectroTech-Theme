"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { BRAND_NAME } from "@/lib/constants";
import { ArrowLeft, ArrowRight, CircuitBoard, KeyRound, Mail, ShieldCheck, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchHandler } from "@/lib/fetch-handler";
import Image from "next/image";

type FormValues = {
  email: string;
};

export default function ForgetPassword() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: (payload: FormValues) => fetchHandler({
      endpoint: "forget/password",
      method: "POST",
      data: payload,
    }),
  });

  const onSubmit = async ({ email }: FormValues) => {
    try {
      const result = await mutateAsync({ email });
      const response = result?.data;
      if (response?.status) {
        toast.success(response?.message || "Password reset instructions have been sent.");
        return;
      }
      toast.warning(result?.message || "Something went wrong. Please try again.");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-6 sm:px-6 lg:py-0">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_80px_-28px_rgba(15,23,42,0.24)] lg:min-h-[60dvh] lg:grid-cols-2">
        <section className="relative isolate flex min-h-[350px] flex-col overflow-hidden bg-[#09245A] p-7 text-white sm:min-h-[410px] sm:p-10 lg:min-h-full lg:p-12 xl:p-14">
          <div className="absolute inset-0 -z-20 bg-[url('/electroxtech-login-background.png')] bg-cover bg-center" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-950/90 via-blue-900/65 to-cyan-800/55" />

          <Link
            href="/"
            className="pt-4"
          >
            <Image
              src="/logo.jpeg"

              alt={BRAND_NAME}

              width={120}

              height={120}

              className="h-16 w-auto"

            />


          </Link>

          <div className="relative z-10 mt-9 max-w-md sm:mt-12 lg:mt-16">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-200/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-cyan-100 backdrop-blur-sm sm:text-xs">
              <Zap aria-hidden="true" className="h-3.5 w-3.5 fill-cyan-300 text-cyan-300" />
              ACCOUNT RECOVERY
            </div>
            <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl xl:text-[2.75rem]">
              Let&apos;s get you back to what you love.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-blue-100/85 sm:text-base sm:leading-7">
              A quick reset gets you back to discovering your favorite tech and managing your ElectroXtech account.
            </p>
          </div>

          <div className="mt-auto hidden items-center gap-3 pt-10 text-xs font-medium text-blue-100/90 sm:flex">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-300/15 text-cyan-200">
              <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            </span>
            Password reset links are sent securely to your email.
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full border border-cyan-100/15 sm:h-80 sm:w-80" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-6 h-44 w-44 rounded-full border border-cyan-100/15 sm:h-60 sm:w-60" />
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-12 sm:py-12 lg:px-14 xl:px-20">
          <div className="w-full max-w-sm">
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <KeyRound aria-hidden="true" className="h-5 w-5" />
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Forgot password?</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">Enter your account email and we&apos;ll send reset instructions.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
                <div className="relative">
                  <Mail aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className="h-12 rounded-xl border-transparent bg-slate-100/80 pl-11 text-sm placeholder:text-slate-400 focus-visible:border-blue-300 focus-visible:bg-white focus-visible:ring-blue-500/15"
                    {...register("email", {
                      required: "Email is required",
                      pattern: { value: /[^\s@]+@[^\s@]+\.[^\s@]+/, message: "Enter a valid email address" },
                    })}
                  />
                </div>
                {errors.email && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.email.message}</p>}
              </div>

              <Button
                type="submit"
                disabled={isPending}
                className="mt-2 h-12 w-full rounded-xl bg-blue-600 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
              >
                {isPending ? "Sending instructions…" : <>Send reset instructions <ArrowRight aria-hidden="true" className="h-4 w-4" /></>}
              </Button>
            </form>

            <div className="mt-7 flex items-center gap-3 text-xs text-slate-400">
              <span className="h-px flex-1 bg-slate-200" />
              <span>Remembered it?</span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <p className="mt-6 text-center">
              <Link href="/login" className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-800">
                <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Back to login
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
