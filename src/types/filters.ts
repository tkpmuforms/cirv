import { Car } from "./car";

export interface FilterState {
  selectedCity: string | null;
  selectedState: string | null;
  selectedMake: string | null;
  selectedModel: string | null;
  selectedBodyStyle: string | null;
  selectedYear: string | null;
  selectedExteriorColor: string | null;
  selectedInteriorColor: string | null;
  selectedFuelType: string | null;
  selectedEvRange: number;
  selectedSeats: string | null;
  selectedTransmission: string | null;
  showAffordableOnly: boolean;
}

export interface SearchState {
  searchQuery: string;
  open: boolean;
  isDrawerOpen: boolean;
}

export interface FilterProps {
  filters: FilterState;
  filterOptions: FilterOptions;
  onFilterChange: (key: keyof FilterState, value: string | number | boolean | null) => void;
  onReset: () => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (value: boolean) => void;
}

export interface SearchBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  matchedCars: Car[];
  open: boolean;
  setOpen: (value: boolean) => void;
  onOpenFilters: () => void;
  filters: FilterState;
}

export interface FilterOptions {
  cities: string[];
  states: string[];
  makes: string[];
  models: string[];
  bodyStyles: string[];
  yearRange: { min: number; max: number };
  exteriorColors: string[];
  interiorColors: string[];
  fuelTypes: string[];
  evRange: number;
  seatsOptions: number[];
  transmissionTypes: string[];
}

export type ColorFiltersProps = FilterProps;
export type SpecificationFiltersProps = FilterProps;