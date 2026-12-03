import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata(
  "Your Account",
  "Manage your UniTech account, profile and shopping activity.",
);

export default function AccountLayout({ children }) {
  return children;
}
