"use client";

import { useWishlistContext } from "./WishlistProvider";

export function useWishlist() {
  const context = useWishlistContext();
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
