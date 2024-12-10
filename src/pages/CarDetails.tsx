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

const CarDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const car = location.state?.carDetails;

  if (!car) {
    navigate("/");
    return null;
  }

  const allImages = car.images ? [car.image, ...car.images] : [car.image];
  const isOwner = user && car.profile_id === user.id;

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return new Date(dateString).toLocaleDateString();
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

  const handleWishlist = () => {
    if (!user) {
      toast.error("Please sign in to add to wishlist");
      navigate("/login");
      return;
    }
    toast.success("Added to wishlist");
  };

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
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
            <div>
              <h1 className="text-3xl font-bold mb-2">{`${car.year} ${capitalizeFirstLetter(car.make)} ${capitalizeFirstLetter(car.model)}`}</h1>
              <p className="text-primary/70">{capitalizeFirstLetter(car.city)}, {car.state}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold">Make</h3>
                <p>{capitalizeFirstLetter(car.make)}</p>
              </div>
              <div>
                <h3 className="font-semibold">Model</h3>
                <p>{capitalizeFirstLetter(car.model)}</p>
              </div>
              {car.year && (
                <div>
                  <h3 className="font-semibold">Year</h3>
                  <p>{car.year}</p>
                </div>
              )}
              {car.bodyStyle && (
                <div>
                  <h3 className="font-semibold">Body Style</h3>
                  <p>{car.bodyStyle}</p>
                </div>
              )}
              {car.exteriorColor && (
                <div>
                  <h3 className="font-semibold">Exterior Color</h3>
                  <p>{car.exteriorColor}</p>
                </div>
              )}
              {car.interiorColor && (
                <div>
                  <h3 className="font-semibold">Interior Color</h3>
                  <p>{car.interiorColor}</p>
                </div>
              )}
              {car.fuelType && (
                <div>
                  <h3 className="font-semibold">Fuel Type</h3>
                  <p>{car.fuelType}</p>
                </div>
              )}
              {car.evRange && (
                <div>
                  <h3 className="font-semibold">EV Range</h3>
                  <p>{car.evRange} miles</p>
                </div>
              )}
              {car.seats && (
                <div>
                  <h3 className="font-semibold">Seats</h3>
                  <p>{car.seats}</p>
                </div>
              )}
              {car.transmission && (
                <div>
                  <h3 className="font-semibold">Transmission</h3>
                  <p>{car.transmission}</p>
                </div>
              )}
              <div>
                <h3 className="font-semibold">City</h3>
                <p>{car.city}</p>
              </div>
              <div>
                <h3 className="font-semibold">State</h3>
                <p>{car.state}</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Availability</h3>
              <p>From: {formatDate(car.availableFrom)}</p>
              <p>To: {formatDate(car.availableTo)}</p>
            </div>

            <div className="pt-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl font-bold text-primary-accent">
                  {car.credits} credits/day
                </span>
              </div>
              {!isOwner && (
                <Button 
                  onClick={handleBooking}
                  className="w-full bg-primary-accent text-primary hover:bg-primary-accent/90 transform hover:scale-105 transition-all duration-300 rounded-full px-6 py-2 font-medium shadow-md hover:shadow-lg"
                >
                  Book Now
                </Button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CarDetails;