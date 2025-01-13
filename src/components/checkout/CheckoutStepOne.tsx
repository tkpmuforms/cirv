import { DateTimeSelect } from "@/components/checkout/DateTimeSelect";
import { SavingsComparison } from "@/components/checkout/SavingsComparison";
import { Button } from "@/components/ui/button";
import { CarAvailability } from "@/types/car";
import { ArrowLeft } from "lucide-react";

interface CheckoutStepOneProps {
  startDateTime: Date;
  endDateTime: Date;
  onStartDateTimeChange: (date: Date) => void;
  onEndDateTimeChange: (date: Date) => void;
  availability?: CarAvailability[];
  days: number;
  totalCredits: number;
  insuranceCost: number;
  totalAmount: number;
  onNext: () => void;
  onBack: () => void;
  isCalculatingInsurance: boolean;
}

export const CheckoutStepOne = ({
  startDateTime,
  endDateTime,
  onStartDateTimeChange,
  onEndDateTimeChange,
  availability,
  onNext,
  onBack,
  isCalculatingInsurance,
}: CheckoutStepOneProps) => {
  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        className="mb-6 hover:bg-transparent"
        onClick={onBack}
        disabled={isCalculatingInsurance}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <DateTimeSelect
        startDateTime={startDateTime}
        endDateTime={endDateTime}
        onStartDateTimeChange={onStartDateTimeChange}
        onEndDateTimeChange={onEndDateTimeChange}
        availability={availability}
        disabled={isCalculatingInsurance}
      />

      <div className="flex justify-end">
        <Button 
          onClick={onNext}
          className="premium-button"
          disabled={isCalculatingInsurance}
        >
          Proceed to Checkout
        </Button>
      </div>
    </div>
  );
};