import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";

export const useCars = () => {
  return useQuery({
    queryKey: ['cars'],
    queryFn: async () => {
      // First, fetch cars
      const { data: carsData, error: carsError } = await supabase
        .from('cars')
        .select(`
          *,
          wishlistCount:wishlists(count),
          bookings (
            total_credits
          )
        `)
        .order('created_at', { ascending: false });


      // Process cars with availability and images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);
          
          // Calculate total credits from confirmed bookings
          const totalCredits = car.bookings?.reduce((sum, booking) => 
            sum + (booking.total_credits || 0), 0) || 0;

          return {
            ...car,
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
            name: `${car.year} ${car.make} ${car.model}`,
            totalCredits,
            wishlistCount: car.wishlistCount[0]?.count || 0
          };
        })
      );
      return processedCars;
    },
  });
};