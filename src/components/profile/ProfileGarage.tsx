import { CarFront } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Car } from "@/types/car";
import { Card } from "@/components/Card";

interface ProfileGarageProps {
  userCars: Car[] | undefined;
}

export const ProfileGarage = ({ userCars }: ProfileGarageProps) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <CarFront className="h-6 w-6" />
          My Garage
        </h2>
      </div>
      
      {userCars && userCars.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {userCars.map((car: Car, index: number) => (
            <Card key={car.id} car={car} index={index} />
          ))}
        </div>
      ) : (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-600">You haven't listed any cars yet</p>
          <button 
            onClick={() => navigate('/list-car')}
            className="mt-4 text-primary-accent hover:underline"
          >
            List your first car
          </button>
        </div>
      )}
    </div>
  );
};