import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import {
  ArrowRight,
  GraduationCap,
  ImageOff,
  PackageSearch,
  ShieldCheck,
} from "lucide-react";
import { getCachedProducts } from "@/lib/api/product";
import nstuCampusImg from "../../../../public/images/nstu.png";
import ActionButton from "@/components/ui/ActionButton";
import {
  getEffectivePrice,
  hasSellablePrice,
  hasValidDiscountPrice,
} from "@/lib/product-price";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Student Deals on Tech Accessories",
  description:
    "Discover budget-friendly Technology & Gadgets Store and everyday tech for NSTU students, with convenient delivery in Noakhali from UniTech.",
  path: "/deals",
});

const MAX_PRODUCTS = 20;
const formatPrice = (value) =>
  `৳${Number(value).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;

export default function DealsPage() {
  return (
    <div className="bg-white text-[#0F172A]">
      <div className="mx-auto container px-5 pb-16 pt-6">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="transition hover:text-blue-600">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-slate-800">
              Budget Deals
            </li>
          </ol>
        </nav>

        <section className="mt-6 grid overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col items-start justify-center px-6 py-9 sm:px-9 sm:py-12 lg:px-12">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700">
              <GraduationCap size={17} aria-hidden="true" />
              NSTU student collection
            </div>

            <h1 className="max-w-2xl text-3xl font-bold leading-tight text-[#0F172A] sm:text-4xl lg:text-[42px]">
              Products for NSTU Students
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Explore tech and accessories selected for campus life.
            </p>
          </div>

          <div className="relative min-h-64 border-t border-slate-200 bg-slate-100 sm:min-h-80 lg:min-h-95 lg:border-l lg:border-t-0">
            <Image
              src={nstuCampusImg}
              alt="Students at Noakhali Science and Technology University"
              fill
              preload
              placeholder="blur"
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover object-center"
            />
            <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-lg border border-white/80 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur-sm sm:bottom-6 sm:right-6 sm:px-4 sm:py-3 sm:text-sm">
              <ShieldCheck
                size={17}
                className="text-blue-600"
                aria-hidden="true"
              />
              Products at listed prices
            </div>
          </div>
        </section>

        <section aria-labelledby="deals-heading" className="pt-12 sm:pt-16">
          <div className="mb-7 border-b border-slate-200 pb-5 sm:mb-8 sm:flex sm:items-end sm:justify-between sm:gap-6">
            <div>
              <p className="mb-2 text-xs font-bold uppercase text-blue-700">
                Made for campus life
              </p>
              <h2
                id="deals-heading"
                className="text-2xl font-bold text-[#0F172A] sm:text-3xl"
              >
                NSTU Student Deals
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Explore our collection of products for campus life.
              </p>
            </div>
          </div>

          <Suspense fallback={<DealsProductsSkeleton />}>
            <DealsProducts />
          </Suspense>
        </section>

        <aside className="mt-12 flex flex-col gap-4 rounded-xl border border-blue-100 bg-blue-50/70 p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
            <GraduationCap size={22} aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">
              Tech picks for campus life
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Product prices are shown as listed.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function DealsProductsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-xl border border-slate-200 bg-white p-3"
        >
          <div className="aspect-square rounded-lg bg-slate-100" />
          <div className="mt-3 h-4 w-3/4 rounded bg-slate-100" />
          <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

async function DealsProducts() {
  let fetchProducts = null;
  try {
    fetchProducts = await getCachedProducts({
      page: 1,
      limit: MAX_PRODUCTS,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to load deals products:", error);
  }

  const products = (Array.isArray(fetchProducts?.data) ? fetchProducts.data : [])
    .filter(
      (product) =>
        product?._id &&
        product.name &&
        hasSellablePrice(product),
    )
    .slice(0, MAX_PRODUCTS);

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm ring-1 ring-slate-200">
          <PackageSearch size={25} aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-slate-900">
          No products available right now
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          Check back soon for products from the UniTech collection.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
        >
          Browse all products <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => {
        const effectivePrice = getEffectivePrice(product);
        const hasDiscount = hasValidDiscountPrice(product);
        const imageUrl = Array.isArray(product.images)
          ? product.images[0]
          : null;

        return (
          <article
            key={product._id}
            className="group min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-900/5"
          >
            <Link
              href={`/products/${product._id}`}
              aria-label={`View ${product.name}`}
              className="block"
            >
              <div className="relative aspect-square overflow-hidden bg-white">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 23vw"
                    className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03] sm:p-5"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-300">
                    <ImageOff size={32} aria-hidden="true" />
                  </div>
                )}
                {!product.stock && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/65">
                    <span className="rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">
                      Out of stock
                    </span>
                  </div>
                )}
              </div>

              <div className="px-3 pt-3 sm:px-4 sm:pt-4">
                {product.brand && (
                  <p className="mb-1.5 truncate text-[10px] font-semibold uppercase text-slate-400 sm:text-xs">
                    {product.brand}
                  </p>
                )}
                <h3 className="line-clamp-2 min-h-10 text-xs font-semibold leading-5 text-slate-800 transition-colors group-hover:text-blue-700 sm:text-sm">
                  {product.name}
                </h3>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  {hasDiscount && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatPrice(product.price)}
                    </span>
                  )}
                  <span className="text-base font-bold text-blue-700 sm:text-lg">
                    {formatPrice(effectivePrice)}
                  </span>
                </div>
              </div>
            </Link>
            <div className="px-3 pb-3 sm:px-4 sm:pb-4">
              <ActionButton product={product} />
            </div>
          </article>
        );
      })}
    </div>
  );
}
