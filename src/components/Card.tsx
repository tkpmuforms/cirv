import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";

interface CardProps {
  car: {
    name: string;
    image: string;
    credits: number;
    location: string;
    year?: number;
    availableFrom?: string;
    availableTo?: string;
  };
  index: number;
}

export const Card = ({ car, index }: CardProps) => {
  const navigate = useNavigate();
  
  const handleBooking = () => {
    navigate("/checkout", {
      state: {
        carDetails: car,
      }
    });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return format(new Date(dateString), "MMM d, yyyy");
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
          <h3 className="text-xl font-semibold mb-2">{car.year ? `${car.year} ${car.name}` : car.name}</h3>
          <p className="text-primary/70 mb-2">{car.location}</p>
          <div className="text-sm text-primary/70 mb-4">
            <p>From: {formatDate(car.availableFrom)} • To: {formatDate(car.availableTo)}</p>
          </div>
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-primary-accent font-semibold">
                {car.credits} credits/day
              </span>
            </div>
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