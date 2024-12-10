import { Button } from "../ui/button";
import { Upload } from "lucide-react";
import { toast } from "sonner";

interface ImageReplacementProps {
  onReplace: (file: File) => void;
}

export const ImageReplacement = ({ onReplace }: ImageReplacementProps) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error(`${file.name} is not an image file`);
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      toast.error(`${file.name} is too large (max 3MB)`);
      return;
    }

    onReplace(file);
  };

  return (
    <label className="cursor-pointer">
      <input
        type="file"
        className="hidden"
        accept="image/*"
        onChange={handleFileChange}
      />
      <Button variant="default" size="sm" className="bg-blue-500 hover:bg-blue-600" type="button">
        <Upload className="h-4 w-4" />
      </Button>
    </label>
  );
};