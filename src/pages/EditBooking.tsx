import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const EditBooking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isCancelling, setIsCancelling] = React.useState(false);
  const queryClient = useQueryClient();

  const { data: booking, isLoading } = useQuery({
    queryKey: ["booking", id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          cars (
            name,
            make,
            model,
            year,
            city,
            state
          )
        `)
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!user
  });

  const handleCancel = async () => {
    try {
      if (!booking || !user) return;

      // Validate that this is the user's booking and it's pending
      if (booking.profile_id !== user.id) {
        toast.error("You can only cancel your own bookings");
        return;
      }

      if (booking.status !== "pending") {
        toast.error("Only pending bookings can be cancelled");
        return;
      }

      setIsCancelling(true);
      
      const { error } = await supabase
        .from("bookings")
        .update({ 
          status: "cancelled",
        })
        .eq("id", id);

      if (error) {
        console.error("Cancellation error:", error);
        throw error;
      }

      // Invalidate relevant queries to refresh the data
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["booking", id] }),
        queryClient.invalidateQueries({ queryKey: ["hosted-bookings"] })
      ]);

      toast.success("Booking cancelled successfully");
      navigate("/bookings");
    } catch (error) {
      console.error("Error cancelling booking:", error);
      toast.error("Failed to cancel booking. Please try again.");
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p>Booking not found</p>
          <Button
            variant="ghost"
            className="mt-4"
            onClick={() => navigate("/bookings")}
          >
            Return to Bookings
          </Button>
        </div>
      </div>
    );
  }

  if (booking.status !== "pending") {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p>This booking cannot be edited as it is no longer pending.</p>
          <Button
            variant="ghost"
            className="mt-4"
            onClick={() => navigate("/bookings")}
          >
            Return to Bookings
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="h-4 w-4 mr-2" /> Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Edit Booking</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">
                {booking.cars.year} {booking.cars.make} {booking.cars.model}
              </h3>
              <p className="text-sm text-gray-600">
                {booking.cars.city}, {booking.cars.state}
              </p>
            </div>

            <div className="space-y-4">
              <Button 
                variant="destructive"
                onClick={handleCancel}
                disabled={isCancelling}
              >
                {isCancelling ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  'Cancel Booking'
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditBooking;