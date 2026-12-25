"use client";

import { createContext, ReactNode, useContext, useState } from "react";

type PriceRange = [number, number];

interface CatalogPriceContextValue {
  bounds: PriceRange;
  priceRange: PriceRange;
  setPriceRange: (range: PriceRange) => void;
}

const CatalogPriceContext = createContext<CatalogPriceContextValue | null>(null);

export function CatalogPriceProvider({
  minPrice,
  maxPrice,
  children,
}: {
  minPrice: number;
  maxPrice: number;
  children: ReactNode;
}) {
  const bounds: PriceRange = [minPrice, Math.max(minPrice + 1, maxPrice)];
  const [priceRange, setPriceRange] = useState<PriceRange>(bounds);

  return (
    <CatalogPriceContext.Provider value={{ bounds, priceRange, setPriceRange }}>
      {children}
    </CatalogPriceContext.Provider>
  );
}

export function useCatalogPrice() {
  const context = useContext(CatalogPriceContext);
  if (!context) throw new Error("useCatalogPrice must be used inside CatalogPriceProvider");
  return context;
}
