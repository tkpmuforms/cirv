import { Card } from "./Card";
import { Car } from "@/types/car";

interface CarGridProps {
  cars: Car[];
}

export const CarGrid = ({ cars }: CarGridProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 w-full">
      {cars.map((car, index) => (
        <Card key={car.id} car={car} index={index} />
      ))}
    </div>
  );
};