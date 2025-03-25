
import { useState } from "react";
import { Button } from "./ui/button";
import { Form } from "./ui/form";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { CarImageUpload } from "./CarImageUpload";
import { CarDetailsFields } from "./car-form/CarDetailsFields";
import { CreditIncentiveMessage } from "./car-form/CreditIncentiveMessage";
import { RegistrationUpload } from "./car-form/RegistrationUpload";

interface CarReviewFormProps {
  initialData: {
    vin: string;
    make?: string;
    model?: string;
    year?: number;
    seats?: number;
    odometer?: number;
  };
}

export const CarReviewForm = ({ initialData }: CarReviewFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [carId, setCarId] = useState<string | null>(null);
  const [step, setStep] = useState<'review' | 'registration' | 'images'>('review');
  const [isRegistrationVerified, setIsRegistrationVerified] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const handleBack = () => {
    if (step === 'registration') {
      setStep('review');
    } else if (step === 'images') {
      setStep('registration');
    } else {
      navigate('/my-cars');
    }
  };
  
  const form = useForm({
    defaultValues: {
      ...initialData,
      exteriorColor: "",
      interiorColor: "",
      city: "",
      state: "",
      address: "",
      zipcode: "",
      odometer: initialData.odometer || 0,
      licensePlate: "",
      bodyStyle: "",
      fuelType: "",
      transmission: "",
    },
  });

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const onSubmit = async (data: any) => {
    if (!data.exteriorColor || !data.interiorColor || !data.city || !data.state || !data.address || !data.zipcode) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (data.state.length !== 2) {
      toast.error("State must be a 2-character code (e.g., CA, NY)");
      return;
    }

    // Move to registration validation step
    setStep('registration');
  };

  const handleRegistrationVerified = (isValid: boolean) => {
    setIsRegistrationVerified(isValid);
  };

  const handleContinueToImageUpload = async () => {
    if (!isRegistrationVerified) {
      toast.error("You must verify your vehicle registration document first");
      return;
    }

    setIsLoading(true);
    const formData = form.getValues();

    try {
      const credits = 5;

      const capitalizedMake = capitalizeFirstLetter(formData.make);
      const capitalizedModel = capitalizeFirstLetter(formData.model);

      if (capitalizedMake !== "Tesla") {
        throw new Error("Sorry, this is a Tesla car owner only community!");
      }
      
      const { data: car, error } = await supabase
        .from('cars')
        .insert([
          {
            profile_id: user?.id,
            name: `${formData.year} ${capitalizedMake} ${capitalizedModel}`,
            make: capitalizedMake,
            model: capitalizedModel,
            year: formData.year,
            vin: formData.vin,
            city: capitalizeFirstLetter(formData.city),
            state: formData.state.toUpperCase(),
            address: formData.address,
            zipcode: formData.zipcode,
            credits,
            body_style: formData.bodyStyle,
            fuel_type: formData.fuelType,
            transmission: formData.transmission,
            seats: formData.seats,
            exterior_color: formData.exteriorColor,
            interior_color: formData.interiorColor,
            odometer: formData.odometer,
            license_plate: formData.licensePlate,
          }
        ])
        .select()
        .single();

      if (error) throw error;

      setCarId(car.id);
      setStep('images');
      toast.success("Car details saved! Please upload images.");
    } catch (error) {
      if (error.code === "23505") {
        toast.error("This car is already part of the Cirvspot community!");
        return;
      }

      toast.error("We are unable to add your car to the Cirvspot community!");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUploadComplete = (carData?: any) => {
    if (carData) {
      toast.success("Car listed successfully!");
      navigate(`/cars/${carData.id}`, { state: { carDetails: carData } });
    } else {
      toast.error("Failed to complete car listing");
    }
  };

  if (step === 'images' && carId) {
    return <CarImageUpload carId={carId} onComplete={handleImageUploadComplete} />;
  }

  return (
    <Form {...form}>
      <Button
        variant="ghost"
        className="mb-6 hover:bg-transparent"
        onClick={handleBack}
        disabled={isLoading}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      {step === 'review' && (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-center text-gray-900">Review Car Details</h2>
            <p className="text-sm text-gray-500 text-center">
              Please review the information retrieved from your VIN and fill in any missing details.
            </p>
          </div>

          <CreditIncentiveMessage carDetails={form.getValues()} />

          <CarDetailsFields form={form} initialData={initialData} />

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
              "Continue to Registration Verification"
            )}
          </Button>
        </form>
      )}

      {step === 'registration' && (
        <div className="space-y-6 max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-center text-gray-900">Verify Vehicle Registration</h2>
            <p className="text-sm text-gray-500 text-center">
              Please upload your vehicle registration document to verify ownership.
            </p>
          </div>

          <RegistrationUpload 
            licensePlate={form.getValues().licensePlate} 
            onVerified={handleRegistrationVerified} 
          />

          <Button 
            onClick={handleContinueToImageUpload} 
            className="w-full" 
            disabled={isLoading || !isRegistrationVerified}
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
        </div>
      )}
    </Form>
  );
};
