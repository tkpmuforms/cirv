import { Label } from "../../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { FilterState, FilterOptions } from "@/types/filters";

interface LocationFiltersProps {
  filters: FilterState;
  filterOptions: FilterOptions;
  onFilterChange: (key: keyof FilterState, value: string | number | boolean | null) => void;
}

export const LocationFilters = ({
  filters,
  filterOptions,
  onFilterChange,
}: LocationFiltersProps) => {
  return (
    <div className="space-y-2">
      <Label>City</Label>
      <Select 
        value={filters.selectedCity || "all"} 
        onValueChange={(value) => onFilterChange("selectedCity", value === "all" ? null : value)}
      >
        <SelectTrigger className="w-full pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
          <SelectValue placeholder="Select city" />
        </SelectTrigger>
        <SelectContent className="bg-white">
          <SelectItem value="all" className="text-black hover:bg-gray-100">All Cities</SelectItem>
          {filterOptions.cities.map((city) => (
            <SelectItem key={city} value={city} className="text-black hover:bg-gray-100">
              {city}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};