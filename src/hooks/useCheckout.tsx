import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getStripe } from "@/utils/stripe";
import { supabase } from "@/lib/supabase";
import { sendBookingDecisionEmail } from "@/utils/sendBookingDecisionEmail";

export const useCheckout = () => {
  const navigate = useNavigate();
  const [isCalculatingInsurance, setIsCalculatingInsurance] = useState(false);
  const [insuranceCost, setInsuranceCost] = useState(0);
  const [insuranceOption, setInsuranceOption] = useState<"own" | "coverage" | null>(null);

  const calculateInsurance = async (carDetails: any, days: number) => {
    if (insuranceOption !== "coverage") {
      setInsuranceCost(0);
      return;
    }
    
    setIsCalculatingInsurance(true);
    try {
      console.log('Calculating insurance for:', { carDetails, days });
      const { data, error } = await supabase.functions.invoke('calculate-insurance', {
        body: {
          carDetails,
          days,
        },
      });

      if (error) {
        console.error('Insurance calculation error:', error);
        throw error;
      }
      
      console.log('Insurance calculation response:', data);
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

  const createBooking = async ({
    user,
    carDetails,
    startDateTime,
    endDateTime,
    totalCredits,
    serviceFee,
    taxAmount,
    totalAmount
  }: {
    user: any;
    carDetails: any;
    startDateTime: Date;
    endDateTime: Date;
    totalCredits: number;
    serviceFee: number;
    taxAmount: number;
    totalAmount: number;
  }) => {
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
          insurance_cost: insuranceOption === 'coverage' ? insuranceCost : 0,
          service_fee: serviceFee,
          tax_amount: taxAmount,
          total_amount: totalAmount
        }
      ])
      .select(`
          id,
          car_id,
          end_date,
          start_date,
          insurance_option,
          total_credits,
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
    });

    await sendBookingDecisionEmail({
      id: data.id,
      make: data.cars.make,
      model: data.cars.model,
      year: data.cars.year,
      startDate: data.start_date,
      endDate: data.end_date,
      insuranceOption: data.insurance_option,
      senderName: data.profiles.display_name,
      recipientName: data.cars.profiles.display_name,
      recipient: ownerEmail.email,
      totalCredits: data.total_credits
    }, 'new_booking');

    return data;
  };

  const handleStripePayment = async (params: {
    user: any;
    carDetails: any;
    startDateTime: Date;
    endDateTime: Date;
    totalCredits: number;
    serviceFee: number;
    taxAmount: number;
    totalAmount: number;
  }) => {
    try {
      const stripe = await getStripe();
      if (!stripe) throw new Error('Stripe failed to load');

      const booking = await createBooking(params);
      
      toast.success("Payment successful! Booking created.");
      setTimeout(() => navigate(`/bookings/${booking.id}`), 1000);
      return booking; // Return the booking object for email sending
    } catch (error: any) {
      console.error('Payment/Booking failed:', error);
      toast.error(error?.message || "Payment failed. Please try again.");
      return null;
    }
  };

  return {
    insuranceOption,
    setInsuranceOption: (option: "own" | "coverage" | null) => {
      setInsuranceOption(option);
      // Reset insurance cost when switching to "own"
      if (option === "own") {
        setInsuranceCost(0);
      }
    },
    insuranceCost,
    isCalculatingInsurance,
    calculateInsurance,
    handleStripePayment
  };
};