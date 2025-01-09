import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/utils/dateUtils";
import { CarAvailability } from "@/types/car";
import { ScrollArea } from "@/components/ui/scroll-area";
import { addDays, isBefore, isToday, startOfDay, startOfTomorrow } from "date-fns";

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
  const handleStartDateTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStartDate = new Date(e.target.value);
    
    // Don't allow past dates
    const now = new Date();
    if (isBefore(newStartDate, startOfDay(now))) {
      return;
    }

    onStartDateTimeChange(newStartDate);

    // If end date is before new start date, update it to start date + 1 day
    if (isBefore(endDateTime, newStartDate)) {
      onEndDateTimeChange(addDays(newStartDate, 1));
    }
  };

  const handleEndDateTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEndDate = new Date(e.target.value);
    
    // Ensure end date is not before start date
    if (isBefore(newEndDate, startDateTime)) {
      return;
    }

    onEndDateTimeChange(newEndDate);
  };

  // Get minimum date-time for start (today or tomorrow if it's late in the day)
  const getMinStartDateTime = () => {
    const now = new Date();
    const tomorrow = startOfTomorrow();
    return isToday(now) ? now.toISOString().slice(0, 16) : tomorrow.toISOString().slice(0, 16);
  };

  // Get minimum date-time for end (start date + 1 day)
  const getMinEndDateTime = () => {
    return startDateTime.toISOString().slice(0, 16);
  };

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
            min={getMinStartDateTime()}
            onChange={handleStartDateTimeChange}
            className="mt-1 bg-white focus:ring-2 focus:ring-primary-accent focus:border-primary-accent"
            disabled={disabled}
          />
        </div>
        <div>
          <Label htmlFor="end-date">End Date and Time</Label>
          <Input
            type="datetime-local"
            id="end-date"
            value={endDateTime.toISOString().slice(0, 16)}
            min={getMinEndDateTime()}
            onChange={handleEndDateTimeChange}
            className="mt-1 bg-white focus:ring-2 focus:ring-primary-accent focus:border-primary-accent"
            disabled={disabled}
          />
        </div>
      </div>
    </Card>
  );
};