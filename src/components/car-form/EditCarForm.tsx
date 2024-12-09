import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useCar } from "@/hooks/useCar";
import { FILTER_OPTIONS } from "@/data/filterOptions";

const formSchema = z.object({
  exteriorColor: z.string().min(1, "Please select an exterior color"),
  interiorColor: z.string().min(1, "Please select an interior color"),
  city: z.string().min(1, "Please select a city"),
  state: z.string().min(1, "Please select a state"),
});

interface EditCarFormProps {
  car: any;
}

export const EditCarForm = ({ car }: EditCarFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: carData, isLoading } = useCar(id);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      exteriorColor: "",
      interiorColor: "",
      city: "",
      state: "",
    },
  });

  useEffect(() => {
    if (car) {
      form.reset({
        exteriorColor: car.exteriorColor,
        interiorColor: car.interiorColor,
        city: car.city,
        state: car.state,
      });
    }
  }, [car, form]);

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      setIsSubmitting(true);
      const { error } = await supabase
        .from('cars')
        .update({
          exterior_color: data.exteriorColor,
          interior_color: data.interiorColor,
          city: data.city,
          state: data.state,
        })
        .eq('id', car.id)
        .eq('profile_id', user?.id);

      if (error) throw error;

      toast.success('Car updated successfully');
      navigate('/my-cars');
    } catch (error) {
      console.error('Error updating car:', error);
      toast.error('Failed to update car');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="exteriorColor"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Exterior Color</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select exterior color" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {FILTER_OPTIONS.exteriorColors.map((color) => (
                    <SelectItem key={color} value={color}>
                      {color}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="interiorColor"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Interior Color</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select interior color" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {FILTER_OPTIONS.interiorColors.map((color) => (
                    <SelectItem key={color} value={color}>
                      {color}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="city"
          render={({ field }) => (
            <FormItem>
              <FormLabel>City</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {FILTER_OPTIONS.cities.map((city) => (
                    <SelectItem key={city} value={city}>
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="state"
          render={({ field }) => (
            <FormItem>
              <FormLabel>State</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {FILTER_OPTIONS.states.map((state) => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full">
          Update Car
        </Button>
      </form>
    </Form>
  );
};

export default EditCarForm;