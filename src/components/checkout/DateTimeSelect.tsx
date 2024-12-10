import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState } from "react";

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
    date.setHours(hours, minutes);
    onStartDateTimeChange(date);
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    if (!date) return;
    const [hours, minutes] = endTime.split(":").map(Number);
    date.setHours(hours, minutes);
    onEndDateTimeChange(date);
  };

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStartTime(e.target.value);
    const [hours, minutes] = e.target.value.split(":").map(Number);
    const newDate = new Date(startDateTime);
    newDate.setHours(hours, minutes);
    onStartDateTimeChange(newDate);
  };

  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEndTime(e.target.value);
    const [hours, minutes] = e.target.value.split(":").map(Number);
    const newDate = new Date(endDateTime);
    newDate.setHours(hours, minutes);
    onEndDateTimeChange(newDate);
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