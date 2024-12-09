import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { getStripe } from "@/utils/stripe";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, ArrowLeft } from "lucide-react";

interface CheckoutState {
  carDetails: {
    id: string;
    name: string;
    credits: number;
  };
  days?: number;
}

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const { carDetails, days = 1 } = (location.state as CheckoutState) || {
    carDetails: { id: "", name: "", credits: 0 },
    days: 1,
  };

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

  const serviceFee = 10;
  const taxRate = 0.08; // 8% tax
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

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + days);

    const { data, error } = await supabase
      .from('bookings')
      .insert([
        {
          car_id: carDetails.id,
          profile_id: user.id,
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          total_credits: totalCredits,
          status: 'pending'
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Booking creation failed:', error);
      throw error;
    }

    return data;
  };

  const handleStripePayment = async () => {
    try {
      const stripe = await getStripe();
      if (!stripe) throw new Error('Stripe failed to load');

      // Create the booking first
      const booking = await createBooking();
      
      // In a real implementation, you would make an API call to your backend to create a payment intent
      // For demo purposes, we'll just show a success message
      toast.success("Payment successful! Booking created.");
      setTimeout(() => navigate(`/bookings/${booking.id}`), 2000);
    } catch (error) {
      console.error('Payment/Booking failed:', error);
      toast.error("Payment failed. Please try again.");
    }
  };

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

        <Card className="glass-card p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Booking Summary</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Car</span>
              <span className="font-medium">{carDetails.name}</span>
            </div>
            <div className="flex justify-between">
              <span>Duration</span>
              <span className="font-medium">{days} days</span>
            </div>
            <div className="flex justify-between">
              <span>Credits Used</span>
              <span className="font-medium text-primary-accent">{totalCredits} credits</span>
            </div>
            <div className="flex justify-between">
              <span>Remaining Credits</span>
              <span className="font-medium text-primary-accent">{remainingCredits} credits</span>
            </div>
            <div className="border-t border-gray-200 my-3"></div>
            <div className="flex justify-between">
              <span>Service Fee</span>
              <span className="font-medium">${serviceFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span className="font-medium">${taxAmount.toFixed(2)}</span>
            </div>
            <div className="border-t border-gray-200 my-3"></div>
            <div className="flex justify-between text-lg font-semibold">
              <span>Total to Pay</span>
              <span>${totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </Card>

        <Card className="glass-card p-6">
          <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
          <div className="space-y-3">
            <Button 
              onClick={handleStripePayment} 
              className="w-full premium-button flex items-center justify-center gap-2"
              disabled={hasInsufficientCredits}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                <line x1="1" y1="10" x2="23" y2="10"></line>
              </svg>
              Pay with Card
            </Button>
            
            <Button 
              onClick={handleStripePayment}
              className="w-full bg-black hover:bg-gray-800 text-white flex items-center justify-center gap-2"
              disabled={hasInsufficientCredits}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.72,5.011H8.026c-0.271,0-0.49,0.219-0.49,0.489c0,0.271,0.219,0.489,0.49,0.489h8.962l-1.979,4.773H6.763L4.935,5.343C4.926,5.316,4.897,5.309,4.884,5.286c-0.011-0.024,0-0.051-0.017-0.074C4.833,5.166,4.025,4.081,2.33,3.908C2.068,3.883,1.822,4.075,1.795,4.344C1.767,4.612,1.962,4.853,2.231,4.88c1.143,0.118,1.703,0.738,1.808,0.866l1.91,5.661c0.066,0.199,0.252,0.333,0.463,0.333h8.924c0.116,0,0.22-0.053,0.308-0.128c0.027-0.023,0.042-0.048,0.063-0.076c0.026-0.034,0.063-0.058,0.08-0.099l2.384-5.75c0.062-0.151,0.046-0.323-0.045-0.458C18.036,5.092,17.883,5.011,17.72,5.011z"></path>
                <path d="M8.251,12.386c-1.023,0-1.856,0.834-1.856,1.856s0.833,1.853,1.856,1.853c1.021,0,1.853-0.83,1.853-1.853S9.273,12.386,8.251,12.386z M8.251,15.116c-0.484,0-0.877-0.393-0.877-0.874c0-0.484,0.394-0.878,0.877-0.878c0.482,0,0.875,0.394,0.875,0.878C9.126,14.724,8.733,15.116,8.251,15.116z"></path>
                <path d="M13.972,12.386c-1.022,0-1.855,0.834-1.855,1.856s0.833,1.853,1.855,1.853s1.854-0.83,1.854-1.853S14.994,12.386,13.972,12.386z M13.972,15.116c-0.484,0-0.878-0.393-0.878-0.874c0-0.484,0.394-0.878,0.878-0.878c0.482,0,0.875,0.394,0.875,0.878C14.847,14.724,14.454,15.116,13.972,15.116z"></path>
              </svg>
              Apple Pay
            </Button>
            
            <Button 
              onClick={handleStripePayment}
              className="w-full bg-[#0070ba] hover:bg-[#003087] text-white flex items-center justify-center gap-2"
              disabled={hasInsufficientCredits}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.067 8.478c.492.315.809.857.809 1.466v5.198c0 .937-.76 1.697-1.697 1.697h-2.309v3.807c0 .937-.76 1.697-1.697 1.697h-1.616c-.937 0-1.697-.76-1.697-1.697v-3.807H9.236v3.807c0 .937-.76 1.697-1.697 1.697H5.923c-.937 0-1.697-.76-1.697-1.697v-3.807H1.697C.76 16.839 0 16.079 0 15.142V9.944c0-.609.317-1.151.809-1.466l8.572-5.459c.452-.278 1.027-.278 1.479 0l8.572 5.459zM12 0L0 7.646v8.437c0 1.553 1.26 2.813 2.813 2.813h4.271v2.813c0 .937.76 1.697 1.697 1.697h1.616c.937 0 1.697-.76 1.697-1.697v-2.813h2.813v2.813c0 .937.76 1.697 1.697 1.697h1.616c.937 0 1.697-.76 1.697-1.697v-2.813h4.271c1.553 0 2.813-1.26 2.813-2.813V7.646L12 0z"/>
              </svg>
              PayPal
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default Checkout;