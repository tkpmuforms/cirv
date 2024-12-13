import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { addMinutes, isBefore, startOfDay, isToday } from "date-fns";
import { CarAvailability } from "@/types/car";

interface DateTimeSelectProps {
  onStartDateTimeChange: (date: Date) => void;
  onEndDateTimeChange: (date: Date) => void;
  startDateTime: Date;
  endDateTime: Date;
  availability?: CarAvailability[];
}

export const DateTimeSelect = ({
  onStartDateTimeChange,
  onEndDateTimeChange,
  startDateTime,
  endDateTime,
  availability,
}: DateTimeSelectProps) => {
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:00");

  const isDateAvailable = (date: Date) => {
    // If no availability is set, all dates are available
    if (!availability?.length) return true;
    
    const dateToCheck = new Date(date);
    dateToCheck.setHours(0, 0, 0, 0);

    return availability.some(period => {
      const startDate = new Date(period.start_date);
      startDate.setHours(0, 0, 0, 0);
      
      const endDate = new Date(period.end_date);
      endDate.setHours(23, 59, 59, 999);

      return dateToCheck >= startDate && dateToCheck <= endDate;
    });
  };

  const handleStartDateSelect = (date: Date | undefined) => {
    if (!date) return;
    
    // Ensure the selected date is not in the past
    const now = new Date();
    if (isBefore(date, startOfDay(now))) {
      return;
    }

    const [hours, minutes] = startTime.split(":").map(Number);
    const newDateTime = new Date(date);
    newDateTime.setHours(hours, minutes, 0, 0);

    // If selecting today, ensure time is not in the past
    if (isToday(date) && isBefore(newDateTime, now)) {
      const currentHours = now.getHours();
      const currentMinutes = now.getMinutes();
      newDateTime.setHours(currentHours, currentMinutes, 0, 0);
      setStartTime(`${String(currentHours).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')}`);
    }

    onStartDateTimeChange(newDateTime);

    // Ensure end date is after start date
    if (endDateTime <= newDateTime) {
      const newEndDateTime = addMinutes(newDateTime, 30);
      onEndDateTimeChange(newEndDateTime);
      const newEndTime = `${String(newEndDateTime.getHours()).padStart(2, '0')}:${String(newEndDateTime.getMinutes()).padStart(2, '0')}`;
      setEndTime(newEndTime);
    }
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    if (!date) return;

    // Ensure the selected date is not before the start date
    if (isBefore(startOfDay(date), startOfDay(startDateTime))) {
      return;
    }

    const [hours, minutes] = endTime.split(":").map(Number);
    const newDateTime = new Date(date);
    newDateTime.setHours(hours, minutes, 0, 0);
    
    // Ensure end date is after start date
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

    // Don't allow past times for today
    const now = new Date();
    if (isToday(newDateTime) && isBefore(newDateTime, now)) {
      const currentHours = now.getHours();
      const currentMinutes = now.getMinutes();
      newDateTime.setHours(currentHours, currentMinutes, 0, 0);
      setStartTime(`${String(currentHours).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')}`);
    }

    onStartDateTimeChange(newDateTime);

    // Ensure end time is after start time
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
    <Card className="glass-card p-8 mb-8">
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
              disabled={(date) => {
                const now = new Date();
                return isBefore(date, startOfDay(now)) || !isDateAvailable(date);
              }}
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
              disabled={(date) => {
                return isBefore(startOfDay(date), startOfDay(startDateTime)) || !isDateAvailable(date);
              }}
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