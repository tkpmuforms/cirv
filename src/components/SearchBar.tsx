import { Search, Filter } from "lucide-react";
import { Button } from "./ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { SearchBarProps } from "@/types/filters";
import { useIsMobile } from "@/hooks/use-mobile";
import { Badge } from "./ui/badge";
import { useLoadScript, Autocomplete } from "@react-google-maps/api";
import { useRef, useState } from "react";
import { Car } from "@/types/car";

const libraries: ("places")[] = ["places"];

export const SearchBar = ({
  searchQuery,
  setSearchQuery,
  matchedCars,
  open,
  setOpen,
  onOpenFilters,
  filters,
}: SearchBarProps) => {
  const isMobile = useIsMobile();
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const [localMatches, setLocalMatches] = useState<Car[]>(matchedCars);

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
    libraries,
  });

  // Count active filters (excluding null, empty strings, false, and default values)
  const activeFilterCount = Object.entries(filters).reduce((count, [key, value]) => {
    if (key === 'selectedEvRange' && value === 400) return count;
    if (value && value !== "all") return count + 1;
    return count;
  }, 0);

  const handlePlaceSelect = () => {
    if (!autocompleteRef.current) return;

    const place = autocompleteRef.current.getPlace();
    if (!place.formatted_address) return;

    const searchValue = place.formatted_address;
    setSearchQuery(searchValue);

    // Filter cars based on location components
    const filteredCars = matchedCars.filter(car => {
      const carLocation = `${car.address} ${car.zipcode} ${car.city} ${car.state}`.toLowerCase();
      const searchTerms = searchValue.toLowerCase();
      return carLocation.includes(searchTerms);
    });

    setLocalMatches(filteredCars);
    setOpen(true);
  };

  if (loadError) {
    console.error("Error loading Google Maps:", loadError);
  }

  return (
    <div className="flex flex-col sm:flex-row gap-2 mb-4 w-full">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative flex-1 flex items-center cursor-pointer">
            <Search className="absolute left-4 h-5 w-5 text-gray-400" />
            {isLoaded ? (
              <Autocomplete
                onLoad={(autocomplete) => {
                  autocompleteRef.current = autocomplete;
                }}
                onPlaceChanged={handlePlaceSelect}
                options={{
                  types: ['address', 'geocode'],
                  componentRestrictions: { country: 'us' }
                }}
              >
                <input
                  type="text"
                  placeholder="Search by location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-[50px] pl-12 pr-4 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors"
                />
              </Autocomplete>
            ) : (
              <input
                type="text"
                placeholder="Loading Google Maps..."
                disabled
                className="w-full h-[50px] pl-12 pr-4 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors cursor-not-allowed"
              />
            )}
          </div>
        </PopoverTrigger>
        <PopoverContent 
          className="w-[calc(100vw-2rem)] sm:w-[600px] p-0" 
          align={isMobile ? "center" : "start"}
          side={isMobile ? "bottom" : "bottom"}
          sideOffset={isMobile ? 5 : 0}
        >
          <Command className="bg-white rounded-lg">
            <CommandInput
              placeholder="Search by location..."
              value={searchQuery}
              onValueChange={setSearchQuery}
              className="text-black"
            />
            <CommandList className="bg-white max-h-[300px] overflow-y-auto">
              <CommandEmpty className="text-black p-4">No cars found at this location.</CommandEmpty>
              <CommandGroup heading="Available Cars" className="text-black">
                {localMatches.map((car) => (
                  <CommandItem
                    key={car.id}
                    value={`${car.city}, ${car.state}`}
                    onSelect={(value) => {
                      setSearchQuery(value);
                      setOpen(false);
                    }}
                    className="text-black hover:bg-gray-100 p-3"
                  >
                    <Search className="mr-2 h-4 w-4 flex-shrink-0" />
                    <span className="truncate">
                      {car.name} - {car.address ? `${car.address}, ` : ''}{car.city}, {car.state} ({car.credits} credits)
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <Button 
        variant="outline" 
        className="flex items-center gap-2 h-[50px] px-6 w-full sm:w-auto justify-center relative" 
        onClick={onOpenFilters}
      >
        <Filter className="h-4 w-4" />
        Filters
        {activeFilterCount > 0 && (
          <Badge 
            variant="secondary" 
            className="ml-2 bg-primary text-white"
          >
            {activeFilterCount}
          </Badge>
        )}
      </Button>
    </div>
  );
};