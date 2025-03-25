
import { Loader2 } from "lucide-react";
import { Button } from "../ui/button";

interface UploadProgressProps {
  isUploading: boolean;
  uploadProgress: number;
  onUpload: () => void;
  disabled: boolean;
}

export const UploadProgress = ({ 
  isUploading, 
  uploadProgress, 
  onUpload, 
  disabled 
}: UploadProgressProps) => {
  return (
    <>
      {isUploading && (
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className="bg-primary h-2.5 rounded-full transition-all"
            style={{ width: `${uploadProgress}%` }}
          ></div>
        </div>
      )}

      <Button
        onClick={onUpload}
        className="w-full"
        disabled={disabled || isUploading}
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
    </>
  );
};
