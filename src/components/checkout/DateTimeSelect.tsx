import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface DateTimeSelectProps {
  startDateTime: Date;
  endDateTime: Date;
  onStartDateTimeChange: (date: Date) => void;
  onEndDateTimeChange: (date: Date) => void;
  availability?: any[];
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
  return (
    <Card className="glass-card p-6 mb-6">
      <div className="space-y-4">
        <div>
          <Label htmlFor="start-date">Start Date and Time</Label>
          <Input
            type="datetime-local"
            id="start-date"
            value={startDateTime.toISOString().slice(0, 16)}
            onChange={(e) => onStartDateTimeChange(new Date(e.target.value))}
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
            onChange={(e) => onEndDateTimeChange(new Date(e.target.value))}
            className="mt-1"
            disabled={disabled}
          />
        </div>
      </div>
    </Card>
  );
};