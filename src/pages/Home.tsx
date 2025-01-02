import { HowItWorks } from "@/components/HowItWorks";
import { FeaturedCars } from "@/components/FeaturedCars";
import { TodoCards } from "@/components/TodoCards";
import { motion } from "framer-motion";
import { Suspense } from "react";

const Home = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Suspense fallback={<div>Loading...</div>}>
        <TodoCards />
        <FeaturedCars />
        <HowItWorks />
      </Suspense>
    </motion.div>
  );
};

export default Home;