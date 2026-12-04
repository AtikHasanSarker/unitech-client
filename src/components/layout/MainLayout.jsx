import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingChat from "@/components/FloatingChat";
import MobileBottomNav from "@/components/MobileBottomNav";
import HideOnAdmin from "@/components/layout/HideOnAdmin";

export default function MainLayout({ children }) {
  return (
    <>
      <Suspense fallback={null}>
        <HideOnAdmin>
          <Navbar />
        </HideOnAdmin>
      </Suspense>
      <div className="flex-1">
        {children}
        <Suspense fallback={null}>
          <HideOnAdmin>
            <FloatingChat />
          </HideOnAdmin>
        </Suspense>
      </div>
      <Suspense fallback={null}>
        <HideOnAdmin>
          <Footer />
          <MobileBottomNav />
        </HideOnAdmin>
      </Suspense>
    </>
  );
}
