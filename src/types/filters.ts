export interface FilterState {
  showAffordableOnly: boolean;
  make: string;
  model: string;
  year: string;
  minCredits: number;
  maxCredits: number;
  exteriorColor: string;
  interiorColor: string;
  bodyStyle: string;
  fuelType: string;
  transmission: string;
  seats: string;
}

export interface FilterOptions {
  makes: string[];
  models: string[];
  years: string[];
  exteriorColors: string[];
  interiorColors: string[];
  bodyStyles: string[];
  fuelTypes: string[];
  transmissions: string[];
  seats: string[];
}

export interface FilterProps {
  filters: FilterState;
  filterOptions: FilterOptions;
  onFilterChange: (key: keyof FilterState, value: string | number | boolean) => void;
  onReset: () => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (value: boolean) => void;
}

export type ColorFiltersProps = FilterProps;
export type SpecificationFiltersProps = FilterProps;