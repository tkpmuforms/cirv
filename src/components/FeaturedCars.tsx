import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Car } from "@/types/car";
import { FilterState, SearchState } from "@/types/filters";
import { SearchBar } from "./SearchBar";
import { FilterDrawer } from "./FilterDrawer";
import { CarGrid } from "./CarGrid";
import { FILTER_OPTIONS } from "@/data/featuredCars";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

const PLACEHOLDER_IMAGE = '/placeholder.svg';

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

  // Fetch cars with their images
  const { data: cars, isLoading } = useQuery({
    queryKey: ['cars'],
    queryFn: async () => {
      // Fetch cars data
      const { data: carsData, error: carsError } = await supabase
        .from('cars')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (carsError) throw carsError;

      // Process each car to get its images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          let mainImageUrl = PLACEHOLDER_IMAGE;
          let additionalImageUrls: string[] = [];

          try {
            // Generate the main image path
            const mainImagePath = `${car.id}/main.jpg`;
            
            // Get signed URL for the main image
            const { data: mainImageData } = await supabase
              .storage
              .from('cars')
              .createSignedUrl(mainImagePath, 3600); // 1 hour expiration

            if (mainImageData?.signedUrl) {
              mainImageUrl = mainImageData.signedUrl;
            }

            // Get the list of additional images
            const { data: additionalImages } = await supabase
              .storage
              .from('cars')
              .list(`${car.id}/additional`);

            // Get signed URLs for additional images
            if (additionalImages && additionalImages.length > 0) {
              const signedUrls = await Promise.all(
                additionalImages
                  .filter(file => file.name.match(/\.(jpg|jpeg|png|webp)$/i))
                  .map(async (file) => {
                    try {
                      const { data: signedUrl } = await supabase
                        .storage
                        .from('cars')
                        .createSignedUrl(`${car.id}/additional/${file.name}`, 3600);
                      return signedUrl?.signedUrl || null;
                    } catch (error) {
                      console.error(`Error getting signed URL for additional image ${file.name}:`, error);
                      return null;
                    }
                  })
              );
              additionalImageUrls = signedUrls.filter(Boolean) as string[];
            }
          } catch (error) {
            console.error(`Error processing images for car ${car.id}:`, error);
          }

          return {
            id: car.id,
            name: `${car.year} ${car.make} ${car.model}`,
            image: mainImageUrl,
            images: additionalImageUrls,
            credits: car.credits,
            location: car.location,
            bodyStyle: car.body_style,
            year: car.year,
            exteriorColor: car.exterior_color,
            interiorColor: car.interior_color,
            fuelType: car.fuel_type,
            evRange: car.ev_range,
            seats: car.seats,
            transmission: car.transmission,
            availableFrom: car.available_from,
            availableTo: car.available_to,
          };
        })
      );

      return processedCars;
    },
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 30 * 60 * 1000, // Keep unused data in cache for 30 minutes
  });

  const handleFilterChange = (key: keyof FilterState, value: string | number | boolean | null) => {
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
      showAffordableOnly: false,
    });
    setSearchState((prev) => ({ ...prev, isDrawerOpen: false }));
  };

  useEffect(() => {
    if (!cars) return;

    const filtered = cars.filter((car) => {
      const matchesSearch = car.name.toLowerCase().includes(searchState.searchQuery.toLowerCase()) ||
        car.location.toLowerCase().includes(searchState.searchQuery.toLowerCase());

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
