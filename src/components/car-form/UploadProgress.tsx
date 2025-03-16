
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
        <>
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <h3 className="text-lg font-medium">Uploading Images</h3>
                <p className="text-sm text-gray-500 text-center">
                  Please don't close this window until the upload is complete.
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-primary h-2.5 rounded-full transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-sm font-medium">{uploadProgress}% Complete</p>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
        <div
          className="bg-primary h-2.5 rounded-full transition-all"
          style={{ width: `${uploadProgress}%` }}
        ></div>
      </div>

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
