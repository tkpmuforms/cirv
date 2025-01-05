import { Search, Filter } from "lucide-react";
import { Button } from "./ui/button";
import {
  Popover,
  PopoverTrigger,
} from "./ui/popover";
import { SearchBarProps } from "@/types/filters";
import { Badge } from "./ui/badge";

export const SearchBar = ({
  searchQuery,
  setSearchQuery,
  open,
  setOpen,
  onOpenFilters,
  filters,
}: SearchBarProps) => {

  // Count active filters (excluding null, empty strings, false, and default values)
  const activeFilterCount = Object.entries(filters).reduce((count, [key, value]) => {
    if (key === 'selectedEvRange' && value === 400) return count; // Skip default EV range
    if (value && value !== "all") return count + 1;
    return count;
  }, 0);

  return (
    <div className="flex flex-col sm:flex-row gap-2 mb-4 w-full">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative flex-1 flex items-center cursor-pointer">
            <Search className="absolute left-4 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search cars or locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClick={() => setOpen(true)}
              className="w-full h-[50px] pl-12 pr-4 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors cursor-pointer"
            />
          </div>
        </PopoverTrigger>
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