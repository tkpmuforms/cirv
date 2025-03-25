import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { User, BadgeCheck, Paperclip } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { BookingDetails } from "./BookingDetails";
import { BookingActions } from "./BookingActions";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  identity_verified?: boolean;
  phone_number?: string;
}

interface Car {
  id?: string;
  name: string;
  make: string;
  model: string;
  year: number;
  city: string;
  state: string;
  profile_id: string;
  profiles: Profile;
  vin: string | null;
  address?: string;
  zipcode?: string;
  odometer?: number;
  license_plate?: string;
}

interface Booking {
  id: string;
  start_date: string;
  end_date: string;
  status: string;
  created_at: string;
  total_credits: number;
  insurance_option: 'own' | 'coverage';
  insurance_cost: number;
  total_amount: number;
  cars: Car;
  profiles: Profile;
  checked_in_at?: string;
}

interface BookingCardProps {
  booking: Booking;
  refetch: any;
}

export const BookingCard = ({ booking, refetch }: BookingCardProps) => {
  const { user } = useAuth();
  const [hasAttachments, setHasAttachments] = useState(false);

  // Check if booking has attachments
  useEffect(() => {
    const checkAttachments = async () => {
      try {
        // Look for check-in images or insurance documents
        const { data: attachments, error } = await supabase
          .from('booking_attachments')
          .select('id')
          .eq('booking_id', booking.id)
          .limit(1);
          
        if (error) throw error;
        setHasAttachments(attachments && attachments.length > 0);
      } catch (error) {
        console.error("Error checking attachments:", error);
      }
    };
    
    if (booking.id) {
      checkAttachments();
    }
  }, [booking.id]);

  if (!booking.cars) {
    return null;
  }

  const isCarOwner = user?.id === booking.cars.profile_id;
  const showCredits = booking.status === 'pending' || booking.status === 'confirmed' || booking.status === 'confirming-insurance';
  
  // For "My Rentals", show the renter's profile
  // For "My Trips", show the car owner's profile
  const profileToShow = isCarOwner ? booking.profiles : booking.cars.profiles;

  // Owner contact details for the renter to use
  const ownerContact = !isCarOwner ? {
    phone: booking.cars.profiles?.phone_number,
    displayName: booking.cars.profiles?.display_name,
    id: booking.cars.profiles?.id,
    avatar_url: booking.cars.profiles?.avatar_url
  } : {
    id: booking.profiles?.id,
    displayName: booking.profiles?.display_name,
    avatar_url: booking.profiles?.avatar_url
  } ;

  return (
    <Card className="mb-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <CardTitle className="text-lg">
                {booking.cars.year} {booking.cars.make} {booking.cars.model}
              </CardTitle>
              <div className="flex items-center gap-3 mt-2">
                <div className="relative">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={profileToShow?.avatar_url || ''} alt={profileToShow?.display_name || ''} />
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  {profileToShow?.identity_verified && (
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
                    <p className="text-sm font-medium">{profileToShow?.display_name || 'User'}</p>
                    <p className="text-xs text-gray-500">{isCarOwner ? 'Renter' : 'Owner'}</p>
                  </div>
                  {hasAttachments && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="ml-2">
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
            </div>
          </div>
          {showCredits && (
            <span className={`text-sm font-medium ${isCarOwner ? 'text-green-600' : 'text-red-600'}`}>
              {booking.total_credits} credits{isCarOwner ? ' gained' : ' used'}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <BookingDetails
          bookingId={booking.id} 
          isCarOwner={isCarOwner}
          car={{
            id: booking.cars.id,
            year: booking.cars.year,
            make: booking.cars.make,
            model: booking.cars.model,
            city: booking.cars.city,
            state: booking.cars.state,
            zipcode: booking.cars.zipcode,
            vin: booking.cars.vin || '',
            address: booking.cars.address,
            odometer: booking.cars.odometer,
            license_plate: booking.cars.license_plate,
          }}
          startDate={booking.start_date}
          endDate={booking.end_date}
          status={booking.status}
          createdAt={booking.created_at}
          insuranceOption={booking.insurance_option}
          insuranceCost={booking.insurance_cost}
          totalAmount={!isCarOwner ? booking.total_amount : undefined}
          totalCredits={booking.total_credits}
          refetch={refetch}
          ownerContact={ownerContact}
          checkedInAt={booking.checked_in_at}
          hasAttachments={hasAttachments}
        />
      </CardContent>
      <CardFooter className="flex gap-2">
        <BookingActions 
          bookingId={booking.id}
          status={booking.status}
          isCarOwner={isCarOwner}
        />
      </CardFooter>
    </Card>
  );
};
