import { Car } from "@/types/car";
import { luxuryCars } from "./cars/luxury";
import { premiumCars } from "./cars/premium";
import { exoticCars } from "./cars/exotic";

export const FEATURED_CARS: Car[] = [
  ...luxuryCars,
  ...premiumCars,
  ...exoticCars,
];

export const FILTER_OPTIONS = {
  cities: ["San Francisco", "Los Angeles", "New York", "Miami", "Chicago", "Las Vegas"],
  bodyStyles: ["Sedan", "Coupe", "SUV", "Convertible"],
  yearRange: { min: 2020, max: 2024 },
  exteriorColors: ["Red", "Silver", "Blue", "Black", "White", "Orange", "Yellow", "Gray"],
  interiorColors: ["Black", "Brown", "White", "Beige", "Cream"],
  fuelTypes: ["Electric", "Gasoline", "Hybrid"],
  evRange: 400,
  seatsOptions: [2, 4, 5, 7, 8],
  transmissionTypes: ["Automatic", "Manual"],
};