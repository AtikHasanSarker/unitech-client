import { Poppins } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import MainLayout from "@/components/layout/MainLayout";
import { CartProvider } from "@/components/cart/CartProvider";
import { WishlistProvider } from "@/components/wishlist/WishlistProvider";
import { SITE_URL } from "@/lib/seo";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "UniTech | Technology & Gadgets Store in Bangladesh",
    template: "%s | UniTech",
  },
  description:
    "Shop Technology & Gadgets Store, audio gadgets, chargers and everyday tech at UniTech. Student-friendly products and convenient delivery in Noakhali, Bangladesh.",
  applicationName: "UniTech",
  keywords: [
    "Technology & Gadgets Store Bangladesh",
    "tech accessories Noakhali",
    "NSTU student deals",
    "chargers",
    "earbuds",
    "phone accessories",
  ],
  creator: "UniTech",
  publisher: "UniTech",
  openGraph: {
    title: "UniTech | Technology & Gadgets Store in Bangladesh",
    description:
      "Shop Technology & Gadgets Store, audio gadgets, chargers and everyday tech at UniTech. Student-friendly products and convenient delivery in Noakhali, Bangladesh.",
    url: SITE_URL,
    siteName: "UniTech",
    locale: "en_BD",
    type: "website",
    images: ["/images/banner1.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "UniTech | Technology & Gadgets Store in Bangladesh",
    description:
      "Shop Technology & Gadgets Store, audio gadgets, chargers and everyday tech at UniTech. Student-friendly products and convenient delivery in Noakhali, Bangladesh.",
    images: ["/images/banner1.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google: "e7vG_FNnly4oY7aGb62mq70stwo0iv_xFg2859X_rps",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${poppins.className} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CartProvider>
          <WishlistProvider>
            <MainLayout>{children}</MainLayout>
          </WishlistProvider>
        </CartProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: "#ffffff",
              color: "#0f172a",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              boxShadow: "0 12px 32px rgb(15 23 42 / 12%)",
            },
          }}
        />
      </body>
    </html>
  );
}
