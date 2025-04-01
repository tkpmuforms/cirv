
import React, { useState } from 'react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Info, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { sendCheckoutEmail } from '@/utils/sendCheckoutEmail';
import { AttachmentUploader, UploadedAttachment } from '../attachments/AttachmentUploader';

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
  refetch?: () => void; // Add refetch prop
}

export const CheckOutForm = ({ 
  bookingId, 
  carDetails, 
  startDate,
  endDate,
  totalCredits,
  renterId,
  onCompleted,
  refetch // Add refetch to destructuring
}: CheckOutFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachmentsValid, setAttachmentsValid] = useState(false);
  const [odometerReading, setOdometerReading] = useState<number | null>(null);
  const [uploadedAttachments, setUploadedAttachments] = useState<UploadedAttachment[]>([]);
  
  const handleAttachmentsComplete = (attachments: UploadedAttachment[], manualOdometerReading?: number) => {
    setUploadedAttachments(attachments);
    if (manualOdometerReading) {
      setOdometerReading(manualOdometerReading);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!attachmentsValid || !odometerReading) {
      toast.error("Please upload all required photos and enter the odometer reading");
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
        finalOdometer: odometerReading
      });
      
      toast.success("Check-out completed successfully!");
      
      // Call refetch if it exists to refresh booking data
      if (refetch) {
        refetch();
      }
      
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
        <Alert className="mb-6">
          <Info className="h-4 w-4" />
          <AlertDescription>
            Your check-out must be completed by the end of your rental period. The photos help document the condition of the vehicle at the end of your rental.
          </AlertDescription>
        </Alert>
        
        <div className="space-y-6">
          <AttachmentUploader
            bookingId={bookingId}
            required={true}
            attachmentType="check-out"
            onUploadComplete={handleAttachmentsComplete}
            onValidationStatusChange={setAttachmentsValid}
          />
          
          {odometerReading && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h3 className="font-medium text-green-800">Entered Odometer Reading</h3>
              <p className="text-green-700">
                Current reading: {odometerReading.toLocaleString()} miles
              </p>
              {carDetails.odometer && (
                <p className="text-sm text-green-600 mt-1">
                  Trip mileage: {Math.max(0, odometerReading - carDetails.odometer).toLocaleString()} miles
                </p>
              )}
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-end border-t bg-muted/50 px-6 py-4">
        <Button 
          onClick={handleSubmit}
          disabled={!attachmentsValid || !odometerReading || isSubmitting}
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
