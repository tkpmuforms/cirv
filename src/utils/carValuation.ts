interface CarDetails {
  make: string;
  model: string;
  year: number;
  bodyStyle?: string;
  fuelType?: string;
  transmission?: string;
}

// Base credits for different car categories
const BASE_CREDITS = {
  luxury: 200,
  premium: 150,
  standard: 100,
};

// Luxury brands list
const LUXURY_BRANDS = [
  'Mercedes-Benz', 'BMW', 'Audi', 'Lexus', 'Porsche', 
  'Tesla', 'Land Rover', 'Jaguar', 'Bentley', 'Rolls-Royce'
];

// Premium brands list
const PREMIUM_BRANDS = [
  'Acura', 'Infiniti', 'Volvo', 'Cadillac', 'Lincoln',
  'Genesis', 'Alfa Romeo', 'Maserati', 'Range Rover'
];

export const calculateCarCredits = async (carDetails: CarDetails, supabase: any) => {
  // Determine base credits based on brand category
  let baseCredits = BASE_CREDITS.standard;
  if (LUXURY_BRANDS.includes(carDetails.make)) {
    baseCredits = BASE_CREDITS.luxury;
  } else if (PREMIUM_BRANDS.includes(carDetails.make)) {
    baseCredits = BASE_CREDITS.premium;
  }

  // Age factor: Newer cars are worth more credits
  const currentYear = new Date().getFullYear();
  const ageFactor = Math.max(0.5, 1 - ((currentYear - carDetails.year) * 0.05));

  // Get average credits for similar cars
  const { data: similarCars } = await supabase
    .from('cars')
    .select('credits, year')
    .eq('make', carDetails.make)
    .eq('model', carDetails.model);

  let marketAdjustment = 1;
  if (similarCars && similarCars.length > 0) {
    // Calculate average credits for similar cars
    const avgCredits = similarCars.reduce((acc, car) => acc + car.credits, 0) / similarCars.length;
    // Adjust based on market data, but don't let it affect more than 20% of the base value
    marketAdjustment = Math.max(0.8, Math.min(1.2, avgCredits / baseCredits));
  }

  // Feature adjustments
  let featureMultiplier = 1;
  
  // Adjust for transmission type
  if (carDetails.transmission === 'Automatic') {
    featureMultiplier *= 1.1;
  }

  // Adjust for fuel type
  if (carDetails.fuelType === 'Electric') {
    featureMultiplier *= 1.2;
  } else if (carDetails.fuelType === 'Hybrid') {
    featureMultiplier *= 1.15;
  }

  // Calculate final credits
  const finalCredits = Math.round(
    baseCredits * 
    ageFactor * 
    marketAdjustment * 
    featureMultiplier
  );

  // Ensure minimum credits
  return Math.max(50, finalCredits);
};