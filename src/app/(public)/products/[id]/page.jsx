import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { unstable_rethrow } from "next/navigation";
import { ChevronLeft, ChevronRight, ImageOff, Package } from "lucide-react";

import { getCachedProductById, getCachedProducts } from "@/lib/api/product";

import { getEffectivePrice, hasValidDiscountPrice } from "@/lib/product-price";

import { SITE_URL } from "@/lib/seo";

import ProductDetailClient from "./ProductDetailClient";

const formatPrice = (price) => `৳${Number(price || 0).toLocaleString("en-BD")}`;

const formatSpecificationValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Not specified";
  }

  return typeof value === "object" ? JSON.stringify(value) : String(value);
};

const normalizeSpecifications = (specifications, product) => {
  const fallback = {
    Brand: product.brand || "Not specified",
    Category: product.category || "Not specified",
    Stock: Number(product.stock) > 0 ? product.stock : "Out of stock",
  };

  if (Array.isArray(specifications)) {
    const entries = specifications
      .map((specification) => {
        if (Array.isArray(specification)) {
          return specification;
        }

        if (specification && typeof specification === "object") {
          return [
            specification.key ?? specification.label,
            specification.value,
          ];
        }

        return [];
      })
      .filter(
        ([key]) => key !== null && key !== undefined && String(key).trim(),
      );

    if (entries.length > 0) {
      return entries.map(([key, value]) => [
        String(key),
        formatSpecificationValue(value),
      ]);
    }
  } else if (specifications && typeof specifications === "object") {
    const entries = Object.entries(specifications);

    if (entries.length > 0) {
      return entries.map(([key, value]) => [
        key,
        formatSpecificationValue(value),
      ]);
    }
  }

  return Object.entries(fallback).map(([key, value]) => [
    key,
    formatSpecificationValue(value),
  ]);
};

// Convert product images into absolute URLs for Google.
const getAbsoluteProductImages = (images) => {
  if (!Array.isArray(images)) {
    return [];
  }

  return images
    .filter((image) => typeof image === "string" && image.trim().length > 0)
    .map((image) => {
      try {
        const imageUrl = new URL(image, SITE_URL);

        if (imageUrl.protocol !== "https:" && imageUrl.protocol !== "http:") {
          return null;
        }

        return imageUrl.toString();
      } catch {
        return null;
      }
    })
    .filter(Boolean);
};

// Generate Product Structured Data (JSON-LD).
const createProductSchema = (product, productId) => {
  const productUrl = `${SITE_URL}/products/${encodeURIComponent(productId)}`;

  const productImages = getAbsoluteProductImages(product.images);

  const effectivePrice = Number(getEffectivePrice(product));

  const stock = Number(product.stock);

  const hasValidPrice = Number.isFinite(effectivePrice) && effectivePrice > 0;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",

    name: String(product.name || "Technology & Gadgets Store"),

    description: String(
      product.description ||
        `${product.name || "Technology & Gadgets Store"} available at UniTech.`,
    ),

    url: productUrl,

    ...(productImages.length > 0 && {
      image: productImages,
    }),

    ...(product.sku && {
      sku: String(product.sku),
    }),

    ...(product.brand && {
      brand: {
        "@type": "Brand",
        name: String(product.brand),
      },
    }),

    ...(product.category && {
      category: String(product.category),
    }),

    ...(hasValidPrice && {
      offers: {
        "@type": "Offer",

        url: productUrl,

        priceCurrency: "BDT",

        price: effectivePrice,

        availability:
          Number.isFinite(stock) && stock > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",

        itemCondition: "https://schema.org/NewCondition",

        seller: {
          "@type": "Organization",
          name: "UniTech",
          url: SITE_URL,
        },
      },
    }),
  };

  // Prevent HTML/script injection through JSON-LD values.
  return JSON.stringify(schema).replace(/</g, "\\u003c");
};

