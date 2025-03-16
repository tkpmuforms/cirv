
import { useEffect, useState } from "react";
import { Car } from "@/types/car";
import { FilterState, SearchState } from "@/types/filters";
import { SearchBar } from "./SearchBar";
import { FilterDrawer } from "./FilterDrawer";
import { CarGrid } from "./CarGrid";
import { FILTER_OPTIONS } from "@/data/filterOptions";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";
import { useCars } from "@/hooks/useCars";
import { creditBalance } from "@/hooks/creditBalance";

export const FeaturedCars = () => {
  const { user } = useAuth();
  const [matchedCars, setMatchedCars] = useState<Car[]>([]);

  // Search state
  const [searchState, setSearchState] = useState<SearchState>({
    searchQuery: "",
    open: false,
    isDrawerOpen: false,
  });

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    selectedCity: null,
    selectedState: null,
    selectedModel: null,
    selectedYear: null,
    selectedExteriorColor: null,
    selectedInteriorColor: null,
    selectedEvRange: 405,
    selectedSeats: null,
    showAffordableOnly: false,
  });

  // Fetch cars with their images and availability
  const { data: cars, isLoading } = useCars() as any;
  const { data: owner, isLoading: loading } = creditBalance(user?.id);

  const handleFilterChange = (key: keyof FilterState, value: string | number | boolean | null) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({
      selectedCity: null,
      selectedState: null,
      selectedModel: null,
      selectedYear: null,
      selectedExteriorColor: null,
      selectedInteriorColor: null,
      selectedEvRange: 405,
      selectedSeats: null,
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
      const matchesModel = !filters.selectedModel || car.model === filters.selectedModel;
      const matchesYear = !filters.selectedYear || car.year === parseInt(filters.selectedYear);
      const matchesExteriorColor = !filters.selectedExteriorColor || car.exterior_color === filters.selectedExteriorColor;
      const matchesInteriorColor = !filters.selectedInteriorColor || car.interior_color === filters.selectedInteriorColor;
      const matchesEvRange = !car.ev_range || car.ev_range <= filters.selectedEvRange;
      const matchesSeats = !filters.selectedSeats || car.seats === parseInt(filters.selectedSeats);
      const matchesCreditBalance = !filters.showAffordableOnly || 
                                 !owner || 
                                 (car.credits <= (owner.credit_balance || 0));
      
      return (
        matchesSearch &&
        matchesCity &&
        matchesState &&
        matchesModel &&
        matchesYear &&
        matchesExteriorColor &&
        matchesInteriorColor &&
        matchesEvRange &&
        matchesSeats &&
        matchesCreditBalance
      );
    });
    
    // Ensure we're explicitly typing the filtered array as Car[]
    setMatchedCars(filtered as Car[]);
  }, [cars, searchState.searchQuery, filters, owner]);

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
        <div className="max-w-3xl mx-auto mb-12">
          <SearchBar
            searchQuery={searchState.searchQuery}
            setSearchQuery={(query) => setSearchState((prev) => ({ ...prev, searchQuery: query }))}
            matchedCars={matchedCars}
            open={searchState.open}
            setOpen={(value) => setSearchState((prev) => ({ ...prev, open: value }))}
            onOpenFilters={() => setSearchState((prev) => ({ ...prev, isDrawerOpen: true }))}
            filters={filters}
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
