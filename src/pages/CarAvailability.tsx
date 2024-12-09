import { useParams } from "react-router-dom";

const CarAvailability = () => {
  const { id } = useParams();

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Car Availability</h1>
      <p>Car ID: {id}</p>
      {/* TODO: Implement availability management */}
    </div>
  );
};

export default CarAvailability;