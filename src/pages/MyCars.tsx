import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Car } from "@/types/car";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Loader2, Eye, Edit, Trash, CalendarRange } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { format } from "date-fns";
import { getCarImages } from "@/utils/imageUtils";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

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
      for (let i = 1; i <= 5; i++) {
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
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Car</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Credits/day</TableHead>
                  <TableHead>Available From</TableHead>
                  <TableHead>Available To</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cars?.map((car) => (
                  <TableRow key={car.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <img
                          src={car.image}
                          alt={`${car.year} ${car.make} ${car.model}`}
                          className="h-12 w-12 object-cover rounded"
                        />
                        <span>{`${car.year} ${car.make} ${car.model}`}</span>
                      </div>
                    </TableCell>
                    <TableCell>{car.location}</TableCell>
                    <TableCell>{car.credits}</TableCell>
                    <TableCell>
                      {car.availableFrom ? format(new Date(car.availableFrom), 'MMM d, yyyy') : 'Not set'}
                    </TableCell>
                    <TableCell>
                      {car.availableTo ? format(new Date(car.availableTo), 'MMM d, yyyy') : 'Not set'}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => navigate(`/cars/${car.id}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => navigate(`/cars/${car.id}`, { state: { carDetails: car } })}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => navigate(`/cars/${car.id}/availability`)}
                        >
                          <CalendarRange className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:bg-destructive/10"
                          onClick={() => setCarToDelete(car)}
                        >
                          <Trash className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <AlertDialog open={!!carToDelete} onOpenChange={() => setCarToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive">Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your car listing
              and remove all associated images from the platform.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Car
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default MyCars;