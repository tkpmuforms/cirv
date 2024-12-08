import { FormField, FormItem, FormLabel, FormControl } from "../../ui/form";
import { Input } from "../../ui/input";
import { UseFormReturn } from "react-hook-form";

interface ColorFieldsProps {
  form: UseFormReturn<any>;
}

export const ColorFields = ({ form }: ColorFieldsProps) => {
  return (
    <>
      <FormField
        control={form.control}
        name="exteriorColor"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Exterior Color</FormLabel>
            <FormControl>
              <Input {...field} required placeholder="e.g., Pearl White" />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="interiorColor"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Interior Color</FormLabel>
            <FormControl>
              <Input {...field} required placeholder="e.g., Black Leather" />
            </FormControl>
          </FormItem>
        )}
      />
    </>
  );
};