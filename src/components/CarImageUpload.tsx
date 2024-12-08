import { useState } from "react";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ImageUploadPreview } from "./car-form/ImageUploadPreview";
import { useAuth } from "@/contexts/AuthContext";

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

    const invalidFiles = files.filter(file => file.size > 3 * 1024 * 1024); // 3MB limit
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

  const replaceImage = (index: number, newFile: File) => {
    setImages(prev => prev.map((file, i) => i === index ? newFile : file));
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
      console.log('Starting image upload process for car:', carId);
      console.log('Current user:', user.id);

      // First verify car ownership
      const { data: carData, error: carError } = await supabase
        .from('cars')
        .select('profile_id')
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
        // Changed to start additional images from 1 instead of 0
        const filePath = `dev/${carId}/${isMain ? 'main' : `additional-${i + 1}`}.jpg`;

        console.log('Uploading file:', {
          filePath,
          isMain,
          size: file.size,
          type: file.type
        });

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

        console.log('Successfully uploaded and recorded image:', i + 1);
        setUploadProgress((i + 1) / images.length * 100);
      }

      toast.success("Images uploaded successfully");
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
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-center text-gray-900">Upload Car Images</h2>
        <p className="text-sm text-gray-500 text-center">
          Upload up to 6 images of your car. Select one as the main image.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-center w-full">
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="w-8 h-8 mb-2 text-gray-500" />
              <p className="mb-2 text-sm text-gray-500">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-gray-500">Maximum size: 3MB per image</p>
            </div>
            <input
              type="file"
              className="hidden"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              disabled={isUploading || images.length >= 6}
            />
          </label>
        </div>

        {images.length > 0 && (
          <ImageUploadPreview
            images={images}
            mainImageIndex={mainImageIndex}
            onSetMainImage={setMainImageIndex}
            onRemoveImage={removeImage}
            onReplaceImage={replaceImage}
          />
        )}

        {isUploading && (
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-primary h-2.5 rounded-full transition-all"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        )}

        <Button
          onClick={uploadImages}
          className="w-full"
          disabled={isUploading || images.length === 0}
        >
          {isUploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            "Upload Images"
          )}
        </Button>
      </div>
    </div>
  );
};
