import { FeaturedCars } from "@/components/FeaturedCars";
import { HowItWorks } from "@/components/HowItWorks";

const Home = () => {
  return (
    <div className="pt-20">
      <div className="container mx-auto px-4 py-8 space-y-12">
        <HowItWorks />
        <FeaturedCars />
      </div>
    </div>
  );
};

export default Home;