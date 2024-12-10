import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Car } from "@/types/car";

interface EditCarBasicFieldsProps {
  formData: Car;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const EditCarBasicFields = ({ formData, handleInputChange }: EditCarBasicFieldsProps) => {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="make">Make</Label>
        <Input
          id="make"
          name="make"
          value={formData.make || ''}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="model">Model</Label>
        <Input
          id="model"
          name="model"
          value={formData.model || ''}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="year">Year</Label>
        <Input
          id="year"
          name="year"
          type="number"
          value={formData.year || ''}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>
    </>
  );
};