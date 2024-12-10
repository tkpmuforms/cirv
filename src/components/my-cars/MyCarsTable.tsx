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
import { Eye, EyeOff, Edit, Trash } from "lucide-react";
import { format } from "date-fns";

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
  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Car</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Credits/day</TableHead>
            <TableHead>Available From</TableHead>
            <TableHead>Available To</TableHead>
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
                  <span>{`${car.year} ${capitalizeFirstLetter(car.make)} ${capitalizeFirstLetter(car.model)}`}</span>
                </div>
              </TableCell>
              <TableCell>{capitalizeFirstLetter(car.city)}, {car.state}</TableCell>
              <TableCell>{car.credits}</TableCell>
              <TableCell>
                {car.available_from ? format(new Date(car.available_from), 'MMM d, yyyy') : 'Not set'}
              </TableCell>
              <TableCell>
                {car.available_to ? format(new Date(car.available_to), 'MMM d, yyyy') : 'Not set'}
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
                    onClick={() => onViewDetails(car)}
                  >
                    <Eye className="h-4 w-4" />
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
  );
};