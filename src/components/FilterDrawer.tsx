import { Button } from "./ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "./ui/drawer";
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
          <div className="p-4 space-y-4">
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