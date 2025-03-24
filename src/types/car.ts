
export interface Car {
  id: string; // Changed from number to string to match Supabase's UUID format
  name: string;
  image: string;
  images?: string[];
  credits: number;
  city: string;
  state: string;
  address?: string;
  zipcode?: string;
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
  profile_id: string;
  profiles: { identity_verified: boolean };
  vin?: string;
  license_plate?: string;
  published: boolean;
  availability?: CarAvailability[];
  confirmedBookings?: number;
  totalCredits?: number;
  hasAvailability?: boolean;
  odometer?: number;
  ownerDisplayName?: string;
  ownerAvatarUrl?: string;
  identity_verified?: boolean;
}

export interface CarAvailability {
  id: string;
  car_id: string;
  start_date: string;
  end_date: string;
  created_at: string;
  updated_at: string;
}
