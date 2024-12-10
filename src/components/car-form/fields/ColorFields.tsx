import { FormField, FormItem, FormLabel, FormControl } from "../../ui/form";
import { Input } from "../../ui/input";
import { UseFormReturn } from "react-hook-form";

interface ColorFieldsProps {
  form: UseFormReturn<any>;
  disabled?: boolean;
}

export const ColorFields = ({ form, disabled }: ColorFieldsProps) => {
  return (
    <>
      <FormField
        control={form.control}
        name="exteriorColor"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-primary font-medium">Exterior Color</FormLabel>
            <FormControl>
              <Input 
                {...field} 
                required 
                disabled={disabled}
                placeholder="e.g., Pearl White"
                className={disabled ? 
                  "bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed" : 
                  "bg-white border-gray-300 focus:border-primary-accent focus:ring-primary-accent"
                }
              />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="interiorColor"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-primary font-medium">Interior Color</FormLabel>
            <FormControl>
              <Input 
                {...field} 
                required 
                disabled={disabled}
                placeholder="e.g., Black Leather"
                className={disabled ? 
                  "bg-gray-50 text-gray-500 border-gray-200 cursor-not-allowed" : 
                  "bg-white border-gray-300 focus:border-primary-accent focus:ring-primary-accent"
                }
              />
            </FormControl>
          </FormItem>
        )}
      />
    </>
  );
};