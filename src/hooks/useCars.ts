
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";

export const useCars = () => {
  return useQuery({
    queryKey: ['cars'],
    queryFn: async () => {
      // First, fetch cars with their bookings data, availability, and owner profile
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
            avatar_url,
            identity_verified
          )
        `)
        .order('created_at', { ascending: false });

      if (carsError) throw carsError;

      // Process cars with availability and images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);
          
          // Calculate confirmed bookings count and total credits
          const confirmedBookings = car.bookings ? 
            car.bookings.filter(booking => ['confirmed', 'confirming-insurance'].includes(booking.status)).length : 0;
          
          const totalCredits = car.bookings ? 
            car.bookings
              .filter(booking => ['confirmed', 'confirming-insurance'].includes(booking.status))
              .reduce((sum, booking) => sum + (booking.total_credits || 0), 0) : 0;

          // Check if the car has any availability periods
          const hasAvailability = car.car_availability && car.car_availability.length > 0;

          // Get owner profile information with fallbacks
          const ownerProfile = car.profiles || { 
            id: '', 
            display_name: 'User', 
            avatar_url: null, 
            identity_verified: false 
          };

          const ownerDisplayName = ownerProfile.display_name || 'User';
          const ownerAvatarUrl = ownerProfile.avatar_url || null;
          const identityVerified = !!ownerProfile.identity_verified;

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
            ownerAvatarUrl,
            profiles: {
              identity_verified: identityVerified
            }
          };
        })
      );

      return processedCars;
    },
  });
};
