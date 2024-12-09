import { useState } from "react";
import { Form } from "../ui/form";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "../ui/button";
import { ColorFields } from "./fields/ColorFields";
import { LocationFields } from "./fields/LocationFields";
import { CarImageUpload } from "../CarImageUpload";
import { Car } from "@/types/car";

interface EditCarFormProps {
  car: Car;
}

export const EditCarForm = ({ car }: EditCarFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const form = useForm({
    defaultValues: {
      exteriorColor: car.exteriorColor || "",
      interiorColor: car.interiorColor || "",
      city: car.city || "",
      state: car.state || "",
    },
  });

  const onSubmit = async (data: any) => {
    if (!user) {
      toast.error("You must be logged in to edit a car");
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase
        .from('cars')
        .update({
          exterior_color: data.exteriorColor,
          interior_color: data.interiorColor,
          city: data.city,
          state: data.state.toString().toUpperCase(),
        })
        .eq('id', car.id)
        .eq('profile_id', user.id);

      if (error) throw error;

      toast.success("Car details updated successfully!");
      
      if (!showImageUpload) {
        navigate(`/cars/${car.id}`);
      }
    } catch (error: any) {
      console.error('Error:', error);
      toast.error(error.message || "Failed to update car details");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUploadComplete = (carData?: any) => {
    if (carData) {
      toast.success("Images updated successfully!");
      navigate(`/cars/${carData.id}`, { state: { carDetails: carData } });
    } else {
      toast.error("Failed to update images");
      navigate(`/cars/${car.id}`);
    }
  };

  if (showImageUpload) {
    return <CarImageUpload carId={car.id} onComplete={handleImageUploadComplete} />;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-center text-gray-900">Edit Car Details</h2>
          <p className="text-sm text-gray-500 text-center">
            Update your car's information below
          </p>
        </div>

        <ColorFields form={form} />
        <LocationFields form={form} />

        <div className="space-y-4">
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
              "Save Changes"
            )}
          </Button>

          <Button 
            type="button" 
            variant="outline"
            className="w-full"
            onClick={() => setShowImageUpload(true)}
          >
            Update Images
          </Button>
        </div>
      </form>
    </Form>
  );
};
