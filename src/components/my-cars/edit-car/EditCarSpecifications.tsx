import { Car } from "@/types/car";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface EditCarSpecificationsProps {
  car: Car;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const EditCarSpecifications = ({ car, onChange }: EditCarSpecificationsProps) => {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="odometer">Odometer (miles)</Label>
        <Input
          id="odometer"
          name="odometer"
          type="number"
          value={car.odometer || ''}
          onChange={onChange}
          placeholder="Enter current mileage"
        />
      </div>
    </div>
  );
};