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
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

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
  const [open, setOpen] = useState(false);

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
            </Button>
            <Command className="rounded-lg border shadow-md">
              <CommandInput
                placeholder="Search locations..."
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                <CommandGroup heading="Locations">
                  {matchedCars.map((car) => (
                    <CommandItem
                      key={car.id}
                      value={car.location}
                      onSelect={(value) => {
                        setSearchQuery(value);
                        setOpen(false);
                      }}
                    >
                      <Search className="mr-2 h-4 w-4" />
                      {car.location}
                    </CommandItem>
                  ))}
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