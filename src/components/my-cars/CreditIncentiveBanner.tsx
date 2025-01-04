import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { AvailabilityDialog } from "./AvailabilityDialog";
import { useQueryClient } from "@tanstack/react-query";

interface CreditIncentiveBannerProps {
  showLink?: boolean;
  carId?: string;
  onUpdate?: () => void;
}

export const CreditIncentiveBanner = ({ showLink = false, carId, onUpdate }: CreditIncentiveBannerProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const handleUpdate = () => {
    onUpdate?.();
    setIsDialogOpen(false);
    queryClient.invalidateQueries({ queryKey: ['cars'] });
  };

  return (
    <>
      <Alert className="mb-6 bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200">
        <AlertCircle className="h-4 w-4 text-amber-600" />
        <AlertTitle className="text-amber-600">Set Availability & Earn Credits!</AlertTitle>
        <AlertDescription className="text-amber-700">
          You haven't set any availability for this car, people cannot book rides and you will not earn credits.
          {showLink && carId && (
            <Button 
              variant="link" 
              className="block mt-2 text-amber-600 hover:text-amber-700 p-0 h-auto font-normal underline"
              onClick={() => setIsDialogOpen(true)}
            >
              Set availability
            </Button>
          )}
        </AlertDescription>
      </Alert>

      {carId && (
        <AvailabilityDialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          carId={carId}
          onUpdate={handleUpdate}
        />
      )}
    </>
  );
};