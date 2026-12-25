"use client";

import { Slider } from "@/components/ui/slider";
import { useCatalogPrice } from "./catalog-price-context";

const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export default function CatalogPriceFilter() {
  const { bounds, priceRange, setPriceRange } = useCatalogPrice();

  return (
    <section aria-label="Filter by price" className="rounded-lg border border-border bg-background p-4">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="text-sm font-semibold">Price range</h2>
        <span className="text-sm text-muted-foreground">
          {formatPrice(priceRange[0])} – {formatPrice(priceRange[1])}
        </span>
      </div>
      <Slider
        aria-label="Price range"
        value={priceRange}
        onValueChange={(values) => {
          if (values.length === 2) setPriceRange([values[0], values[1]]);
        }}
        min={bounds[0]}
        max={bounds[1]}
        step={Math.max(1, Math.ceil((bounds[1] - bounds[0]) / 100))}
        className="w-full py-1"
      />
    </section>
  );
}
