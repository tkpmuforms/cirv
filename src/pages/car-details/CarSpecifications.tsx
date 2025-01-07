import { Car } from "@/types/car";
import { formatDate } from "@/utils/dateUtils";

interface CarSpecificationsProps {
  car: Car;
  hasExpiredAvailability: boolean;
}

export const CarSpecifications = ({ car, hasExpiredAvailability }: CarSpecificationsProps) => {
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
    return style;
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
    { label: "Odometer", value: car.odometer ? `${car.odometer.toLocaleString()} miles` : undefined },
    { label: "VIN", value: car.vin },
  ].filter(spec => spec.value);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {specifications.map((spec, index) => (
          <div key={index} className="p-3 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-600">{spec.label}</h3>
            <p className="text-base text-gray-900">{spec.value}</p>
          </div>
        ))}
      </div>

      {car.availability && car.availability.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="text-sm font-semibold text-gray-600 mb-2">Availability { hasExpiredAvailability ? 'Closed' : 'Window'}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {car.availability.map((range) => (
              <div key={range.id} className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                {formatDate(range.start_date)} - {formatDate(range.end_date)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};