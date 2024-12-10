import { Car } from "@/types/car";

interface CarSpecificationsProps {
  car: Car;
}

export const CarSpecifications = ({ car }: CarSpecificationsProps) => {
  const capitalizeFirstLetter = (str: string) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const formatBodyStyle = (style: string | undefined) => {
    if (!style) return '';
    const lowerStyle = style.toLowerCase();
    if (lowerStyle.includes('sport')) {
      return 'SUV';
    }
    if (lowerStyle.includes('multi')) {
      return 'MPV';
    }
    return capitalizeFirstLetter(style);
  };

  const specifications = [
    { label: "Make", value: capitalizeFirstLetter(car.make) },
    { label: "Model", value: capitalizeFirstLetter(car.model) },
    { label: "Year", value: car.year },
    { label: "Body Style", value: formatBodyStyle(car.body_style) },
    { label: "Exterior Color", value: car.exterior_color },
    { label: "Interior Color", value: car.interior_color },
    { label: "Fuel Type", value: car.fuel_type },
    { label: "EV Range", value: car.ev_range ? `${car.ev_range} miles` : undefined },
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