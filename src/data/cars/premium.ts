import { Car } from "@/types/car";

export const premiumCars: Car[] = [
  {
    id: 4,
    name: "2023 Mercedes-Benz S-Class",
    make: "Mercedes-Benz",
    model: "S-Class",
    image: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7",
    images: [
      "https://images.unsplash.com/photo-1649972904349-6e44c42644a7",
      "https://images.unsplash.com/photo-1649972904349-6e44c42644a7",
    ],
    credits: 800,
    city: "Miami",
    state: "FL",
    body_style: "Sedan",
    year: 2023,
    exterior_color: "Black",
    interior_color: "Beige",
    fuel_type: "Hybrid",
    ev_range: 40,
    seats: 5,
    transmission: "Automatic",
    available_from: "2024-06-01",
    available_to: "2024-12-31",
    profile_id: "demo-user-1"
  },
  {
    id: 5,
    name: "2023 Audi e-tron GT",
    make: "Audi",
    model: "e-tron GT",
    image: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
    images: [
      "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
      "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
    ],
    credits: 700,
    city: "Chicago",
    state: "IL",
    body_style: "Sedan",
    year: 2023,
    exterior_color: "Gray",
    interior_color: "Black",
    fuel_type: "Electric",
    ev_range: 300,
    seats: 5,
    transmission: "Automatic",
    available_from: "2024-04-10",
    available_to: "2024-12-31",
    profile_id: "demo-user-2"
  },
];