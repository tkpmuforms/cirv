import { Button } from "@/components/ui/button";

interface CarActionsProps {
  car: {
    id: number;
  };
  isOwner: boolean;
  onBooking: () => void;
}

export const CarActions = ({ isOwner, onBooking }: CarActionsProps) => {
  return (
    <div className="pt-4">
      {!isOwner && (
        <Button 
          onClick={onBooking}
          className="w-full bg-primary-accent text-primary hover:bg-primary-accent/90 transform hover:scale-105 transition-all duration-300 rounded-full px-6 py-2 font-medium shadow-md hover:shadow-lg"
        >
          Book Now
        </Button>
      )}
    </div>
  );
};