import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { FilterState, FilterOptions } from "@/types/filters";
import { LocationFilters } from "./location/LocationFilters";

interface BasicFiltersProps {
  filters: FilterState;
  filterOptions: FilterOptions;
  onFilterChange: (key: keyof FilterState, value: string | number | boolean | null) => void;
}

export const BasicFilters = ({
  filters,
  filterOptions,
  onFilterChange,
}: BasicFiltersProps) => {
  return (
    <>
      <LocationFilters 
        filters={filters}
        filterOptions={filterOptions}
        onFilterChange={onFilterChange}
      />

      <div className="space-y-2">
        <Label className="text-right block">Make</Label>
        <Select 
          value={filters.selectedMake || "all"} 
          onValueChange={(value) => onFilterChange("selectedMake", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full text-right pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select make" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all" className="text-black hover:bg-gray-100">All Makes</SelectItem>
            {filterOptions.makes.map((make) => (
              <SelectItem key={make} value={make} className="text-black hover:bg-gray-100">
                {make}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-right block">Model</Label>
        <Select 
          value={filters.selectedModel || "all"} 
          onValueChange={(value) => onFilterChange("selectedModel", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full text-right pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select model" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all" className="text-black hover:bg-gray-100">All Models</SelectItem>
            {filterOptions.models.map((model) => (
              <SelectItem key={model} value={model} className="text-black hover:bg-gray-100">
                {model}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-right block">Body Style</Label>
        <Select 
          value={filters.selectedBodyStyle || "all"} 
          onValueChange={(value) => onFilterChange("selectedBodyStyle", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full text-right pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select body style" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all" className="text-black hover:bg-gray-100">All Styles</SelectItem>
            {filterOptions.bodyStyles.map((style) => (
              <SelectItem key={style} value={style} className="text-black hover:bg-gray-100">
                {style}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-right block">Year</Label>
        <Select 
          value={filters.selectedYear || "all"} 
          onValueChange={(value) => onFilterChange("selectedYear", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full text-right pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select year" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all" className="text-black hover:bg-gray-100">All Years</SelectItem>
            {Array.from(
              { length: filterOptions.yearRange.max - filterOptions.yearRange.min + 1 },
              (_, i) => filterOptions.yearRange.min + i
            ).map((year) => (
              <SelectItem key={year} value={year.toString()} className="text-black hover:bg-gray-100">
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
};