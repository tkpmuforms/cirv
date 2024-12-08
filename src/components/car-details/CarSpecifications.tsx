import { Car } from "@/types/car";

interface CarSpecificationsProps {
  car: Car;
}

export const CarSpecifications = ({ car }: CarSpecificationsProps) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <h3 className="font-semibold">Make</h3>
        <p>{car.make}</p>
      </div>
      <div>
        <h3 className="font-semibold">Model</h3>
        <p>{car.model}</p>
      </div>
      {car.year && (
        <div>
          <h3 className="font-semibold">Year</h3>
          <p>{car.year}</p>
        </div>
      )}
      {car.bodyStyle && (
        <div>
          <h3 className="font-semibold">Body Style</h3>
          <p>{car.bodyStyle}</p>
        </div>
      )}
      {car.exteriorColor && (
        <div>
          <h3 className="font-semibold">Exterior Color</h3>
          <p>{car.exteriorColor}</p>
        </div>
      )}
      {car.interiorColor && (
        <div>
          <h3 className="font-semibold">Interior Color</h3>
          <p>{car.interiorColor}</p>
        </div>
      )}
      {car.fuelType && (
        <div>
          <h3 className="font-semibold">Fuel Type</h3>
          <p>{car.fuelType}</p>
        </div>
      )}
      {car.evRange && (
        <div>
          <h3 className="font-semibold">EV Range</h3>
          <p>{car.evRange} miles</p>
        </div>
      )}
      {car.seats && (
        <div>
          <h3 className="font-semibold">Seats</h3>
          <p>{car.seats}</p>
        </div>
      )}
      {car.transmission && (
        <div>
          <h3 className="font-semibold">Transmission</h3>
          <p>{car.transmission}</p>
        </div>
      )}
    </div>
  );
};