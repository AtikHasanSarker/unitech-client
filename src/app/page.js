import HeroBanner from '@/components/homepage/Banner';
import NewArrivals from '@/components/homepage/NewArrivals';
import CampusDelivery from '@/components/homepage/CampusDelivery';
import SpecialDeals from '@/components/homepage/SpecialDeals';
import Newsletter from '@/components/homepage/Newsletter';
import ShopByCategory from '@/components/homepage/ShopByCategory';
import StudentDiscount from '@/components/homepage/StudentDiscount';
import WhyChooseUs from '@/components/homepage/WhyChooseUs';
import React from 'react';
import { createPageMetadata } from "@/lib/seo";

export const metadata = {
  ...createPageMetadata({
    title: "Technology & Gadgets Store for Everyday Tech",
    description:
      "Shop Technology & Gadgets Store, audio gadgets, chargers and everyday tech at UniTech. Student-friendly products and convenient delivery in Noakhali, Bangladesh.",
    path: "/",
  }),
  title: "UniTech | Technology & Gadgets Store in Bangladesh",
};

const page = () => {
  
  return (
    <main>
      <HeroBanner/>
      <ShopByCategory/>
      <NewArrivals/>
      <CampusDelivery/>
      {/* <SpecialDeals/> */}
      <WhyChooseUs/>
      {/* <StudentDiscount/> */}
      <Newsletter/>
    </main>
  );
};

export default page;  