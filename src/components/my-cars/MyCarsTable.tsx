import { Car } from "@/types/car";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Edit, Trash, Calendar } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DateTimeSelect } from "@/components/checkout/DateTimeSelect";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface MyCarsTableProps {
  cars: Car[];
  onViewDetails: (car: Car) => void;
  onEdit: (car: Car) => void;
  onDelete: (car: Car) => void;
}

export const MyCarsTable = ({ 
  cars, 
  onViewDetails, 
  onEdit,
  onDelete 
}: MyCarsTableProps) => {
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [startDateTime, setStartDateTime] = useState<Date>(new Date());
  const [endDateTime, setEndDateTime] = useState<Date>(new Date());

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const handleSaveAvailability = async () => {
    if (!selectedCar) return;

    try {
      const { error } = await supabase
        .from('car_availability')
        .insert({
          car_id: selectedCar.id,
          start_date: startDateTime.toISOString(),
          end_date: endDateTime.toISOString()
        });

      if (error) throw error;

      toast.success("Availability updated successfully");
      setSelectedCar(null);
    } catch (error) {
      console.error('Error updating availability:', error);
      toast.error("Failed to update availability");
    }
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Car</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Credits/trip</TableHead>
              <TableHead>Credits Earned</TableHead>
              <TableHead>Trips</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cars?.map((car) => (
              <TableRow key={car.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <img
                      src={car.image}
                      alt={`${car.year} ${capitalizeFirstLetter(car.make)} ${capitalizeFirstLetter(car.model)}`}
                      className="h-12 w-12 object-cover rounded"
                    />
                    <button
                      onClick={() => onViewDetails(car)}
                      className="hover:underline text-left"
                    >
                      {`${car.year} ${capitalizeFirstLetter(car.make)} ${capitalizeFirstLetter(car.model)}`}
                    </button>
                  </div>
                </TableCell>
                <TableCell>{capitalizeFirstLetter(car.city)}, {car.state}</TableCell>
                <TableCell>{car.credits}</TableCell>
                <TableCell>{car.totalCredits || 0}</TableCell>
                <TableCell>{car.confirmedBookings || 0}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {car.published ? (
                      <>
                        <Eye className="h-4 w-4 text-primary" />
                        <span className="text-sm text-primary">Listed</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Unlisted</span>
                      </>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedCar(car)}
                    >
                      <Calendar className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(car)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hover:bg-destructive/10"
                      onClick={() => onDelete(car)}
                    >
                      <Trash className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selectedCar} onOpenChange={() => setSelectedCar(null)}>
        <DialogContent className="sm:max-w-[700px] bg-white">
          <DialogHeader>
            <DialogTitle>When is your car available?</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <DateTimeSelect
              startDateTime={startDateTime}
              endDateTime={endDateTime}
              onStartDateTimeChange={setStartDateTime}
              onEndDateTimeChange={setEndDateTime}
            />
            <div className="mt-4 flex justify-end">
              <Button onClick={handleSaveAvailability}>
                Save Availability
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};