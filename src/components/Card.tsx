import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useWishlist } from "@/hooks/useWishlist";
import { CardImage } from "./card/CardImage";
import { Car } from "@/types/car";
import { AlertCircle, CalendarOff, Plane } from "lucide-react";
import { Badge } from "./ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import { format } from "date-fns";

interface CardProps {
  car: Car;
  index: number;
}

export const Card = ({ car, index }: CardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist(car.id?.toString());
  const isOwner = user && car.profile_id === user.id;

  const handleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      toast.error("Please sign in to add to wishlist");
      navigate("/login");
      return;
    }
    if (isOwner) {
      toast.error("You cannot wishlist your own car");
      return;
    }
    try {
      await toggleWishlist(car.id.toString());
    } catch (error) {
      console.error('Wishlist error:', error);
      toast.error("Failed to update wishlist");
    }
  };

  const handleCardClick = () => {
    navigate(`/cars/${car.id}`, {
      state: {
        carDetails: car,
      }
    });
  };

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const formatAvailabilityDates = () => {
    if (!car.availability || car.availability.length === 0) return null;
    
    const now = new Date();
    // Find periods that haven't ended yet
    const validPeriods = car.availability
      .filter(period => new Date(period.end_date) > now)
      .sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime());
    
    if (validPeriods.length === 0) return null;
    
    return validPeriods.map(period => {
      const startDate = new Date(period.start_date);
      const endDate = new Date(period.end_date);
      const startYear = startDate.getFullYear();
      const endYear = endDate.getFullYear();
      
      // Only show years if they're different
      return {
        start: format(startDate, startYear !== endYear ? 'MMM d, yyyy' : 'MMM d'),
        end: format(endDate, startYear !== endYear ? 'MMM d, yyyy' : 'MMM d'),
      };
    });
  };

  const allImages = car.images ? [car.image, ...car.images] : [car.image];
  const carName = `${car.year} ${capitalizeFirstLetter(car.make)} ${car.model}`;
  const truncatedCarName = carName.length > 25 ? `${carName.substring(0, 25)}...` : carName;
  const tripText = car.confirmedBookings && car.confirmedBookings > 0 
    ? `${car.confirmedBookings} ${car.confirmedBookings === 1 ? 'trip' : 'trips'}`
    : "No trips";
  const availabilityPeriods = formatAvailabilityDates();
  const hasNoAvailability = !availabilityPeriods || availabilityPeriods.length === 0;
  const hasExpiredAvailability = car.availability && car.availability.length > 0 && 
    car.availability.every(period => new Date(period.end_date) < new Date());

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <div 
        className="glass-card rounded-xl overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow duration-300"
        onClick={handleCardClick}
      >
        <CardImage
          images={allImages}
          isOwner={isOwner}
          isWishlisted={isWishlisted}
          onWishlist={handleWishlist}
          onViewDetails={handleCardClick}
          carName={carName}
        />
        <div className="p-6">
          <div className="flex items-center justify-between mb-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <h3 className="text-xl font-semibold">{truncatedCarName}</h3>
                </TooltipTrigger>
                {carName.length > 25 && (
                  <TooltipContent className="bg-white">
                    <p>{carName}</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
            {(hasExpiredAvailability || hasNoAvailability) && (
              <CalendarOff size={16}/>
            )}
          </div>
          <div className="space-y-2 mb-4">
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Plane className="h-4 w-4 shrink-0" />
              <span className="truncate">
              {tripText} {availabilityPeriods && availabilityPeriods.length > 0 && (
                  <span className="text-[#4CAF50]"> | Available: {availabilityPeriods.map((period, idx) => (
                    <span key={idx}>
                      {period.start} - {period.end}{idx !== (availabilityPeriods.length-1) ? ', ' : ''}
                    </span>
                  ))}</span>
                )}
              </span>
            </p>
          </div>
          <p className="text-primary/70 italic mb-4">
            {capitalizeFirstLetter(car.city)}, {car.state}
          </p>
          {/* <div className="flex items-center justify-end">
            <span className="text-primary font-semibold text-base">
              {car.credits} credits/day
            </span>
          </div> */}
        </div>
      </div>
    </motion.div>
  );
};
