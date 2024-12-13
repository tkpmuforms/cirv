import { DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface EditCarDialogFooterProps {
  onClose: () => void;
  isLoading: boolean;
  isUploading: boolean;
}

export const EditCarDialogFooter = ({ onClose, isLoading, isUploading }: EditCarDialogFooterProps) => {
  return (
    <DialogFooter className="p-6 pt-4 border-t">
      <Button
        type="button"
        variant="outline"
        onClick={onClose}
        disabled={isLoading || isUploading}
      >
        Cancel
      </Button>
      <Button 
        type="submit"
        form="edit-car-form"
        disabled={isLoading || isUploading}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          "Save Changes"
        )}
      </Button>
    </DialogFooter>
  );
};