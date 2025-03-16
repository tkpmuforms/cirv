
import { useWishlist } from "@/hooks/useWishlist";
import { Card } from "./Card";
import { Loader2 } from "lucide-react";
import { getCarImages } from "@/utils/imageUtils";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Car } from "@/types/car";

export const WishlistGrid = () => {
  const { wishlist } = useWishlist() as any;

  const { data: wishlistWithImages, isLoading } = useQuery({
    queryKey: ["wishlist-images", wishlist],
    queryFn: async () => {
      if (!wishlist) return [];
      
      // First, get the confirmed bookings count for each car
      const bookingCounts = await Promise.all(
        wishlist.map(async (item) => {
          const { data: bookings } = await supabase
            .from('bookings')
            .select('id')
            .eq('car_id', item.cars.id)
            .in('status', ['confirmed', 'confirming-insurance']);
          
          return {
            carId: item.cars.id,
            count: bookings?.length || 0
          };
        })
      );
      
      const wishlistWithImages = await Promise.all(
        wishlist.map(async (item) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, item.cars.id);
          const confirmedBookings = bookingCounts.find(bc => bc.carId === item.cars.id)?.count || 0;
          
          return {
            ...item,
            cars: {
              ...item.cars,
              image: mainImageUrl || '/placeholder.svg',
              images: additionalImageUrls,
              confirmedBookings,
              address: item.cars.address || "",
              zipcode: item.cars.zipcode || "",
              profiles: { identity_verified: item.cars.profiles?.identity_verified || false }
            }
          };
        })
      );
      
      return wishlistWithImages;
    },
    enabled: !!wishlist
  });

  if (isLoading || !wishlist) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        Your wishlist is empty.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {wishlistWithImages?.map((item, index) => {
        // Prepare a properly typed car object
        const car: Car = {
          id: item.cars.id,
          make: item.cars.make,
          model: item.cars.model,
          year: item.cars.year,
          city: item.cars.city,
          state: item.cars.state,
          credits: item.cars.credits,
          profile_id: item.cars.profile_id,
          body_style: item.cars.body_style,
          exterior_color: item.cars.exterior_color,
          interior_color: item.cars.interior_color,
          fuel_type: item.cars.fuel_type,
          ev_range: item.cars.ev_range,
          seats: item.cars.seats,
          transmission: item.cars.transmission,
          vin: item.cars.vin,
          published: item.cars.published,
          image: item.cars.image,
          images: item.cars.images || [],
          name: `${item.cars.year} ${item.cars.make} ${item.cars.model}`,
          totalCredits: item.cars.credits,
          confirmedBookings: item.cars.confirmedBookings,
          address: item.cars.address || "",
          zipcode: item.cars.zipcode || "",
          profiles: { identity_verified: item.cars.profiles?.identity_verified || false }
        };
        
        return (
          <Card key={item.id} car={car} index={index} />
        );
      })}
    </div>
  );
};
