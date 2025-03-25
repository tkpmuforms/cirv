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
        const base64Data = data[field].split(',')[1];
        const fileName = `${field}.jpg`;
        
        const { error } = await supabase.storage
          .from('cirv')
          .upload(`dev/checkins/${bookingId}/${fileName}`, base64Data, {
            contentType: 'image/jpeg',
            upsert: true
          });
        
        if (error) throw new Error(`Error uploading ${field}: ${error.message}`);
        setProgress(10 + Math.round((index + 1) / imageFields.length * 50));
      });
      
      await Promise.all(uploadPromises);
      setProgress(60);
      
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
      
      setProgress(80);
      
      // Invalidate queries to refresh UI
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
      await queryClient.invalidateQueries({ queryKey: ['booking', bookingId] });
      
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

  // Separate form state between steps
  const goToNextStep = () => {
    if (currentStep === 1 && form.getValues().licenseFront && form.getValues().licenseBack) {
      // Before moving to step 2, clear any previously set car photo values
      // This ensures car photos from a previous attempt won't be visible
      form.setValue("carFront", "", { shouldValidate: false });
      form.setValue("carBack", "", { shouldValidate: false });
      form.setValue("carLeft", "", { shouldValidate: false });
      form.setValue("carRight", "", { shouldValidate: false });
      form.clearErrors(["carFront", "carBack", "carLeft", "carRight"]);
      
      setCurrentStep(2);
    } else if (currentStep === 2 && 
              form.getValues().carFront && 
              form.getValues().carBack && 
              form.getValues().carLeft && 
              form.getValues().carRight) {
      // Before moving to step 3, clear any previously set interior/odometer values
      form.setValue("carOdometer", "", { shouldValidate: false });
      form.setValue("carInterior", "", { shouldValidate: false });
      form.clearErrors(["carOdometer", "carInterior"]);
      
      setCurrentStep(3);
    } else if (currentStep === 3 && 
              form.getValues().carOdometer && 
              form.getValues().carInterior) {
      setCurrentStep(4);
    }
  };

  const goToPreviousStep = () => {
    setCurrentStep(currentStep - 1);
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
              <FormField
                control={form.control}
                name="licenseFront"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Driver's License (Front)</FormLabel>
                    <ImageCapture
                      value={field.value}
                      onChange={async (imageData) => {
                        const isValid = await validateAndUploadImage(imageData, "license_front", "licenseFront");
                        if (isValid) field.onChange(imageData);
                      }}
                      error={validationErrors.licenseFront}
                      isValidating={validatingField === "licenseFront"}
                      isLicense={true}
                    />
                    {validationErrors.licenseFront && (
                      <FormMessage>{validationErrors.licenseFront}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="licenseBack"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Driver's License (Back)</FormLabel>
                    <ImageCapture
                      value={field.value}
                      onChange={async (imageData) => {
                        const isValid = await validateAndUploadImage(imageData, "license_back", "licenseBack");
                        if (isValid) field.onChange(imageData);
                      }}
                      error={validationErrors.licenseBack}
                      isValidating={validatingField === "licenseBack"}
                      isLicense={true}
                    />
                    {validationErrors.licenseBack && (
                      <FormMessage>{validationErrors.licenseBack}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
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
            
            {/* Only render car exterior fields in step 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="carFront"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Front View</FormLabel>
                    <ImageCapture
                      value={field.value}
                      onChange={async (imageData) => {
                        const isValid = await validateAndUploadImage(imageData, "car_exterior", "carFront");
                        if (isValid) field.onChange(imageData);
                      }}
                      error={validationErrors.carFront}
                      isValidating={validatingField === "carFront"}
                    />
                    {validationErrors.carFront && (
                      <FormMessage>{validationErrors.carFront}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="carBack"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Back View</FormLabel>
                    <ImageCapture
                      value={field.value}
                      onChange={async (imageData) => {
                        const isValid = await validateAndUploadImage(imageData, "car_exterior", "carBack");
                        if (isValid) field.onChange(imageData);
                      }}
                      error={validationErrors.carBack}
                      isValidating={validatingField === "carBack"}
                    />
                    {validationErrors.carBack && (
                      <FormMessage>{validationErrors.carBack}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="carLeft"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Left Side</FormLabel>
                    <ImageCapture
                      value={field.value}
                      onChange={async (imageData) => {
                        const isValid = await validateAndUploadImage(imageData, "car_exterior", "carLeft");
                        if (isValid) field.onChange(imageData);
                      }}
                      error={validationErrors.carLeft}
                      isValidating={validatingField === "carLeft"}
                    />
                    {validationErrors.carLeft && (
                      <FormMessage>{validationErrors.carLeft}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="carRight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Right Side</FormLabel>
                    <ImageCapture
                      value={field.value}
                      onChange={async (imageData) => {
                        const isValid = await validateAndUploadImage(imageData, "car_exterior", "carRight");
                        if (isValid) field.onChange(imageData);
                      }}
                      error={validationErrors.carRight}
                      isValidating={validatingField === "carRight"}
                    />
                    {validationErrors.carRight && (
                      <FormMessage>{validationErrors.carRight}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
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
            
            {/* Only render interior and odometer fields in step 3 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="carOdometer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Odometer Reading</FormLabel>
                    <ImageCapture
                      value={field.value}
                      onChange={async (imageData) => {
                        const isValid = await validateAndUploadImage(imageData, "car_odometer", "carOdometer");
                        if (isValid) field.onChange(imageData);
                      }}
                      error={validationErrors.carOdometer}
                      isValidating={validatingField === "carOdometer"}
                    />
                    {validationErrors.carOdometer && (
                      <FormMessage>{validationErrors.carOdometer}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="carInterior"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interior View</FormLabel>
                    <ImageCapture
                      value={field.value}
                      onChange={async (imageData) => {
                        const isValid = await validateAndUploadImage(imageData, "car_interior", "carInterior");
                        if (isValid) field.onChange(imageData);
                      }}
                      error={validationErrors.carInterior}
                      isValidating={validatingField === "carInterior"}
                    />
                    {validationErrors.carInterior && (
                      <FormMessage>{validationErrors.carInterior}</FormMessage>
                    )}
                  </FormItem>
                )}
              />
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
                {carInfo} and your driver's license. These photos will be used in case of any disputes.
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
                disabled={!form.formState.isValid || isSubmitting || !!validatingField}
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

  // Add a full-screen overlay during submission
  if (isSubmitting) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
          <div className="flex flex-col items-center gap-6">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <h3 className="text-xl font-medium">Processing Check-in</h3>
            <Progress value={progress} className="w-full" />
            <p className="text-sm text-center text-gray-700">
              Please don't close this window while we're processing your check-in ({progress}%)
            </p>
          </div>
        </div>
      </div>
    );
  }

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
