"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { imageBaseUrl } from "@/lib/constants";

interface Brand {
  id: number;
  name: string;
  image: string;
  url: string;
}

interface ShopByBrandProps {
  brands: Brand[];
}

export function ShopByBrand({ brands }: ShopByBrandProps) {
  const [showAll, setShowAll] = useState(false);
  const visibleBrands = showAll ? brands : brands.slice(0, 4);

  return (
    <section aria-labelledby="catalog-brands-heading" className="mt-6 rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="catalog-brands-heading" className="text-sm font-semibold text-foreground">
          Shop by brand
        </h2>
        <span className="text-xs text-muted-foreground">{brands.length}</span>
      </div>
      <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
        {visibleBrands.map((brand, index) => (
          <li key={brand.id ?? `${brand.name}-${index}`}>
            <Link
              href={brand.url ? `/catalog/${brand.url}` : "/catalog"}
              aria-label={`Shop ${brand.name}`}
              className="group flex min-h-14 items-center gap-3 rounded-lg border border-border/70 bg-background px-2.5 py-2 transition-colors hover:border-primary-500/40 hover:bg-primary-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <span className="relative flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white p-1.5">
                <Image
                  src={`${imageBaseUrl ?? ""}${brand.image}`}
                  alt={`${brand.name} logo`}
                  fill
                  sizes="48px"
                  className="object-contain p-1"
                />
              </span>
              <span className="min-w-0 truncate text-sm font-medium text-foreground transition-colors group-hover:text-primary-900">
                {brand.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {brands.length > 4 && (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll((current) => !current)}
          className="mt-3 w-full rounded-md py-2 text-sm font-semibold text-primary-500 transition-colors hover:bg-primary-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
        >
          {showAll ? "Show less" : "Show more"}
        </button>
      )}
    </section>
  );
}
