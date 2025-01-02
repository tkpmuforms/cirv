import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/useUser";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { BookingSummary } from "@/components/checkout/BookingSummary";
import { PaymentMethods } from "@/components/checkout/PaymentMethods";
import { DateTimeSelect } from "@/components/checkout/DateTimeSelect";
import { InsuranceOptions } from "@/components/checkout/InsuranceOptions";
import { useState } from "react";

interface CheckoutState {
  carDetails: {
    id: string;
    name: string;
    credits: number;
    make?: string;
    model?: string;
    year?: number;
    bodyStyle?: string;
  };
  startDate: Date;
  endDate: Date;
  insuranceOption: "own" | "coverage";
  insuranceCost: number;
}

interface Profile {
  id: string;
  display_name: string;
}

interface CarOwnerData {
  owner: {
    email: string;
    profile: {
      display_name: string;
    }
  }
}

const Checkout = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, userDetails } = useUser();
  const [isProcessing, setIsProcessing] = useState(false);

  const [checkoutState, setCheckoutState] = useState<CheckoutState>({
    carDetails: {
      id: "",
      name: "",
      credits: 0,
    },
    startDate: new Date(),
    endDate: new Date(),
    insuranceOption: "own",
    insuranceCost: 0,
  });

  const { data: userProfile } = useQuery<Profile>({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, display_name')
        .eq('id', user?.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: carOwner } = useQuery<CarOwnerData>({
    queryKey: ['car-owner', checkoutState.carDetails.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cars')
        .select(`
          profile_id,
          owner:profiles!inner(
            email:auth.users!inner(email),
            profile:profiles(display_name)
          )
        `)
        .eq('id', checkoutState.carDetails.id)
        .single();
      
      if (error) throw error;
      return data as CarOwnerData;
    },
    enabled: !!checkoutState.carDetails.id,
  });

  const handleConfirm = async () => {
    if (!user || !userProfile || !carOwner) return;

    setIsProcessing(true);
    try {
      const days = Math.ceil(
        (checkoutState.endDate.getTime() - checkoutState.startDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      const totalCredits = days * checkoutState.carDetails.credits;

      const { error: bookingError } = await supabase.from('bookings').insert({
        car_id: checkoutState.carDetails.id,
        profile_id: user.id,
        start_date: checkoutState.startDate.toISOString(),
        end_date: checkoutState.endDate.toISOString(),
        total_credits: totalCredits,
        insurance_option: checkoutState.insuranceOption,
        insurance_cost: checkoutState.insuranceCost,
      });

      if (bookingError) throw bookingError;

      // Send email notification to car owner
      const { error: emailError } = await supabase.functions.invoke('send-booking-email', {
        body: {
          ownerEmail: carOwner.owner.email,
          ownerName: carOwner.owner.profile.display_name,
          carDetails: {
            make: checkoutState.carDetails.make,
            model: checkoutState.carDetails.model,
            year: checkoutState.carDetails.year,
          },
          bookingDetails: {
            startDate: checkoutState.startDate,
            endDate: checkoutState.endDate,
            renterName: userProfile.display_name,
          },
        },
      });

      if (emailError) {
        console.error('Failed to send email notification:', emailError);
      }

      toast({
        title: "Booking Confirmed!",
        description: "Your booking has been successfully confirmed.",
      });

      navigate('/bookings');
    } catch (error) {
      console.error('Booking failed:', error);
      toast({
        variant: "destructive",
        title: "Booking Failed",
        description: "There was an error processing your booking. Please try again.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const hasInsufficientCredits = userDetails && userDetails.credit_balance < 
    (checkoutState.carDetails.credits * 
    Math.ceil((checkoutState.endDate.getTime() - checkoutState.startDate.getTime()) / (1000 * 60 * 60 * 24)));

  return (
    <div className="container max-w-6xl py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {hasInsufficientCredits && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You don't have enough credits for this booking.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-8 md:grid-cols-[1fr,400px]">
          <div className="space-y-6">
            <DateTimeSelect
              startDate={checkoutState.startDate}
              endDate={checkoutState.endDate}
              onStartDateChange={(date) =>
                setCheckoutState((prev) => ({ ...prev, startDate: date }))
              }
              onEndDateChange={(date) =>
                setCheckoutState((prev) => ({ ...prev, endDate: date }))
              }
            />
            <InsuranceOptions
              insuranceOption={checkoutState.insuranceOption}
              onInsuranceOptionChange={(option) =>
                setCheckoutState((prev) => ({
                  ...prev,
                  insuranceOption: option,
                  insuranceCost: option === "coverage" ? 20 : 0,
                }))
              }
            />
            <PaymentMethods />
          </div>

          <BookingSummary
            carName={checkoutState.carDetails.name}
            days={Math.ceil(
              (checkoutState.endDate.getTime() - checkoutState.startDate.getTime()) /
                (1000 * 60 * 60 * 24)
            )}
            totalCredits={
              checkoutState.carDetails.credits *
              Math.ceil(
                (checkoutState.endDate.getTime() - checkoutState.startDate.getTime()) /
                  (1000 * 60 * 60 * 24)
              )
            }
            remainingCredits={userDetails?.credit_balance || 0}
            serviceFee={10}
            taxAmount={5}
            totalAmount={
              checkoutState.carDetails.credits *
                Math.ceil(
                  (checkoutState.endDate.getTime() - checkoutState.startDate.getTime()) /
                    (1000 * 60 * 60 * 24)
                ) +
              15
            }
            insuranceOption={checkoutState.insuranceOption}
            insuranceCost={checkoutState.insuranceCost}
            onInsuranceOptionChange={(option) =>
              setCheckoutState((prev) => ({
                ...prev,
                insuranceOption: option,
                insuranceCost: option === "coverage" ? 20 : 0,
              }))
            }
            onConfirm={handleConfirm}
            isProcessing={isProcessing}
            disabled={hasInsufficientCredits}
          />
        </div>
      </motion.div>
    </div>
  );
};

export default Checkout;
