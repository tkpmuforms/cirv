import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";

interface DateTimeSelectProps {
  startDateTime: Date;
  endDateTime: Date;
  onStartDateTimeChange: (date: Date) => void;
  onEndDateTimeChange: (date: Date) => void;
}

export const DateTimeSelect = ({
  startDateTime,
  endDateTime,
  onStartDateTimeChange,
  onEndDateTimeChange,
}: DateTimeSelectProps) => {
  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <Label>Start Date</Label>
        <div className="p-4 border rounded-lg">
          <Calendar
            mode="single"
            selected={startDateTime}
            onSelect={(date) => date && onStartDateTimeChange(date)}
            className="w-full"
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label>End Date</Label>
        <div className="p-4 border rounded-lg">
          <Calendar
            mode="single"
            selected={endDateTime}
            onSelect={(date) => date && onEndDateTimeChange(date)}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
};