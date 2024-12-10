import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { validateVIN } from "@/utils/vinValidation";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";
import { useForm, FormProvider } from "react-hook-form";
import { CarDetailsFields } from "./car-form/CarDetailsFields";
import { supabase } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";
import { CarImageUpload } from "./CarImageUpload";

export const CarListingForm = () => {
  const [vin, setVin] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [validatedData, setValidatedData] = useState<any>(null);
  const [step, setStep] = useState<"vin" | "details" | "images">("vin");
  const [newCarId, setNewCarId] = useState<string | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const methods = useForm({
    defaultValues: {
      make: "",
      model: "",
      year: undefined,
      bodyStyle: "",
      fuelType: "",
      seats: undefined,
      transmission: "",
      exteriorColor: "",
      interiorColor: "",
      city: "",
      state: "",
    },
  });

  const handleVinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const validation = await validateVIN(vin);
      
      if (!validation.isValid || !validation.carDetails) {
        toast.error(validation.error || "Invalid VIN");
        setIsLoading(false);
        return;
      }

      console.log("Validated car details:", validation.carDetails);
      setValidatedData({ ...validation.carDetails, vin });
      setStep("details");
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to validate VIN");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDetailsSubmit = async (data: any) => {
    try {
      const make = validatedData.make || data.make;
      const model = validatedData.model || data.model;
      const year = validatedData.year || data.year;
      
      // Construct the name field from make, model, and year
      const name = `${year} ${make} ${model}`;

      const { data: carData, error } = await supabase
        .from("cars")
        .insert([
          {
            profile_id: user?.id,
            vin: validatedData.vin,
            make,
            model,
            year,
            name, // Add the name field
            body_style: data.bodyStyle,
            fuel_type: data.fuelType,
            seats: data.seats,
            transmission: data.transmission,
            exterior_color: data.exteriorColor,
            interior_color: data.interiorColor,
            city: data.city,
            state: data.state,
            available_from: new Date(),
            available_to: new Date(new Date().setMonth(new Date().getMonth() + 3)),
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setNewCarId(carData.id);
      setStep("images");
      return carData;
    } catch (error: any) {
      toast.error(error.message);
      return null;
    }
  };

  const handleImageUploadComplete = () => {
    toast.success("Car listed successfully!");
    navigate("/my-cars");
  };

  if (step === "images" && newCarId) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-6">Upload Car Images</h2>
        <CarImageUpload carId={newCarId} onComplete={handleImageUploadComplete} />
      </div>
    );
  }

  if (step === "details") {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-6">Car Details</h2>
        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(handleDetailsSubmit)} className="space-y-6">
            <CarDetailsFields form={methods} initialData={validatedData} />
            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("vin")}
              >
                Back
              </Button>
              <Button type="submit">Continue to Images</Button>
            </div>
          </form>
        </FormProvider>
      </div>
    );
  }

  return (
    <form onSubmit={handleVinSubmit} className="space-y-6 max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-center text-gray-900">List Your Car</h2>
        <p className="text-sm text-gray-500 text-center">
          Enter your Vehicle Identification Number (VIN) to get started.
          We'll verify your car's information to ensure it's safe to list.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="vin" className="block text-sm font-medium text-gray-700">
            Vehicle Identification Number (VIN)
          </label>
          <Input
            id="vin"
            value={vin}
            onChange={(e) => setVin(e.target.value.toUpperCase())}
            placeholder="Enter your car's VIN"
            className="mt-1"
            maxLength={17}
            minLength={17}
            required
          />
          <p className="mt-1 text-xs text-gray-500">
            The VIN is a 17-character code that can be found on your vehicle registration or on the driver's side dashboard.
          </p>
        </div>

        <Button 
          type="submit" 
          className="w-full" 
          disabled={isLoading || vin.length !== 17}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Validating...
            </>
          ) : (
            "Validate VIN"
          )}
        </Button>
      </div>
    </form>
  );
};