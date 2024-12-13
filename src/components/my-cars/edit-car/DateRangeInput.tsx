import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addMinutes, isBefore, isToday, startOfDay } from "date-fns";

interface DateRangeInputProps {
  index: number;
  range: { startDate: Date; endDate: Date };
  onUpdate: (index: number, field: 'startDate' | 'endDate', value: Date) => void;
}

export const DateRangeInput = ({ index, range, onUpdate }: DateRangeInputProps) => {
  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [hours, minutes] = e.target.value.split(":").map(Number);
    const newDateTime = new Date(range.startDate);
    newDateTime.setHours(hours, minutes, 0, 0);

    // Don't allow past times for today
    const now = new Date();
    if (isToday(newDateTime) && isBefore(newDateTime, now)) {
      const currentHours = now.getHours();
      const currentMinutes = now.getMinutes();
      newDateTime.setHours(currentHours, currentMinutes, 0, 0);
    }

    onUpdate(index, 'startDate', newDateTime);

    // Ensure end date is after start date
    if (range.endDate <= newDateTime) {
      const newEndDateTime = addMinutes(newDateTime, 30);
      onUpdate(index, 'endDate', newEndDateTime);
    }
  };

  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [hours, minutes] = e.target.value.split(":").map(Number);
    const newDateTime = new Date(range.endDate);
    newDateTime.setHours(hours, minutes, 0, 0);

    if (newDateTime <= range.startDate) {
      const minEndDateTime = addMinutes(range.startDate, 30);
      onUpdate(index, 'endDate', minEndDateTime);
    } else {
      onUpdate(index, 'endDate', newDateTime);
    }
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <Label className="block text-sm font-medium mb-2">Start Date</Label>
        <Calendar
          mode="single"
          selected={range.startDate}
          onSelect={(date) => date && onUpdate(index, 'startDate', date)}
          disabled={(date) => {
            const now = new Date();
            return isBefore(date, startOfDay(now));
          }}
          className="rounded-md border"
        />
        <div className="mt-2">
          <Label className="block text-sm font-medium mb-1">Start Time</Label>
          <Input
            type="time"
            value={`${String(range.startDate.getHours()).padStart(2, '0')}:${String(range.startDate.getMinutes()).padStart(2, '0')}`}
            onChange={handleStartTimeChange}
            className="mt-1"
          />
        </div>
      </div>

      <div>
        <Label className="block text-sm font-medium mb-2">End Date</Label>
        <Calendar
          mode="single"
          selected={range.endDate}
          onSelect={(date) => date && onUpdate(index, 'endDate', date)}
          disabled={(date) => isBefore(startOfDay(date), startOfDay(range.startDate))}
          className="rounded-md border"
        />
        <div className="mt-2">
          <Label className="block text-sm font-medium mb-1">End Time</Label>
          <Input
            type="time"
            value={`${String(range.endDate.getHours()).padStart(2, '0')}:${String(range.endDate.getMinutes()).padStart(2, '0')}`}
            onChange={handleEndTimeChange}
            className="mt-1"
          />
        </div>
      </div>
    </div>
  );
};