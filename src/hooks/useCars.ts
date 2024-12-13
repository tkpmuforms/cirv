import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Car } from "@/types/car";

export const useCars = () => {
  return useQuery({
    queryKey: ["cars"],
    queryFn: async () => {
      const { data: cars, error } = await supabase
        .from("cars")
        .select(`
          *,
          owner:profiles(
            avatar_url,
            display_name
          ),
          availability:car_availability(*)
        `)
        .eq('published', true);

      if (error) {
        throw error;
      }

      // Process cars to add hasAvailability flag
      const processedCars = cars.map((car: any) => ({
        ...car,
        hasAvailability: car.availability && car.availability.length > 0
      }));

      return processedCars as Car[];
    },
  });
};