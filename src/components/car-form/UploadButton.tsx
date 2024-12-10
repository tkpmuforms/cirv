import { Upload } from "lucide-react";

interface UploadButtonProps {
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isUploading: boolean;
}

export const UploadButton = ({ onFileChange, isUploading }: UploadButtonProps) => {
  return (
    <label className="block">
      <span className="sr-only">Choose files</span>
      <div className="flex items-center justify-center w-full">
        <label className="w-full flex flex-col items-center px-4 py-6 bg-white text-primary rounded-lg shadow-lg tracking-wide uppercase border border-primary cursor-pointer hover:bg-primary hover:text-white transition-colors duration-300">
          <Upload className="w-8 h-8" />
          <span className="mt-2 text-base leading-normal">Select Images</span>
          <input
            type="file"
            className="hidden"
            accept="image/*"
            multiple
            onChange={onFileChange}
            disabled={isUploading}
          />
        </label>
      </div>
    </label>
  );
};