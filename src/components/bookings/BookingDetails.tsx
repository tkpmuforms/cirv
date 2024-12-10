import React from "react";
import { Calendar, Info, MapPin } from "lucide-react";
import { format } from "date-fns";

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
}

export const BookingDetails = ({ car, startDate, endDate, status, createdAt }: BookingDetailsProps) => {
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
        <MapPin className="h-4 w-4" />
        {car.city}, {car.state}
      </p>
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Calendar className="h-4 w-4" />
        Trip dates: {formatDateTime(startDate)} - {formatDateTime(endDate)}
      </div>
      <p className="text-sm text-gray-600">
        <Info className="h-4 w-4 inline-block mr-2" />
        Reserved on: {formatDateTime(createdAt)}
      </p>
      <p className="text-sm font-medium">
        Status: <span className={`capitalize ${getStatusColor(status)}`}>{status}</span>
      </p>
    </div>
  );
};