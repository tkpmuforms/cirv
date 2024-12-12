import { Search, Filter, X, Calendar as CalendarIcon } from "lucide-react";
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
import { Calendar } from "./ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export const SearchBar = ({
  searchQuery,
  setSearchQuery,
  selectedCities,
  setSelectedCities,
  matchedCars,
  open,
  setOpen,
  onOpenFilters,
  filters,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}: SearchBarProps) => {
  const isMobile = useIsMobile();

  // Get all unique cities from matched cars
  const getAllCities = (): string[] => {
    const allCities = matchedCars.map(car => car.city);
    return Array.from(new Set(allCities)).sort();
  };

  // Get available cities (cities that haven't been selected yet)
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

  // Count active filters (excluding null, empty strings, false, and default values)
  const activeFilterCount = Object.entries(filters).reduce((count, [key, value]) => {
    if (key === 'selectedEvRange' && value === 400) return count;
    if (value && value !== "all") return count + 1;
    return count;
  }, 0);

  const availableCities = getAvailableCities();

  return (
    <div className="flex flex-col gap-2 mb-4 w-full">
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
      
      <div className="flex flex-col sm:flex-row gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <div className="relative flex-1 flex items-center cursor-pointer">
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
          <PopoverContent 
            className="w-[calc(100vw-2rem)] sm:w-[600px] p-0" 
            align={isMobile ? "center" : "start"}
            side={isMobile ? "bottom" : "bottom"}
            sideOffset={isMobile ? 5 : 0}
          >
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

        <div className="flex gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-[240px] justify-start text-left font-normal h-[50px]",
                  !startDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {startDate ? format(startDate, "PPP") : <span>Start date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={startDate}
                onSelect={onStartDateChange}
                initialFocus
                disabled={(date) => date < new Date()}
              />
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-[240px] justify-start text-left font-normal h-[50px]",
                  !endDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {endDate ? format(endDate, "PPP") : <span>End date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={endDate}
                onSelect={onEndDateChange}
                initialFocus
                disabled={(date) => date < (startDate || new Date())}
              />
            </PopoverContent>
          </Popover>

          <Button 
            variant="outline" 
            className="flex items-center gap-2 h-[50px] px-6 justify-center relative" 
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
      </div>
    </div>
  );
};