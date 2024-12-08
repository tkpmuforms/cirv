import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { ImageUploadPreview } from "./car-form/ImageUploadPreview";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { ImageUploadHeader } from "./car-image-upload/ImageUploadHeader";
import { ImageUploadZone } from "./car-image-upload/ImageUploadZone";
import { UploadProgress } from "./car-image-upload/UploadProgress";
import { UploadButton } from "./car-image-upload/UploadButton";

interface CarImageUploadProps {
  carId: string;
  onComplete: () => void;
}

export const CarImageUpload = ({ carId, onComplete }: CarImageUploadProps) => {
  const [images, setImages] = useState<File[]>([]);
  const [mainImageIndex, setMainImageIndex] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (images.length + files.length > 6) {
      toast.error("Maximum 6 images allowed");
      return;
    }

    const invalidFiles = files.filter(file => file.size > 3 * 1024 * 1024);
    if (invalidFiles.length > 0) {
      toast.error("Some images exceed the 3MB size limit");
      return;
    }

    setImages(prev => [...prev, ...files]);
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    if (mainImageIndex === index) {
      setMainImageIndex(0);
    } else if (mainImageIndex > index) {
      setMainImageIndex(prev => prev - 1);
    }
  };

  const validateImage = async (file: File): Promise<boolean> => {
    try {
      const base64Data = await convertToBase64(file);
      const { data, error } = await supabase.functions.invoke('validate-car-image', {
        body: { imageUrl: base64Data },
      });
      
      if (error) throw error;
      return data.isValid;
    } catch (error) {
      console.error('Error validating image:', error);
      return false;
    }
  };

  const uploadImages = async () => {
    if (!user) {
      console.error('No authenticated user found');
      toast.error("You must be logged in to upload images");
      return;
    }

    if (images.length === 0) {
      toast.error("Please select at least one image");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const { data: carData, error: carError } = await supabase
        .from('cars')
        .select('*')
        .eq('id', carId)
        .single();

      if (carError) {
        console.error('Error verifying car ownership:', carError);
        throw new Error('Failed to verify car ownership');
      }

      if (carData.profile_id !== user.id) {
        console.error('Car ownership mismatch:', { carOwnerId: carData.profile_id, userId: user.id });
        throw new Error('You do not have permission to upload images for this car');
      }

      const validationResults = await Promise.all(images.map(validateImage));
      if (validationResults.some(result => !result)) {
        toast.error("Some images are not valid car photos");
        setIsUploading(false);
        return;
      }

      for (let i = 0; i < images.length; i++) {
        const file = images[i];
        const isMain = i === mainImageIndex;
        const filePath = `dev/${carId}/${isMain ? 'main' : `additional-${i}`}.jpg`;

        const { error: uploadError } = await supabase.storage
          .from('cirv')
          .upload(filePath, file, {
            upsert: true,
          });

        if (uploadError) {
          console.error('Storage upload error:', uploadError);
          throw uploadError;
        }

        const { error: dbError } = await supabase
          .from('car_images')
          .insert({
            car_id: carId,
            file_path: filePath,
            is_main: isMain,
            content_type: file.type,
            size: file.size,
          });

        if (dbError) {
          console.error('Database insert error:', dbError);
          throw dbError;
        }

        setUploadProgress((i + 1) / images.length * 100);
      }

      toast.success("Images uploaded successfully");
      navigate(`/cars/${carId}`, { 
        state: { 
          carDetails: {
            ...carData,
          }
        } 
      });
      onComplete();
    } catch (error) {
      console.error('Error in upload process:', error);
      toast.error(error.message || "Failed to upload images");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <ImageUploadHeader />
      <div className="space-y-4">
        <ImageUploadZone
          onImageSelect={handleImageSelect}
          isUploading={isUploading}
          imagesCount={images.length}
        />

        {images.length > 0 && (
          <ImageUploadPreview
            images={images}
            mainImageIndex={mainImageIndex}
            onSetMainImage={setMainImageIndex}
            onRemoveImage={removeImage}
          />
        )}

        {isUploading && <UploadProgress progress={uploadProgress} />}

        <UploadButton
          onClick={uploadImages}
          isUploading={isUploading}
          disabled={isUploading || images.length === 0}
        />
      </div>
    </div>
  );
};