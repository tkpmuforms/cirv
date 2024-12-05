import { motion } from "framer-motion";
import { Card } from "./Card";
import { useEffect, useState } from "react";
import { Filter, Search } from "lucide-react";
import { Car, FilterOptions } from "@/types/car";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const FEATURED_CARS: Car[] = [
  {
    id: 1,
    name: "Tesla Model S",
    image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d",
    credits: 500,
    location: "San Francisco",
    bodyStyle: "Sedan",
    year: 2023,
    exteriorColor: "Red",
    interiorColor: "Black",
    fuelType: "Electric",
    evRange: 350,
    seats: 5,
    transmission: "Automatic",
  },
  {
    id: 2,
    name: "Porsche 911",
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158",
    credits: 750,
    location: "Los Angeles",
    bodyStyle: "Coupe",
    year: 2022,
    exteriorColor: "Silver",
    interiorColor: "Brown",
    fuelType: "Gasoline",
    seats: 4,
    transmission: "Manual",
  },
  {
    id: 3,
    name: "BMW i8",
    image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e",
    credits: 600,
    location: "New York",
    bodyStyle: "Coupe",
    year: 2021,
    exteriorColor: "Blue",
    interiorColor: "White",
    fuelType: "Hybrid",
    evRange: 30,
    seats: 4,
    transmission: "Automatic",
  },
];

const FILTER_OPTIONS: FilterOptions = {
  cities: ["San Francisco", "Los Angeles", "New York"],
  bodyStyles: ["Sedan", "Coupe", "SUV", "Convertible"],
  yearRange: { min: 2020, max: 2024 },
  exteriorColors: ["Red", "Silver", "Blue", "Black", "White"],
  interiorColors: ["Black", "Brown", "White", "Beige"],
  fuelTypes: ["Electric", "Gasoline", "Hybrid"],
  evRange: 400,
  seatsOptions: [2, 4, 5, 7, 8],
  transmissionTypes: ["Automatic", "Manual"],
};

