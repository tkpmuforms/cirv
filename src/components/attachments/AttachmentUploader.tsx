import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ImageCapture } from "@/components/checkin/ImageCapture";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  onUploadComplete: (attachments: UploadedAttachment[], odometerReading?: number) => void;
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
  
  const [uploadingImages, setUploadingImages] = useState(false);
  const [odometerReading, setOdometerReading] = useState<number | null>(null);
  const [uploadedAttachments, setUploadedAttachments] = useState<UploadedAttachment[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadAttempted, setUploadAttempted] = useState(false);

  const requiredImages = {
    front: frontImage,
    back: backImage,
    left: leftImage,
    right: rightImage,
    odometer: odometerImage,
    interior: interiorImage
  };
  
  useEffect(() => {
    // Validate if all required images are present and odometer reading is entered
    const allImagesValid = Object.values(requiredImages).every(img => img.length > 0);
    const isValid = allImagesValid && 
                    !uploadingImages && 
                    (attachmentType === 'check-out' ? odometerReading !== null : true);
    
    if (onValidationStatusChange) {
      onValidationStatusChange(isValid);
    }
    
    // Reset upload attempted state when images change
    if (uploadAttempted) {
      setUploadAttempted(false);
    }
  }, [
    requiredImages,
    uploadingImages,
    odometerReading,
    onValidationStatusChange,
    attachmentType,
    uploadAttempted
  ]);

  const handleOdometerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      setOdometerReading(null);
      return;
    }
    
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue) && numValue >= 0) {
      setOdometerReading(numValue);
      setErrors(prev => ({ ...prev, odometerReading: '' }));
    } else {
      setErrors(prev => ({ 
        ...prev, 
        odometerReading: 'Please enter a valid odometer reading (positive number)' 
      }));
    }
  };

  const clearImage = (imageType: keyof typeof requiredImages) => {
    switch (imageType) {
      case 'front':
        setFrontImage('');
        break;
      case 'back':
        setBackImage('');
        break;
      case 'left':
        setLeftImage('');
        break;
      case 'right':
        setRightImage('');
        break;
      case 'odometer':
        setOdometerImage('');
        break;
      case 'interior':
        setInteriorImage('');
        break;
    }
    
    // Clear any associated errors
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[imageType];
      return newErrors;
    });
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
        const fileName = `${img.label}-${uuidv4()}.${fileExt}`;
        
        // Use the same folder structure as check-in (dev/checkouts/bookingId/...)
        const folderPath = attachmentType === 'check-in' 
          ? `dev/checkins/${bookingId}`
          : `dev/checkouts/${bookingId}`;
        
        const filePath = `${folderPath}/${fileName}`;
        
        // Convert base64 to blob
        const res = await fetch(img.value);
        const blob = await res.blob();
        const file = new File([blob], fileName, { type: 'image/jpeg' });
        
        // Upload to Supabase Storage using the 'cirv' bucket (same as in CheckInForm)
        const { error: uploadError } = await supabase.storage
          .from('cirv')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true
          });
        
        if (uploadError) {
          console.error(`Error uploading ${img.key} image:`, uploadError);
          updatedErrors[img.key] = `Failed to upload ${img.key} image. Click to retry.`;
          continue;
        }
        
        // Get public URL for the uploaded file
        const { data: publicUrlData } = supabase.storage
          .from('cirv')
          .getPublicUrl(filePath);
        
        const attachmentId = uuidv4();
        
        uploadedFiles.push({
          id: attachmentId,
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
      setUploadAttempted(true);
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
    
    if (attachmentType === 'check-out' && odometerReading === null) {
      setErrors(prev => ({
        ...prev,
        odometerReading: 'Please enter the odometer reading'
      }));
      toast.error('Please enter the odometer reading');
      return;
    }
    
    const uploaded = await uploadImages();
    if (uploaded.length > 0) {
      setUploadedAttachments(uploaded);
      onUploadComplete(uploaded, odometerReading || undefined);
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
            onClear={() => clearImage('front')}
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium">{imageLabels.back}</label>
          <ImageCapture 
            value={backImage} 
            onChange={setBackImage} 
            error={errors.back}
            onClear={() => clearImage('back')}
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium">{imageLabels.left}</label>
          <ImageCapture 
            value={leftImage} 
            onChange={setLeftImage} 
            error={errors.left}
            onClear={() => clearImage('left')}
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium">{imageLabels.right}</label>
          <ImageCapture 
            value={rightImage} 
            onChange={setRightImage} 
            error={errors.right}
            onClear={() => clearImage('right')}
          />
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium">{imageLabels.odometer}</label>
          <ImageCapture 
            value={odometerImage} 
            onChange={setOdometerImage} 
            error={errors.odometer}
            onClear={() => clearImage('odometer')}
          />
          {attachmentType === 'check-out' && (
            <div className="mt-2">
              <Label htmlFor="odometer-reading" className="text-sm">
                Enter Odometer Reading (miles)
              </Label>
              <Input
                id="odometer-reading"
                type="number"
                min="0"
                step="1"
                placeholder="e.g., 12345"
                value={odometerReading === null ? '' : odometerReading}
                onChange={handleOdometerChange}
                className={errors.odometerReading ? 'border-red-500' : ''}
              />
              {errors.odometerReading && (
                <p className="text-sm text-red-500 mt-1">{errors.odometerReading}</p>
              )}
            </div>
          )}
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium">{imageLabels.interior}</label>
          <ImageCapture 
            value={interiorImage} 
            onChange={setInteriorImage} 
            error={errors.interior}
            onClear={() => clearImage('interior')}
          />
        </div>
      </div>
      
      <div className="mt-4">
        <Button 
          onClick={handleUpload} 
          disabled={uploadingImages}
          className="w-full"
        >
          {uploadingImages ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading Images...
            </>
          ) : uploadAttempted ? 'Retry Upload' : 'Upload Images'}
        </Button>
      </div>
      
      {attachmentType === 'check-out' && odometerReading !== null && (
        <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-700 font-medium">
            Odometer reading: {odometerReading.toLocaleString()} miles
          </p>
        </div>
      )}
    </div>
  );
}
