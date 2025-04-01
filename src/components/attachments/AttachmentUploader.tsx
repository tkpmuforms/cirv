
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ImageCapture } from "@/components/checkin/ImageCapture";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { Loader2 } from "lucide-react";

export interface UploadedAttachment {
  id: string;
  file_path: string;
  file_name: string;
  url?: string;
  label: string;
  content_type: string;
}

interface AttachmentUploaderProps {
  bookingId: string;
  required: boolean;
  attachmentType: "check-in" | "check-out";
  onUploadComplete: (attachments: UploadedAttachment[]) => void;
  onValidationStatusChange?: (isValid: boolean) => void;
}

export function AttachmentUploader({
  bookingId,
  required,
  attachmentType,
  onUploadComplete,
  onValidationStatusChange
}: AttachmentUploaderProps) {
  const [frontImage, setFrontImage] = useState<string>('');
  const [backImage, setBackImage] = useState<string>('');
  const [leftImage, setLeftImage] = useState<string>('');
  const [rightImage, setRightImage] = useState<string>('');
  const [odometerImage, setOdometerImage] = useState<string>('');
  const [interiorImage, setInteriorImage] = useState<string>('');
  
  const [validatingOdometer, setValidatingOdometer] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [odometerReadingDetected, setOdometerReadingDetected] = useState<number | null>(null);
  const [uploadedAttachments, setUploadedAttachments] = useState<UploadedAttachment[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const requiredImages = {
    front: frontImage,
    back: backImage,
    left: leftImage,
    right: rightImage,
    odometer: odometerImage,
    interior: interiorImage
  };
  
  useEffect(() => {
    // Validate if all required images are present
    const allImagesValid = Object.values(requiredImages).every(img => img.length > 0);
    if (onValidationStatusChange) {
      onValidationStatusChange(allImagesValid && !uploadingImages && !validatingOdometer);
    }
  }, [requiredImages, uploadingImages, validatingOdometer, onValidationStatusChange]);

  // Validate odometer image when it changes
  useEffect(() => {
    if (odometerImage && odometerImage.length > 0) {
      validateOdometerImage(odometerImage);
    } else {
      setOdometerReadingDetected(null);
    }
  }, [odometerImage]);

  const validateOdometerImage = async (imageData: string) => {
    setValidatingOdometer(true);
    setErrors(prev => ({ ...prev, odometer: '' }));
    
    try {
      const { data, error } = await supabase.functions.invoke('validate-car-image', {
        body: { 
          image: imageData,
          type: 'odometer'
        }
      });

      if (error) {
        console.error('Error validating odometer image:', error);
        setErrors(prev => ({ 
          ...prev, 
          odometer: 'Failed to validate odometer image. Please try again.'
        }));
        setOdometerReadingDetected(null);
        return;
      }

      if (data && data.odometerReading) {
        setOdometerReadingDetected(data.odometerReading);
      } else {
        setErrors(prev => ({ 
          ...prev, 
          odometer: 'No odometer reading detected. Please take a clearer photo of the odometer.'
        }));
        setOdometerReadingDetected(null);
      }
    } catch (error) {
      console.error('Error validating odometer image:', error);
      setErrors(prev => ({ 
        ...prev, 
        odometer: 'Failed to validate odometer image. Please try again.'
      }));
      setOdometerReadingDetected(null);
    } finally {
      setValidatingOdometer(false);
    }
  };

  const uploadImages = async (): Promise<UploadedAttachment[]> => {
    setUploadingImages(true);
    const uploadedFiles: UploadedAttachment[] = [];
    const updatedErrors: Record<string, string> = {};
    
    try {
      // Define image labels and their corresponding state values
      const imagesToUpload = [
        { key: 'front', value: frontImage, label: `${attachmentType}-front` },
        { key: 'back', value: backImage, label: `${attachmentType}-back` },
        { key: 'left', value: leftImage, label: `${attachmentType}-left` },
        { key: 'right', value: rightImage, label: `${attachmentType}-right` },
        { key: 'odometer', value: odometerImage, label: `${attachmentType}-odometer` },
        { key: 'interior', value: interiorImage, label: `${attachmentType}-interior` }
      ];
      
      // Process each image
      for (const img of imagesToUpload) {
        if (!img.value) {
          updatedErrors[img.key] = `${img.key.charAt(0).toUpperCase() + img.key.slice(1)} image is required`;
          continue;
        }
        
        // Remove header from base64 string
        const base64Data = img.value.split(',')[1];
        const fileExt = 'jpg';
        const fileName = `${bookingId}/${img.label}-${uuidv4()}.${fileExt}`;
        const filePath = `booking-attachments/${fileName}`;
        
        // Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from('attachments')
          .upload(filePath, decode(base64Data), {
            contentType: 'image/jpeg',
            upsert: true
          });
        
        if (uploadError) {
          console.error(`Error uploading ${img.key} image:`, uploadError);
          updatedErrors[img.key] = `Failed to upload ${img.key} image`;
          continue;
        }
        
        // Get public URL for the uploaded file
        const { data: publicUrlData } = supabase.storage
          .from('attachments')
          .getPublicUrl(filePath);
        
        // Record the uploaded file in booking_attachments table
        const { data: attachmentData, error: attachmentError } = await supabase
          .from('booking_attachments')
          .insert({
            booking_id: bookingId,
            file_path: filePath,
            file_name: fileName,
            content_type: 'image/jpeg',
            label: img.label,
            type: attachmentType
          })
          .select('id')
          .single();
        
        if (attachmentError) {
          console.error(`Error recording ${img.key} attachment:`, attachmentError);
          updatedErrors[img.key] = `Failed to record ${img.key} attachment`;
          continue;
        }
        
        uploadedFiles.push({
          id: attachmentData.id,
          file_path: filePath,
          file_name: fileName,
          url: publicUrlData.publicUrl,
          label: img.label,
          content_type: 'image/jpeg'
        });
      }
      
      setErrors(updatedErrors);
      return uploadedFiles;
    } catch (error) {
      console.error('Error in uploading images:', error);
      toast.error('Failed to upload images. Please try again.');
      return [];
    } finally {
      setUploadingImages(false);
    }
  };
  
  const handleUpload = async () => {
    // Check if all required images are present
    const missingImages = Object.entries(requiredImages)
      .filter(([_, value]) => !value)
      .map(([key]) => key);
    
    if (required && missingImages.length > 0) {
      const updatedErrors: Record<string, string> = {};
      missingImages.forEach(key => {
        updatedErrors[key] = `${key.charAt(0).toUpperCase() + key.slice(1)} image is required`;
      });
      setErrors(updatedErrors);
      toast.error('Please upload all required images');
      return;
    }
    
    if (validatingOdometer) {
      toast.error('Please wait until odometer validation is complete');
      return;
    }
    
    const uploaded = await uploadImages();
    if (uploaded.length > 0) {
      setUploadedAttachments(uploaded);
      onUploadComplete(uploaded);
      toast.success('Images uploaded successfully');
    }
  };
  
  // Helper function to decode base64
  const decode = (base64String: string): Uint8Array => {
    const binaryString = atob(base64String);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };
  
  const imageLabels = {
    front: `Front of vehicle (${attachmentType})`,
    back: `Back of vehicle (${attachmentType})`,
    left: `Left side of vehicle (${attachmentType})`,
    right: `Right side of vehicle (${attachmentType})`,
    odometer: `Odometer reading (${attachmentType})`,
    interior: `Interior of vehicle (${attachmentType})`
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium">{imageLabels.front}</label>
          <ImageCapture 
            value={frontImage} 
            onChange={setFrontImage} 
            error={errors.front}
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium">{imageLabels.back}</label>
          <ImageCapture 
            value={backImage} 
            onChange={setBackImage} 
            error={errors.back}
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium">{imageLabels.left}</label>
          <ImageCapture 
            value={leftImage} 
            onChange={setLeftImage} 
            error={errors.left}
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium">{imageLabels.right}</label>
          <ImageCapture 
            value={rightImage} 
            onChange={setRightImage} 
            error={errors.right}
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium">{imageLabels.odometer}</label>
          <ImageCapture 
            value={odometerImage} 
            onChange={setOdometerImage} 
            error={errors.odometer}
            isValidating={validatingOdometer}
          />
          {odometerReadingDetected !== null && (
            <p className="text-sm text-green-600">
              Detected reading: {odometerReadingDetected.toLocaleString()} miles
            </p>
          )}
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium">{imageLabels.interior}</label>
          <ImageCapture 
            value={interiorImage} 
            onChange={setInteriorImage} 
            error={errors.interior}
          />
        </div>
      </div>
      
      <div className="mt-4">
        <Button 
          onClick={handleUpload} 
          disabled={uploadingImages || validatingOdometer}
          className="w-full"
        >
          {uploadingImages ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading Images...
            </>
          ) : (
            'Upload Images'
          )}
        </Button>
      </div>
      
      {odometerReadingDetected !== null && (
        <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-700 font-medium">
            Verified odometer reading: {odometerReadingDetected.toLocaleString()} miles
          </p>
        </div>
      )}
    </div>
  );
}
