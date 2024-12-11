import { useWishlist } from "@/hooks/useWishlist";
import { Card } from "./Card";
import { Loader2 } from "lucide-react";
import { getCarImages } from "@/utils/imageUtils";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export const WishlistGrid = () => {
  const { wishlist } = useWishlist();

  const { data: wishlistWithImages, isLoading } = useQuery({
    queryKey: ["wishlist-images", wishlist],
    queryFn: async () => {
      if (!wishlist) return [];
      
      const wishlistWithImages = await Promise.all(
        wishlist.map(async (item) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, item.cars.id);
          
          return {
            ...item,
            cars: {
              ...item.cars,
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
              image: mainImageUrl || '/placeholder.svg',
              images: additionalImageUrls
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
      {wishlistWithImages?.map((item, index) => (
        <Card 
          key={item.id} 
          car={{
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
            images: item.cars.images || []
          }} 
          index={index} 
        />
      ))}
    </div>
  );
};