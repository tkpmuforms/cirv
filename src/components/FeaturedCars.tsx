import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Car } from "@/types/car";
import { FilterState, SearchState } from "@/types/filters";
import { SearchBar } from "./SearchBar";
import { FilterDrawer } from "./FilterDrawer";
import { CarGrid } from "./CarGrid";
import { FILTER_OPTIONS } from "@/data/filterOptions";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, Plane } from "lucide-react";
import { useCars } from "@/hooks/useCars";
import { isWithinInterval } from "date-fns";

export const FeaturedCars = () => {
  const { user } = useAuth();
  const [matchedCars, setMatchedCars] = useState<Car[]>([]);

  // Search state with separate handling for selected cities
  const [searchState, setSearchState] = useState<SearchState>({
    searchQuery: "",
    open: false,
    isDrawerOpen: false,
    startDate: undefined,
    endDate: undefined,
  });

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    selectedCity: null,
    selectedState: null,
    selectedMake: null,
    selectedModel: null,
    selectedBodyStyle: null,
    selectedYear: null,
    selectedExteriorColor: null,
    selectedInteriorColor: null,
    selectedFuelType: null,
    selectedEvRange: 400,
    selectedSeats: null,
    selectedTransmission: null,
    showAffordableOnly: false,
  });

  // Fetch cars with their images, ensure it's initialized as an empty array
  const { data: cars = [], isLoading } = useCars();

  const handleFilterChange = (key: keyof FilterState, value: string | number | boolean | null) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({
      selectedCity: null,
      selectedState: null,
      selectedMake: null,
      selectedModel: null,
      selectedBodyStyle: null,
      selectedYear: null,
      selectedExteriorColor: null,
      selectedInteriorColor: null,
      selectedFuelType: null,
      selectedEvRange: 400,
      selectedSeats: null,
      selectedTransmission: null,
      showAffordableOnly: false,
    });
    setSearchState((prev) => ({ ...prev, isDrawerOpen: false }));
  };

  useEffect(() => {
    if (!cars) return;

    const filtered = cars.filter((car) => {
      const matchesSearch = car.name.toLowerCase().includes(searchState.searchQuery.toLowerCase()) ||
        `${car.city}, ${car.state}`.toLowerCase().includes(searchState.searchQuery.toLowerCase());

      const matchesCity = !filters.selectedCity || car.city === filters.selectedCity;
      const matchesState = !filters.selectedState || car.state === filters.selectedState;
      const matchesMake = !filters.selectedMake || car.make === filters.selectedMake;
      const matchesModel = !filters.selectedModel || car.model === filters.selectedModel;
      const matchesBodyStyle = !filters.selectedBodyStyle || car.bodyStyle === filters.selectedBodyStyle;
      const matchesYear = !filters.selectedYear || car.year === parseInt(filters.selectedYear);
      const matchesExteriorColor = !filters.selectedExteriorColor || car.exteriorColor === filters.selectedExteriorColor;
      const matchesInteriorColor = !filters.selectedInteriorColor || car.interiorColor === filters.selectedInteriorColor;
      const matchesFuelType = !filters.selectedFuelType || car.fuelType === filters.selectedFuelType;
      const matchesEvRange = !car.evRange || car.evRange <= filters.selectedEvRange;
      const matchesSeats = !filters.selectedSeats || car.seats === parseInt(filters.selectedSeats);
      const matchesTransmission = !filters.selectedTransmission || car.transmission === filters.selectedTransmission;

      return (
        matchesSearch &&
        matchesCity &&
        matchesState &&
        matchesMake &&
        matchesModel &&
        matchesBodyStyle &&
        matchesYear &&
        matchesExteriorColor &&
        matchesInteriorColor &&
        matchesFuelType &&
        matchesEvRange &&
        matchesSeats &&
        matchesTransmission
      );
    });
    setMatchedCars(filtered);
  }, [cars, searchState.searchQuery, filters]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold mb-4">Car Inventory for Rides and Value</h2>
          <p className="text-gray-600">
            {user 
              ? "Browse member cars and explore exciting new ways to travel."
              : "Join a trusted and convenient car-sharing community."}
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto mb-12">
          <SearchBar
            searchQuery={searchState.searchQuery}
            setSearchQuery={(query) => setSearchState((prev) => ({ ...prev, searchQuery: query }))}
            matchedCars={matchedCars}
            open={searchState.open}
            setOpen={(value) => setSearchState((prev) => ({ ...prev, open: value }))}
            onOpenFilters={() => setSearchState((prev) => ({ ...prev, isDrawerOpen: true }))}
            filters={filters}
            startDate={searchState.startDate}
            endDate={searchState.endDate}
            onStartDateChange={(date) => setSearchState((prev) => ({ ...prev, startDate: date }))}
            onEndDateChange={(date) => setSearchState((prev) => ({ ...prev, endDate: date }))}
          />
        </div>

        <FilterDrawer
          filters={filters}
          filterOptions={FILTER_OPTIONS}
          onFilterChange={handleFilterChange}
          onReset={resetFilters}
          isDrawerOpen={searchState.isDrawerOpen}
          setIsDrawerOpen={(value) => setSearchState((prev) => ({ ...prev, isDrawerOpen: value }))}
        />

        <CarGrid cars={matchedCars} />
      </div>
    </section>
  );
};