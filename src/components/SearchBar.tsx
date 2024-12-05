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

export const SearchBar = ({
  searchQuery,
  setSearchQuery,
  matchedCars,
  open,
  setOpen,
  onOpenFilters,
}: SearchBarProps) => {
  return (
    <div className="flex gap-2 mb-4">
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
        <PopoverContent className="w-[calc(100vw-2rem)] sm:w-[600px] p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Search cars or locations..."
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
            <CommandList>
              <CommandEmpty>No cars found.</CommandEmpty>
              <CommandGroup heading="Available Cars">
                {matchedCars.map((car) => (
                  <CommandItem
                    key={car.id}
                    value={car.name}
                    onSelect={(value) => {
                      setSearchQuery(value);
                      setOpen(false);
                    }}
                  >
                    <Search className="mr-2 h-4 w-4" />
                    {car.name} - {car.location} ({car.credits} credits)
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <Button 
        variant="outline" 
        className="flex items-center gap-2 h-[50px] px-6" 
        onClick={onOpenFilters}
      >
        <Filter className="h-4 w-4" />
        Filters
      </Button>
    </div>
  );
};