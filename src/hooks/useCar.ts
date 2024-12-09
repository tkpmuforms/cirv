import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";

export function useCar(id?: string) {
  return useQuery({
    queryKey: ['car', id],
    queryFn: async () => {
      if (!id) throw new Error('Car ID is required');

      const { data: carData, error } = await supabase
        .from('cars')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, carData.id);

      return {
        ...carData,
        image: mainImageUrl,
        images: additionalImageUrls,
        name: `${carData.year} ${carData.make} ${carData.model}`,
      };
    },
    enabled: !!id,
  });
}