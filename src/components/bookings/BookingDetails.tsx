import { useState } from "react";
import { Calendar, Info, MapPin, Shield, Phone, MessageCircle, CreditCard, Coins, HandCoins } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { formatCurrency } from "@/utils/formatters";
import { formatName } from "@/utils/formatName";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CanopyVerification } from "@/components/insurance/CanopyVerification";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ChatDialog } from "./ChatDialog";
import { useAuth } from "@/contexts/AuthContext";
import { CheckInStatus } from "@/components/checkin/CheckInStatus";
import { CheckOutStatus } from "@/components/checkout/CheckOutStatus";

interface BookingDetailsProps {
  bookingId: string;
  car: {
    id: string;
    year: number;
    make: string;
    model: string;
    city: string;
    state: string;
    vin: string;
    address?: string;
    zipcode?: string;
    odometer?: number;
    license_plate?: string;
  };
  startDate: string;
  endDate: string;
  status: string;
  createdAt: string;
  insuranceOption: 'own' | 'coverage';
  insuranceCost: number;
  totalAmount?: number;
  totalCredits: number;
  isCarOwner?: boolean;
  refetch?: any;
  ownerContact?: {
    phone?: string;
    displayName?: string;
    id?: string;
    avatar_url?: string;
  };
  checkedInAt?: string;
  checkedOutAt?: string;
}

