interface CarDetails {
  make: string;
  model: string;
  year: number;
  mileage: number;
}

export const calculateDailyCredits = (carDetails: CarDetails): number => {
  // Basic calculation - this would be replaced with actual API data
  const baseCredits = 100;
  const yearMultiplier = Math.max(0, 1 - (new Date().getFullYear() - carDetails.year) * 0.05);
  const mileageDeduction = Math.min(0.3, carDetails.mileage / 200000);
  
  return Math.round(baseCredits * yearMultiplier * (1 - mileageDeduction));
};

export const validateCarDetails = async (vin: string): Promise<CarDetails | null> => {
  // This would be replaced with actual VIN API call
  console.log('Validating VIN:', vin);
  // Mock response for now
  return {
    make: "Tesla",
    model: "Model S",
    year: 2021,
    mileage: 15000
  };
};