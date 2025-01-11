import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/utils/dateUtils";
import { CarAvailability } from "@/types/car";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { isBefore, startOfDay, differenceInDays, isAfter } from "date-fns";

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
    
    date.setHours(startDateTime.getHours(), startDateTime.getMinutes(), 0, 0);
    
    if (isBefore(date, startOfDay(now))) {
      toast.error("Cannot select a past date");
      return;
    }

    const newEndDate = new Date(endDateTime);

    if (isAfter(date, startOfDay(newEndDate))) {
      newEndDate.setDate(date.getDate() + 1);
      console.log(date.getDate() + 1);
      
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
    
    const newEndDateTime = new Date(endDateTime);
    if (newDateTime >= endDateTime || differenceInDays(endDateTime, newDateTime) < 1) {
      newEndDateTime.setDate(newDateTime.getDate() + 1);
      newEndDateTime.setHours(newDateTime.getHours(), newDateTime.getMinutes(), 0, 0);
      onEndDateTimeChange(newEndDateTime);
    }
    
    onStartDateTimeChange(newDateTime);
  };

  const handleEndDateChange = (date: Date | undefined) => {
    if (!date) return;
    
    date.setHours(endDateTime.getHours(), endDateTime.getMinutes(), 0, 0);
    
    if (date <= startDateTime || differenceInDays(date, startDateTime) < 1) {
      toast.error("End date must be at least 1 day after start date");
      return;
    }
    
    onEndDateTimeChange(date);
  };

  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [hours, minutes] = e.target.value.split(":").map(Number);
    const newDateTime = new Date(endDateTime);
    newDateTime.setHours(hours, minutes, 0, 0);
    
    if (newDateTime <= startDateTime || differenceInDays(newDateTime, startDateTime) < 1) {
      toast.error("End time must be at least 1 day after start time");
      return;
    }
    
    onEndDateTimeChange(newDateTime);
  };

  return (
    <Card className="glass-card p-3 mb-6">
      {availability && availability.length > 0 && (
        <div className="mb-4 py-3">
          <Label>Availability Window</Label>
          <ScrollArea className="h-24 rounded-md border p-1">
            {availability.map((period) => (
              <div key={period.id} className="text-sm text-gray-600 py-1">
                {formatDate(period.start_date)} - {formatDate(period.end_date)}
              </div>
            ))}
          </ScrollArea>
        </div>
      )}
      
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Start Date</Label>
            <Calendar
              mode="single"
              selected={startDateTime}
              onSelect={handleStartDateChange}
              disabled={(date) => isBefore(date, startOfDay(new Date()))}
              className="rounded-md border"
            />
            <div className="mt-2">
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

          <div className="space-y-2">
            <Label>End Date</Label>
            <Calendar
              mode="single"
              selected={endDateTime}
              onSelect={handleEndDateChange}
              disabled={(date) => isBefore(date, startOfDay(startDateTime))}
              className="rounded-md border"
            />
            <div className="mt-2">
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