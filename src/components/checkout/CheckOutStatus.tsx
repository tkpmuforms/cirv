
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle, Clock } from "lucide-react";
import { addHours, isBefore, isAfter, differenceInHours } from "date-fns";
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
  refetch?: () => void; // Add refetch prop
}

export const CheckOutStatus = ({ 
  bookingId, 
  endDate, 
  carDetails,
  status,
  totalCredits,
  renterId,
  startDate,
  checkedOutAt,
  refetch // Add refetch to destructuring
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
  const twentyFourHoursAfterEnd = addHours(end, 24);
  const hoursUntilCheckout = differenceInHours(end, now);
  const hoursAfterEnd = differenceInHours(now, end);
  
  // Show checkout option if within 2 hours before end or up to 24 hours after end
  const canCheckout = (isBefore(twoHoursBeforeEnd, now) && isBefore(now, twentyFourHoursAfterEnd));
  
  if (!canCheckout && isBefore(now, twoHoursBeforeEnd)) {
    return (
      <Alert>
        <Clock className="h-4 w-4" />
        <AlertDescription>
          Check-out will be available 2 hours before your rental ends ({twoHoursBeforeEnd.toLocaleString()})
        </AlertDescription>
      </Alert>
    );
  }
  
  if (!canCheckout && isAfter(now, twentyFourHoursAfterEnd)) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Your checkout window has expired. The rental ended over 24 hours ago. Please contact support immediately.
        </AlertDescription>
      </Alert>
    );
  }
  
  let statusMessage = "";
  if (hoursUntilCheckout > 0) {
    statusMessage = `Your rental ends in ${hoursUntilCheckout > 1 ? `${Math.floor(hoursUntilCheckout)} hours` : 'less than 1 hour'}.`;
  } else if (hoursAfterEnd > 0) {
    statusMessage = `Your rental ended ${hoursAfterEnd > 1 ? `${Math.floor(hoursAfterEnd)} hours ago` : 'less than 1 hour ago'}.`;
  }
  
  const alertVariant = hoursAfterEnd > 0 ? "destructive" : "default";
  const alertClass = hoursAfterEnd > 0 
    ? "bg-red-50 border-red-200" 
    : "bg-blue-50 border-blue-200";
  const textClass = hoursAfterEnd > 0 
    ? "text-red-800" 
    : "text-blue-800";
  const iconClass = hoursAfterEnd > 0 
    ? "text-red-600" 
    : "text-blue-600";
  
  return (
    <Alert className={alertClass} variant={alertVariant === "destructive" ? "destructive" : undefined}>
      <Clock className={`h-4 w-4 ${iconClass}`} />
      <AlertDescription className={textClass}>
        {statusMessage}
        {hoursAfterEnd > 0 && hoursAfterEnd <= 24 && (
          <span className="block mt-1">
            Please complete your check-out within {24 - Math.floor(hoursAfterEnd)} hours.
          </span>
        )}
        Check-out is available now.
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
            refetch={refetch} // Pass the refetch function
          />
        </div>
      )}
    </Alert>
  );
};
