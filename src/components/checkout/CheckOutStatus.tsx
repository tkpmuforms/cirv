
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle, Clock } from "lucide-react";
import { addHours, isBefore, differenceInHours } from "date-fns";
import { useState } from "react";
import { CheckOutForm } from "./CheckOutForm";

interface CheckOutStatusProps {
  bookingId: string;
  endDate: string;
  carDetails: any;
  status: string;
  totalCredits: number;
  renterId: string;
  startDate: string;
  checkedOutAt?: string;
}

export const CheckOutStatus = ({ 
  bookingId, 
  endDate, 
  carDetails,
  status,
  totalCredits,
  renterId,
  startDate,
  checkedOutAt
}: CheckOutStatusProps) => {
  const [showForm, setShowForm] = useState(false);

  if (status !== 'checked-in' && status !== 'checked-out') {
    return null;
  }
  
  if (status === 'checked-out' || checkedOutAt) {
    return (
      <Alert className="bg-green-50 border-green-200">
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800">
          Check-out completed successfully on {new Date(checkedOutAt || '').toLocaleString()}
        </AlertDescription>
      </Alert>
    );
  }

  const now = new Date();
  const end = new Date(endDate);
  const twoHoursBeforeEnd = addHours(end, -2);
  const hoursUntilCheckout = differenceInHours(end, now);
  
  // Show checkout option if within 2 hours of end time or after end time
  const canCheckout = isBefore(twoHoursBeforeEnd, now);
  
  if (!canCheckout) {
    return (
      <Alert>
        <Clock className="h-4 w-4" />
        <AlertDescription>
          Check-out will be available 2 hours before your rental ends ({twoHoursBeforeEnd.toLocaleString()})
        </AlertDescription>
      </Alert>
    );
  }
  
  if (hoursUntilCheckout < 0) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Your rental has ended. Please complete the check-out process immediately.
          {!showForm && (
            <Button 
              variant="outline"
              className="mt-2 w-full"
              onClick={() => setShowForm(true)}
            >
              Complete Check-out
            </Button>
          )}
        </AlertDescription>
        {showForm && (
          <div className="mt-4">
            <CheckOutForm 
              bookingId={bookingId}
              carDetails={carDetails}
              startDate={startDate}
              endDate={endDate}
              totalCredits={totalCredits}
              renterId={renterId}
              onCompleted={() => setShowForm(false)}
            />
          </div>
        )}
      </Alert>
    );
  }
  
  return (
    <Alert className="bg-blue-50 border-blue-200">
      <Clock className="h-4 w-4 text-blue-600" />
      <AlertDescription className="text-blue-800">
        Your rental ends in {hoursUntilCheckout > 1 ? `${Math.floor(hoursUntilCheckout)} hours` : 'less than 1 hour'}.
        Check-out is now available.
        {!showForm && (
          <Button 
            variant="outline"
            className="mt-2 w-full"
            onClick={() => setShowForm(true)}
          >
            Complete Check-out
          </Button>
        )}
      </AlertDescription>
      {showForm && (
        <div className="mt-4">
          <CheckOutForm 
            bookingId={bookingId}
            carDetails={carDetails}
            startDate={startDate}
            endDate={endDate}
            totalCredits={totalCredits}
            renterId={renterId}
            onCompleted={() => setShowForm(false)}
          />
        </div>
      )}
    </Alert>
  );
};
