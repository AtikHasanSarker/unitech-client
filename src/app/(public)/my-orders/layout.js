import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata(
  "My Orders",
  "View your UniTech order history and order details.",
);

export default function MyOrdersLayout({ children }) {
  return children;
}
