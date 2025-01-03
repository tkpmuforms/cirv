import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";
import { toast } from "sonner";

export const useCars = () => {
  return useQuery({
    queryKey: ['cars'],
    queryFn: async () => {
      console.log('Fetching cars data...');
      
      const { data: carsData, error: carsError } = await supabase
        .from('cars')
        .select(`
          *,
          bookings (
            id,
            total_credits,
            status
          ),
          car_availability (
            id,
            start_date,
            end_date
          ),
          profiles!cars_profile_id_fkey (
            id,
            display_name,
            avatar_url
          )
        `)
        .order('created_at', { ascending: false });

      if (carsError) {
        console.error('Error fetching cars:', carsError);
        toast.error('Failed to fetch cars');
        throw carsError;
      }

      if (!carsData) {
        console.log('No cars data found');
        return [];
      }

      console.log(`Processing ${carsData.length} cars...`);

      // Process cars with availability and images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          try {
            const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);
            
            // Calculate confirmed bookings count and total credits
            const confirmedBookings = car.bookings ? 
              car.bookings.filter(booking => booking.status === 'confirmed').length : 0;
            
            const totalCredits = car.bookings ? 
              car.bookings
                .filter(booking => booking.status === 'confirmed')
                .reduce((sum, booking) => sum + (booking.total_credits || 0), 0) : 0;

            // Check if the car has any availability periods
            const hasAvailability = car.car_availability && car.car_availability.length > 0;

            // Get owner profile information with fallbacks
            const ownerProfile = car.profiles || {};
            const ownerDisplayName = ownerProfile.display_name || 'User';
            const ownerAvatarUrl = ownerProfile.avatar_url || null;

            return {
              ...car,
              image: mainImageUrl,
              images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
              name: `${car.year} ${car.make} ${car.model}`,
              confirmedBookings,
              totalCredits,
              hasAvailability,
              availability: car.car_availability,
              ownerDisplayName,
              ownerAvatarUrl
            };
          } catch (error) {
            console.error(`Error processing car ${car.id}:`, error);
            // Return the car without images if there's an error
            return {
              ...car,
              image: null,
              images: [],
              name: `${car.year} ${car.make} ${car.model}`,
              confirmedBookings: 0,
              totalCredits: 0,
              hasAvailability: false,
              availability: [],
              ownerDisplayName: 'User',
              ownerAvatarUrl: null
            };
          }
        })
      );

      console.log('Cars data processed successfully');
      return processedCars;
    },
    staleTime: 1000 * 60 * 5, // Consider data fresh for 5 minutes
    gcTime: 1000 * 60 * 10, // Keep unused data in cache for 10 minutes
  });
};