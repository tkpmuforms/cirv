import { DateTimeSelect } from "@/components/checkout/DateTimeSelect";
import { SavingsComparison } from "@/components/checkout/SavingsComparison";
import { Button } from "@/components/ui/button";
import { CarAvailability } from "@/types/car";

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
  isCalculatingInsurance: boolean;
}

export const CheckoutStepOne = ({
  startDateTime,
  endDateTime,
  onStartDateTimeChange,
  onEndDateTimeChange,
  availability,
  days,
  totalCredits,
  insuranceCost,
  totalAmount,
  onNext,
  isCalculatingInsurance,
}: CheckoutStepOneProps) => {
  return (
    <div className="space-y-6">
      <DateTimeSelect
        startDateTime={startDateTime}
        endDateTime={endDateTime}
        onStartDateTimeChange={onStartDateTimeChange}
        onEndDateTimeChange={onEndDateTimeChange}
        availability={availability}
        disabled={isCalculatingInsurance}
      />

      <SavingsComparison
        days={days}
        totalCredits={totalCredits}
        insuranceCost={insuranceCost}
        totalAmount={totalAmount}
      />

      <div className="flex justify-end">
        <Button 
          onClick={onNext}
          className="premium-button"
          disabled={isCalculatingInsurance}
        >
          Continue to Payment
        </Button>
      </div>
    </div>
  );
};