import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel } from "./ui/form";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { calculateCarCredits } from "@/utils/carValuation";
import { CarImageUpload } from "./CarImageUpload";

interface CarReviewFormProps {
  initialData: {
    vin: string;
    make?: string;
    model?: string;
    year?: number;
    bodyStyle?: string;
    fuelType?: string;
    seats?: number;
    transmission?: string;
  };
}

export const CarReviewForm = ({ initialData }: CarReviewFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [carId, setCarId] = useState<string | null>(null);
  const [step, setStep] = useState<'review' | 'images'>('review');
  const { user } = useAuth();
  const navigate = useNavigate();

  const form = useForm({
    defaultValues: {
      ...initialData,
    },
  });

  const onSubmit = async (data: typeof initialData) => {
    setIsLoading(true);

    try {
      const credits = await calculateCarCredits({
        make: data.make!,
        model: data.model!,
        year: data.year!,
        bodyStyle: data.bodyStyle,
        fuelType: data.fuelType,
        transmission: data.transmission,
      }, supabase);

      const { data: car, error } = await supabase
        .from('cars')
        .insert([
          {
            profile_id: user?.id,
            name: `${data.year} ${data.make} ${data.model}`,
            make: data.make,
            model: data.model,
            year: data.year,
            vin: data.vin,
            location: "To be specified",
            credits,
            body_style: data.bodyStyle,
            fuel_type: data.fuelType,
            transmission: data.transmission,
            seats: data.seats,
          }
        ])
        .select()
        .single();

      if (error) throw error;

      setCarId(car.id);
      setStep('images');
      toast.success("Car details saved! Please upload images.");
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to save car details");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUploadComplete = () => {
    toast.success("Car listed successfully!");
    navigate(`/cars/${carId}`, { state: { carDetails: form.getValues() } });
  };

  if (step === 'images' && carId) {
    return <CarImageUpload carId={carId} onComplete={handleImageUploadComplete} />;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-center text-gray-900">Review Car Details</h2>
          <p className="text-sm text-gray-500 text-center">
            Please review the information retrieved from your VIN and fill in any missing details.
          </p>
        </div>

        <div className="space-y-4">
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
        </div>

        <Button 
          type="submit" 
          className="w-full" 
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving details...
            </>
          ) : (
            "Continue to Image Upload"
          )}
        </Button>
      </form>
    </Form>
  );
};