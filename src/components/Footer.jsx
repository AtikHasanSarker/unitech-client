import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  Mail,
  Phone,
  ArrowUpRight,
} from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  WhatsappIcon,
  YouTubeIcon,
} from "@/components/ui/SocialIcons";

const footerLinks = {
  Shop: [
    { label: "All Products", href: "/products" },
    { label: "Top Trending", href: "/trending" },
    { label: "Special Deals", href: "/deals" },
    { label: "New Arrivals", href: "/products?sort=newest" },
  ],
  "Quick Links": [
    { label: "My Account", href: "/account" },
    { label: "Wishlist", href: "/wishlist" },
    { label: "Track Order", href: "/track-order" },
    { label: "Contact Us", href: "/contact" },
  ],
  Support: [
    { label: "Help Center", href: "/help" },
    { label: "FAQs", href: "/faq" },
    { label: "Return Policy", href: "/return-policy" },
    { label: "Privacy Policy", href: "/privacy-policy" },
  ],
};

const socialLinks = [
  {
    icon: FacebookIcon,
    href: "https://www.facebook.com/unitechfa",
    label: "Facebook",
  },
  {
    icon: WhatsappIcon,
    href: "https://wa.me/+8801604498384",
    label: "Whatsapp",
  },
  {
    icon: InstagramIcon,
    href: "#",
    label: "Instagram",
  },
  {
    icon: YouTubeIcon,
    href: "#",
    label: "YouTube",
  },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/0.08 bg-[#060d18] text-white">
      {/* Background Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-80 w-80 rounded-full bg-blue-600/0.08 blur-[120px]" />

      <div className="relative mx-auto container px-5">
        {/* Main Footer */}
        <div className="grid grid-cols-2 gap-8 sm:gap-12 py-6 sm:py-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand Information */}
          <div className="col-span-2 lg:col-span-4">
            <Link
              href="/"
              aria-label="UniTech homepage"
              className="inline-flex items-center gap-2"
            >
              <div className="relative h-20 w-50 shrink-0 overflow-hidden rounded-xl">
                <Image
                  src="/logo.png"
                  alt="UniTech logo"
                  fill
                  sizes="(max-width: 768px) 150px, 200px"
                  className="object-contain"
                />
              </div>
            </Link>

            <p className="max-w-sm text-sm text-slate-300">
              Your trusted destination for quality Technology & Gadgets Store. Discover
              useful gadgets, explore great deals, and upgrade your everyday
              tech experience with UniTech.
            </p>

            {/* Social Links */}
            <div className="mt-5 flex items-center gap-3">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <Link
                  key={label}
                  href={href}
                  target="_blank"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/0.03 text-slate-300 transition-all duration-200 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-400"
                >
                  <Icon size={18} />
                </Link>
              ))}
            </div>
          </div>

          {/* Footer Link Groups */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title} className="lg:col-span-2 mt-3 sm:mt-0">
              <h3 className="text-sm font-semibold tracking-wide text-white">
                {title}
              </h3>

              <ul className="mt-4 space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 text-sm text-slate-300 transition-colors hover:text-blue-400"
                    >
                      {link.label}

                      <ArrowUpRight
                        size={13}
                        className="opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact Card */}
          <div className="lg:col-span-2 mt-3 sm:mt-0">
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white">
              Get in Touch
            </h3>

            <div className="mt-4 space-y-3">
              {/* Phone */}
              <a
                href="tel:+8801604498384"
                className="group flex items-center gap-2 text-xs text-slate-300 transition-colors hover:text-blue-400"
              >
                <Phone size={18} className="shrink-0 text-blue-400" />
                <span>+8801604498384</span>
              </a>

              <a
                href="tel:+8801610868752"
                className="group flex items-center gap-2 text-xs text-slate-300 transition-colors hover:text-blue-400"
              >
                <Phone size={18} className="shrink-0 text-blue-400" />
                <span>+8801610868752</span>
              </a>

              {/* Email */}
              <a
                href="mailto:unitech24@gmail.com"
                className="group flex items-center gap-2 text-xs text-slate-300 transition-colors hover:text-blue-400"
              >
                <Mail size={18} className="shrink-0 text-blue-400" />
                <span>unitech24@gmail.com</span>
              </a>

              {/* Location */}
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <MapPin size={18} className="shrink-0 text-blue-400" />
                <span>Noakhali, Bangladesh</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col mb-15 sm:mb-1 gap-3 border-t border-white/0.08 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-[10px] sm:text-xs text-slate-400 sm:text-left">
            ©2026 UniTech | All Rights Reserved.
          </p>

          <div className="flex text-slate-300 text-xs sm:text-sm justify-center sm:justify-end">
            Design & Developed by{" "}
            <Link
              href="https://atikhasan-dev.vercel.app"
              target="_blank"
              className="font-bold text-violet-600"
            >
              {"<Atik Hasan Sarker />"}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
