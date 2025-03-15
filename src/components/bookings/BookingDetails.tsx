import { Calendar, Info, MapPin, Shield, Phone, MessageCircle } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { formatCurrency } from "@/utils/formatters";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CanopyVerification } from "@/components/insurance/CanopyVerification";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface BookingDetailsProps {
  bookingId: string;
  car: {
    year: number;
    make: string;
    model: string;
    city: string;
    state: string;
    vin: string;
    address?: string;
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
  };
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
  ownerContact
}: BookingDetailsProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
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
  const traditionalTotalCost = (traditionalDailyRate * days) + (insuranceCost || 0);

  const showCredits = status === 'pending' || status === 'confirmed' || status === 'confirming-insurance';
  
  // Check if we should show the car's address
  // Fix: Remove the invalid comparison of status !== 'confirming-insurance'
  const isConfirmedAndVerified = status === 'confirmed' && 
    (insuranceOption === 'coverage' || insuranceOption === 'own');
  
  const handleCallHost = () => {
    console.log(ownerContact);
    
    if (ownerContact?.phone) {
      window.location.href = `tel:${ownerContact.phone}`;
    } else {
      toast.error("Host's phone number is not available");
    }
  };
  
  const handleChatWithHost = () => {
    // This would normally open a chat interface
    toast.info("Chat feature coming soon!");
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 flex items-center gap-2">
        <MapPin className="h-4 w-4 shrink-0" />
        <span>{car.city}, {car.state}</span>
      </p>
      
      {isConfirmedAndVerified && car.address && (
        <Alert className="bg-green-50 border-green-200">
          <AlertDescription className="text-sm flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-green-600" />
            <span>Car Location: {car.address}</span>
          </AlertDescription>
        </Alert>
      )}
      
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Calendar className="h-4 w-4 shrink-0" />
        <span>Trip dates: {formatDateTime(startDate)} - {formatDateTime(endDate)}</span>
      </div>
      <p className="text-sm text-gray-600 flex items-center gap-2">
        <Info className="h-4 w-4 shrink-0" />
        <span>Reserved on: {formatDateTime(createdAt)}</span>
      </p>
      <p className="text-sm text-gray-600 flex items-center gap-2">
        <Shield className="h-4 w-4 shrink-0" />
        <span>
          Insurance: {insuranceOption === 'own' ? 'Own Insurance' : 'Coverage Purchased'}
          {insuranceOption === 'coverage' && insuranceCost > 0 && ` (${formatCurrency(insuranceCost)})`}
        </span>
      </p>
      <p className="text-sm font-medium">
        Status: <span className={`capitalize ${getStatusColor(status)}`}>{status?.split('-')?.join(' ')}</span>
      </p>
      <p className="text-sm text-gray-600 flex items-center gap-2">
        <span>
          VIN: {car.vin}
        </span>
      </p>
      {totalAmount !== undefined && totalAmount > 0 && showCredits && (
        <div className="mt-4 p-4 bg-green-50 rounded-lg space-y-2">
          <div className="space-y-1">
            <p className="text-sm font-medium text-gray-900">
              Total Paid: {formatCurrency(totalAmount)}
            </p>
            <p className="text-sm font-semibold text-green-600">
              Saved: {formatCurrency(traditionalTotalCost)}!
            </p>
          </div>
        </div>
      )}

      {['confirmed', 'confirming-insurance'].includes(status) && !isCarOwner && (
        <div className="space-y-4">
          {insuranceOption === 'own' && status === 'confirming-insurance' && (
            <Alert>
              <AlertDescription>
                You have chosen to use your own insurance for this trip. Please verify your insurance coverage for this vehicle so that we can send you the full check-in instructions once confirmed.
              </AlertDescription>
              <CanopyVerification bookingId={bookingId} refetch={refetch} />
            </Alert>
          )}
          
          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <Button 
              variant="outline" 
              className="flex-1 flex items-center gap-2" 
              onClick={handleCallHost}
            >
              <Phone className="h-4 w-4" />
              Call Host
            </Button>
            <Button 
              className="flex-1 flex items-center gap-2" 
              onClick={handleChatWithHost}
            >
              <MessageCircle className="h-4 w-4" />
              Chat with Host
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
