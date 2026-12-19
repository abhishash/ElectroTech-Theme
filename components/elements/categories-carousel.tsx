"use client";

import { Bell, ChevronLeft, ChevronRight, Rocket } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ProductCard } from "./product-card";
import useEmblaCarousel from "embla-carousel-react";
import { ProductTypes, SubCategory } from "@/lib/types";
import Link from "next/link";
import Image from "next/image";
import { imageNotFound } from "@/lib/constants";
import { toast } from "sonner";

export interface Product {
    id: string;
    image: string;
    title: string;
    description: string;
    price: number;
    originalPrice: number;
    quantity: string;
    category: string;
    rating: number;
    reviewCount: number;
}

interface ProductCarouselProps {
    title: string;
    subCategories: SubCategory[];
}

export function CategoriesCarousel({ title, subCategories }: ProductCarouselProps) {
    const [emblaRef, emblaApi] = useEmblaCarousel({ slidesToScroll: 4 });
    const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
    const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
    const [launchNotifications, setLaunchNotifications] = useState<string[]>([]);

    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem("heaven-kart-launch-notifications") ?? "[]");
            if (Array.isArray(saved)) setLaunchNotifications(saved.filter((item): item is string => typeof item === "string"));
        } catch {
            localStorage.removeItem("heaven-kart-launch-notifications");
        }
    }, []);

    const scrollPrev = useCallback(() => {
        if (emblaApi) emblaApi.scrollPrev();
    }, [emblaApi]);

    const scrollNext = useCallback(() => {
        if (emblaApi) emblaApi.scrollNext();
    }, [emblaApi]);

    const onSelect = useCallback(() => {
        if (!emblaApi) return;
        setPrevBtnDisabled(!emblaApi.canScrollPrev());
        setNextBtnDisabled(!emblaApi.canScrollNext());
    }, [emblaApi]);

    useEffect(() => {
        if (!emblaApi) return;

        emblaApi.on("select", onSelect);
        emblaApi.on("reInit", onSelect);

        // cleanup
        return () => {
            emblaApi.off("select", onSelect);
            emblaApi.off("reInit", onSelect);
        };
    }, [emblaApi, onSelect]);


    return (
        <section className="space-y-3 sm:space-y-6">
            {/* Section Title */}
            <h1 className="text-lg sm:text-xl font-bold text-primary-900">
                {title}
            </h1>

            {/* Cards Row */}
            <div className="grid grid-cols-2 gap-3 pb-4 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 xl:grid-cols-7">
                {subCategories?.map((product) => {
                    const launchingSoon = product.products === 0;
                    const isNotified = launchNotifications.includes(product.url);
                    const card = (
                        <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary-500/30 hover:shadow-md">
                            <div className="relative aspect-[4/3] overflow-hidden bg-slate-50">
                                <SafeImage
                                    src={product.image}
                                    alt={product.name}
                                    width={400}
                                    height={300}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                />
                                {launchingSoon ? (
                                    <div className="absolute inset-x-0 bottom-0 rounded-t-sm flex items-center justify-center gap-2 bg-primary-900/95 px-2 py-2 text-xs font-bold text-white sm:py-2 opacity-95">
                                        <Rocket aria-hidden="true" className="h-4 w-4" />
                                        Launching Soon
                                    </div>
                                ) : (
                                    <span className="absolute right-2.5 top-2.5 rounded-full bg-primary-500 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm sm:text-xs">
                                        {product.products}+
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-1 flex-col p-3 sm:px-2 sm:py-3">
                                <h2 className="truncate text-[10px] font-bold text-primary-900 sm:text-sm" title={product.name}>
                                    {product.name}
                                </h2>
                                {launchingSoon ? (
                                    <button
                                        type="button"
                                        onClick={(event) => {
                                            event.preventDefault();
                                            event.stopPropagation();
                                            if (isNotified) {
                                                toast.info(`${product.name} is already saved on this device.`);
                                                return;
                                            }
                                            const updated = [...launchNotifications, product.url];
                                            setLaunchNotifications(updated);
                                            localStorage.setItem("heaven-kart-launch-notifications", JSON.stringify(updated));
                                            toast.success(`${product.name} saved to your launch list on this device.`);
                                        }}
                                        disabled={isNotified}
                                        aria-pressed={isNotified}
                                        className={`mt-1 text-nowrap disabled:cursor-not-allowed cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 sm:py-2.5  ${isNotified ? "border-primary-500 bg-primary-500 text-white" : "border-primary-500 bg-white text-primary-500 hover:bg-primary-600 hover:text-white"}`}
                                    >
                                        <Bell aria-hidden="true" className="h-4 w-4" />
                                        {isNotified ? "You're on the list!" : "Notify Me"}
                                    </button>
                                ) : (
                                    <p className="mt-1.5 text-sm font-bold text-primary-500 sm:text-base">View Store <span aria-hidden="true">›</span></p>
                                )}
                            </div>
                        </div>
                    );

                    return launchingSoon ? (
                        <div key={product.url} className="h-full min-w-0">{card}</div>
                    ) : (
                        <Link key={product.url} href={`/catalog/${product.url}`} className="h-full min-w-0">
                            {card}
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}





interface SafeImageProps {
    src?: string;
    alt: string;
    width: number;
    height: number;
    className?: string;
}

export function SafeImage({
    src,
    alt,
    width,
    height,
    className,
}: SafeImageProps) {
    const [imgSrc, setImgSrc] = useState(
        src ? `${process.env.ASSET_ENDPOINS}${src}` : imageNotFound
    );

    return (
        <Image
            src={imgSrc}
            alt={alt}
            width={width}
            height={height}
            onError={() => setImgSrc(imageNotFound)}
            className={className}
        />
    );
}
