import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata(
  "Sign In",
  "Sign in to your UniTech account to manage your orders and shopping activity.",
);

export default function LoginLayout({ children }) {
  return children;
}
