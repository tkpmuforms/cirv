
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { CarSpecifications } from "./car-details/CarSpecifications";
import { CarHeader } from "./car-details/CarHeader";
import { CarImageGallery } from "./car-details/CarImageGallery";
import { CreditIncentiveBanner } from "@/components/my-cars/CreditIncentiveBanner";
import { ExpiredAvailabilityBanner } from "./car-details/ExpiredAvailabilityBanner";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/hooks/useWishlist";
import { Car } from "@/types/car";

const CarDetails = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { isWishlisted, toggleWishlist } = useWishlist(id);

  const { data: car, isLoading } = useQuery({
    queryKey: ['car', id],
    queryFn: async () => {
      const { data: carData, error } = await supabase
        .from('cars')
        .select(`
          *,
          bookings (
            id,
            status
          ),
          car_availability (
            id,
            start_date,
            end_date
          ),
          profiles!cars_profile_id_fkey (
            id,
            display_name,
            avatar_url,
            identity_verified
          )
        `)
        .eq('id', id)
        .single() as any;

      if (error) throw error;

      const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, carData.id);
      
      // Calculate confirmed bookings count
      const confirmedBookings = carData.bookings ? 
        carData.bookings.filter(booking => ['confirmed', 'confirming-insurance'].includes(booking.status)).length : 0;

      // Create a properly typed Car object
      const carObject: Car = {
        ...carData,
        image: mainImageUrl,
        images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
        name: `${carData.year} ${carData.make} ${carData.model}`,
        availability: carData.car_availability,
        ownerDisplayName: carData.profiles?.display_name || 'User',
        ownerAvatarUrl: carData.profiles?.avatar_url,
        confirmedBookings,
        profiles: {
          identity_verified: carData.profiles?.identity_verified || false
        }
      };

      return carObject;
    },
    enabled: !!id
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!car) {
    navigate("/");
    return null;
  }

  const isOwner = user && car.profile_id === user.id;
  const hasAvailability = car.availability && car.availability.length > 0;
  const hasExpiredAvailability = car.availability && car.availability.length > 0 && 
    car.availability.every(period => new Date(period.end_date) < new Date());
  const showIncentiveBanner = isOwner && !hasAvailability;
  const showExpiredBanner = isOwner && hasExpiredAvailability;

  const handleWishlist = async () => {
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

  const allImages = car.images ? [car.image, ...car.images] : [car.image];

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
            onUpdate={() => {
              queryClient.invalidateQueries({ queryKey: ['cars'] });
              queryClient.invalidateQueries({ queryKey: ['car', id] });
            }}
          />
        )}
        {showExpiredBanner && <ExpiredAvailabilityBanner />}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <CarImageGallery 
            images={allImages}
            isOwner={isOwner}
            isWishlisted={isWishlisted}
            onWishlist={handleWishlist}
          />

          <div className="space-y-6">
            <CarHeader car={car} isOwner={isOwner} />
            <CarSpecifications car={car} hasExpiredAvailability={hasExpiredAvailability} />
            {!isOwner && hasAvailability && !hasExpiredAvailability && (
              <div className="sticky bottom-4 border mt-6">
                <Button 
                  onClick={handleBooking}
                  className="w-full bg-primary text-white hover:bg-primary/90 transform hover:scale-105 transition-all duration-300 rounded-md px-8 py-6 text-lg font-semibold shadow-md hover:shadow-xl"
                >
                  Book Now
                </Button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CarDetails;
