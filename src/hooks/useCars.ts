import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Car } from "@/types/car";
import { getCarImages } from "@/utils/imageUtils";

export function useCars() {
  return useQuery({
    queryKey: ['cars'],
    queryFn: async () => {
      const { data: carsData, error: carsError } = await supabase
        .from('cars')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (carsError) throw carsError;

      // Process each car to get its images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);

          return {
            ...car, // Spread all properties from the database
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
            name: `${car.year} ${car.make} ${car.model}`,
          } as Car;
        })
      );
      return processedCars;
    },
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 30 * 60 * 1000, // Keep unused data in cache for 30 minutes
  });
}