import React from "react";
import { BookingCard } from "./BookingCard";
import { Loader2 } from "lucide-react";

interface BookingsListProps {
  bookings: any[];
  isLoading: boolean;
  emptyMessage: string;
}

export const BookingsList = ({ bookings, isLoading, emptyMessage }: BookingsListProps) => {
  console.log("BookingsList received:", { bookings, isLoading, emptyMessage });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!bookings?.length) {
    console.log("No bookings found, showing empty message");
    return (
      <div className="flex flex-col items-center justify-center py-8 space-y-2">
        <p className="text-center text-gray-500">
          {emptyMessage}
        </p>
      </div>
    );
  }

  console.log("Rendering bookings:", bookings);
  return (
    <div className="space-y-4">
      {bookings.map((booking) => (
        <BookingCard key={booking.id} booking={booking} />
      ))}
    </div>
  );
};