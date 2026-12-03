import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata(
  "Admin Portal",
  "Authorized UniTech administrator access.",
);

export default function AdminAuthLayout({ children }) {
  return children;
}
