import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { validateVIN } from "@/utils/vinValidation";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { calculateCarCredits } from "@/utils/carValuation";

export const CarListingForm = () => {
  const [vin, setVin] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const validation = await validateVIN(vin);
      
      if (!validation.isValid || !validation.carDetails) {
        toast.error(validation.error || "Invalid VIN");
        return;
      }

      const { make, model, year } = validation.carDetails;

      // Calculate credits based on car details
      const credits = await calculateCarCredits({
        make,
        model,
        year,
        bodyStyle: validation.carDetails.bodyStyle,
        fuelType: validation.carDetails.fuelType,
        transmission: validation.carDetails.transmission,
      }, supabase);

      // Insert the car into the database
      const { data: car, error } = await supabase
        .from('cars')
        .insert([
          {
            profile_id: user?.id,
            name: `${year} ${make} ${model}`,
            make,
            model,
            year,
            vin,
            location: "To be specified", // Default value
            credits,
            body_style: validation.carDetails.bodyStyle,
            fuel_type: validation.carDetails.fuelType,
            transmission: validation.carDetails.transmission,
          }
        ])
        .select()
        .single();

      if (error) throw error;

      toast.success("Car validated and listed successfully!");
      navigate(`/cars/${car.id}`, { state: { carDetails: car } });
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to list your car");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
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
            "Validate & List Your Car"
          )}
        </Button>
      </div>
    </form>
  );
};