
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { User, BadgeCheck, Paperclip } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { BookingDetails } from "./BookingDetails";
import { BookingActions } from "./BookingActions";
import { useState } from "react";
import { AttachmentsModal } from "./AttachmentsModal";
import { formatName } from "@/utils/formatName";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);

  if (!booking.cars) {
    return null;
  }

  const isCarOwner = user?.id === booking.cars.profile_id;
  const showCredits = !['rejected', 'cancelled', 'expired'].includes(booking.status);
  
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
  };

  const showAttachmentsIcon = booking.status === 'checked-in';

  // Format display names based on whether it's the user's own data
  const displayName = formatName(profileToShow?.display_name, user?.id === profileToShow?.id);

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
                    <AvatarImage src={profileToShow?.avatar_url || ''} alt={displayName} />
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
                <div>
                  <p className="text-sm font-medium">{displayName}</p>
                  <p className="text-xs text-gray-500">{isCarOwner ? 'Renter' : 'Owner'}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {showAttachmentsIcon && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button 
                      onClick={() => setAttachmentsOpen(true)}
                      className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                    >
                      <Paperclip className="h-4 w-4 text-gray-500" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>View Attachments</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            {showCredits && (
              <span className={`text-sm font-medium ${isCarOwner ? 'text-green-600' : 'text-red-600'}`}>
                {booking.total_credits} credits{isCarOwner ? ' gained' : ' used'}
              </span>
            )}
          </div>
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
        />
      </CardContent>
      <CardFooter className="flex gap-2">
        <BookingActions 
          bookingId={booking.id}
          status={booking.status}
          isCarOwner={isCarOwner}
        />
      </CardFooter>

      {showAttachmentsIcon && (
        <AttachmentsModal
          open={attachmentsOpen}
          onOpenChange={setAttachmentsOpen}
          bookingId={booking.id}
        />
      )}
    </Card>
  );
};
