import { FormField, FormItem, FormLabel, FormControl } from "../../ui/form";
import { Input } from "../../ui/input";
import { UseFormReturn } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";

interface SpecificationFieldsProps {
  form: UseFormReturn<any>;
  initialData: {
    bodyStyle?: string;
    fuelType?: string;
    seats?: number;
    transmission?: string;
  };
  disabled?: boolean;
}

export const SpecificationFields = ({ form, initialData, disabled }: SpecificationFieldsProps) => {
  const transmissionTypes = ["Automatic", "Manual", "CVT", "Semi-automatic"];

  return (
    <>
      <FormField
        control={form.control}
        name="bodyStyle"
        render={({ field }) => (
          <FormItem>
            <FormLabel className={initialData.bodyStyle ? "text-gray-500" : "text-primary font-medium"}>Body Style</FormLabel>
            <FormControl>
              <Input 
                {...field}
                value={field.value || initialData.bodyStyle || ""}
                disabled={disabled || !!initialData.bodyStyle}
                className={initialData.bodyStyle ? 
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
        name="fuelType"
        render={({ field }) => (
          <FormItem>
            <FormLabel className={initialData.fuelType ? "text-gray-500" : "text-primary font-medium"}>Fuel Type</FormLabel>
            <FormControl>
              <Input 
                {...field}
                value={field.value || initialData.fuelType || ""}
                disabled={disabled || !!initialData.fuelType}
                className={initialData.fuelType ? 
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
        name="seats"
        render={({ field }) => (
          <FormItem>
            <FormLabel className={initialData.seats ? "text-gray-500" : "text-primary font-medium"}>Number of Seats</FormLabel>
            <FormControl>
              <Input 
                type="number" 
                {...field} 
                disabled={disabled || !!initialData.seats}
                className={initialData.seats ? 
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
        name="transmission"
        render={({ field }) => (
          <FormItem>
            <FormLabel className={initialData.transmission ? "text-gray-500" : "text-primary font-medium"}>Transmission</FormLabel>
            <FormControl>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={disabled || !!initialData.transmission}
              >
                <SelectTrigger className={initialData.transmission ? 
                  "bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed" : 
                  "bg-white border-gray-300 focus:border-primary-accent"
                }>
                  <SelectValue placeholder="Select transmission type" />
                </SelectTrigger>
                <SelectContent>
                  {transmissionTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormControl>
          </FormItem>
        )}
      />
    </>
  );
};