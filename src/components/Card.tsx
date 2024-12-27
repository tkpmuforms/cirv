import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useWishlist } from "@/hooks/useWishlist";
import { CardImage } from "./card/CardImage";
import { CardActions } from "./card/CardActions";
import { Car } from "@/types/car";
import { AlertCircle, Calendar, Plane, User } from "lucide-react";
import { Badge } from "./ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

interface CardProps {
  car: Car;
  index: number;
}

export const Card = ({ car, index }: CardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist(car.id?.toString());
  const isOwner = user && car.profile_id === user.id;

  // Fetch owner's profile data
  const { data: ownerProfile } = useQuery({
    queryKey: ['profile', car.profile_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('avatar_url, display_name')
        .eq('id', car.profile_id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!car.profile_id
  });

  const handleBooking = () => {
    if (!user) {
      toast.error("Please sign in to book a car");
      navigate("/login");
      return;
    }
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

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const getUpcomingAvailability = () => {
    if (!car.availability || car.availability.length === 0) return null;
    
    const now = new Date();
    const validPeriods = car.availability
      .filter(period => new Date(period.end_date) > now)
      .sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime());
    
    if (validPeriods.length === 0) return null;
    
    const nextPeriod = validPeriods[0];
    return {
      start: format(new Date(nextPeriod.start_date), 'MMM d'),
      end: format(new Date(nextPeriod.end_date), 'MMM d')
    };
  };

  const allImages = car.images ? [car.image, ...car.images] : [car.image];
  const carName = `${car.year} ${capitalizeFirstLetter(car.make)} ${capitalizeFirstLetter(car.model)}`;
  const tripText = car.confirmedBookings && car.confirmedBookings > 0 
    ? `${car.confirmedBookings} ${car.confirmedBookings === 1 ? 'trip' : 'trips'}`
    : "No trips";
  const upcomingAvailability = getUpcomingAvailability();
  const ownerName = ownerProfile?.display_name || "Car Owner";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <div className="glass-card rounded-xl overflow-hidden group cursor-pointer">
        <CardImage
          images={allImages}
          isOwner={isOwner}
          isWishlisted={isWishlisted}
          onWishlist={handleWishlist}
          onViewDetails={handleViewDetails}
          carName={carName}
        />
        <div className="p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={ownerProfile?.avatar_url} alt={ownerName} />
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-xl font-semibold">{carName}</h3>
                <p className="text-sm text-muted-foreground">{ownerName}</p>
              </div>
            </div>
            {isOwner && !car.hasAvailability && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="cursor-help">
                      <Badge variant="destructive" className="flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        <span>No Availability</span>
                      </Badge>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-white text-primary border border-gray-200 shadow-lg z-50 max-w-[200px] text-wrap">
                    <p>Add availability to make your car visible to users and start earning credits!</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          <div className="space-y-2 mb-4">
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Plane className="h-4 w-4" />
              {tripText}
            </p>
            {upcomingAvailability && (
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Available {upcomingAvailability.start} - {upcomingAvailability.end}
              </p>
            )}
          </div>
          <p className="text-primary/70 mb-4">
            {capitalizeFirstLetter(car.city)}, {car.state}
          </p>
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-end">
              <span className="text-primary font-semibold text-base">
                {car.credits} credits/day
              </span>
            </div>
            <CardActions
              isOwner={isOwner}
              onViewDetails={handleViewDetails}
              onBooking={handleBooking}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};