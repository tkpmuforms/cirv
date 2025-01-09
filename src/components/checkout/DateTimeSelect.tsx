import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/utils/dateUtils";
import { CarAvailability } from "@/types/car";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

interface DateTimeSelectProps {
  startDateTime: Date;
  endDateTime: Date;
  onStartDateTimeChange: (date: Date) => void;
  onEndDateTimeChange: (date: Date) => void;
  availability?: CarAvailability[];
  disabled?: boolean;
}

export const DateTimeSelect = ({
  startDateTime,
  endDateTime,
  onStartDateTimeChange,
  onEndDateTimeChange,
  availability,
  disabled = false,
}: DateTimeSelectProps) => {
  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStartDate = new Date(e.target.value);
    const now = new Date();
    now.setSeconds(0, 0); // Reset seconds and milliseconds for accurate comparison
    
    // Validate that date is not in the past
    if (newStartDate < now) {
      toast.error("Cannot select a past date");
      return;
    }
    
    // Validate that start date is not after end date
    if (newStartDate > endDateTime) {
      toast.error("Start date cannot be after end date");
      return;
    }
    
    onStartDateTimeChange(newStartDate);
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEndDate = new Date(e.target.value);
    const now = new Date();
    now.setSeconds(0, 0); // Reset seconds and milliseconds for accurate comparison
    
    // Validate that date is not in the past
    if (newEndDate < now) {
      toast.error("Cannot select a past date");
      return;
    }
    
    // Validate that end date is not before start date
    if (newEndDate < startDateTime) {
      toast.error("End date cannot be before start date");
      return;
    }
    
    onEndDateTimeChange(newEndDate);
  };

  // Get current date-time string for min attribute
  const now = new Date();
  const minDateTime = now.toISOString().slice(0, 16);

  return (
    <Card className="glass-card p-6 mb-6">
      {availability && availability.length > 0 && (
        <div className="mb-4">
          <Label>Availability Window</Label>
          <ScrollArea className="h-24 rounded-md border p-2">
            {availability.map((period) => (
              <div key={period.id} className="text-sm text-gray-600 py-1">
                {formatDate(period.start_date)} - {formatDate(period.end_date)}
              </div>
            ))}
          </ScrollArea>
        </div>
      )}
      
      <div className="space-y-4">
        <div>
          <Label htmlFor="start-date">Start Date and Time</Label>
          <Input
            type="datetime-local"
            id="start-date"
            value={startDateTime.toISOString().slice(0, 16)}
            onChange={handleStartDateChange}
            min={minDateTime}
            className="mt-1"
            disabled={disabled}
          />
        </div>
        <div>
          <Label htmlFor="end-date">End Date and Time</Label>
          <Input
            type="datetime-local"
            id="end-date"
            value={endDateTime.toISOString().slice(0, 16)}
            onChange={handleEndDateChange}
            min={minDateTime}
            className="mt-1"
            disabled={disabled}
          />
        </div>
      </div>
    </Card>
  );
};