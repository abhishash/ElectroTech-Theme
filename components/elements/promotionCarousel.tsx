"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { PermotionBanner } from "./permotion-banner";
import { PermotionsTypes } from "@/lib/types";

interface PromotionCarouselProps {
    promotions: PermotionsTypes[];
}

export default function PromotionCarousel({
    promotions,
}: PromotionCarouselProps) {
    const isCarousel = promotions.length > 2;
    const [emblaRef, emblaApi] = useEmblaCarousel({
        loop: promotions.length > 3,
        align: "start",
        slidesToScroll: 1,
    });

    const [selectedIndex, setSelectedIndex] = useState(0);

    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const isPaused = useRef(false);

    const stopAutoScroll = useCallback(() => {
        isPaused.current = true;

        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    const startAutoScroll = useCallback(() => {
        if (!isCarousel || !emblaApi || intervalRef.current) return;

        intervalRef.current = setInterval(() => {
            if (!isPaused.current) {
                emblaApi.scrollNext();
            }
        }, 3000);
    }, [emblaApi, isCarousel]);

    const resumeAutoScroll = useCallback(() => {
        isPaused.current = false;
        startAutoScroll();
    }, [startAutoScroll]);

    useEffect(() => {
        if (!emblaApi || !isCarousel) return;

        const onSelect = () => {
            setSelectedIndex(emblaApi.selectedScrollSnap());
        };

        onSelect();

        emblaApi.on("select", onSelect);

        startAutoScroll();

        return () => {
            emblaApi.off("select", onSelect);

            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [emblaApi, isCarousel, startAutoScroll]);

    if (!promotions?.length) return null;

    return (
        <div className="w-full">
            {/* Carousel */}
            <div
                ref={isCarousel ? emblaRef : undefined}
                className={isCarousel ? "overflow-hidden" : undefined}
                onMouseEnter={isCarousel ? stopAutoScroll : undefined}
                onMouseLeave={isCarousel ? resumeAutoScroll : undefined}
            >
                <div
                    className={
                        isCarousel
                            ? "flex gap-x-4"
                            : "flex flex-wrap justify-center gap-4"
                    }
                >
                    {promotions.map((item, index) => (
                        <div
                            key={`${item.image}-${index}`}
                            className={`shrink-0 overflow-hidden rounded-xl ${
                                isCarousel
                                    ? "basis-full sm:basis-[calc(50%-0.5rem)] lg:basis-[calc(33.333%-0.667rem)]"
                                    : "w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]"
                            }`}
                        >
                            <PermotionBanner values={item} />
                        </div>
                    ))}
                </div>
            </div>

            {/* Pagination Dots */}
            {isCarousel && (
                <div className="mt-5 flex justify-center gap-2">
                {Array.from(
                    {
                        length: emblaApi?.scrollSnapList().length || 0,
                    },
                    (_, index) => (
                        <button
                            key={index}
                            type="button"
                            aria-label={`Go to promotion ${index + 1}`}
                            onClick={() => emblaApi?.scrollTo(index)}
                            className={`h-2 rounded-full transition-all duration-300 ${selectedIndex === index
                                    ? "w-8 bg-primary-500"
                                    : "w-2 bg-slate-300 hover:bg-slate-400"
                                }`}
                        />
                    )
                )}
                </div>
            )}
        </div>
    );
}