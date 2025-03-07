
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { sendBookingDecisionEmail } from "@/utils/sendBookingDecisionEmail";
import { refreshCreditBalance } from "@/hooks/creditBalance";

interface BookingActionsProps {
  bookingId: string;
  status: string;
  isCarOwner: boolean;
}

export const BookingActions = ({ bookingId, status, isCarOwner }: BookingActionsProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();

  const refreshData = async (userIds: string[] = []) => {
    console.log('Refreshing data for users:', userIds);
    
    // Invalidate booking queries to refresh UI
    await queryClient.invalidateQueries({ queryKey: ['bookings'] });
    await queryClient.invalidateQueries({ queryKey: ['hosted-bookings'] });
    await queryClient.invalidateQueries({ queryKey: ['cars'] });
    
    // Specifically invalidate the credit balance queries for all involved users
    for (const id of userIds) {
      if (id) {
        console.log('Invalidating credit balance for user:', id);
        await refreshCreditBalance(id);
        await queryClient.invalidateQueries({ queryKey: ['profile', id] });
        await queryClient.invalidateQueries({ queryKey: ['navbar-profile', id] });
      }
    }
  };

  const getBooking = async (bookingId: string) => {
    console.log('Getting booking details for:', bookingId);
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
      status,

      cars (
        make,
        model,
        year,
        profile_id,
        profiles (
          id,
          display_name
        )
      ),
      profiles!bookings_profile_id_fkey (
        id,
        display_name
      )
    `)
    .eq('id', bookingId)
    .single() as any;
  
    if (bookingError) {
      console.error('Error fetching booking:', bookingError);
      throw bookingError;
    }
    
    console.log('Booking details fetched:', booking);
    
    try {
      const { data: renterEmail } = await supabase.functions.invoke('get-user-by-id', {
        body: { userId: booking.profile_id }
      });
    
      booking.email = renterEmail.email;
    } catch (error) {
      console.error('Error fetching renter email:', error);
      booking.email = 'unknown@example.com';
    }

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
      renterId: booking.profile_id,
      status: booking.status
    };
  };

  const handleConfirm = async () => {
    try {
      setIsLoading(true);

      const booking = await getBooking(bookingId) as any;
      
      // Check if already confirmed
      if (booking.status === 'confirmed') {
        toast.info("This booking is already confirmed");
        return;
      }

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

      if (overlapError) {
        console.error('Error checking overlapping bookings:', overlapError);
        throw overlapError;
      }

      if (overlappingBookings && overlappingBookings.length > 0) {
        toast.error("Cannot confirm booking: Time slot is no longer available");
        return;
      }

      console.log('Confirming booking:', bookingId);
      console.log('Renter ID:', booking.renterId);
      console.log('Car Owner ID:', booking.carOwnerId);
      console.log('Total Credits:', booking.totalCredits);

      // Get the initial credit balances
      const { data: initialBalances, error: balanceError } = await supabase
        .from('profiles')
        .select('id, credit_balance')
        .in('id', [booking.renterId, booking.carOwnerId]);
        
      if (balanceError) {
        console.error('Error fetching initial balances:', balanceError);
      } else {
        console.log('Initial credit balances:', initialBalances);
      }

      // Update booking status
      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: 'confirmed' })
        .eq('id', bookingId);

      if (updateError) {
        console.error('Error updating booking status:', updateError);
        throw updateError;
      }
      
      console.log('Booking status updated to confirmed');
      
      // Manual balance updates if the trigger didn't work
      setTimeout(async () => {
        // Get updated balances
        const { data: updatedBalances, error: updatedBalanceError } = await supabase
          .from('profiles')
          .select('id, credit_balance')
          .in('id', [booking.renterId, booking.carOwnerId]);
          
        if (updatedBalanceError) {
          console.error('Error fetching updated balances:', updatedBalanceError);
        } else {
          console.log('Updated credit balances after confirmation:', updatedBalances);
          
          // If balances didn't change, try a manual update
          const initialRenterBalance = initialBalances?.find(b => b.id === booking.renterId)?.credit_balance;
          const updatedRenterBalance = updatedBalances?.find(b => b.id === booking.renterId)?.credit_balance;
          
          if (initialRenterBalance === updatedRenterBalance) {
            console.log('Balance didn\'t update automatically, trying manual update');
            
            // Manual deduction from renter
            const { error: renterError } = await supabase
              .from('profiles')
              .update({ credit_balance: initialRenterBalance - booking.totalCredits })
              .eq('id', booking.renterId);
              
            if (renterError) {
              console.error('Error updating renter balance manually:', renterError);
            }
            
            // Manual addition to car owner
            const initialOwnerBalance = initialBalances?.find(b => b.id === booking.carOwnerId)?.credit_balance;
            const { error: ownerError } = await supabase
              .from('profiles')
              .update({ credit_balance: initialOwnerBalance + booking.totalCredits })
              .eq('id', booking.carOwnerId);
              
            if (ownerError) {
              console.error('Error updating owner balance manually:', ownerError);
            }
          }
        }
        
        // Send confirmation email to the renter
        await refreshData([booking.renterId, booking.carOwnerId]);
        await sendBookingDecisionEmail(booking, 'booking_decision', 'confirmed');
        
        toast.success("Booking confirmed successfully");
        
        // Force another refresh after a delay to ensure the UI shows the updated balances
        setTimeout(() => {
          refreshData([booking.renterId, booking.carOwnerId]);
        }, 2000);
      }, 1000);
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
      const booking = await getBooking(bookingId) as any;
      
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', bookingId);

      if (error) throw error;

      await refreshData([booking.renterId, booking.carOwnerId]);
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
      const booking = await getBooking(bookingId) as any;

      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: 'rejected' })
        .eq('id', bookingId);

      if (updateError) throw updateError;
      
      // Send rejection email to the renter
      await sendBookingDecisionEmail(booking, 'booking_decision', 'rejected');

      await refreshData([booking.renterId, booking.carOwnerId]);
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
