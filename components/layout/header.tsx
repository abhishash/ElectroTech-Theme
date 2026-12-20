"use client";

import { Grid2X2, LayoutGrid, Search, User } from "lucide-react";
import Link from "next/link";

import Cart from "../elements/cart";
import { useEffect, useState } from "react";
import { SearchBar } from "./Search-bar";
import Image from "next/image";
import { WebsiteConfigTypes } from "@/lib/types";
import { imageBaseUrl } from "@/lib/constants";

export function Header({ websiteConfig }: {
  websiteConfig?: WebsiteConfigTypes | null
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header className="bg-white">
        {/* 🔥 Fixed Header */}
        <div
          className={`fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-300 ${scrolled ? "shadow-md" : ""}`}
        >
          <div className="container mx-auto px-4 sm:px-10 py-3 sm:py-1">
            {/* 🔹 Top Row */}
            <div className="flex items-center justify-between">
              {/* LEFT */}
              <div className="flex items-center gap-3">
                {/* Logo */}
                <Link
                  href="/"
                  className="text-xl md:text-2xl font-semibold text-green-600"
                >
                  <Image src={websiteConfig?.image ? `${imageBaseUrl}${websiteConfig.image}` : "/logo.jpeg"} alt="electroxtech-logo" width={180} height={100} className="h-auto w-[130px] md:w-[180px]" />
                </Link>
              </div>

              {/* RIGHT */}
              <div className="hidden md:flex items-center gap-4">
                {/* Desktop Search */}
                <div className="hidden md:block w-100">
                  <SearchBar placeholder="Search products..." />
                </div>
                <Link href="/customer/profile">
                  <User className="h-5 w-5 text-gray-600 hover:text-black" />
                </Link>
                <Cart />
              </div>
              <button
                type="button"
                aria-label={mobileSearchOpen ? "Close search" : "Open search"}
                aria-expanded={mobileSearchOpen}
                onClick={() => setMobileSearchOpen((open) => !open)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-gray-700 md:hidden"
              >
                <Search className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Search */}
            <div className={`${mobileSearchOpen ? "mt-3" : "hidden"} md:hidden`}>
              <SearchBar placeholder="Search products..." />
            </div>
          </div>
        </div>
      </header>
      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-gray-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_rgba(15,23,42,0.08)] backdrop-blur md:hidden">
        <Link href="/" className="flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium text-gray-600">
          <Grid2X2 className="h-5 w-5" />
          All
        </Link>
        <Link href="/catalog" className="flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium text-gray-600">
          <LayoutGrid className="h-5 w-5" />
          Category
        </Link>
        <div className="flex gap-y-1 items-center flex-col justify-center ">
          <Cart />
          <span className="text-[11px] font-medium text-gray-600">Cart</span>
        </div>
        <Link href="/customer/profile" className="flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium text-gray-600">
          <User className="h-5 w-5" />
          Profile
        </Link>
      </nav>
    </>

  );
}
