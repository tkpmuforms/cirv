import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Car } from "@/types/car";
import { FilterState, SearchState } from "@/types/filters";
import { SearchBar } from "./SearchBar";
import { FilterDrawer } from "./FilterDrawer";
import { CarGrid } from "./CarGrid";
import { FEATURED_CARS, FILTER_OPTIONS } from "@/data/featuredCars";

export const FeaturedCars = () => {
  const [userCredits] = useState(1500); // Increased to allow for more expensive cars
  const [matchedCars, setMatchedCars] = useState(FEATURED_CARS);

  // Search state
  const [searchState, setSearchState] = useState<SearchState>({
    searchQuery: "",
    open: false,
    isDrawerOpen: false,
    showAffordableOnly: false,
  });

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    selectedCity: null,
    selectedBodyStyle: null,
    selectedYear: null,
    selectedExteriorColor: null,
    selectedInteriorColor: null,
    selectedFuelType: null,
    selectedEvRange: 400,
    selectedSeats: null,
    selectedTransmission: null,
  });

  const handleFilterChange = (key: keyof FilterState, value: string | number | null) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({
      selectedCity: null,
      selectedBodyStyle: null,
      selectedYear: null,
      selectedExteriorColor: null,
      selectedInteriorColor: null,
      selectedFuelType: null,
      selectedEvRange: 400,
      selectedSeats: null,
      selectedTransmission: null,
    });
    setSearchState((prev) => ({ ...prev, isDrawerOpen: false }));
  };

  useEffect(() => {
    const filtered = FEATURED_CARS.filter((car) => {
      const matchesSearch =
        (!searchState.showAffordableOnly || car.credits <= userCredits) &&
        (car.name.toLowerCase().includes(searchState.searchQuery.toLowerCase()) ||
          car.location.toLowerCase().includes(searchState.searchQuery.toLowerCase()));

      const matchesCity = !filters.selectedCity || car.location === filters.selectedCity;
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
  }, [userCredits, searchState.searchQuery, searchState.showAffordableOnly, filters]);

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
            Showing cars available with your current balance: {userCredits} credits
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto mb-12">
          <SearchBar
            searchQuery={searchState.searchQuery}
            setSearchQuery={(query) => setSearchState((prev) => ({ ...prev, searchQuery: query }))}
            matchedCars={matchedCars}
            open={searchState.open}
            setOpen={(value) => setSearchState((prev) => ({ ...prev, open: value }))}
            onOpenFilters={() => setSearchState((prev) => ({ ...prev, isDrawerOpen: true }))}
            showAffordableOnly={searchState.showAffordableOnly}
            setShowAffordableOnly={(value) => setSearchState((prev) => ({ ...prev, showAffordableOnly: value }))}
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