interface CarSpecificationsProps {
  car: {
    make: string;
    model: string;
    year?: number;
    bodyStyle?: string;
    exteriorColor?: string;
    interiorColor?: string;
    fuelType?: string;
    evRange?: number;
    seats?: number;
    transmission?: string;
    vin?: string;
  };
}

export const CarSpecifications = ({ car }: CarSpecificationsProps) => {
  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const specifications = [
    { label: "Make", value: capitalizeFirstLetter(car.make) },
    { label: "Model", value: capitalizeFirstLetter(car.model) },
    { label: "Year", value: car.year },
    { label: "Body Style", value: car.bodyStyle },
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
        <div key={index}>
          <h3 className="font-semibold">{spec.label}</h3>
          <p>{spec.value}</p>
        </div>
      ))}
    </div>
  );
};