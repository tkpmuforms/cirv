import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { addMinutes } from "date-fns";

interface DateTimeSelectProps {
  onStartDateTimeChange: (date: Date) => void;
  onEndDateTimeChange: (date: Date) => void;
  startDateTime: Date;
  endDateTime: Date;
}

export const DateTimeSelect = ({
  onStartDateTimeChange,
  onEndDateTimeChange,
  startDateTime,
  endDateTime,
}: DateTimeSelectProps) => {
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:00");

  const handleStartDateSelect = (date: Date | undefined) => {
    if (!date) return;
    const [hours, minutes] = startTime.split(":").map(Number);
    const newDateTime = new Date(date);
    newDateTime.setHours(hours, minutes, 0, 0); // Set seconds and milliseconds to 0
    onStartDateTimeChange(newDateTime);

    // If end date is before new start date, update it
    if (endDateTime <= newDateTime) {
      const newEndDateTime = addMinutes(newDateTime, 30); // Add 30 minutes minimum
      onEndDateTimeChange(newEndDateTime);
      const newEndTime = `${String(newEndDateTime.getHours()).padStart(2, '0')}:${String(newEndDateTime.getMinutes()).padStart(2, '0')}`;
      setEndTime(newEndTime);
    }
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    if (!date) return;
    const [hours, minutes] = endTime.split(":").map(Number);
    const newDateTime = new Date(date);
    newDateTime.setHours(hours, minutes, 0, 0); // Set seconds and milliseconds to 0
    
    // Ensure end time is after start time
    if (newDateTime <= startDateTime) {
      const minEndDateTime = addMinutes(startDateTime, 30);
      onEndDateTimeChange(minEndDateTime);
      const newEndTime = `${String(minEndDateTime.getHours()).padStart(2, '0')}:${String(minEndDateTime.getMinutes()).padStart(2, '0')}`;
      setEndTime(newEndTime);
    } else {
      onEndDateTimeChange(newDateTime);
    }
  };

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    setStartTime(newTime);
    const [hours, minutes] = newTime.split(":").map(Number);
    const newDateTime = new Date(startDateTime);
    newDateTime.setHours(hours, minutes, 0, 0);
    onStartDateTimeChange(newDateTime);

    // If end time is before new start time, update it
    if (endDateTime <= newDateTime) {
      const newEndDateTime = addMinutes(newDateTime, 30);
      onEndDateTimeChange(newEndDateTime);
      const newEndTime = `${String(newEndDateTime.getHours()).padStart(2, '0')}:${String(newEndDateTime.getMinutes()).padStart(2, '0')}`;
      setEndTime(newEndTime);
    }
  };

  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    setEndTime(newTime);
    const [hours, minutes] = newTime.split(":").map(Number);
    const newDateTime = new Date(endDateTime);
    newDateTime.setHours(hours, minutes, 0, 0);

    // Ensure end time is after start time
    if (newDateTime <= startDateTime) {
      const minEndDateTime = addMinutes(startDateTime, 30);
      onEndDateTimeChange(minEndDateTime);
      const newEndTime = `${String(minEndDateTime.getHours()).padStart(2, '0')}:${String(minEndDateTime.getMinutes()).padStart(2, '0')}`;
      setEndTime(newEndTime);
    } else {
      onEndDateTimeChange(newDateTime);
    }
  };

  return (
    <Card className="glass-card p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">Select Dates and Times</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <Label>Pickup Date</Label>
            <Calendar
              mode="single"
              selected={startDateTime}
              onSelect={handleStartDateSelect}
              className="rounded-md border"
              disabled={(date) => date < new Date()}
            />
          </div>
          <div>
            <Label>Pickup Time</Label>
            <Input
              type="time"
              value={startTime}
              onChange={handleStartTimeChange}
              className="mt-1"
            />
          </div>
        </div>
        
        <div className="space-y-4">
          <div>
            <Label>Return Date</Label>
            <Calendar
              mode="single"
              selected={endDateTime}
              onSelect={handleEndDateSelect}
              className="rounded-md border"
              disabled={(date) => date <= startDateTime}
            />
          </div>
          <div>
            <Label>Return Time</Label>
            <Input
              type="time"
              value={endTime}
              onChange={handleEndTimeChange}
              className="mt-1"
            />
          </div>
        </div>
      </div>
    </Card>
  );
};