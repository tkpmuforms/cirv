import { useState } from "react";
import { ImageOff } from "lucide-react";

interface ImagePreviewProps {
  src: string;
  alt: string;
  className?: string;
}

export const ImagePreview = ({ src, alt, className }: ImagePreviewProps) => {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className={`bg-gray-100 flex items-center justify-center ${className}`}>
        <div className="text-center p-4">
          <ImageOff className="h-8 w-8 mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-500">Failed to load image</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setError(true)}
      loading="lazy"
    />
  );
};