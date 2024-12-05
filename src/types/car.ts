export interface Car {
  id: number;
  name: string;
  image: string;
  credits: number;
  location: string;
  bodyStyle?: string;
  year?: number;
  exteriorColor?: string;
  interiorColor?: string;
  fuelType?: string;
  evRange?: number;
  seats?: number;
  transmission?: string;
  availableFrom?: string;
  availableTo?: string;
}

export interface FilterOptions {
  cities: string[];
  bodyStyles: string[];
  yearRange: { min: number; max: number };
  exteriorColors: string[];
  interiorColors: string[];
  fuelTypes: string[];
  evRange: number;
  seatsOptions: number[];
  transmissionTypes: string[];
}