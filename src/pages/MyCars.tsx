import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Car } from "@/types/car";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Loader2, Eye, Edit, Trash, CalendarRange } from "lucide-react";
import { getCarImages } from "@/utils/imageUtils";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { MyCarsTable } from "@/components/my-cars/MyCarsTable";
import { DeleteCarDialog } from "@/components/my-cars/DeleteCarDialog";

const MyCars = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [carToDelete, setCarToDelete] = useState<Car | null>(null);

  const { data: cars, isLoading } = useQuery({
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
            name: `${car.year} ${car.make} ${car.model}`,
          };
        })
      );

      return processedCars;
    },
    enabled: !!user,
  });

  const handleDelete = async () => {
    if (!carToDelete) return;

    try {
      // First check if the car has any bookings
      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('id')
        .eq('car_id', carToDelete.id)
        .limit(1);

      if (bookingsError) throw bookingsError;

      if (bookings && bookings.length > 0) {
        toast({
          title: "Cannot delete car",
          description: "This car has existing bookings and cannot be deleted.",
          variant: "destructive",
        });
        setCarToDelete(null);
        return;
      }

      // Delete images from storage
      const imagesToDelete = [`dev/${carToDelete.id}/main.jpg`];
      for (let i = 0; i <= 5; i++) {
        imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.jpg`);
        imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.jpeg`);
        imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.png`);
        imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.webp`);
      }

      const { error: storageError } = await supabase
        .storage
        .from('cirv')
        .remove(imagesToDelete);

      if (storageError) {
        console.error('Error deleting images:', storageError);
      }

      // Delete the car from the database
      const { error: deleteError } = await supabase
        .from('cars')
        .delete()
        .eq('id', carToDelete.id);

      if (deleteError) throw deleteError;

      toast({
        title: "Car deleted",
        description: "Your car has been successfully removed from the platform.",
      });

      // Refresh the cars list
      queryClient.invalidateQueries({ queryKey: ['my-cars'] });
    } catch (error) {
      console.error('Error deleting car:', error);
      toast({
        title: "Error",
        description: "Failed to delete the car. Please try again.",
        variant: "destructive",
      });
    } finally {
      setCarToDelete(null);
    }
  };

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

        {cars?.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold mb-4">You haven't listed any cars yet</h2>
            <p className="text-muted-foreground mb-6">
              Start earning credits by sharing your car with the community
            </p>
            <Button onClick={() => navigate('/list-car')}>List Your First Car</Button>
          </div>
        ) : (
          <MyCarsTable 
            cars={cars} 
            onViewDetails={(car) => navigate(`/cars/${car.id}`, { state: { carDetails: car } })}
            onEdit={(car) => navigate(`/cars/${car.id}`, { state: { carDetails: car } })}
            onManageAvailability={(car) => navigate(`/cars/${car.id}/availability`)}
            onDelete={setCarToDelete}
          />
        )}
      </div>

      <DeleteCarDialog 
        car={carToDelete}
        onClose={() => setCarToDelete(null)}
        onDelete={async () => {
          if (!carToDelete) return;

          try {
            const { data: bookings, error: bookingsError } = await supabase
              .from('bookings')
              .select('id')
              .eq('car_id', carToDelete.id)
              .limit(1);

            if (bookingsError) throw bookingsError;

            if (bookings && bookings.length > 0) {
              toast({
                title: "Cannot delete car",
                description: "This car has existing bookings and cannot be deleted.",
                variant: "destructive",
              });
              setCarToDelete(null);
              return;
            }

            const imagesToDelete = [`dev/${carToDelete.id}/main.jpg`];
            for (let i = 0; i <= 5; i++) {
              imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.jpg`);
              imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.jpeg`);
              imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.png`);
              imagesToDelete.push(`dev/${carToDelete.id}/additional-${i}.webp`);
            }

            const { error: storageError } = await supabase
              .storage
              .from('cirv')
              .remove(imagesToDelete);

            if (storageError) {
              console.error('Error deleting images:', storageError);
            }

            const { error: deleteError } = await supabase
              .from('cars')
              .delete()
              .eq('id', carToDelete.id);

            if (deleteError) throw deleteError;

            toast({
              title: "Car deleted",
              description: "Your car has been successfully removed from the platform.",
            });

            queryClient.invalidateQueries({ queryKey: ['my-cars'] });
          } catch (error) {
            console.error('Error deleting car:', error);
            toast({
              title: "Error",
              description: "Failed to delete the car. Please try again.",
              variant: "destructive",
            });
          } finally {
            setCarToDelete(null);
          }
        }}
      />
    </>
  );
};

export default MyCars;