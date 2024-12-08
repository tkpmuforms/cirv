import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Car } from "@/types/car";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { getCarImages } from "@/utils/imageUtils";
import { Card } from "@/components/Card";

const MyCars = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: cars, isLoading, refetch } = useQuery({
    queryKey: ['my-cars', user?.id],
    queryFn: async () => {
      const { data: carsData, error } = await supabase
        .from('cars')
        .select('*')
        .eq('profile_id', user?.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;

      // Process each car to get its images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);
          return {
            ...car,
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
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
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Cars</h1>
        <Button onClick={() => navigate('/list-car')}>List a New Car</Button>
      </div>

      {cars?.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold mb-4">You haven't listed any cars yet</h2>
          <p className="text-muted-foreground mb-6">
            Start earning credits by sharing your car with the community
          </p>
          <Button onClick={() => navigate('/list-car')}>List Your First Car</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars?.map((car, index) => (
            <Card
              key={car.id}
              car={car}
              index={index}
              onDelete={refetch}
              viewType="my-cars"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCars;