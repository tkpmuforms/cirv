import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Car } from "@/types/car";

interface CitySearchProps {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  selectedCities: string[];
  setSelectedCities: (cities: string[]) => void;
  matchedCars: Car[];
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const CitySearch = ({
  searchQuery,
  setSearchQuery,
  selectedCities,
  setSelectedCities,
  matchedCars = [], // Provide default empty array
  open,
  setOpen,
}: CitySearchProps) => {
  // Safely extract and deduplicate cities
  const cities = Array.from(
    new Set(
      (matchedCars ?? [])
        .filter((car): car is Car & { city: string } => 
          Boolean(car?.city && typeof car.city === 'string')
        )
        .map(car => car.city)
    )
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between h-[50px] bg-white border-input"
        >
          {selectedCities.length > 0
            ? `${selectedCities.join(", ")}`
            : "Search by city..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command>
          <CommandInput
            placeholder="Search cities..."
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          <CommandEmpty>No cities found.</CommandEmpty>
          <CommandGroup>
            {cities.map((city) => (
              <CommandItem
                key={city}
                value={city}
                onSelect={(currentValue) => {
                  const isSelected = selectedCities.includes(currentValue);
                  let updatedCities;
                  if (isSelected) {
                    updatedCities = selectedCities.filter((city) => city !== currentValue);
                  } else {
                    updatedCities = [...selectedCities, currentValue];
                  }
                  setSelectedCities(updatedCities);
                  setSearchQuery("");
                }}
              >
                <Check
                  className={cn(
                    "mr-2 h-4 w-4",
                    selectedCities.includes(city) ? "opacity-100" : "opacity-0"
                  )}
                />
                {city}
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
};