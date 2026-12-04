import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { ArrowRight, ImageOff, Sparkles, Star } from "lucide-react";
import { getCachedProducts } from "@/lib/api/product";
import ActionButton from "@/components/ui/ActionButton";
import WishlistToggleButton from "@/components/wishlist/WishlistToggleButton";

function formatPrice(price) {
  return `৳${Number(price).toLocaleString("en-US")}`;
}

function NewArrivalsGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-slate-100 bg-white p-3 sm:rounded-3xl sm:p-4"
        >
          <div className="aspect-square w-full rounded-xl bg-slate-100 sm:rounded-2xl" />
          <div className="mt-4 h-4 w-3/4 rounded bg-slate-100" />
          <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
          <div className="mt-4 h-10 w-full rounded-xl bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

async function NewArrivalsGrid() {
  let products = [];

  try {
    const productResult = await getCachedProducts({
      page: 1,
      limit: 8,
      sort: "newest",
      status: "Active",
    });

    if (productResult?.success && Array.isArray(productResult.data)) {
      products = productResult.data.map((product) => ({
        ...product,
        id: String(product._id),
        image: product.images?.[0] || null,
        badge: "NEW",
      }));
    }
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to load new arrivals:", error);
  }

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center text-sm text-slate-500">
        New arrivals are unavailable right now. Please check{" "}
        <Link href="/products" className="font-semibold text-blue-600 hover:underline">
          all products
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {products.map((product) => {
        const price = Number(product.price);
        const discountPrice = Number(product.discountPrice);
        const hasDiscount =
          product.discountPrice !== null &&
          product.discountPrice !== undefined &&
          product.discountPrice !== "" &&
          Number.isFinite(price) &&
          Number.isFinite(discountPrice) &&
          discountPrice >= 0 &&
          discountPrice < price;
        const discount = hasDiscount
          ? Math.round(((price - discountPrice) / price) * 100)
          : 0;

        return (
          <article
            key={product.id}
            className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-xl hover:shadow-slate-900/0.06 sm:rounded-3xl"
          >
            {/* Product Image */}
            <div className="relative m-2 aspect-square overflow-hidden rounded-xl bg-white sm:m-3 sm:rounded-2xl">
              <Link
                href={`/products/${product.id}`}
                aria-label={`View ${product.name}`}
                className="absolute inset-0"
              >
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 28vw, 22vw"
                    className="object-contain p-3 transition-transform duration-500 group-hover:scale-105 sm:p-5"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-300">
                    <ImageOff size={32} aria-hidden="true" />
                  </div>
                )}
              </Link>

              {/* Product Badge */}
              {(product.badge || discount > 0) && (
                <div className="absolute left-2 top-2 flex items-center gap-2 sm:left-3 sm:top-3">
                  {product.badge && (
                    <span
                      className={`rounded-full px-3 py-1.25 text-[10px] font-bold text-white sm:text-xs ${
                        product.badge === "TRENDING"
                          ? "bg-violet-600"
                          : "bg-emerald-600"
                      }`}
                    >
                      {product.badge}
                    </span>
                  )}

                  {discount > 0 && (
                    <span className="rounded-full bg-[#242424] px-3 py-1.25 text-[10px] font-bold text-white sm:text-xs">
                      -{discount}%
                    </span>
                  )}
                </div>
              )}

              {/* Wishlist Button */}
              <WishlistToggleButton
                productId={product.id}
                productName={product.name}
                className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors sm:right-3 sm:top-3"
              />
            </div>

            {/* Product Details */}
            <div className="px-3 pb-3 pt-1 sm:px-4 sm:pb-4">
              <Link href={`/products/${product.id}`}>
                <h3 className="line-clamp-2 min-h-10 text-xs font-semibold leading-5 text-slate-800 transition-colors hover:text-blue-600 sm:text-sm">
                  {product.name}
                </h3>
              </Link>

              {/* Rating */}
              {product.rating !== undefined && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        size={12}
                        fill={
                          index < Math.round(product.rating)
                            ? "currentColor"
                            : "none"
                        }
                        strokeWidth={1.5}
                      />
                    ))}
                  </div>

                  <span className="text-[10px] text-slate-400">
                    ({product.reviews})
                  </span>
                </div>
              )}

              {/* Price & Cart */}
              <div className="mt-3">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  {hasDiscount ? (
                    <>
                      <span className="text-[10px] text-slate-400 line-through sm:text-xs">
                        {formatPrice(price)}
                      </span>
                      <span className="text-sm font-bold text-blue-600 sm:text-base">
                        {formatPrice(discountPrice)}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm font-bold text-slate-900 sm:text-base">
                      {formatPrice(price)}
                    </span>
                  )}
                </div>

                <ActionButton product={product} />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default function NewArrivals() {
  return (
    <section className="bg-white py-8 text-slate-900 sm:py-14">
      <div className="mx-auto container px-5">
        {/* Section Heading */}
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
              <Sparkles size={14} />
              Freshly Added
            </div>

            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              New Arrivals
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
              Discover the latest accessories to upgrade your everyday tech.
            </p>
          </div>

          <Link
            href="/products"
            className="hidden h-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600 sm:inline-flex"
          >
            View All
            <ArrowRight size={16} className="ml-2" />
          </Link>
        </div>

        {/* Product Grid */}
        <Suspense fallback={<NewArrivalsGridSkeleton />}>
          <NewArrivalsGrid />
        </Suspense>

        {/* Mobile View All */}
        <div className="mt-7 flex justify-center sm:hidden">
          <Link
            href="/products"
            className="inline-flex h-10 items-center justify-center rounded-full border border-slate-200 bg-white px-6 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
          >
            View All Products
            <ArrowRight size={16} className="ml-2" />
          </Link>
        </div>
      </div>
    </section>
  );
}
