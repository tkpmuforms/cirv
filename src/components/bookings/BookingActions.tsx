
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { sendBookingDecisionEmail } from "@/utils/sendBookingDecisionEmail";

interface BookingActionsProps {
  bookingId: string;
  status: string;
  isCarOwner: boolean;
}

export const BookingActions = ({ bookingId, status, isCarOwner }: BookingActionsProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();

  const refreshData = async (userIds: string[] = []) => {
    // Invalidate booking queries to refresh UI
    await queryClient.invalidateQueries({ queryKey: ['bookings'] });
    await queryClient.invalidateQueries({ queryKey: ['hosted-bookings'] });
    await queryClient.invalidateQueries({ queryKey: ['cars'] });
    
    // Specifically invalidate the credit balance queries for all involved users
    userIds.forEach(id => {
      if (id) {
        queryClient.invalidateQueries({ queryKey: ['credit-balance', id] });
        queryClient.invalidateQueries({ queryKey: ['profile', id] });
        queryClient.invalidateQueries({ queryKey: ['navbar-profile', id] });
      }
    });
  };

  const getBooking = async (bookingId: string) => {
    // Get booking details first with proper joins
    const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .select(`
      id,
      car_id,
      end_date,
      start_date,
      insurance_option,
      profile_id,
      created_at,
      total_credits,

      cars (
        make,
        model,
        year,
        profile_id,
        profiles (
          display_name
        )
      ),
      profiles!bookings_profile_id_fkey (
        display_name
      )
    `)
    .eq('id', bookingId)
    .single() as any;
  
    if (bookingError) throw bookingError;
    const { data: renterEmail } = await supabase.functions.invoke('get-user-by-id', {
      body: { userId: booking.profile_id }
    });
  
    booking.email = renterEmail.email;

    return { 
      id: booking.id, 
      carId: booking.car_id,
      make: booking.cars.make, 
      model: booking.cars.model, 
      year: booking.cars.year, 
      startDate: booking.start_date, 
      endDate: booking.end_date, 
      insuranceOption: booking.insurance_option, 
      senderName: booking.profiles.display_name, 
      recipientName: booking.cars.profiles.display_name, 
      recipient: booking.email,
      totalCredits: booking.total_credits,
      carOwnerId: booking.cars.profile_id,
      renterId: booking.profile_id
    };
  };

  const updateRenterCredits = async (bookingId: string) => {
    try {
      console.log('Calling update-renter-credits function for booking:', bookingId);
      const { data, error } = await supabase.functions.invoke('update-renter-credits', {
        body: { bookingId }
      });

      if (error) {
        console.error('Error updating renter credits:', error);
        throw error;
      }

      console.log('Renter credits update response:', data);
      return data;
    } catch (error) {
      console.error('Failed to update renter credits:', error);
      throw error;
    }
  };

  const handleConfirm = async () => {
    try {
      setIsLoading(true);

      const booking = await getBooking(bookingId) as any;

      // Check for overlapping confirmed bookings
      const { data: overlappingBookings, error: overlapError } = await supabase
        .from('bookings')
        .select(`
          *,
          cars (
            profiles (
              id
            )
          )
        `)
        .eq('car_id', booking.carId)
        .eq('status', 'confirmed')
        .neq('id', bookingId)
        .filter('start_date', 'lte', booking.endDate)
        .filter('end_date', 'gte', booking.startDate);

      if (overlapError) throw overlapError;

      if (overlappingBookings && overlappingBookings.length > 0) {
        toast.error("Cannot confirm booking: Time slot is no longer available");
        return;
      }

      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: booking.insuranceOption === "own" ? 'confirming-insurance' : 'confirmed' })
        .eq('id', bookingId);

      if (updateError) throw updateError;
      
      if (booking.insuranceOption !== "own") {
        // Update renter's credit balance via edge function
        try {
          await updateRenterCredits(bookingId);
        } catch (error) {
          console.error('Failed to update renter credits:', error);
          toast.error("Warning: Failed to update renter credits");
          // We continue with the confirmation even if credits update fails
          // The admin will need to manually fix this
        }
        
        // Send confirmation email to the renter
        await refreshData([booking.renterId, booking.carOwnerId]);
        await sendBookingDecisionEmail(booking, 'booking_decision', 'confirmed');
        
        toast.success("Booking confirmed successfully");
        
        // Force a refresh of the profiles data
        setTimeout(() => {
          queryClient.invalidateQueries({ queryKey: ['credit-balance'] });
          queryClient.invalidateQueries({ queryKey: ['profile'] });
        }, 1000);

        return;
      }

      await sendBookingDecisionEmail(booking, 'booking_decision', 'confirming-insurance');
      toast.success("Booking approved but pending insurance verification. We will not share the location of the car unless the insurance is verified by the renter!");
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

      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: 'rejected' })
        .eq('id', bookingId);

      if (updateError) throw updateError;
      
      const booking = await getBooking(bookingId);

      // Send rejection email to the renter
      await sendBookingDecisionEmail(booking, 'booking_decision', 'rejected');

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
