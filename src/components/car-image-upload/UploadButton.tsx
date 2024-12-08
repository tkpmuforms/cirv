import React from 'react';
import { Button } from '../ui/button';
import { Loader2 } from 'lucide-react';

interface UploadButtonProps {
  onClick: () => void;
  isUploading: boolean;
  disabled: boolean;
}

export const UploadButton = ({ onClick, isUploading, disabled }: UploadButtonProps) => {
  return (
    <Button
      onClick={onClick}
      className="w-full"
      disabled={disabled}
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
  );
};