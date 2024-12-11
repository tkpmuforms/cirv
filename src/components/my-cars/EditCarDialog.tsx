import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Car } from "@/types/car";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ColorFields } from "./edit-car/ColorFields";
import { LocationFields } from "./edit-car/LocationFields";
import { ImageUploadPreview } from "../car-form/ImageUploadPreview";
import { UploadProgress } from "../car-form/UploadProgress";
import { getCarImages } from "@/utils/imageUtils";

interface EditCarDialogProps {
  car: Car | null;
  onClose: () => void;
}

export const EditCarDialog = ({ car, onClose }: EditCarDialogProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [images, setImages] = useState<File[]>([]);
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<Car>({} as Car);

  useEffect(() => {
    if (car) {
      setFormData(car);
    }
  }, [car]);

  if (!car) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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
    setMainImageIndex(0);
  };

  const handleSetMainImage = (index: number) => {
    setMainImageIndex(index);
  };

  const handleRemoveImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    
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
    if (!car || images.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      for (let i = 0; i < images.length; i++) {
        const file = images[i];
        const isMain = i === mainImageIndex;
        const additionalIndex = i < mainImageIndex ? i : i - 1;
        const filePath = `dev/${car.id}/${isMain ? 'main' : `additional-${additionalIndex}`}.jpg`;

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

      const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id.toString());
      
      const { error: updateError } = await supabase
        .from('cars')
        .update({
          image: mainImageUrl,
          images: additionalImageUrls
        })
        .eq('id', car.id);

      if (updateError) throw updateError;

      toast.success("Images uploaded successfully");
      await queryClient.invalidateQueries({ queryKey: ['my-cars'] });
      setImages([]);
      setUploadProgress(0);
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || "Failed to upload images");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { error } = await supabase
        .from('cars')
        .update({
          exterior_color: formData.exterior_color,
          interior_color: formData.interior_color,
          city: formData.city,
          state: formData.state,
          published: formData.published,
        })
        .eq('id', car.id);

      if (error) throw error;

      await queryClient.invalidateQueries({ queryKey: ['my-cars'] });
      toast.success("Car details updated successfully");
      onClose();
    } catch (error) {
      console.error('Error updating car:', error);
      toast.error("Failed to update car details");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={!!car} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-[600px] bg-white border-0">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-primary">
            Edit {car.name} Details
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <ColorFields
              exteriorColor={formData.exterior_color || ''}
              interiorColor={formData.interior_color || ''}
              onChange={handleInputChange}
            />
            <LocationFields
              city={formData.city || ''}
              state={formData.state || ''}
              onCityChange={handleInputChange}
              onStateChange={(value) => setFormData(prev => ({ ...prev, state: value }))}
            />
            <div className="col-span-2">
              <div className="border border-primary rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="published"
                    checked={formData.published}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, published: checked }))}
                  />
                  <Label htmlFor="published">Listed</Label>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-2">Car Images</h3>
              <label className="block">
                <span className="sr-only">Choose files</span>
                <div className="flex items-center justify-center w-full">
                  <input
                    type="file"
                    className="block w-full text-sm text-gray-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-full file:border-0
                      file:text-sm file:font-semibold
                      file:bg-primary file:text-white
                      hover:file:bg-primary/90"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    disabled={isUploading}
                  />
                </div>
              </label>
            </div>

            {images.length > 0 && (
              <>
                <ImageUploadPreview
                  images={images}
                  mainImageIndex={mainImageIndex}
                  onSetMainImage={handleSetMainImage}
                  onRemoveImage={handleRemoveImage}
                  onReplaceImage={handleReplaceImage}
                />
                <UploadProgress
                  isUploading={isUploading}
                  uploadProgress={uploadProgress}
                  onUpload={uploadImages}
                  disabled={isUploading || images.length === 0}
                />
              </>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading || isUploading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || isUploading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};