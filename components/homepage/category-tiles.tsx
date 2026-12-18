import Link from "next/link";
import { Category } from "@/lib/types";
import { SafeImage } from "../elements/categories-carousel";

export function CategoryTiles({ categories }: { categories: Category[] }) {
  const isCarousel = categories?.length > 5;

  if (!categories?.length) return null;

  return (
    <nav aria-label="Shop by category" className="my-4 sm:my-6">
      <div
        className={isCarousel ? "overflow-x-auto scrollbar-hide" : undefined}
      >
        <div
          className={
            isCarousel
              ? "flex gap-2"
              : "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
          }
        >
        {categories.map((category) => (
          <Link
            key={category.url}
            href={`/catalog/${category.url}`}
            className={`group flex min-h-[76px] items-center gap-2 rounded-lg bg-[#f5f5f3] px-3 py-2 transition-colors hover:bg-[#ededeb] sm:gap-3 sm:px-4 ${
              isCarousel ? "min-w-0 flex-[0_0_82%] sm:flex-[0_0_48%] lg:flex-[0_0_19%]" : ""
            }`}
          >
            <div className="relative h-20 w-20 shrink-0 sm:h-18 sm:w-20">
              <SafeImage
                src={category.image}
                alt={category.name}
                width={120}
                height={120}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="line-clamp-2 text-xs font-semibold leading-tight text-gray-800 sm:text-sm">
                {category.name}
              </p>
              <span className="mt-1 block text-[10px] font-medium text-gray-600 group-hover:text-green-700 sm:text-xs">
                Shop Now
              </span>
            </div>
          </Link>
        ))}
        </div>
      </div>
    </nav>
  );
}