import { Button } from "../ui/button";
import { Eye, Edit, Trash, CalendarRange } from "lucide-react";
import { Car } from "@/types/car";

interface MyCarsTableProps {
  cars: Car[];
  onViewDetails: (car: Car) => void;
  onEdit: (car: Car) => void;
  onManageAvailability: (car: Car) => void;
  onDelete: (car: Car) => void;
}

export const MyCarsTable = ({ 
  cars, 
  onViewDetails, 
  onEdit,
  onManageAvailability,
  onDelete 
}: MyCarsTableProps) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-4 text-left">Car</th>
            <th className="p-4 text-left">Location</th>
            <th className="p-4 text-left">Credits</th>
            <th className="p-4 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {cars.map((car) => (
            <tr key={car.id} className="border-b border-gray-200">
              <td className="p-4">
                <div className="flex items-center space-x-3">
                  <img
                    src={car.image || "/placeholder.svg"}
                    alt={car.name}
                    className="w-12 h-12 object-cover rounded-md"
                  />
                  <span className="font-medium">{car.name}</span>
                </div>
              </td>
              <td className="p-4">{car.city}, {car.state}</td>
              <td className="p-4">{car.credits}</td>
              <td className="p-4">
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewDetails(car)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(car)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onManageAvailability(car)}
                  >
                    <CalendarRange className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(car)}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
