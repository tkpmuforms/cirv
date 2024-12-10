import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { getCarImages } from "@/utils/imageUtils";
import { CarsList } from "@/components/my-cars/CarsList";
import { DeleteCarDialog } from "@/components/my-cars/DeleteCarDialog";
import { EditCarDialog } from "@/components/my-cars/EditCarDialog";
import { useCarManagement } from "@/components/my-cars/useCarManagement";

const MyCars = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    carToDelete,
    setCarToDelete,
    carToEdit,
    setCarToEdit,
    handleDelete,
    handleViewDetails,
    handleEdit,
  } = useCarManagement();

  const { data: cars, isLoading } = useQuery({
    queryKey: ['my-cars', user?.id],
    queryFn: async () => {
      const { data: carsData, error } = await supabase
        .from('cars')
        .select('*')
        .eq('profile_id', user?.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;

      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);
          return {
            ...car,
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
            name: `${car.year} ${car.make} ${car.model}`,
            available_from: car.available_from,
            available_to: car.available_to,
          };
        })
      );

      return processedCars;
    },
    enabled: !!user,
  });

  if (!user) {
    navigate('/login');
    return null;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Cars</h1>
          <Button onClick={() => navigate('/list-car')}>List a New Car</Button>
        </div>

        <CarsList
          cars={cars}
          onViewDetails={handleViewDetails}
          onEdit={handleEdit}
          onDelete={setCarToDelete}
        />
      </div>

      <DeleteCarDialog 
        car={carToDelete}
        onClose={() => setCarToDelete(null)}
        onDelete={handleDelete}
      />

      <EditCarDialog
        car={carToEdit}
        onClose={() => setCarToEdit(null)}
      />
    </>
  );
};

export default MyCars;