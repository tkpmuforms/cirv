import { motion } from "framer-motion";
import { Card } from "./Card";
import { useEffect, useState } from "react";

const FEATURED_CARS = [
  {
    id: 1,
    name: "Tesla Model S",
    image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d",
    credits: 500,
    location: "San Francisco",
  },
  {
    id: 2,
    name: "Porsche 911",
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158",
    credits: 750,
    location: "Los Angeles",
  },
  {
    id: 3,
    name: "BMW i8",
    image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e",
    credits: 600,
    location: "New York",
  },
];

export const FeaturedCars = () => {
  const [userCredits] = useState(600); // This would come from user's actual balance
  const [matchedCars, setMatchedCars] = useState(FEATURED_CARS);

  useEffect(() => {
    // Filter cars based on user's credit balance
    const filtered = FEATURED_CARS.filter(car => car.credits <= userCredits);
    setMatchedCars(filtered);
  }, [userCredits]);

  return (
    <section className="py-20 bg-primary-light">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="section-title">Featured Vehicles</h2>
          <p className="section-subtitle">
            Showing cars available with your current balance: {userCredits} credits
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
          {matchedCars.map((car, index) => (
            <Card key={car.id} car={car} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};