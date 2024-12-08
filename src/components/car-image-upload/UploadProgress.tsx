import React from 'react';

interface UploadProgressProps {
  progress: number;
}

export const UploadProgress = ({ progress }: UploadProgressProps) => {
  return (
    <div className="w-full bg-gray-200 rounded-full h-2.5">
      <div
        className="bg-primary h-2.5 rounded-full transition-all"
        style={{ width: `${progress}%` }}
      ></div>
    </div>
  );
};