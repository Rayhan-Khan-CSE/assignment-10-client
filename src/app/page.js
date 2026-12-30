import Image from "next/image";
import Banner from "@/components/shared/Banner";
import HowItWorks from "@/components/shared/HowWorks";
import PopularCategories from "@/components/shared/PopularCategories";
import WhyChoose from "@/components/shared/WhyChoose";

export default function Home() {
  return (
    <div>
      <Banner />
      <HowItWorks />
      <PopularCategories/>
      <WhyChoose/>
    </div>
  );
}
