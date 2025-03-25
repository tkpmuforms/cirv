
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, Calendar, User, Clock, Car, BadgeCheck, Paperclip } from "lucide-react";
import { format } from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ChatDialog } from "@/components/bookings/ChatDialog";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [chatOpen, setChatOpen] = useState(false);
  const [hasAttachments, setHasAttachments] = useState(false);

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

  // Check for attachments
  useEffect(() => {
    const checkAttachments = async () => {
      if (id) {
        try {
          const { data, error } = await supabase
            .from('booking_attachments')
            .select('id')
            .eq('booking_id', id)
            .limit(1);
            
          if (error) throw error;
          setHasAttachments(data && data.length > 0);
        } catch (error) {
          console.error("Error checking attachments:", error);
        }
      }
    };
    
    checkAttachments();
  }, [id]);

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
  
  // Get the other party's ID (for chat)
  const isCarOwner = user?.id === booking.cars.profile_id;
  const otherPartyId = isCarOwner ? booking.profile_id : booking.cars.profile_id;
  const otherPartyName = isCarOwner ? "Renter" : owner?.display_name || "Car owner";
  const otherPartyAvatar = isCarOwner ? null : owner?.avatar_url;

  return (
    <div className="container mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>Booking Details</span>
            <span className={`text-sm font-medium ${showCredits ? 'text-green-600' : 'text-black'}`}>
              {showCredits ? `${booking.total_credits} credits` : "no credits earned"}
            </span>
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
                <AvatarImage src={owner?.avatar_url} alt={owner?.display_name || 'Car owner'} />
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
            <div className="flex items-center">
              <div>
                <p className="text-sm font-medium">{owner?.display_name || 'Car owner'}</p>
                <p className="text-xs text-gray-500">Owner</p>
              </div>
              {hasAttachments && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="ml-3">
                        <Paperclip className="h-4 w-4 text-gray-500" />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>This booking has attachments</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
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
                We've sent your request to {owner?.display_name || 'the owner'}. They will review it and respond within 24 hours.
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
            {['confirmed', 'pending', 'confirming-insurance', 'checked-in'].includes(booking.status) && (
              <Button 
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => setChatOpen(true)}
              >
                Chat with {isCarOwner ? "Renter" : "Owner"}
              </Button>
            )}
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

      {booking && otherPartyId && (
        <ChatDialog
          open={chatOpen}
          onOpenChange={setChatOpen}
          bookingId={booking.id}
          otherParty={{
            id: otherPartyId,
            name: otherPartyName,
            avatar: otherPartyAvatar || '',
          }}
          title={`Chat about ${booking.cars.year} ${booking.cars.make} ${booking.cars.model}`}
          hasAttachments={hasAttachments}
        />
      )}
    </div>
  );
};

export default BookingDetails;
