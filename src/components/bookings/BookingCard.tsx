import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { BookingDetails } from "./BookingDetails";
import { BookingActions } from "./BookingActions";

interface Car {
  name: string;
  make: string;
  model: string;
  year: number;
  city: string;
  state: string;
  profile_id: string;
}

interface Booking {
  id: string;
  start_date: string;
  end_date: string;
  status: string;
  created_at: string;
  total_credits: number;
  cars: Car;
}

interface BookingCardProps {
  booking: Booking;
}

export const BookingCard = ({ booking }: BookingCardProps) => {
  const { user } = useAuth();

  if (!booking.cars) {
    return null;
  }

  const isCarOwner = user?.id === booking.cars.profile_id;
  const showCredits = booking.status === 'pending' || booking.status === 'confirmed';

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="text-lg flex justify-between items-center">
          <span>{booking.cars.year} {booking.cars.make} {booking.cars.model}</span>
          {isCarOwner ? (
            <span className={`text-sm font-medium ${showCredits ? 'text-green-600' : 'text-black'}`}>
              {showCredits ? `+${booking.total_credits} credits` : "no credits earned"}
            </span>
          ) : (
            booking.status === 'confirmed' && (
              <span className="text-sm font-medium text-red-600">
                -{booking.total_credits} credits used
              </span>
            )
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <BookingDetails 
          car={booking.cars}
          startDate={booking.start_date}
          endDate={booking.end_date}
          status={booking.status}
          createdAt={booking.created_at}
        />
      </CardContent>
      <CardFooter className="flex gap-2">
        <BookingActions 
          bookingId={booking.id}
          status={booking.status}
          isCarOwner={isCarOwner}
        />
      </CardFooter>
    </Card>
  );
};