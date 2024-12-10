export interface Car {
  id: number;
  name: string;
  image: string;
  images?: string[];
  credits: number;
  city: string;
  state: string;
  make: string;
  model: string;
  body_style?: string;
  year?: number;
  exteriorColor?: string;
  interiorColor?: string;
  fuelType?: string;
  evRange?: number;
  seats?: number;
  transmission?: string;
  availableFrom?: string;
  availableTo?: string;
  profile_id: string;
  vin?: string;
}