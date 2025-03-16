
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowRight, ClipboardCheck, ClockIcon, AlertTriangle } from "lucide-react";
import { formatDistance } from "date-fns";
import { CheckInForm } from "./CheckInForm";

interface CheckInStatusProps {
  bookingId: string;
  startDate: string;
  carDetails: {
    id: string;
    make: string;
    model: string;
    year: number;
  };
  status: string;
  checkedInAt?: string;
}

export function CheckInStatus({ 
  bookingId, 
  startDate, 
  carDetails, 
  status, 
  checkedInAt 
}: CheckInStatusProps) {
  const [showCheckIn, setShowCheckIn] = useState(false);
  
  const startDateTime = new Date(startDate);
  const now = new Date();
  
  // Calculate deadline (12 hours from start time)
  const deadline = new Date(startDateTime);
  deadline.setHours(deadline.getHours() + 12);
  
  const isPastDeadline = now > deadline;
  const isBeforeStartTime = now < startDateTime;
  
  // Calculate time remaining until deadline
  const timeUntilStart = formatDistance(startDateTime, now, { addSuffix: true });
  const timeUntilDeadline = formatDistance(deadline, now, { addSuffix: true });
  
  // Check if already checked in
  const isCheckedIn = status === 'checked-in' || !!checkedInAt;
  
  // Only allow check-in between start time and deadline
  const canCheckIn = !isCheckedIn && !isBeforeStartTime && !isPastDeadline;
  
  // Handle completed check-in
  const handleCheckInComplete = () => {
    setShowCheckIn(false);
  };
  
  let statusIcon = <ClockIcon className="h-5 w-5 text-gray-400" />;
  let statusColor = "text-gray-500";
  let statusText = "Pending";
  
  if (isCheckedIn) {
    statusIcon = <ClipboardCheck className="h-5 w-5 text-green-500" />;
    statusColor = "text-green-500";
    statusText = "Completed";
  } else if (isPastDeadline) {
    statusIcon = <AlertTriangle className="h-5 w-5 text-red-500" />;
    statusColor = "text-red-500";
    statusText = "Missed";
  }

  return (
    <>
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium">Check-in Required</h3>
            <p className="text-sm text-gray-500">
              You must check-in within 12 hours of your trip start time.
            </p>
          </div>
          <div className={`flex items-center gap-1 font-medium ${statusColor}`}>
            {statusIcon}
            <span>{statusText}</span>
          </div>
        </div>
        
        <div className="mt-3 space-y-2">
          {!isCheckedIn && (
            <div className="flex items-center text-sm">
              <ClockIcon className="h-4 w-4 mr-2 text-amber-500" />
              {isBeforeStartTime ? (
                <span>Trip starts {timeUntilStart}</span>
              ) : isPastDeadline ? (
                <span className="text-red-500">Check-in deadline passed! Contact support immediately.</span>
              ) : (
                <span>Check-in deadline {timeUntilDeadline}</span>
              )}
            </div>
          )}
          
          {isCheckedIn && checkedInAt && (
            <div className="text-sm">
              <span className="text-gray-600">Checked in: </span>
              <span>{new Date(checkedInAt).toLocaleString()}</span>
            </div>
          )}
          
          {!isCheckedIn && (
            <div className="flex justify-end mt-4">
              <Button
                variant={canCheckIn ? "default" : "outline"}
                disabled={!canCheckIn}
                onClick={() => setShowCheckIn(true)}
                className="gap-1"
              >
                Start Check-in
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
      
      <Dialog open={showCheckIn} onOpenChange={setShowCheckIn}>
        <DialogContent className="sm:max-w-3xl bg-white">
          <DialogHeader>
            <DialogTitle></DialogTitle>
          </DialogHeader>
          <CheckInForm 
            bookingId={bookingId}
            carDetails={carDetails}
            onComplete={handleCheckInComplete}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
