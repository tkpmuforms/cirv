import { Card } from "./Card";
import { Car } from "@/types/car";

interface CarGridProps {
  cars: Car[];
}

export const CarGrid = ({ cars }: CarGridProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 px-4 md:px-6 max-w-[2000px] mx-auto w-full">
      {cars.map((car, index) => (
        <Card key={car.id} car={car} index={index} />
      ))}
    </div>
  );
};