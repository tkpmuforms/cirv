import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Link } from "react-router-dom";

interface CreditIncentiveBannerProps {
  showLink?: boolean;
}

export const CreditIncentiveBanner = ({ showLink = false }: CreditIncentiveBannerProps) => {
  return (
    <Alert className="mb-6 bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200">
      <AlertCircle className="h-4 w-4 text-amber-600" />
      <AlertTitle className="text-amber-600">Earn Extra Credits!</AlertTitle>
      <AlertDescription className="text-amber-700">
        Set availability for your car for the first time and earn an additional 20 credits!
        {showLink && (
          <Link to="/my-cars" className="block mt-2 text-amber-600 hover:text-amber-700 underline">
            Go to My Cars to set availability
          </Link>
        )}
      </AlertDescription>
    </Alert>
  );
};