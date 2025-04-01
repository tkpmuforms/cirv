
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

interface PaymentMethodsProps {
  onPayment: () => Promise<void>;
  disabled?: boolean;
  carId: string;
  startDate: Date;
  endDate: Date;
}

export const PaymentMethods = ({ 
  onPayment, 
  disabled,
  carId,
  startDate,
  endDate 
}: PaymentMethodsProps) => {
  const [isChecking, setIsChecking] = useState(false);
  const { user } = useAuth();

  const checkAvailability = async () => {
    try {
      if (!user) {
        toast.error("You must be logged in to book a car");
        return false;
      }

      // Check if the user already has active bookings
      const { data: activeBookings, error: activeBookingsError } = await supabase
        .from('bookings')
        .select('id, status')
        .eq('profile_id', user.id)
        .not('status', 'in', '("rejected", "cancelled", "expired", "checked-out")')
        .order('created_at', { ascending: false });

      if (activeBookingsError) throw activeBookingsError;

      if (activeBookings && activeBookings.length > 0) {
        toast.error("You already have an active booking. Please complete or cancel it before making a new reservation.");
        return false;
      }

      // First get the host's ID for this car
      const { data: carData, error: carError } = await supabase
        .from('cars')
        .select('profile_id')
        .eq('id', carId)
        .single();

      if (carError) throw carError;

      // Get all cars from the same host
      const { data: hostCars, error: hostCarsError } = await supabase
        .from('cars')
        .select('id')
        .eq('profile_id', carData.profile_id);

      if (hostCarsError) throw hostCarsError;

      // Check for any existing bookings by the current user with the same host
      const { data: hostBookings, error: hostError } = await supabase
        .from('bookings')
        .select('*')
        .in('status', ['confirmed', 'confirming-insurance'])
        .in('car_id', hostCars.map(car => car.id));

      if (hostError) throw hostError;

      if (hostBookings && hostBookings.length > 0) {
        toast.error("You already have an active booking with this host");
        return false;
      }

      // Check for any overlapping bookings by the current user
      const { data: overlappingBookings, error: overlapError } = await supabase
        .from('bookings')
        .select('*')
        .eq('status', 'confirmed')
        .filter('start_date', 'lte', endDate.toISOString())
        .filter('end_date', 'gte', startDate.toISOString());

      if (overlapError) throw overlapError;

      if (overlappingBookings && overlappingBookings.length > 0) {
        toast.error("You already have a booking during this time period");
        return false;
      }

      // Finally check if the car is still available
      const { data: carAvailability, error: availabilityError } = await supabase
        .from('bookings')
        .select('*')
        .eq('car_id', carId)
        .eq('status', 'confirmed')
        .filter('start_date', 'lte', endDate.toISOString())
        .filter('end_date', 'gte', startDate.toISOString());

      if (availabilityError) throw availabilityError;

      if (carAvailability && carAvailability.length > 0) {
        toast.error("This time slot is no longer available");
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error checking availability:', error);
      toast.error("Failed to check availability");
      return false;
    }
  };

  const handlePayment = async () => {
    setIsChecking(true);
    const isAvailable = await checkAvailability();
    if (isAvailable) {
      await onPayment();
    }
    setIsChecking(false);
  };

  return (
    <Card className="glass-card p-6">
      <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
      <div className="space-y-3">
        <Button 
          onClick={() => handlePayment()} 
          className="w-full premium-button flex items-center justify-center gap-2"
          disabled={disabled || isChecking}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
            <line x1="1" y1="10" x2="23" y2="10"></line>
          </svg>
          {isChecking ? "Checking availability..." : "Pay with Card"}
        </Button>
        
        <Button 
          onClick={() => handlePayment()}
          className="w-full bg-black hover:bg-gray-800 text-white flex items-center justify-center gap-2"
          disabled={disabled || isChecking}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.72,5.011H8.026c-0.271,0-0.49,0.219-0.49,0.489c0,0.271,0.219,0.489,0.49,0.489h8.962l-1.979,4.773H6.763L4.935,5.343C4.926,5.316,4.897,5.309,4.884,5.286c-0.011-0.024,0-0.051-0.017-0.074C4.833,5.166,4.025,4.081,2.33,3.908C2.068,3.883,1.822,4.075,1.795,4.344C1.767,4.612,1.962,4.853,2.231,4.88c1.143,0.118,1.703,0.738,1.808,0.866l1.91,5.661c0.066,0.199,0.252,0.333,0.463,0.333h8.924c0.116,0,0.22-0.053,0.308-0.128c0.027-0.023,0.042-0.048,0.063-0.076c0.026-0.034,0.063-0.058,0.08-0.099l2.384-5.75c0.062-0.151,0.046-0.323-0.045-0.458C18.036,5.092,17.883,5.011,17.72,5.011z"></path>
            <path d="M8.251,12.386c-1.023,0-1.856,0.834-1.856,1.856s0.833,1.853,1.856,1.853c1.021,0,1.853-0.83,1.853-1.853S9.273,12.386,8.251,12.386z M8.251,15.116c-0.484,0-0.877-0.393-0.877-0.874c0-0.484,0.394-0.878,0.877-0.878c0.482,0,0.875,0.394,0.875,0.878C9.126,14.724,8.733,15.116,8.251,15.116z"></path>
            <path d="M13.972,12.386c-1.022,0-1.855,0.834-1.855,1.856s0.833,1.853,1.855,1.853s1.854-0.83,1.854-1.853S14.994,12.386,13.972,12.386z M13.972,15.116c-0.484,0-0.878-0.393-0.878-0.874c0-0.484,0.394-0.878,0.878-0.878c0.482,0,0.875,0.394,0.875,0.878C14.847,14.724,14.454,15.116,13.972,15.116z"></path>
          </svg>
          Apple Pay
        </Button>
      </div>
    </Card>
  );
};
