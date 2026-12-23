"use client";

import { ShoppingCart, RefreshCcw, Home } from "lucide-react";
import Link from "next/link";
import { BRAND_NAME } from "@/lib/constants";
import Image from "next/image";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {

  console.error("Application crashed:", error);

  return (
    <html lang="en">
      <body>
        <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100 flex items-center justify-center px-5">

          <div className="max-w-lg w-full text-center">

            {/* Logo */}
            <div className="flex justify-center mb-8">
              <div className="flex items-center gap-2 text-3xl font-extrabold">
                <Link
                  href="/"
                  className="text-xl md:text-2xl font-semibold text-green-600"
                >
                  <Image src={"/logo.jpeg"} alt="electroxtech-logo" width={180} height={100} className="h-auto w-[130px] md:w-[180px]" />
                </Link>


              </div>
            </div>


            {/* Error Card */}
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">


              <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-red-50">

                <span className="text-5xl">
                  😟
                </span>

              </div>


              <h1 className="text-3xl font-bold text-gray-900">
                Oops! Something went wrong
              </h1>


              <p className="mt-4 text-gray-500 leading-relaxed">
                We are unable to load {BRAND_NAME} right now.
                Please try again or return to shopping.
              </p>


              {/* Error message only development */}
              {process.env.NODE_ENV === "development" && (
                <div className="mt-5 rounded-xl bg-red-50 p-4 text-left text-sm text-red-600">
                  {error.message}
                </div>
              )}



              <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">


                <button
                  onClick={() => reset()}
                  className="
                    flex items-center justify-center gap-2
                    rounded-xl
                    bg-primary-500
                    px-6
                    py-3 cursor-pointer
                    text-white
                    font-semibold
                    hover:bg-primary-500/90
                    transition
                    shadow-md
                  "
                >

                  <RefreshCcw size={18} />

                  Try Again

                </button>



                <Link
                  href="/"
                  className="
                    flex items-center justify-center gap-2
                    rounded-xl
                    border
                    border-gray-200
                    px-6
                    py-3
                    font-semibold
                    text-gray-700
                    hover:bg-gray-50
                    transition
                  "
                >

                  <Home size={18} />

                  Home

                </Link>


              </div>


            </div>



            <p className="mt-6 text-sm text-gray-400">
              © {new Date().getFullYear()} {BRAND_NAME}. Happy Shopping 🛒
            </p>


          </div>


        </main>
      </body>
    </html>
  );
}