function ProductDetailsFallback() {
  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto container px-5 py-4">
          <div className="h-4 w-56 animate-pulse rounded bg-slate-100" />
        </div>
      </div>

      <section className="mx-auto container px-5 py-7 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="aspect-square animate-pulse rounded-3xl border border-slate-200 bg-white" />

          <div className="space-y-4">
            <div className="h-6 w-28 animate-pulse rounded bg-slate-200" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="h-8 w-40 animate-pulse rounded bg-slate-200" />
            <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100" />

            <div className="grid grid-cols-2 gap-3 pt-4">
              <div className="h-12 animate-pulse rounded-xl bg-slate-200" />
              <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function RelatedProductsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white p-3"
        >
          <div className="aspect-square rounded-xl bg-slate-100" />
          <div className="mt-4 h-4 w-3/4 rounded bg-slate-100" />
          <div className="mt-2 h-4 w-1/3 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

async function RelatedProducts({ category, currentProductId }) {
  let relatedProducts = [];

  try {
    const relatedResult = await getCachedProducts({
      category,
      page: 1,
      limit: 5,
    });

    if (relatedResult?.success && Array.isArray(relatedResult.data)) {
      relatedProducts = relatedResult.data
        .filter((item) => String(item._id) !== String(currentProductId))
        .slice(0, 4)
        .map((item) => ({
          ...item,
          id: String(item._id),
          image: item.images?.[0] || null,
        }));
    }
  } catch (error) {
    unstable_rethrow(error);

    console.error("Failed to load related products:", error);
  }

  if (relatedProducts.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
      {relatedProducts.map((item) => (
        <Link
          href={`/products/${item.id}`}
          key={item.id}
          className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
        >
          <div className="relative aspect-square bg-slate-50">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-300">
                <ImageOff size={28} aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="p-4">
            <h3 className="min-h-10 text-sm font-semibold leading-5 text-slate-800 transition-colors group-hover:text-blue-600">
              {item.name}
            </h3>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-900">
                {formatPrice(getEffectivePrice(item))}
              </span>

              {hasValidDiscountPrice(item) && (
                <span className="text-xs text-slate-400 line-through">
                  {formatPrice(item.price)}
                </span>
              )}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

async function ProductDetailsContent({ params }) {
  const resolvedParams = await params;
  const rawId = resolvedParams?.id;

  const productId = Array.isArray(rawId) ? rawId[0] : rawId;

  let result;
  let productError = "";

  try {
    result = await getCachedProductById(productId);
  } catch (error) {
    unstable_rethrow(error);

    productError = "Could not connect to the product service.";
  }

  const currentProduct = result?.success ? result.data : null;

  if (!currentProduct) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#f8fafc] px-5">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Package size={34} />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-slate-900">
            Product not found
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            {productError ||
              result?.message ||
              "This product is not available. Try another product from the listing page."}
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <ChevronLeft size={17} />
            Back to Products
          </Link>
        </div>
      </main>
    );
  }

  const normalizedProduct = {
    ...currentProduct,

    id: String(currentProduct._id),

    images: currentProduct.images?.length
      ? currentProduct.images
      : ["/favicon.ico"],

    features: Array.isArray(currentProduct.features)
      ? currentProduct.features
      : [],

    specifications: normalizeSpecifications(
      currentProduct.specifications,
      currentProduct,
    ),
  };

  // Generate JSON-LD for this individual product.
  const productJsonLd = createProductSchema(currentProduct, productId);

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Product Structured Data for Google */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: productJsonLd,
        }}
      />

      {/* Breadcrumb */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto container px-5 py-4">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <Link href="/" className="hover:text-blue-600">
              Home
            </Link>

            <ChevronRight size={13} />

            <Link href="/products" className="hover:text-blue-600">
              Products
            </Link>

            <ChevronRight size={13} />

            <Link
              href={`/products?category=${encodeURIComponent(normalizedProduct.category)}`}
              className="hover:text-blue-600"
            >
              {normalizedProduct.category}
            </Link>

            <ChevronRight size={13} />

            <span className="max-w-[180px] truncate font-medium text-slate-700 sm:max-w-xs">
              {normalizedProduct.name}
            </span>
          </nav>
        </div>
      </div>

      {/* Main Product */}
      <section className="mx-auto container px-5 py-7 sm:py-10 lg:py-12">
        <ProductDetailClient product={normalizedProduct} />

        {/* Related Products */}
        <section className="mt-10 sm:mt-14">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
                You may also like
              </p>

              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Related Products
              </h2>
            </div>

            <Link
              href="/products"
              className="hidden items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 sm:inline-flex"
            >
              View all
              <ChevronRight size={17} />
            </Link>
          </div>

          <Suspense fallback={<RelatedProductsSkeleton />}>
            <RelatedProducts
              category={currentProduct.category}
              currentProductId={normalizedProduct.id}
            />
          </Suspense>
        </section>
      </section>
    </main>
  );
}

export default function ProductDetailsPage({ params }) {
  return (
    <Suspense fallback={<ProductDetailsFallback />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
