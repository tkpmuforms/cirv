import { useState } from "react";
import { Button } from "./ui/button";
import { Form } from "./ui/form";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { CarImageUpload } from "./CarImageUpload";
import { CarDetailsFields } from "./car-form/CarDetailsFields";
import { useQuery } from "@tanstack/react-query";

export const EditCarForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'edit' | 'images'>('edit');
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();

  const { data: car, isLoading: isLoadingCar } = useQuery({
    queryKey: ['car', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (!data) throw new Error('Car not found');

      // Verify ownership
      if (data.profile_id !== user?.id) {
        toast.error("You don't have permission to edit this car");
        navigate('/my-cars');
        return null;
      }

      return data;
    },
  });

  const form = useForm({
    defaultValues: {
      make: car?.make || "",
      model: car?.model || "",
      year: car?.year || undefined,
      bodyStyle: car?.body_style || "",
      fuelType: car?.fuel_type || "",
      seats: car?.seats || undefined,
      transmission: car?.transmission || "",
      exteriorColor: car?.exterior_color || "",
      interiorColor: car?.interior_color || "",
      city: car?.location?.split(', ')[0] || "",
      state: car?.location?.split(', ')[1] || "",
    },
  });

  const onSubmit = async (data: any) => {
    if (!data.exteriorColor || !data.interiorColor || !data.city || !data.state) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase
        .from('cars')
        .update({
          name: `${data.year} ${data.make} ${data.model}`,
          make: data.make,
          model: data.model,
          year: data.year,
          location: `${data.city}, ${data.state}`,
          body_style: data.bodyStyle,
          fuel_type: data.fuelType,
          transmission: data.transmission,
          seats: data.seats,
          exterior_color: data.exteriorColor,
          interior_color: data.interiorColor,
        })
        .eq('id', id);

      if (error) throw error;

      setStep('images');
      toast.success("Car details updated! You can now update the images.");
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to update car details");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUploadComplete = () => {
    toast.success("Car updated successfully!");
    navigate(`/cars/${id}`);
  };

  if (isLoadingCar) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!car) {
    return null;
  }

  if (step === 'images') {
    return <CarImageUpload carId={id!} onComplete={handleImageUploadComplete} />;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-center text-gray-900">Edit Car Details</h2>
          <p className="text-sm text-gray-500 text-center">
            Update your car's information below.
          </p>
        </div>

        <CarDetailsFields form={form} initialData={car} />

        <Button 
          type="submit" 
          className="w-full" 
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving changes...
            </>
          ) : (
            "Continue to Image Upload"
          )}
        </Button>
      </form>
    </Form>
  );
};