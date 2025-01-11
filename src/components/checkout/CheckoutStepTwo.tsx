import { BookingSummary } from "@/components/checkout/BookingSummary";
import { PaymentMethods } from "@/components/checkout/PaymentMethods";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { SavingsComparison } from "./SavingsComparison";

interface CheckoutStepTwoProps {
  carName: string;
  days: number;
  totalCredits: number;
  remainingCredits: number;
  serviceFee: number;
  taxAmount: number;
  totalAmount: number;
  insuranceOption: "own" | "coverage" | null;
  insuranceCost: number;
  onInsuranceOptionChange: (value: "own" | "coverage") => void;
  onPayment: () => Promise<void>;
  onBack: () => void;
  carId: string;
  startDate: Date;
  endDate: Date;
  isCalculatingInsurance: boolean;
}

export const CheckoutStepTwo = ({
  carName,
  days,
  totalCredits,
  remainingCredits,
  serviceFee,
  taxAmount,
  totalAmount,
  insuranceOption,
  insuranceCost,
  onInsuranceOptionChange,
  onPayment,
  onBack,
  carId,
  startDate,
  endDate,
  isCalculatingInsurance,
}: CheckoutStepTwoProps) => {
  const hasInsufficientCredits = remainingCredits < 0;
console.log(insuranceOption);

  return (
    <div>
      <Button
        variant="ghost"
        className="mb-6 hover:bg-transparent"
        onClick={onBack}
        disabled={isCalculatingInsurance}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <div className="space-y-6">
        <BookingSummary
          carName={carName}
          days={days}
          totalCredits={totalCredits}
          remainingCredits={remainingCredits}
          serviceFee={serviceFee}
          taxAmount={taxAmount}
          totalAmount={totalAmount}
          insuranceOption={insuranceOption}
          insuranceCost={insuranceCost}
          onInsuranceOptionChange={onInsuranceOptionChange}
          disabled={isCalculatingInsurance}
        />

        {
          insuranceOption && 
          <SavingsComparison
          days={days}
          totalCredits={totalCredits}
          insuranceCost={insuranceCost}
          totalAmount={totalAmount}
        />
        }

        <PaymentMethods
          onPayment={onPayment}
          disabled={hasInsufficientCredits || !insuranceOption || isCalculatingInsurance}
          carId={carId}
          startDate={startDate}
          endDate={endDate}
        />
      </div>
    </div>
  );
};