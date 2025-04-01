
import React, { useState } from 'react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Info, Loader2 } from "lucide-react";
import { ImageCapture } from "@/components/checkin/ImageCapture";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { sendCheckoutEmail } from '@/utils/sendCheckoutEmail';

interface CheckOutFormProps {
  bookingId: string;
  carDetails: {
    id: string;
    make: string;
    model: string;
    year: number;
    address?: string;
    city: string;
    state: string;
    profile_id: string;
    odometer?: number;
  };
  startDate: string;
  endDate: string;
  totalCredits: number;
  renterId: string;
  onCompleted: () => void;
}

interface UploadResult {
  success: boolean;
  filePath?: string;
  error?: string;
}

export const CheckOutForm = ({ 
  bookingId, 
  carDetails, 
  startDate,
  endDate,
  totalCredits,
  renterId,
  onCompleted 
}: CheckOutFormProps) => {
  const [frontPhoto, setFrontPhoto] = useState<File | null>(null);
  const [backPhoto, setBackPhoto] = useState<File | null>(null);
  const [leftPhoto, setLeftPhoto] = useState<File | null>(null);
  const [rightPhoto, setRightPhoto] = useState<File | null>(null);
  const [odometerPhoto, setOdometerPhoto] = useState<File | null>(null);
  const [interiorPhoto, setInteriorPhoto] = useState<File | null>(null);
  const [odometerReading, setOdometerReading] = useState<number | null>(
    carDetails.odometer || null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const allPhotosUploaded = frontPhoto && backPhoto && leftPhoto && rightPhoto && odometerPhoto && interiorPhoto;
  const isFormValid = allPhotosUploaded && odometerReading;

  const uploadImage = async (file: File, folderPath: string): Promise<UploadResult> => {
    if (!file) return { success: false, error: 'No file provided' };

    const fileExt = file.name.split('.').pop();
    const filePath = `${folderPath}/${Math.random().toString(36).substring(2)}.${fileExt}`;
    
    // Upload the file to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('bookings')
      .upload(filePath, file);
    
    if (uploadError) {
      console.error('Error uploading image:', uploadError);
      return { success: false, error: uploadError.message };
    }
    
    return { success: true, filePath };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) {
      toast.error("Please upload all required photos and provide the odometer reading");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const folderPath = `checkout/${bookingId}`;
      
      // Upload all photos
      const frontResult = await uploadImage(frontPhoto!, folderPath);
      const backResult = await uploadImage(backPhoto!, folderPath);
      const leftResult = await uploadImage(leftPhoto!, folderPath);
      const rightResult = await uploadImage(rightPhoto!, folderPath);
      const odometerResult = await uploadImage(odometerPhoto!, folderPath);
      const interiorResult = await uploadImage(interiorPhoto!, folderPath);
      
      // Check if all uploads were successful
      const allUploadsSuccessful = 
        frontResult.success && 
        backResult.success && 
        leftResult.success && 
        rightResult.success && 
        odometerResult.success && 
        interiorResult.success;
      
      if (!allUploadsSuccessful) {
        toast.error("Failed to upload one or more images. Please try again.");
        setIsSubmitting(false);
        return;
      }
      
      // Update booking status to checked-out and add checked_out_at timestamp
      const { error: updateError } = await supabase
        .from('bookings')
        .update({ 
          status: 'checked-out', 
          checked_out_at: new Date().toISOString(),
          final_odometer: odometerReading
        })
        .eq('id', bookingId);
      
      if (updateError) {
        console.error('Error updating booking status:', updateError);
        toast.error("Failed to complete checkout. Please try again.");
        setIsSubmitting(false);
        return;
      }
      
      // Save attachment records
      const attachments = [
        { booking_id: bookingId, file_path: frontResult.filePath, file_type: 'car_front_checkout' },
        { booking_id: bookingId, file_path: backResult.filePath, file_type: 'car_back_checkout' },
        { booking_id: bookingId, file_path: leftResult.filePath, file_type: 'car_left_checkout' },
        { booking_id: bookingId, file_path: rightResult.filePath, file_type: 'car_right_checkout' },
        { booking_id: bookingId, file_path: odometerResult.filePath, file_type: 'odometer_checkout' },
        { booking_id: bookingId, file_path: interiorResult.filePath, file_type: 'interior_checkout' },
      ];
      
      const { error: attachmentsError } = await supabase
        .from('booking_attachments')
        .insert(attachments);
      
      if (attachmentsError) {
        console.error('Error saving attachments:', attachmentsError);
        toast.error("Failed to save attachments. Please try again.");
        setIsSubmitting(false);
        return;
      }

      // Get initial odometer reading
      const { data: bookingData } = await supabase
        .from('bookings')
        .select('initial_odometer')
        .eq('id', bookingId)
        .single();
      
      // Send checkout emails
      await sendCheckoutEmail({
        id: bookingId,
        carId: carDetails.id,
        make: carDetails.make,
        model: carDetails.model,
        year: carDetails.year,
        startDate,
        endDate,
        totalCredits,
        carOwnerId: carDetails.profile_id,
        renterId,
        initialOdometer: bookingData?.initial_odometer,
        finalOdometer: odometerReading || undefined
      });
      
      toast.success("Check-out completed successfully!");
      onCompleted();
    } catch (error) {
      console.error('Error during checkout process:', error);
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="shadow-md border-primary-light">
      <CardHeader className="bg-primary-100">
        <CardTitle className="text-xl">Complete Check-out</CardTitle>
        <CardDescription>
          Please submit the required photos to complete your check-out.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit}>
          <Alert className="mb-6">
            <Info className="h-4 w-4" />
            <AlertDescription>
              Your check-out must be completed by the end of your rental period. The photos help document the condition of the vehicle at the end of your rental.
            </AlertDescription>
          </Alert>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ImageCapture 
                title="Front of Vehicle" 
                onCapture={setFrontPhoto} 
                imageFile={frontPhoto}
                required
                disabled={isSubmitting}
              />
              <ImageCapture 
                title="Back of Vehicle" 
                onCapture={setBackPhoto} 
                imageFile={backPhoto}
                required
                disabled={isSubmitting}
              />
              <ImageCapture 
                title="Left Side of Vehicle" 
                onCapture={setLeftPhoto} 
                imageFile={leftPhoto}
                required
                disabled={isSubmitting}
              />
              <ImageCapture 
                title="Right Side of Vehicle" 
                onCapture={setRightPhoto} 
                imageFile={rightPhoto}
                required
                disabled={isSubmitting}
              />
              <ImageCapture 
                title="Odometer Reading" 
                onCapture={setOdometerPhoto} 
                imageFile={odometerPhoto}
                required
                disabled={isSubmitting}
              />
              <ImageCapture 
                title="Interior of Vehicle" 
                onCapture={setInteriorPhoto} 
                imageFile={interiorPhoto}
                required
                disabled={isSubmitting}
              />
            </div>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="odometer" className="block text-sm font-medium text-gray-700 mb-1">
                  Current Odometer Reading (miles)
                </label>
                <input
                  type="number"
                  id="odometer"
                  value={odometerReading || ''}
                  onChange={(e) => setOdometerReading(Number(e.target.value))}
                  className="px-3 py-2 border border-gray-300 rounded-md w-full"
                  placeholder="Enter current odometer reading"
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-end border-t bg-muted/50 px-6 py-4">
        <Button 
          onClick={handleSubmit}
          disabled={!isFormValid || isSubmitting}
          className="flex items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <CheckCircle className="h-4 w-4" />
              Complete Check-out
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};
