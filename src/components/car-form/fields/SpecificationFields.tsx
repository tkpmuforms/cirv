import { FormField, FormItem, FormLabel, FormControl } from "../../ui/form";
import { Input } from "../../ui/input";
import { UseFormReturn } from "react-hook-form";

interface SpecificationFieldsProps {
  form: UseFormReturn<any>;
  initialData: {
    bodyStyle?: string;
    seats?: number;
    odometer?: number;
  };
}

export const SpecificationFields = ({ form, initialData }: SpecificationFieldsProps) => {
  return (
    <>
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
        name="odometer"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-primary font-medium">Odometer (miles)</FormLabel>
            <FormControl>
              <Input 
                type="number"
                {...field}
                placeholder="Enter current mileage"
                className="bg-white border-gray-300 focus:border-primary-accent"
              />
            </FormControl>
          </FormItem>
        )}
      />
    </>
  );
};