import { Sparkles } from "lucide-react";
import { calculateCarCredits } from "@/utils/carValuation";
import { supabase } from "@/lib/supabase";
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
        const calculatedCredits = await calculateCarCredits({
          make: capitalizeFirstLetter(carDetails.make),
          model: carDetails.model,
          year: carDetails.year,
          bodyStyle: carDetails.bodyStyle,
          fuelType: carDetails.fuelType,
          transmission: carDetails.transmission,
        }, supabase);
        setCredits(calculatedCredits);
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
      Complete your listing to receive {credits ? <span className="font-semibold text-primary">{credits} credits</span> : 'credits'} to book other cars, and each time someone books your car, you'll earn the same amount in credits. Providing a detailed listing increases your chances of success!
      </p>
    </div>
  );
};

function capitalizeFirstLetter(make: string): string {
  throw new Error("Function not implemented.");
}
