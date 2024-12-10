import { ImagePreview } from "../ui/image-preview";
import { Button } from "../ui/button";
import { Upload, X } from "lucide-react";

interface Image {
  url: string;
  isMain: boolean;
  isNew?: boolean;
  file?: File;
}

interface ImagesGridProps {
  images: Image[];
  onSetMainImage?: (index: number) => void;
  onRemoveImage?: (index: number) => void;
  onReplaceImage?: (index: number, file: File) => void;
  allowActions?: boolean;
}

export const ImagesGrid = ({ 
  images, 
  onSetMainImage, 
  onRemoveImage, 
  onReplaceImage,
  allowActions = true 
}: ImagesGridProps) => {
  const handleReplaceImage = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        alert("Image size must be less than 3MB");
        return;
      }
      onReplaceImage?.(index, file);
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {images.map((image, index) => (
        <div key={index} className="relative group">
          <ImagePreview
            src={image.isNew ? URL.createObjectURL(image.file!) : image.url}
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
                    onClick={() => onSetMainImage?.(index)}
                  >
                    Set as Main
                  </Button>
                )}
                <label className="cursor-pointer">
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleReplaceImage(index, e)}
                  />
                  <Button variant="default" size="sm" className="bg-blue-500 hover:bg-blue-600" type="button">
                    <Upload className="h-4 w-4" />
                  </Button>
                </label>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => onRemoveImage?.(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
          {image.isMain && (
            <span className="absolute top-2 left-2 bg-primary-accent text-primary px-2 py-1 rounded-md text-xs font-medium">
              Main Image
            </span>
          )}
        </div>
      ))}
    </div>
  );
};