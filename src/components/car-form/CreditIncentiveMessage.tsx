import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

interface CreditIncentiveMessageProps {
  carDetails: {
    make?: string;
    model?: string;
    year?: number;
    bodyStyle?: string;
    fuelType?: string;
    transmission?: string;
  };
}

export const CreditIncentiveMessage = ({ carDetails }: CreditIncentiveMessageProps) => {
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    const calculateCredits = async () => {
      if (carDetails.make && carDetails.model && carDetails.year) {
        setCredits(5);
      }
    };

    calculateCredits();
  }, [carDetails]);

  return (
    <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-4 rounded-lg border border-primary/20 shadow-sm">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-primary">Earn Credits When You List!</h3>
      </div>
      <p className="mt-2 text-sm text-gray-600">
        Complete your listing and get {credits ? <span className="font-semibold text-primary">{credits} free credits</span> : 'credits'} you can use towards your first trip! Earn 1 credit per day when your car is booked. A detailed listing boosts your chances! Set Availability, Approve Rentals, and Start Earning!
      </p>
    </div>
  );
};