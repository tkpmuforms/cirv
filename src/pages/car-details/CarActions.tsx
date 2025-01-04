import { Button } from "@/components/ui/button";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface CarActionsProps {
  car: {
    id: number;
  };
  isOwner: boolean;
  onBooking: () => void;
  hasNoAvailability: boolean;
}

export const CarActions = ({ car, isOwner, onBooking, hasNoAvailability }: CarActionsProps) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleBooking = async () => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    try {
      // Check for existing pending bookings for this car by the current user
      const { data: existingBookings } = await supabase
        .from('bookings')
        .select('id')
        .eq('car_id', car.id)
        .eq('status', 'pending');

      if (existingBookings && existingBookings.length > 0) {
        toast.error("You already have a pending booking for this car");
        return;
      }

      // If no existing booking, proceed with the booking process
      onBooking();
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
      console.error("Booking error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="pt-4">
      {!isOwner && !hasNoAvailability && (
        <Button 
          onClick={handleBooking}
          className="w-full bg-primary-accent text-primary hover:bg-primary-accent/90 transform hover:scale-105 transition-all duration-300 rounded-full px-6 py-2 font-medium shadow-md hover:shadow-lg"
          disabled={isProcessing}
        >
          {isProcessing ? "Processing..." : "Book Now"}
        </Button>
      )}
    </div>
  );
};