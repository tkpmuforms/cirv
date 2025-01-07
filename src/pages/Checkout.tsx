import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { BookingSummary } from "@/components/checkout/BookingSummary";
import { PaymentMethods } from "@/components/checkout/PaymentMethods";
import { DateTimeSelect } from "@/components/checkout/DateTimeSelect";
import { SavingsComparison } from "@/components/checkout/SavingsComparison";
import { useState, useEffect } from "react";
import { useCheckout } from "@/hooks/useCheckout";

interface CheckoutState {
  carDetails: {
    id: string;
    name: string;
    credits: number;
    make: string;
    model: string;
    year: number;
    bodyStyle: string;
  };
}

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [startDateTime, setStartDateTime] = useState(new Date());
  const [endDateTime, setEndDateTime] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  });

  const { 
    insuranceOption,
    setInsuranceOption,
    insuranceCost,
    isCalculatingInsurance,
    calculateInsurance,
    handleStripePayment
  } = useCheckout();

  const { carDetails } = (location.state as CheckoutState) || {
    carDetails: { 
      id: "", 
      name: "", 
      credits: 0, 
      make: "", 
      model: "", 
      year: 0,
      bodyStyle: ""
    },
  };

  const days = Math.ceil((endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60 * 24));

  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('credit_balance, display_name, avatar_url')
        .eq('id', user?.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: availability } = useQuery({
    queryKey: ['car-availability', carDetails.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('car_availability')
        .select('*')
        .eq('car_id', carDetails.id);
      
      if (error) throw error;
      return data;
    },
    enabled: !!carDetails.id,
  });

  useEffect(() => {
    if (insuranceOption === "coverage") {
      calculateInsurance(carDetails, days);
    }
  }, [insuranceOption, days, carDetails]);

  const serviceFee = 18;
  const taxRate = 0.08;
  const totalCredits = carDetails.credits * days;
  const taxAmount = serviceFee * taxRate;
  const totalAmount = serviceFee + taxAmount + (insuranceOption === "coverage" ? insuranceCost : 0);
  const creditBalance = profile?.credit_balance || 0;
  const remainingCredits = creditBalance - totalCredits;
  const hasInsufficientCredits = remainingCredits < 0;

  const handlePayment = async () => {
    const bookingResult = await handleStripePayment({
      user,
      carDetails,
      startDateTime,
      endDateTime,
      totalCredits,
      serviceFee,
      taxAmount,
      totalAmount
    });

    if (bookingResult) {
      await supabase.functions.invoke('send-booking-email', {
        body: {
          type: 'booking_received',
          recipientEmail: user.email,
          carDetails: {
            make: carDetails.make,
            model: carDetails.model,
            year: carDetails.year
          },
          dates: {
            start: startDateTime.toISOString(),
            end: endDateTime.toISOString()
          },
          recipientName: profile.display_name || 'User',
          insuranceOption,
          totalCredits,
          insuranceCost,
          serviceFee,
          taxAmount,
          totalAmount
        }
      });
    }
  };

  return (
    <div className="container max-w-7xl mx-auto py-6 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={isCalculatingInsurance ? "pointer-events-none opacity-70" : ""}
      >
        <Button
          variant="ghost"
          className="mb-6 hover:bg-transparent"
          onClick={() => navigate(-1)}
          disabled={isCalculatingInsurance}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <h1 className="text-3xl font-bold mb-8">Checkout</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            {hasInsufficientCredits && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  You don't have enough credits to book this vehicle. You need {Math.abs(remainingCredits)} more credits.
                </AlertDescription>
              </Alert>
            )}

            {isCalculatingInsurance && (
              <Alert>
                <Loader2 className="h-4 w-4 animate-spin" />
                <AlertDescription>
                  Calculating insurance cost...
                </AlertDescription>
              </Alert>
            )}

            <DateTimeSelect
              startDateTime={startDateTime}
              endDateTime={endDateTime}
              onStartDateTimeChange={setStartDateTime}
              onEndDateTimeChange={setEndDateTime}
              availability={availability}
              disabled={isCalculatingInsurance}
            />

            <SavingsComparison
              days={days}
              totalCredits={totalCredits}
              insuranceCost={insuranceOption === "coverage" ? insuranceCost : 0}
              totalAmount={totalAmount}
            />
          </div>

          <div className="space-y-6">
            <BookingSummary
              carName={carDetails.name}
              days={days}
              totalCredits={totalCredits}
              remainingCredits={remainingCredits}
              serviceFee={serviceFee}
              taxAmount={taxAmount}
              totalAmount={totalAmount}
              insuranceOption={insuranceOption}
              insuranceCost={insuranceCost}
              onInsuranceOptionChange={setInsuranceOption}
              disabled={isCalculatingInsurance}
            />

            <PaymentMethods
              onPayment={handlePayment}
              disabled={hasInsufficientCredits || !insuranceOption || isCalculatingInsurance}
              carId={carDetails.id}
              startDate={startDateTime}
              endDate={endDateTime}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Checkout;