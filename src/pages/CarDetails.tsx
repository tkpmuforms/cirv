import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { CarSpecifications } from "./car-details/CarSpecifications";
import { CarHeader } from "./car-details/CarHeader";
import { CarActions } from "./car-details/CarActions";
import { CreditIncentiveBanner } from "@/components/my-cars/CreditIncentiveBanner";
import { ExpiredAvailabilityBanner } from "./car-details/ExpiredAvailabilityBanner";
import { useQueryClient } from "@tanstack/react-query";

const CarDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const car = location.state?.carDetails;
  const queryClient = useQueryClient();

  if (!car) {
    navigate("/");
    return null;
  }

  const allImages = car.images ? [car.image, ...car.images] : [car.image];
  const isOwner = user && car.profile_id === user.id;
  const hasAvailability = car.availability && car.availability.length > 0;
  const hasExpiredAvailability = car.availability && car.availability.length > 0 && 
    car.availability.every(period => new Date(period.end_date) < new Date());
  const showIncentiveBanner = isOwner && !hasAvailability;
  const showExpiredBanner = isOwner && hasExpiredAvailability;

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

  const handleWishlist = () => {
    if (!user) {
      toast.error("Please sign in to add to wishlist");
      navigate("/login");
      return;
    }
    toast.success("Added to wishlist");
  };

  const handleAvailabilityUpdate = () => {
    // Invalidate both cars and specific car queries
    queryClient.invalidateQueries({ queryKey: ['cars'] });
    // Refresh the page to get updated car details
    window.location.reload();
    toast.success("Availability updated successfully!");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <Button
          variant="ghost"
          className="mb-4"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        {showIncentiveBanner && (
          <CreditIncentiveBanner 
            showLink={true} 
            carId={car.id}
            onUpdate={handleAvailabilityUpdate}
          />
        )}
        {showExpiredBanner && <ExpiredAvailabilityBanner />}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 z-10 bg-white/80 hover:bg-white/90"
                onClick={handleWishlist}
              >
                <Heart className="h-5 w-5" />
              </Button>
              <Carousel className="w-full">
                <CarouselContent>
                  {allImages.map((img, i) => (
                    <CarouselItem key={i}>
                      <div className="aspect-video">
                        <img
                          src={img}
                          alt={`${car.name} - View ${i + 1}`}
                          className="w-full h-full object-cover rounded-lg"
                          loading="lazy"
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {allImages.length > 1 && (
                  <>
                    <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2" />
                    <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2" />
                  </>
                )}
              </Carousel>
            </div>
          </div>

          <div className="space-y-6">
            <CarHeader car={car} isOwner={isOwner} />
            <CarSpecifications car={car} />
            <CarActions 
              car={car} 
              isOwner={isOwner} 
              onBooking={handleBooking} 
              hasNoAvailability={!hasAvailability || hasExpiredAvailability}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CarDetails;