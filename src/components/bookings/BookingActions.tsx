import React from "react";
import { Button } from "@/components/ui/button";
import { Eye, Edit, CheckCircle, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { formatInTimeZone } from "date-fns-tz";

interface BookingActionsProps {
  bookingId: string;
  status: string;
  isCarOwner: boolean;
}

export const BookingActions = ({ bookingId, status, isCarOwner }: BookingActionsProps) => {
  const navigate = useNavigate();
  const [isUpdating, setIsUpdating] = React.useState(false);
  const queryClient = useQueryClient();

  const handleBookingUpdate = async (newStatus: 'confirmed' | 'rejected') => {
    try {
      setIsUpdating(true);
      
      // First check if there are any overlapping confirmed bookings
      if (newStatus === 'confirmed') {
        const { data: booking } = await supabase
          .from('bookings')
          .select('car_id, start_date, end_date')
          .eq('id', bookingId)
          .single();

        if (booking) {
          console.log('Current booking details:', booking);
          
          // Convert the dates to UTC for comparison
          const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
          const startDate = formatInTimeZone(new Date(booking.start_date), userTimeZone, "yyyy-MM-dd'T'HH:mm:ssXXX");
          const endDate = formatInTimeZone(new Date(booking.end_date), userTimeZone, "yyyy-MM-dd'T'HH:mm:ssXXX");
          
          console.log('Converted dates for comparison:', {
            startDate,
            endDate,
            userTimeZone
          });

          const { data: overlappingBookings, error: overlappingError } = await supabase
            .from('bookings')
            .select('id, start_date, end_date')
            .eq('car_id', booking.car_id)
            .eq('status', 'confirmed')
            .neq('id', bookingId)
            .or(`start_date.lte.${endDate},end_date.gte.${startDate}`);

          console.log('Overlapping bookings query result:', {
            overlappingBookings,
            error: overlappingError
          });

          if (overlappingBookings && overlappingBookings.length > 0) {
            console.log('Found overlapping bookings:', overlappingBookings);
            toast.error('Cannot confirm booking: There is already a confirmed booking for this time period');
            return;
          }
        }
      }

      // If no overlapping bookings (or rejecting), proceed with the update
      const { error } = await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', bookingId);

      if (error) throw error;

      toast.success(`Booking ${newStatus} successfully`);
      
      // Invalidate and refetch both bookings and profile queries
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["hosted-bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["profile"] })
      ]);
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error('Failed to update booking status');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <>
      <Button 
        variant="outline" 
        size="sm"
        className="flex items-center gap-2"
        onClick={() => navigate(`/bookings/${bookingId}`)}
      >
        <Eye className="h-4 w-4" /> View Details
      </Button>
      
      {!isCarOwner && status === 'pending' && (
        <Button 
          variant="outline" 
          size="sm"
          className="flex items-center gap-2"
          onClick={() => navigate(`/bookings/${bookingId}/edit`)}
        >
          <Edit className="h-4 w-4" /> Edit
        </Button>
      )}

      {isCarOwner && status === 'pending' && (
        <>
          <Button 
            variant="outline" 
            size="sm"
            className="flex items-center gap-2 text-green-600 hover:text-green-700"
            onClick={() => handleBookingUpdate('confirmed')}
            disabled={isUpdating}
          >
            <CheckCircle className="h-4 w-4" /> Approve
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className="flex items-center gap-2 text-red-600 hover:text-red-700"
            onClick={() => handleBookingUpdate('rejected')}
            disabled={isUpdating}
          >
            <XCircle className="h-4 w-4" /> Reject
          </Button>
        </>
      )}
    </>
  );
};