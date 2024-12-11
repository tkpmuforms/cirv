import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Car } from "@/types/car";

export const useCars = () => {
  return useQuery({
    queryKey: ["cars"],
    queryFn: async () => {
      const { data: cars, error } = await supabase
        .from("cars")
        .select(`
          *,
          wishlistCount:wishlists(count)
        `)
        .eq("published", true);

      if (error) throw error;

      // Get confirmed bookings count for each car
      const carsWithBookings = await Promise.all(
        cars.map(async (car) => {
          const { data: bookings } = await supabase
            .from("bookings")
            .select("id")
            .eq("car_id", car.id)
            .eq("status", "confirmed");

          return {
            ...car,
            confirmedBookings: bookings?.length || 0,
            totalCredits: car.credits,
            wishlistCount: car.wishlistCount?.[0]?.count || 0
          };
        })
      );

      return carsWithBookings as Car[];
    },
  });
};