export const BookingDetails = ({
  bookingId, 
  car, 
  startDate, 
  endDate, 
  status, 
  createdAt,
  insuranceOption,
  insuranceCost,
  totalAmount,
  totalCredits,
  isCarOwner,
  refetch,
  ownerContact,
  checkedInAt,
  checkedOutAt
}: BookingDetailsProps) => {
  const { user } = useAuth();
  const [chatOpen, setChatOpen] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'text-green-600';
      case 'checked-in':
        return 'text-green-600';
      case 'rejected':
        return 'text-[#ea384c]';
      case 'pending':
        return 'text-[#FCC51E]';
      case 'confirming-insurance':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  const formatDateTime = (date: string) => {
    return format(new Date(date), 'MMM dd, yyyy h:mm a');
  };

  // Calculate the number of days for the booking
  const days = differenceInDays(new Date(endDate), new Date(startDate)) + 1;
  
  // Calculate traditional rental cost (using credits as daily rate)
  const traditionalDailyRate = totalCredits / days;

  const showCredits = status === 'pending' || status === 'confirmed' || status === 'confirming-insurance' || status === 'checked-in';
  
  // Check if we should show the car's address
  const isConfirmedAndVerified = status === 'confirmed' || status === 'checked-in';
  
  const handleCallContact = () => {
    if (ownerContact?.phone) {
      window.location.href = `tel:${ownerContact.phone}`;
    } else {
      toast.error(`${contactLabel}'s phone number is not available`);
    }
  };
  
  const handleChatWithContact = () => {
    setChatOpen(true);
  };

  // For owner (showing renter contact) or renter (showing owner contact)
  const contactLabel = isCarOwner ? "Renter" : "Host";
  
  // Get the display name with privacy formatting (only show full name if it's the user's own data)
  const contactDisplayName = formatName(
    ownerContact?.displayName, 
    user?.id === ownerContact?.id
  );
  
  // Show check-in status for confirmed bookings (only for the renter)
  const showCheckInStatus = !isCarOwner && ['confirmed'].includes(status);
  
  // Show check-out status for checked-in bookings (only for the renter)
  const showCheckOutStatus = !isCarOwner && status === 'checked-in';

  return (
    <div className="space-y-4">
      <p className="text-xs text-gray-500 flex items-center gap-2">
        <span>
          <span className="font-medium">VIN: </span>{car.vin} <br/> 
          <span className="font-medium">Odometer Reading: </span>{car.odometer?.toLocaleString()} miles
          {isConfirmedAndVerified && car.license_plate && (
            <>
              <br/>
              <span className="font-medium">License Plate: </span>{car.license_plate}
            </>
          )}
        </span>
      </p>
      <p className="text-sm text-gray-600 flex items-center gap-2">
        <MapPin className="h-4 w-4 shrink-0" />
        <span><span className="font-medium">Pickup location: </span>{ isConfirmedAndVerified && car.address ? `${car.address}, ${car.city}, ${car.state}.` : car.city + ', ' + car.state }</span>
      </p>
      
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Calendar className="h-4 w-4 shrink-0" />
        <span><span className="font-medium">Trip dates: </span>{formatDateTime(startDate)} - {formatDateTime(endDate)}</span>
      </div>
      <p className="text-sm text-gray-600 flex items-center gap-2">
        <Info className="h-4 w-4 shrink-0" />
        <span><span className="font-medium">Reserved on: </span>{formatDateTime(createdAt)}</span>
      </p>
      <p className="text-sm text-gray-600 flex items-center gap-2">
        <Shield className="h-4 w-4 shrink-0" />
        <span>
          <span className="font-medium">Insurance: </span>{insuranceOption === 'own' ? 'Own Insurance' : 'Coverage Purchased'}
          {insuranceOption === 'coverage' && insuranceCost > 0 && ` (${formatCurrency(insuranceCost)})`}
        </span>
      </p>
      {showCredits && (
        <p className="text-sm text-gray-600 flex items-center gap-2">
          {isCarOwner ? (<HandCoins className="h-4 w-4 shrink-0" />) : (<Coins className="h-4 w-4 shrink-0" />)}
          <span>
            <span className="font-medium">Credits {isCarOwner ? 'Gained' : 'Used'}: </span>
            {totalCredits} 
          </span>
        </p>
      )}
      {totalAmount !== undefined && totalAmount > 0 && showCredits && (
        <p className="text-sm text-gray-600 flex items-center gap-2">
          <CreditCard className="h-4 w-4 shrink-0" />
          <span className="font-medium">Amount Spent: {formatCurrency(totalAmount)}</span>
        </p>
      )}
      <p className="text-sm font-medium">
        Status: <span className={`capitalize ${getStatusColor(status)}`}>{status?.split('-')?.join(' ')}</span>
      </p>

      {/* Show insurance verification if renter and in confirming-insurance status */}
      {insuranceOption === 'own' && status === 'confirming-insurance' && !isCarOwner && (
        <Alert>
          <AlertDescription>
            You have chosen to use your own insurance for this trip. Please verify your insurance coverage for this vehicle so that we can send you the full check-in instructions once confirmed.
          </AlertDescription>
          <CanopyVerification bookingId={bookingId} refetch={refetch} />
        </Alert>
      )}
      
      {/* Show check-in status for renters with confirmed bookings */}
      {showCheckInStatus && (
        <div className="mt-6">
          <CheckInStatus 
            bookingId={bookingId}
            startDate={startDate}
            carDetails={car}
            status={status}
            checkedInAt={checkedInAt}
          />
        </div>
      )}
      
      {/* Show check-out status for renters with checked-in bookings */}
      {showCheckOutStatus && (
        <div className="mt-6">
          <CheckOutStatus 
            bookingId={bookingId}
            endDate={endDate}
            carDetails={car}
            status={status}
            totalCredits={totalCredits}
            renterId={ownerContact?.id || ''}
            startDate={startDate}
            checkedOutAt={checkedOutAt}
          />
        </div>
      )}
      
      {/* Show contact buttons for both owner and renter views */}
      {((['pending', 'confirmed', 'confirming-insurance', 'checked-in'].includes(status) || isCarOwner) && ownerContact?.id && status !== 'cancelled') && (
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <Button 
            variant="outline" 
            className="flex-1 flex items-center gap-2" 
            onClick={handleCallContact}
          >
            <Phone className="h-4 w-4" />
            Call {contactDisplayName}
          </Button>
          <Button 
            className="flex-1 flex items-center gap-2" 
            onClick={handleChatWithContact}
          >
            <MessageCircle className="h-4 w-4" />
            Chat with {contactDisplayName}
          </Button>
        </div>
      )}

      {ownerContact?.id && user && (
        <ChatDialog
          open={chatOpen}
          onOpenChange={setChatOpen}
          bookingId={bookingId}
          otherParty={{
            id: ownerContact.id,
            name: contactDisplayName,
            avatar: ownerContact.avatar_url,
          }}
          title={`Chat about ${car.year} ${car.make} ${car.model}`}
        />
      )}
    </div>
  );
};
