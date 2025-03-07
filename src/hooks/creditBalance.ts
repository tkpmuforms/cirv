import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export const useCreditBalance = (userId: string) => {
  return useQuery({
    queryKey: ['credit-balance', userId],
    queryFn: async () => {
      console.log(`Fetching credit balance for user ${userId}`);
      const { data, error } = await supabase
        .from('profiles')
        .select('credit_balance')
        .eq('id', userId)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching credit balance:', error);
        throw error;
      }
      
      console.log(`Credit balance for user ${userId}:`, data?.credit_balance ?? 0);
      return data?.credit_balance ?? 0;
    },
    enabled: !!userId,
    staleTime: 1000 * 5, // 5 seconds - shortened to refresh more often
    refetchInterval: 1000 * 15, // Auto refresh every 15 seconds
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
  });
};

// Keeping the old export for backward compatibility
export const creditBalance = useCreditBalance;
