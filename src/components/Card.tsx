import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { toast } from "sonner";

interface CardProps {
  car: {
    name: string;
    image: string;
    credits: number;
    location: string;
  };
  index: number;
}

export const Card = ({ car, index }: CardProps) => {
  const handleBooking = () => {
    const serviceFee = 10;
    const totalCredits = car.credits;
    
    toast.info(
      `Booking total: ${totalCredits} credits + $${serviceFee} service fee`,
      {
        action: {
          label: "Proceed to Checkout",
          onClick: () => console.log("Proceeding to checkout"),
        },
      }
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <div className="glass-card rounded-xl overflow-hidden group cursor-pointer">
        <div className="relative h-48 overflow-hidden">
          <img
            src={car.image}
            alt={car.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            loading="lazy"
          />
        </div>
        <div className="p-6">
          <h3 className="text-xl font-semibold mb-2">{car.name}</h3>
          <p className="text-primary/70 mb-4">{car.location}</p>
          <div className="flex items-center justify-between">
            <span className="text-primary-accent font-semibold">
              {car.credits} credits/day
            </span>
            <Button 
              onClick={handleBooking}
              className="premium-button text-sm px-4 py-2"
            >
              Book Now
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};