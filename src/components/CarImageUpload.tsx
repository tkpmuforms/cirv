import { useState } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ImageUploadPreview } from "./car-form/ImageUploadPreview";
import { UploadProgress } from "./car-form/UploadProgress";
import { useAuth } from "@/contexts/AuthContext";
import { getCarImages } from "@/utils/imageUtils";
import { useQueryClient } from "@tanstack/react-query";

interface CarImageUploadProps {
  carId: string;
  onComplete: (carData?: any) => void;
}

export const CarImageUpload = ({ carId, onComplete }: CarImageUploadProps) => {
  const [images, setImages] = useState<File[]>([]);
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newImages: File[] = [];
    let totalSize = 0;

    // Convert FileList to array and validate each file
    Array.from(files).forEach((file) => {
      // Check file type
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image file`);
        return;
      }

      // Check file size (3MB limit)
      if (file.size > 3 * 1024 * 1024) {
        toast.error(`${file.name} is too large (max 3MB)`);
        return;
      }

      totalSize += file.size;
      newImages.push(file);
    });

    // Check total size of all images (15MB limit)
    if (totalSize > 15 * 1024 * 1024) {
      toast.error("Total size of all images cannot exceed 15MB");
      return;
    }

    // Check maximum number of images (6 images limit)
    if (newImages.length > 6) {
      toast.error("You can only upload up to 6 images");
      return;
    }

    setImages(newImages);
    setMainImageIndex(0); // Reset main image to first image
  };

  const handleSetMainImage = (index: number) => {
    setMainImageIndex(index);
  };

  const handleRemoveImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    
    // Adjust mainImageIndex if necessary
    if (index === mainImageIndex) {
      setMainImageIndex(0);
    } else if (index < mainImageIndex) {
      setMainImageIndex(mainImageIndex - 1);
    }
  };

  const handleReplaceImage = (index: number, newFile: File) => {
    const newImages = [...images];
    newImages[index] = newFile;
    setImages(newImages);
  };

  const uploadImages = async () => {
    if (!user || !carId || images.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // First verify car ownership
      const { data: carData, error: carError } = await supabase
        .from('cars')
        .select('*')
        .eq('id', carId)
        .eq('profile_id', user.id)
        .single();

      if (carError) {
        throw carError;
      }

      if (!carData) {
        throw new Error('Car not found or you do not have permission to modify it');
      }

      // Upload each image
      for (let i = 0; i < images.length; i++) {
        const file = images[i];
        const isMain = i === mainImageIndex;
        const additionalIndex = i < mainImageIndex ? i : i - 1;
        const filePath = `dev/${carId}/${isMain ? 'main' : `additional-${additionalIndex}`}.jpg`;

        const { error: uploadError } = await supabase.storage
          .from('cirv')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true
          });

        if (uploadError) {
          throw uploadError;
        }

        setUploadProgress(Math.round((i + 1) / images.length * 100));
      }

      // Fetch the complete car data with images
      const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, carId);
      const completeCar = {
        ...carData,
        image: mainImageUrl,
        images: additionalImageUrls
      };

      // Invalidate the profile query to refresh credit balance
      queryClient.invalidateQueries({ queryKey: ['profile', user.id] });
      
      onComplete(completeCar);
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || "Failed to upload images");
      onComplete();
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto p-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-center">Upload Car Images</h2>
        <p className="text-sm text-gray-500 text-center">
          Upload up to 6 images of your car. The first image will be the main image.
        </p>
      </div>

      <div className="space-y-4">
        <label className="block">
          <span className="sr-only">Choose files</span>
          <div className="flex items-center justify-center w-full">
            <label className="w-full flex flex-col items-center px-4 py-6 bg-white text-primary rounded-lg shadow-lg tracking-wide uppercase border border-primary cursor-pointer hover:bg-primary hover:text-white transition-colors duration-300">
              <Upload className="w-8 h-8" />
              <span className="mt-2 text-base leading-normal">Select Images</span>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                disabled={isUploading}
              />
            </label>
          </div>
        </label>

        {images.length > 0 && (
          <ImageUploadPreview
            images={images}
            mainImageIndex={mainImageIndex}
            onSetMainImage={handleSetMainImage}
            onRemoveImage={handleRemoveImage}
            onReplaceImage={handleReplaceImage}
          />
        )}

        <UploadProgress
          isUploading={isUploading}
          uploadProgress={uploadProgress}
          onUpload={uploadImages}
          disabled={isUploading || images.length === 0}
        />
      </div>
    </div>
  );
};
