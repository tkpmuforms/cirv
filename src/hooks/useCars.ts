import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";

export const useCars = () => {
  return useQuery({
    queryKey: ['cars'],
    queryFn: async () => {
      // Fetch cars with total credits from confirmed bookings
      const { data: carsData, error: carsError } = await supabase
        .from('cars')
        .select(`
          *,
          total_credits:bookings(
            sum(total_credits)
          )
        `)
        .eq('bookings.status', 'confirmed')
        .order('created_at', { ascending: false });

      if (carsError) throw carsError;

      // Process cars with availability and images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);
          return {
            ...car,
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
            name: `${car.year} ${car.make} ${car.model}`,
            totalCredits: car.total_credits?.[0]?.sum || 0,
          };
        })
      );
      return processedCars;
    },
  });
};