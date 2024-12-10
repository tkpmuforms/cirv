import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Heart, ImageOff } from "lucide-react";
import { useWishlist } from "@/hooks/useWishlist";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { ImagePreview } from "./ui/image-preview";

interface CardProps {
  car: {
    id: number;
    image: string;
    images?: string[];
    credits: number;
    city: string;
    state: string;
    make: string;
    model: string;
    year?: number;
    available_from?: string;
    available_to?: string;
    profile_id?: string;
  };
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

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return format(new Date(dateString), "MMM d, yyyy");
  };

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const allImages = car.images ? [car.image, ...car.images] : [car.image];

  const handleCarouselClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const handleImageError = (imgElement: HTMLImageElement) => {
    imgElement.onerror = null; // Prevent infinite loop
    imgElement.src = '/placeholder.svg'; // Use local placeholder image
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
          <Carousel className="w-full h-full" onClick={handleCarouselClick}>
            <CarouselContent>
              {allImages.map((img, i) => (
                <CarouselItem key={i} onClick={handleViewDetails}>
                  <div className="h-64">
                    <ImagePreview
                      src={img}
                      alt={`${car.year} ${car.make} ${car.model} - View ${i + 1}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
        <div className="p-6">
          <h3 className="text-xl font-semibold mb-2">
            {car.year} {capitalizeFirstLetter(car.make)} {capitalizeFirstLetter(car.model)}
          </h3>
          <p className="text-primary/70 mb-2">{capitalizeFirstLetter(car.city)}, {car.state}</p>
          <div className="text-sm text-primary/70 mb-4">
            <p>From: {formatDate(car.available_from)} • To: {formatDate(car.available_to)}</p>
          </div>
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-end">
              <span className="text-primary font-semibold text-base">
                {car.credits} credits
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