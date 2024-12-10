import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { UploadProgress } from "./car-form/UploadProgress";
import { useAuth } from "@/contexts/AuthContext";
import { getCarImages } from "@/utils/imageUtils";
import { UploadButton } from "./car-form/UploadButton";
import { ImagesGrid } from "./car-form/ImagesGrid";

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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newImages: File[] = [];
    let totalSize = 0;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image file`);
        return;
      }

      if (file.size > 3 * 1024 * 1024) {
        toast.error(`${file.name} is too large (max 3MB)`);
        return;
      }

      totalSize += file.size;
      newImages.push(file);
    });

    if (totalSize > 15 * 1024 * 1024) {
      toast.error("Total size of all images cannot exceed 15MB");
      return;
    }

    if (newImages.length > 6) {
      toast.error("You can only upload up to 6 images");
      return;
    }

    setImages(newImages);
  };

  const uploadImages = async () => {
    if (!user || !carId || images.length === 0) return;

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

  const handleSetMainImage = (index: number) => {
    const isExistingImage = index < existingImages.length;
    
    if (isExistingImage) {
      const newExistingImages = existingImages.map((img, i) => ({
        ...img,
        isMain: i === index
      }));
      setExistingImages(newExistingImages);
    } else {
      const newIndex = index - existingImages.length;
      setMainImageIndex(newIndex);
      
      // Update images array to reflect new main image
      const newImages = images.map((file, i) => ({
        file,
        isMain: i === newIndex
      }));
      setImages(newImages.map(img => img.file));
    }
  };

  const handleReplaceImage = (index: number, newFile: File) => {
    console.log('Replacing image at index:', index);
    console.log('Current existing images:', existingImages.length);
    console.log('Current new images:', images.length);

    if (index < existingImages.length) {
      // Replace existing image
      const wasMain = existingImages[index].isMain;
      const newExistingImages = existingImages.filter((_, i) => i !== index);
      setExistingImages(newExistingImages);
      
      const newImages = [...images, newFile];
      setImages(newImages);
      
      if (wasMain) {
        setMainImageIndex(newImages.length - 1);
      }
    } else {
      // Replace new image
      const newImageIndex = index - existingImages.length;
      const newImages = [...images];
      const wasMain = newImageIndex === mainImageIndex;
      newImages[newImageIndex] = newFile;
      setImages(newImages);
      
      if (wasMain) {
        setMainImageIndex(newImageIndex);
      }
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
      isMain: index === mainImageIndex,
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
        {allImages.length === 0 && (
          <UploadButton onFileChange={handleFileChange} isUploading={isUploading} />
        )}

        {allImages.length > 0 && (
          <ImagesGrid
            images={allImages}
            onSetMainImage={handleSetMainImage}
            onRemoveImage={(index) => {
              if (index < existingImages.length) {
                const newExistingImages = existingImages.filter((_, i) => i !== index);
                setExistingImages(newExistingImages);
              } else {
                const newImageIndex = index - existingImages.length;
                const newImages = images.filter((_, i) => i !== newImageIndex);
                setImages(newImages);
                if (mainImageIndex > newImageIndex) {
                  setMainImageIndex(mainImageIndex - 1);
                }
              }
            }}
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