import React from "react";
import { BookingCard } from "./BookingCard";
import { Loader2 } from "lucide-react";

interface BookingsListProps {
  bookings: any[];
  isLoading: boolean;
  emptyMessage: string;
}

export const BookingsList = ({ bookings, isLoading, emptyMessage }: BookingsListProps) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!bookings || bookings.length === 0) {
    return (
      <p className="text-center text-gray-500 py-8">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking) => (
        <BookingCard key={booking.id} booking={booking} />
      ))}
    </div>
  );
};