"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Category } from "../types";
import { SafeImage } from "../../categories-carousel";
import { motion, AnimatePresence } from "framer-motion";

type Props = {
  categories: Category[];
};

export default function Categories({ categories }: Props) {
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  const toggleCategory = (url: string) => {
    setOpenCategory((prev) => (prev === url ? null : url));
  };

  return (
    <section
      aria-labelledby="browse-categories-heading"
      className="w-full rounded-lg border border-border bg-background p-3"
    >
      <h2 id="browse-categories-heading" className="mb-2 px-1 text-sm font-semibold text-foreground">
        Browse categories
      </h2>

      <div className="max-h-80 space-y-1 overflow-y-auto pr-1">
        {categories?.map((category) => {
          const subcategories = Array.isArray(category.subcategories) ? category.subcategories : [];
          const hasSubcategories = subcategories.length > 0;
          const isOpen = hasSubcategories && openCategory === category.url;

          const categoryContent = (
            <>
              <div className="flex min-w-0 items-center gap-3">
                <SafeImage
                  src={category.image}
                  alt={category.name}
                  width={32}
                  height={32}
                  className="h-8 max-w-8 rounded-md object-cover"
                />
                <span className="truncate text-sm font-medium">{category.name}</span>
              </div>
              {hasSubcategories && (
                <ChevronDown
                  aria-hidden="true"
                  className={`size-4 shrink-0 text-muted-foreground transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                />
              )}
            </>
          );

          return (
            <div key={category.url} className="overflow-hidden rounded-lg">
              {hasSubcategories ? (
                <button
                  type="button"
                  onClick={() => toggleCategory(category.url)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left transition-colors hover:bg-primary-500/5"
                >
                  {categoryContent}
                </button>
              ) : (
                <Link
                  href={`/catalog/${category.url}`}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left transition-colors hover:bg-primary-500/5"
                >
                  {categoryContent}
                </Link>
              )}

              <AnimatePresence initial={false}>
                {hasSubcategories && isOpen && (
                  <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden pl-10"
                  >
                    {subcategories.map((sub) => (
                      <Link
                        key={sub.url}
                        href={`/catalog/${sub.url}`}
                        className="flex justify-between gap-2 rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-primary-500/5 hover:text-primary-900"
                      >
                        <span>{sub.name}</span>
                        <span className="shrink-0 text-muted-foreground">({sub.products})</span>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
