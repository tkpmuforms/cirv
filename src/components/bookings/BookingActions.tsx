import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { sendBookingDecisionEmail } from "@/utils/sendBookingDecisionEmail";
import { useAuth } from "@/contexts/AuthContext";

interface BookingActionsProps {
  bookingId: string;
  status: string;
  isCarOwner: boolean;
}

export const BookingActions = ({ bookingId, status, isCarOwner }: BookingActionsProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const refreshData = async (userIds: string[] = []) => {
    console.log("Refreshing data for users:", userIds);
    
    // Invalidate booking queries to refresh UI
    await queryClient.invalidateQueries({ queryKey: ['bookings'] });
    await queryClient.invalidateQueries({ queryKey: ['hosted-bookings'] });
    await queryClient.invalidateQueries({ queryKey: ['cars'] });
    
    // Specifically invalidate the credit balance queries for all involved users
    userIds.forEach(id => {
      if (id) {
        console.log(`Invalidating queries for user ${id}`);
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

  const updateRenterCredits = async (renterId: string, amount: number) => {
    console.log(`Directly updating renter credits: Deducting ${amount} from ${renterId}`);
    
    try {
      // First get the current balance
      const { data: renterProfile, error: fetchError } = await supabase
        .from('profiles')
        .select('credit_balance')
        .eq('id', renterId)
        .single();
      
      if (fetchError) {
        console.error('Failed to fetch renter balance:', fetchError);
        throw fetchError;
      }
      
      const currentBalance = renterProfile.credit_balance || 0;
      const newBalance = currentBalance - amount;
      
      // Then update with the new balance
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ credit_balance: newBalance })
        .eq('id', renterId);
      
      if (updateError) {
        console.error('Failed to update renter balance:', updateError);
        throw updateError;
      }
      
      console.log(`Renter credit deduction completed: ${currentBalance} -> ${newBalance}`);
      return true;
    } catch (error) {
      console.error('Error in renter credit update:', error);
      return false;
    }
  };

  const handleConfirm = async () => {
    try {
      setIsLoading(true);

      const booking = await getBooking(bookingId) as any;
      console.log("Confirming booking:", booking);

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

      // First directly update the renter's credits
      console.log(`Deducting ${booking.totalCredits} credits from renter ${booking.renterId}`);
      const renterUpdateSuccess = await updateRenterCredits(booking.renterId, booking.totalCredits);
      
      if (!renterUpdateSuccess) {
        toast.error("Failed to update renter's credit balance");
        return;
      }

      // Then update booking status - this will trigger the database function to update owner's credits
      console.log(`Updating booking ${bookingId} status to confirmed`);
      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: 'confirmed' })
        .eq('id', bookingId);

      if (updateError) throw updateError;
      
      // Immediate manual refresh of balances
      await refreshData([booking.renterId, booking.carOwnerId]);
      
      // As a fallback, also try to manually update credits if needed
      setTimeout(async () => {
        // Check if balances were updated by the trigger
        const { data: renterProfile } = await supabase
          .from('profiles')
          .select('credit_balance')
          .eq('id', booking.renterId)
          .single();
          
        const { data: ownerProfile } = await supabase
          .from('profiles')
          .select('credit_balance')
          .eq('id', booking.carOwnerId)
          .single();
          
        console.log("Profiles after confirmation:", { renter: renterProfile, owner: ownerProfile });
        
        // Force another refresh to ensure UI is up to date
        await refreshData([booking.renterId, booking.carOwnerId]);
      }, 1000);
      
      // Send confirmation email to the renter
      await sendBookingDecisionEmail(booking, 'booking_decision', 'confirmed');
      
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
