import { useState } from "react";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { Loader2, Upload, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import Image from "next/image";

interface CarImageUploadProps {
  carId: string;
  onComplete: () => void;
}

export const CarImageUpload = ({ carId, onComplete }: CarImageUploadProps) => {
  const [images, setImages] = useState<File[]>([]);
  const [mainImageIndex, setMainImageIndex] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (images.length + files.length > 6) {
      toast.error("Maximum 6 images allowed");
      return;
    }

    // Validate file sizes
    const invalidFiles = files.filter(file => file.size > 1024 * 1024); // 1MB
    if (invalidFiles.length > 0) {
      toast.error("Some images exceed the 1MB size limit");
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
      // Create a temporary URL for the image
      const imageUrl = URL.createObjectURL(file);

      const { data, error } = await supabase.functions.invoke('validate-car-image', {
        body: { imageUrl },
      });

      URL.revokeObjectURL(imageUrl);

      if (error) throw error;
      return data.isValid;
    } catch (error) {
      console.error('Error validating image:', error);
      return false;
    }
  };

  const uploadImages = async () => {
    if (images.length === 0) {
      toast.error("Please select at least one image");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Validate all images first
      const validationResults = await Promise.all(
        images.map(validateImage)
      );

      if (validationResults.some(result => !result)) {
        toast.error("Some images are not valid car photos");
        setIsUploading(false);
        return;
      }

      // Upload images
      for (let i = 0; i < images.length; i++) {
        const file = images[i];
        const isMain = i === mainImageIndex;
        const filePath = `${carId}/${isMain ? 'main' : `additional-${i}`}.jpg`;

        const { error: uploadError } = await supabase.storage
          .from('cirv')
          .upload(filePath, file, {
            upsert: true,
          });

        if (uploadError) throw uploadError;

        // Insert image metadata
        const { error: dbError } = await supabase
          .from('car_images')
          .insert({
            car_id: carId,
            file_path: filePath,
            is_main: isMain,
            content_type: file.type,
            size: file.size,
          });

        if (dbError) throw dbError;

        setUploadProgress((i + 1) / images.length * 100);
      }

      toast.success("Images uploaded successfully");
      onComplete();
    } catch (error) {
      console.error('Error uploading images:', error);
      toast.error("Failed to upload images");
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
              <p className="text-xs text-gray-500">Maximum size: 1MB per image</p>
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
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative group">
                <img
                  src={URL.createObjectURL(image)}
                  alt={`Car image ${index + 1}`}
                  className={`w-full h-40 object-cover rounded-lg ${
                    index === mainImageIndex ? 'ring-2 ring-primary' : ''
                  }`}
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity rounded-lg">
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mr-2"
                      onClick={() => setMainImageIndex(index)}
                      disabled={index === mainImageIndex}
                    >
                      Set as Main
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeImage(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {index === mainImageIndex && (
                  <span className="absolute top-2 left-2 bg-primary text-white px-2 py-1 rounded-md text-xs">
                    Main Image
                  </span>
                )}
              </div>
            ))}
          </div>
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