"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function EmptyCategory() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-slate-50 via-white to-blue-50 px-5 py-12 sm:min-h-[70vh]">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-lg text-center"
      >
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
        >
          <Image
            src="/electroxtech-empty.png"
            className="h-60 min-w-120"
            alt="A glowing circuit chip inside a package"
            width={400}
            height={400}
            priority
          />
        </motion.div>

        <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-primary-500">
          ElectroXtech
        </p>
        <div className="flex items-center justify-center gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-primary-900 sm:text-3xl">
            This collection is powering up
          </h1>
          <Sparkles aria-hidden="true" className="h-5 w-5 shrink-0 text-cyan-500 sm:h-6 sm:w-6" />
        </div>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
          We’re getting the latest tech ready for you. Check back soon for new
          electronics, smart devices, and accessories.
        </p>

        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary-500/20 transition hover:-translate-y-0.5 hover:bg-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
        >
          Explore products
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
        <p className="mt-5 text-xs font-medium text-slate-400">
          Smart tech. Better everyday.
        </p>
      </motion.div>
    </section>
  );
}
