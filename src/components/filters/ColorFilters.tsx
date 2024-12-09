import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { FilterProps } from "@/types/filters";

interface ColorFiltersProps {
  filters: FilterProps["filters"];
  filterOptions: FilterProps["filterOptions"];
  onFilterChange: FilterProps["onFilterChange"];
  onReset: () => void;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (value: boolean) => void;
}

export const ColorFilters = ({
  filters,
  filterOptions,
  onFilterChange,
}: ColorFiltersProps) => {
  return (
    <>
      <div className="space-y-2">
        <Label>Exterior Color</Label>
        <Select 
          value={filters.selectedExteriorColor || "all"} 
          onValueChange={(value) => onFilterChange("selectedExteriorColor", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select exterior color" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all" className="text-black hover:bg-gray-100">All Colors</SelectItem>
            {filterOptions.exteriorColors.map((color) => (
              <SelectItem key={color} value={color} className="text-black hover:bg-gray-100">
                {color}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Interior Color</Label>
        <Select 
          value={filters.selectedInteriorColor || "all"} 
          onValueChange={(value) => onFilterChange("selectedInteriorColor", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
            <SelectValue placeholder="Select interior color" />
          </SelectTrigger>
          <SelectContent className="bg-white">
            <SelectItem value="all" className="text-black hover:bg-gray-100">All Colors</SelectItem>
            {filterOptions.interiorColors.map((color) => (
              <SelectItem key={color} value={color} className="text-black hover:bg-gray-100">
                {color}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
};