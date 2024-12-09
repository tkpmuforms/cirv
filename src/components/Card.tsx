import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface CardProps {
  car: {
    id: number;
    name: string;
    image: string;
    images?: string[];
    credits: number;
    location: string;
    year?: number;
    availableFrom?: string;
    availableTo?: string;
    profile_id?: string;
  };
  index: number;
}

export const Card = ({ car, index }: CardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const handleBooking = () => {
    navigate("/checkout", {
      state: {
        carDetails: car,
      }
    });
  };

  const handleViewDetails = () => {
    navigate(`/cars/${car.id}`, {
      state: {
        carDetails: car,
      }
    });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return format(new Date(dateString), "MMM d, yyyy");
  };

  const allImages = car.images ? [car.image, ...car.images] : [car.image];
  const isOwner = user && car.profile_id === user.id;

  const handleCarouselClick = (e: React.MouseEvent) => {
    // Stop event propagation for carousel controls
    e.stopPropagation();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <div className="glass-card rounded-xl overflow-hidden group cursor-pointer">
        <div className="relative h-64 overflow-hidden">
          <Carousel className="w-full h-full" onClick={handleCarouselClick}>
            <CarouselContent>
              {allImages.map((img, i) => (
                <CarouselItem key={i} onClick={handleViewDetails}>
                  <div className="h-64">
                    <img
                      src={img}
                      alt={`${car.name} - View ${i + 1}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      loading="lazy"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            {allImages.length > 1 && (
              <>
                <CarouselPrevious 
                  className="absolute left-2 top-1/2 -translate-y-1/2" 
                  onClick={handleCarouselClick}
                />
                <CarouselNext 
                  className="absolute right-2 top-1/2 -translate-y-1/2" 
                  onClick={handleCarouselClick}
                />
              </>
            )}
          </Carousel>
        </div>
        <div className="p-6">
          <h3 className="text-xl font-semibold mb-2">{car.name}</h3>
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
            <div className="flex gap-2">
              <Button 
                onClick={handleViewDetails}
                variant="outline"
                className="flex-1 rounded-full"
              >
                View Details
              </Button>
              {!isOwner && (
                <Button 
                  onClick={handleBooking}
                  className="flex-1 bg-primary-accent text-primary hover:bg-primary-accent/90 transform hover:scale-105 transition-all duration-300 rounded-full px-6 py-2 font-medium shadow-md hover:shadow-lg"
                >
                  Book Now
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};