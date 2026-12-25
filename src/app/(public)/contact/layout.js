import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Contact UniTech",
  description:
    "Contact UniTech for help with Technology & Gadgets Store, orders, delivery and student deals. Find our email, phone number and NSTU campus location.",
  path: "/contact",
});

export default function ContactLayout({ children }) {
  return children;
}
