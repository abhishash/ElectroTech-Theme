"use client";

import { useCallback, useState, useEffect, useRef } from "react";
import { Search, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { ScrollArea } from "../ui/scroll-area";
import { useQuery } from "@tanstack/react-query";
import { fetchHandler, methods } from "@/lib/fetch-handler";
import { SEARCH_PRODUCTS } from "@/lib/constants";
import { ProductDataTypesList } from "@/lib/types";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

export function SearchBar({
  placeholder = "Search products...",
}: { placeholder?: string; }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  /* ==============================
     Debounce Logic
  ============================== */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  /* ==============================
     TanStack Query
  ============================== */
  const { data, isPending } = useQuery<ProductDataTypesList>({
    queryKey: ["search", debouncedQuery],
    queryFn: () =>
      fetchHandler({
        endpoint: `${SEARCH_PRODUCTS.endpoint}?q=${debouncedQuery}`,
        method: SEARCH_PRODUCTS.method as methods,
      }),
    enabled: debouncedQuery.length >= 2,
    staleTime: 1000 * 60,
  });

  const results = data?.data ?? [];

  /* ==============================
     Handlers
  ============================== */
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
        setIsOpen(true);
    },
    [],
  );

  const handleClear = () => {
    setSearchQuery("");
    setDebouncedQuery("");
    setIsOpen(false);
  };

  /* ==============================
     Close Dropdown on Outside Click
  ============================== */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative w-full sm:min-w-sm" ref={dropdownRef}>
      <div className={`relative flex items-center rounded-xl border bg-white transition-all ${isOpen ? "border-primary-500 ring-4 ring-primary-500/10" : "border-gray-200 hover:border-gray-300"}`}>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-400" />

        <Input
          type="text"
          placeholder={placeholder}
          className="h-11 rounded-xl border-0 bg-transparent pl-11 pr-11 text-sm shadow-none placeholder:text-gray-400 focus-visible:ring-0"
          value={searchQuery}
          onChange={handleSearchChange}
          onFocus={() => setIsOpen(true)}
        />

        {isPending && searchQuery?.length > 1 && (
          <Loader2 className="absolute right-3 h-5 w-5 animate-spin" />
        )}

        {searchQuery && !isPending && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={handleClear}
            className="absolute right-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && searchQuery.length > 1 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl shadow-gray-900/10 animate-in fade-in slide-in-from-top-2 duration-150">
          {isPending && (
            <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3 text-xs font-medium text-gray-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary-500" /> Searching products
            </div>
          )}
          <ScrollArea className="h-80">
            {results.length > 0 ? (
              <div className="p-2">
                {results.map((product) => (
                  <Link
                    href={`/product/${product?.url}`}
                    key={product.url}
                    onClick={handleClear}
                  >
                    <div className="flex cursor-pointer items-center gap-3 rounded-xl p-3 transition-colors hover:bg-gray-50" >
                      <Image
                        src={`${process.env.ASSET_ENDPOINS}${product?.image}` || "/placeholder.svg"}
                        alt={product.name}
                        width={40}
                        height={40}
                        className="h-12 w-12 rounded-lg border border-gray-100 bg-gray-50 object-cover"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="mt-0.5 text-sm font-semibold text-primary-700">
                          {formatPrice(parseInt(product.price), "INR")}
                        </p>
                      </div>
                    </div>

                  </Link>
                ))}
              </div>
            ) : (
              !isPending && (
                <div className="h-60 flex flex-col items-center justify-center text-sm text-gray-500 text-center gap-2">
                  <Image
                    src="/image.png"
                    alt="No products found"
                    width={80}
                    height={80}
                  />
                  <span>No products found</span>
                </div>
              )
            )}
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
