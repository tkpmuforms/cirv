import { Car } from "./car";

export interface FilterState {
  selectedCity: string | null;
  selectedBodyStyle: string | null;
  selectedYear: string | null;
  selectedExteriorColor: string | null;
  selectedInteriorColor: string | null;
  selectedFuelType: string | null;
  selectedEvRange: number;
  selectedSeats: string | null;
  selectedTransmission: string | null;
}

export interface SearchState {
  searchQuery: string;
  open: boolean;
  isDrawerOpen: boolean;
  showAffordableOnly: boolean;
}

export interface FilterProps {
  filters: FilterState;
  filterOptions: FilterOptions;
  onFilterChange: (key: keyof FilterState, value: string | number | null) => void;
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
  showAffordableOnly: boolean;
  setShowAffordableOnly: (value: boolean) => void;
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