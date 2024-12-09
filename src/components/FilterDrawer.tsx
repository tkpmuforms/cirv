import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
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
import { useIsMobile } from "@/hooks/use-mobile";

export const FilterDrawer = ({
  filters,
  filterOptions,
  onFilterChange,
  onReset,
  isDrawerOpen,
  setIsDrawerOpen,
}: FilterProps) => {
  const isMobile = useIsMobile();
  
  const handleApply = () => {
    setIsDrawerOpen(false);
  };

  return (
    <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
      <DrawerContent className={isMobile ? "w-full" : "w-[30%] right-0"}>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle className="text-lg font-semibold">Filter Cars</DrawerTitle>
          </DrawerHeader>
          <ScrollArea className="h-[calc(100vh-12rem)] px-4">
            <div className="space-y-4 pb-6">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="affordableOnly"
                  checked={filters.showAffordableOnly}
                  onCheckedChange={(checked) => 
                    onFilterChange("showAffordableOnly", checked === true)
                  }
                />
                <label
                  htmlFor="affordableOnly"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Show affordable cars only
                </label>
              </div>
              <BasicFilters
                filters={filters}
                filterOptions={filterOptions}
                onFilterChange={onFilterChange}
                onReset={onReset}
                isDrawerOpen={isDrawerOpen}
                setIsDrawerOpen={setIsDrawerOpen}
              />
              <ColorFilters
                filters={filters}
                filterOptions={filterOptions}
                onFilterChange={onFilterChange}
                onReset={onReset}
                isDrawerOpen={isDrawerOpen}
                setIsDrawerOpen={setIsDrawerOpen}
              />
              <SpecificationFilters
                filters={filters}
                filterOptions={filterOptions}
                onFilterChange={onFilterChange}
                onReset={onReset}
                isDrawerOpen={isDrawerOpen}
                setIsDrawerOpen={setIsDrawerOpen}
              />
            </div>
          </ScrollArea>
          <DrawerFooter>
            <Button onClick={handleApply} variant="default" className="w-full">Apply Filters</Button>
            <Button onClick={onReset} variant="outline" className="w-full">Reset Filters</Button>
            <DrawerClose asChild>
              <Button variant="outline" className="w-full">Close</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
};