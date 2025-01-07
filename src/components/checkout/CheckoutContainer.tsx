import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { BookingSummary } from "./BookingSummary";
import { PaymentMethods } from "./PaymentMethods";
import { DateTimeSelect } from "./DateTimeSelect";
import { SavingsComparison } from "./SavingsComparison";
import { useCheckout } from "@/hooks/useCheckout";

interface CheckoutContainerProps {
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

export const CheckoutContainer = ({ carDetails }: CheckoutContainerProps) => {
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

  const days = Math.ceil((endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60 * 24));
  const serviceFee = 18;
  const taxRate = 0.08;
  const totalCredits = carDetails.credits * days;
  const taxAmount = serviceFee * taxRate;
  const totalAmount = serviceFee + taxAmount + (insuranceOption === "coverage" ? insuranceCost : 0);
  const creditBalance = profile?.credit_balance || 0;
  const remainingCredits = creditBalance - totalCredits;
  const hasInsufficientCredits = remainingCredits < 0;

  const handlePayment = async () => {
    await handleStripePayment({
      user,
      carDetails,
      startDateTime,
      endDateTime,
      totalCredits,
      serviceFee,
      taxAmount,
      totalAmount
    });
  };

  return (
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
      
      {hasInsufficientCredits && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            You don't have enough credits to book this vehicle. You need {Math.abs(remainingCredits)} more credits.
          </AlertDescription>
        </Alert>
      )}

      {isCalculatingInsurance && (
        <Alert className="mb-6">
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
    </motion.div>
  );
};