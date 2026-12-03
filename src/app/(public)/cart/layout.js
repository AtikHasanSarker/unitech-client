import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata(
  "Shopping Cart",
  "Review the items in your UniTech shopping cart before placing an order.",
);

export default function CartLayout({ children }) {
  return children;
}
