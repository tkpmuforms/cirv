import { Car } from "@/types/car";

interface CarSpecificationsProps {
  car: Car;
}

export const CarSpecifications = ({ car }: CarSpecificationsProps) => {
  return (
    <div className="grid grid-cols-2 gap-6">
      <div>
        <h3 className="text-sm font-medium text-primary/70">Make</h3>
        <p className="mt-1 text-base">{car.make}</p>
      </div>
      <div>
        <h3 className="text-sm font-medium text-primary/70">Model</h3>
        <p className="mt-1 text-base">{car.model}</p>
      </div>
      {car.year && (
        <div>
          <h3 className="text-sm font-medium text-primary/70">Year</h3>
          <p className="mt-1 text-base">{car.year}</p>
        </div>
      )}
      {car.bodyStyle && (
        <div>
          <h3 className="text-sm font-medium text-primary/70">Body Style</h3>
          <p className="mt-1 text-base">{car.bodyStyle}</p>
        </div>
      )}
      {car.exteriorColor && (
        <div>
          <h3 className="text-sm font-medium text-primary/70">Exterior Color</h3>
          <p className="mt-1 text-base">{car.exteriorColor}</p>
        </div>
      )}
      {car.interiorColor && (
        <div>
          <h3 className="text-sm font-medium text-primary/70">Interior Color</h3>
          <p className="mt-1 text-base">{car.interiorColor}</p>
        </div>
      )}
      {car.fuelType && (
        <div>
          <h3 className="text-sm font-medium text-primary/70">Fuel Type</h3>
          <p className="mt-1 text-base">{car.fuelType}</p>
        </div>
      )}
      {car.evRange && (
        <div>
          <h3 className="text-sm font-medium text-primary/70">EV Range</h3>
          <p className="mt-1 text-base">{car.evRange} miles</p>
        </div>
      )}
      {car.seats && (
        <div>
          <h3 className="text-sm font-medium text-primary/70">Seats</h3>
          <p className="mt-1 text-base">{car.seats}</p>
        </div>
      )}
      {car.transmission && (
        <div>
          <h3 className="text-sm font-medium text-primary/70">Transmission</h3>
          <p className="mt-1 text-base">{car.transmission}</p>
        </div>
      )}
    </div>
  );
};