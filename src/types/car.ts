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
  available_from?: string;  // Kept for backward compatibility
  available_to?: string;    // Kept for backward compatibility
  profile_id: string;
  vin?: string;
  published: boolean;
  availability?: CarAvailability[];
  confirmedBookings?: number;
  totalCredits: number;
}

export interface CarAvailability {
  id: string;
  car_id: string;
  start_date: string;
  end_date: string;
}