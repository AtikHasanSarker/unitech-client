"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/components/wishlist/useWishlist";

export default function WishlistToggleButton({
  productId,
  productName,
  className = "",
  iconSize = 16,
}) {
  const { productIds, toggleProduct } = useWishlist();
  const id = String(productId);
  const isWishlisted = productIds.includes(id);

  return (
    <button
      type="button"
      onClick={() => toggleProduct(id)}
      aria-label={
        isWishlisted
          ? `Remove ${productName} from wishlist`
          : `Add ${productName} to wishlist`
      }
      aria-pressed={isWishlisted}
      className={`${className} ${
        isWishlisted
          ? "border-red-100 bg-red-50 text-red-500"
          : "border-slate-100 bg-white/90 text-slate-500 hover:border-red-100 hover:text-red-500"
      }`}
    >
      <Heart size={iconSize} fill={isWishlisted ? "currentColor" : "none"} />
    </button>
  );
}
