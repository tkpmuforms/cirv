import { Car } from "@/types/car";

interface CarSpecificationsProps {
  car: Car;
  formatDate: (date?: string) => string;
  capitalizeFirstLetter: (str: string) => string;
}

export const CarSpecifications = ({ car, formatDate, capitalizeFirstLetter }: CarSpecificationsProps) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <h3 className="font-semibold">Make</h3>
        <p>{capitalizeFirstLetter(car.make)}</p>
      </div>
      <div>
        <h3 className="font-semibold">Model</h3>
        <p>{capitalizeFirstLetter(car.model)}</p>
      </div>
      {car.year && (
        <div>
          <h3 className="font-semibold">Year</h3>
          <p>{car.year}</p>
        </div>
      )}
      {car.body_style && (
        <div>
          <h3 className="font-semibold">Body Style</h3>
          <p>{capitalizeFirstLetter(car.body_style)}</p>
        </div>
      )}
      {car.exterior_color && (
        <div>
          <h3 className="font-semibold">Exterior Color</h3>
          <p>{capitalizeFirstLetter(car.exterior_color)}</p>
        </div>
      )}
      {car.interior_color && (
        <div>
          <h3 className="font-semibold">Interior Color</h3>
          <p>{capitalizeFirstLetter(car.interior_color)}</p>
        </div>
      )}
      {car.fuel_type && (
        <div>
          <h3 className="font-semibold">Fuel Type</h3>
          <p>{capitalizeFirstLetter(car.fuel_type)}</p>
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
          <p>{capitalizeFirstLetter(car.transmission)}</p>
        </div>
      )}
      <div>
        <h3 className="font-semibold">City</h3>
        <p>{capitalizeFirstLetter(car.city)}</p>
      </div>
      <div>
        <h3 className="font-semibold">State</h3>
        <p>{car.state}</p>
      </div>
      <div className="col-span-2">
        <h3 className="font-semibold mb-2">Availability</h3>
        <p>From: {formatDate(car.available_from)}</p>
        <p>To: {formatDate(car.available_to)}</p>
      </div>
    </div>
  );
};