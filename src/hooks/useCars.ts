import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";

export const useCars = () => {
  return useQuery({
    queryKey: ['cars'],
    queryFn: async () => {
      // First, fetch cars with subqueries to count confirmed bookings and total credits
      const { data: carsData, error: carsError } = await supabase
        .from('cars')
        .select(`
          *,
          confirmedBookings:bookings!inner(id),
          totalCredits:bookings!inner(total_credits)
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
            confirmedBookings: car.confirmedBookings ? car.confirmedBookings.length : 0,
            totalCredits: car.totalCredits ? car.totalCredits.reduce((sum: number, booking: any) => sum + booking.total_credits, 0) : 0
          };
        })
      );
      return processedCars;
    },
  });
};