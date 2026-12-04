"use client";

import { usePathname } from "next/navigation";

export default function HideOnAdmin({ children }) {
  const pathname = usePathname();

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    return null;
  }

  return children;
}
