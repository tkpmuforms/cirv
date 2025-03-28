import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, CheckCircle, Upload, Info, AlertTriangle, RotateCcw, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ImageCapture } from "./ImageCapture";
import { useQueryClient } from "@tanstack/react-query";
import { sendCheckinEmail } from "@/utils/sendCheckinEmail";

const formSchema = z.object({
  licenseFront: z.string().min(1, "Driver's license front is required"),
  licenseBack: z.string().min(1, "Driver's license back is required"),
  carFront: z.string().min(1, "Car front photo is required"),
  carBack: z.string().min(1, "Car back photo is required"),
  carLeft: z.string().min(1, "Car left side photo is required"),
  carRight: z.string().min(1, "Car right side photo is required"),
  carOdometer: z.string().min(1, "Odometer photo is required"),
  carInterior: z.string().min(1, "Car interior photo is required"),
});

type FormValues = z.infer<typeof formSchema>;

interface CheckInFormProps {
  bookingId: string;
  carDetails: {
    id: string;
    make: string;
    model: string;
    year: number;
  };
  onComplete: () => void;
}

export function CheckInForm({ bookingId, carDetails, onComplete }: CheckInFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [progress, setProgress] = useState(0);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [validatingField, setValidatingField] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Define the form fields for each step
  const step1Fields = ["licenseFront", "licenseBack"];
  const step2Fields = ["carFront", "carBack", "carLeft", "carRight"];
  const step3Fields = ["carOdometer", "carInterior"];

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      licenseFront: "",
      licenseBack: "",
      carFront: "",
      carBack: "",
      carLeft: "",
      carRight: "",
      carOdometer: "",
      carInterior: "",
    },
  });

  const validateAndUploadImage = async (imageData: string, type: string, field: keyof FormValues) => {
    try {
      setValidatingField(field);
      setValidationErrors(prev => ({ ...prev, [field]: "" }));
      
      // Validate image with OpenAI
      const validateType = field.includes("license") 
        ? field === "licenseFront" ? "license_front" : "license_back"
        : field === "carOdometer" 
          ? "car_odometer" 
          : field === "carInterior"
            ? "car_interior"
            : "car_exterior";
      
      const { data: validationResult, error: validationError } = await supabase.functions.invoke(
        'validate-license-image',
        {
          body: { 
            imageUrl: imageData,
            type: validateType
          }
        }
      );

      if (validationError) {
        console.error(`Error validating ${field}:`, validationError);
        setValidationErrors(prev => ({ 
          ...prev, 
          [field]: `Error validating image: ${validationError.message}`
        }));
        return false;
      }

      if (!validationResult.isValid) {
        setValidationErrors(prev => ({ 
          ...prev, 
          [field]: `The image doesn't appear to be a valid ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}. Please try again.`
        }));
        return false;
      }

      // Store the image data in the form
      form.setValue(field, imageData);
      return true;
    } catch (error) {
      console.error(`Error processing ${field}:`, error);
      setValidationErrors(prev => ({ 
        ...prev, 
        [field]: `Error processing image: ${error instanceof Error ? error.message : String(error)}`
      }));
      return false;
    } finally {
      setValidatingField(null);
    }
  };

  const uploadAllImages = async (data: FormValues) => {
    try {
      setProgress(10);
      const imageFields: (keyof FormValues)[] = [
        "licenseFront", "licenseBack", "carFront", "carBack", 
        "carLeft", "carRight", "carOdometer", "carInterior"
      ];
      
      const uploadPromises = imageFields.map(async (field, index) => {
        // Convert data URI to Blob
        const res = await fetch(data[field]);
        const blob = await res.blob();
        
        // Create a proper file name with extension
        const fileName = `${field}.jpg`;
        const file = new File([blob], fileName, { type: 'image/jpeg' });
        
        // Upload using the same method as in CarImageUpload
        const { error } = await supabase.storage
          .from('cirv')
          .upload(`dev/checkins/${bookingId}/${fileName}`, file, {
            cacheControl: '3600',
            upsert: true
          });
        
        if (error) throw new Error(`Error uploading ${field}: ${error.message}`);
        setProgress(10 + Math.round((index + 1) / imageFields.length * 50));
      });
      
      await Promise.all(uploadPromises);
      
      setProgress(60);
      
      // Fetch booking details with joins to get all required information
      const { data: bookingDetails, error: bookingError } = await supabase
        .from("bookings")
        .select(`
          id,
          car_id,
          end_date,
          start_date,
          insurance_option,
          profile_id,
          total_credits,
          created_at,
          cars (
            vin,
            make,
            model,
            year,
            profile_id,
            profiles (
              id,
              display_name
            )
          ),
          profiles!bookings_profile_id_fkey (
            id,
            display_name
          )
        `)
        .eq('id', bookingId)
        .single() as any;
      
      if (bookingError) {
        console.error('Error fetching booking details:', bookingError);
        throw bookingError;
      }
      
      // Update booking status
      const { error: updateError } = await supabase
        .from('bookings')
        .update({ 
          status: 'checked-in',
          checked_in_at: new Date().toISOString(),
          odometer_start: Number(data.carOdometer)
        })
        .eq('id', bookingId);
      
      if (updateError) throw new Error(`Error updating booking: ${updateError.message}`);
      
      setProgress(70);
      
      // Explicitly update renter and owner credits after successful check-in
      try {
        // Update renter credits
        const { data: renterCreditResult, error: renterCreditError } = await supabase.functions.invoke(
          'update-renter-credits',
          { body: { bookingId } }
        );
        
        if (renterCreditError) {
          console.error('Error updating renter credits:', renterCreditError);
          toast.error(`Warning: Failed to update renter credits. Please contact support.`);
        } else {
          console.log('Renter credits updated successfully:', renterCreditResult);
        }
        
        setProgress(80);
        
        // Update owner credits
        const { data: ownerCreditResult, error: ownerCreditError } = await supabase.functions.invoke(
          'update-owner-credits',
          { body: { bookingId } }
        );
        
        if (ownerCreditError) {
          console.error('Error updating owner credits:', ownerCreditError);
          toast.error(`Warning: Failed to update owner credits. Please contact support.`);
        } else {
          console.log('Owner credits updated successfully:', ownerCreditResult);
        }
        
        setProgress(85);

        // Send check-in confirmation emails to both parties
        try {
          await sendCheckinEmail({
            id: bookingDetails.id,
            carId: bookingDetails.car_id,
            make: bookingDetails.cars.make,
            model: bookingDetails.cars.model,
            year: bookingDetails.cars.year,
            startDate: bookingDetails.start_date,
            endDate: bookingDetails.end_date,
            totalCredits: bookingDetails.total_credits,
            carOwnerId: bookingDetails.cars.profile_id,
            renterId: bookingDetails.profile_id,
            renterName: bookingDetails.profiles.display_name,
            ownerName: bookingDetails.cars.profiles.display_name
          });
          
          console.log('Check-in emails sent successfully');
        } catch (emailError) {
          console.error('Error sending check-in emails:', emailError);
          // Continue with the check-in process even if emails fail to send
        }
        
        setProgress(90);
      } catch (creditError) {
        console.error('Error during credit update:', creditError);
        toast.error(`Warning: There was an issue updating credits. Please contact support.`);
        // Continue with the check-in process even if credits fail to update
      }
      
      // Invalidate queries to refresh UI
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
      await queryClient.invalidateQueries({ queryKey: ['booking', bookingId] });
      
      // Invalidate credit balance queries to ensure UI updates with new balance
      await queryClient.invalidateQueries({ queryKey: ['credit-balance'] });
      await queryClient.invalidateQueries({ queryKey: ['profile'] });
      
      setProgress(100);
      return true;
    } catch (error) {
      console.error('Error during check-in:', error);
      toast.error(`Check-in failed: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      
      const values = form.getValues();
      const result = await uploadAllImages(values);
      
      if (result) {
        toast.success("Check-in completed successfully!");
        onComplete();
      }
    } catch (error) {
      console.error('Error submitting check-in:', error);
      toast.error(`Check-in failed: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Completely reset fields for upcoming steps when moving between steps
  const resetStepFields = (stepNumber: number) => {
    let fieldsToReset: (keyof FormValues | any)[]  = [];
    
    if (stepNumber === 1) {
      // Moving to step 1 - clear everything except license fields
      fieldsToReset = [...step2Fields, ...step3Fields];
    } else if (stepNumber === 2) {
      // Moving to step 2 - clear step 3 fields
      fieldsToReset = [...step3Fields];
    } else if (stepNumber === 3) {
      // Moving to step 3 - no need to clear anything
      fieldsToReset = [];
    }
    
    // Reset all the identified fields to empty strings
    fieldsToReset.forEach(field => {
      form.setValue(field, "", { shouldValidate: false });
      form.clearErrors([field]);
    });
  };

  const goToNextStep = () => {
    const currentValues = form.getValues();
    
    if (currentStep === 1 && currentValues.licenseFront && currentValues.licenseBack) {
      resetStepFields(2); // Reset fields for step 2
      setCurrentStep(2);
    } else if (currentStep === 2 && 
              currentValues.carFront && 
              currentValues.carBack && 
              currentValues.carLeft && 
              currentValues.carRight) {
      resetStepFields(3); // Reset fields for step 3
      setCurrentStep(3);
    } else if (currentStep === 3 && 
              currentValues.carOdometer && 
              currentValues.carInterior) {
      setCurrentStep(4);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 1) {
      resetStepFields(currentStep - 1);
      setCurrentStep(currentStep - 1);
    }
  };

  // Helper to check if we should show a specific field based on current step
  const shouldShowField = (field: keyof FormValues) => {
    if (currentStep === 1) return step1Fields.includes(field);
    if (currentStep === 2) return step2Fields.includes(field);
    if (currentStep === 3) return step3Fields.includes(field);
    return true; // Show all in review step
  };

  const renderStep = () => {
    const carInfo = `${carDetails.year} ${carDetails.make} ${carDetails.model}`;
    
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Step 1: Driver's License Verification</h3>
            <p className="text-sm text-gray-500">
              Please take clear photos of the front and back of your driver's license.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {step1Fields.map(field => (
                <FormField
                  key={field}
                  control={form.control}
                  name={field as keyof FormValues}
                  render={({ field: formField }) => (
                    <FormItem>
                      <FormLabel>{field === "licenseFront" ? "Driver's License (Front)" : "Driver's License (Back)"}</FormLabel>
                      <ImageCapture
                        value={formField.value}
                        onChange={async (imageData) => {
                          const isValid = await validateAndUploadImage(
                            imageData, 
                            field === "licenseFront" ? "license_front" : "license_back", 
                            field as keyof FormValues
                          );
                          if (isValid) formField.onChange(imageData);
                        }}
                        error={validationErrors[field]}
                        isValidating={validatingField === field}
                        isLicense={true}
                      />
                      {validationErrors[field] && (
                        <FormMessage>{validationErrors[field]}</FormMessage>
                      )}
                    </FormItem>
                  )}
                />
              ))}
            </div>
            
            <div className="flex justify-end">
              <Button 
                type="button" 
                onClick={goToNextStep}
                disabled={!form.getValues().licenseFront || !form.getValues().licenseBack || isSubmitting || !!validatingField}
              >
                Next
              </Button>
            </div>
          </div>
        );
        
      case 2:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Step 2: Car Exterior Photos</h3>
            <p className="text-sm text-gray-500">
              Please take clear photos of all sides of the {carInfo}.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {step2Fields.map(field => (
                <FormField
                  key={field}
                  control={form.control}
                  name={field as keyof FormValues}
                  render={({ field: formField }) => (
                    <FormItem>
                      <FormLabel>
                        {field === "carFront" ? "Front View" : 
                         field === "carBack" ? "Back View" : 
                         field === "carLeft" ? "Left Side" : "Right Side"}
                      </FormLabel>
                      <ImageCapture
                        value={formField.value}
                        onChange={async (imageData) => {
                          const isValid = await validateAndUploadImage(
                            imageData, 
                            "car_exterior", 
                            field as keyof FormValues
                          );
                          if (isValid) formField.onChange(imageData);
                        }}
                        error={validationErrors[field]}
                        isValidating={validatingField === field}
                      />
                      {validationErrors[field] && (
                        <FormMessage>{validationErrors[field]}</FormMessage>
                      )}
                    </FormItem>
                  )}
                />
              ))}
            </div>
            
            <div className="flex justify-between">
              <Button 
                type="button" 
                variant="outline" 
                onClick={goToPreviousStep}
                disabled={isSubmitting || !!validatingField}
              >
                Back
              </Button>
              <Button 
                type="button" 
                onClick={goToNextStep}
                disabled={
                  !form.getValues().carFront || 
                  !form.getValues().carBack || 
                  !form.getValues().carLeft || 
                  !form.getValues().carRight ||
                  isSubmitting ||
                  !!validatingField
                }
              >
                Next
              </Button>
            </div>
          </div>
        );
        
      case 3:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Step 3: Additional Car Details</h3>
            <p className="text-sm text-gray-500">
              Please take photos of the odometer and car interior.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {step3Fields.map(field => (
                <FormField
                  key={field}
                  control={form.control}
                  name={field as keyof FormValues}
                  render={({ field: formField }) => (
                    <FormItem>
                      <FormLabel>
                        {field === "carOdometer" ? "Odometer Reading" : "Interior View"}
                      </FormLabel>
                      <ImageCapture
                        value={formField.value}
                        onChange={async (imageData) => {
                          const isValid = await validateAndUploadImage(
                            imageData, 
                            field === "carOdometer" ? "car_odometer" : "car_interior", 
                            field as keyof FormValues
                          );
                          if (isValid) formField.onChange(imageData);
                        }}
                        error={validationErrors[field]}
                        isValidating={validatingField === field}
                      />
                      {validationErrors[field] && (
                        <FormMessage>{validationErrors[field]}</FormMessage>
                      )}
                    </FormItem>
                  )}
                />
              ))}
            </div>
            
            <div className="flex justify-between">
              <Button 
                type="button" 
                variant="outline" 
                onClick={goToPreviousStep}
                disabled={isSubmitting || !!validatingField}
              >
                Back
              </Button>
              <Button 
                type="button" 
                onClick={goToNextStep}
                disabled={
                  !form.getValues().carOdometer || 
                  !form.getValues().carInterior || 
                  isSubmitting || 
                  !!validatingField
                }
              >
                Next
              </Button>
            </div>
          </div>
        );
        
      case 4:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Review and Submit</h3>
            <p className="text-sm text-gray-500">
              Please review all information before submitting your check-in.
            </p>
            
            <Alert>
              <AlertDescription>
                By submitting this check-in, you confirm that all photos accurately represent the 
                {` ${carInfo}`} and your driver's license. These photos will be used in case of any disputes.
              </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {Object.entries(form.getValues()).map(([key, value]) => (
                value ? (
                  <div key={key} className="relative h-24 w-full rounded overflow-hidden border">
                    <img 
                      src={value} 
                      alt={key} 
                      className="h-full w-full object-cover"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-0 right-0 bg-white/50 hover:bg-white/80"
                      onClick={() => {
                        form.setValue(key as keyof FormValues, "");
                        const step = key.includes("license") ? 1 : 
                                    (key.includes("carFront") || key.includes("carBack") || 
                                     key.includes("carLeft") || key.includes("carRight")) ? 2 : 3;
                        setCurrentStep(step);
                      }}
                      disabled={isSubmitting}
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                    <div className="absolute bottom-0 left-0 right-0 bg-white/70 text-xs p-1 text-center truncate">
                      {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                    </div>
                  </div>
                ) : null
              ))}
            </div>
            
            {isSubmitting && (
              <div className="space-y-2">
                <Progress value={progress} className="w-full" />
                <p className="text-sm text-center text-gray-500">
                  Submitting check-in... {progress}%
                </p>
              </div>
            )}
            
            <div className="flex justify-between">
              <Button 
                type="button" 
                variant="outline" 
                onClick={goToPreviousStep}
                disabled={isSubmitting || !!validatingField}
              >
                Back
              </Button>
              <Button 
                type="button" 
                disabled={isSubmitting || !!validatingField}
                onClick={handleSubmit}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Complete Check-in"
                )}
              </Button>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <Form {...form}>
      <form className="space-y-6">
        <div className="bg-white p-4 rounded-lg">
          <div className="flex items-center mb-4">
            <div className="flex-1">
              <h2 className="text-xl font-bold">Car Check-in</h2>
              <p className="text-sm text-gray-500">
                Please complete all steps to check in your rental car.
              </p>
            </div>
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-white">
              {currentStep}/4
            </div>
          </div>
          
          <div className="flex justify-between mb-6">
            {[1, 2, 3, 4].map((step) => (
              <div 
                key={step} 
                className={`flex flex-col items-center ${step <= currentStep ? 'text-primary' : 'text-gray-400'}`}
              >
                <div 
                  className={`flex items-center justify-center w-8 h-8 rounded-full border-2 mb-1
                    ${step < currentStep ? 'bg-primary border-primary text-white' : 
                      step === currentStep ? 'border-primary text-primary' : 'border-gray-200'}`}
                >
                  {step < currentStep ? <CheckCircle className="h-4 w-4" /> : step}
                </div>
                <span className="text-xs hidden md:inline">
                  {step === 1 ? 'License' : 
                   step === 2 ? 'Exterior' : 
                   step === 3 ? 'Details' : 'Submit'}
                </span>
              </div>
            ))}
          </div>
          
          {renderStep()}
        </div>
      </form>
    </Form>
  );
}
