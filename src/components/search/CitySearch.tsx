import { Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Car } from "@/types/car";

interface CitySearchProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCities: string[];
  setSelectedCities: (cities: string[]) => void;
  matchedCars: Car[];
  open: boolean;
  setOpen: (value: boolean) => void;
}

export const CitySearch = ({
  searchQuery,
  setSearchQuery,
  selectedCities,
  setSelectedCities,
  matchedCars,
  open,
  setOpen,
}: CitySearchProps) => {
  const getAllCities = (): string[] => {
    const allCities = matchedCars.map(car => car.city);
    return Array.from(new Set(allCities)).sort();
  };

  const getAvailableCities = (): string[] => {
    const allCities = getAllCities();
    return allCities.filter(city => !selectedCities.includes(city));
  };

  const handleCitySelect = (city: string) => {
    setSelectedCities([...selectedCities, city]);
    setSearchQuery('');
  };

  const handleRemoveCity = (cityToRemove: string) => {
    setSelectedCities(selectedCities.filter(city => city !== cityToRemove));
  };

  const availableCities = getAvailableCities();

  return (
    <div className="flex flex-col gap-2 flex-1">
      <div className="flex flex-wrap gap-2 min-h-[40px]">
        {selectedCities.map((city) => (
          <Badge 
            key={city}
            variant="secondary"
            className="px-3 py-1 bg-primary-light text-primary flex items-center gap-1"
          >
            {city}
            <X
              className="h-3 w-3 ml-1 cursor-pointer hover:text-primary-accent"
              onClick={() => handleRemoveCity(city)}
            />
          </Badge>
        ))}
      </div>
      
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative flex items-center cursor-pointer">
            <Search className="absolute left-4 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder={!selectedCities.length ? "Search by city..." : "Add another city..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-[50px] pl-12 pr-4 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors"
              onClick={() => setOpen(true)}
            />
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-[calc(100vw-2rem)] sm:w-[600px] p-0" align="start">
          <Command className="bg-white rounded-lg">
            <CommandInput
              placeholder={!selectedCities.length ? "Search by city..." : "Add another city..."}
              value={searchQuery}
              onValueChange={setSearchQuery}
              className="text-black"
            />
            <CommandList className="bg-white max-h-[300px] overflow-y-auto">
              <CommandEmpty className="text-black p-4 text-sm">No active listing in that city.</CommandEmpty>
              {availableCities.length > 0 && (
                <CommandGroup heading="Available Cities" className="text-black">
                  {availableCities.map((city) => (
                    <CommandItem
                      key={city}
                      value={city}
                      onSelect={handleCitySelect}
                      className="text-black hover:bg-gray-100 p-3 cursor-pointer"
                    >
                      <Search className="mr-2 h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{city}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};