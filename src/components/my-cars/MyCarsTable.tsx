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
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { AvailabilityFields } from "./edit-car/AvailabilityFields";
import { useQueryClient } from "@tanstack/react-query";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDate } from "@/utils/dateUtils";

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
  const queryClient = useQueryClient();

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Car</TableHead>
              <TableHead className="text-center">Location</TableHead>
              <TableHead className="text-center">Credits/day</TableHead>
              <TableHead className="text-center">Credits Earned</TableHead>
              <TableHead className="text-center">Trips</TableHead>
              <TableHead>Odometer</TableHead>
              <TableHead>Availability Window</TableHead>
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
                      className="hover:underline text-left px-5"
                    >
                      {`${car.year} ${capitalizeFirstLetter(car.make)} ${capitalizeFirstLetter(car.model)}`}
                    </button>
                  </div>
                </TableCell>
                <TableCell className="text-center">{capitalizeFirstLetter(car.city)}, {car.state}</TableCell>
                <TableCell className="text-center">{car.credits}</TableCell>
                <TableCell className="text-center">{car.totalCredits || 0}</TableCell>
                <TableCell className="text-center">{car.confirmedBookings || 0}</TableCell>
                <TableCell>{car.odometer ? `${car.odometer.toLocaleString()} mi` : 'Not set'}</TableCell>
                <TableCell>
                  <div className="max-w-[200px] text-sm">
                    {car.availability && car.availability.length > 0 ? (
                      <div className="space-y-1">
                        {car.availability.map((range) => (
                          <div key={range.id} className="text-gray-600">
                            {formatDate(range.start_date)} - {formatDate(range.end_date)}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-500 italic">No dates set</span>
                    )}
                  </div>
                </TableCell>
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
          <ScrollArea className="max-h-[80vh]">
            <div className="pb-4">
              <AvailabilityFields 
                carId={selectedCar?.id?.toString() || ''} 
                onUpdate={() => queryClient.invalidateQueries({ queryKey: ['my-cars'] })}
              />
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};
