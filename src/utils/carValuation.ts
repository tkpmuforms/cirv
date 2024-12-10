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
  // Base credits calculation
  let credits = 100; // Base credits for any car

  // Add credits based on car age
  const currentYear = new Date().getFullYear();
  const age = currentYear - carDetails.year;
  
  if (age <= 2) {
    credits += 50; // Newer cars get more credits
  } else if (age <= 5) {
    credits += 30;
  } else if (age <= 10) {
    credits += 20;
  }

  // Add credits based on luxury/premium makes
  const luxuryBrands = ['BMW', 'Mercedes-Benz', 'Audi', 'Lexus', 'Porsche', 'Tesla'];
  const premiumBrands = ['Acura', 'Infiniti', 'Volvo', 'Cadillac', 'Lincoln'];
  
  if (luxuryBrands.includes(carDetails.make)) {
    credits += 40;
  } else if (premiumBrands.includes(carDetails.make)) {
    credits += 25;
  }

  // Add credits for additional features
  if (carDetails.bodyStyle.includes('SUV') || carDetails.bodyStyle.includes('Truck')) {
    credits += 15;
  }
  
  if (carDetails.fuelType === 'Electric' || carDetails.fuelType === 'Hybrid') {
    credits += 20;
  }

  return credits;
};