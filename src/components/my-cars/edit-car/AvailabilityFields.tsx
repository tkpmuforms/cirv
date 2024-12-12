import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Loader2, Plus, X } from "lucide-react";
import { CarAvailability } from "@/types/car";
import { AvailabilityList } from "./AvailabilityList";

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
  const [existingAvailability, setExistingAvailability] = useState<CarAvailability[]>([]);

  useEffect(() => {
    fetchExistingAvailability();
  }, [carId]);

  const fetchExistingAvailability = async () => {
    const { data, error } = await supabase
      .from('car_availability')
      .select('*')
      .eq('car_id', carId)
      .order('start_date', { ascending: true });

    if (error) {
      console.error('Error fetching availability:', error);
      toast.error("Failed to load availability dates");
      return;
    }

    setExistingAvailability(data);
  };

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

  const deleteAvailability = async (id: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('car_availability')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success("Availability date removed");
      fetchExistingAvailability();
      onUpdate();
    } catch (error) {
      console.error('Error deleting availability:', error);
      toast.error("Failed to remove availability date");
    } finally {
      setIsLoading(false);
    }
  };

  const checkForOverlappingBookings = async () => {
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('*')
      .eq('car_id', carId)
      .eq('status', 'confirmed');

    if (bookingsError) {
      console.error('Error checking bookings:', bookingsError);
      return true;
    }

    if (bookings && bookings.length > 0) {
      console.log("availabilityRanges", availabilityRanges);
      console.log("bookings", bookings);
      
      // Check if any booking's end date falls outside of all availability periods
      const hasInvalidBooking = bookings.some(booking => {
        const bookingEndDate = new Date(booking.end_date);
        const hasValidAvailability = availabilityRanges.some(range => {
          const availabilityEndDate = range.endDate;
          return bookingEndDate <= availabilityEndDate;
        });
        return !hasValidAvailability;
      });

      if (hasInvalidBooking) {
        toast.error(
          "Cannot update car details - there are confirmed bookings that extend beyond availability periods",
          {
            description: "Please adjust car availability to cover all existing booking periods before making changes."
          }
        );
        return true;
      }
    }

    return false;
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const hasOverlappingBookings = await checkForOverlappingBookings();
      if (hasOverlappingBookings) {
        setIsLoading(false);
        return;
      }

      // Validate date ranges
      for (const range of availabilityRanges) {
        if (range.startDate > range.endDate) {
          toast.error("End date must be after start date");
          return;
        }
      }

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
      setAvailabilityRanges([{ startDate: new Date(), endDate: new Date() }]);
      fetchExistingAvailability();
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
        <h3 className="text-lg font-semibold">Current Availability</h3>
      </div>

      <AvailabilityList 
        availabilityRanges={existingAvailability}
        onDelete={deleteAvailability}
        isLoading={isLoading}
      />

      <div className="border-t pt-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Add New Availability</h3>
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
          className="w-full mt-4"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Adding Availability...
            </>
          ) : (
            "Add Availability"
          )}
        </Button>
      </div>
    </div>
  );
};