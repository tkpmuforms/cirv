import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Car } from "@/types/car";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { EditCarBasicFields } from "./edit-car/EditCarBasicFields";
import { EditCarSpecifications } from "./edit-car/EditCarSpecifications";
import { EditCarLocation } from "./edit-car/EditCarLocation";

interface EditCarDialogProps {
  car: Car | null;
  onClose: () => void;
}

export const EditCarDialog = ({ car, onClose }: EditCarDialogProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<Car>(car || {} as Car);

  if (!car) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { error } = await supabase
        .from('cars')
        .update({
          name: formData.name,
          make: formData.make,
          model: formData.model,
          year: formData.year,
          body_style: formData.body_style,
          exterior_color: formData.exterior_color,
          interior_color: formData.interior_color,
          fuel_type: formData.fuel_type,
          seats: formData.seats,
          transmission: formData.transmission,
          city: formData.city,
          state: formData.state,
          credits: formData.credits,
        })
        .eq('id', car.id);

      if (error) throw error;

      await queryClient.invalidateQueries({ queryKey: ['my-cars'] });
      toast.success("Car details updated successfully");
      onClose();
    } catch (error) {
      console.error('Error updating car:', error);
      toast.error("Failed to update car details");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={!!car} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-[600px] bg-white border-0">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-primary">
            Edit Car Details
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <EditCarBasicFields formData={formData} handleInputChange={handleInputChange} />
            <EditCarSpecifications formData={formData} handleInputChange={handleInputChange} />
            <EditCarLocation formData={formData} handleInputChange={handleInputChange} />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};