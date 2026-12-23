"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BRAND_NAME } from "@/lib/constants";
import { ArrowRight, CircuitBoard, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Zap } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Image from "next/image";

type FormValues = {
  email: string;
  password: string;
};

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      email: process.env.DEMO_USER,
      password: process.env.DEMO_PASSWORD,
    }
  });

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    try {
      const response = await signIn("credentials", {
        username: data.email,
        password: data.password,
        redirect: false,
        callbackUrl: "/",
      });

      if (response?.ok) router.push("/");
      else toast.warning(response?.error || "Invalid email or password");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-6 sm:px-6 lg:py-0">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_80px_-28px_rgba(15,23,42,0.24)] lg:min-h-[50dvh] lg:grid-cols-2">
        <section className="relative isolate flex min-h-[370px] flex-col overflow-hidden bg-[#09245A] p-7 text-white sm:min-h-[430px] sm:p-10 lg:min-h-full lg:p-12 xl:p-14">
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

          <div className="relative z-10 mt-10 max-w-md sm:mt-12 lg:mt-16">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-200/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-cyan-100 backdrop-blur-sm sm:text-xs">
              <Zap aria-hidden="true" className="h-3.5 w-3.5 fill-cyan-300 text-cyan-300" />
              TECH THAT MOVES YOU
            </div>
            <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl xl:text-[2.75rem]">
              Upgrade your world with technology that works for you.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-blue-100/85 sm:text-base sm:leading-7">
              Discover smart devices, everyday electronics, and accessories picked to keep you connected.
            </p>
          </div>

          <div className="mt-auto hidden items-center gap-3 pt-12 text-xs font-medium text-blue-100/90 sm:flex">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-300/15 text-cyan-200">
              <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            </span>
            Trusted tech. Secure shopping. Support that cares.
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full border border-cyan-100/15 sm:h-80 sm:w-80" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-6 h-44 w-44 rounded-full border border-cyan-100/15 sm:h-60 sm:w-60" />
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-12 sm:py-12 lg:px-14 xl:px-20">
          <div className="w-full max-w-sm">
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <CircuitBoard aria-hidden="true" className="h-6 w-6" />
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Welcome back</h2>
              <p className="mt-2 text-sm text-slate-500">Please log in to your account</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <label htmlFor="email" className="sr-only">Email address</label>
                <div className="relative">
                  <Mail aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Email address"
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

              <div>
                <label htmlFor="password" className="sr-only">Password</label>
                <div className="relative">
                  <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Password"
                    aria-invalid={Boolean(errors.password)}
                    className="h-12 rounded-xl border-transparent bg-slate-100/80 pl-11 pr-11 text-sm placeholder:text-slate-400 focus-visible:border-blue-300 focus-visible:bg-white focus-visible:ring-blue-500/15"
                    {...register("password", { required: "Password is required" })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    {showPassword ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.password.message}</p>}
              </div>

              <div className="flex justify-end pt-0.5">
                <Link href="/forget-password" className="text-xs font-semibold text-slate-500 transition hover:text-blue-700">Forgot password?</Link>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-xl bg-blue-600 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
              >
                {loading ? "Logging in…" : <>Login <ArrowRight aria-hidden="true" className="h-4 w-4" /></>}
              </Button>
            </form>

            <div className="mt-7 flex items-center gap-3 text-xs text-slate-400">
              <span className="h-px flex-1 bg-slate-200" />
              <span>Secure login</span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <p className="mt-7 text-center text-sm text-slate-500">
              Don&apos;t have an account? <Link href="/signup" className="font-bold text-blue-600 hover:text-blue-800">Sign up</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
