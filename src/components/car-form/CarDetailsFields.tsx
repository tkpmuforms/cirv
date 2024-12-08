import { FormField, FormItem, FormLabel, FormControl } from "../ui/form";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { UseFormReturn } from "react-hook-form";

interface CarDetailsFieldsProps {
  form: UseFormReturn<any>;
  initialData: {
    vin: string;
    make?: string;
    model?: string;
    year?: number;
    bodyStyle?: string;
    fuelType?: string;
    seats?: number;
    transmission?: string;
  };
}

export const CarDetailsFields = ({ form, initialData }: CarDetailsFieldsProps) => {
  return (
    <div className="space-y-4">
      <div className="bg-gray-50 p-4 rounded-md">
        <Label className="text-sm text-gray-500">VIN</Label>
        <p className="font-medium">{initialData.vin}</p>
      </div>

      <FormField
        control={form.control}
        name="make"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Make</FormLabel>
            <FormControl>
              <Input {...field} disabled={!!initialData.make} required />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="model"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Model</FormLabel>
            <FormControl>
              <Input {...field} disabled={!!initialData.model} required />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="year"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Year</FormLabel>
            <FormControl>
              <Input 
                type="number" 
                {...field} 
                disabled={!!initialData.year} 
                required 
              />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="bodyStyle"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Body Style</FormLabel>
            <FormControl>
              <Input {...field} disabled={!!initialData.bodyStyle} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="fuelType"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Fuel Type</FormLabel>
            <FormControl>
              <Input {...field} disabled={!!initialData.fuelType} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="seats"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Number of Seats</FormLabel>
            <FormControl>
              <Input 
                type="number" 
                {...field} 
                disabled={!!initialData.seats} 
              />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="transmission"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Transmission</FormLabel>
            <FormControl>
              <Input {...field} disabled={!!initialData.transmission} />
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  );
};