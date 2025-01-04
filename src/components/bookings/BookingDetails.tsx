import React from "react";
import { Calendar, Info, MapPin, Shield } from "lucide-react";
import { format } from "date-fns";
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
}

export const BookingDetails = ({ 
  car, 
  startDate, 
  endDate, 
  status, 
  createdAt,
  insuranceOption,
  insuranceCost,
  totalAmount 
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
      {totalAmount !== undefined && totalAmount > 0 && (
        <p className="text-sm font-medium">
          Total Amount: {formatCurrency(totalAmount)}
        </p>
      )}
      <p className="text-sm font-medium">
        Status: <span className={`capitalize ${getStatusColor(status)}`}>{status}</span>
      </p>
    </div>
  );
};