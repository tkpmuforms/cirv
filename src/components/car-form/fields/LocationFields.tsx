import { FormField, FormItem, FormLabel, FormControl } from "../../ui/form";
import { Input } from "../../ui/input";
import { UseFormReturn } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LocationFieldsProps {
  form: UseFormReturn<any>;
}

export const LocationFields = ({ form }: LocationFieldsProps) => {
  return (
    <>
      <FormField
        control={form.control}
        name="city"
        render={({ field }) => (
          <FormItem>
            <FormLabel>City</FormLabel>
            <FormControl>
              <Input {...field} required placeholder="e.g., San Francisco" />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="state"
        render={({ field }) => (
          <FormItem>
            <FormLabel>State</FormLabel>
            <FormControl>
              <Select 
                onValueChange={field.onChange} 
                defaultValue={field.value}
                required
              >
                <SelectTrigger className="w-full pl-4 pr-4 py-3 rounded-lg border-2 border-gray-200 focus:border-primary-accent focus:outline-none transition-colors">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="AL" className="text-black hover:bg-gray-100">Alabama</SelectItem>
                  <SelectItem value="AK" className="text-black hover:bg-gray-100">Alaska</SelectItem>
                  <SelectItem value="AZ" className="text-black hover:bg-gray-100">Arizona</SelectItem>
                  <SelectItem value="AR" className="text-black hover:bg-gray-100">Arkansas</SelectItem>
                  <SelectItem value="CA" className="text-black hover:bg-gray-100">California</SelectItem>
                  <SelectItem value="CO" className="text-black hover:bg-gray-100">Colorado</SelectItem>
                  <SelectItem value="CT" className="text-black hover:bg-gray-100">Connecticut</SelectItem>
                  <SelectItem value="DE" className="text-black hover:bg-gray-100">Delaware</SelectItem>
                  <SelectItem value="FL" className="text-black hover:bg-gray-100">Florida</SelectItem>
                  <SelectItem value="GA" className="text-black hover:bg-gray-100">Georgia</SelectItem>
                  <SelectItem value="HI" className="text-black hover:bg-gray-100">Hawaii</SelectItem>
                  <SelectItem value="ID" className="text-black hover:bg-gray-100">Idaho</SelectItem>
                  <SelectItem value="IL" className="text-black hover:bg-gray-100">Illinois</SelectItem>
                  <SelectItem value="IN" className="text-black hover:bg-gray-100">Indiana</SelectItem>
                  <SelectItem value="IA" className="text-black hover:bg-gray-100">Iowa</SelectItem>
                  <SelectItem value="KS" className="text-black hover:bg-gray-100">Kansas</SelectItem>
                  <SelectItem value="KY" className="text-black hover:bg-gray-100">Kentucky</SelectItem>
                  <SelectItem value="LA" className="text-black hover:bg-gray-100">Louisiana</SelectItem>
                  <SelectItem value="ME" className="text-black hover:bg-gray-100">Maine</SelectItem>
                  <SelectItem value="MD" className="text-black hover:bg-gray-100">Maryland</SelectItem>
                  <SelectItem value="MA" className="text-black hover:bg-gray-100">Massachusetts</SelectItem>
                  <SelectItem value="MI" className="text-black hover:bg-gray-100">Michigan</SelectItem>
                  <SelectItem value="MN" className="text-black hover:bg-gray-100">Minnesota</SelectItem>
                  <SelectItem value="MS" className="text-black hover:bg-gray-100">Mississippi</SelectItem>
                  <SelectItem value="MO" className="text-black hover:bg-gray-100">Missouri</SelectItem>
                  <SelectItem value="MT" className="text-black hover:bg-gray-100">Montana</SelectItem>
                  <SelectItem value="NE" className="text-black hover:bg-gray-100">Nebraska</SelectItem>
                  <SelectItem value="NV" className="text-black hover:bg-gray-100">Nevada</SelectItem>
                  <SelectItem value="NH" className="text-black hover:bg-gray-100">New Hampshire</SelectItem>
                  <SelectItem value="NJ" className="text-black hover:bg-gray-100">New Jersey</SelectItem>
                  <SelectItem value="NM" className="text-black hover:bg-gray-100">New Mexico</SelectItem>
                  <SelectItem value="NY" className="text-black hover:bg-gray-100">New York</SelectItem>
                  <SelectItem value="NC" className="text-black hover:bg-gray-100">North Carolina</SelectItem>
                  <SelectItem value="ND" className="text-black hover:bg-gray-100">North Dakota</SelectItem>
                  <SelectItem value="OH" className="text-black hover:bg-gray-100">Ohio</SelectItem>
                  <SelectItem value="OK" className="text-black hover:bg-gray-100">Oklahoma</SelectItem>
                  <SelectItem value="OR" className="text-black hover:bg-gray-100">Oregon</SelectItem>
                  <SelectItem value="PA" className="text-black hover:bg-gray-100">Pennsylvania</SelectItem>
                  <SelectItem value="RI" className="text-black hover:bg-gray-100">Rhode Island</SelectItem>
                  <SelectItem value="SC" className="text-black hover:bg-gray-100">South Carolina</SelectItem>
                  <SelectItem value="SD" className="text-black hover:bg-gray-100">South Dakota</SelectItem>
                  <SelectItem value="TN" className="text-black hover:bg-gray-100">Tennessee</SelectItem>
                  <SelectItem value="TX" className="text-black hover:bg-gray-100">Texas</SelectItem>
                  <SelectItem value="UT" className="text-black hover:bg-gray-100">Utah</SelectItem>
                  <SelectItem value="VT" className="text-black hover:bg-gray-100">Vermont</SelectItem>
                  <SelectItem value="VA" className="text-black hover:bg-gray-100">Virginia</SelectItem>
                  <SelectItem value="WA" className="text-black hover:bg-gray-100">Washington</SelectItem>
                  <SelectItem value="WV" className="text-black hover:bg-gray-100">West Virginia</SelectItem>
                  <SelectItem value="WI" className="text-black hover:bg-gray-100">Wisconsin</SelectItem>
                  <SelectItem value="WY" className="text-black hover:bg-gray-100">Wyoming</SelectItem>
                </SelectContent>
              </Select>
            </FormControl>
          </FormItem>
        )}
      />
    </>
  );
};