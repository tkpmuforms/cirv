import { Button } from "@/components/ui/button";

interface CardActionsProps {
  isOwner: boolean;
  onViewDetails: () => void;
  onBooking: () => void;
}

export const CardActions = ({ isOwner, onViewDetails, onBooking }: CardActionsProps) => {
  return (
    <div className="flex gap-2">
      <Button 
        onClick={onViewDetails}
        variant="outline"
        className="flex-1 rounded-full"
      >
        View Details
      </Button>
      {!isOwner && (
        <Button 
          onClick={onBooking}
          className="flex-1 bg-primary-accent text-primary hover:bg-primary-accent/90 transform hover:scale-105 transition-all duration-300 rounded-full px-6 py-2 font-medium shadow-md hover:shadow-lg"
        >
          Book Now
        </Button>
      )}
    </div>
  );
};