import React from "react";
import { Calendar } from "lucide-react";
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
  return (
    <div className="space-y-2">
      <p className="text-sm text-gray-600">
        {car.city}, {car.state}
      </p>
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Calendar className="h-4 w-4" />
        Trip dates: {new Date(startDate).toLocaleDateString()} - {new Date(endDate).toLocaleDateString()}
      </div>
      <p className="text-sm font-medium">
        Status: <span className={`capitalize ${status === 'confirmed' ? 'text-green-600' : ''}`}>{status}</span>
      </p>
      <p className="text-sm text-gray-600">
        <Calendar className="h-4 w-4 inline-block mr-2" />
        Reserved on: {format(new Date(createdAt), 'MMM dd, yyyy')}
      </p>
    </div>
  );
};