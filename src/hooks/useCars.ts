import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";

export const useCars = () => {
  return useQuery({
    queryKey: ['cars'],
    queryFn: async () => {
      // Fetch cars
      const { data: carsData, error: carsError } = await supabase
        .from('cars')
        .select('*')
        .order('created_at', { ascending: false });

      if (carsError) throw carsError;

      // Fetch availability for all cars
      const { data: availabilityData, error: availError } = await supabase
        .from('car_availability')
        .select('*')
        .in('car_id', carsData.map(car => car.id));

      if (availError) throw availError;

      // Fetch confirmed booking counts for all cars
      const { data: bookingCounts, error: bookingError } = await supabase
        .from('bookings')
        .select('car_id, count')
        .in('car_id', carsData.map(car => car.id))
        .eq('status', 'confirmed')
        .select('car_id, count(*)')
        .group('car_id');

      if (bookingError) throw bookingError;

      // Process cars with availability and images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);
          const bookingCount = bookingCounts?.find(b => b.car_id === car.id)?.count || 0;
          return {
            ...car,
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
            name: `${car.year} ${car.make} ${car.model}`,
            availability: availabilityData.filter(a => a.car_id === car.id),
            confirmedBookings: Number(bookingCount)
          };
        })
      );

      console.log('Processed cars with availability:', processedCars);
      return processedCars;
    },
  });
};