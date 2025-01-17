import React from "react";
import { Calendar, Info, MapPin, Shield } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { formatCurrency } from "@/utils/formatters";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CanopyVerification } from "@/components/insurance/CanopyVerification";

interface BookingDetailsProps {
  bookingId: string;
  car: {
    year: number;
    make: string;
    model: string;
    city: string;
    state: string;
    vin: string;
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
  isCarOwner
}: BookingDetailsProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'text-green-600';
      case 'rejected':
        return 'text-[#ea384c]';
      case 'pending':
        return 'text-[#D4AF37]';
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

  const handleAuthenticationSuccess = () => {
    // Update the status to show insurance is being verified
    console.log("Insurance verification successful");
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 flex items-center gap-2">
        <MapPin className="h-4 w-4 shrink-0" />
        <span>{car.city}, {car.state}</span>
      </p>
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
          VIN#: {car.vin}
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

      {status === 'confirmed' && insuranceOption === 'own' && !isCarOwner && (
        <div className="space-y-4">
          {
            !status.includes('confirming-insurance') && (
              <Alert>
                <AlertDescription onAuthenticationSuccess={handleAuthenticationSuccess}>
                  You have chosen to use your own insurance for this trip. Please verify your insurance coverage for this vehicle so that we can send you the full check-in instructions once confirmed.
                </AlertDescription>
                <CanopyVerification bookingId={bookingId} onAuthenticationSuccess={handleAuthenticationSuccess} />
              </Alert>
            )
          }
        </div>
      )}
    </div>
  );
};