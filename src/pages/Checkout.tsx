import { useLocation, useNavigate } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useState, useEffect } from "react";
import { useCheckout } from "@/hooks/useCheckout";
import { CheckoutStepOne } from "@/components/checkout/CheckoutStepOne";
import { CheckoutStepTwo } from "@/components/checkout/CheckoutStepTwo";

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
  const [currentStep, setCurrentStep] = useState(1);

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

  useEffect(() => {
    if (insuranceOption === "coverage") {
      calculateInsurance(carDetails, days);
    }
  }, [insuranceOption, days, carDetails]);

  const { data: profile, refetch: refetchProfile } = useQuery({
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
    staleTime: 1000 * 10,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (currentStep === 2 && user) {
      refetchProfile();
    }
  }, [currentStep, user, refetchProfile]);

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

  const serviceFee = 18;
  const taxRate = 0.08;
  const totalCredits = days;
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

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="container max-w-7xl mx-auto py-6 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={isCalculatingInsurance ? "pointer-events-none opacity-70" : ""}
      >
        <h1 className="text-3xl font-bold mb-8">{ currentStep === 1 ? 'Trip Dates' : 'Checkout'}</h1>
        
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

          {currentStep === 1 ? (
            <CheckoutStepOne
              startDateTime={startDateTime}
              endDateTime={endDateTime}
              onStartDateTimeChange={setStartDateTime}
              onEndDateTimeChange={setEndDateTime}
              availability={availability}
              days={days}
              totalCredits={totalCredits}
              insuranceCost={insuranceCost}
              totalAmount={totalAmount}
              onNext={() => setCurrentStep(2)}
              onBack={handleBack}
              isCalculatingInsurance={isCalculatingInsurance}
            />
          ) : (
            <CheckoutStepTwo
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
              onPayment={handlePayment}
              onBack={() => setCurrentStep(1)}
              carId={carDetails.id}
              startDate={startDateTime}
              endDate={endDateTime}
              isCalculatingInsurance={isCalculatingInsurance}
            />
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Checkout;
