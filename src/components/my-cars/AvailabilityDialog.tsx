import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Car } from "@/types/car";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";

interface AvailabilityDialogProps {
  car: Car | null;
  onClose: () => void;
}

export const AvailabilityDialog = ({ car, onClose }: AvailabilityDialogProps) => {
  const queryClient = useQueryClient();
  const [fromDate, setFromDate] = useState<Date | undefined>(undefined);
  const [toDate, setToDate] = useState<Date | undefined>(undefined);

  // Set initial dates when car changes
  useEffect(() => {
    if (car) {
      setFromDate(car.availableFrom ? new Date(car.availableFrom) : undefined);
      setToDate(car.availableTo ? new Date(car.availableTo) : undefined);
    }
  }, [car]);

  console.log('Dialog open state:', !!car);
  console.log('From date:', fromDate);
  console.log('To date:', toDate);
  console.log('Car available from:', car?.availableFrom);
  console.log('Car available to:', car?.availableTo);

  const handleSave = async () => {
    if (!car) return;

    try {
      console.log('Updating availability for car:', car.id);
      const { error } = await supabase
        .from('cars')
        .update({
          available_from: fromDate?.toISOString(),
          available_to: toDate?.toISOString(),
        })
        .eq('id', car.id);

      if (error) throw error;

      await queryClient.invalidateQueries({ queryKey: ['my-cars'] });
      
      toast.success("Availability updated successfully");
      onClose();
    } catch (error) {
      console.error('Error updating availability:', error);
      toast.error("Failed to update availability");
    }
  };

  return (
    <Dialog open={!!car} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Set Car Availability</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Available From</h3>
            <Calendar
              mode="single"
              selected={fromDate}
              onSelect={setFromDate}
              disabled={(date) =>
                date < new Date() || (toDate ? date > toDate : false)
              }
              className="rounded-md border"
            />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Available To</h3>
            <Calendar
              mode="single"
              selected={toDate}
              onSelect={setToDate}
              disabled={(date) =>
                date < new Date() || (fromDate ? date < fromDate : false)
              }
              className="rounded-md border"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};