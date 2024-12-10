import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { Car } from "@/types/car";

interface CarActionsProps {
  car: Car;
  isOwner: boolean;
  handleBooking: () => void;
  handleWishlist: () => void;
  isWishlisted: boolean;
}

export const CarActions = ({ car, isOwner, handleBooking, handleWishlist, isWishlisted }: CarActionsProps) => {
  return (
    <div className="pt-4">
      <div className="flex items-center justify-end mb-4">
        <span className="text-2xl font-bold text-primary">
          {car.credits} credits/day
        </span>
      </div>
      {!isOwner && (
        <div className="flex gap-4">
          <Button
            onClick={handleWishlist}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Heart className={`h-5 w-5 ${isWishlisted ? "fill-current text-red-500" : ""}`} />
            {isWishlisted ? "Wishlisted" : "Add to Wishlist"}
          </Button>
          <Button 
            onClick={handleBooking}
            className="flex-1 bg-primary-accent text-primary hover:bg-primary-accent/90 transform hover:scale-105 transition-all duration-300 rounded-full px-6 py-2 font-medium shadow-md hover:shadow-lg"
          >
            Book Now
          </Button>
        </div>
      )}
    </div>
  );
};