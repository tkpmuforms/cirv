import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Car } from "@/types/car";
import { getCarImages } from "@/utils/imageUtils";

export function useCars() {
  return useQuery({
    queryKey: ['cars'],
    queryFn: async () => {
      console.log('Fetching cars data...');
      // Fetch cars data
      const { data: carsData, error: carsError } = await supabase
        .from('cars')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (carsError) {
        console.error('Error fetching cars:', carsError);
        throw carsError;
      }

      console.log('Cars data fetched:', carsData);

      // Process each car to get its images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);
          console.log('Processed images for car:', car.id, { mainImageUrl, additionalImageUrls });

          return {
            id: car.id,
            name: `${car.year} ${car.make} ${car.model}`,
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
            credits: car.credits,
            location: car.location,
            make: car.make,
            model: car.model,
            bodyStyle: car.body_style,
            year: car.year,
            exteriorColor: car.exterior_color,
            interiorColor: car.interior_color,
            fuelType: car.fuel_type,
            evRange: car.ev_range,
            seats: car.seats,
            transmission: car.transmission,
            availableFrom: car.available_from,
            availableTo: car.available_to,
          };
        })
      );

      console.log('Processed cars:', processedCars);
      return processedCars;
    },
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 30 * 60 * 1000, // Keep unused data in cache for 30 minutes
  });
}