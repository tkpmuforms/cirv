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
import { Button } from "./ui/button";

export function FilterDrawer({ open, onOpenChange, filters, filterOptions, onFilterChange, onReset }: FilterProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle className="text-lg font-semibold">Filter Cars</DrawerTitle>
          </DrawerHeader>
          <ScrollArea className="h-[calc(100vh-10rem)] px-4">
            <div className="space-y-4">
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
}