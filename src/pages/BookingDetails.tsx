
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, Calendar, User, Clock, Car, BadgeCheck, Paperclip } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { AttachmentsModal } from "@/components/bookings/AttachmentsModal";
import { useAuth } from "@/contexts/AuthContext";
import { formatName } from "@/utils/formatName";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);

  const { data: booking, isLoading, error } = useQuery({
    queryKey: ["booking", id],
    queryFn: async () => {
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
            state,
            profile_id,
            license_plate,
            profiles (
              id,
              display_name,
              avatar_url,
              identity_verified
            )
          )
        `)
        .eq("id", id)
        .single();

      if (error) throw error;
      if (!data) throw new Error("Booking not found");
      
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error || !booking || !booking.cars) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="flex items-center justify-center min-h-[200px]">
            <p className="text-red-500">
              {error ? "Error loading booking details" : "Booking not found"}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const showCredits = booking.status === 'pending' || ['confirmed', 'confirming-insurance'].includes(booking.status);
  const owner = booking.cars.profiles;
  const isConfirmedBooking = booking.status === 'confirmed' || booking.status === 'checked-in';
  const showAttachmentsIcon = booking.status === 'checked-in';
  
  // Format owner name with privacy in mind
  const isOwnCar = user?.id === booking.cars.profile_id;
  const ownerDisplayName = formatName(owner?.display_name, isOwnCar);

  return (
    <div className="container mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>Booking Details</span>
            <div className="flex items-center gap-3">
              {showAttachmentsIcon && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button 
                        onClick={() => setAttachmentsOpen(true)}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                      >
                        <Paperclip className="h-5 w-5 text-gray-500" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>View Attachments</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              <span className={`text-sm font-medium ${showCredits ? 'text-green-600' : 'text-black'}`}>
                {showCredits ? `${booking.total_credits} credits` : "no credits earned"}
              </span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold">
              {booking.cars.year} {booking.cars.make} {booking.cars.model}
            </h3>
            <p className="text-sm text-gray-600">
              {booking.cars.city}, {booking.cars.state}
            </p>
            {isConfirmedBooking && booking.cars.license_plate && (
              <p className="text-sm text-gray-600 mt-1">
                <span className="font-medium">License Plate:</span> {booking.cars.license_plate}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 py-2">
            <div className="relative">
              <Avatar className="h-10 w-10">
                <AvatarImage src={owner?.avatar_url} alt={ownerDisplayName} />
                <AvatarFallback>
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              {owner?.identity_verified && (
                <div className="absolute -bottom-1 -right-1">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <BadgeCheck className="h-4 w-4 text-primary-accent fill-white" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Verified User</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              )}
            </div>
            <div>
              <p className="text-sm font-medium">{ownerDisplayName}</p>
              <p className="text-xs text-gray-500">Owner</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4" />
              <span>Trip dates: {format(new Date(booking.start_date), 'MMM dd, yyyy')} - {format(new Date(booking.end_date), 'MMM dd, yyyy')}</span>
            </div>
            
            <p className="text-sm">
              Status: <span className="capitalize font-medium">{booking.status}</span>
            </p>

            <p className="text-sm text-gray-600">
              Reserved on: {format(new Date(booking.created_at), 'MMM dd, yyyy')}
            </p>
          </div>

          {booking.status === 'pending' && (
            <div className="bg-blue-50 p-4 rounded-lg space-y-3">
              <div className="flex items-center gap-2 text-blue-700">
                <Clock className="h-5 w-5" />
                <h4 className="font-medium">Booking Request Sent!</h4>
              </div>
              <p className="text-sm text-blue-600">
                We've sent your request to {ownerDisplayName}. They will review it and respond within 24 hours.
              </p>
              <p className="text-sm text-blue-600">
                Once approved, you'll receive detailed check-in instructions and the exact car location.
              </p>
            </div>
          )}

          {booking.status === 'confirmed' && (
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-green-600 font-medium">
                Your booking has been confirmed! Check your email for check-in instructions and car location details.
              </p>
            </div>
          )}

          {booking.status === 'rejected' && (
            <div className="bg-red-50 p-4 rounded-lg">
              <p className="text-sm text-red-600">
                Unfortunately, this booking request was declined. You can try booking another car or adjusting your dates.
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button 
              className="flex-1"
              onClick={() => navigate('/bookings', { state: { defaultTab: 'trips' } })}
            >
              View Your Car Requests
            </Button>
            <Button 
              variant="outline"
              className="flex-1 gap-2"
              onClick={() => navigate('/')}
            >
              <Car className="h-4 w-4" />
              Discover More Cars
            </Button>
          </div>
        </CardContent>
      </Card>

      {showAttachmentsIcon && (
        <AttachmentsModal
          open={attachmentsOpen}
          onOpenChange={setAttachmentsOpen}
          bookingId={booking.id}
        />
      )}
    </div>
  );
};

export default BookingDetails;
