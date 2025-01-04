import { TrendingDown } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { formatCurrency } from "@/utils/formatters";

interface SavingsComparisonProps {
  days: number;
  totalCredits: number;
  insuranceCost: number;
  totalAmount: number;
}

export const SavingsComparison = ({
  days,
  totalCredits,
  insuranceCost,
  totalAmount,
}: SavingsComparisonProps) => {
  // Calculate traditional rental cost (using credits as daily rate)
  const traditionalDailyRate = totalCredits / days;
  const traditionalTotalCost = (traditionalDailyRate * days) + insuranceCost;
  const savings = traditionalTotalCost - totalAmount;

  return (
    <Alert className="bg-green-50 border-green-100 mb-6">
      <div className="flex items-center gap-2 text-green-700 mb-2">
        <TrendingDown className="h-5 w-5" />
        <span className="font-semibold">Potential Savings with Our Platform</span>
      </div>
      
      <div className="space-y-1">
        <p className="text-sm line-through text-gray-500">
          Traditional rental: {formatCurrency(traditionalTotalCost)}
        </p>
        <p className="text-sm font-medium text-gray-900">
          Our platform: {formatCurrency(totalAmount)}
        </p>
        <p className="text-sm font-semibold text-green-600">
          You save: {formatCurrency(savings)}!
        </p>
      </div>
    </Alert>
  );
};