export const FeaturedCars = () => {
  const [userCredits] = useState(600);
  const [matchedCars, setMatchedCars] = useState(FEATURED_CARS);
  const [searchQuery, setSearchQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Filter states
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedBodyStyle, setSelectedBodyStyle] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [selectedExteriorColor, setSelectedExteriorColor] = useState<string | null>(null);
  const [selectedInteriorColor, setSelectedInteriorColor] = useState<string | null>(null);
  const [selectedFuelType, setSelectedFuelType] = useState<string | null>(null);
  const [selectedEvRange, setSelectedEvRange] = useState<number>(400);
  const [selectedSeats, setSelectedSeats] = useState<string | null>(null);
  const [selectedTransmission, setSelectedTransmission] = useState<string | null>(null);

  useEffect(() => {
    const filtered = FEATURED_CARS.filter((car) => {
      const matchesSearch =
        car.credits <= userCredits &&
        (car.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          car.location.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCity = !selectedCity || car.location === selectedCity;
      const matchesBodyStyle = !selectedBodyStyle || car.bodyStyle === selectedBodyStyle;
      const matchesYear = !selectedYear || car.year === parseInt(selectedYear);
      const matchesExteriorColor = !selectedExteriorColor || car.exteriorColor === selectedExteriorColor;
      const matchesInteriorColor = !selectedInteriorColor || car.interiorColor === selectedInteriorColor;
      const matchesFuelType = !selectedFuelType || car.fuelType === selectedFuelType;
      const matchesEvRange = !car.evRange || car.evRange <= selectedEvRange;
      const matchesSeats = !selectedSeats || car.seats === parseInt(selectedSeats);
      const matchesTransmission = !selectedTransmission || car.transmission === selectedTransmission;

      return (
        matchesSearch &&
        matchesCity &&
        matchesBodyStyle &&
        matchesYear &&
        matchesExteriorColor &&
        matchesInteriorColor &&
        matchesFuelType &&
        matchesEvRange &&
        matchesSeats &&
        matchesTransmission
      );
    });
    setMatchedCars(filtered);
  }, [
    userCredits,
    searchQuery,
    selectedCity,
    selectedBodyStyle,
    selectedYear,
    selectedExteriorColor,
    selectedInteriorColor,
    selectedFuelType,
    selectedEvRange,
    selectedSeats,
    selectedTransmission,
  ]);

  const resetFilters = () => {
    setSelectedCity(null);
    setSelectedBodyStyle(null);
    setSelectedYear(null);
    setSelectedExteriorColor(null);
    setSelectedInteriorColor(null);
    setSelectedFuelType(null);
    setSelectedEvRange(400);
    setSelectedSeats(null);
    setSelectedTransmission(null);
    setIsDrawerOpen(false);
  };

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold mb-4">Featured Vehicles</h2>
          <p className="text-gray-600">
            Showing cars available with your current balance: {userCredits} credits
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto mb-12">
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
                    className="w-full pl-12 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors cursor-pointer"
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

            <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
              <DrawerTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filters
                </Button>
              </DrawerTrigger>
              <DrawerContent>
                <div className="mx-auto w-full max-w-sm">
                  <DrawerHeader>
                    <DrawerTitle>Filter Cars</DrawerTitle>
                  </DrawerHeader>
                  <div className="p-4 space-y-4">
                    <div className="space-y-2">
                      <Label>City</Label>
                      <Select value={selectedCity || "all"} onValueChange={setSelectedCity}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select city" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Cities</SelectItem>
                          {FILTER_OPTIONS.cities.map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Body Style</Label>
                      <Select value={selectedBodyStyle || "all"} onValueChange={setSelectedBodyStyle}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select body style" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Styles</SelectItem>
                          {FILTER_OPTIONS.bodyStyles.map((style) => (
                            <SelectItem key={style} value={style}>
                              {style}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Year</Label>
                      <Select value={selectedYear || "all"} onValueChange={setSelectedYear}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select year" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Years</SelectItem>
                          {Array.from(
                            { length: FILTER_OPTIONS.yearRange.max - FILTER_OPTIONS.yearRange.min + 1 },
                            (_, i) => FILTER_OPTIONS.yearRange.min + i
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
                      <Select value={selectedExteriorColor || "all"} onValueChange={setSelectedExteriorColor}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select exterior color" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Colors</SelectItem>
                          {FILTER_OPTIONS.exteriorColors.map((color) => (
                            <SelectItem key={color} value={color}>
                              {color}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Interior Color</Label>
                      <Select value={selectedInteriorColor || "all"} onValueChange={setSelectedInteriorColor}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select interior color" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Colors</SelectItem>
                          {FILTER_OPTIONS.interiorColors.map((color) => (
                            <SelectItem key={color} value={color}>
                              {color}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Fuel Type</Label>
                      <Select value={selectedFuelType || "all"} onValueChange={setSelectedFuelType}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select fuel type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          {FILTER_OPTIONS.fuelTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>EV Range (up to {selectedEvRange} miles)</Label>
                      <Slider
                        value={[selectedEvRange]}
                        onValueChange={(value) => setSelectedEvRange(value[0])}
                        max={FILTER_OPTIONS.evRange}
                        step={10}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Number of Seats</Label>
                      <Select value={selectedSeats || "all"} onValueChange={setSelectedSeats}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select seats" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Any</SelectItem>
                          {FILTER_OPTIONS.seatsOptions.map((seats) => (
                            <SelectItem key={seats} value={seats.toString()}>
                              {seats}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Transmission</Label>
                      <Select value={selectedTransmission || "all"} onValueChange={setSelectedTransmission}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select transmission" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          {FILTER_OPTIONS.transmissionTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DrawerFooter>
                    <Button onClick={resetFilters}>Reset Filters</Button>
                    <DrawerClose asChild>
                      <Button variant="outline">Close</Button>
                    </DrawerClose>
                  </DrawerFooter>
                </div>
              </DrawerContent>
            </Drawer>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {matchedCars.map((car, index) => (
            <Card key={car.id} car={car} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};