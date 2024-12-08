import { Button } from "@/components/ui/button";
import { Car } from "@/types/car";
import { format } from "date-fns";

interface CarBookingSectionProps {
  car: Car;
  onBookNow: () => void;
}

export const CarBookingSection = ({ car, onBookNow }: CarBookingSectionProps) => {
  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return format(new Date(dateString), "MMM d, yyyy");
  };

  return (
    <div>
      <h3 className="font-semibold mb-2">Availability</h3>
      <p>From: {formatDate(car.availableFrom)}</p>
      <p>To: {formatDate(car.availableTo)}</p>
      <div className="pt-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-bold text-primary-accent">
            {car.credits} credits/day
          </span>
        </div>
        <Button 
          onClick={onBookNow}
          className="w-full bg-primary-accent text-primary hover:bg-primary-accent/90 transform hover:scale-105 transition-all duration-300 rounded-full px-6 py-2 font-medium shadow-md hover:shadow-lg"
        >
          Book Now
        </Button>
      </div>
    </div>
  );
};