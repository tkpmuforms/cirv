
import { useState } from "react";

interface ImagePreviewProps {
  src: string;
  alt: string;
  className?: string;
}

export const ImagePreview = ({ src, alt, className }: ImagePreviewProps) => {
  const [error, setError] = useState(false);

  if (error) {
    return <div className={`bg-gray-100 ${className}`}>Failed to load image</div>;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setError(true)}
    />
  );
};
