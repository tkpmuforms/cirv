
import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { validateVIN } from "@/utils/vinValidation";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2, AlertCircle, ArrowLeft, FileText } from "lucide-react";
import { CarReviewForm } from "./CarReviewForm";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";

export const CarListingForm = () => {
  const [vin, setVin] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [validatedData, setValidatedData] = useState<any>(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const handleBack = () => {
    navigate("/my-cars");
  };

  const { data: profile, isLoading: isLoadingProfile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const isProfileComplete = profile && 
    profile.display_name && 
    profile.phone_number &&
    profile.avatar_url &&
    profile.display_name !== `User ${profile.id?.substring(0, 8)}` &&
    profile.avatar_url !== '/placeholder.svg';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const validation = await validateVIN(vin);
      
      if (!validation.isValid || !validation.carDetails) {
        toast.error(validation.error || "Invalid VIN");
        setIsLoading(false);
        return;
      }

      // Check if the car is 5 years old or newer
      const currentYear = new Date().getFullYear();
      if (validation.carDetails.year < currentYear - 5) {
        toast.error("Only cars that are 5 years old or newer can be listed!");
        setIsLoading(false);
        return;
      }

      setValidatedData({ ...validation.carDetails, vin });
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to validate VIN");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    navigate("/list-car");
  }, []);
  
  if (isLoadingProfile) {
    return (
      <div className="flex items-center justify-center p-6">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!isProfileComplete) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md space-y-4">
        <div className="flex items-center gap-2 text-amber-600">
          <AlertCircle className="h-5 w-5" />
          <h2 className="text-lg font-semibold">Setup Your Profile First</h2>
        </div>
        <p className="text-gray-600">
          Before you can list a car, you need to complete your profile information.
          This helps build trust in the community and ensures a better experience for everyone.
        </p>
        <Button 
          onClick={() => navigate('/profile')} 
          className="w-full"
        >
          Complete Profile
        </Button>
      </div>
    );
  }

  if (validatedData) {
    return <CarReviewForm initialData={validatedData} />;
  }

  return (
    <>
      <Button
          variant="ghost"
          className="mb-6 hover:bg-transparent"
          onClick={handleBack}
          disabled={isLoading}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-center text-gray-900">List Your Car</h2>
          <p className="text-sm text-gray-500 text-center">
            Enter your Vehicle Identification Number (VIN) to get started.
            We'll verify your car's information to ensure it's safe to list.
          </p>
          <p className="text-xs text-gray-500 text-center">
            Note: Only cars that are 5 years old or newer can be listed.
          </p>
        </div>

        <div className="p-4 bg-blue-50 border border-blue-100 rounded-md">
          <div className="flex items-start gap-3">
            <FileText className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">Registration Verification Required</h3>
              <p className="text-xs text-blue-600 mt-1">
                You'll need to provide a clear photo of your vehicle registration document showing:
              </p>
              <ul className="text-xs text-blue-600 mt-1 list-disc list-inside">
                <li>License plate matching your vehicle</li>
                <li>Your name as the registered owner</li>
                <li>Current (non-expired) registration status</li>
              </ul>
            </div>
          </div>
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
    </>
  );
};
