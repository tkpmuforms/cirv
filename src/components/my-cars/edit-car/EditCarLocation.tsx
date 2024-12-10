import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Car } from "@/types/car";

interface EditCarLocationProps {
  formData: Car;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const EditCarLocation = ({ formData, handleInputChange }: EditCarLocationProps) => {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="city">City</Label>
        <Input
          id="city"
          name="city"
          value={formData.city || ''}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="state">State</Label>
        <Input
          id="state"
          name="state"
          value={formData.state || ''}
          onChange={handleInputChange}
          className="w-full"
          maxLength={2}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="credits">Credits per Day</Label>
        <Input
          id="credits"
          name="credits"
          type="number"
          value={formData.credits || ''}
          onChange={handleInputChange}
          className="w-full"
        />
      </div>
    </>
  );
};