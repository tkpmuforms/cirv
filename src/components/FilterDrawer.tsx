import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "./ui/drawer";
import { FilterProps } from "@/types/filters";

export const FilterDrawer = ({
  filters,
  filterOptions,
  onFilterChange,
  onReset,
  isDrawerOpen,
  setIsDrawerOpen,
}: FilterProps) => {
  return (
    <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle className="text-lg font-semibold">Filter Cars</DrawerTitle>
          </DrawerHeader>
          <div className="p-4 space-y-4">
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

            <div className="space-y-2">
              <Label>Exterior Color</Label>
              <Select 
                value={filters.selectedExteriorColor || "all"} 
                onValueChange={(value) => onFilterChange("selectedExteriorColor", value === "all" ? null : value)}
              >
                <SelectTrigger className="w-full pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
                  <SelectValue placeholder="Select exterior color" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Colors</SelectItem>
                  {filterOptions.exteriorColors.map((color) => (
                    <SelectItem key={color} value={color}>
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
                <SelectContent>
                  <SelectItem value="all">All Colors</SelectItem>
                  {filterOptions.interiorColors.map((color) => (
                    <SelectItem key={color} value={color}>
                      {color}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Fuel Type</Label>
              <Select 
                value={filters.selectedFuelType || "all"} 
                onValueChange={(value) => onFilterChange("selectedFuelType", value === "all" ? null : value)}
              >
                <SelectTrigger className="w-full pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
                  <SelectValue placeholder="Select fuel type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {filterOptions.fuelTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>EV Range (up to {filters.selectedEvRange} miles)</Label>
              <Slider
                value={[filters.selectedEvRange]}
                onValueChange={(value) => onFilterChange("selectedEvRange", value[0])}
                max={filterOptions.evRange}
                step={10}
                className="py-3"
              />
            </div>

            <div className="space-y-2">
              <Label>Number of Seats</Label>
              <Select 
                value={filters.selectedSeats || "all"} 
                onValueChange={(value) => onFilterChange("selectedSeats", value === "all" ? null : value)}
              >
                <SelectTrigger className="w-full pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
                  <SelectValue placeholder="Select seats" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any</SelectItem>
                  {filterOptions.seatsOptions.map((seats) => (
                    <SelectItem key={seats} value={seats.toString()}>
                      {seats}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Transmission</Label>
              <Select 
                value={filters.selectedTransmission || "all"} 
                onValueChange={(value) => onFilterChange("selectedTransmission", value === "all" ? null : value)}
              >
                <SelectTrigger className="w-full pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
                  <SelectValue placeholder="Select transmission" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {filterOptions.transmissionTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DrawerFooter>
            <Button onClick={onReset} className="w-full">Reset Filters</Button>
            <DrawerClose asChild>
              <Button variant="outline" className="w-full">Close</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
};