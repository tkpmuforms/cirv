import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { FilterProps } from "@/types/filters";

interface BasicFiltersProps {
  filters: FilterProps["filters"];
  filterOptions: FilterProps["filterOptions"];
  onFilterChange: FilterProps["onFilterChange"];
}

export const BasicFilters = ({
  filters,
  filterOptions,
  onFilterChange,
}: BasicFiltersProps) => {
  return (
    <>
      <div className="space-y-2">
        <Label>City</Label>
        <Select 
          value={filters.selectedCity || "all"} 
          onValueChange={(value) => onFilterChange("selectedCity", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select city" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Cities</SelectItem>
            {filterOptions.cities.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Body Style</Label>
        <Select 
          value={filters.selectedBodyStyle || "all"} 
          onValueChange={(value) => onFilterChange("selectedBodyStyle", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select body style" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Styles</SelectItem>
            {filterOptions.bodyStyles.map((style) => (
              <SelectItem key={style} value={style}>
                {style}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Year</Label>
        <Select 
          value={filters.selectedYear || "all"} 
          onValueChange={(value) => onFilterChange("selectedYear", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select year" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Years</SelectItem>
            {Array.from(
              { length: filterOptions.yearRange.max - filterOptions.yearRange.min + 1 },
              (_, i) => filterOptions.yearRange.min + i
            ).map((year) => (
              <SelectItem key={year} value={year.toString()}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
};