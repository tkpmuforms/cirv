import React from "react";
import { Calendar, Info, MapPin, Shield, TrendingDown } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { formatCurrency } from "@/utils/formatters";

interface BookingDetailsProps {
  car: {
    year: number;
    make: string;
    model: string;
    city: string;
    state: string;
  };
  startDate: string;
  endDate: string;
  status: string;
  createdAt: string;
  insuranceOption: 'own' | 'coverage';
  insuranceCost: number;
  totalAmount?: number;
  totalCredits: number;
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
  totalCredits
}: BookingDetailsProps) => {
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

  const formatDateTime = (dateString: string) => {
    return format(new Date(dateString), 'MMM dd, yyyy h:mm a');
  };

  // Calculate the number of days for the booking
  const days = differenceInDays(new Date(endDate), new Date(startDate)) + 1;
  
  // Calculate traditional rental cost (using credits as daily rate)
  const traditionalDailyRate = totalCredits / days;
  const traditionalTotalCost = (traditionalDailyRate * days) + (insuranceCost || 0);

  // Calculate savings
  const savings = traditionalTotalCost - (totalAmount || 0);

  const showCredits = status === 'pending' || status === 'confirmed';

  return (
    <div className="space-y-2">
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
      
      {totalAmount !== undefined && totalAmount > 0 && showCredits && (
        <div className="mt-4 p-4 bg-green-50 rounded-lg space-y-2">
          <div className="flex items-center gap-2 text-green-700">
            <TrendingDown className="h-5 w-5" />
            <span className="font-semibold">Price Comparison</span>
          </div>
          
          <div className="space-y-1">
            <p className="text-sm line-through text-gray-500">
              Traditional rental: {formatCurrency(traditionalTotalCost)}
            </p>
            <p className="text-sm font-medium text-gray-900">
              Our platform: {formatCurrency(totalAmount)}
            </p>
            <p className="text-sm font-semibold text-green-600">
              You save: {formatCurrency(savings)}!
            </p>
          </div>
        </div>
      )}

      <p className="text-sm font-medium">
        Status: <span className={`capitalize ${getStatusColor(status)}`}>{status}</span>
      </p>
    </div>
  );
};