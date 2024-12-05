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

        <div className="max-w-4xl mx-auto mt-8 mb-12">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <Command className="rounded-lg border shadow-md flex-1">
              <CommandInput
                placeholder="Search cars by name or location..."
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
              <CommandList>
                <CommandEmpty>No cars found.</CommandEmpty>
                <CommandGroup>
                  {matchedCars.map((car) => (
                    <CommandItem
                      key={car.id}
                      value={car.name}
                      onSelect={() => setSearchQuery(car.name)}
                    >
                      <Search className="mr-2 h-4 w-4" />
                      {car.name} - {car.location}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>

            <div className="flex gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[140px] justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "MMM d") : <span>Start</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={setStartDate}
                    initialFocus
                    disabled={(date) => date < new Date()}
                  />
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[140px] justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, "MMM d") : <span>End</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    initialFocus
                    disabled={(date) => date < (startDate || new Date())}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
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