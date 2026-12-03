import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata(
  "Wishlist",
  "View and manage the products saved to your UniTech wishlist.",
);

export default function WishlistLayout({ children }) {
  return children;
}
