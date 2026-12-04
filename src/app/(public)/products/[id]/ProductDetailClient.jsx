"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ChevronRight,
  Heart,
  ShoppingCart,
  Star,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
  Share2,
  BadgeCheck,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/useWishlist";
import {
  getDiscountPercentage,
  getEffectivePrice,
  hasValidDiscountPrice,
} from "@/lib/product-price";

const formatPrice = (price) => `৳${Number(price || 0).toLocaleString("en-BD")}`;

export default function ProductDetailClient({ product }) {
  const { addItem, items: cartItems } = useCart();
  const { productIds: wishlistedProductIds, toggleProduct: toggleWishlist } =
    useWishlist();
  const router = useRouter();
  const productId = String(product.id);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");

  const isWishlisted = wishlistedProductIds.includes(productId);
  const isAddedToCart = cartItems.some(
    (item) => String(item.id || item.productId) === productId,
  );

  const effectivePrice = getEffectivePrice(product);
  const hasDiscount = hasValidDiscountPrice(product);
  const discount = getDiscountPercentage(product);

  const addToCart = async () => addItem(productId, quantity);

  const buyNow = async () => {
    if (await addItem(productId, quantity, { openDrawer: false })) {
      router.push("/cart");
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          url: window.location.href,
        });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Product link copied to clipboard.");
        return;
      }
    } catch {
      // User cancelled share or clipboard unavailable
    }
    toast("Product sharing is not available yet.");
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
        {/* Gallery */}
        <div>
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white">
            <div className="relative aspect-square">
              <Image
                src={product.images[activeImage]}
                alt={product.name}
                fill
                preload={activeImage === 0}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-5 sm:p-8"
              />

              {product.badge && (
                <span className="absolute left-5 top-5 rounded-lg bg-slate-900 px-3 py-1.5 text-[10px] font-bold tracking-wider text-white">
                  {product.badge}
                </span>
              )}

              {discount > 0 && (
                <span className="absolute bottom-5 left-5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600">
                  Save {discount}%
                </span>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(productId)}
                aria-label={
                  isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                className={`absolute right-5 top-5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition ${
                  isWishlisted
                    ? "border-red-100 bg-red-50 text-red-500"
                    : "border-slate-200 bg-white text-slate-500 hover:text-red-500"
                }`}
              >
                <Heart
                  size={20}
                  fill={isWishlisted ? "currentColor" : "none"}
                />
              </button>
            </div>
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {product.images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`View product image ${index + 1}`}
                  className={`relative aspect-square cursor-pointer overflow-hidden rounded-xl border bg-white transition ${
                    activeImage === index
                      ? "border-blue-600 ring-2 ring-blue-600/15"
                      : "border-slate-200 hover:border-blue-300"
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${product.name} view ${index + 1}`}
                    fill
                    sizes="(max-width: 640px) 25vw, 150px"
                    className="object-contain p-2"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Information */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-blue-700">
              {product.brand}
            </span>

            <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
              <BadgeCheck size={15} />
              Product details
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-3xl lg:text-[36px]">
            {product.name}
          </h1>

          {(product.rating !== undefined || product.sku) && (
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              {product.rating !== undefined && (
                <span className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                  <Star size={17} fill="#F59E0B" stroke="#F59E0B" />
                  {product.rating}
                  {product.reviews !== undefined && (
                    <span className="font-normal text-slate-500">
                      ({product.reviews} reviews)
                    </span>
                  )}
                </span>
              )}
              {product.sku && (
                <span className="text-xs text-slate-500">
                  SKU: {product.sku}
                </span>
              )}
            </div>
          )}

          <div className="my-6 border-t border-slate-200" />

          {/* Price */}
          <div className="flex flex-wrap items-end gap-3">
            <span className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              {formatPrice(effectivePrice)}
            </span>

            {hasDiscount && (
              <>
                <span className="pb-1 text-base text-slate-400 line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="mb-1 rounded-md bg-red-50 px-2 py-1 text-xs font-bold text-red-600">
                  {discount}% OFF
                </span>
                <span className="mb-1 text-sm font-bold text-red-500">
                  You Save {formatPrice(product.price - effectivePrice)}
                </span>
              </>
            )}
          </div>

          <p className="mt-3 text-xs leading-5 text-slate-500">
            {product.description}
          </p>

          {/* Warranty Section */}
          {product.warranty && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50/50 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500">
                <svg
                  className="h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4"
                  />
                </svg>
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-900">Warranty</p>
                <p className="text-xs text-gray-500">
                  {product.warranty} Warranty
                </p>
              </div>
            </div>
          )}

          {/* Stock */}
          <div className="mt-5 flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-sm font-semibold text-emerald-700">
              {product.stock > 0
                ? `In stock — ${product.stock} units`
                : "Currently unavailable"}
            </span>
          </div>

          {/* Quantity */}
          <div className="mt-5">
            <p className="mb-3 text-sm font-semibold text-slate-800">
              Quantity
            </p>

            <div className="flex items-center gap-4">
              <div className="flex h-12 items-center rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((value) => Math.max(1, value - 1))
                  }
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center text-slate-600 transition hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Minus size={16} />
                </button>

                <span className="min-w-8 text-center text-sm font-bold">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((value) => Math.min(product.stock, value + 1))
                  }
                  disabled={quantity >= product.stock}
                  aria-label="Increase quantity"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center text-slate-600 transition hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Plus size={16} />
                </button>
              </div>

              <p className="text-xs text-slate-400">
                Subtotal:{" "}
                <span className="font-bold text-slate-800">
                  {formatPrice(effectivePrice * quantity)}
                </span>
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={addToCart}
              disabled={product.stock <= 0 || isAddedToCart}
              aria-label={
                isAddedToCart
                  ? `${product.name} added to cart`
                  : `Add ${product.name} to cart`
              }
              className="flex h-13 min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isAddedToCart ? (
                <Check size={21} />
              ) : (
                <>
                  <ShoppingCart size={18} />
                  Add to Cart
                </>
              )}
            </button>

            <button
              type="button"
              onClick={buyNow}
              disabled={product.stock <= 0}
              className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 transition hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Buy Now
              <ChevronRight size={17} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => toggleWishlist(productId)}
            className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium text-slate-500 transition hover:text-red-500"
          >
            <Heart
              size={17}
              fill={isWishlisted ? "currentColor" : "none"}
            />
            {isWishlisted ? "Added to Wishlist" : "Add to Wishlist"}
          </button>

          {/* Benefits */}
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-200 pt-6 sm:grid-cols-3">
            <div className="flex items-start gap-3 rounded-xl bg-white p-3">
              <Truck size={20} className="mt-0.5 shrink-0 text-blue-600" />
              <div>
                <p className="text-xs font-bold text-slate-800">Delivery</p>
                <p className="mt-1 text-[10px] leading-4 text-slate-500">
                  Check delivery options at checkout
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-white p-3">
              <ShieldCheck
                size={20}
                className="mt-0.5 shrink-0 text-blue-600"
              />
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Product Support
                </p>
                <p className="mt-1 text-[10px] leading-4 text-slate-500">
                  Confirm warranty before purchase
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-white p-3">
              <RotateCcw
                size={20}
                className="mt-0.5 shrink-0 text-blue-600"
              />
              <div>
                <p className="text-xs font-bold text-slate-800">Returns</p>
                <p className="mt-1 text-[10px] leading-4 text-slate-500">
                  See the return policy
                </p>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-400">
            Share this product
            <button
              type="button"
              onClick={handleShare}
              className="ml-2 inline-flex cursor-pointer items-center gap-1.5 font-semibold text-slate-600 hover:text-blue-600"
            >
              <Share2 size={13} />
              Share
            </button>
          </p>
        </div>
      </div>

      {/* Details Tabs */}
      <section className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white sm:mt-14">
        <div className="flex gap-6 overflow-x-auto border-b border-slate-200 px-5 sm:px-8">
          {[
            { id: "description", label: "Description" },
            { id: "specifications", label: "Specifications" },
            ...(product.rating !== undefined
              ? [
                  {
                    id: "reviews",
                    label: `Reviews (${product.reviews || 0})`,
                  },
                ]
              : []),
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative shrink-0 cursor-pointer py-5 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "text-blue-600"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-blue-600" />
              )}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-8">
          {activeTab === "description" && (
            <div className="max-w-full">
              <h2 className="text-lg font-bold text-slate-900">
                About this product
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {product.description}
              </p>

              <h3 className="mt-5 text-sm font-bold text-slate-900">
                Key features
              </h3>

              <ul className="mt-3 space-y-3">
                {product.features.length > 0 ? (
                  product.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-slate-600"
                    >
                      <Check
                        size={17}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />
                      {feature}
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-slate-500">
                    No additional features listed.
                  </li>
                )}
              </ul>
            </div>
          )}

          {activeTab === "specifications" && (
            <div className="max-w-3xl">
              <h2 className="mb-5 text-lg font-bold text-slate-900">
                Technical specifications
              </h2>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left">
                  <tbody className="divide-y divide-slate-200">
                    {product.specifications.map(([label, value], index) => (
                      <tr
                        key={`${label}-${index}`}
                        className={
                          index % 2 === 0 ? "bg-slate-50" : "bg-white"
                        }
                      >
                        <th
                          scope="row"
                          className="w-[38%] px-4 py-3.5 text-xs font-semibold text-slate-500 sm:w-[220px] sm:px-5"
                        >
                          {label}
                        </th>
                        <td className="px-4 py-3.5 text-sm text-slate-800 sm:px-5">
                          {value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "reviews" && product.rating !== undefined && (
            <div className="max-w-3xl">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="rounded-2xl bg-blue-50 p-6 text-center">
                  <p className="text-4xl font-extrabold text-slate-900">
                    {product.rating}
                  </p>
                  <div className="mt-2 flex justify-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        fill={
                          star <= Math.round(product.rating)
                            ? "#F59E0B"
                            : "none"
                        }
                        stroke="#F59E0B"
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {product.reviews || 0} reviews
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Customer reviews
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
                    Review details are not available for this product.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
