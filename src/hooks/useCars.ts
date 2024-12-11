import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Car } from "@/types/car";

export const useCars = () => {
  return useQuery({
    queryKey: ["cars"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cars")
        .select(`
          *,
          wishlistCount:wishlists(count)
        `)
        .eq("published", true);

      if (error) throw error;

      // Transform the wishlist count from the aggregate
      const carsWithWishlistCount = data.map((car: any) => ({
        ...car,
        wishlistCount: car.wishlistCount[0]?.count || 0
      }));

      return carsWithWishlistCount as Car[];
    }
  });
};