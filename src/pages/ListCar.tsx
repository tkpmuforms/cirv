import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

const ListCar = () => {
  const { user } = useAuth();

  return (
    <div className="container mx-auto px-4 py-8 mt-16">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">List Your Car</h1>
        <p className="text-gray-600 mb-6">
          Share your car with others and earn credits when they book it.
        </p>
        <Button>Get Started</Button>
      </div>
    </div>
  );
};

export default ListCar;
