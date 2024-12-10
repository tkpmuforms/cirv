import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Car } from "@/types/car";

interface EditCarDialogProps {
  car: Car | null;
  onClose: () => void;
}

export const EditCarDialog = ({ car, onClose }: EditCarDialogProps) => {
  if (!car) return null;

  return (
    <Dialog open={!!car} onOpenChange={() => onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hello!</DialogTitle>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};