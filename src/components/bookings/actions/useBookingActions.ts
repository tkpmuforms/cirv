import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";

export const useBookingActions = (bookingId: string) => {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();

  const refreshData = async () => {
    await queryClient.invalidateQueries({ queryKey: ['bookings'] });
    await queryClient.invalidateQueries({ queryKey: ['hosted-bookings'] });
    await queryClient.invalidateQueries({ queryKey: ['cars'] });
  };

  const sendBookingDecisionEmail = async (bookingData: any, decision: 'confirmed' | 'rejected') => {
    try {
      console.log('Sending booking decision email with data:', bookingData);
      
      const recipientEmail = bookingData.profiles?.users?.email;
      if (!recipientEmail) {
        console.error('No recipient email found in booking data:', bookingData);
        throw new Error('Recipient email is required');
      }

      const { error: emailError } = await supabase.functions.invoke('send-booking-email', {
        body: {
          type: 'booking_decision',
          bookingId: bookingData.id,
          recipientEmail,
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
        throw emailError;
      }
    } catch (error) {
      console.error('Error invoking email function:', error);
      throw error;
    }
  };

  const handleConfirm = async () => {
    try {
      setIsLoading(true);

      // Get booking details first with the correct join to get the user's email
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
          profiles!inner (
            display_name,
            users:id!inner (
              email
            )
          )
        `)
        .eq('id', bookingId)
        .single();

      if (bookingError) {
        console.error('Error fetching booking:', bookingError);
        throw bookingError;
      }

      if (!booking) {
        throw new Error('Booking not found');
      }

      // Check for overlapping confirmed bookings
      const { data: overlappingBookings, error: overlapError } = await supabase
        .from('bookings')
        .select('*')
        .eq('car_id', booking.car_id)
        .eq('status', 'confirmed')
        .neq('id', bookingId)
        .filter('start_date', 'lte', booking.end_date)
        .filter('end_date', 'gte', booking.start_date);

      if (overlapError) throw overlapError;

      if (overlappingBookings && overlappingBookings.length > 0) {
        toast.error("Cannot confirm booking: Time slot is no longer available");
        return;
      }

      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: 'confirmed' })
        .eq('id', bookingId);

      if (updateError) throw updateError;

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
          profiles!inner (
            display_name,
            users:id!inner (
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

  return {
    isLoading,
    handleConfirm,
    handleCancel,
    handleReject
  };
};