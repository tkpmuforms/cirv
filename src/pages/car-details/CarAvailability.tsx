import { format } from "date-fns";

interface CarAvailabilityProps {
  car: {
    available_from?: string;
    available_to?: string;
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
      <p>From: {formatDate(car.available_from)}</p>
      <p>To: {formatDate(car.available_to)}</p>
      <div className="mt-4 text-right">
        <span className="text-lg font-semibold text-primary">
          {car.credits} credits
        </span>
      </div>
    </div>
  );
};