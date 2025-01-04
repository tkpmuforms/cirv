import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { getStripe } from "@/utils/stripe";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { BookingSummary } from "@/components/checkout/BookingSummary";
import { PaymentMethods } from "@/components/checkout/PaymentMethods";
import { DateTimeSelect } from "@/components/checkout/DateTimeSelect";
import { useState, useEffect } from "react";
import { sendBookingDecisionEmail } from "@/utils/sendBookingDecisionEmail";
import { addMonths } from "date-fns";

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
  const [insuranceOption, setInsuranceOption] = useState<"own" | "coverage" | null>(null);
  const [insuranceCost, setInsuranceCost] = useState(0);
  const [isCalculatingInsurance, setIsCalculatingInsurance] = useState(false);

  const { carDetails } = (location.state as CheckoutState) || {
    carDetails: { id: "", name: "", credits: 0 },
  };

  const days = Math.ceil((endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60 * 24));

  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('credit_balance')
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

  const calculateInsurance = async () => {
    if (insuranceOption !== "coverage") {
      setInsuranceCost(0);
      return;
    }
    
    setIsCalculatingInsurance(true);
    try {
      const { data, error } = await supabase.functions.invoke('calculate-insurance', {
        body: {
          carDetails,
          days,
        },
      });

      if (error) throw error;
      
      setInsuranceCost(data.totalCost || 0);
    } catch (error) {
      console.error('Failed to calculate insurance:', error);
      toast.error("Failed to calculate insurance cost");
      setInsuranceCost(0);
      setInsuranceOption("own");
    } finally {
      setIsCalculatingInsurance(false);
    }
  };

  useEffect(() => {
    if (insuranceOption === "coverage") {
      calculateInsurance();
    }
  }, [insuranceOption, days]);

  const handleInsuranceOptionChange = (option: "own" | "coverage") => {
    setInsuranceOption(option);
    if (option === "coverage") {
      calculateInsurance();
    }
  };

  const serviceFee = 18;
  const taxRate = 0.08;
  const totalCredits = carDetails.credits * days;
  const taxAmount = serviceFee * taxRate;
  const totalAmount = serviceFee + taxAmount;
  const creditBalance = profile?.credit_balance || 0;
  const remainingCredits = creditBalance - totalCredits;
  const hasInsufficientCredits = remainingCredits < 0;

  const createBooking = async () => {
    if (!user) {
      toast.error("Please sign in to book a car");
      navigate("/login");
      return;
    }

    const utcStartDate = new Date(startDateTime.toISOString());
    const utcEndDate = new Date(endDateTime.toISOString());

    const { data, error } = await supabase
      .from('bookings')
      .insert([
        {
          car_id: carDetails.id,
          profile_id: user.id,
          start_date: utcStartDate.toISOString(),
          end_date: utcEndDate.toISOString(),
          total_credits: totalCredits,
          status: 'pending',
          insurance_option: insuranceOption,
          insurance_cost: insuranceOption === 'coverage' ? insuranceCost : 0
        }
      ])
      .select(`
          id,
          car_id,
          end_date,
          start_date,
          insurance_option,
          cars!bookings_car_id_fkey(
          make,
          model,
          year,
          profile_id,
          profiles (
              display_name
          )
          ),
          profile_id,
          profiles!bookings_profile_id_fkey (
            display_name
          )
        `)
      .single() as any;

    if (error) {
      console.error('Booking creation failed:', error);
      throw error;
    }

    const { data: ownerEmail } = await supabase.functions.invoke('get-user-email', {
      body: { userId: data.cars.profile_id }
    })

    await sendBookingDecisionEmail({ id: data.id, make: data.cars.make, model: data.cars.model, year: data.cars.year, startDate: data.start_date, endDate: data.end_date, insuranceOption: data.insurance_option, senderName: data.profiles.display_name, recipientName: data.cars.profiles.display_name, recipient: ownerEmail.email }, 'new_booking')
    return data;
  };

  const handleStripePayment = async () => {
    try {
      const stripe = await getStripe();
      if (!stripe) throw new Error('Stripe failed to load');

      const booking = await createBooking();
      
      toast.success("Payment successful! Booking created.");
      setTimeout(() => navigate(`/bookings/${booking.id}`), 1000);
    } catch (error) {
      console.error('Payment/Booking failed:', error);
      toast.error(error?.message || "Payment failed. Please try again.");
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4">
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
          onInsuranceOptionChange={handleInsuranceOptionChange}
          disabled={isCalculatingInsurance}
        />

        <PaymentMethods
          onPayment={handleStripePayment}
          disabled={hasInsufficientCredits || !insuranceOption || isCalculatingInsurance}
          carId={carDetails.id}
          startDate={startDateTime}
          endDate={endDateTime}
        />
      </motion.div>
    </div>
  );
};

export default Checkout;
