import { Button } from "./ui/button";
import { Toggle } from "./ui/toggle";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "./ui/drawer";
import { ScrollArea } from "./ui/scroll-area";
import { FilterProps } from "@/types/filters";
import { BasicFilters } from "./filters/BasicFilters";
import { ColorFilters } from "./filters/ColorFilters";
import { SpecificationFilters } from "./filters/SpecificationFilters";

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
          <ScrollArea className="h-[70vh] px-4">
            <div className="space-y-4">
              <Toggle
                pressed={filters.showAffordableOnly}
                onPressedChange={(value) => onFilterChange("showAffordableOnly", value)}
                className="w-full h-[50px] px-4 mb-4"
              >
                Show affordable only
              </Toggle>
              <BasicFilters
                filters={filters}
                filterOptions={filterOptions}
                onFilterChange={onFilterChange}
              />
              <ColorFilters
                filters={filters}
                filterOptions={filterOptions}
                onFilterChange={onFilterChange}
              />
              <SpecificationFilters
                filters={filters}
                filterOptions={filterOptions}
                onFilterChange={onFilterChange}
              />
            </div>
          </ScrollArea>
          <DrawerFooter>
            <Button onClick={onReset} variant="default" className="w-full">Reset Filters</Button>
            <DrawerClose asChild>
              <Button variant="outline" className="w-full">Close</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
};