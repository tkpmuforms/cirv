import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export const useWishlist = (carId?: string) => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: isWishlisted } = useQuery({
    queryKey: ["wishlist", carId],
    queryFn: async () => {
      if (!carId || !user) return false;
      const { data } = await supabase
        .from("wishlists")
        .select()
        .eq("car_id", carId)
        .eq("profile_id", user.id);
      return data && data.length > 0;
    },
    enabled: !!carId && !!user,
  });

  const { data: wishlist } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("wishlists")
        .select(`
          *,
          cars (
            id,
            name,
            make,
            model,
            year,
            city,
            state,
            credits,
            profile_id,
            body_style,
            exterior_color,
            interior_color,
            fuel_type,
            ev_range,
            seats,
            transmission,
            available_from,
            available_to,
            vin,
            published
          )
        `)
        .eq("profile_id", user.id);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });

  const { mutate: toggleWishlist } = useMutation({
    mutationFn: async (carId: string) => {
      if (!user) throw new Error("User not authenticated");
      
      if (isWishlisted) {
        const { error } = await supabase
          .from("wishlists")
          .delete()
          .eq("car_id", carId)
          .eq("profile_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("wishlists")
          .insert({ 
            car_id: carId,
            profile_id: user.id
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
    },
    onError: (error) => {
      console.error("Wishlist error:", error);
      toast.error("Failed to update wishlist");
    },
  });

  return {
    isWishlisted,
    wishlist,
    toggleWishlist,
  };
};