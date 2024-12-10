import { Car } from "@/types/car";

interface CarSpecificationsProps {
  car: Car;
}

export const CarSpecifications = ({ car }: CarSpecificationsProps) => {
  const capitalizeFirstLetter = (str: string) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const specifications = [
    { label: "Make", value: capitalizeFirstLetter(car.make) },
    { label: "Model", value: capitalizeFirstLetter(car.model) },
    { label: "Year", value: car.year },
    { label: "Body Style", value: car.body_style },
    { label: "Exterior Color", value: car.exteriorColor },
    { label: "Interior Color", value: car.interiorColor },
    { label: "Fuel Type", value: car.fuelType },
    { label: "EV Range", value: car.evRange ? `${car.evRange} miles` : undefined },
    { label: "Seats", value: car.seats },
    { label: "Transmission", value: car.transmission },
    { label: "VIN", value: car.vin },
  ].filter(spec => spec.value);

  return (
    <div className="grid grid-cols-2 gap-4">
      {specifications.map((spec, index) => (
        <div key={index} className="p-2">
          <h3 className="text-sm font-semibold text-gray-600">{spec.label}</h3>
          <p className="text-base text-gray-900">{spec.value}</p>
        </div>
      ))}
    </div>
  );
};