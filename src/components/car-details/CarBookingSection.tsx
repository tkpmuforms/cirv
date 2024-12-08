import { Button } from "@/components/ui/button";
import { Car } from "@/types/car";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface CarBookingSectionProps {
  car: Car;
  onBookNow: () => void;
}

export const CarBookingSection = ({ car, onBookNow }: CarBookingSectionProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Not specified";
    return format(new Date(dateString), "MMM d, yyyy");
  };

  const handleBookNowClick = () => {
    if (!user) {
      toast.error("Please sign in to book a car");
      navigate("/login");
      return;
    }

    if (car.profile_id === user.id) {
      toast.error("You cannot book your own car");
      return;
    }

    onBookNow();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold mb-4">Availability</h2>
      <div className="space-y-2">
        <div>
          <span className="text-sm font-medium text-primary/70">From</span>
          <p className="mt-1">{formatDate(car.availableFrom)}</p>
        </div>
        <div>
          <span className="text-sm font-medium text-primary/70">To</span>
          <p className="mt-1">{formatDate(car.availableTo)}</p>
        </div>
      </div>
      <div className="pt-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-bold text-primary-accent">
            {car.credits} credits/day
          </span>
        </div>
        <Button 
          onClick={handleBookNowClick}
          className="w-full bg-primary-accent text-primary hover:bg-primary-accent/90 transform hover:scale-105 transition-all duration-300 rounded-full px-6 py-2 font-medium shadow-md hover:shadow-lg"
        >
          {user ? "Book Now" : "Sign in to Book"}
        </Button>
      </div>
    </div>
  );
};