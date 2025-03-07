import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export const useCreditBalance = (userId: string) => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ['credit-balance', userId],
    queryFn: async () => {
      if (!userId) return 0;
      
      console.log('Fetching credit balance for user:', userId);
      const { data, error } = await supabase
        .from('profiles')
        .select('credit_balance')
        .eq('id', userId)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching credit balance:', error);
        throw error;
      }
      
      const balance = data?.credit_balance ?? 0;
      console.log('Credit balance fetched:', balance);
      return balance;
    },
    enabled: !!userId,
    staleTime: 1000 * 5, // 5 seconds - shorter stale time
    refetchInterval: 1000 * 10, // Refetch every 10 seconds
    refetchOnWindowFocus: true,
  });
};

// Helper function to manually invalidate credit balance
export const refreshCreditBalance = async (userId: string) => {
  if (!userId) return;
  
  const queryClient = useQueryClient();
  console.log('Manually refreshing credit balance for user:', userId);
  
  try {
    // First, directly fetch the latest balance
    const { data, error } = await supabase
      .from('profiles')
      .select('credit_balance')
      .eq('id', userId)
      .maybeSingle();
    
    if (error) throw error;
    
    // Invalidate and refetch the query
    await queryClient.invalidateQueries({ queryKey: ['credit-balance', userId] });
    queryClient.setQueryData(['credit-balance', userId], data?.credit_balance ?? 0);
    
    console.log('Credit balance refreshed:', data?.credit_balance);
    return data?.credit_balance ?? 0;
  } catch (err) {
    console.error('Error refreshing credit balance:', err);
    toast.error('Failed to refresh balance data');
    return null;
  }
};

// Keep the export compatibility for old code
export const creditBalance = useCreditBalance;
