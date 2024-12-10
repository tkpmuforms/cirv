import { format } from "date-fns";

interface CarAvailabilityProps {
  car: {
    availableFrom?: string;
    availableTo?: string;
    credits: number;
  };
}

export const CarAvailability = ({ car }: CarAvailabilityProps) => {
  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return format(new Date(dateString), "MMM d, yyyy");
  };

  return (
    <div>
      <h3 className="font-semibold mb-2">Availability</h3>
      <p>From: {formatDate(car.availableFrom)}</p>
      <p>To: {formatDate(car.availableTo)}</p>
      <div className="mt-4 text-right">
        <span className="text-2xl font-bold text-primary-accent">
          {car.credits} credits/day
        </span>
      </div>
    </div>
  );
};