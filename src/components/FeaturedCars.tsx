import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Car } from "@/types/car";
import { FilterState, SearchState, FilterOptions } from "@/types/filters";
import { SearchBar } from "./SearchBar";
import { FilterDrawer } from "./FilterDrawer";
import { CarGrid } from "./CarGrid";

const FEATURED_CARS: Car[] = [
  {
    id: 1,
    name: "Tesla Model S",
    image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d",
    credits: 500,
    location: "San Francisco",
    bodyStyle: "Sedan",
    year: 2023,
    exteriorColor: "Red",
    interiorColor: "Black",
    fuelType: "Electric",
    evRange: 350,
    seats: 5,
    transmission: "Automatic",
  },
  {
    id: 2,
    name: "Porsche 911",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475",
    credits: 750,
    location: "Los Angeles",
    bodyStyle: "Coupe",
    year: 2022,
    exteriorColor: "Silver",
    interiorColor: "Brown",
    fuelType: "Gasoline",
    seats: 4,
    transmission: "Manual",
  },
  {
    id: 3,
    name: "BMW i8",
    image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6",
    credits: 600,
    location: "New York",
    bodyStyle: "Coupe",
    year: 2021,
    exteriorColor: "Blue",
    interiorColor: "White",
    fuelType: "Hybrid",
    evRange: 30,
    seats: 4,
    transmission: "Automatic",
  },
  {
    id: 4,
    name: "Mercedes-Benz S-Class",
    image: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7",
    credits: 800,
    location: "Miami",
    bodyStyle: "Sedan",
    year: 2023,
    exteriorColor: "Black",
    interiorColor: "Beige",
    fuelType: "Hybrid",
    evRange: 40,
    seats: 5,
    transmission: "Automatic",
  },
  {
    id: 5,
    name: "Audi e-tron GT",
    image: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
    credits: 700,
    location: "Chicago",
    bodyStyle: "Sedan",
    year: 2023,
    exteriorColor: "Gray",
    interiorColor: "Black",
    fuelType: "Electric",
    evRange: 300,
    seats: 5,
    transmission: "Automatic",
  },
  {
    id: 6,
    name: "Lamborghini Huracán",
    image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d",
    credits: 1200,
    location: "Las Vegas",
    bodyStyle: "Coupe",
    year: 2023,
    exteriorColor: "Yellow",
    interiorColor: "Black",
    fuelType: "Gasoline",
    seats: 2,
    transmission: "Automatic",
  }
];

const FILTER_OPTIONS: FilterOptions = {
  cities: ["San Francisco", "Los Angeles", "New York"],
  bodyStyles: ["Sedan", "Coupe", "SUV", "Convertible"],
  yearRange: { min: 2020, max: 2024 },
  exteriorColors: ["Red", "Silver", "Blue", "Black", "White"],
  interiorColors: ["Black", "Brown", "White", "Beige"],
  fuelTypes: ["Electric", "Gasoline", "Hybrid"],
  evRange: 400,
  seatsOptions: [2, 4, 5, 7, 8],
  transmissionTypes: ["Automatic", "Manual"],
};

export const FeaturedCars = () => {
  const [userCredits] = useState(600);
  const [matchedCars, setMatchedCars] = useState(FEATURED_CARS);

  // Search state
  const [searchState, setSearchState] = useState<SearchState>({
    searchQuery: "",
    open: false,
    isDrawerOpen: false,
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
        car.credits <= userCredits &&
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
  }, [userCredits, searchState.searchQuery, filters]);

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
          <h2 className="text-3xl font-bold mb-4">Featured Vehicles</h2>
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
