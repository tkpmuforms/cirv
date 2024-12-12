import { HowItWorks } from "@/components/HowItWorks";
import { FeaturedCars } from "@/components/FeaturedCars";
import { TodoCards } from "@/components/TodoCards";
import { motion } from "framer-motion";

const Home = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <TodoCards />
      <FeaturedCars />
      <HowItWorks />
    </motion.div>
  );
};

export default Home;