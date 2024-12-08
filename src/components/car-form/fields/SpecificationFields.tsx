import { FormField, FormItem, FormLabel, FormControl } from "../../ui/form";
import { Input } from "../../ui/input";
import { UseFormReturn } from "react-hook-form";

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
  return (
    <>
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
    </>
  );
};