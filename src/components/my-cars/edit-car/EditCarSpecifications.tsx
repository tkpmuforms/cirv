import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Car } from "@/types/car";

interface EditCarSpecificationsProps {
  formData: Car;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const EditCarSpecifications = ({ formData, handleInputChange }: EditCarSpecificationsProps) => {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="body_style">Body Style</Label>
        <Input
          id="body_style"
          name="body_style"
          value={formData.body_style || ''}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="exterior_color">Exterior Color</Label>
        <Input
          id="exterior_color"
          name="exterior_color"
          value={formData.exterior_color || ''}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="interior_color">Interior Color</Label>
        <Input
          id="interior_color"
          name="interior_color"
          value={formData.interior_color || ''}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="fuel_type">Fuel Type</Label>
        <Input
          id="fuel_type"
          name="fuel_type"
          value={formData.fuel_type || ''}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="seats">Seats</Label>
        <Input
          id="seats"
          name="seats"
          type="number"
          value={formData.seats || ''}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="transmission">Transmission</Label>
        <Input
          id="transmission"
          name="transmission"
          value={formData.transmission || ''}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>
    </>
  );
};