import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { UploadProgress } from "./car-form/UploadProgress";
import { useAuth } from "@/contexts/AuthContext";
import { getCarImages } from "@/utils/imageUtils";
import { ImageGrid } from "./car-form/ImageGrid";

interface CarImageUploadProps {
  carId: string;
  onComplete: (carData?: any) => void;
}

export const CarImageUpload = ({ carId, onComplete }: CarImageUploadProps) => {
  const [images, setImages] = useState<File[]>([]);
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [existingImages, setExistingImages] = useState<{ url: string; isMain: boolean }[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    const loadExistingImages = async () => {
      try {
        const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, carId);
        const images = [
          { url: mainImageUrl, isMain: true },
          ...additionalImageUrls.map(url => ({ url, isMain: false }))
        ].filter(img => img.url);
        setExistingImages(images);
      } catch (error) {
        console.error('Error loading existing images:', error);
        toast.error("Failed to load existing images");
      }
    };

    if (carId) {
      loadExistingImages();
    }
  }, [carId]);

  const handleFileSelect = (index: number, file: File) => {
    console.log('Handling file select at index:', index);
    const totalSize = [...images, file].reduce((sum, f) => sum + f.size, 0);
    
    if (totalSize > 15 * 1024 * 1024) {
      toast.error("Total size of all images cannot exceed 15MB");
      return;
    }

    const newImages = [...images];
    newImages[index] = file;
    setImages(newImages);
    
    // If this is the first image, make it the main image
    if (newImages.length === 1 && existingImages.length === 0) {
      setMainImageIndex(0);
    }
  };

  const handleSetMainImage = (index: number) => {
    console.log('Setting main image:', index);
    const isExistingImage = index < existingImages.length;
    
    if (isExistingImage) {
      const newExistingImages = existingImages.map((img, i) => ({
        ...img,
        isMain: i === index
      }));
      setExistingImages(newExistingImages);
    } else {
      setMainImageIndex(index - existingImages.length);
    }
  };

  const handleRemoveImage = (index: number) => {
    console.log('Removing image at index:', index);
    if (index < existingImages.length) {
      const wasMain = existingImages[index].isMain;
      const newExistingImages = existingImages.filter((_, i) => i !== index);
      setExistingImages(newExistingImages);
      
      if (wasMain && newExistingImages.length > 0) {
        handleSetMainImage(0);
      }
    } else {
      const newImageIndex = index - existingImages.length;
      const newImages = images.filter((_, i) => i !== newImageIndex);
      setImages(newImages);
      
      if (mainImageIndex === newImageIndex) {
        setMainImageIndex(0);
      } else if (mainImageIndex > newImageIndex) {
        setMainImageIndex(mainImageIndex - 1);
      }
    }
  };

  const uploadImages = async () => {
    if (!user || !carId || (images.length === 0 && existingImages.length === 0)) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const { data: carData, error: carError } = await supabase
        .from('cars')
        .select('*')
        .eq('id', carId)
        .eq('profile_id', user.id)
        .single();

      if (carError) throw carError;
      if (!carData) throw new Error('Car not found or you do not have permission to modify it');

      // Upload new images
      for (let i = 0; i < images.length; i++) {
        if (!images[i]) continue; // Skip empty slots
        
        const file = images[i];
        const isMain = i === mainImageIndex && existingImages.length === 0;
        const additionalIndex = isMain ? i : i + existingImages.length;
        const filePath = `dev/${carId}/${isMain ? 'main' : `additional-${additionalIndex}`}.jpg`;

        const { error: uploadError } = await supabase.storage
          .from('cirv')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true
          });

        if (uploadError) throw uploadError;
        setUploadProgress(Math.round((i + 1) / images.length * 100));
      }

      const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, carId);
      const completeCar = {
        ...carData,
        image: mainImageUrl,
        images: additionalImageUrls
      };

      onComplete(completeCar);
      toast.success("Images updated successfully");
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || "Failed to upload images");
      onComplete();
    } finally {
      setIsUploading(false);
    }
  };

  const allImages = [
    ...existingImages.map((img, index) => ({
      ...img,
      isExisting: true,
      index
    })),
    ...images.map((file, index) => ({
      url: URL.createObjectURL(file),
      isMain: index === mainImageIndex && existingImages.length === 0,
      isNew: true,
      file,
      index: index + existingImages.length
    }))
  ];

  return (
    <div className="space-y-6 max-w-2xl mx-auto p-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-center">Car Images</h2>
        <p className="text-sm text-gray-500 text-center">
          Upload up to 6 images of your car. Select which image will be the main image.
        </p>
      </div>

      <div className="space-y-4">
        <ImageGrid
          images={allImages}
          onSetMainImage={handleSetMainImage}
          onRemoveImage={handleRemoveImage}
          onFileSelect={handleFileSelect}
        />

        <UploadProgress
          isUploading={isUploading}
          uploadProgress={uploadProgress}
          onUpload={uploadImages}
          disabled={isUploading || (images.length === 0 && existingImages.length === 0)}
        />
      </div>
    </div>
  );
};