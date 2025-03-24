
import { Car } from "@/types/car";
import { ColorFields } from "./ColorFields";
import { LocationFields } from "./LocationFields";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface EditCarFormProps {
  formData: Car;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStateChange: (value: string) => void;
  onPublishedChange: (checked: boolean) => void;
}

export const EditCarForm = ({ 
  formData, 
  onChange, 
  onStateChange,
  onPublishedChange 
}: EditCarFormProps) => {
  return (
    <>
      <div className="flex">
        <span className="text-primary font-semibold text-base">
          Status
        </span>
      </div>
      <div className="col-span-2">
          <div className="border border-primary rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="published"
                checked={formData.published}
                onCheckedChange={onPublishedChange}
              />
              <Label htmlFor="published">Listed</Label>
            </div>
          </div>
        </div>

        <div className="flex">
          <span className="text-primary font-semibold text-base">
            Basic Information
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="license_plate">License Plate</Label>
            <Input
              id="license_plate"
              name="license_plate"
              value={formData.license_plate || ''}
              onChange={onChange}
              placeholder="e.g., ABC123"
              maxLength={10}
            />
          </div>
        </div>

        <div className="flex">
          <span className="text-primary font-semibold text-base">
            Location
          </span>
        </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="address">Street Address</Label>
          <Input
            id="address"
            name="address"
            value={formData.address || ''}
            onChange={onChange}
            placeholder="e.g., 123 Main St"
          />
        </div>
        <LocationFields
          city={formData.city || ''}
          state={formData.state || ''}
          onCityChange={onChange}
          onStateChange={onStateChange}
        />
        <div className="space-y-2">
          <Label htmlFor="zipcode">ZIP Code</Label>
          <Input
            id="zipcode"
            name="zipcode"
            value={formData.zipcode || ''}
            onChange={onChange}
            placeholder="e.g., 94105"
            maxLength={10}
            pattern="[0-9]{5}(-[0-9]{4})?"
          />
        </div>
      </div>

      <div className="flex">
          <span className="text-primary font-semibold text-base">
            Other Information
          </span>
        </div>
      <div className="grid grid-cols-2 gap-4">
        <ColorFields
          exteriorColor={formData.exterior_color || ''}
          interiorColor={formData.interior_color || ''}
          onChange={onChange}
        />
        </div>
    </>
  );
};
