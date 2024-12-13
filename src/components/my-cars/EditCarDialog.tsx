import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Car } from "@/types/car";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { getCarImages } from "@/utils/imageUtils";
import { EditCarForm } from "./edit-car/EditCarForm";
import { EditCarImages } from "./edit-car/EditCarImages";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EditCarDialogHeader } from "./edit-car/EditCarDialogHeader";
import { EditCarDialogFooter } from "./edit-car/EditCarDialogFooter";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import { format } from "date-fns";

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
  const [availabilityRanges, setAvailabilityRanges] = useState<{ startDate: Date; endDate: Date; }[]>([
    { startDate: new Date(), endDate: new Date() }
  ]);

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

        if (uploadError) throw uploadError;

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

  const addDateRange = () => {
    setAvailabilityRanges([...availabilityRanges, { startDate: new Date(), endDate: new Date() }]);
  };

  const removeDateRange = (index: number) => {
    setAvailabilityRanges(availabilityRanges.filter((_, i) => i !== index));
  };

  const updateDateRange = (index: number, field: 'startDate' | 'endDate', value: Date) => {
    const newRanges = [...availabilityRanges];
    newRanges[index] = { ...newRanges[index], [field]: value };
    setAvailabilityRanges(newRanges);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Update car details
      const { error: carError } = await supabase
        .from('cars')
        .update({
          exterior_color: formData.exterior_color,
          interior_color: formData.interior_color,
          city: formData.city,
          state: formData.state,
          address: formData.address,
          zipcode: formData.zipcode,
          published: formData.published,
        })
        .eq('id', car.id);

      if (carError) throw carError;

      // Add new availability ranges
      for (const range of availabilityRanges) {
        if (range.startDate >= range.endDate) {
          toast.error("End date must be after start date");
          return;
        }

        const { error: availabilityError } = await supabase
          .from('car_availability')
          .insert({
            car_id: car.id,
            start_date: range.startDate.toISOString(),
            end_date: range.endDate.toISOString()
          });

        if (availabilityError) throw availabilityError;
      }

      await queryClient.invalidateQueries({ queryKey: ['my-cars'] });
      toast.success("Car details and availability updated successfully");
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
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] bg-white p-0">
        <EditCarDialogHeader car={car} />
        
        <ScrollArea className="flex-1 px-6 py-4" style={{ maxHeight: 'calc(90vh - 12rem)' }}>
          <form id="edit-car-form" onSubmit={handleSubmit} className="space-y-8">
            <EditCarForm
              formData={formData}
              onChange={handleInputChange}
              onStateChange={(value) => setFormData(prev => ({ ...prev, state: value }))}
              onPublishedChange={(checked) => setFormData(prev => ({ ...prev, published: checked }))}
            />

            <EditCarImages
              images={images}
              mainImageIndex={mainImageIndex}
              isUploading={isUploading}
              uploadProgress={uploadProgress}
              onFileChange={handleFileChange}
              onSetMainImage={handleSetMainImage}
              onRemoveImage={handleRemoveImage}
              onReplaceImage={handleReplaceImage}
              onUpload={uploadImages}
            />

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-lg font-semibold">Car Availability</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addDateRange}
                  disabled={isLoading}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Date Range
                </Button>
              </div>

              <div className="space-y-4">
                {availabilityRanges.map((range, index) => (
                  <div key={index} className="grid gap-4 sm:grid-cols-2 p-4 border rounded-lg">
                    <div>
                      <Label className="block text-sm font-medium mb-2">Start Date</Label>
                      <Calendar
                        mode="single"
                        selected={range.startDate}
                        onSelect={(date) => date && updateDateRange(index, 'startDate', date)}
                        disabled={isLoading}
                        className="rounded-md border"
                      />
                    </div>

                    <div>
                      <Label className="block text-sm font-medium mb-2">End Date</Label>
                      <Calendar
                        mode="single"
                        selected={range.endDate}
                        onSelect={(date) => date && updateDateRange(index, 'endDate', date)}
                        disabled={isLoading}
                        className="rounded-md border"
                      />
                    </div>

                    {availabilityRanges.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeDateRange(index)}
                        className="col-span-2"
                      >
                        Remove Date Range
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </form>
        </ScrollArea>

        <EditCarDialogFooter 
          onClose={onClose}
          isLoading={isLoading}
          isUploading={isUploading}
        />
      </DialogContent>
    </Dialog>
  );
};
