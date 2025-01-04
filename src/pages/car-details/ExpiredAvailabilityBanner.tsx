import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Link } from "react-router-dom";

export const ExpiredAvailabilityBanner = () => {
  return (
    <Alert className="mb-6 bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200">
      <AlertCircle className="h-4 w-4 text-amber-600" />
      <AlertTitle className="text-amber-600">Availability Expired!</AlertTitle>
      <AlertDescription className="text-amber-700">
        All availability periods for your car have expired. Add new dates to make your car available for booking.
        <Link to="/my-cars" className="block mt-2 text-amber-600 hover:text-amber-700 underline">
          Update availability
        </Link>
      </AlertDescription>
    </Alert>
  );
};