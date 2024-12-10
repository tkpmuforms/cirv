import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { CarImageGallery } from "@/components/car-details/CarImageGallery";
import { CarSpecifications } from "@/components/car-details/CarSpecifications";
import { CarActions } from "@/components/car-details/CarActions";
import { useWishlist } from "@/hooks/useWishlist";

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
  const { isWishlisted, toggleWishlist } = useWishlist(car.id?.toString());

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return new Date(dateString).toLocaleDateString();
  };

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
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
    if (isOwner) {
      toast.error("You cannot wishlist your own car");
      return;
    }
    toggleWishlist(car.id?.toString());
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
          <CarImageGallery
            images={allImages}
            make={car.make}
            model={car.model}
            year={car.year}
          />

          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                {`${car.year} ${capitalizeFirstLetter(car.make)} ${capitalizeFirstLetter(car.model)}`}
              </h1>
              <p className="text-primary/70">
                {capitalizeFirstLetter(car.city)}, {car.state}
              </p>
            </div>

            <CarSpecifications
              car={car}
              formatDate={formatDate}
              capitalizeFirstLetter={capitalizeFirstLetter}
            />

            <CarActions
              car={car}
              isOwner={isOwner}
              handleBooking={handleBooking}
              handleWishlist={handleWishlist}
              isWishlisted={isWishlisted}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CarDetails;