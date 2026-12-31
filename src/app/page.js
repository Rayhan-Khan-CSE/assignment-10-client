import Image from "next/image";
import Banner from "@/components/shared/Banner";
import HowItWorks from "@/components/shared/HowWorks";
import PopularCategories from "@/components/shared/PopularCategories";
import WhyChoose from "@/components/shared/WhyChoose";
import FeaturedPackages from "@/components/shared/FeaturedPackages";
import Testimonials from "@/components/shared/Testimonials";

export default function Home() {
  return (
    <div>
       <Banner />
      <FeaturedPackages />
      <HowItWorks />
      <PopularCategories/>
      <WhyChoose/>
      <Testimonials />
    </div>
  );
}
