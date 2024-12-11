import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

interface BookingActionsProps {
  bookingId: string;
  status: string;
  isCarOwner: boolean;
}

export const BookingActions = ({ bookingId, status, isCarOwner }: BookingActionsProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const handleConfirm = async () => {
    try {
      setIsLoading(true);

      // Get booking details first
      const { data: booking, error: bookingError } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', bookingId)
        .single();

      if (bookingError) throw bookingError;

      // Check for overlapping confirmed bookings
      const { data: overlappingBookings, error: overlapError } = await supabase
        .from('bookings')
        .select('*')
        .eq('car_id', booking.car_id)
        .eq('status', 'confirmed')
        .neq('id', bookingId)
        .filter('start_date', 'lte', booking.end_date)
        .filter('end_date', 'gte', booking.start_date);

      console.log('Overlapping bookings query result:', {
        overlappingBookings,
      });

      console.log('Current booking details:', booking);

      if (overlapError) throw overlapError;

      if (overlappingBookings && overlappingBookings.length > 0) {
        console.log('Found overlapping bookings:', overlappingBookings);
        toast.error("Cannot confirm booking: Time slot is no longer available");
        return;
      }

      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: 'confirmed' })
        .eq('id', bookingId);

      if (updateError) throw updateError;

      // Invalidate both bookings and cars queries to refresh the data
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
      await queryClient.invalidateQueries({ queryKey: ['cars'] });

      toast.success("Booking confirmed successfully");
      navigate('/bookings');
    } catch (error) {
      console.error('Error confirming booking:', error);
      toast.error("Failed to confirm booking");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      setIsLoading(true);
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', bookingId);

      if (error) throw error;

      // Invalidate both bookings and cars queries
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
      await queryClient.invalidateQueries({ queryKey: ['cars'] });

      toast.success("Booking cancelled successfully");
      navigate('/bookings');
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error("Failed to cancel booking");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async () => {
    try {
      setIsLoading(true);
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'rejected' })
        .eq('id', bookingId);

      if (error) throw error;

      // Invalidate both bookings and cars queries
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
      await queryClient.invalidateQueries({ queryKey: ['cars'] });

      toast.success("Booking rejected successfully");
      navigate('/bookings');
    } catch (error) {
      console.error('Error rejecting booking:', error);
      toast.error("Failed to reject booking");
    } finally {
      setIsLoading(false);
    }
  };

  if (status !== 'pending') return null;

  return (
    <div className="flex gap-2">
      {isCarOwner ? (
        <>
          <Button 
            onClick={handleConfirm}
            disabled={isLoading}
            className="bg-primary-accent text-primary hover:bg-primary-accent/90"
          >
            Confirm
          </Button>
          <Button 
            onClick={handleReject}
            disabled={isLoading}
            variant="outline"
          >
            Reject
          </Button>
        </>
      ) : (
        <Button 
          onClick={handleCancel}
          disabled={isLoading}
          variant="outline"
          className="text-destructive hover:bg-destructive/10"
        >
          Cancel Request
        </Button>
      )}
    </div>
  );
};