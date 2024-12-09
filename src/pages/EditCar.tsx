import { useLocation, useNavigate, useParams } from "react-router-dom";
import { EditCarForm } from "@/components/car-form/EditCarForm";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";

const EditCar = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const carFromState = location.state?.carDetails;

  const { data: car, isLoading } = useQuery({
    queryKey: ['car', id],
    queryFn: async () => {
      if (carFromState) return carFromState;

      const { data: carData, error } = await supabase
        .from('cars')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, carData.id);

      return {
        ...carData,
        image: mainImageUrl,
        images: additionalImageUrls,
        name: `${carData.year} ${carData.make} ${carData.model}`,
      };
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (!user) {
      toast.error("Please sign in to edit a car");
      navigate('/login');
      return;
    }

    if (car && car.profile_id !== user.id) {
      toast.error("You don't have permission to edit this car");
      navigate('/');
    }
  }, [user, car, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!car) {
    return null;
  }

  return <EditCarForm car={car} />;
};

export default EditCar;