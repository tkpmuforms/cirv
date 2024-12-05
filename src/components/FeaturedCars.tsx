import { motion } from "framer-motion";
import { Card } from "./Card";
import { useEffect, useState } from "react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Search, CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

const FEATURED_CARS = [
  {
    id: 1,
    name: "Tesla Model S",
    image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d",
    credits: 500,
    location: "San Francisco",
  },
  {
    id: 2,
    name: "Porsche 911",
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158",
    credits: 750,
    location: "Los Angeles",
  },
  {
    id: 3,
    name: "BMW i8",
    image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e",
    credits: 600,
    location: "New York",
  },
];

export const FeaturedCars = () => {
  const [userCredits] = useState(600);
  const [matchedCars, setMatchedCars] = useState(FEATURED_CARS);
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<"search" | "dates">("search");

  useEffect(() => {
    const filtered = FEATURED_CARS.filter(
      (car) =>
        car.credits <= userCredits &&
        (car.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          car.location.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    setMatchedCars(filtered);
  }, [userCredits, searchQuery]);

  return (
    <section className="py-20 bg-primary-light">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="section-title">Featured Vehicles</h2>
          <p className="section-subtitle">
            Showing cars available with your current balance: {userCredits} credits
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto mt-8 mb-12">
          <CommandDialog open={open} onOpenChange={setOpen}>
            <Button 
              variant="outline" 
              onClick={() => setOpen(true)}
              className="w-full h-14 justify-between px-4 text-left font-normal border-2"
            >
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                <span className="text-muted-foreground">
                  {searchQuery || "Where are you going?"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {startDate && endDate ? (
                  <span>{format(startDate, "MMM d")} - {format(endDate, "MMM d")}</span>
                ) : (
                  <span>Add dates</span>
                )}
              </div>
            </Button>
            <Command className="rounded-lg border shadow-md">
              <CommandInput
                placeholder={activeSection === "search" ? "Search locations..." : "Select dates"}
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                {activeSection === "search" ? (
                  <CommandGroup heading="Locations">
                    {matchedCars.map((car) => (
                      <CommandItem
                        key={car.id}
                        value={car.location}
                        onSelect={() => {
                          setSearchQuery(car.location);
                          setActiveSection("dates");
                        }}
                      >
                        <Search className="mr-2 h-4 w-4" />
                        {car.location}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ) : (
                  <CommandGroup heading="Select dates">
                    <div className="p-4">
                      <div className="flex gap-4">
                        <div>
                          <p className="text-sm font-medium mb-2">Start date</p>
                          <Calendar
                            mode="single"
                            selected={startDate}
                            onSelect={setStartDate}
                            disabled={(date) => date < new Date()}
                            className="rounded-md border"
                          />
                        </div>
                        <div>
                          <p className="text-sm font-medium mb-2">End date</p>
                          <Calendar
                            mode="single"
                            selected={endDate}
                            onSelect={(date) => {
                              setEndDate(date);
                              if (date) setOpen(false);
                            }}
                            disabled={(date) => date < (startDate || new Date())}
                            className="rounded-md border"
                          />
                        </div>
                      </div>
                    </div>
                  </CommandGroup>
                )}
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    onSelect={() => setActiveSection(activeSection === "search" ? "dates" : "search")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {activeSection === "search" ? "Select dates" : "Change location"}
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </CommandDialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
          {matchedCars.map((car, index) => (
            <Card key={car.id} car={car} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};