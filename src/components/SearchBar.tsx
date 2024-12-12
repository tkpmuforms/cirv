import { Filter } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { SearchBarProps } from "@/types/filters";
import { useIsMobile } from "@/hooks/use-mobile";
import { CitySearch } from "./search/CitySearch";
import { DateRangePicker } from "./search/DateRangePicker";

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

  // Count active filters (excluding null, empty strings, false, and default values)
  const activeFilterCount = Object.entries(filters).reduce((count, [key, value]) => {
    if (key === 'selectedEvRange' && value === 400) return count;
    if (value && value !== "all") return count + 1;
    return count;
  }, 0);

  return (
    <div className="flex flex-col gap-2 mb-4 w-full">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <CitySearch
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCities={selectedCities}
            setSelectedCities={setSelectedCities}
            matchedCars={matchedCars}
            open={open}
            setOpen={setOpen}
          />
        </div>
        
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
      
      <DateRangePicker
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={onStartDateChange}
        onEndDateChange={onEndDateChange}
      />
    </div>
  );
};