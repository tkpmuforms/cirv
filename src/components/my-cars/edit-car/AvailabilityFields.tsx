import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Loader2, Plus, X } from "lucide-react";

interface DateRange {
  startDate: Date;
  endDate: Date;
}

interface AvailabilityFieldsProps {
  carId: string;
  onUpdate: () => void;
}

export const AvailabilityFields = ({ carId, onUpdate }: AvailabilityFieldsProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [availabilityRanges, setAvailabilityRanges] = useState<DateRange[]>([{ startDate: new Date(), endDate: new Date() }]);

  const addDateRange = () => {
    setAvailabilityRanges([...availabilityRanges, { startDate: new Date(), endDate: new Date() }]);
  };

  const removeDateRange = (index: number) => {
    setAvailabilityRanges(availabilityRanges.filter((_, i) => i !== index));
  };

  const updateDateRange = (index: number, field: 'startDate' | 'endDate', value: Date) => {
    const newRanges = [...availabilityRanges];
    newRanges[index] = { ...newRanges[index], [field]: value };
    setAvailabilityRanges(newRanges);
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // Validate date ranges
      for (const range of availabilityRanges) {
        if (range.startDate > range.endDate) {
          toast.error("End date must be after start date");
          return;
        }
      }

      // Delete existing availability
      const { error: deleteError } = await supabase
        .from('car_availability')
        .delete()
        .eq('car_id', carId);

      if (deleteError) throw deleteError;

      // Insert new availability ranges
      const { error: insertError } = await supabase
        .from('car_availability')
        .insert(
          availabilityRanges.map(range => ({
            car_id: carId,
            start_date: range.startDate.toISOString(),
            end_date: range.endDate.toISOString()
          }))
        );

      if (insertError) throw insertError;

      toast.success("Availability updated successfully");
      onUpdate();
    } catch (error: any) {
      console.error('Error updating availability:', error);
      toast.error("Failed to update availability");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Availability</h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addDateRange}
          disabled={isLoading}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Date Range
        </Button>
      </div>

      <div className="space-y-4">
        {availabilityRanges.map((range, index) => (
          <div key={index} className="flex flex-col gap-4 p-4 border rounded-lg relative">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2"
              onClick={() => removeDateRange(index)}
              disabled={availabilityRanges.length === 1 || isLoading}
            >
              <X className="h-4 w-4" />
            </Button>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-2">Start Date</label>
                <Calendar
                  mode="single"
                  selected={range.startDate}
                  onSelect={(date) => date && updateDateRange(index, 'startDate', date)}
                  disabled={isLoading}
                  className="rounded-md border"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">End Date</label>
                <Calendar
                  mode="single"
                  selected={range.endDate}
                  onSelect={(date) => date && updateDateRange(index, 'endDate', date)}
                  disabled={isLoading}
                  className="rounded-md border"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <Button
        type="button"
        onClick={handleSubmit}
        disabled={isLoading}
        className="w-full"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Updating Availability...
          </>
        ) : (
          "Update Availability"
        )}
      </Button>
    </div>
  );
};