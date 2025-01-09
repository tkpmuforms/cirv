import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/utils/dateUtils";
import { CarAvailability } from "@/types/car";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { addDays, isBefore, startOfDay } from "date-fns";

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
  const handleStartDateChange = (date: Date | undefined) => {
    if (!date) return;
    
    const now = new Date();
    now.setSeconds(0, 0);
    
    // Keep the time from the current startDateTime
    date.setHours(startDateTime.getHours(), startDateTime.getMinutes(), 0, 0);
    
    if (isBefore(date, startOfDay(now))) {
      toast.error("Cannot select a past date");
      return;
    }
    
    if (date > endDateTime) {
      // If start date is after end date, set end date to start date + 1 day
      const newEndDate = new Date(date);
      newEndDate.setDate(date.getDate() + 1);
      onEndDateTimeChange(newEndDate);
    }
    
    onStartDateTimeChange(date);
  };

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [hours, minutes] = e.target.value.split(":").map(Number);
    const newDateTime = new Date(startDateTime);
    newDateTime.setHours(hours, minutes, 0, 0);
    
    const now = new Date();
    if (newDateTime < now) {
      toast.error("Cannot select a past time");
      return;
    }
    
    if (newDateTime > endDateTime) {
      const newEndDateTime = new Date(newDateTime);
      newEndDateTime.setHours(newDateTime.getHours() + 1);
      onEndDateTimeChange(newEndDateTime);
    }
    
    onStartDateTimeChange(newDateTime);
  };

  const handleEndDateChange = (date: Date | undefined) => {
    if (!date) return;
    
    // Keep the time from the current endDateTime
    date.setHours(endDateTime.getHours(), endDateTime.getMinutes(), 0, 0);
    
    if (date < startDateTime) {
      toast.error("End date cannot be before start date");
      return;
    }
    
    onEndDateTimeChange(date);
  };

  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [hours, minutes] = e.target.value.split(":").map(Number);
    const newDateTime = new Date(endDateTime);
    newDateTime.setHours(hours, minutes, 0, 0);
    
    if (newDateTime <= startDateTime) {
      toast.error("End time must be after start time");
      return;
    }
    
    onEndDateTimeChange(newDateTime);
  };

  return (
    <Card className="glass-card p-6 mb-6">
      {availability && availability.length > 0 && (
        <div className="mb-4 py-3">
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
        <div className="space-y-2">
          <Label>Start Date</Label>
          <div className="flex flex-col sm:flex-row gap-4">
            <Calendar
              mode="single"
              selected={startDateTime}
              onSelect={handleStartDateChange}
              disabled={(date) => isBefore(date, startOfDay(new Date()))}
              className="rounded-md border"
            />
            <div className="flex-1">
              <Label htmlFor="start-time">Start Time</Label>
              <Input
                type="time"
                id="start-time"
                value={`${String(startDateTime.getHours()).padStart(2, '0')}:${String(startDateTime.getMinutes()).padStart(2, '0')}`}
                onChange={handleStartTimeChange}
                className="mt-1"
                disabled={disabled}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label>End Date</Label>
          <div className="flex flex-col sm:flex-row gap-4">
            <Calendar
              mode="single"
              selected={endDateTime}
              onSelect={handleEndDateChange}
              disabled={(date) => isBefore(date, startOfDay(startDateTime))}
              className="rounded-md border"
            />
            <div className="flex-1">
              <Label htmlFor="end-time">End Time</Label>
              <Input
                type="time"
                id="end-time"
                value={`${String(endDateTime.getHours()).padStart(2, '0')}:${String(endDateTime.getMinutes()).padStart(2, '0')}`}
                onChange={handleEndTimeChange}
                className="mt-1"
                disabled={disabled}
              />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
