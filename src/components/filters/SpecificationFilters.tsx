import { Label } from "../ui/label";
import { Slider } from "../ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { FilterProps } from "@/types/filters";

interface SpecificationFiltersProps {
  filters: FilterProps["filters"];
  filterOptions: FilterProps["filterOptions"];
  onFilterChange: FilterProps["onFilterChange"];
}

export const SpecificationFilters = ({
  filters,
  filterOptions,
  onFilterChange,
}: SpecificationFiltersProps) => {
  return (
    <>
      <div className="space-y-2">
        <Label className="text-right block">Fuel Type</Label>
        <Select 
          value={filters.selectedFuelType || "all"} 
          onValueChange={(value) => onFilterChange("selectedFuelType", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full text-right pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select fuel type" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all" className="text-black hover:bg-gray-100">All Types</SelectItem>
            {filterOptions.fuelTypes.map((type) => (
              <SelectItem key={type} value={type} className="text-black hover:bg-gray-100">
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-right block">EV Range (up to {filters.selectedEvRange} miles)</Label>
        <Slider
          value={[filters.selectedEvRange]}
          onValueChange={(value) => onFilterChange("selectedEvRange", value[0])}
          max={filterOptions.evRange}
          step={10}
          className="py-3"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-right block">Number of Seats</Label>
        <Select 
          value={filters.selectedSeats || "all"} 
          onValueChange={(value) => onFilterChange("selectedSeats", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full text-right pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select seats" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all" className="text-black hover:bg-gray-100">Any</SelectItem>
            {filterOptions.seatsOptions.map((seats) => (
              <SelectItem key={seats} value={seats.toString()} className="text-black hover:bg-gray-100">
                {seats}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-right block">Transmission</Label>
        <Select 
          value={filters.selectedTransmission || "all"} 
          onValueChange={(value) => onFilterChange("selectedTransmission", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full text-right pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select transmission" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all" className="text-black hover:bg-gray-100">All Types</SelectItem>
            {filterOptions.transmissionTypes.map((type) => (
              <SelectItem key={type} value={type} className="text-black hover:bg-gray-100">
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
};