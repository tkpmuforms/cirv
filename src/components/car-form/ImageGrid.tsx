import { ImageSlot } from "./ImageSlot";

interface Image {
  url: string;
  isMain: boolean;
  isNew?: boolean;
  file?: File;
  isExisting?: boolean;
  index: number;
}

interface ImageGridProps {
  images: Image[];
  maxImages?: number;
  onSetMainImage?: (index: number) => void;
  onRemoveImage?: (index: number) => void;
  onFileSelect?: (index: number, file: File) => void;
  allowActions?: boolean;
}

export const ImageGrid = ({
  images,
  maxImages = 6,
  onSetMainImage,
  onRemoveImage,
  onFileSelect,
  allowActions = true
}: ImageGridProps) => {
  // Create array of slots including empty ones up to maxImages
  const slots = Array.from({ length: maxImages }, (_, i) => ({
    image: images.find(img => img.index === i),
    slotIndex: i
  }));

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {slots.map(({ image, slotIndex }) => (
        <ImageSlot
          key={slotIndex}
          image={image}
          index={slotIndex}
          onSetMainImage={onSetMainImage}
          onRemoveImage={onRemoveImage}
          onFileSelect={onFileSelect}
          allowActions={allowActions}
        />
      ))}
    </div>
  );
};