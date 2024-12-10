import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Car } from "@/types/car";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ColorFields } from "./edit-car/ColorFields";
import { LocationFields } from "./edit-car/LocationFields";
import { AvailabilityFields } from "./edit-car/AvailabilityFields";

interface EditCarDialogProps {
  car: Car | null;
  onClose: () => void;
}

export const EditCarDialog = ({ car, onClose }: EditCarDialogProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<Car>({} as Car);

  useEffect(() => {
    if (car) {
      setFormData({
        ...car,
        availableFrom: car.available_from,
        availableTo: car.available_to,
      });
    }
  }, [car]);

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
          exterior_color: formData.exterior_color,
          interior_color: formData.interior_color,
          city: formData.city,
          state: formData.state,
          available_from: formData.availableFrom,
          available_to: formData.availableTo,
          published: formData.published,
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
            Edit {car.name} Details
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <ColorFields
              exteriorColor={formData.exterior_color || ''}
              interiorColor={formData.interior_color || ''}
              onChange={handleInputChange}
            />
            <LocationFields
              city={formData.city || ''}
              state={formData.state || ''}
              onCityChange={handleInputChange}
              onStateChange={(value) => setFormData(prev => ({ ...prev, state: value }))}
            />
            <AvailabilityFields
              availableFrom={formData.availableFrom}
              availableTo={formData.availableTo}
              onFromChange={(date) => {
                setFormData(prev => ({
                  ...prev,
                  availableFrom: date ? date.toISOString() : null,
                }));
              }}
              onToChange={(date) => {
                setFormData(prev => ({
                  ...prev,
                  availableTo: date ? date.toISOString() : null,
                }));
              }}
            />
            <div className="col-span-2">
              <div className="border border-primary rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="published"
                    checked={formData.published}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, published: checked }))}
                  />
                  <Label htmlFor="published">Listed</Label>
                </div>
              </div>
            </div>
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