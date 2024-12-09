import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export const useWishlist = (carId?: string) => {
  const queryClient = useQueryClient();

  const { data: isWishlisted } = useQuery({
    queryKey: ["wishlist", carId],
    queryFn: async () => {
      if (!carId) return false;
      const { data } = await supabase
        .from("wishlists")
        .select()
        .eq("car_id", carId)
        .single();
      return !!data;
    },
    enabled: !!carId,
  });

  const { data: wishlist } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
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
            image
          )
        `);
      
      if (error) throw error;
      return data;
    },
  });

  const { mutate: toggleWishlist } = useMutation({
    mutationFn: async (carId: string) => {
      if (isWishlisted) {
        const { error } = await supabase
          .from("wishlists")
          .delete()
          .eq("car_id", carId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("wishlists")
          .insert({ car_id: carId });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
    },
  });

  return {
    isWishlisted,
    wishlist,
    toggleWishlist,
  };
};