import { ImagePreview } from "../ui/image-preview";
import { Button } from "../ui/button";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";

interface ImageSlotProps {
  image?: {
    url: string;
    isMain: boolean;
    isNew?: boolean;
    file?: File;
    isExisting?: boolean;
    index: number;
  };
  index: number;
  onSetMainImage?: (index: number) => void;
  onRemoveImage?: (index: number) => void;
  onFileSelect?: (index: number, file: File) => void;
  allowActions?: boolean;
}

export const ImageSlot = ({
  image,
  index,
  onSetMainImage,
  onRemoveImage,
  onFileSelect,
  allowActions = true
}: ImageSlotProps) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error(`${file.name} is not an image file`);
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      toast.error(`${file.name} is too large (max 3MB)`);
      return;
    }

    onFileSelect?.(index, file);
  };

  return (
    <div className="relative group">
      {image ? (
        <>
          <ImagePreview
            src={image.url}
            alt={`Car image ${index + 1}`}
            className={`w-full h-40 object-cover rounded-lg ${
              image.isMain ? 'ring-2 ring-primary' : ''
            }`}
          />
          {allowActions && (
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity rounded-lg">
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 space-x-2">
                {!image.isMain && (
                  <Button
                    variant="default"
                    size="sm"
                    className="mr-2 bg-primary-accent text-primary hover:bg-primary-accent/90"
                    onClick={() => onSetMainImage?.(image.index)}
                  >
                    Set as Main
                  </Button>
                )}
                <label className="cursor-pointer">
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <Button variant="default" size="sm" className="bg-blue-500 hover:bg-blue-600" type="button">
                    <Upload className="h-4 w-4" />
                  </Button>
                </label>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => onRemoveImage?.(image.index)}
                  className="bg-red-500 hover:bg-red-600"
                >
                  <X className="h-4 w-4 text-white" />
                </Button>
              </div>
            </div>
          )}
          {image.isMain && (
            <span className="absolute top-2 left-2 bg-primary-accent text-primary px-2 py-1 rounded-md text-xs font-medium">
              Main Image
            </span>
          )}
        </>
      ) : (
        <label className="cursor-pointer w-full h-40 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg hover:border-primary transition-colors">
          <input
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <div className="text-center">
            <Upload className="mx-auto h-8 w-8 text-gray-400" />
            <span className="mt-2 block text-sm font-medium text-gray-600">Upload Image</span>
          </div>
        </label>
      )}
    </div>
  );
};