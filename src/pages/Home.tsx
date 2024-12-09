import HowItWorks from "@/components/HowItWorks";
import FeaturedCars from "@/components/FeaturedCars";

const Home = () => {
  return (
    <div className="container mx-auto px-4 py-8 space-y-12">
      <HowItWorks />
      <FeaturedCars />
    </div>
  );
};

export default Home;