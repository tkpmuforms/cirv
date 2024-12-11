import { Check, EyeOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Car } from "@/types/car";

interface CarHeaderProps {
  car: Car;
  isOwner?: boolean;
}

export const CarHeader = ({ car, isOwner }: CarHeaderProps) => {
  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          {car.year} {capitalizeFirstLetter(car.make)} {capitalizeFirstLetter(car.model)}
        </h1>
        {isOwner && (
          <Badge 
            variant={car.published ? "default" : "secondary"} 
            className={`flex items-center gap-1 ${car.published ? "bg-green-500 hover:bg-green-600" : ""}`}
          >
            {car.published ? (
              <>
                <Check className="h-3 w-3" />
                <span>Published</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3 w-3" />
                <span>Unlisted</span>
              </>
            )}
          </Badge>
        )}
      </div>
      <p className="text-muted-foreground">
        {capitalizeFirstLetter(car.city)}, {car.state}
      </p>
      <p className="text-sm text-muted-foreground">
        {car.confirmedBookings || 0} completed {car.confirmedBookings === 1 ? 'trip' : 'trips'}
      </p>
    </div>
  );
};