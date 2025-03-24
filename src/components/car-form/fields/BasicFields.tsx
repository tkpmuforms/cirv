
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
    licensePlate?: string;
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
            <FormLabel className={initialData.make ? "text-gray-500" : "text-primary font-medium"}>Make</FormLabel>
            <FormControl>
              <Input 
                {...field} 
                disabled={!!initialData.make}
                required
                className={initialData.make ? 
                  "bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed" : 
                  "bg-white border-gray-300 focus:border-primary-accent"
                }
              />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="model"
        render={({ field }) => (
          <FormItem>
            <FormLabel className={initialData.model ? "text-gray-500" : "text-primary font-medium"}>Model</FormLabel>
            <FormControl>
              <Input 
                {...field} 
                disabled={!!initialData.model} 
                required
                className={initialData.model ? 
                  "bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed" : 
                  "bg-white border-gray-300 focus:border-primary-accent"
                }
              />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="year"
        render={({ field }) => (
          <FormItem>
            <FormLabel className={initialData.year ? "text-gray-500" : "text-primary font-medium"}>Year</FormLabel>
            <FormControl>
              <Input 
                type="number" 
                {...field} 
                disabled={!!initialData.year} 
                required
                className={initialData.year ? 
                  "bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed" : 
                  "bg-white border-gray-300 focus:border-primary-accent"
                }
              />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="licensePlate"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-primary font-medium">License Plate</FormLabel>
            <FormControl>
              <Input 
                {...field}
                placeholder="Enter license plate number"
                required
                className="bg-white border-gray-300 focus:border-primary-accent"
              />
            </FormControl>
          </FormItem>
        )}
      />
    </>
  );
};
