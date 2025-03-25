
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ImageCapture } from "@/components/checkin/ImageCapture";
import { Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { format, isAfter, parse } from "date-fns";

interface RegistrationUploadProps {
  licensePlate: string;
  onVerified: (isValid: boolean) => void;
}

export const RegistrationUpload = ({ licensePlate, onVerified }: RegistrationUploadProps) => {
  const [registrationImage, setRegistrationImage] = useState<string>("");
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const { user } = useAuth();

  const validateRegistration = async () => {
    if (!registrationImage || !user) return;
    
    setIsValidating(true);
    setError(null);
    
    try {
      // Step 1: Validate that the image contains a car registration document
      const { data: validationData, error: validationError } = await supabase.functions.invoke(
        "validate-license-image",
        {
          body: { 
            imageUrl: registrationImage,
            type: "registration_document" 
          }
        }
      );
      
      if (validationError || !validationData?.isValid) {
        setError("The uploaded image doesn't appear to be a valid registration document. Please try again.");
        onVerified(false);
        return;
      }
      
      // Step 2: Extract and validate registration information
      const { data: extractionData, error: extractionError } = await supabase.functions.invoke(
        "extract-registration-data",
        {
          body: { 
            imageUrl: registrationImage,
            expectedLicensePlate: licensePlate,
            userId: user.id
          }
        }
      );
      
      if (extractionError) throw extractionError;
      
      // Check if the extraction was successful and data matches
      if (!extractionData?.isValid) {
        setError(extractionData?.message || "We couldn't verify your registration document. Please try again.");
        onVerified(false);
        return;
      }
      
      // If we get here, the registration document is valid
      setIsVerified(true);
      onVerified(true);
      
    } catch (err) {
      console.error("Registration validation error:", err);
      setError("An error occurred while validating your registration document. Please try again.");
      onVerified(false);
    } finally {
      setIsValidating(false);
    }
  };

  const handleImageChange = (image: string) => {
    setRegistrationImage(image);
    setIsVerified(false);
    setError(null);
  };

  return (
    <div className="space-y-4">
      <div className="border rounded-md p-4 bg-gray-50">
        <h3 className="text-base font-medium mb-2">Vehicle Registration Document</h3>
        <p className="text-sm text-gray-500 mb-4">
          Please upload a clear photo of your current vehicle registration document showing the license plate and registered owner's name.
        </p>
        
        <ImageCapture
          value={registrationImage}
          onChange={handleImageChange}
          error={error || undefined}
          isValidating={isValidating}
        />
        
        {registrationImage && !isValidating && !isVerified && !error && (
          <Button 
            onClick={validateRegistration} 
            className="mt-4 w-full"
            disabled={isValidating}
          >
            Verify Registration
          </Button>
        )}
        
        {isVerified && (
          <div className="mt-4 flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded text-green-700">
            <CheckCircle className="h-5 w-5" />
            <span>Registration document verified successfully!</span>
          </div>
        )}
        
        {error && (
          <div className="mt-4 flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded text-red-700">
            <AlertCircle className="h-5 w-5" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};
