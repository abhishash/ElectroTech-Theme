"use client";

import { User } from "lucide-react";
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
                  <Image src={websiteConfig?.image ? `${imageBaseUrl}${websiteConfig.image}` : "/logo.jpeg"} alt="Heaven-logo" width={180} height={100} />
                </Link>
              </div>

              {/* RIGHT */}
              <div className="flex items-center gap-4">
                {/* Desktop Search */}
                <div className="hidden md:block w-[400px]">
                  <SearchBar placeholder="Search products..." />
                </div>
                <Link href="/customer/profile">
                  <User className="h-5 w-5 text-gray-600 hover:text-black" />
                </Link>
                <Cart />
              </div>
            </div>

            {/* Mobile Search */}
            <div className="mt-3 md:hidden">
              <SearchBar placeholder="Search products..." />
            </div>
          </div>
        </div>
      </header>
    </>

  );
}
