import { ImageUploadPreview } from "../../car-form/ImageUploadPreview";
import { UploadProgress } from "../../car-form/UploadProgress";

interface EditCarImagesProps {
  images: File[];
  mainImageIndex: number;
  isUploading: boolean;
  uploadProgress: number;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSetMainImage: (index: number) => void;
  onRemoveImage: (index: number) => void;
  onReplaceImage: (index: number, newFile: File) => void;
  onUpload: () => Promise<void>;
}

export const EditCarImages = ({
  images,
  mainImageIndex,
  isUploading,
  uploadProgress,
  onFileChange,
  onSetMainImage,
  onRemoveImage,
  onReplaceImage,
  onUpload
}: EditCarImagesProps) => {
  return (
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
              onChange={onFileChange}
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
            onSetMainImage={onSetMainImage}
            onRemoveImage={onRemoveImage}
            onReplaceImage={onReplaceImage}
          />
          <UploadProgress
            isUploading={isUploading}
            uploadProgress={uploadProgress}
            onUpload={onUpload}
            disabled={isUploading || images.length === 0}
          />
        </>
      )}
    </div>
  );
};
