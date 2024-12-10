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
}

export const SpecificationFields = ({ form, initialData }: SpecificationFieldsProps) => {
  const fuelTypes = ["Gasoline", "Diesel", "Electric", "Hybrid", "Plug-in Hybrid"];
  const bodyStyles = ["Sedan", "SUV", "Coupe", "Hatchback", "Wagon", "Van", "Truck", "Convertible"];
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
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={!!initialData.bodyStyle}
              >
                <SelectTrigger className={initialData.bodyStyle ? 
                  "bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed" : 
                  "bg-white border-gray-300 focus:border-primary-accent"
                }>
                  <SelectValue placeholder="Select body style" />
                </SelectTrigger>
                <SelectContent>
                  {bodyStyles.map((style) => (
                    <SelectItem key={style} value={style}>
                      {style}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={!!initialData.fuelType}
              >
                <SelectTrigger className={initialData.fuelType ? 
                  "bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed" : 
                  "bg-white border-gray-300 focus:border-primary-accent"
                }>
                  <SelectValue placeholder="Select fuel type" />
                </SelectTrigger>
                <SelectContent>
                  {fuelTypes.map((type) => (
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
                disabled={!!initialData.seats}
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
                disabled={!!initialData.transmission}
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