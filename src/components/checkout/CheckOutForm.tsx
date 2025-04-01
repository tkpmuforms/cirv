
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

export const CheckOutForm = ({ 
  bookingId, 
  carDetails, 
  startDate,
  endDate,
  totalCredits,
  renterId,
  onCompleted 
}: CheckOutFormProps) => {
  const [frontImage, setFrontImage] = useState<string>('');
  const [backImage, setBackImage] = useState<string>('');
  const [leftImage, setLeftImage] = useState<string>('');
  const [rightImage, setRightImage] = useState<string>('');
  const [odometerImage, setOdometerImage] = useState<string>('');
  const [interiorImage, setInteriorImage] = useState<string>('');
  const [odometerReading, setOdometerReading] = useState<number | null>(
    carDetails.odometer || null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const allPhotosUploaded = frontImage && backImage && leftImage && rightImage && odometerImage && interiorImage;
  const isFormValid = allPhotosUploaded && odometerReading !== null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) {
      toast.error("Please upload all required photos and provide the odometer reading");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Update booking status to checked-out and add checked_out_at timestamp
      const { error: updateError } = await supabase
        .from('bookings')
        .update({ 
          status: 'checked-out', 
          checked_out_at: new Date().toISOString(),
          odometer_end: odometerReading
        })
        .eq('id', bookingId);
      
      if (updateError) {
        console.error('Error updating booking status:', updateError);
        toast.error("Failed to complete checkout. Please try again.");
        setIsSubmitting(false);
        return;
      }
      
      // Get initial odometer reading
      const { data: bookingData, error: bookingError } = await supabase
        .from('bookings')
        .select('odometer_start')
        .eq('id', bookingId)
        .single();
      
      if (bookingError) {
        console.error('Error fetching booking data:', bookingError);
      }
      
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
        initialOdometer: bookingData?.odometer_start,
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
                value={frontImage} 
                onChange={setFrontImage} 
                error={errors.frontImage}
              />
              <ImageCapture 
                value={backImage} 
                onChange={setBackImage} 
                error={errors.backImage}
              />
              <ImageCapture 
                value={leftImage} 
                onChange={setLeftImage} 
                error={errors.leftImage}
              />
              <ImageCapture 
                value={rightImage} 
                onChange={setRightImage} 
                error={errors.rightImage}
              />
              <ImageCapture 
                value={odometerImage} 
                onChange={setOdometerImage} 
                error={errors.odometerImage}
              />
              <ImageCapture 
                value={interiorImage} 
                onChange={setInteriorImage} 
                error={errors.interiorImage}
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
