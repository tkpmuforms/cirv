import { motion } from "framer-motion";
import { FeaturedCars } from "../components/FeaturedCars";
import { HowItWorks } from "../components/HowItWorks";
import { TodoCards } from "../components/TodoCards";

const Index = () => {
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

export default Index;