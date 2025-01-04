import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AvailabilityFields } from "./edit-car/AvailabilityFields";

interface AvailabilityDialogProps {
  isOpen: boolean;
  onClose: () => void;
  carId: string;
  onUpdate: () => void;
}

export const AvailabilityDialog = ({ isOpen, onClose, carId, onUpdate }: AvailabilityDialogProps) => {
  const handleUpdate = () => {
    onUpdate();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) onClose();
    }}>
      <DialogContent className="max-w-3xl bg-white">
        <DialogHeader>
          <DialogTitle>Set Car Availability</DialogTitle>
        </DialogHeader>
        <AvailabilityFields carId={carId} onUpdate={handleUpdate} />
      </DialogContent>
    </Dialog>
  );
};