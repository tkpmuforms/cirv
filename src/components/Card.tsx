import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useWishlist } from "@/hooks/useWishlist";
import { CardImage } from "./card/CardImage";
import { CardActions } from "./card/CardActions";
import { Car } from "@/types/car";
import { Plane, Heart } from "lucide-react";

interface CardProps {
  car: Car;
  index: number;
}

export const Card = ({ car, index }: CardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist(car.id?.toString());
  const isOwner = user && car.profile_id === user.id;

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

  const allImages = car.images ? [car.image, ...car.images] : [car.image];
  const carName = `${car.year} ${capitalizeFirstLetter(car.make)} ${capitalizeFirstLetter(car.model)}`;
  const tripText = car.confirmedBookings && car.confirmedBookings > 0 
    ? `${car.confirmedBookings} ${car.confirmedBookings === 1 ? 'trip' : 'trips'}`
    : "No trips";
  const wishlistText = car.wishlistCount && car.wishlistCount > 0
    ? `${car.wishlistCount} ${car.wishlistCount === 1 ? 'save' : 'saves'}`
    : "0 saves";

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
          <h3 className="text-xl font-semibold mb-2">{carName}</h3>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Plane className="h-4 w-4" />
              {tripText}
            </p>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current text-red-500" : ""}`} />
              {wishlistText}
            </p>
          </div>
          <p className="text-primary/70 mb-4">
            {capitalizeFirstLetter(car.city)}, {car.state}
          </p>
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-end">
              <span className="text-primary font-semibold text-base">
                {car.credits} credits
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