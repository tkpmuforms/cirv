import React from "react";
import { Button } from "@/components/ui/button";
import { Eye, Edit, CheckCircle, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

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
      
      // First check if the booking still exists and is in pending status
      const { data: booking, error: fetchError } = await supabase
        .from('bookings')
        .select('status')
        .eq('id', bookingId)
        .single();

      if (fetchError) {
        console.error('Error fetching booking:', fetchError);
        throw new Error('Could not verify booking status');
      }

      if (!booking) {
        throw new Error('Booking not found');
      }

      if (booking.status !== 'pending') {
        throw new Error('Booking is no longer pending');
      }

      const { error: updateError } = await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', bookingId);

      if (updateError) {
        console.error('Error updating booking:', updateError);
        throw updateError;
      }

      toast.success(`Booking ${newStatus} successfully`);
      
      // Invalidate and refetch queries
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["hosted-bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["profile"] })
      ]);
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update booking status');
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
            <CheckCircle className="h-4 w-4" /> 
            {isUpdating ? 'Processing...' : 'Approve'}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className="flex items-center gap-2 text-red-600 hover:text-red-700"
            onClick={() => handleBookingUpdate('rejected')}
            disabled={isUpdating}
          >
            <XCircle className="h-4 w-4" /> 
            {isUpdating ? 'Processing...' : 'Reject'}
          </Button>
        </>
      )}
    </>
  );
};