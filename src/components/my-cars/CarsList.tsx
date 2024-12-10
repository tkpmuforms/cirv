import { Car } from "@/types/car";
import { Button } from "@/components/ui/button";
import { MyCarsTable } from "./MyCarsTable";
import { useNavigate } from "react-router-dom";
import { AvailabilityDialog } from "./AvailabilityDialog";
import { useCarManagement } from "./useCarManagement";

interface CarsListProps {
  cars: Car[] | undefined;
  onViewDetails: (car: Car) => void;
  onEdit: (car: Car) => void;
  onManageAvailability: (car: Car) => void;
  onDelete: (car: Car) => void;
}

export const CarsList = ({ 
  cars,
  onViewDetails,
  onEdit,
  onManageAvailability,
  onDelete
}: CarsListProps) => {
  const navigate = useNavigate();
  const { carToUpdateAvailability, setCarToUpdateAvailability } = useCarManagement();

  console.log('Cars data:', cars);
  console.log('Car to update availability:', carToUpdateAvailability);

  if (!cars || cars.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-4">You haven't listed any cars yet</h2>
        <p className="text-muted-foreground mb-6">
          Start earning credits by sharing your car with the community
        </p>
        <Button onClick={() => navigate('/list-car')}>List Your First Car</Button>
      </div>
    );
  }

  return (
    <>
      <MyCarsTable 
        cars={cars} 
        onViewDetails={onViewDetails}
        onEdit={onEdit}
        onManageAvailability={onManageAvailability}
        onDelete={onDelete}
      />
      {carToUpdateAvailability && (
        <AvailabilityDialog 
          car={carToUpdateAvailability}
          onClose={() => setCarToUpdateAvailability(null)}
        />
      )}
    </>
  );
};