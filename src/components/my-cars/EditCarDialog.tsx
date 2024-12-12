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
import { getCarImages } from "@/utils/imageUtils";
import { EditCarForm } from "./edit-car/EditCarForm";
import { EditCarImages } from "./edit-car/EditCarImages";
import { AvailabilityFields } from "./edit-car/AvailabilityFields";
import { ScrollArea } from "@/components/ui/scroll-area";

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

  const checkForOverlappingBookings = async () => {
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('*')
      .eq('car_id', car.id)
      .eq('status', 'confirmed');

    if (bookingsError) {
      console.error('Error checking bookings:', bookingsError);
      return true;
    }

    if (bookings && bookings.length > 0) {
      // Get current car availability periods
      const { data: availabilityPeriods, error: availabilityError } = await supabase
        .from('car_availability')
        .select('*')
        .eq('car_id', car.id);

      if (availabilityError) {
        console.error('Error checking availability:', availabilityError);
        return true;
      }

      // Check if any booking's end date falls outside of all availability periods
      const hasInvalidBooking = bookings.some(booking => {
        const bookingEndDate = new Date(booking.end_date);
        const hasValidAvailability = availabilityPeriods?.some(availability => {
          const availabilityEndDate = new Date(availability.end_date);
          return bookingEndDate <= availabilityEndDate;
        });
        return !hasValidAvailability;
      });

      if (hasInvalidBooking) {
        toast.error(
          "Cannot update car details - there are confirmed bookings that extend beyond availability periods",
          {
            description: "Please adjust car availability to cover all existing booking periods before making changes."
          }
        );
        return true;
      }

      toast.error("Cannot update car details - there are existing confirmed bookings", {
        description: "Please wait until all current bookings are completed before making changes."
      });
      return true;
    }

    return false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const hasOverlappingBookings = await checkForOverlappingBookings();
      if (hasOverlappingBookings) {
        setIsLoading(false);
        return;
      }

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

      // Fetch current availability periods
      const { data: currentAvailability, error: availabilityError } = await supabase
        .from('car_availability')
        .select('*')
        .eq('car_id', car.id);

      if (availabilityError) throw availabilityError;

      // Delete all current availability periods
      if (currentAvailability && currentAvailability.length > 0) {
        const { error: deleteError } = await supabase
          .from('car_availability')
          .delete()
          .eq('car_id', car.id);

        if (deleteError) throw deleteError;
      }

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
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] bg-white p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-bold text-primary">
            Edit {car?.name} Details
          </DialogTitle>
        </DialogHeader>
        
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

            <div className="pb-4">
              <AvailabilityFields 
                carId={car?.id.toString() || ''} 
                onUpdate={() => queryClient.invalidateQueries({ queryKey: ['my-cars'] })}
              />
            </div>
          </form>
        </ScrollArea>

        <DialogFooter className="p-6 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isLoading || isUploading}
          >
            Cancel
          </Button>
          <Button 
            type="submit"
            form="edit-car-form"
            disabled={isLoading || isUploading}
          >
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
      </DialogContent>
    </Dialog>
  );
};