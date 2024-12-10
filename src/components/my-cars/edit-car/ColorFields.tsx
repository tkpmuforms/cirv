import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface ColorFieldsProps {
  exteriorColor: string;
  interiorColor: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ColorFields = ({ exteriorColor, interiorColor, onChange }: ColorFieldsProps) => {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="exterior_color">Exterior Color</Label>
        <Input
          id="exterior_color"
          name="exterior_color"
          value={exteriorColor || ''}
          onChange={onChange}
          className="w-full"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="interior_color">Interior Color</Label>
        <Input
          id="interior_color"
          name="interior_color"
          value={interiorColor || ''}
          onChange={onChange}
          className="w-full"
        />
      </div>
    </>
  );
};