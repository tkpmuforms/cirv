import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/utils/formatters";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";

interface BookingSummaryProps {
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
}

export const BookingSummary = ({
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
}: BookingSummaryProps) => {
  const finalTotal = totalAmount + (insuranceOption === "coverage" ? insuranceCost : 0);

  return (
    <Card className="glass-card p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">Booking Summary</h2>
      <div className="space-y-3">
        <div className="flex justify-between">
          <span>Car</span>
          <span className="font-medium">{carName}</span>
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
        
        <div className="space-y-4">
          <h3 className="font-medium">Insurance Options</h3>
          <RadioGroup 
            value={insuranceOption || ""} 
            onValueChange={(value) => onInsuranceOptionChange(value as "own" | "coverage")}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="own" id="own" />
              <Label htmlFor="own">Use my own insurance</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="coverage" id="coverage" />
              <Label htmlFor="coverage">Let's get you covered</Label>
            </div>
          </RadioGroup>

          {insuranceOption === "own" && (
            <Alert className="bg-primary-light">
              <Info className="h-4 w-4" />
              <AlertDescription>
                We will verify your insurance coverage before releasing the check-in instructions.
              </AlertDescription>
            </Alert>
          )}

          {insuranceOption === "coverage" && (
            <div className="flex justify-between text-sm">
              <span>Insurance Coverage ({days} days)</span>
              <span className="font-medium">{formatCurrency(insuranceCost)}</span>
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 my-3"></div>
        
        <div className="flex justify-between">
          <span>Service Fee</span>
          <span className="font-medium">{formatCurrency(serviceFee)}</span>
        </div>
        <div className="flex justify-between">
          <span>Tax</span>
          <span className="font-medium">{formatCurrency(taxAmount)}</span>
        </div>
        {insuranceOption === "coverage" && (
          <div className="flex justify-between">
            <span>Insurance</span>
            <span className="font-medium">{formatCurrency(insuranceCost)}</span>
          </div>
        )}
        <div className="border-t border-gray-200 my-3"></div>
        <div className="flex justify-between text-lg font-semibold">
          <span>Total to Pay</span>
          <span>{formatCurrency(finalTotal)}</span>
        </div>
      </div>
    </Card>
  );
};