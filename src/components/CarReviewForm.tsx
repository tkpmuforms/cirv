import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Car } from "@/types/car";
import { CarDetailsFields } from "./car-form/CarDetailsFields";
import { useForm } from "react-hook-form";
import { Button } from "./ui/button";
import { supabase } from "@/lib/supabase";
import { useToast } from "./ui/use-toast";
import { addMonths } from "date-fns";

export const CarReviewForm = () => {
  const { state } = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const carDetails = state?.carDetails as Car | undefined;
  
  const form = useForm({
    defaultValues: {
      make: carDetails?.make || "",
      model: carDetails?.model || "",
      year: carDetails?.year || undefined,
      bodyStyle: carDetails?.body_style || "",
      fuelType: carDetails?.fuel_type || "",
      seats: carDetails?.seats || undefined,
      transmission: carDetails?.transmission || "",
      exteriorColor: carDetails?.exterior_color || "",
      interiorColor: carDetails?.interior_color || "",
      city: carDetails?.city || "",
      state: carDetails?.state || "",
    },
  });

  const onSubmit = async (data: any) => {
    try {
      const { error } = await supabase
        .from("cars")
        .update({
          body_style: data.bodyStyle,
          fuel_type: data.fuelType,
          seats: data.seats,
          transmission: data.transmission,
          exterior_color: data.exteriorColor,
          interior_color: data.interiorColor,
          city: data.city,
          state: data.state,
          available_from: carDetails?.available_from || new Date(),
          available_to: carDetails?.available_to || addMonths(new Date(), 3),
          updated_at: new Date(),
        })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Car details updated successfully",
      });

      navigate("/my-cars");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (!carDetails) {
    return (
      <div className="text-center">
        <p>No car details found.</p>
        <Button onClick={() => navigate("/my-cars")} className="mt-4">
          Back to My Cars
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Car Details</h1>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <CarDetailsFields form={form} initialData={carDetails} />
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/my-cars")}
          >
            Cancel
          </Button>
          <Button type="submit">Save Changes</Button>
        </div>
      </form>
    </div>
  );
};