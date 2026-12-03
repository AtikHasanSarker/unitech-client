import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata(
  "Track Your Order",
  "Check the status of your UniTech order using your order details.",
);

export default function TrackOrderLayout({ children }) {
  return children;
}
