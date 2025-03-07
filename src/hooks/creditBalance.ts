
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export const useCreditBalance = (userId: string) => {
  return useQuery({
    queryKey: ['credit-balance', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('credit_balance')
        .eq('id', userId)
        .maybeSingle();
      
      if (error) throw error;
      return data?.credit_balance ?? 0;
    },
    enabled: !!userId,
    staleTime: 1000 * 10, // 10 seconds
    refetchInterval: 1000 * 15, // Refetch every 15 seconds
    refetchOnWindowFocus: true, // Refetch when window regains focus
  });
};

export const creditBalance = useCreditBalance;
