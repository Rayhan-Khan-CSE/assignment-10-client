import Image from "next/image";
import Banner from "@/components/shared/Banner";
import HowItWorks from "@/components/shared/HowWorks";

export default function Home() {
  return (
    <div>
      <Banner />
      <HowItWorks />
    </div>
  );
}
