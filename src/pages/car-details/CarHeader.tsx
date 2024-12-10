interface CarHeaderProps {
  car: {
    year?: number;
    make: string;
    model: string;
    city: string;
    state: string;
  };
}

export const CarHeader = ({ car }: CarHeaderProps) => {
  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">
        {`${car.year} ${capitalizeFirstLetter(car.make)} ${capitalizeFirstLetter(car.model)}`}
      </h1>
      <p className="text-primary/70">
        {capitalizeFirstLetter(car.city)}, {car.state}
      </p>
    </div>
  );
};