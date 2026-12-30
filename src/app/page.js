import Image from "next/image";
import Banner from "@/components/shared/Banner";
import HowItWorks from "@/components/shared/HowWorks";
import PopularCategories from "@/components/shared/PopularCategories";

export default function Home() {
  return (
    <div>
      <Banner />
      <HowItWorks />
      <PopularCategories/>
    </div>
  );
}
