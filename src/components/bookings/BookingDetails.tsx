import React, { useState, useEffect } from "react";
import { Calendar, Info, MapPin, Shield, TrendingDown } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { formatCurrency } from "@/utils/formatters";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/lib/supabase";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";

interface BookingDetailsProps {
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
  const [isVerifying, setIsVerifying] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Check for verification status in URL parameters
    const params = new URLSearchParams(location.search);
    const verificationStatus = params.get('verification_status');
    console.log(params.get("access_code"));
    console.log(params.get("response_mode"));
    
    if (verificationStatus) {
      setIsVerifying(false);
      
      if (verificationStatus === 'success') {
        toast.success('Insurance verification successful');
        // Here you can make an API call to update the booking status
        const updateVerificationStatus = async () => {
          const { error } = await supabase.functions.invoke('handle-insurance-verification', {
            body: { status: 'success' }
          });
          
          if (error) {
            console.error('Error updating verification status:', error);
            toast.error('Failed to update verification status');
          }
        };
        
        updateVerificationStatus();
      } else {
        toast.error('Insurance verification failed');
      }
    }
  }, [location]);

  const handleVerifyInsurance = () => {
    setIsVerifying(true);
    const appUrl = import.meta.env.VITE_APP_URL || window.location.origin;
    console.log(appUrl);
    
    const verificationWindow = window.open(
      `https://app.usecanopy.com/c/cirv-verify-insurance`,
      '_blank'
    );
    
    // Check if window was blocked by popup blocker
    if (!verificationWindow) {
      setIsVerifying(false);
      toast.error('Please allow popups to verify insurance');
      return;
    }

    // Poll to check if the window is closed
    const timer = setInterval(() => {
      if (verificationWindow.closed) {
        clearInterval(timer);
        setIsVerifying(false);
      }
    }, 500);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'text-green-600';
      case 'rejected':
        return 'text-[#ea384c]';
      case 'pending':
        return 'text-[#D4AF37]';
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

  const showCredits = status === 'pending' || status === 'confirmed';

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
        Status: <span className={`capitalize ${getStatusColor(status)}`}>{status}</span>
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
          <Alert>
            <AlertDescription>
              You have chosen to use your own insurance for this trip. Please log in to your insurance app, add comprehensive full coverage and collision for the vehicle, and return to verify the insurance. Once verified, you will receive the full check-in instructions and complete details for your trip.
            </AlertDescription>
            <Button 
              onClick={handleVerifyInsurance}
              disabled={isVerifying}
              className="hover:bg-white/90 hover:text-gray-900 my-3 font-small text-white text-sm sm:text-base whitespace-nowrap right-1 border border-gray-200 rounded-md bg-primary disabled:opacity-50" 
              variant="outline"
            >
              <Shield className="mr-2 h-4 w-4" />
              {isVerifying ? 'Verifying...' : 'Verify Insurance'}
            </Button>
          </Alert>
        </div>
      )}
    </div>
  );
};