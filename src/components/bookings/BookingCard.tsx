import React from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Eye, Edit, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

interface Car {
  name: string;
  make: string;
  model: string;
  year: number;
  city: string;
  state: string;
  profile_id: string;
}

interface Booking {
  id: string;
  start_date: string;
  end_date: string;
  status: string;
  created_at: string;
  cars: Car;
}

interface BookingCardProps {
  booking: Booking;
}

export const BookingCard = ({ booking }: BookingCardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isUpdating, setIsUpdating] = React.useState(false);
  const queryClient = useQueryClient();

  if (!booking.cars) {
    return null;
  }

  const isCarOwner = user?.id === booking.cars.profile_id;

  const handleBookingUpdate = async (newStatus: 'confirmed' | 'rejected') => {
    try {
      setIsUpdating(true);
      const { error } = await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', booking.id);

      if (error) throw error;

      toast.success(`Booking ${newStatus} successfully`);
      
      // Invalidate and refetch bookings queries
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["hosted-bookings"] });
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error('Failed to update booking status');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="text-lg">
          {booking.cars.year} {booking.cars.make} {booking.cars.model}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-sm text-gray-600">
            {booking.cars.city}, {booking.cars.state}
          </p>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4" />
            Trip dates: {new Date(booking.start_date).toLocaleDateString()} - {new Date(booking.end_date).toLocaleDateString()}
          </div>
          <p className="text-sm font-medium">
            Status: <span className="capitalize">{booking.status}</span>
          </p>
          <p className="text-sm text-gray-600">
            <Calendar className="h-4 w-4 inline-block mr-2" />
            Reserved on: {format(new Date(booking.created_at), 'MMM dd, yyyy')}
          </p>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button 
          variant="outline" 
          size="sm"
          className="flex items-center gap-2"
          onClick={() => navigate(`/bookings/${booking.id}`)}
        >
          <Eye className="h-4 w-4" /> View Details
        </Button>
        
        {!isCarOwner && booking.status === 'pending' && (
          <Button 
            variant="outline" 
            size="sm"
            className="flex items-center gap-2"
            onClick={() => navigate(`/bookings/${booking.id}/edit`)}
          >
            <Edit className="h-4 w-4" /> Edit
          </Button>
        )}

        {isCarOwner && booking.status === 'pending' && (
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
      </CardFooter>
    </Card>
  );
};