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
  exterior_color?: string;
  interior_color?: string;
  fuel_type?: string;
  ev_range?: number;
  seats?: number;
  transmission?: string;
  available_from?: string;
  available_to?: string;
  profile_id: string;
  vin?: string;
  published: boolean;
}