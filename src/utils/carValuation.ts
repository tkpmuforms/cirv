import { SupabaseClient } from '@supabase/supabase-js';

interface CarDetails {
  make: string;
  model: string;
  year: number;
  bodyStyle?: string;
  fuelType?: string;
  transmission?: string;
}

export const calculateCarCredits = async (
  carDetails: CarDetails,
  supabase: SupabaseClient
): Promise<number> => {
  try {
    const { data, error } = await supabase.functions.invoke('predict-car-credits', {
      body: carDetails
    });

    if (error) {
      console.error('Error calculating credits:', error);
      // Fallback to base credits if the AI prediction fails
      return 100;
    }

    return data.credits;
  } catch (error) {
    console.error('Error calculating credits:', error);
    // Fallback to base credits if the API call fails
    return 100;
  }
};