
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export const useCreditBalance = (userId: string) => {
  return useQuery({
    queryKey: ['credit-balance', userId],
    queryFn: async () => {
      console.log('Fetching credit balance for userId:', userId);
      const { data, error } = await supabase
        .from('profiles')
        .select('credit_balance')
        .eq('id', userId)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching credit balance:', error);
        throw error;
      }
      
      console.log('Credit balance fetched:', data?.credit_balance);
      return data?.credit_balance ?? 0;
    },
    enabled: !!userId,
    staleTime: 1000 * 30, // 30 seconds
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });
};

export const creditBalance = useCreditBalance;
