import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { Trash2 } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface CardProps {
  car: {
    id: number;
    name: string;
    image: string;
    images?: string[];
    credits: number;
    location: string;
    year?: number;
    availableFrom?: string;
    availableTo?: string;
    profile_id?: string;
  };
  index: number;
  onDelete?: () => void;
  viewType?: 'featured' | 'my-cars';
}

export const Card = ({ car, index, onDelete, viewType = 'featured' }: CardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const handleBooking = () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to book a car",
      });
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

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('cars')
        .delete()
        .eq('id', car.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Car has been deleted successfully",
      });

      if (onDelete) {
        onDelete();
      }
    } catch (error) {
      console.error('Error deleting car:', error);
      toast({
        title: "Error",
        description: "Could not delete the car. Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return format(new Date(dateString), "MMM d, yyyy");
  };

  const allImages = car.images ? [car.image, ...car.images] : [car.image];

  const isOwner = user?.id === car.profile_id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <div className="glass-card rounded-xl overflow-hidden group cursor-pointer">
        <div className="relative h-64 overflow-hidden" onClick={handleViewDetails}>
          <Carousel className="w-full">
            <CarouselContent>
              {allImages.map((img, i) => (
                <CarouselItem key={i}>
                  <div className="h-64">
                    <img
                      src={img}
                      alt={`${car.name} - View ${i + 1}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      loading="lazy"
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
        <div className="p-6">
          <h3 className="text-xl font-semibold mb-2">{car.name}</h3>
          <p className="text-primary/70 mb-2">{car.location}</p>
          <div className="text-sm text-primary/70 mb-4">
            <p>From: {formatDate(car.availableFrom)} • To: {formatDate(car.availableTo)}</p>
          </div>
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-primary-accent font-semibold">
                {car.credits} credits/day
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
              {viewType === 'featured' && !isOwner && (
                <Button 
                  onClick={handleBooking}
                  className="flex-1 bg-primary-accent text-primary hover:bg-primary-accent/90 transform hover:scale-105 transition-all duration-300 rounded-full px-6 py-2 font-medium shadow-md hover:shadow-lg"
                >
                  Book Now
                </Button>
              )}
              {viewType === 'my-cars' && isOwner && (
                <Button
                  onClick={handleDelete}
                  variant="destructive"
                  className="rounded-full px-3"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};