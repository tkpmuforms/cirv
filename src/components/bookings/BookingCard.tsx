import React from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Eye, Edit } from "lucide-react";
import { format } from "date-fns";

interface Car {
  name: string;
  make: string;
  model: string;
  year: number;
  city: string;
  state: string;
}

interface Booking {
  id: string;
  start_date: string;
  end_date: string;
  status: string;
  created_at: string;
  cars: Car;
}

interface BookingCardProps {
  booking: Booking;
}

export const BookingCard = ({ booking }: BookingCardProps) => {
  const navigate = useNavigate();

  if (!booking.cars) {
    console.warn("Booking without car details:", booking);
    return null;
  }

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="text-lg">
          {booking.cars.year} {booking.cars.make} {booking.cars.model}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-sm text-gray-600">
            {booking.cars.city}, {booking.cars.state}
          </p>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4" />
            Trip dates: {new Date(booking.start_date).toLocaleDateString()} - {new Date(booking.end_date).toLocaleDateString()}
          </div>
          <p className="text-sm font-medium">
            Status: <span className="capitalize">{booking.status}</span>
          </p>
          <p className="text-sm text-gray-600">
            <Calendar className="h-4 w-4 inline-block mr-2" />
            Reserved on: {format(new Date(booking.created_at), 'MMM dd, yyyy')}
          </p>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button 
          variant="outline" 
          size="sm"
          className="flex items-center gap-2"
          onClick={() => navigate(`/bookings/${booking.id}`)}
        >
          <Eye className="h-4 w-4" /> View Details
        </Button>
        {booking.status === 'pending' && (
          <Button 
            variant="outline" 
            size="sm"
            className="flex items-center gap-2"
            onClick={() => navigate(`/bookings/${booking.id}/edit`)}
          >
            <Edit className="h-4 w-4" /> Edit
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};