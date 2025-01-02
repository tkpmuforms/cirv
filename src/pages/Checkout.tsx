import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { getStripe } from "@/utils/stripe";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { BookingSummary } from "@/components/checkout/BookingSummary";
import { PaymentMethods } from "@/components/checkout/PaymentMethods";
import { DateTimeSelect } from "@/components/checkout/DateTimeSelect";
import { InsuranceOptions } from "@/components/checkout/InsuranceOptions";
import { useState, useEffect } from "react";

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

interface Profile {
  credit_balance: number;
  email: string;
  display_name: string;
}

interface CarOwner {
  profiles: {
    display_name: string;
    email: string;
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

  const { carDetails } = (location.state as CheckoutState) || {
    carDetails: { id: "", name: "", credits: 0, make: "", model: "", year: 0, bodyStyle: "" },
  };

  const days = Math.ceil((endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60 * 24));

  const { data: profile } = useQuery<Profile>({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('credit_balance, email, display_name')
        .eq('id', user?.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: carOwner } = useQuery<CarOwner>({
    queryKey: ['car-owner', carDetails.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cars')
        .select(`
          profiles (
            display_name,
            email
          )
        `)
        .eq('id', carDetails.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!carDetails.id,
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
    }
  };

  useEffect(() => {
    if (insuranceOption === "coverage") {
      calculateInsurance();
    }
  }, [days]);

  const handleInsuranceOptionChange = (option: "own" | "coverage") => {
    setInsuranceOption(option);
  };

  const createBooking = async () => {
    if (!user) {
      toast.error("Please sign in to book a car");
      navigate("/login");
      return;
    }

    const utcStartDate = new Date(startDateTime.toISOString());
    const utcEndDate = new Date(endDateTime.toISOString());

    const { data: booking, error } = await supabase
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
      .select()
      .single();

    if (error) {
      console.error('Booking creation failed:', error);
      throw error;
    }

    // Send booking notification email to car owner
    try {
      const { error: emailError } = await supabase.functions.invoke('send-booking-email', {
        body: {
          type: 'new_booking',
          bookingId: booking.id,
          recipientEmail: carOwner?.profiles.email,
          carDetails: {
            make: carDetails.make,
            model: carDetails.model,
            year: carDetails.year
          },
          dates: {
            start: booking.start_date,
            end: booking.end_date
          },
          recipientName: carOwner?.profiles.display_name || 'Car Owner',
          otherPartyName: profile?.display_name || 'User'
        }
      });

      if (emailError) {
        console.error('Error sending booking email:', emailError);
      }
    } catch (error) {
      console.error('Error invoking email function:', error);
    }

    return booking;
  };

  const handleStripePayment = async () => {
    try {
      const stripe = await getStripe();
      if (!stripe) throw new Error('Stripe failed to load');

      const booking = await createBooking();
      
      toast.success("Booking request sent successfully!");
      setTimeout(() => navigate(`/bookings/${booking.id}`), 2000);
    } catch (error: any) {
      console.error('Payment/Booking failed:', error);
      toast.error(error?.message || "Booking failed. Please try again.");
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

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Button
          variant="ghost"
          className="mb-6 hover:bg-transparent"
          onClick={() => navigate(-1)}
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

        <DateTimeSelect
          startDateTime={startDateTime}
          endDateTime={endDateTime}
          onStartDateTimeChange={setStartDateTime}
          onEndDateTimeChange={setEndDateTime}
          availability={availability}
        />

        <InsuranceOptions
          insuranceOption={insuranceOption}
          insuranceCost={insuranceCost}
          onInsuranceOptionChange={handleInsuranceOptionChange}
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
        />

        <PaymentMethods
          onPayment={handleStripePayment}
          disabled={hasInsufficientCredits || !insuranceOption}
          carId={carDetails.id}
          startDate={startDateTime}
          endDate={endDateTime}
        />
      </motion.div>
    </div>
  );
};

export default Checkout;