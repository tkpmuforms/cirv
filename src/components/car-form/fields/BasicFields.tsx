import { FormField, FormItem, FormLabel, FormControl } from "../../ui/form";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { UseFormReturn } from "react-hook-form";

interface BasicFieldsProps {
  form: UseFormReturn<any>;
  initialData: {
    vin: string;
    make?: string;
    model?: string;
    year?: number;
  };
}

export const BasicFields = ({ form, initialData }: BasicFieldsProps) => {
  return (
    <>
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
    </>
  );
};