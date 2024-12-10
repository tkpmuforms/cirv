import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/utils/formatters";

interface BookingSummaryProps {
  carName: string;
  days: number;
  totalCredits: number;
  remainingCredits: number;
  serviceFee: number;
  taxAmount: number;
  totalAmount: number;
}

export const BookingSummary = ({
  carName,
  days,
  totalCredits,
  remainingCredits,
  serviceFee,
  taxAmount,
  totalAmount,
}: BookingSummaryProps) => {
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
        <div className="flex justify-between">
          <span>Service Fee</span>
          <span className="font-medium">{formatCurrency(serviceFee)}</span>
        </div>
        <div className="flex justify-between">
          <span>Tax</span>
          <span className="font-medium">{formatCurrency(taxAmount)}</span>
        </div>
        <div className="border-t border-gray-200 my-3"></div>
        <div className="flex justify-between text-lg font-semibold">
          <span>Total to Pay</span>
          <span>{formatCurrency(totalAmount)}</span>
        </div>
      </div>
    </Card>
  );
};