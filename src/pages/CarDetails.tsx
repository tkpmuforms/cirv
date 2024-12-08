import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";
import { useEffect, useState } from "react";
import { Car } from "@/types/car";
import { CarImageCarousel } from "@/components/car-details/CarImageCarousel";
import { CarSpecifications } from "@/components/car-details/CarSpecifications";
import { CarBookingSection } from "@/components/car-details/CarBookingSection";

const CarDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [car, setCar] = useState<Car | null>(location.state?.carDetails || null);

  const { data: carData, isLoading } = useQuery({
    queryKey: ['car', id],
    queryFn: async () => {
      if (!id) throw new Error('No car ID provided');
      
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error fetching car:', error);
        throw error;
      }
      return data;
    },
    enabled: !!id && !car, // Only fetch if we have an ID and don't have car data from state
  });

  const { data: images } = useQuery({
    queryKey: ['carImages', id],
    queryFn: async () => {
      if (!id) throw new Error('No car ID provided');
      return getCarImages(supabase, id);
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (carData) {
      setCar(carData);
    }
  }, [carData]);

  if (isLoading || !car) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  // Handle both image structures - from state and from storage
  const allImages = car.images 
    ? [car.image, ...car.images] 
    : images 
      ? [images.mainImageUrl, ...images.additionalImageUrls] 
      : [car.image];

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
            <div className="glass-card rounded-xl overflow-hidden">
              <CarImageCarousel images={allImages} carName={car.name} />
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-card rounded-xl p-6">
              <h1 className="text-3xl font-bold mb-2">{`${car.year} ${car.make} ${car.model}`}</h1>
              <p className="text-primary/70 mb-6">{car.location}</p>

              <div className="space-y-8">
                <div>
                  <h2 className="text-xl font-semibold mb-4">Specifications</h2>
                  <CarSpecifications car={car} />
                </div>

                <div className="pt-6 border-t border-gray-200">
                  <CarBookingSection car={car} onBookNow={() => {
                    navigate("/checkout", {
                      state: {
                        carDetails: car,
                      }
                    });
                  }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CarDetails;