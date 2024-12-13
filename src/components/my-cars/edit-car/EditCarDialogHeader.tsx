import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Car } from "@/types/car";

interface EditCarDialogHeaderProps {
  car: Car;
}

export const EditCarDialogHeader = ({ car }: EditCarDialogHeaderProps) => {
  return (
    <DialogHeader className="p-6 pb-0">
      <DialogTitle className="text-2xl font-bold text-primary">
        Edit {car?.name} Details
      </DialogTitle>
    </DialogHeader>
  );
};