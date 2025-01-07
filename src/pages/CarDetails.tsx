import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { CarSpecifications } from "./car-details/CarSpecifications";
import { CarHeader } from "./car-details/CarHeader";
import { CarActions } from "./car-details/CarActions";
import { CreditIncentiveBanner } from "@/components/my-cars/CreditIncentiveBanner";
import { ExpiredAvailabilityBanner } from "./car-details/ExpiredAvailabilityBanner";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/hooks/useWishlist";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useState, useCallback } from "react";
import { type CarouselApi } from "@/components/ui/carousel";

const CarDetails = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();

  const { isWishlisted, toggleWishlist } = useWishlist(id);

  const { data: car, isLoading } = useQuery({
    queryKey: ['car', id],
    queryFn: async () => {
      const { data: carData, error } = await supabase
        .from('cars')
        .select(`
          *,
          car_availability (
            id,
            start_date,
            end_date
          ),
          profiles!cars_profile_id_fkey (
            id,
            display_name,
            avatar_url
          )
        `)
        .eq('id', id)
        .single();

      if (error) throw error;

      const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, carData.id);
      
      return {
        ...carData,
        image: mainImageUrl,
        images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
        name: `${carData.year} ${carData.make} ${carData.model}`,
        availability: carData.car_availability,
        ownerDisplayName: carData.profiles?.display_name || 'User',
        ownerAvatarUrl: carData.profiles?.avatar_url
      };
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

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
    carouselApi?.scrollTo(index);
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
            onUpdate={() => {
              queryClient.invalidateQueries({ queryKey: ['cars'] });
              queryClient.invalidateQueries({ queryKey: ['car', id] });
            }}
          />
        )}
        {showExpiredBanner && <ExpiredAvailabilityBanner />}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="relative">
              {!isOwner && (
                <Button
                  variant="ghost"
                  size="icon"
                  className={`absolute top-2 right-2 z-10 bg-white/80 hover:bg-white/90 ${
                    isWishlisted ? "text-red-500" : ""
                  }`}
                  onClick={handleWishlist}
                >
                  <Heart className={`h-5 w-5 ${isWishlisted ? "fill-current" : ""}`} />
                </Button>
              )}
              <Carousel className="w-full" setApi={setCarouselApi}>
                <CarouselContent>
                  {allImages.map((img, i) => (
                    <CarouselItem key={i}>
                      <div className="aspect-video">
                        <img
                          src={img}
                          alt={`${car.name} - View ${i + 1}`}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {allImages.length > 1 && (
                  <>
                    <CarouselPrevious className="left-2" />
                    <CarouselNext className="right-2" />
                  </>
                )}
              </Carousel>
            </div>
            {allImages.length > 1 && (
              <div className="grid grid-cols-3 gap-4">
                {allImages.map((img, i) => (
                  <div 
                    key={i} 
                    className={`aspect-video cursor-pointer transition-all duration-200 ${
                      selectedImageIndex === i ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => handleImageClick(i)}
                  >
                    <img
                      src={img}
                      alt={`${car.name} - View ${i + 1}`}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                ))}
              </div>
            )}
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