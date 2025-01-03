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

  const refreshData = async () => {
    await queryClient.invalidateQueries({ queryKey: ['bookings'] });
    await queryClient.invalidateQueries({ queryKey: ['hosted-bookings'] });
    await queryClient.invalidateQueries({ queryKey: ['cars'] });
  };

  const sendBookingDecisionEmail = async (bookingData: any, decision: 'confirmed' | 'rejected') => {
    try {
      const { data: emailResult, error: emailError } = await supabase.functions.invoke('send-booking-email', {
        body: {
          type: 'booking_decision',
          bookingId: bookingData.id,
          recipientEmail: bookingData.profiles.email,
          carDetails: {
            make: bookingData.cars.make,
            model: bookingData.cars.model,
            year: bookingData.cars.year
          },
          dates: {
            start: bookingData.start_date,
            end: bookingData.end_date
          },
          recipientName: bookingData.profiles.display_name || 'User',
          otherPartyName: bookingData.cars.profiles.display_name || 'Car Owner',
          decision
        }
      });

      if (emailError) {
        console.error('Error sending decision email:', emailError);
      }
    } catch (error) {
      console.error('Error invoking email function:', error);
    }
  };

  const handleConfirm = async () => {
    try {
      setIsLoading(true);

      // Get booking details first with proper joins
      const { data: booking, error: bookingError } = await supabase
        .from('bookings')
        .select(`
          *,
          cars (
            make,
            model,
            year,
            profiles (
              display_name
            )
          ),
          profiles!bookings_profile_id_fkey (
            display_name,
            email,
            users:id (
              email
            )
          )
        `)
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

      // Send confirmation email to the renter
      await sendBookingDecisionEmail(booking, 'confirmed');

      await refreshData();
      toast.success("Booking confirmed successfully");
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

      await refreshData();
      toast.success("Booking cancelled successfully");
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

      // Get booking details first with proper joins
      const { data: booking, error: bookingError } = await supabase
        .from('bookings')
        .select(`
          *,
          cars (
            make,
            model,
            year,
            profiles (
              display_name
            )
          ),
          profiles (
            display_name,
            email,
            users:id (
              email
            )
          )
        `)
        .eq('id', bookingId)
        .single();

      if (bookingError) throw bookingError;

      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: 'rejected' })
        .eq('id', bookingId);

      if (updateError) throw updateError;

      // Send rejection email to the renter
      await sendBookingDecisionEmail(booking, 'rejected');

      await refreshData();
      toast.success("Booking rejected successfully");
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